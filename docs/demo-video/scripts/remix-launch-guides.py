"""Replace guide music from the original narration, copying encoded video intact."""
from pathlib import Path
import json,subprocess,shutil
B=Path(__file__).resolve().parents[1];O=B/'out/launch-202612';FF=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip()
archive=B/'out/archive/previous-2026-12-10/guide-common-bgm';archive.mkdir(exist_ok=True)
for film in json.loads((O/'guides-timing.json').read_text()):
 role=film['id'];dest=O/f'graphsatchel-{role}-guide-en-v1.mp4';backup=archive/dest.name
 if not backup.exists():shutil.copy2(dest,backup)
 bed=B/f'public/launch-bgm/{role}-bright-fixed.wav';assert bed.exists();narration=O/f'{role}-narration.wav';temp=O/f'{role}-new-music-render.mp4'
 subprocess.run([FF,'-hide_banner','-loglevel','error','-i',str(dest),'-i',str(narration),'-i',str(bed),'-filter_complex','[1:a]aformat=channel_layouts=stereo[voice];[voice][2:a]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[a]','-map','0:v:0','-map','[a]','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-t',str(film['frames']/30),'-movflags','+faststart','-y',str(temp)],check=True)
 temp.replace(dest.resolve());print('Remixed',role,'video copied; original narration unchanged',flush=True)
