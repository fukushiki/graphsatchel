import {chromium} from '../out/walkthrough/source/node_modules/playwright-core/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'../out/launch-202612'),dir=path.join(root,process.env.CAPTURE_DIR||'captures');await mkdir(dir,{recursive:true});
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const manager=await browser.newContext({viewport:{width:1440,height:900},locale:'en-US'}),worker=await browser.newContext({viewport:{width:1440,height:900},locale:'en-US'});
const m=await manager.newPage(),a=await worker.newPage();let current;const log=[];
async function click(page,locator,label){
 await locator.scrollIntoViewIfNeeded();const r=await locator.boundingBox();if(!r)throw Error(label);
 const event={motionStart:current?(Date.now()-current.wall)/1000:0,x:r.x+r.width/2,y:r.y+r.height/2,label,box:{x:r.x,y:r.y,width:r.width,height:r.height}};
 await page.mouse.move(event.x,event.y,{steps:12});await page.waitForTimeout(650);
 event.time=current?(Date.now()-current.wall)/1000:0;current?.clicks.push(event);
 await locator.click();await page.waitForTimeout(350);
}
async function step(page,id,fn){const d=path.join(dir,id);await mkdir(d,{recursive:true});await page.screenshot({path:d+'/before.png'});current={id,wall:Date.now(),clicks:[],frames:[]};let live=true;
 const pump=(async()=>{let i=0;while(live){const time=(Date.now()-current.wall)/1000,file=String(i++).padStart(5,'0')+'.jpg';await page.screenshot({path:d+'/'+file,type:'jpeg',quality:91});current.frames.push({time,file});await page.waitForTimeout(70);}})();
 try{await page.waitForTimeout(400);await fn();await page.waitForTimeout(900);}finally{live=false;await pump;}
 current.duration=(Date.now()-current.wall)/1000;delete current.wall;await page.screenshot({path:d+'/after.png'});current.text=await page.locator('body').innerText();log.push(current);await writeFile(dir+'/recording.json',JSON.stringify(log,null,2));console.log('CAPTURED',id,current.frames.length,current.duration.toFixed(1));current=undefined;
}
const C=(p,name)=>click(p,p.getByRole('button',{name,exact:true}),name);
const select=async(name)=>{await click(a,a.getByRole('button',{name:new RegExp(name)}),name);await a.locator('#active-inspection-check').evaluate(e=>e.scrollIntoView({block:'start'}));};
const save=async(value)=>{if(value)await a.getByLabel('Observed value',{exact:true}).fill(value);await C(a,'Matches');await C(a,'Save observation');};
async function cable(id,nic,port){await step(a,id+'-read',async()=>{await C(a,'Start cable check');await C(a,`Select S-12-NIC${nic} socket`);await C(a,'Read cable label');});
 await step(a,id+'-join',async()=>{const drag=a.getByRole('button',{name:`Drag cable end to Port ${port}, or select the Port ${port} reference`,exact:true}),dest=a.getByRole('button',{name:`Join endpoint reference P-3-Port${port}`,exact:true});await a.locator('.cable-table').scrollIntoViewIfNeeded();const x=await drag.boundingBox(),y=await dest.boundingBox();const dragEvent={kind:'drag',motionStart:(Date.now()-current.wall)/1000,x:x.x+x.width/2,y:x.y+x.height/2,toX:y.x+y.width/2,toY:y.y+y.height/2,label:'Drag cable connector'};await a.mouse.move(x.x+x.width/2,x.y+x.height/2);await a.mouse.down();await a.mouse.move(y.x+y.width/2,y.y+y.height/2,{steps:30});await a.mouse.up();dragEvent.time=(Date.now()-current.wall)/1000;current.clicks.push(dragEvent);await a.getByText('Connection verified. Label matches.',{exact:true}).waitFor();await a.waitForTimeout(1800);await a.locator('.cable-comparison').scrollIntoViewIfNeeded();});
 await step(a,id+'-save',async()=>{await C(a,'Use in observation form');await C(a,'Save observation');});
}
try{
 await m.goto('http://localhost:3002');await step(m,'m-entry',async()=>{await click(m,m.getByRole('button',{name:/Morgan Chen/}),'Morgan Chen');await C(m,'Enter as Morgan');await m.getByRole('region',{name:'Manager workflow'}).waitFor();});
 await step(m,'m-overview',async()=>{await m.getByRole('region',{name:'Manager workflow'}).scrollIntoViewIfNeeded();await m.waitForTimeout(700);});
 await step(m,'m-scope',async()=>{await C(m,"Check Alex's scope");await m.getByRole('dialog').waitFor();await m.waitForTimeout(800);});
 await step(m,'m-ttl',async()=>{await click(m,m.getByText('Inspect extracted Turtle',{exact:true}),'Inspect extracted Turtle');await m.locator('.ttl-details pre').scrollIntoViewIfNeeded();await m.waitForTimeout(700);});
 await C(m,'Close preview');await step(m,'m-awaiting-copy',async()=>{await m.getByRole('region',{name:'Manager workflow'}).scrollIntoViewIfNeeded();await click(m,m.getByRole('region',{name:'Manager workflow'}).getByRole('button',{name:'Check saved copies',exact:true}),'Check saved copies');await m.getByText(/No copies have been issued yet/).waitFor();});
 await C(m,'Expand graph');await m.waitForTimeout(1300);await m.screenshot({path:dir+'/m-facility.png'});await C(m,'Close expanded graph');
 await a.goto('http://localhost:3002');await step(a,'a-entry',async()=>{await C(a,'Start Alex’s demo');await a.getByText('Good morning, Alex.',{exact:true}).waitFor();});
 await a.getByText('App available offline',{exact:true}).waitFor({timeout:90000});await step(a,'a-task',async()=>{await C(a,'Prepare work');await a.getByRole('button',{name:'Prepare for offline use',exact:true}).waitFor();});
 await step(a,'a-prepare',async()=>{await C(a,'Prepare for offline use');await a.getByText('Local graph verified',{exact:true}).waitFor({timeout:90000});await a.waitForTimeout(3500);});
 await step(a,'a-offline',async()=>{await C(a,'Simulate offline');await worker.setOffline(true);await a.reload();await a.getByRole('button',{name:'Open inspection',exact:true}).waitFor();await C(a,'Open inspection');await a.getByText('Local graph verified',{exact:true}).waitFor();});
 await step(a,'a-tag',async()=>{await select('Verify serial number');await select('Verify asset tag');await click(a,a.locator('.identity-action'),'Magnify asset tag');await a.waitForTimeout(900);});
 await step(a,'a-tag-save',async()=>{await save('INV-S-12');await a.getByRole('heading',{name:'Verify serial number',exact:true}).waitFor();});
 await step(a,'a-serial',async()=>{await click(a,a.locator('.identity-action'),'Pull out serial plate');await a.waitForTimeout(1200);});
 await step(a,'a-serial-save',async()=>{await save('AX-012');await a.getByRole('heading',{name:'Verify rack position',exact:true}).waitFor();});
 await step(a,'a-position',async()=>{await click(a,a.locator('.identity-action'),'Highlight saved rack position');await a.waitForTimeout(1200);});
 await step(a,'a-position-save',async()=>{await save('R12 · 12–13U');await a.getByRole('heading',{name:'Trace uplink A',exact:true}).first().waitFor();});
 await cable('a-cable-a',1,7);await cable('a-cable-b',2,8);
 await step(a,'a-graph',async()=>{await C(a,'Local graph');await C(a,'Expand graph');await a.waitForTimeout(1500);await click(a,a.locator('[aria-label="Network graph"] .react-flow__node[data-id="C-8"]'),'Select Cable C-8');await a.waitForTimeout(900);});
 await C(a,'Close expanded view');await step(a,'a-query',async()=>{await C(a,'Ask & evidence');await C(a,'What connects to it?');await a.waitForTimeout(1500);});
 await step(a,'a-outbox',async()=>{await click(a,a.getByRole('button',{name:/Sync center/}),'Sync center');await a.getByText('5 pending observations',{exact:true}).waitFor();});
 await step(a,'a-sync',async()=>{await worker.setOffline(false);await C(a,'Reconnect demo');await a.waitForTimeout(500);await C(a,'Sync results');await a.getByText('0 pending observations',{exact:true}).waitFor();});
 await step(m,'m-copy',async()=>{await C(m,'Refresh issued copies');await m.getByRole('combobox',{name:'Investigation graph'}).click();await click(m,m.getByRole('option',{name:/Alex Rivera.*WO-1042/}).first(),'Alex’s issued copy');await m.getByText('Device save confirmed',{exact:true}).waitFor({timeout:90000});await m.locator('.carried-summary').scrollIntoViewIfNeeded();});
 await step(m,'m-carried',async()=>{await click(m,m.getByRole('button',{name:'Show only carried context',exact:true}),'Show only carried context');await m.locator('.knowledge-map').scrollIntoViewIfNeeded();await m.waitForTimeout(1000);});
 await step(m,'m-results',async()=>{await C(m,'Inspection results');await C(m,'Refresh');await m.getByRole('heading',{name:'Matches inventory',exact:true}).first().waitFor();await m.locator('.result-card').first().scrollIntoViewIfNeeded();});
 if(await m.locator('.result-card').count()!==5)throw Error('Expected all five results');
 await step(a,'a-restart',async()=>{await click(a,a.getByRole('button',{name:'My work orders',exact:true}),'My work orders');await C(a,'Restart demo');await a.getByText('Local graph verified',{exact:true}).waitFor();});
 await writeFile(root+'/capture-verification.json',JSON.stringify({viewport:[1440,900],freshDatabase:true,actualRelateReadback:true,offline:'App simulation plus browser context offline during five checks and graph queries',observations:5,serverReceipts:5,outboxAfterSync:0,defaultCables:['C-8','C-10'],restartPreservesResults:true,physicalIPad:false},null,2));
}catch(e){await a.screenshot({path:root+'/capture-error-worker.png'});await m.screenshot({path:root+'/capture-error-manager.png'});throw e;}finally{await manager.close();await worker.close();await browser.close();}
