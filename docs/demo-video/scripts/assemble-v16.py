"""Replace only the approved closing scene."""
from pathlib import Path
import json,os,subprocess
B=Path(__file__).resolve().parents[1];out=B/'out';m=json.loads((B/'src/v16-generated.json').read_text());insert=json.loads((out/'v16-closing.json').read_text());fps=m['fps'];at=insert['start']
ff=os.environ.get('FFMPEG_BIN') or Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip()
at=m['scenes'][-1]['start']
filters=';'.join([f'[0:v]trim=start_frame=0:end_frame={at},setpts=PTS-STARTPTS[v0]',f'[0:a]atrim=start=0:end={at/fps},asetpts=PTS-STARTPTS[a0]','[1:v]setpts=PTS-STARTPTS[v1]','[1:a]asetpts=PTS-STARTPTS[a1]','[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]'])
source=out/'graphsatchel-full-ja-v15.mp4';patch=out/'v16-closing-insert.mp4';dest=out/'graphsatchel-full-ja-v16.mp4'
subprocess.run([ff,'-hide_banner','-loglevel','error','-i',str(source),'-i',str(patch),'-filter_complex',filters,'-map','[v]','-map','[a]','-t',str(m['totalFrames']/fps),'-r',str(fps),'-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart','-y',str(dest)],check=True)
print('Assembled v16',m['totalFrames']/fps)
