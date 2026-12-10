import {execFileSync} from 'node:child_process';
import {mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, statSync, renameSync, realpathSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {pollyConfig,pollySsml,synthesizePolly} from './polly.mjs';

if (process.platform !== 'darwin') throw new Error('初期版の音声準備は macOS 専用です。');
const fps = 30;
const briefFile = process.argv[2] || process.env.VIDEO_BRIEF || 'briefs/demo.json';
const brief = JSON.parse(readFileSync(briefFile, 'utf8'));
const language = brief.language || 'ja';
if (!['ja','en'].includes(language)) throw new Error('language must be ja or en.');
const provider=process.env.VIDEO_TTS || 'macos';
if (!['macos','polly'].includes(provider)) throw new Error('VIDEO_TTS must be macos or polly');
const voice = process.env.VIDEO_VOICE || (provider==='polly' ? (language==='en' ? 'Danielle' : 'Kazuha') : (language==='en' ? 'Samantha' : 'Kyoko'));
const polly=provider==='polly' ? pollyConfig(voice) : null;
const audioSpeed=Number(process.env.VIDEO_AUDIO_SPEED || 1);
if (!Number.isFinite(audioSpeed) || audioSpeed<0.8 || audioSpeed>1.2) throw new Error('VIDEO_AUDIO_SPEED must be between 0.8 and 1.2');
const theme = process.env.VIDEO_THEME || brief.theme || 'paper';
if (!['paper','paper-dark'].includes(theme)) throw new Error('theme は paper または paper-dark を指定してください。');
// This screen-focused production currently uses the kit's existing asset layout.
const layouts = ['asset'];
const isText = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max && !/[\u0000-\u001f]/u.test(value);
if (!isText(brief.title, 80) || !Array.isArray(brief.scenes) || !brief.scenes.length || brief.scenes.length > 24) throw new Error('タイトルと1〜24シーンを指定してください。');
if (brief.maxSeconds !== undefined && (!Number.isFinite(brief.maxSeconds) || brief.maxSeconds <= 0 || brief.maxSeconds > 120)) throw new Error('maxSecondsは120以下の正数です。');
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
  if (!['alex','morgan','sam'].includes(scene.actor)) throw new Error('actorはalex、morgan、samを指定してください: '+scene.id);
  if (scene.visual !== undefined && !['capture','carry','handoff','policy','workflow','facility','endcard'].includes(scene.visual)) throw new Error('visualが不正です: '+scene.id);
  if (scene.visual === 'facility' && !scene.image) throw new Error('facilityの背景画像が必要です: '+scene.id);
  if ((!scene.visual || scene.visual === 'capture') && !scene.image && !scene.video) throw new Error('画面素材が必要です: '+scene.id);
  if (scene.visual === 'workflow' && (!Array.isArray(scene.stages) || scene.stages.length < 2 || scene.stages.length > 4 || !scene.stages.every(x=>isText(x.heading,25)&&isText(x.detail,40)) || !isText(scene.note,180))) throw new Error('workflowのstagesとnoteが不正です: '+scene.id);
  if (scene.device !== undefined && (scene.device !== 'tablet' || !scene.image || !isText(scene.calloutHeading,60) || !Array.isArray(scene.calloutLines) || !scene.calloutLines.length || scene.calloutLines.length>4 || !scene.calloutLines.every(x=>isText(x,65)))) throw new Error('tabletの画像と補足が不正です: '+scene.id);
  if (scene.introImage !== undefined && (scene.device !== 'tablet' || !/^assets\/[a-zA-Z0-9_-]+\.png$/i.test(scene.introImage) || !statSync('public/'+scene.introImage,{throwIfNoEntry:false})?.isFile())) throw new Error('introImageはtablet用のPNGを指定してください: '+scene.id);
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
      // Keep the brand spelling in captions while giving Japanese speech its reading.
      const spokenLine=language==='ja'
        ? line.replaceAll('Relate','リレート').replaceAll('LLM','エルエルエム')
        : line.replace(/\bLLM\b/g,'L L M').replace(/\bNIC\b/g,'N I C').replaceAll('GraphSatchel','Graph Satchel');
      const ssml=polly ? pollySsml(spokenLine,polly) : '';
      const identity=polly ? {...polly,ssml} : {voice,line:spokenLine};
      const hash=createHash('sha256').update(JSON.stringify(identity)).digest('hex');
      const file='generated/'+hash+'.wav';
      if (!statSync('public/'+file,{throwIfNoEntry:false})?.isFile()) {
        if (polly) synthesizePolly(ssml,polly,join(dir,stem),wave);
        else {
          writeFileSync(text,spokenLine+'\n');
          execFileSync('/usr/bin/say',['-v',voice,'-o',aiff,'-f',text],{stdio:'inherit'});
          execFileSync('/usr/bin/afconvert',['-f','WAVE','-d','LEI16',aiff,wave],{stdio:'inherit'});
        }
        duration(wave); // Never cache an empty or invalid synthesis result.
        writeFileSync('public/'+file,readFileSync(wave));
      }
      let timedFile=file;
      if (audioSpeed!==1) {
        const timedHash=createHash('sha256').update(JSON.stringify({source:hash,audioSpeed})).digest('hex');
        timedFile='generated/'+timedHash+'.wav';
        if (!statSync('public/'+timedFile,{throwIfNoEntry:false})?.isFile()) {
          const binaries=realpathSync('node_modules/@remotion/compositor-darwin-arm64');
          const adjusted=join(dir,stem+'-timed.wav');
          execFileSync(join(binaries,'ffmpeg'),['-hide_banner','-v','error','-i','public/'+file,'-af','atempo='+audioSpeed,'-c:a','pcm_s16le','-y',adjusted],{env:{...process.env,DYLD_LIBRARY_PATH:binaries},stdio:'inherit'});
          duration(adjusted);
          writeFileSync('public/'+timedFile,readFileSync(adjusted));
        }
      }
      const frames=Math.ceil(duration('public/'+timedFile)*fps)+2;
      const from=next;
      next+=frames+5;
      srt.push((srt.length+1)+'\n'+srtTime(start+from)+' --> '+srtTime(start+from+frames)+'\n'+line);
      return {text:line,start:from,frames,file:timedFile};
    });
    const frames=Math.max(next+4,60)+(s.visual==='endcard' ? fps : 0);
    scenes.push({id:s.id,layout:s.layout,title:s.title,label:s.label,actor:s.actor,visual:s.visual??'capture',device:s.device??'',introImage:s.introImage??'',calloutHeading:s.calloutHeading??'',calloutLines:s.calloutLines??[],stages:s.stages??[],note:s.note??'',steps:s.steps??[],image:s.image??'',video:s.video??'',trimBefore:s.trimBefore??0,start,frames,cues});
    start+=frames;
    console.log(s.id+' / '+(frames/fps).toFixed(2)+' s / cumulative '+(start/fps).toFixed(2)+' s');
  }
  writeFileSync('out/timing-report.json',JSON.stringify({brief:briefFile,provider,voice,audioSpeed,...(polly ? {engine:polly.engine,region:polly.region,rate:polly.rate} : {}),seconds:start/fps,scenes:scenes.map(s=>({id:s.id,seconds:s.frames/fps}))},null,2)+'\n');
  if (brief.maxSeconds && start/fps > brief.maxSeconds) throw new Error('音声が '+(start/fps).toFixed(2)+' 秒です。台本を短縮してください（上限 '+brief.maxSeconds+' 秒）。');
  const output='src/generated.json';
  writeFileSync(output+'.tmp',JSON.stringify({title:brief.title,theme,fps,totalFrames:start,scenes},null,2)+'\n');
  renameSync(output+'.tmp',output);
  writeFileSync('out/demo.srt',srt.join('\n\n')+'\n');
  console.log(scenes.length+' scenes / '+(start/fps).toFixed(2)+' seconds / '+voice);
} finally {
  rmSync(dir,{recursive:true,force:true});
}
