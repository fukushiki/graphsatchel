"""Validate the exported Japanese v17 movie and extract review frames."""
from pathlib import Path
import json,os,subprocess,re
B=Path(__file__).resolve().parents[1];m=json.loads((B/'src/v17-generated.json').read_text());out=B/'out';movie=out/'graphsatchel-full-ja-v17.mp4'
binaries=(B/'node_modules/@remotion/compositor-darwin-arm64').resolve()
os.environ['DYLD_LIBRARY_PATH']=str(binaries)
ffprobe=binaries/'ffprobe'
ffmpeg=os.environ.get('FFMPEG_BIN')
if not ffmpeg:
 cached=Path('/tmp/graphsatchel-full-ffmpeg.txt')
 ffmpeg=cached.read_text().strip() if cached.exists() else str(binaries/'ffmpeg')
report=json.loads(subprocess.check_output([str(ffprobe),'-v','error','-show_entries','format=duration,size:stream=codec_name,width,height,r_frame_rate,duration','-of','json',str(movie)]))
assert abs(float(report['format']['duration'])-m['totalFrames']/m['fps'])<.04
assert m['totalFrames']<3600
assert any(s['codec_name']=='h264' and s['width']==1280 and s['height']==720 and s['r_frame_rate']=='30/1' for s in report['streams'])
assert any(s['codec_name']=='aac' for s in report['streams'])
r=subprocess.run([ffmpeg,'-hide_banner','-i',str(movie),'-af','volumedetect','-f','null','-'],capture_output=True,text=True,check=True)
assert 'max_volume: -inf' not in r.stderr
max_volume=re.search(r'max_volume: ([^\n]+)',r.stderr);assert max_volume
frames=out/'v17-export-frames';frames.mkdir(exist_ok=True)
for s in m['scenes']:
 cue=s['cues'][-1];frame=s['start']+cue['start']+min(75,cue['frames']-2)
 subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-ss',str(frame/m['fps']),'-i',str(movie),'-frames:v','1','-q:v','2','-y',str(frames/(s['id']+'.jpg'))],check=True)
silence=subprocess.run([ffmpeg,'-hide_banner','-i',str(movie),'-af','silencedetect=noise=-42dB:d=0.6','-f','null','-'],capture_output=True,text=True,check=True)
gaps=[float(x) for x in re.findall(r'silence_duration: ([0-9.]+)',silence.stderr)]
assert not gaps or max(gaps,default=0)<1.2,gaps
report['longestSilenceSeconds']=max(gaps,default=0)
report['silenceThreshold']='-42 dB / minimum 0.6s'
report['speech']='Approved v16 narration plus original ambient BGM; narration unity gain, music ducked'
report.update({'timelineSeconds':m['totalFrames']/m['fps'],'fullDecode':'Passed: video and audio streams decoded completely','audioMaxVolume':max_volume[1],'captions':sum(len(s['cues']) for s in m['scenes']),'source':'Japanese v17 brief; 9 scenes; real captures plus explanatory animation','listeningReview':'Not performed; signal and timing checked, pronunciation and prosody not assessed'})
(out/'graphsatchel-full-ja-v17-validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))

# Verify the encoded picture stream was preserved byte-for-byte.
def video_hash(p):
 return subprocess.check_output([ffmpeg,'-v','error','-i',str(p),'-map','0:v:0','-c','copy','-f','hash','-hash','sha256','-']).decode().strip()
assert video_hash(movie)==video_hash(out/'graphsatchel-full-ja-v16.mp4')
report['videoStreamUnchanged']=True
report['bgm']='Original procedural ambient score; no external samples; music normalized -27 LUFS before narration-driven ducking'
(out/'graphsatchel-full-ja-v17-validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print('PASS: identical encoded video stream; original ambient BGM mixed')
