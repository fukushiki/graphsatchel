"""Validate a music-only guide revision before copying it to the public assets."""
from pathlib import Path
import subprocess,json,hashlib,os,re,shutil
B=Path(__file__).resolve().parents[1];O=B/'out/launch-202612';FF=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip();BIN=B/'node_modules/@remotion/compositor-darwin-arm64';ENV={**os.environ,'DYLD_LIBRARY_PATH':str(BIN)}
report={};allpath=O/'media-validation.json';allmedia=json.loads(allpath.read_text())
def video_hash(p):return subprocess.check_output([FF,'-v','error','-i',str(p),'-map','0:v:0','-c','copy','-f','hash','-hash','sha256','-'],text=True).strip()
for film in json.loads((O/'guides-timing.json').read_text()):
 role=film['id'];stem=f'graphsatchel-{role}-guide-en-v1';movie=O/(stem+'.mp4');old=O/f'graphsatchel-{role}-guide-en-v1-silent.mp4'
 assert video_hash(movie)==video_hash(old),'Video changed'
 meta=json.loads(subprocess.check_output([str(BIN/'ffprobe'),'-v','error','-show_entries','format=duration,size:stream=codec_name,duration,nb_frames,width,height,channels,sample_rate','-of','json',str(movie)],env=ENV));expected=film['frames']/30
 for stream in meta['streams']:assert abs(float(stream['duration'])-expected)<.04
 assert meta['streams'][1]['channels']==2,'Stereo score must remain stereo'
 result=subprocess.run([FF,'-hide_banner','-i',str(movie),'-af','volumedetect','-f','null','-'],capture_output=True,text=True,check=True);peak=float(re.search(r'max_volume: ([\-\d.]+)',result.stderr)[1]);assert peak<-.2
 bed=B/f'public/launch-bgm/{role}-bright-fixed.wav';measurement=subprocess.run([FF,'-hide_banner','-i',str(bed),'-af','loudnorm=I=-33:TP=-8:LRA=8:print_format=json','-f','null','-'],capture_output=True,text=True,check=True)
 measured=json.loads(re.findall(r'\{[^{}]*"input_i"[^{}]*\}',measurement.stderr,re.S)[-1]);settings=json.loads((bed.parent/f'{role}-settings.json').read_text());assert abs(float(measured['input_i'])-settings['lufs'])<.3
 for ext in ['.vtt','.ja.vtt','.srt']:assert (O/(stem+ext)).read_bytes()==(B.parents[1]/'frontend/public/media'/(stem+ext)).read_bytes()
 sha=hashlib.sha256(movie.read_bytes()).hexdigest();report[role]={'metadata':meta,'videoStreamUnchanged':True,'narrationSource':f'{role}-narration.wav (unchanged PCM timeline)','music':settings,'measuredBgmLufs':float(measured['input_i']),'maxVolumeDb':peak,'fullDecode':True,'sha256':sha}
 allmedia[stem].update({'metadata':meta,'maxVolumeDb':peak,'sha256':sha,'musicRevision':settings['title']})
 print('PASS',role,'video unchanged, peak',peak,'music',measured['input_i'],'LUFS',flush=True)
for name in ['graphsatchel-demo-en-calm-v3','graphsatchel-demo-en-energetic-v3']:assert hashlib.sha256((O/(name+'.mp4')).read_bytes()).hexdigest()==allmedia[name]['sha256']
assert hashlib.sha256((B/'public/launch-bgm/alex-bright-fixed.wav').read_bytes()).hexdigest()!=hashlib.sha256((B/'public/launch-bgm/manager-bright-fixed.wav').read_bytes()).hexdigest()
for role in report:
 p=O/f'graphsatchel-{role}-guide-en-v1.mp4';shutil.copy2(p,B.parents[1]/'frontend/public/media'/p.name)
(O/'guide-bright-bgm-validation.json').write_text(json.dumps(report,indent=2));allpath.write_text(json.dumps(allmedia,indent=2))
