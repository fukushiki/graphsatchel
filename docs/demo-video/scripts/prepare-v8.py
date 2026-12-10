"""Prepare the isolated Japanese v8 cut; preserve all previous timelines/media."""
from pathlib import Path
import json,hashlib,subprocess,wave,array,math,shutil
B=Path(__file__).resolve().parents[1];brief=json.loads((B/'briefs/full-ja-v8.json').read_text());fps=30
old=json.loads((B/'out/full-ja-v7-timeline.json').read_text());cache={c['text']:c['file'] for s in old['scenes'] for c in s['cues']}
audio=B/'public/v8-audio';audio.mkdir(exist_ok=True)
def probe(p):
 try:
  with wave.open(str(p),'rb') as w:
   assert w.getsampwidth()==2
   values=array.array('h',w.readframes(w.getnframes()));peak=max(map(abs,values),default=0)
   return w.getnframes()/w.getframerate() if peak>100 else 0
 except (OSError,AssertionError,wave.Error):return 0
scenes=[];at=0;subs=[]
def stamp(f):
 ms=round(f/fps*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
for s in brief['scenes']:
 cues=[];local=10
 for line in s['lines']:
  spoken=line.replace('Relate','リレート').replace('LLM','エルエルエム')
  digest=hashlib.sha256((brief['voice']+'|'+spoken).encode()).hexdigest();dest=audio/(digest+'.wav')
  if not probe(dest):
   legacy=B/'public'/cache.get(line,'absent.wav')
   if probe(legacy):shutil.copy2(legacy,dest)
   else:
    text=audio/(digest+'.txt');text.write_text(spoken+'\n');aiff=audio/(digest+'.aiff')
    subprocess.run(['/usr/bin/say','-v',brief['voice'],'-o',str(aiff),'-f',str(text)],check=True)
    subprocess.run(['/usr/bin/afconvert','-f','WAVE','-d','LEI16',str(aiff),str(dest)],check=True)
  duration=probe(dest);assert duration>0,(s['id'],line,'silent audio')
  frames=math.ceil(duration*fps)+2
  cues.append({'text':line,'file':'v8-audio/'+dest.name,'start':local,'frames':frames})
  subs.append(f'{len(subs)+1}\n{stamp(at+local)} --> {stamp(at+local+frames)}\n{line}')
  local+=frames+7
 frames=local+10+(30 if s['visual']=='closing' else 0)
 scenes.append({**s,'start':at,'frames':frames,'cues':cues});at+=frames
 print(s['id'],round(frames/fps,2),'total',round(at/fps,2))
report={'title':brief['title'],'fps':fps,'totalFrames':at,'scenes':scenes}
(B/'out/v8-timing-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
assert at/fps<=brief['maxSeconds'],f'Over limit: {at/fps:.2f}s'
(B/'src/v8-generated.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
(B/'out/graphsatchel-full-ja-v8.srt').write_text('\n\n'.join(subs)+'\n')
(B/'out/graphsatchel-full-ja-v8.vtt').write_text('WEBVTT\n\n'+__import__('re').sub(r'(\d{2}:\d{2}:\d{2}),(\d{3})',r'\1.\2','\n\n'.join(subs)+'\n'))
assets=B/'public/v8-assets';assets.mkdir(exist_ok=True)
for name in ['operations.jpg','worker-home.jpg','local-graph.jpg','cable-check.jpg','results.jpg']:
 shutil.copy2(B/'out/scenario-lab/assets'/name,assets/name)
print('Prepared',len(scenes),'scenes;',at/fps,'seconds; Japanese Kyoko; all speech non-silent.')
