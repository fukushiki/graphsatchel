"""Validate the exported Japanese en-v2 movie and extract review frames."""
from pathlib import Path
import json,os,subprocess,re
B=Path(__file__).resolve().parents[1];m=json.loads((B/'src/en-v2-generated.json').read_text());out=B/'out';movie=out/'graphsatchel-full-en-v2.mp4'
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
for stream in report['streams']:assert abs(float(stream['duration'])-m['totalFrames']/m['fps'])<.04
r=subprocess.run([ffmpeg,'-hide_banner','-i',str(movie),'-af','volumedetect','-f','null','-'],capture_output=True,text=True,check=True)
assert 'max_volume: -inf' not in r.stderr
max_volume=re.search(r'max_volume: ([^\n]+)',r.stderr);assert max_volume
silence=subprocess.run([ffmpeg,'-hide_banner','-i',str(movie),'-af','silencedetect=noise=-42dB:d=0.6','-f','null','-'],capture_output=True,text=True,check=True)
gaps=[float(x) for x in re.findall(r'silence_duration: ([0-9.]+)',silence.stderr)]
assert not gaps or max(gaps,default=0)<1.2,gaps
report['longestSilenceSeconds']=max(gaps,default=0)
report['silenceThreshold']='-42 dB / minimum 0.6s'
report['speech']='AWS Polly Matthew, male English neural voice,100% rate; original ambient BGM at constant gain, no ducking'
report.update({'timelineSeconds':m['totalFrames']/m['fps'],'fullDecode':'Passed: video and audio streams decoded completely','audioMaxVolume':max_volume[1],'captions':sum(len(s['cues']) for s in m['scenes']),'source':'English v2 brief; 10 scenes; real captures plus explanatory animation','listeningReview':'Not performed; signal and timing checked, pronunciation and prosody not assessed'})
(out/'graphsatchel-full-en-v2-validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False,indent=2))


frames=out/'en-v2-export-frames';frames.mkdir(exist_ok=True)
for scene in m['scenes']:
 cues=scene['cues'] or [{'start':0,'frames':90}]
 for i,cue in enumerate(cues,1):
  frame=scene['start']+cue['start']+min(60,cue['frames']-2)
  subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-ss',str(frame/30),'-i',str(movie),'-frames:v','1','-y',str(frames/(scene['id']+'-'+str(i)+'.png'))],check=True)
assert float(max_volume[1].split()[0])<0
report['voice']='Matthew / male / en-US / neural'
report['mix']=json.loads((out/'en-v2-bgm-settings.json').read_text())
(out/'graphsatchel-full-en-v2-validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print('PASS: English male voice version, matching stream durations, exported review frames')
