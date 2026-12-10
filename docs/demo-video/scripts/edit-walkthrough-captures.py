"""Extract the recorded UI actions and retain actual end-state screenshots."""
from pathlib import Path
import json,subprocess,shutil,math
B=Path(__file__).resolve().parents[1];out=B/'out/walkthrough';source=out/'captures';public=B/'public/walkthrough-clips';public.mkdir(exist_ok=True)
ff=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip();m=json.loads((out/'timing.json').read_text());log=json.loads((source/'recording.json').read_text());entries={x['id']:x for x in log if 'startSeconds'in x};raw=source/'raw-walkthrough.webm';result=[]
for scene in m['scenes']:
 if scene['id'] in ['opening','start','closing']:continue
 ids=[scene['id']]+(['graph-select'] if scene['id']=='local-graph' else []);parts=[entries[x] for x in ids];lengths=[p['endSeconds']-p['startSeconds'] for p in parts];length=sum(lengths);limit=(scene['frames']-30)/30;speed=max(1,length/limit)
 filters=[];clicks=[];at=0
 for i,(part,duration) in enumerate(zip(parts,lengths)):
  filters.append(f'[0:v]trim=start={part["startSeconds"]}:end={part["endSeconds"]},setpts=(PTS-STARTPTS)/{speed}[v{i}]')
  for c in part['clicks']:clicks.append({'frame':round((at+c['seconds'])/speed*30),'x':c['x'],'y':c['y'],'label':c['label']})
  at+=duration
 filters.append(''.join(f'[v{i}]'for i in range(len(parts)))+f'concat=n={len(parts)}:v=1:a=0,fps=30,setsar=1[v]')
 file=public/(scene['id']+'.mp4');subprocess.run([ff,'-hide_banner','-loglevel','error','-i',str(raw),'-filter_complex',';'.join(filters),'-map','[v]','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-y',str(file)],check=True)
 after=public/(scene['id']+'-after.png');shutil.copy2(source/(parts[-1]['id']+'-after.png'),after)
 result.append({'id':scene['id'],'clip':'walkthrough-clips/'+file.name,'after':'walkthrough-clips/'+after.name,'frames':max(1,math.floor(length/speed*30)-1),'clicks':clicks,'sourceParts':ids,'waitSpeed':speed})
 print('Edited',scene['id'],round(length/speed,2),'sec',flush=True)
(source/'edited.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
