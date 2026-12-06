import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';

const installedChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const chrome = process.env.VIDEO_CHROME || (existsSync(installedChrome) ? installedChrome : '');
const browser = chrome ? ['--browser-executable='+chrome,'--chrome-mode=chrome-for-testing'] : [];
const still = process.argv.includes('--still');
const total = JSON.parse(readFileSync('src/generated.json','utf8')).totalFrames;
const output = process.env.VIDEO_OUTPUT || (still ? 'out/preview.png' : 'out/rough-ja.mp4');
const frame = Number(process.env.VIDEO_FRAME ?? Math.floor(total/3));
if (!Number.isInteger(frame) || frame < 0 || frame >= total) throw new Error('VIDEO_FRAME is outside the timeline');
const args = still
  ? ['still','src/index.ts','Explainer',output,'--frame='+frame]
  : ['render','src/index.ts','Explainer',output,'--codec=h264','--concurrency=1'];
const run=spawnSync('./node_modules/.bin/remotion', [...args,...browser],{stdio:'inherit'});
if (run.error) throw run.error;
process.exit(run.status ?? 1);
