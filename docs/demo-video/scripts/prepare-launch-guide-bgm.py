"""Two original, sample-free brighter guide scores. Constant gain; no ducking.
Run: uv run --with numpy python scripts/prepare-launch-guide-bgm.py
"""
from pathlib import Path
import json, re, subprocess, wave
import numpy as np
B=Path(__file__).resolve().parents[1];O=B/'out/launch-202612';D=B/'public/launch-bgm';D.mkdir(exist_ok=True)
FF=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip();SR=24000
import os
JA=os.environ.get('GUIDE_LANG')=='ja';LANGTAG='-ja' if JA else ''
films=json.loads((O/('guides-timing-ja.json' if JA else 'guides-timing.json')).read_text())
settings={
 'alex':{'bpm':116,'lufs':-33.5,'seed':417,'title':'Daylight fieldwork','character':'Bright marimba/plucked keys, light walking bass and a soft brushed pulse','chords':[[48,55,59,62,64],[45,52,55,59,60],[41,48,52,55,57],[43,50,55,57,59]]},
 'manager':{'bpm':102,'lufs':-34.5,'seed':823,'title':'A clear plan','character':'Warm electric-piano chords, a gentle upper response and a relaxed groove','chords':[[41,48,52,55,57],[40,47,50,55,59],[38,45,48,52,53],[34,41,45,48,50]]}
}
def hz(m):return 440*2**((m-69)/12)
for film in films:
 role=film['id'];cfg=settings[role];duration=film['frames']/30;n=round(duration*SR);mix=np.zeros((n,2),dtype=np.float64);rng=np.random.default_rng(cfg['seed']);beat=60/cfg['bpm'];bar=beat*4
 def put(start,tone,level,pan=0):
  at=round(start*SR)
  if at>=n:return
  tone=tone[:n-at];mix[at:at+len(tone)]+=tone[:,None]*level*np.sqrt(np.array([(1-pan)/2,(1+pan)/2]))
 def note(start,midi,seconds,level,kind='pluck',pan=0):
  length=min(round(seconds*SR),n-round(start*SR))
  if length<=0:return
  t=np.arange(length)/SR;f=hz(midi)
  if kind=='rhodes':
   tone=(np.sin(2*np.pi*f*t+.33*np.sin(2*np.pi*f*2*t)*np.exp(-t/.2))+.16*np.sin(2*np.pi*f*2*t)*np.exp(-t/.5))*(1-np.exp(-t/.018))*np.exp(-t/1.3)
  elif kind=='bass':
   tone=(np.sin(2*np.pi*f*t)+.13*np.sin(2*np.pi*f*2*t))*(1-np.exp(-t/.025))*np.exp(-t/.43)
  elif kind=='pad':
   tone=(np.sin(2*np.pi*f*t)+.16*np.sin(2*np.pi*f*2*t))*(1-np.exp(-t/.28))*np.exp(-t/2.6)
  else:
   tone=(np.sin(2*np.pi*f*t+.4*np.sin(2*np.pi*f*3*t)*np.exp(-t/.05))+.16*np.sin(2*np.pi*f*2*t)*np.exp(-t/.12))*(1-np.exp(-t/.008))*np.exp(-t/.43)
  tone*=np.minimum(1,np.maximum(0,(seconds-t)/.14));put(start,tone,level,pan)
 def brush(start,level):
  t=np.arange(round(SR*.09))/SR;noise=rng.normal(0,1,len(t));noise=np.convolve(noise,np.ones(4)/4,mode='same');put(start,noise*(1-np.exp(-t/.005))*np.exp(-t/.019),level,.22)
 def pulse(start,level):
  t=np.arange(round(SR*.2))/SR;tone=np.sin(2*np.pi*(54*t+3*(1-np.exp(-t/.025))))*(1-np.exp(-t/.006))*np.exp(-t/.055);put(start,tone,level)
 # Eight-bar phrases use a stable major/add-nine palette, sparse replies and rests.
 for k,start in enumerate(np.arange(0,duration,bar)):
  chord=cfg['chords'][(k//2)%4];phrase=(k//8)%3
  if role=='alex':
   for off in [0,1.5,3]:
    for j,m in enumerate(chord[1:]):note(start+off*beat+j*.012,m+12,1.1,.025,'rhodes',(j-1.5)*.22)
   pattern=[0,2,3,1,2,3,2,1] if phrase!=1 else [0,2,1,3,2,1,3,2]
   for j,ix in enumerate(pattern):
    if j==7 and k%4==3:continue
    note(start+j*.5*beat,chord[1:][ix]+12,.8,.049*(.88+rng.random()*.18),'pluck',-.26 if j%2==0 else .26)
   for off,m in [(0,chord[0]),(2,chord[0]+7),(3.5,chord[0]+12)]:note(start+off*beat,m,.65,.077,'bass')
   for off in [0,2]:pulse(start+off*beat,.019)
   for off in [.5,1.5,2.5,3.5]:brush(start+off*beat,.007)
  else:
   for off in [0,2.5]:
    for j,m in enumerate(chord[1:]):note(start+off*beat+j*.018,m+12,2.2,.044,'rhodes',(j-1.5)*.24)
   for j,m in enumerate(chord[2:]):note(start+j*.035,m,bar*1.05,.011,'pad',(j-1)*.3)
   response=[(1,chord[-1]+12),(1.75,chord[-2]+12),(3.25,chord[-3]+12)] if k%2==0 else [(1.5,chord[-2]+12),(3,chord[-1]+12)]
   for off,m in response:note(start+off*beat,m,1.2,.027,'rhodes',.32)
   note(start,chord[0],1.2,.065,'bass');note(start+2*beat,chord[0]+7,.8,.045,'bass')
   for off in [0,2]:pulse(start+off*beat,.013)
   for off in [1,3]:brush(start+off*beat,.006)
 # Short, quiet stereo ambience, not a changing gain envelope under speech.
 dry=mix.copy()
 for seconds,gain in [(.13,.13),(.27,.07),(.41,.035)]:
  shift=round(seconds*SR);mix[shift:]+=dry[:-shift,::-1]*gain
 t=np.arange(n)/SR;mix*=np.minimum(1,t/1.6)[:,None]*np.minimum(1,np.maximum(0,(duration-t)/2.5))[:,None]
 mix*=.7/max(.001,float(np.max(np.abs(mix))))
 raw=D/f'{role}{LANGTAG}-bright-original.wav'
 with wave.open(str(raw),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes(np.round(mix*32767).astype('<i2').tobytes())
 measurement=subprocess.run([FF,'-hide_banner','-i',str(raw),'-af',f'loudnorm=I={cfg["lufs"]}:TP=-8:LRA=8:print_format=json','-f','null','-'],capture_output=True,text=True,check=True)
 values=json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}',measurement.stderr,re.S)[-1]);gain=cfg['lufs']-float(values['input_i']);dest=D/f'{role}{LANGTAG}-bright-fixed.wav'
 subprocess.run([FF,'-hide_banner','-loglevel','error','-i',str(raw),'-af',f'volume={gain:.8f}dB','-ar','48000','-c:a','pcm_s16le','-y',str(dest)],check=True)
 (D/f'{role}{LANGTAG}-settings.json').write_text(json.dumps({**cfg,'seconds':duration,'constantGainDb':gain,'ducking':False,'externalSamples':False,'normalization':'Measurement followed by a single constant gain; endpoint fades only'},indent=2))
 print('Prepared',role,cfg['title'],cfg['bpm'],'BPM',cfg['lufs'],'LUFS',flush=True)
