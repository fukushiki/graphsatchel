# -*- coding: utf-8 -*-
"""Insert a voiced offline-usefulness scenario; keep the trimmed v13 material."""
from pathlib import Path
import json,os,hashlib,subprocess,wave,array,math,html,re,copy
B=Path(__file__).resolve().parents[1];out=B/'out';old=json.loads((B/'src/v13-generated.json').read_text());fps=old['fps'];cache=B/'public/v14-audio';cache.mkdir(exist_ok=True)
new={'id':'why-offline','title':'通信できない作業エリアでも、その場で確認','actor':'alex','chapter':'01 / なぜ現場で必要なのか','visual':'why-offline','lines':['この施設の作業エリアでは、ルールで無線通信を使えません。','配線の接続先を調べたくても、中央の管理システムにアクセスできません。','設備の知識を端末に持っていけば、確認のために戻らず、その場で点検を進められます。']}
ssml='<speak><prosody rate="100%">'+''.join(f'<mark name="cue{i}"/>'+html.escape(line)+'<break time="220ms"/>' for i,line in enumerate(new['lines']))+'</prosody></speak>'
identity={'voice':'Kazuha','engine':'neural','region':'us-east-1','sampleRate':24000,'ssml':ssml};digest=hashlib.sha256(json.dumps(identity,ensure_ascii=False,sort_keys=True).encode()).hexdigest();base=cache/digest;text=base.with_suffix('.ssml');mp3=base.with_suffix('.mp3');wav=base.with_suffix('.wav');marks=base.with_suffix('.marks.json');text.write_text(ssml)
cli=['aws','polly','synthesize-speech','--region','us-east-1','--engine','neural','--voice-id','Kazuha','--sample-rate','24000','--text-type','ssml','--text','file://'+str(text),'--cli-connect-timeout','15','--cli-read-timeout','45']
if not wav.exists():
 subprocess.run(cli+['--output-format','mp3',str(mp3)],check=True,stdout=subprocess.DEVNULL)
 ff=os.environ.get('FFMPEG_BIN') or Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip()
 subprocess.run([ff,'-hide_banner','-loglevel','error','-i',str(mp3),'-ac','1','-ar','24000','-c:a','pcm_s16le','-y',str(wav)],check=True)
 with wave.open(str(wav),'rb') as w:params=w.getparams();data=array.array('h',w.readframes(w.getnframes()))
 peak=max(map(abs,data),default=0);assert peak>100;gain=min(4,26000/peak)
 with wave.open(str(wav),'wb') as w:w.setparams(params);w.writeframes(array.array('h',(round(x*gain) for x in data)).tobytes())
if not marks.exists():subprocess.run(cli+[str(marks),'--output-format','json','--speech-mark-types','ssml'],check=True,stdout=subprocess.DEVNULL)
with wave.open(str(wav),'rb') as w:audioFrames=math.ceil(w.getnframes()/w.getframerate()*fps);assert max(map(abs,array.array('h',w.readframes(w.getnframes()))))>100
starts={x['value']:round(x['time']/1000*fps) for x in (json.loads(line) for line in marks.read_text().splitlines())};assert len(starts)==3
new.update({'audio':'v14-audio/'+wav.name,'audioStart':9,'audioFrames':audioFrames,'frames':9+audioFrames+3,'cues':[]})
for i,line in enumerate(new['lines']):
 start=9+starts[f'cue{i}'];end=9+(starts[f'cue{i+1}'] if i<2 else audioFrames);new['cues'].append({'text':line,'start':start,'frames':end-start})
m=copy.deepcopy(old);m['scenes']=[];at=0
for i,s in enumerate(old['scenes']):
 n=copy.deepcopy(s);n.update({'sourceStart':s['start'],'sourceEnd':s['start']+s['frames'],'sourceVersion':'v13','start':at});m['scenes'].append(n);at+=n['frames']
 if i==0:new['start']=at;new['seconds']=new['frames']/fps;m['scenes'].append(new);at+=new['frames']
m['totalFrames']=at;m['edit']='Voiced offline-usefulness scenario added after assignment; v13 silence reduction and diagram/screenshot correspondence retained.'
assert at/fps<120,at/fps
(B/'src/v14-generated.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n');(out/'v14-timing-report.json').write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
def stamp(f):
 ms=round(f/fps*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
lines=[]
for s in m['scenes']:
 for c in s['cues']:lines.append(f'{len(lines)+1}\n{stamp(s["start"]+c["start"])} --> {stamp(s["start"]+c["start"]+c["frames"])}\n{c["text"]}')
srt='\n\n'.join(lines)+'\n';(out/'graphsatchel-full-ja-v14.srt').write_text(srt);(out/'graphsatchel-full-ja-v14.vtt').write_text('WEBVTT\n\n'+re.sub(r'(\d{2}:\d{2}:\d{2}),(\d{3})',r'\1.\2',srt))
print(json.dumps({'addedSeconds':new['frames']/fps,'totalSeconds':at/fps,'insertStarts':new['start']/fps,'cues':new['cues']},ensure_ascii=False,indent=2))
