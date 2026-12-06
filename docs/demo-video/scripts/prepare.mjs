import {execFileSync} from 'node:child_process';
import {mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, statSync, renameSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

if (process.platform !== 'darwin') throw new Error('初期版の音声準備は macOS 専用です。');
const fps = 30;
const voice = process.env.VIDEO_VOICE || 'Kyoko';
const briefFile = process.argv[2] || process.env.VIDEO_BRIEF || 'briefs/demo.json';
const brief = JSON.parse(readFileSync(briefFile, 'utf8'));
const theme = process.env.VIDEO_THEME || brief.theme || 'paper';
if (!['paper','paper-dark'].includes(theme)) throw new Error('theme は paper または paper-dark を指定してください。');
// This screen-focused production currently uses the kit's existing asset layout.
const layouts = ['asset'];
const isText = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max && !/[\u0000-\u001f]/u.test(value);
if (!isText(brief.title, 80) || !Array.isArray(brief.scenes) || !brief.scenes.length || brief.scenes.length > 24) throw new Error('タイトルと1〜24シーンを指定してください。');
const ids = new Set();
const figures = [];
for (const scene of brief.scenes) {
  if (typeof scene.id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,31}$/.test(scene.id) || ids.has(scene.id)) throw new Error('重複か無効なシーンIDです。');
  ids.add(scene.id);
  if (!layouts.includes(scene.layout) || !isText(scene.title, 36) || !isText(scene.label, 28)) throw new Error('シーン設定が不正です: '+scene.id);
  if (!Array.isArray(scene.lines) || !scene.lines.length || scene.lines.length > 8 || !scene.lines.every(x=>isText(x,65))) throw new Error('字幕は1シーン1〜8行、1行65文字以下です: '+scene.id);
  if (scene.layout==='diagram' && (!Array.isArray(scene.steps) || scene.steps.length<2 || scene.steps.length>4 || !scene.steps.every(x=>isText(x,8)))) throw new Error('図のステップを2〜4個指定してください: '+scene.id);
  if (scene.image !== undefined && (!['asset','closeup'].includes(scene.layout) || typeof scene.image !== 'string' || !/^assets\/[a-zA-Z0-9_-]+\.(png|jpeg|jpg|webp)$/i.test(scene.image) || !statSync('public/'+scene.image,{throwIfNoEntry:false})?.isFile())) throw new Error('画像は public/assets 内のPNG、JPEG、WebPです: '+scene.id);
  if (scene.video !== undefined && (scene.layout !== 'asset' || typeof scene.video !== 'string' || !/^assets\/[a-zA-Z0-9_-]+\.mp4$/i.test(scene.video) || !statSync('public/'+scene.video,{throwIfNoEntry:false})?.isFile() || scene.image !== undefined)) throw new Error('動画はassetの public/assets 内のMP4を指定し、imageと併用しないでください: '+scene.id);
  if (scene.trimBefore !== undefined && (!scene.video || !Number.isInteger(scene.trimBefore) || scene.trimBefore < 0)) throw new Error('trimBeforeは動画の開始フレームを0以上の整数で指定してください: '+scene.id);
  figures.push(scene);
}

function duration(file) {
  const b = readFileSync(file);
  if (b.toString('ascii',0,4)!=='RIFF' || b.toString('ascii',8,12)!=='WAVE') throw new Error('WAVの形式が不正です。');
  let rate=0, size=0;
  for (let i=12;i+8<=b.length;) {
    const tag=b.toString('ascii',i,i+4), length=b.readUInt32LE(i+4);
    if (i+8+length>b.length) throw new Error('WAVが途中で切れています。');
    if (tag==='fmt ' && length>=16) rate=b.readUInt32LE(i+16);
    if (tag==='data') size=length;
    i+=8+length+length%2;
  }
  if (!rate || !size) throw new Error('ナレーションの長さを取得できません。');
  return size/rate;
}
function srtTime(frame) {
  const ms=Math.round(frame*1000/fps);
  return [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(v=>String(v).padStart(2,'0')).join(':')+','+String(ms%1000).padStart(3,'0');
}

const dir=mkdtempSync(join(tmpdir(),'video-voice-'));
const scenes=[]; const srt=[]; let start=0;
try {
  mkdirSync('public/generated',{recursive:true});
  mkdirSync('out',{recursive:true});
  for (const s of figures) {
    let next=8;
    const cues=s.lines.map((line,i)=>{
      const stem=s.id+'-'+i;
      const text=join(dir,stem+'.txt'), aiff=join(dir,stem+'.aiff'), wave=join(dir,stem+'.wav');
      writeFileSync(text,line+'\n');
      execFileSync('/usr/bin/say',['-v',voice,'-o',aiff,'-f',text],{stdio:'inherit'});
      execFileSync('/usr/bin/afconvert',['-f','WAVE','-d','LEI16',aiff,wave],{stdio:'inherit'});
      const frames=Math.ceil(duration(wave)*fps)+2;
      const from=next;
      next+=frames+5;
      const file='generated/'+stem+'.wav';
      srt.push((srt.length+1)+'\n'+srtTime(start+from)+' --> '+srtTime(start+from+frames)+'\n'+line);
      writeFileSync('public/'+file,readFileSync(wave));
      return {text:line,start:from,frames,file};
    });
    const frames=Math.max(next+4,60);
    scenes.push({id:s.id,layout:s.layout,title:s.title,label:s.label,steps:s.steps??[],image:s.image??'',video:s.video??'',trimBefore:s.trimBefore??0,start,frames,cues});
    start+=frames;
  }
  const output='src/generated.json';
  writeFileSync(output+'.tmp',JSON.stringify({title:brief.title,theme,fps,totalFrames:start,scenes},null,2)+'\n');
  renameSync(output+'.tmp',output);
  writeFileSync('out/demo.srt',srt.join('\n\n')+'\n');
  console.log(scenes.length+' scenes / '+(start/fps).toFixed(2)+' seconds / '+voice);
} finally {
  rmSync(dir,{recursive:true,force:true});
}
