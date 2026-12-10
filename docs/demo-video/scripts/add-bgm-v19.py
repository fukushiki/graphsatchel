"""Replace narration-driven ducking with one fixed instrumental gain."""
from pathlib import Path
import json,re,subprocess,shutil
B=Path(__file__).resolve().parents[1];out=B/'out';ff=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip();assets=B/'public/bgm-v19';assets.mkdir(exist_ok=True)
m=json.loads((B/'src/v18-generated.json').read_text());duration=m['totalFrames']/m['fps']
raw=B/'public/bgm-v18/graphsatchel-ambient-original.wav';bed=assets/'graphsatchel-ambient-fixed.wav'
# Measure the original score once; apply the result as a constant gain, not a dynamic filter.
r=subprocess.run([ff,'-hide_banner','-i',str(raw),'-af','loudnorm=I=-32:TP=-6:LRA=7:print_format=json','-f','null','-'],capture_output=True,text=True,check=True)
measurement=json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}',r.stderr,re.S)[-1]);gain=-32-float(measurement['input_i'])
subprocess.run([ff,'-hide_banner','-loglevel','error','-i',str(raw),'-af',f'volume={gain:.6f}dB','-c:a','pcm_s16le','-ar','48000','-y',str(bed)],check=True)
filters='[0:a][1:a]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[a]'
dest=out/'graphsatchel-full-ja-v19.mp4'
subprocess.run([ff,'-hide_banner','-loglevel','error','-i',str(out/'v18-no-bgm.mp4'),'-i',str(bed),'-filter_complex',filters,'-map','0:v:0','-map','[a]','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-t',str(duration),'-movflags','+faststart','-y',str(dest)],check=True)
for ext in ['srt','vtt']:shutil.copy2(out/f'graphsatchel-full-ja-v18.{ext}',out/f'graphsatchel-full-ja-v19.{ext}')
for p in [B/'src/v19-generated.json',out/'v19-timing-report.json']:p.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n')
report={'musicGainDb':gain,'targetIntegratedLufs':-32,'gainMode':'single constant gain; no ducking, dynamic normalization, compression or automatic mix scaling','voiceGain':1,'sourceScore':'public/bgm-v18/graphsatchel-ambient-original.wav','fades':'Original 2.2s fade in / 2.4s fade out retained','duration':duration}
(out/'v19-mix-settings.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
(assets/'README.md').write_text('# Fixed-volume BGM\n\nSame original sample-free score as v18. A single gain is calculated from whole-file integrated loudness to target -32 LUFS, then applied with the volume filter. No narration-driven ducking or dynamic normalization; mix normalization disabled. Narration unity gain, original opening/end fades retained. Reproduce with scripts/add-bgm-v19.py.\n')
print(json.dumps(report,ensure_ascii=False,indent=2))
