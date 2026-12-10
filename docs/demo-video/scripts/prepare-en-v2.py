"""Synthesize the Japanese operational guide with normal-speed AWS Polly."""
from pathlib import Path
import json,os,hashlib,subprocess,wave,array,math,html,re
B=Path(__file__).resolve().parents[1];out=B/'out';brief=json.loads((B/'briefs/full-en-v2.json').read_text());fps=30;cache=B/'public/en-v2-audio';cache.mkdir(exist_ok=True)
ff=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip();scenes=[{'id':'opening','title':'GraphSatchel','actor':'','chapter':'','visual':'opening','start':0,'frames':90,'seconds':3,'cues':[]}];at=90
for scene in brief['scenes']:
 ssml='<speak><prosody rate="100%">'+''.join(f'<mark name="cue{i}"/>'+html.escape(line).replace('GraphSatchel','<sub alias="Graph Satchel">GraphSatchel</sub>')+'<break time="220ms"/>' for i,line in enumerate(scene['lines']))+'</prosody></speak>'
 identity={'voice':'Matthew','engine':'neural','region':'us-east-1','sampleRate':24000,'ssml':ssml};digest=hashlib.sha256(json.dumps(identity,ensure_ascii=False,sort_keys=True).encode()).hexdigest();base=cache/digest;ss=base.with_suffix('.ssml');mp3=base.with_suffix('.mp3');wav=base.with_suffix('.wav');marks=base.with_suffix('.marks.json');ss.write_text(ssml)
 cli=['aws','polly','synthesize-speech','--region','us-east-1','--engine','neural','--voice-id','Matthew','--sample-rate','24000','--text-type','ssml','--text','file://'+str(ss),'--cli-connect-timeout','15','--cli-read-timeout','45']
 if not wav.exists():
  subprocess.run(cli+['--output-format','mp3',str(mp3)],check=True,stdout=subprocess.DEVNULL)
  subprocess.run([ff,'-hide_banner','-loglevel','error','-i',str(mp3),'-ac','1','-ar','24000','-c:a','pcm_s16le','-y',str(wav)],check=True)
  with wave.open(str(wav),'rb') as w:params=w.getparams();samples=array.array('h',w.readframes(w.getnframes()))
  peak=max(map(abs,samples));gain=min(4,26000/peak)
  with wave.open(str(wav),'wb') as w:w.setparams(params);w.writeframes(array.array('h',(round(x*gain) for x in samples)).tobytes())
 if not marks.exists():subprocess.run(cli+[str(marks),'--output-format','json','--speech-mark-types','ssml'],check=True,stdout=subprocess.DEVNULL)
 with wave.open(str(wav),'rb') as w:audioFrames=math.ceil(w.getnframes()/w.getframerate()*fps)
 starts={x['value']:round(x['time']/1000*fps) for x in (json.loads(line) for line in marks.read_text().splitlines())};assert len(starts)==len(scene['lines'])
 s=dict(scene);s.update({'start':at,'audio':'en-v2-audio/'+wav.name,'audioStart':9,'audioFrames':audioFrames,'frames':9+audioFrames+6,'cues':[]})
 for i,line in enumerate(scene['lines']):
  start=9+starts[f'cue{i}'];end=9+(starts[f'cue{i+1}'] if i<len(scene['lines'])-1 else audioFrames);s['cues'].append({'text':line,'start':start,'frames':end-start})
 scenes.append(s);at+=s['frames'];print(scene['id'],round(s['frames']/fps,2),'sec',flush=True)
m={'title':brief['title'],'fps':fps,'totalFrames':at,'scenes':scenes,'voice':'Matthew','gender':'Male','engine':'neural','language':'en-US','rate':100,'sourceStory':'Japanese v19 demo, localized to English'};(B/'src/en-v2-generated.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n');(out/'en-v2-timing.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
def stamp(f):
 ms=round(f/fps*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
rows=[]
for s in scenes:
 for c in s['cues']:rows.append(f'{len(rows)+1}\n{stamp(s["start"]+c["start"])} --> {stamp(s["start"]+c["start"]+c["frames"])}\n{c["text"]}')
srt='\n\n'.join(rows)+'\n';(out/'graphsatchel-full-en-v2.srt').write_text(srt);(out/'graphsatchel-full-en-v2.vtt').write_text('WEBVTT\n\n'+re.sub(r'(\d{2}:\d{2}:\d{2}),(\d{3})',r'\1.\2',srt))
assert at/fps<=120,at/fps
print('Total',round(at/fps,2),'sec',flush=True)
