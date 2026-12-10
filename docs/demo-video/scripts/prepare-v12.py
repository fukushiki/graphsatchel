# -*- coding: utf-8 -*-
"""Synthesize cohesive Japanese scenes with AWS Polly and exact SSML cue marks.
Authentication uses the caller's AWS_PROFILE or the normal AWS CLI credential chain.
Only the fictional public demo narration is sent to Polly. No account details saved.
"""
from pathlib import Path
import os,json,hashlib,subprocess,wave,array,math,html,re,shutil
B=Path(__file__).resolve().parents[1];brief=json.loads((B/'briefs/full-ja-v12.json').read_text());fps=30
audio=B/'public/v12-audio';audio.mkdir(exist_ok=True)
ffmpeg=os.environ.get('FFMPEG_BIN') or Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip()
def probe(p):
 try:
  with wave.open(str(p),'rb') as w:
   assert w.getsampwidth()==2
   peak=max(map(abs,array.array('h',w.readframes(w.getnframes()))),default=0)
   return w.getnframes()/w.getframerate() if peak>100 else 0
 except (OSError,AssertionError,wave.Error):return 0
readings={'GraphSatchel':'グラフサッチェル','Relate':'リレート','S-12':'エスじゅうに','C-18':'シーじゅうはち','C-8':'シーはち','C-10':'シーじゅう','NIC2':'ニックに','ポート8':'ポートはち','P-3':'ピーさん','R12':'アールじゅうに','12U':'じゅうにユー','13U':'じゅうさんユー','2階':'にかい','ポート7':'ポートなな'}
def spoken(line):
 for k,v in readings.items():line=line.replace(k,v)
 return line
scenes=[];at=0;subs=[];billable=0
rate=int(os.environ.get('VIDEO_POLLY_RATE','100'))
def stamp(f):
 ms=round(f/fps*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
for s in brief['scenes']:
 paragraphs=''.join(f'<mark name="cue{i}"/>'+html.escape(spoken(line))+'<break time="220ms"/>' for i,line in enumerate(s['lines']))
 ssml=f'<speak><prosody rate="{rate}%">{paragraphs}</prosody></speak>'
 identity={'voice':brief['voice'],'engine':brief['engine'],'region':brief['region'],'sampleRate':24000,'ssml':ssml}
 digest=hashlib.sha256(json.dumps(identity,ensure_ascii=False,sort_keys=True).encode()).hexdigest();dest=audio/(digest+'.wav');marks=audio/(digest+'.marks.json');ssmlfile=audio/(digest+'.ssml');ssmlfile.write_text(ssml)
 # Reuse identical AWS utterances from the previous cut.
 for suffix in ['.wav','.marks.json']:
  previous=B/'public/v11-audio'/(digest+suffix);current=audio/(digest+suffix)
  if not current.exists() and previous.exists():shutil.copy2(previous,current)
 cli=['aws','polly','synthesize-speech','--region',brief['region'],'--engine',brief['engine'],'--voice-id',brief['voice'],'--sample-rate','24000','--text-type','ssml','--text','file://'+str(ssmlfile),'--cli-connect-timeout','15','--cli-read-timeout','45']
 if not probe(dest):
  mp3=audio/(digest+'.mp3')
  subprocess.run(cli+['--output-format','mp3',str(mp3)],check=True,stdout=subprocess.DEVNULL)
  # Deterministic peak normalization; narration only, no speed/pitch changes.
  subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-i',str(mp3),'-ac','1','-ar','24000','-c:a','pcm_s16le','-y',str(dest)],check=True)
  with wave.open(str(dest),'rb') as w:params=w.getparams();values=array.array('h',w.readframes(w.getnframes()))
  peak=max(map(abs,values),default=0);assert peak>100
  gain=min(4,26000/peak);normalized=array.array('h',(round(v*gain) for v in values))
  with wave.open(str(dest),'wb') as w:w.setparams(params);w.writeframes(normalized.tobytes())
  billable+=sum(len(spoken(x)) for x in s['lines'])
 if not marks.exists():
  subprocess.run(cli+[str(marks),'--output-format','json','--speech-mark-types','ssml'],check=True,stdout=subprocess.DEVNULL)
  billable+=sum(len(spoken(x)) for x in s['lines'])
 duration=probe(dest);assert duration>0
 timing=[json.loads(x) for x in marks.read_text().splitlines() if x.strip()];starts={x['value']:round(x['time']/1000*fps) for x in timing}
 assert len(starts)==len(s['lines'])
 lead=9;audioFrames=math.ceil(duration*fps);cues=[]
 for i,line in enumerate(s['lines']):
  start=lead+starts[f'cue{i}'];end=lead+(starts[f'cue{i+1}'] if i+1<len(s['lines']) else audioFrames)
  cues.append({'text':line,'start':start,'frames':end-start})
  subs.append(f'{len(subs)+1}\n{stamp(at+start)} --> {stamp(at+end)}\n{line}')
 minimum=lead+audioFrames+12+(30 if s['visual']=='closing' else 0)
 frames=round(s['seconds']*fps)
 assert frames>=minimum,f'{s["id"]}: speech needs {minimum/fps:.2f}s; allocated {frames/fps:.2f}s'
 scenes.append({**s,'start':at,'frames':frames,'audio':'v12-audio/'+dest.name,'audioStart':lead,'audioFrames':audioFrames,'cues':cues});at+=frames
 print(s['id'],round(frames/fps,2),'total',round(at/fps,2),flush=True)
report={'title':brief['title'],'fps':fps,'totalFrames':at,'voice':brief['voice'],'engine':brief['engine'],'region':brief['region'],'rate':rate,'freshTextCharactersIncludingMarksRequest':billable,'scenes':scenes}
(B/'out/v12-timing-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
assert at==120*fps
assert at/fps<=brief['maxSeconds'],f'Over limit {at/fps:.2f}s; shorten the scenario, do not rush narration'
(B/'src/v12-generated.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
srt='\n\n'.join(subs)+'\n';(B/'out/graphsatchel-full-ja-v12.srt').write_text(srt);(B/'out/graphsatchel-full-ja-v12.vtt').write_text('WEBVTT\n\n'+re.sub(r'(\d{2}:\d{2}:\d{2}),(\d{3})',r'\1.\2',srt))
print('Prepared',len(scenes),'scenes;',round(at/fps,2),'seconds; AWS Polly',brief['voice'],brief['engine'])
