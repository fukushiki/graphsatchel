"""Compose an original sample-free ambient score and mix it below v16 narration.
Run: uv run --with numpy python scripts/add-bgm-v17.py
"""
from pathlib import Path
import json,subprocess,wave
import numpy as np
B=Path(__file__).resolve().parents[1];out=B/'out';assets=B/'public/bgm';assets.mkdir(exist_ok=True)
meta=json.loads((B/'src/v16-generated.json').read_text());duration=meta['totalFrames']/meta['fps'];sr=48000;n=round(sr*duration)
rng=np.random.default_rng(42);mix=np.zeros((n,2),dtype=np.float64);beat=60/96;bar=4*beat
# Dmaj9, Bm7, Gmaj9, Asus: quiet, open voicings without a dominant lead melody.
chords=[[50,57,61,64,69],[47,54,57,62,66],[43,50,54,57,62],[45,52,57,59,64]]
def hz(m):return 440*2**((m-69)/12)
def add(start,seconds,midi,level,kind,pan=0):
 first=round(start*sr);length=min(round(seconds*sr),n-first)
 if length<=0:return
 t=np.arange(length)/sr;f=hz(midi)
 if kind=='pad':
  env=(1-np.exp(-t/1.1))*np.minimum(1,np.maximum(0,(seconds-t)/1.6))
  tone=(np.sin(2*np.pi*f*t+.003*np.sin(2*np.pi*.12*t))+.32*np.sin(2*np.pi*2*f*t)+.12*np.sin(2*np.pi*3*f*t))/1.44
  tone*=env
 else:
  env=(1-np.exp(-t/.012))*np.exp(-t/1.05)*np.minimum(1,np.maximum(0,(seconds-t)/.3))
  tone=(np.sin(2*np.pi*f*t+.55*np.sin(2*np.pi*f*2*t)*np.exp(-t/.25))+.12*np.sin(2*np.pi*2*f*t))*env
 gains=np.sqrt(np.array([(1-pan)/2,(1+pan)/2]))
 mix[first:first+length]+=tone[:,None]*gains*level
for k,start in enumerate(np.arange(0,duration,bar*2)):
 chord=chords[k%4]
 # Sparse eight-beat harmonic bed with generous reverb tails.
 for i,note in enumerate(chord):add(start,bar*2+2,note,.045 if i else .06,'pad',(i-2)*.24)
 pattern=[2,4,3,1,2,4,3,4]
 for j,ix in enumerate(pattern):
  when=start+j*beat
  add(when,2.4,chord[ix]+12,.038 if j%2==0 else .026,'key',(-1 if j%2 else 1)*.32)
# A soft stereo delay, no external samples.
dry=mix.copy()
for delay,gain in [(.3125,.24),(.625,.13),(.9375,.065)]:
 shift=round(delay*sr);mix[shift:]+=dry[:-shift,::-1]*gain
# Ease in, give the final logo a gently sustained resolution, and fade out.
last=meta['scenes'][-1]['start']/meta['fps']
for i,note in enumerate(chords[0]):add(last, duration-last,note,.025,'pad',(i-2)*.2)
t=np.arange(n)/sr;fade=np.minimum(1,t/2.2)*np.minimum(1,np.maximum(0,(duration-t)/2.4));mix*=fade[:,None]
peak=np.max(np.abs(mix));mix*=.76/peak
raw=assets/'graphsatchel-ambient-original.wav'
with wave.open(str(raw),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes(np.round(mix*32767).astype('<i2').tobytes())
ff=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip();bed=assets/'graphsatchel-ambient-bed.wav'
subprocess.run([ff,'-hide_banner','-loglevel','error','-i',str(raw),'-af','loudnorm=I=-27:TP=-6:LRA=7','-ar','48000','-y',str(bed)],check=True)
# Keep the approved voice at unity gain; only the instrumental is ducked.
filters='[0:a]asplit=2[voice][key];[1:a][key]sidechaincompress=threshold=0.035:ratio=4:attack=15:release=350:makeup=1[ducked];[voice][ducked]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[a]'
dest=out/'graphsatchel-full-ja-v17.mp4'
subprocess.run([ff,'-hide_banner','-loglevel','error','-i',str(out/'graphsatchel-full-ja-v16.mp4'),'-i',str(bed),'-filter_complex',filters,'-map','0:v:0','-map','[a]','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-t',str(duration),'-movflags','+faststart','-y',str(dest)],check=True)
for ext in ['srt','vtt','txt']:
 source=out/('graphsatchel-full-ja-v16-script.txt' if ext=='txt' else f'graphsatchel-full-ja-v16.{ext}')
 target=out/('graphsatchel-full-ja-v17-script.txt' if ext=='txt' else f'graphsatchel-full-ja-v17.{ext}')
 target.write_text(source.read_text().replace('v16','v17'))
(B/'src/v17-generated.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n');(out/'v17-timing-report.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
(assets/'README.md').write_text('# GraphSatchel ambient score\n\nOriginal procedural instrumental composed for this demo. Generated from oscillators with a deterministic score; no external recordings or samples. 96 BPM, D major / B minor / G major / A suspended harmony. Warm pads and sparse electric-key tones; stereo delay; fade in/out. Source: scripts/add-bgm-v17.py. The mix keeps narration at unity and ducks only this music. No attribution to an external musician or stock-music provider is required.\n')
print('BGM mixed; video stream copied unchanged;',duration,'seconds')
