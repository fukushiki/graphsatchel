"""Repair English captions and semantic line breaks on the selected demo.
The audio stream is copied unchanged. Requires the local production panels;
small caption-layout metadata and the React renderer are committed separately.
"""
from pathlib import Path
import json,re,subprocess,shutil
from PIL import Image,ImageDraw,ImageFont
B=Path(__file__).resolve().parents[1];O=B/'out/launch-202612';FF=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip();PUBLIC=B.parents[1]/'frontend/public/media'
name='graphsatchel-demo-en-calm-v3';archive=O/'before-typography';archive.mkdir(exist_ok=True)
for ext in ['.mp4','.vtt','.srt']:
 dest=archive/(name+ext)
 if not dest.exists():shutil.copy2(PUBLIC/(name+ext),dest)
layouts=json.loads((B/'briefs/demo-caption-layout.json').read_text());captions=[]
def time(s):
 h,m,z=s.split(':');return int(h)*3600+int(m)*60+float(z.replace(',','.'))
for block in re.split(r'\n\s*\n',(archive/(name+'.vtt')).read_text().strip()):
 lines=block.splitlines();i=next((i for i,l in enumerate(lines) if '-->' in l),None)
 if i is None:continue
 a,b=map(time,lines[i].split(' --> '));text=' '.join(lines[i+1:]);assert text in layouts,text;captions.append((a,b,text,layouts[text]))
assert len(captions)==23
out=O/'caption-plates';out.mkdir(exist_ok=True)
font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',25)
plates=[];bounds=[]
for index,(a,b,text,lines) in enumerate(captions):
 assert 1<=len(lines)<=2
 im=Image.new('RGBA',(1280,92),(0,0,0,0));d=ImageDraw.Draw(im);line_height=37;baseline=8+(78-len(lines)*line_height)/2+27
 for row,line in enumerate(lines):
  parts=re.split(r'(\bRelate\b)',line);width=sum(d.textlength(part,font=font) for part in parts);assert width<=1120,(line,width)
  x=(1280-width)/2;y=baseline+row*line_height
  for part in parts:
   w=d.textlength(part,font=font);d.text((x,y),part,font=font,fill='#16866b' if part=='Relate' else '#18334e',anchor='ls')
   if part=='Relate':d.line((x,y+5,x+w,y+5),fill='#8bd5bd',width=2)
   x+=w
  bounds.append({'cue':index,'row':row,'width':round(width,2),'text':line})
 p=out/f'{index:02}.png';im.save(p);plates.append((p,round(a*30),round(b*30)))
metadata=json.loads((B/'src/en-v2-generated.json').read_text());scenes={s['id']:s for s in metadata['scenes']};body=[]
for id in ['assignment','local','locate']:
 s=scenes[id];start=s['start']+(s['cues'][1]['start'] if id=='locate' else 0);body.append((O/'concept-panels'/(id+'.png'),start,s['start']+s['frames']))
args=[FF,'-v','error','-y','-filter_complex_threads','2','-i',str(archive/(name+'.mp4'))]
for png,a,b in body+plates:args+=['-loop','1','-framerate','30','-i',str(png)]
# Reuse the decoded video's own paper pixels, preserving its YUV levels.
# An RGB drawbox converts differently and leaves a visible gray rectangle.
# The opening title has no captions, so leave that frame completely untouched.
filters=['[0:v]split=2[base][paper]',
 '[paper]crop=1280:2:0:578,scale=1280:92:flags=neighbor[erase]',
 "[base][erase]overlay=0:582:enable='gte(n,90)'[v0]"];prev='v0'
for i,(png,a,b) in enumerate(body+plates,1):
 label=f'v{i}';x,y=(42,108) if i<=len(body) else (0,582);filters.append(f'[{prev}][{i}:v]overlay={x}:{y}:enable=\'gte(n,{a})*lt(n,{b})\'[{label}]');prev=label
result=O/'graphsatchel-demo-en-final-typography.mp4';args+=['-filter_complex',';'.join(filters),'-map',f'[{prev}]','-map','0:a:0','-c:v','libx264','-preset','fast','-crf','18','-threads','2','-pix_fmt','yuv420p','-r','30','-frames:v','3051','-c:a','copy','-movflags','+faststart',str(result)];subprocess.run(args,check=True)
def stamp(s,comma=False):
 ms=round(s*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02}{"," if comma else "."}{ms%1000:03}'
for ext in ['.vtt','.srt']:
 srt=ext=='.srt';rows=[]
 for i,(a,b,text,lines) in enumerate(captions,1):rows.append((f'{i}\n' if srt else '')+f'{stamp(a,srt)} --> {stamp(b,srt)}\n'+'\n'.join(lines))
 (O/(result.stem+ext)).write_text(('' if srt else 'WEBVTT\n\n')+'\n\n'.join(rows)+'\n')
(O/'typography-layout-check.json').write_text(json.dumps({'cues':len(captions),'maxLines':2,'maxWidth':1120,'relateInlineFlow':True,'audio':'Copied unchanged','durationSeconds':101.7,'rows':bounds},indent=2)+'\n')
print('Rendered',result,'with',len(captions),'verified caption layouts',flush=True)
