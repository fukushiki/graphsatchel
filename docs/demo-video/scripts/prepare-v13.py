"""Retain spoken content, remove long tail holds, retime captions and chapters."""
from pathlib import Path
import json,subprocess,re,math,copy,os
B=Path(__file__).resolve().parents[1];out=B/'out';m=json.loads((B/'src/v12-generated.json').read_text());fps=m['fps'];ff=os.environ.get('FFMPEG_BIN') or Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip()
r=subprocess.run([ff,'-hide_banner','-i',str(out/'graphsatchel-full-ja-v12.mp4'),'-af','silencedetect=noise=-42dB:d=0.6','-f','null','-'],capture_output=True,text=True,check=True)
starts=[float(x) for x in re.findall(r'silence_start: ([0-9.]+)',r.stderr)];ends=[float(x) for x in re.findall(r'silence_end: ([0-9.]+)',r.stderr)];assert len(starts)==len(ends)
intervals=list(zip(starts,ends));report=[];at=0;new=copy.deepcopy(m);new['scenes']=[]
for s in m['scenes']:
 oldEnd=(s['start']+s['frames'])/fps
 tail=next((pair for pair in intervals if pair[0]<oldEnd and pair[1]>=oldEnd-.002),None);assert tail,s['id']
 hold=.95 if s['id']=='closing' else .45
 endFrame=min(s['start']+s['frames'],math.ceil((tail[0]+hold)*fps))
 # Preserve the entire source utterance and all SSML cue marks, including quiet tails.
 endFrame=max(endFrame,s['start']+s['audioStart']+s['audioFrames']+3)
 duration=endFrame-s['start'];n=copy.deepcopy(s);n['sourceStart']=s['start'];n['sourceEnd']=endFrame;n['start']=at;n['frames']=duration;n['seconds']=duration/fps;new['scenes'].append(n)
 report.append({'id':s['id'],'oldStart':s['start']/fps,'oldEnd':oldEnd,'keptEnd':endFrame/fps,'cutSeconds':(s['frames']-duration)/fps,'narrationRetained':True});at+=duration
new['totalFrames']=at;new['edit']='Only long scene-tail silence removed; speech speed and words unchanged. The local-reference scene adds diagram/screenshot correspondence.'
new.pop('freshTextCharactersIncludingMarksRequest',None)
(B/'src/v13-generated.json').write_text(json.dumps(new,ensure_ascii=False,indent=2)+'\n');(out/'v13-timing-report.json').write_text(json.dumps(new,ensure_ascii=False,indent=2)+'\n')
(out/'v13-silence-edit.json').write_text(json.dumps({'sourceSeconds':120,'outputSeconds':at/fps,'removedSeconds':120-at/fps,'sourceSilences':intervals,'scenes':report},indent=2)+'\n')
def stamp(f):
 ms=round(f/fps*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
lines=[]
for s in new['scenes']:
 for c in s['cues']:lines.append(f'{len(lines)+1}\n{stamp(s["start"]+c["start"])} --> {stamp(s["start"]+c["start"]+c["frames"])}\n{c["text"]}')
srt='\n\n'.join(lines)+'\n';(out/'graphsatchel-full-ja-v13.srt').write_text(srt);(out/'graphsatchel-full-ja-v13.vtt').write_text('WEBVTT\n\n'+re.sub(r'(\d{2}:\d{2}:\d{2}),(\d{3})',r'\1.\2',srt))
print(json.dumps({'seconds':at/fps,'removedSeconds':120-at/fps,'sceneSeconds':[(s['id'],s['frames']/fps) for s in new['scenes']]},indent=2))
