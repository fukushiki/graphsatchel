from pathlib import Path
import subprocess,json
B=Path(__file__).resolve().parents[1];out=B/'out';m=json.loads((out/'en-v2-timing.json').read_text());ff=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip()
subprocess.run([ff,'-hide_banner','-loglevel','error','-i',str(out/'graphsatchel-full-en-v2-voice.mp4'),'-i',str(B/'public/bgm-en-v2/graphsatchel-en-fixed.wav'),'-filter_complex','[0:a][1:a]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[a]','-map','0:v:0','-map','[a]','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-t',str(m['totalFrames']/30),'-movflags','+faststart','-y',str(out/'graphsatchel-full-en-v2.mp4')],check=True)
print('Mixed steady BGM; no ducking; video stream copied')
