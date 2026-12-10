import React from 'react';
import {AbsoluteFill,Audio,Composition,Img,Sequence,interpolate,staticFile,useCurrentFrame} from 'remotion';
import data from './en-v2-generated.json';
import {PersonIcon} from './PersonIcon';
import {TabletShot} from './TabletShot';
import {EquipmentModel,Transfer,WholeOntology} from './EquipmentModelEn';
import {LocalCorrespondenceEn} from './LocalCorrespondenceEn';
import {OfflineValueEn} from './OfflineValueEn';
import {OntologyQuestionEn} from './OntologyQuestionEn';
type Scene=(typeof data.scenes)[number];
const ink='#18334e',blue='#1558d6',green='#16866b',muted='#60758c',paper='#f4f8ff';
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const appear=(f:number,start=0)=>interpolate(f,[start,start+14],[0,1],clamp);
function Shot({file}:{file:string}){return <Img src={staticFile(file)} style={{width:'100%',height:'100%',objectFit:'contain'}}/>}
function Capture({file,children}:{file:string;children:React.ReactNode}){return <div style={{display:'flex',height:'100%',width:'100%',gap:22,padding:18,background:paper}}><div style={{width:820,height:'100%',minWidth:0,display:'flex',alignItems:'center',background:'white',border:'1px solid #d0dce7',borderRadius:12,overflow:'hidden'}}><Shot file={file}/></div><aside style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',justifyContent:'center',padding:'10px 8px'}}>{children}</aside></div>}
const Small=({children}:{children:React.ReactNode})=><div style={{color:muted,fontSize:18,lineHeight:1.8}}>{children}</div>;
const Heading=({children}:{children:React.ReactNode})=><h2 style={{fontSize:28,lineHeight:1.55,margin:'12px 0 18px',fontWeight:750}}>{children}</h2>;
function Assignment(){return <Capture file="v8-assets/operations.jpg"><div style={{display:'flex',alignItems:'center',gap:12}}><PersonIcon person="morgan" size={62}/><span style={{fontSize:25,color:muted}}>→</span><PersonIcon person="alex" size={62}/></div><Heading>Inspect this<br/>server</Heading><Small>Morgan assigns the job.<br/>Alex carries its context.</Small></Capture>}
function Local(){return <Capture file="v8-assets/local-graph.jpg"><div style={{fontSize:20,fontWeight:700,color:green}}>On Alex’s device</div><Heading>Read the equipment<br/>model with Relate</Heading><div style={{background:'#e7efff',borderRadius:10,padding:16,color:blue,fontSize:24,fontWeight:700,lineHeight:1.7}}>Equipment information<br/>+ relationships</div><Small>Available without a connection</Small></Capture>}
function Trace({s,f}:{s:Scene;f:number}){
 const beat=f<s.cues[1].start?0:f<s.cues[2].start?1:2;
 const nodes=[['Server side','Server port'],['Wiring','Cable'],['Other end','Patch panel port']];
 return <div style={{width:'100%',height:'100%',background:paper,padding:'18px 28px',display:'flex',gap:32}}><div style={{width:540,height:'100%'}}><Shot file={beat===0?'v8-assets/local-graph.jpg':'assets/uplink-a.png'}/></div><div style={{flex:1,padding:'8px 0'}}><div style={{fontSize:21,color:muted,marginBottom:18}}>Follow connections saved on the device</div>{nodes.map((n,i)=><React.Fragment key={n[1]}>{i>0&&<div style={{fontSize:23,color:green,height:30,textAlign:'center'}}>↕</div>}<div style={{background:i===beat?'#e2f3ed':'white',border:`${i===beat?2:1}px solid ${i===beat?green:'#bad4ca'}`,borderRadius:10,padding:'10px 20px'}}><span style={{fontSize:15,color:muted}}>{n[0]}</span><div style={{fontSize:26,fontWeight:750,marginTop:3}}>{n[1]}</div></div></React.Fragment>)}</div></div>
}
function Meaning({s,f}:{s:Scene;f:number}){const later=f>=s.cues[1].start;return <div style={{height:'100%',width:'100%',background:paper,position:'relative'}}><div style={{height:385}}><EquipmentModel local/></div><div style={{position:'absolute',bottom:22,left:35,right:35,display:'flex',justifyContent:'center',gap:22}}>{['Location relationships','Component relationships','Connection relationships'].map((x,i)=><div key={x} style={{background:'white',border:'1px solid #bcd4cb',borderRadius:10,padding:'12px 25px',fontSize:20,fontWeight:700,color:green,opacity:later?appear(f,s.cues[1].start+i*18):.4}}>{x}</div>)}</div></div>}
function Visual({s,f}:{s:Scene;f:number}){switch(s.visual){
 case'assignment':return <Assignment/>;
 case'why-offline':return <OfflineValueEn ready={f>=s.cues[2].start}/>;
 case'ontology':return f<s.cues[1].start?<EquipmentModel others/>:f<s.cues[2].start?<WholeOntology highlight={false}/>:f<s.cues[3].start?<OntologyQuestionEn/>:<WholeOntology highlight/>;
 case'slice':return <Transfer start={s.cues[1].start}/>;
 case'local':return <Local/>;
 case'locate':return f<s.cues[1].start?<TabletShot image="assets/tablet-destination.png" heading="Locate the server to inspect" lines={['Which rack is it in?','What is its rack position?']}/>:<Shot file="assets/rack-front.png"/>;
 case'trace':return <Trace s={s} f={f}/>;
 case'meaning':return <LocalCorrespondenceEn/>;
 default:return null;
}}
function Panel({s}:{s:Scene}){
 const f=useCurrentFrame(),cue=s.cues.find(c=>f>=c.start&&f<c.start+c.frames),manager=s.actor==='morgan',closing=s.visual==='closing';
 if(s.visual==='opening')return <AbsoluteFill style={{background:'#f7f9fc',color:ink,fontFamily:'Arial,sans-serif',justifyContent:'center',alignItems:'center'}}><div style={{display:'flex',alignItems:'center',flexDirection:'column',opacity:interpolate(f,[0,12,80,90],[0,1,1,0],clamp),transform:`translateY(${interpolate(f,[0,18],[12,0],clamp)}px)`}}><Img src={staticFile('assets/graphsatchel-logo.png')} style={{width:180,height:180,borderRadius:35,boxShadow:'0 14px 40px #1558d618'}}/><h1 style={{fontSize:67,letterSpacing:-1.8,margin:'30px 0 15px',fontWeight:750}}>GraphSatchel</h1><div style={{width:46,height:3,background:green,margin:'0 0 24px'}}/><p style={{margin:0,fontSize:26,letterSpacing:.3,color:'#526c80'}}>Equipment knowledge. Ready for the field.</p></div></AbsoluteFill>;
 return <AbsoluteFill style={{background:'#f7f9fc',color:ink,fontFamily:'Arial, sans-serif'}}>
 {closing?<div style={{position:'absolute',top:128,left:0,right:0,display:'flex',alignItems:'center',flexDirection:'column',opacity:appear(f)}}><Img src={staticFile('assets/graphsatchel-logo.png')} style={{width:252,height:252,borderRadius:48}}/><h1 style={{fontSize:59,margin:'30px 0 0'}}>GraphSatchel</h1></div>:<>
 <div style={{position:'absolute',left:42,top:20,color:muted,fontSize:15}}>GraphSatchel / Equipment knowledge for the field</div>
 <h1 style={{position:'absolute',left:42,right:320,top:48,fontSize:s.id==='meaning'?25:27,lineHeight:1.5,margin:0,fontWeight:750}}>{s.title}</h1>
 <div style={{position:'absolute',right:42,top:18,width:260,display:'flex',alignItems:'center',gap:12}}><PersonIcon person={manager?'morgan':'alex'}/><div><div style={{fontSize:23,fontWeight:750,color:manager?'#52627e':blue}}>{manager?'Morgan':'Alex'}</div><div style={{fontSize:16,marginTop:5,color:muted}}>{manager?'Facility manager':'Field technician'}</div></div></div>
 <div style={{position:'absolute',left:42,right:42,top:108,height:466,background:'white',border:'1px solid #d2deea',overflow:'hidden',opacity:appear(f)}}><Visual s={s} f={f}/></div>
 <div style={{position:'absolute',left:42,right:42,bottom:21,display:'flex',justifyContent:'space-between',fontSize:14,color:muted}}><span>{s.chapter}</span><span>{manager?'Central equipment model':'Equipment model on the device'}</span></div>
 </>}
 <div style={{position:'absolute',left:42,right:42,top:590,minHeight:78,display:'flex',alignItems:'center',justifyContent:'center',fontSize:25,lineHeight:1.55,fontWeight:600,textAlign:'center'}}>{cue?.text.split(/(Relate)/g).map((x,i)=>x==='Relate'?<strong key={i} style={{color:green,borderBottom:'3px solid #8bd5bd'}}>Relate</strong>:x)||''}</div>
 {s.audio&&<Sequence from={s.audioStart??0} durationInFrames={s.audioFrames} layout="none"><Audio src={staticFile(s.audio)}/></Sequence>}
 </AbsoluteFill>
}
function Film(){return <AbsoluteFill>{data.scenes.map(s=><Sequence key={s.id} from={s.start} durationInFrames={s.frames}><Panel s={s}/></Sequence>)}</AbsoluteFill>}
export function FullEnV2Root(){return <Composition id="FullEnV2" component={Film} fps={data.fps} width={1280} height={720} durationInFrames={data.totalFrames}/>}
