import React from 'react';
import {AbsoluteFill,Audio,Composition,Img,Sequence,interpolate,staticFile,useCurrentFrame} from 'remotion';
import data from './v8-generated.json';
import snapshot from '../fixtures/graph-snapshot.json';
import {PersonIcon} from './PersonIcon';
import {FacilityOpening} from './FacilityOpening';
import {TabletShot} from './TabletShot';
import {EquipmentText} from './EquipmentText';

type Scene=(typeof data.scenes)[number];
const ink='#18334e',green='#16866b',blue='#1558d6',muted='#60758c';
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const appear=(f:number,start:number)=>interpolate(f,[start,start+16],[0,1],clamp);
function Caption({text}:{text:string}){return <span>{text.split(/(Relate)/g).map((x,i)=>x==='Relate'?<strong key={i} style={{color:'#08785c',borderBottom:'3px solid #8bd5bd',padding:'0 3px'}}>Relate</strong>:x)}</span>}
function Shot({file}:{file:string}){return <Img src={staticFile(file)} style={{width:'100%',height:'100%',objectFit:'contain'}}/>}
function Tile({small,title,detail,accent=blue}:{small:string;title:string;detail?:string;accent?:string}){return <div style={{flex:1,minWidth:0,background:'white',border:'1px solid #cbd9e7',borderTop:`4px solid ${accent}`,borderRadius:12,padding:'24px 20px'}}><div style={{fontSize:14,fontWeight:700,letterSpacing:1.2,color:accent}}>{small}</div><div style={{fontSize:36,fontWeight:750,marginTop:15}}>{title}</div>{detail&&<div style={{fontSize:18,color:muted,marginTop:15,lineHeight:1.5}}>{detail}</div>}</div>}
function Scope({s,f}:{s:Scene;f:number}){
 const reveal=f>=s.cues[1].start;
 if(!reveal)return <div style={{display:'flex',width:'100%',height:'100%',background:'#f4f8ff'}}><div style={{width:795}}><Shot file="v8-assets/operations.jpg"/></div><div style={{flex:1,display:'flex',flexDirection:'column',justifyContent:'center',padding:30}}><PersonIcon person="morgan" size={85}/><h2 style={{fontSize:28}}>Morgan → Alex</h2><p style={{fontSize:22,margin:0}}>WO-1042</p><p style={{fontSize:20,color:muted}}>S-12 pre-refresh survey</p></div></div>;
 const carried=new Set(snapshot.package.graph.nodes.map(n=>n.id));
 return <div style={{display:'flex',width:'100%',height:'100%',padding:'24px 32px',gap:35,background:'#f4f8ff',alignItems:'center'}}><div style={{flex:1,minWidth:0}}><div style={{display:'flex',alignItems:'baseline',gap:22}}><strong style={{fontSize:82,color:muted}}>50</strong><span style={{fontSize:40,color:'#9aafc0'}}>→</span><strong style={{fontSize:108,color:green}}>15</strong><span style={{fontSize:18,color:muted}}>resources</span></div><div style={{display:'grid',gridTemplateColumns:'repeat(10,minmax(0,1fr))',gap:9,marginTop:12}}>{snapshot.facility.nodes.map(n=><div key={n.id} style={{height:21,borderRadius:5,background:carried.has(n.id)?green:'#dbe3ec',opacity:appear(f,s.cues[1].start)}}/>)}</div><p style={{fontSize:17,color:muted}}>Whole facility → WO-1042 / 16 carried relationships</p></div><div style={{width:325,flexShrink:0}}><PersonIcon person="alex" size={75}/><h2 style={{fontSize:29}}>One assigned job.</h2><p style={{fontSize:22,color:blue}}>Task relevance + permissions</p><div style={{fontSize:17,color:muted,lineHeight:1.8}}>S-14: unrelated to this job<br/>S-20 / R14: not permitted<br/>C-99 / Port 9: not authorized</div></div></div>
}
function Meaning({f}:{f:number}){
 const rows=[['LOCATION','S-12','mounted in','Rack R12','located in','Aster compute'],['COMPONENT','S-12-NIC1','part of','S-12','',''],['CONNECTION','S-12-NIC1','↔','C-8','↔','P-3-Port7']];
 return <div style={{width:'100%',height:'100%',background:'#f4f8ff',padding:'23px 35px'}}><div style={{fontSize:16,color:green,letterSpacing:1.4,fontWeight:700,marginBottom:18}}>ONTOLOGY / EQUIPMENT · LOCATIONS · CONNECTIONS</div>{rows.map((r,i)=><div key={r[0]} style={{display:'flex',alignItems:'center',gap:15,marginBottom:17,opacity:appear(f,i*24),transform:`translateX(${(1-appear(f,i*24))*18}px)`}}><span style={{width:150,fontSize:14,fontWeight:700,color:muted}}>{r[0]}</span>{[1,3,5].map((j)=>(r[j]&&<React.Fragment key={j}>{j>1&&<span style={{width:105,textAlign:'center',fontSize:16,color:green}}>{r[j-1]}</span>}<div style={{width:220,background:'white',border:'1px solid #c5d9d0',borderRadius:10,padding:16,fontSize:24,fontWeight:650,textAlign:'center'}}>{r[j]}</div></React.Fragment>))}</div>)}<p style={{fontSize:17,color:muted,textAlign:'center',marginTop:22}}>REC + Brick + IT extension → task-scoped graph → Relate</p></div>
}
function Ready({f,s}:{f:number;s:Scene}){
 const ready=f>=s.cues[1].start+24;
 const steps=[['Import','Scoped RDF'],['Persist','OPFS store'],['Reopen','Close → open'],['Read back','Query the graph']];
 return <div style={{background:'#f4f8ff',width:'100%',height:'100%',padding:'65px 30px'}}><div style={{display:'flex',alignItems:'center',gap:14}}>{steps.map((step,i)=><React.Fragment key={step[0]}>{i>0&&<span style={{fontSize:28,color:'#87a3b5'}}>→</span>}<div style={{flex:1,height:165,padding:19,borderRadius:12,background:ready||f>i*25?'#e2f3ed':'white',border:`2px solid ${ready||f>i*25?green:'#cedae5'}`,opacity:appear(f,i*14)}}><div style={{fontSize:13,color:green,fontWeight:700}}>0{i+1} / {i<3?'RELATE WASM':'LOCAL VERIFICATION'}</div><h2 style={{fontSize:27,margin:'20px 0 12px'}}>{step[0]}</h2><div style={{fontSize:19,color:muted}}>{step[1]}</div></div></React.Fragment>)}</div><div style={{marginTop:35,textAlign:'center',fontSize:26,fontWeight:700,color:ready?green:muted}}>{ready?'✓ Ready offline — after successful local readback':'Downloaded ≠ ready offline'}</div><div style={{fontSize:16,color:muted,textAlign:'center',marginTop:15}}>Dedicated worker · durable local graph · reopen before readiness</div></div>
}
function Offline(){return <div style={{display:'flex',width:'100%',height:'100%',background:'#f4f8ff'}}><div style={{width:850,padding:15}}><Shot file="v8-assets/local-graph.jpg"/></div><div style={{flex:1,padding:'42px 20px'}}><div style={{background:'#edf0f4',padding:15,borderRadius:10,fontSize:18,color:muted}}>Application server<br/><strong style={{fontSize:23,color:ink}}>STOPPED</strong></div><div style={{marginTop:26,color:green,fontSize:25,fontWeight:700}}>Local graph<br/>AVAILABLE</div><p style={{fontSize:18,color:muted,lineHeight:1.6}}>15 resources<br/>16 relationships<br/>Relate WASM / OPFS</p></div></div>}
function Discovery({f,s}:{f:number;s:Scene}){
 const compare=f>=s.cues[1].start;
 return <div style={{width:'100%',height:'100%',position:'relative',background:'#f4f8ff',display:'flex',alignItems:'center',padding:20,gap:24}}><div style={{width:compare?720:850,height:420,overflow:'hidden',borderRadius:12,border:'1px solid #ccdae7',position:'relative',background:'#e5edf3'}}><Img src={staticFile('v8-assets/cable-check.jpg')} style={{position:'absolute',width:'100%',top:compare?-146:-174}}/></div><div style={{flex:1}}><div style={{color:'#9b6b1e',fontSize:13,fontWeight:750,letterSpacing:1}}>DEMO SIMULATION</div><div style={{marginTop:20,fontSize:17,color:muted}}>SAVED INVENTORY</div><div style={{fontSize:compare?48:37,fontWeight:750}}>C-8</div><div style={{fontSize:39,color:'#b98b30',margin:'5px 0'}}>≠</div><div style={{fontSize:17,color:muted}}>OBSERVED LABEL</div><div style={{fontSize:compare?64:48,fontWeight:750,color:'#9b6b1e'}}>C-18</div>{compare&&<div style={{fontSize:18,lineHeight:1.6,color:muted,marginTop:14}}>Same endpoints.<br/>Different label.</div>}</div></div>
}
function Outbox({f,s}:{f:number;s:Scene}){
 const steps=[['Observation','C-18 ≠ C-8'],['Device outbox','Pending receipt'],['Server receipt','Required to clear']];
 return <div style={{width:'100%',height:'100%',padding:'50px 35px',background:'#f4f8ff'}}><div style={{display:'flex',gap:24,alignItems:'center'}}>{steps.map((x,i)=><React.Fragment key={x[0]}>{i>0&&<span style={{fontSize:28,color:muted}}>→</span>}<Tile small={x[0].toUpperCase()} title={i===1?'1 pending':i===2?'Not yet':'Saved'} detail={x[1]} accent={i===2?'#9baebf':blue}/></React.Fragment>)}</div><div style={{marginTop:35,textAlign:'center',fontSize:25,color:blue,fontWeight:700}}>Evidence survives reopening.</div><div style={{fontSize:18,color:muted,textAlign:'center',marginTop:14}}>Keep the event until the server acknowledges it.</div></div>
}
function Receipt({f,s}:{f:number;s:Scene}){
 const review=f>=s.cues[1].start;
 return <div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',padding:20,gap:25,background:'#f4f8ff'}}><div style={{width:850,height:420,display:'flex',alignItems:'center',background:'white',border:'1px solid #cad9e7',borderRadius:10,overflow:'hidden'}}><Shot file="v8-assets/results.jpg"/></div><div style={{flex:1}}><PersonIcon person="morgan" size={78}/><h2 style={{fontSize:27,marginBottom:16}}>Morgan reviews</h2><div style={{color:'#9b6b1e',fontWeight:700,fontSize:26}}>C-18 ≠ C-8</div><p style={{fontSize:18,lineHeight:1.7,color:muted}}>{review?'Inventory stays intact. Evidence goes to review.':'Same observation. Server acknowledged.'}</p><div style={{display:'inline-block',background:'#e1f2e9',color:green,padding:'9px 15px',fontWeight:700,borderRadius:8,fontSize:17}}>✓ Receipt received</div></div></div>
}
function Visual({s,f}:{s:Scene;f:number}){switch(s.visual){
 case'facility':return <FacilityOpening image="assets/datacenter-morgan-v1.png" focusStart={s.cues[1].start}/>;
 case'scope':return <Scope s={s} f={f}/>;
 case'meaning':return <Meaning f={f}/>;
 case'ready':return <Ready f={f} s={s}/>;
 case'arrive':return f<s.frames*.45?<TabletShot image="assets/tablet-destination.png" heading="Go to the assigned location" lines={['Level 02 / Aster compute','Rack R12 / Server S-12']}/>:<Shot file="assets/rack-front.png"/>;
 case'offline':return <Offline/>;
 case'trace':return <Shot file="assets/uplink-a.png"/>;
 case'discover':return <Discovery f={f} s={s}/>;
 case'outbox':return <Outbox f={f} s={s}/>;
 case'receipt':return <Receipt f={f} s={s}/>;
 default:return null;
}}
function Panel({s}:{s:Scene}){
 const f=useCurrentFrame(),cue=s.cues.find(c=>f>=c.start&&f<c.start+c.frames),isManager=s.actor==='morgan';
 const isClosing=s.visual==='closing';const sceneIndex=data.scenes.findIndex(x=>x.id===s.id);
 return <AbsoluteFill style={{background:'#f7f9fc',color:ink,fontFamily:'"Hiragino Kaku Gothic ProN",sans-serif'}}>
 {isClosing?<div style={{position:'absolute',top:128,left:0,right:0,display:'flex',flexDirection:'column',alignItems:'center',opacity:appear(f,0)}}><Img src={staticFile('assets/graphsatchel-logo.png')} style={{width:252,height:252,borderRadius:48}}/><h1 style={{fontSize:59,margin:'30px 0 0',letterSpacing:-1}}>GraphSatchel</h1></div>:<>
 <div style={{position:'absolute',left:42,top:22,fontSize:16,color:muted}}>GraphSatchel / Relate hackathon</div>
 <h1 style={{position:'absolute',left:42,right:350,top:48,margin:0,fontSize:31,lineHeight:1.3}}><EquipmentText text={s.title}/></h1>
 <div style={{position:'absolute',right:42,top:19,width:292,display:'flex',gap:12,alignItems:'center'}}><PersonIcon person={isManager?'morgan':'alex'}/><div><div style={{fontSize:21,fontWeight:700,color:isManager?'#52627e':blue}}>{isManager?'Morgan Chen':'Alex Rivera'}</div><div style={{fontSize:15,color:muted,marginTop:4}}>{isManager?'管理者 / 準備・レビュー':'担当作業者 / 現場点検'}</div></div></div>
 <div style={{position:'absolute',left:42,right:42,top:108,height:466,border:'1px solid #d2deea',background:'white',overflow:'hidden',opacity:appear(f,0)}}><Visual s={s} f={f}/></div>
 <div style={{position:'absolute',left:42,right:42,bottom:21,display:'flex',justifyContent:'space-between',fontSize:13,color:muted}}><span>{s.chapter}</span><span>{String(sceneIndex+1).padStart(2,'0')} / {data.scenes.length} · WO-1042</span></div>
 </>}
 <div style={{position:'absolute',left:42,right:42,top:595,height:65,display:'flex',alignItems:'center',justifyContent:'center',fontSize:27,lineHeight:1.5,fontWeight:600,textAlign:'center'}}><Caption text={cue?.text||''}/></div>
 {s.cues.map(c=><Sequence key={c.file} from={c.start} durationInFrames={c.frames} layout="none"><Audio src={staticFile(c.file)}/></Sequence>)}
 </AbsoluteFill>
}
function Film(){return <AbsoluteFill>{data.scenes.map(s=><Sequence key={s.id} from={s.start} durationInFrames={s.frames}><Panel s={s}/></Sequence>)}</AbsoluteFill>}
export function FullJaV8Root(){return <Composition id="FullJaV8" component={Film} fps={data.fps} width={1280} height={720} durationInFrames={data.totalFrames}/>}
