# -*- coding: utf-8 -*-
"""Composite rendered captions/guide plates and genuine UI clips efficiently."""
from pathlib import Path
import json,subprocess,wave,array
from concurrent.futures import ThreadPoolExecutor,as_completed
B=Path(__file__).resolve().parents[1];out=B/'out/walkthrough';m=json.loads((out/'timing.json').read_text());captures={x['id']:x for x in json.loads((out/'captures-full/edited.json').read_text())};ff=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip();parts=out/'parts';parts.mkdir(exist_ok=True)
def encode(s):
 points=[0]+[c['start']for c in s['cues']]+[s['cues'][-1]['start']+s['cues'][-1]['frames']];bounds=points+[s['frames']];playlist=parts/(s['id']+'.ffconcat');lines=['ffconcat version 1.0']
 for i,at in enumerate(points):
  plate=out/'plates'/f'{s["id"]}-{i}.png';assert plate.exists(),plate;lines.extend(["file '"+str(plate)+"'",f'duration {(bounds[i+1]-at)/30:.9f}'])
 lines.append("file '"+str(out/'plates'/f'{s["id"]}-{len(points)-1}.png')+"'");playlist.write_text('\n'.join(lines)+'\n')
 args=[ff,'-hide_banner','-loglevel','error','-threads','2','-filter_complex_threads','2','-f','concat','-safe','0','-i',str(playlist)];c=captures.get(s['id']);duration=s['frames']/30
 if c:
  clipframes=c['frames'];lead=2.5;tail=duration-lead-clipframes/30;assert tail>0
  args+=['-loop','1','-i',str(B/'public'/c['before']),'-i',str(B/'public'/c['clip']),'-loop','1','-i',str(B/'public'/c['after'])]
  filters=f'[0:v]fps=30,trim=end_frame={s["frames"]},setpts=PTS-STARTPTS[base];[1:v]fps=30,trim=duration={lead},setpts=PTS-STARTPTS[p0];[2:v]trim=end_frame={clipframes},setpts=PTS-STARTPTS[p1];[3:v]fps=30,trim=duration={tail},setpts=PTS-STARTPTS[p2];[p0][p1][p2]concat=n=3:v=1:a=0,scale=1320:825,setsar=1[app];[base][app]overlay=40:129:shortest=1,drawbox=x=40:y=129:w=1320:h=825:color=0xcfdae5:t=1'
  for click in c['clicks']:
   t=lead+click['frame']/30;x=40+click['x']/1440*1320-25;y=129+click['y']/900*825-25
   filters+=f",drawbox=x={x:.3f}:y={y:.3f}:w=50:h=50:color=0xe8a229@0.85:t=4:enable='between(t,{t:.4f},{t+1.05:.4f})'"
  filters+=',fps=30,tpad=stop_mode=clone:stop_duration=1[v]';args+=['-filter_complex',filters,'-map','[v]']
 else:args+=['-vf',f'fps=30,trim=end_frame={s["frames"]},setsar=1,tpad=stop_mode=clone:stop_duration=1']
 dest=parts/(s['id']+'.mp4');args+=['-frames:v',str(s['frames']),'-r','30','-an','-c:v','libx264','-threads','2','-preset','fast','-crf','18','-pix_fmt','yuv420p','-y',str(dest)];subprocess.run(args,check=True);return s['id']
import os,sys
binaries=(B/'node_modules/@remotion/compositor-darwin-arm64').resolve();probe=binaries/'ffprobe';probeenv={**os.environ,'DYLD_LIBRARY_PATH':str(binaries)}
if '--repair' in sys.argv:
 for scene in m['scenes']:
  file=parts/(scene['id']+'.mp4');check=json.loads(subprocess.check_output([str(probe),'-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','json',str(file)],env=probeenv));frames=int(check['streams'][0]['nb_frames'])
  if frames!=scene['frames']:
   print('Repair exact duration',scene['id'],frames,'→',scene['frames'],flush=True);temp=parts/(scene['id']+'-fixed.mp4')
   subprocess.run([ff,'-hide_banner','-loglevel','error','-i',str(file),'-vf','fps=30,tpad=stop_mode=clone:stop_duration=1','-frames:v',str(scene['frames']),'-r','30','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-y',str(temp)],check=True);temp.replace(file)
elif any(a.startswith('--only=')for a in sys.argv):
 only=next(a.split('=',1)[1]for a in sys.argv if a.startswith('--only='));
 for scene in m['scenes']:
  if scene['id']in only.split(','):encode(scene);print('Updated chapter',scene['id'],flush=True)
else:
 with ThreadPoolExecutor(max_workers=2) as pool:
  for f in as_completed([pool.submit(encode,s)for s in m['scenes']]):print('Composed',f.result(),flush=True)
# Build one PCM narration timeline, avoiding AAC padding at chapter boundaries.
sr=24000;voice=array.array('h',[0])*(round(m['totalFrames']/30*sr))
for s in m['scenes']:
 with wave.open(str(B/'public'/s['audio']),'rb')as w:
  assert w.getframerate()==sr and w.getnchannels()==1
  samples=array.array('h',w.readframes(w.getnframes()))
 at=round((s['start']+s['audioStart'])/30*sr);voice[at:at+len(samples)]=samples
wav=out/'narration-timeline.wav'
with wave.open(str(wav),'wb')as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes(voice.tobytes())
playlist=parts/'film.ffconcat';playlist.write_text('ffconcat version 1.0\n'+'\n'.join("file '"+str(parts/(s['id']+'.mp4'))+"'"for s in m['scenes'])+'\n')
subprocess.run([ff,'-hide_banner','-loglevel','error','-f','concat','-safe','0','-i',str(playlist),'-i',str(wav),'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-t',str(m['totalFrames']/30),'-movflags','+faststart','-y',str(out/f'graphsatchel-walkthrough-ja-{os.environ.get("WALKTHROUGH_VERSION","v1")}-voice.mp4')],check=True)
print('Assembled guide:',m['totalFrames']/30,'seconds',flush=True)
