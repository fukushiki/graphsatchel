import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill,renderMedia} from '@remotion/renderer';
import {readFileSync,mkdirSync,existsSync} from 'node:fs';
import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const data=JSON.parse(readFileSync(path.join(root,'src/walkthrough-generated.json'),'utf8'));
const captures=JSON.parse(readFileSync(path.join(root,'out/walkthrough/captures-full/edited.json'),'utf8'));
const serveUrl=await bundle({entryPoint:path.join(root,'src/walkthrough.ts'),publicDir:path.join(root,'public'),outDir:path.join(root,'out/walkthrough/build')});
const browser=await openBrowser('chrome',{browserExecutable:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',chromeMode:'chrome-for-testing',logLevel:'error'});
try{
 const inputProps={captures,plate:process.argv.includes('--plates')};const composition=await selectComposition({serveUrl,id:'WalkthroughJa',inputProps,puppeteerInstance:browser,logLevel:'error'});
 if(process.argv.includes('--plates')){mkdirSync(path.join(root,'out/walkthrough/plates'),{recursive:true});for(const s of data.scenes){for(const [i,f] of [0,...s.cues.map(c=>c.start+1),s.frames-1].entries()){if(existsSync(path.join(root,'out/walkthrough/plates',s.id+'-'+i+'.png')))continue;await renderStill({serveUrl,composition,inputProps,frame:s.start+f,output:path.join(root,'out/walkthrough/plates',s.id+'-'+i+'.png'),imageFormat:'png',puppeteerInstance:browser,logLevel:'error',overwrite:true})}console.log('Plates',s.id)}}
 else if(process.argv.includes('--preview')){mkdirSync(path.join(root,'out/walkthrough/preview'),{recursive:true});for(const id of ['opening','scope','prepare','local-graph','record','review']){const s=data.scenes.find(s=>s.id===id);await renderStill({serveUrl,composition,inputProps,frame:s.start+s.frames-40,output:path.join(root,'out/walkthrough/preview',id+'.png'),imageFormat:'png',puppeteerInstance:browser,logLevel:'error',overwrite:true});console.log('Preview',id)}}
 else await renderMedia({serveUrl,composition,inputProps,codec:'h264',outputLocation:path.join(root,'out/walkthrough/graphsatchel-walkthrough-ja-v1-voice.mp4'),crf:18,audioBitrate:'192k',pixelFormat:'yuv420p',concurrency:4,puppeteerInstance:browser,logLevel:'error',overwrite:true,onProgress:p=>{const step=Math.floor(p.progress*20);if(step!==globalThis.lastStep){globalThis.lastStep=step;console.log('Render',step*5+'%')}}});
}finally{await browser.close({silent:true})}
