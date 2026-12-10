from pathlib import Path
import json,subprocess,re,os
B=Path(__file__).resolve().parents[1];out=B/'out/walkthrough';m=json.loads((out/'timing.json').read_text());movie=out/f'graphsatchel-walkthrough-ja-{os.environ.get("WALKTHROUGH_VERSION","v1")}.mp4';ff=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip();binaries=(B/'node_modules/@remotion/compositor-darwin-arm64').resolve();env={**os.environ,'DYLD_LIBRARY_PATH':str(binaries)}
r=json.loads(subprocess.check_output([str(binaries/'ffprobe'),'-v','error','-show_entries','format=duration,size:stream=codec_name,width,height,r_frame_rate,duration','-of','json',str(movie)],env=env));assert abs(float(r['format']['duration'])-m['totalFrames']/30)<.05
assert any(s.get('codec_name')=='h264' and s.get('width')==1920 and s.get('height')==1080 and s.get('r_frame_rate')=='30/1'for s in r['streams'])
assert any(s.get('codec_name')=='aac' for s in r['streams'])
for stream in r['streams']:assert abs(float(stream['duration'])-m['totalFrames']/30)<.05,stream
a=subprocess.run([ff,'-hide_banner','-i',str(movie),'-af','volumedetect','-f','null','-'],capture_output=True,text=True,check=True);peak=float(re.search(r'max_volume: ([-0-9.]+) dB',a.stderr)[1]);assert -30<peak<0
for s in m['scenes']:
 for c in s['cues']:assert c['start']+c['frames']<=s['frames']
frames=out/'export-frames';frames.mkdir(exist_ok=True)
for scene in ['opening','scope','ttl','prepare','hands-on','join','local-graph','record','outbox','review']:
 s=next(s for s in m['scenes'] if s['id']==scene);frame=s['start']+s['frames']-35;subprocess.run([ff,'-hide_banner','-loglevel','error','-ss',str(frame/30),'-i',str(movie),'-frames:v','1','-y',str(frames/(scene+'.png'))],check=True)
r.update({'fullDecode':'Passed','maxAudioDb':peak,'captions':sum(len(s['cues'])for s in m['scenes']),'timelineSeconds':m['totalFrames']/30,'captureMethod':'Isolated Playwright Chrome with fictional DB; actual UI recording edited to narrated chapters','offlineMethod':'App-level simulated offline with reload; not device airplane mode','listeningReview':'Not performed; signal and timing checked'})
(out/'validation.json').write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n');print(json.dumps(r,ensure_ascii=False,indent=2))
