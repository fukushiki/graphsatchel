"""Prepend a three-second GraphSatchel title; preserve approved v16 narration."""
from pathlib import Path
import json,copy,re,subprocess
B=Path(__file__).resolve().parents[1];out=B/'out';old=json.loads((B/'src/v17-generated.json').read_text());m=copy.deepcopy(old)
for scene in m['scenes']:scene['start']+=90
m['totalFrames']+=90
m['openingFrames']=90
m['scenes'].insert(0,{'id':'opening','title':'GraphSatchel','actor':'','chapter':'','visual':'opening','start':0,'frames':90,'seconds':3,'cues':[]})
for p in [B/'src/v18-generated.json',out/'v18-timing-report.json']:p.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
def stamp(f):
 ms=round(f/30*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
lines=[]
for scene in m['scenes']:
 for c in scene['cues']:lines.append(f'{len(lines)+1}\n{stamp(scene["start"]+c["start"])} --> {stamp(scene["start"]+c["start"]+c["frames"])}\n{c["text"]}')
srt='\n\n'.join(lines)+'\n';(out/'graphsatchel-full-ja-v18.srt').write_text(srt);(out/'graphsatchel-full-ja-v18.vtt').write_text('WEBVTT\n\n'+re.sub(r'(\d{2}:\d{2}:\d{2}),(\d{3})',r'\1.\2',srt))
ff=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip()
filt='[0:v]setpts=PTS-STARTPTS[v0];[1:v]setpts=PTS-STARTPTS[v1];[v0][v1]concat=n=2:v=1:a=0[v];[1:a]adelay=3000:all=1[a]'
subprocess.run([ff,'-hide_banner','-loglevel','error','-i',str(out/'v18-opening-insert.mp4'),'-i',str(out/'graphsatchel-full-ja-v16.mp4'),'-filter_complex',filt,'-map','[v]','-map','[a]','-t',str(m['totalFrames']/30),'-r','30','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart','-y',str(out/'v18-no-bgm.mp4')],check=True)
print('Title and original narration assembled:',m['totalFrames']/30)
