from pathlib import Path
from concurrent.futures import ThreadPoolExecutor,as_completed
import hashlib,json,os,re,subprocess
B=Path(__file__).resolve().parents[1];O=B/'out/launch-202612';FF=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip();BIN=B/'node_modules/@remotion/compositor-darwin-arm64';ENV={**os.environ,'DYLD_LIBRARY_PATH':str(BIN)}
films=json.loads((O/'guides-timing.json').read_text());expected={'graphsatchel-demo-en-calm-v3':96.7,'graphsatchel-demo-en-energetic-v3':96.7,**{f'graphsatchel-{f["id"]}-guide-en-v1':f['frames']/30 for f in films}}
jfilms=json.loads((O/'guides-timing-ja.json').read_text())
expected.update({'graphsatchel-demo-ja-calm-v1':115.7,'graphsatchel-demo-ja-energetic-v1':115.7,**{f'graphsatchel-{f["id"]}-guide-ja-v1':f['frames']/30 for f in jfilms}})
def audiohash(path):return subprocess.check_output([FF,'-v','error','-i',str(path),'-map','0:a:0','-c','copy','-f','hash','-hash','sha256','-'],text=True).strip()
def validate(stem,seconds):
 movie=O/(stem+'.mp4');meta=json.loads(subprocess.check_output([str(BIN/'ffprobe'),'-v','error','-show_entries','format=duration,size:stream=codec_name,duration,nb_frames,width,height,r_frame_rate','-of','json',str(movie)],env=ENV))
 assert abs(float(meta['format']['duration'])-seconds)<.04,(stem,meta)
 for stream in meta['streams']:assert abs(float(stream['duration'])-seconds)<.04,(stem,stream)
 assert [s['codec_name'] for s in meta['streams']]==['h264','aac']
 check=subprocess.run([FF,'-hide_banner','-i',str(movie),'-af','volumedetect','-f','null','-'],capture_output=True,text=True,check=True)
 peak=float(re.search(r'max_volume: ([\-\d.]+)',check.stderr)[1]);assert -20<peak<-.2,(stem,peak)
 counts={}
 for ext in ['.vtt','.en.vtt' if '-ja-' in stem else '.ja.vtt']:
  text=(O/(stem+ext)).read_text();assert text.startswith('WEBVTT\n');assert '&#' not in text and '<sub' not in text
  cues=re.findall(r'(\d\d):(\d\d):(\d\d)\.(\d{3}) --> (\d\d):(\d\d):(\d\d)\.(\d{3})',text);assert len(cues)>=22
  prev=-1
  for cue in cues:
   x=[int(z) for z in cue];start=x[0]*3600+x[1]*60+x[2]+x[3]/1000;end=x[4]*3600+x[5]*60+x[6]+x[7]/1000;assert 0<=start<end<=seconds+.05 and start>=prev,(stem,cue);prev=start
  counts[ext]=len(cues)
 return stem,{'metadata':meta,'fullDecode':True,'maxVolumeDb':peak,'captionCounts':counts,'sha256':hashlib.sha256(movie.read_bytes()).hexdigest()}
report={}
with ThreadPoolExecutor(max_workers=2) as pool:
 for f in as_completed([pool.submit(validate,n,s) for n,s in expected.items()]):name,data=f.result();report[name]=data;print('Validated',name,flush=True)
reference=audiohash((B/'out/archive/previous-2026-12-10/graphsatchel-full-en-v2.mp4') if (B/'out/archive/previous-2026-12-10').exists() else (B/'out/graphsatchel-full-en-v2.mp4'));assert all(audiohash(O/(name+'.mp4'))==reference for name in expected if '-demo-en-' in name)
jreference=audiohash(B/'out/archive/previous-2026-12-10/graphsatchel-full-ja-v19.mp4');assert all(audiohash(O/(name+'.mp4'))==jreference for name in expected if '-demo-ja-' in name)
report['japaneseConcept']={'aacStreamIdenticalToOriginal':True,'duration':115.7}
report['comparison']={'sameDurationSeconds':96.7,'aacStreamIdenticalToOriginal':True,'narrationAndBgmUnchanged':True}
for film in films:
 data=subprocess.run([FF,'-hide_banner','-i',str(O/f'{film["id"]}-narration.wav'),'-af','silencedetect=noise=-42dB:d=0.8','-f','null','-'],capture_output=True,text=True,check=True)
 gaps=[float(x) for x in re.findall(r'silence_duration: ([0-9.]+)',data.stderr)];longest=max(gaps,default=0);assert longest<1.7,(film['id'],longest);report[film['id']+'NarrationSilence']={'thresholdDb':-42,'minimumSeconds':.8,'longestSeconds':longest}
report['listeningReview']='Not independently performed; codec, audio signal, silence timing and visual frames were checked.'
(O/'media-validation.json').write_text(json.dumps(report,indent=2));print('All eight exports decoded, captions checked; concept AAC streams identical.')
