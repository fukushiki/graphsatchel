"""Shorten long scene-tail silence and insert the correlated local screenshot."""
from pathlib import Path
import json,os,subprocess
B=Path(__file__).resolve().parents[1];out=B/'out';m=json.loads((B/'src/v13-generated.json').read_text());fps=m['fps'];ff=os.environ.get('FFMPEG_BIN') or Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip()
source=out/'graphsatchel-full-ja-v12.mp4';patch=out/'v13-local-correspondence-patch.mp4';dest=out/'graphsatchel-full-ja-v13.mp4'
count=len(m['scenes'])-1
filters=['[0:v]split='+str(count)+''.join(f'[sv{i}]' for i in range(count)),'[0:a]asplit='+str(count)+''.join(f'[sa{i}]' for i in range(count))];j=0
for i,s in enumerate(m['scenes']):
 if s['id']=='meaning':
  filters.extend([f'[1:v]trim=start_frame=0:end_frame={s["frames"]},setpts=PTS-STARTPTS[v{i}]',f'[1:a]atrim=start=0:end={s["frames"]/fps},asetpts=PTS-STARTPTS[a{i}]'])
 else:
  filters.extend([f'[sv{j}]trim=start_frame={s["sourceStart"]}:end_frame={s["sourceEnd"]},setpts=PTS-STARTPTS[v{i}]',f'[sa{j}]atrim=start={s["sourceStart"]/fps}:end={s["sourceEnd"]/fps},asetpts=PTS-STARTPTS[a{i}]']);j+=1
filters.append(''.join(f'[v{i}][a{i}]' for i in range(len(m['scenes'])))+f'concat=n={len(m["scenes"])}:v=1:a=1[v][a]')
subprocess.run([ff,'-hide_banner','-loglevel','error','-i',str(source),'-i',str(patch),'-filter_complex',';'.join(filters),'-map','[v]','-map','[a]','-t',str(m['totalFrames']/fps),'-r',str(fps),'-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart','-y',str(dest)],check=True)
print('Assembled v13:',m['totalFrames']/fps,'seconds; complete narration retained.')
