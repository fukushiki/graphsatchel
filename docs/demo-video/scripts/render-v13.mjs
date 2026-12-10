import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill,renderMedia} from '@remotion/renderer';
import {readFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const m=JSON.parse(readFileSync(path.join(root,'src/v13-generated.json'),'utf8'));
const meaning=m.scenes.find(s=>s.id==='meaning');
const preview=process.argv.includes('--preview');const patch=process.argv.includes('--patch');
const serveUrl=await bundle({entryPoint:path.join(root,'src/v13.ts'),publicDir:path.join(root,'public'),outDir:path.join(root,'out/v13-build')});
const browser=await openBrowser('chrome',{browserExecutable:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',chromeMode:'chrome-for-testing',logLevel:'error'});
try{
 const composition=await selectComposition({serveUrl,id:'FullJaV13',puppeteerInstance:browser,logLevel:'error'});
 if(preview){mkdirSync(path.join(root,'out/v13-preview'),{recursive:true});for(const s of m.scenes.filter(s=>!process.env.PREVIEW_SCENES||process.env.PREVIEW_SCENES.split(',').includes(s.id))){
 const samples=s.cues.map((c,i)=>({name:s.id+'-'+(i+1),frame:s.start+c.start+Math.min(75,c.frames-2)}));
 for(const {name,frame} of samples){await renderStill({serveUrl,composition,frame,output:path.join(root,'out/v13-preview',name+'.png'),imageFormat:'png',puppeteerInstance:browser,logLevel:'error',overwrite:true});console.log('Preview',name)}
 }}else{
 let last=-1;
 await renderMedia({serveUrl,composition,codec:'h264',frameRange:patch?[meaning.start,meaning.start+meaning.frames-1]:undefined,outputLocation:path.join(root,patch?'out/v13-local-correspondence-patch.mp4':'out/graphsatchel-full-ja-v13.mp4'),crf:18,audioBitrate:'192k',pixelFormat:'yuv420p',concurrency:4,puppeteerInstance:browser,logLevel:'error',overwrite:true,onProgress:p=>{const n=Math.floor(p.progress*10);if(n!==last){last=n;console.log('Rendering',n*10+'%',new Date().toISOString())}}});console.log('Finished Japanese v13');
 }
}finally{await browser.close({silent:true})}
