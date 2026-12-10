import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';

const installedChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const chrome = process.env.VIDEO_CHROME || (existsSync(installedChrome) ? installedChrome : '');
const browser = chrome ? ['--browser-executable='+chrome,'--chrome-mode=chrome-for-testing'] : [];
const cast = process.argv.includes('--cast');
const still = process.argv.includes('--still') || cast;
const total = JSON.parse(readFileSync('src/generated.json','utf8')).totalFrames;
const output = process.env.VIDEO_OUTPUT || (cast ? 'out/people.png' : still ? 'out/preview.png' : 'out/rough-ja.mp4');
const frame = Number(process.env.VIDEO_FRAME ?? (cast ? 0 : Math.floor(total/3)));
if (!Number.isInteger(frame) || frame < 0 || frame >= total) throw new Error('VIDEO_FRAME is outside the timeline');
const concurrency = Number(process.env.VIDEO_CONCURRENCY ?? 1);
if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 4) throw new Error('VIDEO_CONCURRENCY must be between 1 and 4');
const args = still
  ? ['still','src/index.ts',cast ? 'People' : 'Explainer',output,'--frame='+frame]
  : ['render','src/index.ts','Explainer',output,'--codec=h264','--concurrency='+concurrency];
if (process.env.VIDEO_FRAMES) {
  const range=/^(\d+)-(\d+)$/.exec(process.env.VIDEO_FRAMES);
  if (still || !range || Number(range[1])>Number(range[2]) || Number(range[2])>=total) throw new Error('VIDEO_FRAMES must be an inclusive start-end range inside the video timeline');
  args.push('--frames='+process.env.VIDEO_FRAMES);
}
const run=spawnSync('./node_modules/.bin/remotion', [...args,...browser],{stdio:'inherit'});
if (run.error) throw run.error;
process.exit(run.status ?? 1);
