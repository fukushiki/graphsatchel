"""Replace only 00:10–00:42; preserve the approved v11 opening and later story."""
from pathlib import Path
import os,subprocess
B=Path(__file__).resolve().parents[1];out=B/'out';ffmpeg=os.environ.get('FFMPEG_BIN') or Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip()
source=out/'graphsatchel-full-ja-v11.mp4';patch=out/'v12-ontology-patch.mp4';dest=out/'graphsatchel-full-ja-v12.mp4'
filters=';'.join([
 '[0:v]trim=start_frame=0:end_frame=300,setpts=PTS-STARTPTS[v0]',
 '[0:a]atrim=start=0:end=10,asetpts=PTS-STARTPTS[a0]',
 '[1:v]trim=start_frame=0:end_frame=960,setpts=PTS-STARTPTS[v1]',
 '[1:a]atrim=start=0:end=32,asetpts=PTS-STARTPTS[a1]',
 '[2:v]trim=start_frame=1260:end_frame=3600,setpts=PTS-STARTPTS[v2]',
 '[2:a]atrim=start=42:end=120,asetpts=PTS-STARTPTS[a2]',
 '[v0][a0][v1][a1][v2][a2]concat=n=3:v=1:a=1[v][a]'])
subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-i',str(source),'-i',str(patch),'-i',str(source),'-filter_complex',filters,'-map','[v]','-map','[a]','-t','120','-r','30','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart','-y',str(dest)],check=True)
print('Assembled v12 with 32-second ontology/extraction replacement.')
