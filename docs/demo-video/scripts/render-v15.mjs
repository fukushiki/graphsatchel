import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill,renderMedia} from '@remotion/renderer';
import {readFileSync} from 'node:fs';
import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const insert=JSON.parse(readFileSync(path.join(root,'out/v15-insert.json'),'utf8'));
const serveUrl=await bundle({entryPoint:path.join(root,'src/v15.ts'),publicDir:path.join(root,'public'),outDir:path.join(root,'out/v15-build')});
const browser=await openBrowser('chrome',{browserExecutable:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',chromeMode:'chrome-for-testing',logLevel:'error'});
try{
 const composition=await selectComposition({serveUrl,id:'OntologyOverloadInsert',puppeteerInstance:browser,logLevel:'error'});
 if(process.argv.includes('--preview'))await renderStill({serveUrl,composition,frame:Math.min(insert.frames-2,insert.cues[0].start+75),output:path.join(root,'out/v15-overload-preview.png'),imageFormat:'png',puppeteerInstance:browser,logLevel:'error',overwrite:true});
 else await renderMedia({serveUrl,composition,codec:'h264',outputLocation:path.join(root,'out/v15-whole-ontology-insert.mp4'),crf:18,audioBitrate:'192k',pixelFormat:'yuv420p',concurrency:4,puppeteerInstance:browser,logLevel:'error',overwrite:true});
 console.log('Rendered ontology-overload insert.');
}finally{await browser.close({silent:true})}
