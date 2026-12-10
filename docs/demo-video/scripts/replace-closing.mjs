// Reuse the unchanged Japanese lead-in and join a newly rendered final scene.
import {spawnSync} from 'node:child_process';
import {existsSync,realpathSync} from 'node:fs';
import {resolve,join} from 'node:path';

const [source,closing,startFrame,output]=process.argv.slice(2);
if (!source || !closing || !output || !/^\d+$/.test(startFrame ?? '') || Number(startFrame)<=0) throw new Error('Usage: node scripts/replace-closing.mjs source.mp4 closing.mp4 startFrame output.mp4');
if (!existsSync(source) || !existsSync(closing) || [source,closing].some(p=>resolve(p)===resolve(output))) throw new Error('Inputs must exist and output must be a separate file');
const binaryDir=realpathSync('node_modules/@remotion/compositor-darwin-arm64');
const end=Number(startFrame)/30;
// Both inputs start at timestamp zero; only trim the unchanged lead-in's end.
const filter=`[0:v]trim=end_frame=${startFrame}[v0];[0:a]atrim=end=${end}[a0];[v0][a0][1:v][1:a]concat=n=2:v=1:a=1[v][a]`;
const result=spawnSync(join(binaryDir,'ffmpeg'),['-hide_banner','-v','error','-i',source,'-i',closing,'-filter_complex',filter,'-map','[v]','-map','[a]','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','-y',output],{env:{...process.env,DYLD_LIBRARY_PATH:binaryDir},stdio:'inherit'});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
