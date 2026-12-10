# -*- coding: utf-8 -*-
"""Encode actual full-viewport screenshot sequences, keeping captured timing."""
from pathlib import Path
import json,subprocess,shutil,math,sys
B=Path(__file__).resolve().parents[1];out=B/'out/walkthrough';source=out/'captures-full';public=B/'public/walkthrough-clips';public.mkdir(exist_ok=True)
ff=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip();m=json.loads((out/'timing.json').read_text());log=json.loads((source/'recording.json').read_text());entries={x['id']:x for x in log};result=[]
only=next((x.split('=',1)[1]for x in sys.argv if x.startswith('--only=')),None)
if only:result=json.loads((source/'edited.json').read_text())
for s in m['scenes']:
 if only and s['id']not in only.split(','):continue
 if s['id'] in ['opening','start','closing']:continue
 ids=[s['id']]+(['graph-select']if s['id']=='local-graph' else []);parts=[entries[x]for x in ids];total=sum(p['duration']for p in parts);speed=max(.75,total/((s['frames']-105)/30));at=0;lines=['ffconcat version 1.0'];clicks=[]
 for p in parts:
  fs=p['frames'];assert fs
  for i,frame in enumerate(fs):
   path=source/p['id']/frame['file'];assert path.exists();end=fs[i+1]['time']if i+1<len(fs)else p['duration'];duration=max(.001,end-frame['time'])/speed
   lines.extend(["file '"+str(path)+"'",f'duration {duration:.6f}'])
  for c in p['clicks']:clicks.append({'frame':round((at+c['seconds'])/speed*30),'x':c['x'],'y':c['y'],'label':c['label']})
  at+=p['duration']
 lines.append("file '"+str(source/parts[-1]['id']/parts[-1]['frames'][-1]['file'])+"'")
 playlist=source/(s['id']+'.ffconcat');playlist.write_text('\n'.join(lines)+'\n');dest=public/(s['id']+'.mp4')
 subprocess.run([ff,'-hide_banner','-loglevel','error','-f','concat','-safe','0','-i',str(playlist),'-t',str(total/speed),'-r','30','-vf','scale=1440:900,setsar=1','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-y',str(dest)],check=True)
 before=public/(s['id']+'-before.png');shutil.copy2(source/(s['id']+'-before.png'),before)
 after=public/(s['id']+'-after.png');shutil.copy2(source/(parts[-1]['id']+'-after.png'),after)
 result=[x for x in result if x['id']!=s['id']]
 result.append({'id':s['id'],'clip':'walkthrough-clips/'+dest.name,'before':'walkthrough-clips/'+before.name,'after':'walkthrough-clips/'+after.name,'frames':max(1,math.floor(total/speed*30)-2),'clicks':clicks,'sourceParts':ids,'waitSpeed':speed,'captureMethod':'Full viewport screenshot sequence at recorded timestamps'})
 print('Encoded',s['id'],round(total/speed,2),'sec',flush=True)
(source/'edited.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
