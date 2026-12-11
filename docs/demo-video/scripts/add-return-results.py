"""Add a five-findings receipt scene before the selected English demo's closing.
Requires local production captures and the cached Matthew narration. It leaves
all earlier scene timing intact. App runtime does not need this authoring tool.
"""
from pathlib import Path
import json,subprocess,wave,array,shutil,re
from PIL import Image,ImageDraw,ImageFont
B=Path(__file__).resolve().parents[1];O=B/'out/launch-202612';FF=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip()
SOURCE=B.parents[1]/'frontend/public/media/graphsatchel-demo-en-calm-v3.mp4'
ARCHIVE=O/'before-return-results';ARCHIVE.mkdir(exist_ok=True)
for ext in ['.mp4','.vtt','.ja.vtt','.srt']:
 p=SOURCE.with_suffix(ext) if ext!='.ja.vtt' else SOURCE.with_name(SOURCE.stem+ext)
 dest=ARCHIVE/p.name
 if not dest.exists():shutil.copy2(p,dest)
SOURCE=ARCHIVE/SOURCE.name
insert_frame=2722;extra_frames=150;fps=30;cut=insert_frame/fps;extra=extra_frames/fps;duration=96.7+extra
voice=O/'return-findings.wav'
subprocess.run([FF,'-v','error','-y','-i',str(O/'return-findings.mp3'),'-ac','1','-ar','24000','-c:a','pcm_s16le',str(voice)],check=True)
with wave.open(str(voice),'rb') as w:
 params=w.getparams();samples=array.array('h',w.readframes(w.getnframes()));voice_seconds=w.getnframes()/w.getframerate()
