"""Insert the voiced offline-usefulness case after the assignment in v13."""
from pathlib import Path
import json,os,subprocess
B=Path(__file__).resolve().parents[1];out=B/'out';m=json.loads((B/'src/v14-generated.json').read_text());fps=m['fps'];insert=next(s for s in m['scenes'] if s['id']=='why-offline');at=insert['start'];end=2760
ff=os.environ.get('FFMPEG_BIN') or Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip()
filters=';'.join([f'[0:v]trim=start_frame=0:end_frame={at},setpts=PTS-STARTPTS[v0]',f'[0:a]atrim=start=0:end={at/fps},asetpts=PTS-STARTPTS[a0]',f'[1:v]trim=start_frame=0:end_frame={insert["frames"]},setpts=PTS-STARTPTS[v1]',f'[1:a]atrim=start=0:end={insert["frames"]/fps},asetpts=PTS-STARTPTS[a1]',f'[2:v]trim=start_frame={at}:end_frame={end},setpts=PTS-STARTPTS[v2]',f'[2:a]atrim=start={at/fps}:end={end/fps},asetpts=PTS-STARTPTS[a2]','[v0][a0][v1][a1][v2][a2]concat=n=3:v=1:a=1[v][a]'])
source=out/'graphsatchel-full-ja-v13.mp4';patch=out/'v14-offline-value-insert.mp4';dest=out/'graphsatchel-full-ja-v14.mp4'
subprocess.run([ff,'-hide_banner','-loglevel','error','-i',str(source),'-i',str(patch),'-i',str(source),'-filter_complex',filters,'-map','[v]','-map','[a]','-t',str(m['totalFrames']/fps),'-r',str(fps),'-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart','-y',str(dest)],check=True)
print('Assembled v14:',m['totalFrames']/fps,'seconds; v13 content reused.')