gain=min(4,26000/max(map(abs,samples)))
with wave.open(str(voice),'wb') as w:w.setparams(params);w.writeframes(array.array('h',(round(x*gain) for x in samples)).tobytes())
assert voice_seconds+.6<extra,voice_seconds
F=Path('/System/Library/Fonts/Supplemental')
def font(size,bold=False):return ImageFont.truetype(str(F/('Arial Bold.ttf' if bold else 'Arial.ttf')),size)
im=Image.new('RGB',(1280,720),'#f7f9fc');d=ImageDraw.Draw(im);ink='#18334e';muted='#60758c';green='#16866b'
d.text((42,23),'GraphSatchel / Equipment knowledge, ready for the field',font=font(15),fill=muted)
d.text((42,57),'Back online. Results returned.',font=font(29,True),fill=ink)
d.text((1045,23),'Morgan',font=font(24,True),fill='#52627e');d.text((1045,56),'Operations manager',font=font(15),fill=muted)
d.rounded_rectangle((42,108,1238,574),radius=13,fill='#f0f5fb',outline='#d2deea',width=2)
shot=Image.open(O/'captures-v2/m-results/after.png').convert('RGB').crop((267,75,1414,793));shot.thumbnail((790,426),Image.Resampling.LANCZOS);im.paste(shot,(58+(790-shot.width)//2,128+(426-shot.height)//2))
d.rounded_rectangle((879,139,1209,337),radius=14,fill='#e2f3ed',outline='#92cbb7',width=2)
d.text((900,153),'5',font=font(84,True),fill=green);d.text((900,251),'findings received',font=font(27,True),fill=ink)
d.text((900,297),'WO-1042 / Alex → Morgan',font=font(17),fill=muted)
for j,text in enumerate(['Asset tag and serial number','Rack position','Both cable checks']):
 y=373+j*43;d.ellipse((894,y+5,909,y+20),fill=green);d.text((922,y),text,font=font(18),fill=ink)
d.text((42,607),'Back online, Morgan receives all five inspection findings.',font=font(25,True),fill=ink)
d.text((42,680),'05 / Return the findings',font=font(14),fill=muted);d.text((768,680),'Received evidence stays separate from inventory.',font=font(14),fill=muted)
panel=O/'return-results-panel.png';im.save(panel)
# Earlier picture and sound remain at their original times. Only the closing
# moves. The insert uses the same steady-gain score, without narration ducking.
filters=[f'[0:v]split=2[hv][tv]',f'[hv]trim=end_frame={insert_frame},setpts=PTS-STARTPTS[h]',f'[tv]trim=start_frame={insert_frame},setpts=PTS-STARTPTS[t]',f'[1:v]trim=duration={extra},setpts=PTS-STARTPTS,fps=30,format=yuv420p[i]', '[h][i][t]concat=n=3:v=1:a=0[v]', '[0:a]asplit=2[ha][ta]',f'[ha]atrim=end={cut:.9f},asetpts=PTS-STARTPTS[ah]',f'[ta]atrim=start={cut:.9f},asetpts=PTS-STARTPTS[at]',f'[2:a]aresample=48000,aformat=channel_layouts=stereo,adelay=300:all=1,apad,atrim=duration={extra}[speech]',f'[3:a]atrim=start=70:duration={extra},asetpts=PTS-STARTPTS,afade=t=in:d=0.01,afade=t=out:st={extra-.01}:d=0.01[bed]','[speech][bed]amix=inputs=2:duration=longest:normalize=0[ai]','[ah][ai][at]concat=n=3:v=0:a=1[a]']
dest=O/'graphsatchel-demo-en-final-v1.mp4';args=[FF,'-v','error','-y','-filter_complex_threads','2','-i',str(SOURCE),'-loop','1','-framerate','30','-i',str(panel),'-i',str(voice),'-i',str(B/'public/bgm-en-v2/graphsatchel-en-fixed.wav'),'-filter_complex',';'.join(filters),'-map','[v]','-map','[a]','-c:v','libx264','-preset','fast','-crf','18','-threads','2','-pix_fmt','yuv420p','-r','30','-frames:v',str(2901+extra_frames),'-c:a','aac','-b:a','192k','-ar','48000','-t',str(duration),'-movflags','+faststart',str(dest)];subprocess.run(args,check=True)
# Keep each language's caption text, shift closing cues, and insert the new cue.
def parse_time(s):
 h,m,z=re.split(':',s);return int(h)*3600+int(m)*60+float(z.replace(',','.'))
def stamp(s,comma=False):
 ms=round(s*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02}{"," if comma else "."}{ms%1000:03}'
for ext in ['.vtt','.ja.vtt','.srt']:
 text=(ARCHIVE/(SOURCE.stem+ext)).read_text();rows=[]
 for block in re.split(r'\n\s*\n',text.strip()):
  lines=block.splitlines();idx=next((i for i,l in enumerate(lines) if '-->' in l),None)
  if idx is None:continue
  a,b=lines[idx].split(' --> ');a=parse_time(a);b=parse_time(b)
  if a>=cut-.01:a+=extra;b+=extra
  rows.append((a,b,'\n'.join(lines[idx+1:])))
 caption='通信が戻ると、Morganは5件すべての点検結果を受け取ります。' if ext=='.ja.vtt' else 'Back online, Morgan receives all five inspection findings.'
 rows.append((cut+.3,cut+.3+voice_seconds,caption));rows.sort();is_srt=ext=='.srt';result=[]
 for n,(a,b,txt) in enumerate(rows,1):result.append((f'{n}\n' if is_srt else '')+f'{stamp(a,is_srt)} --> {stamp(b,is_srt)}\n{txt}')
 (O/(dest.stem+ext)).write_text(('' if is_srt else 'WEBVTT\n\n')+'\n\n'.join(result)+'\n')
(O/'return-results-edit.json').write_text(json.dumps({'input':SOURCE.name,'output':dest.name,'insertFrame':insert_frame,'insertSeconds':cut,'addedFrames':extra_frames,'addedSeconds':extra,'totalSeconds':duration,'totalFrames':3051,'narration':'Back online, Morgan receives all five inspection findings.','voice':'Matthew neural / en-US','voiceSeconds':voice_seconds,'bgm':'Same steady-gain score; no ducking','evidence':'Fresh five-observation capture: captures-v2/m-results'},indent=2)+'\n')
print('Rendered',dest,duration,'seconds; narration',voice_seconds,flush=True)
