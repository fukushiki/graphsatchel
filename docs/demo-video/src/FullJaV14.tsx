import React from 'react';
import {AbsoluteFill,Audio,Composition,Img,Sequence,interpolate,staticFile,useCurrentFrame} from 'remotion';
import data from './v14-generated.json';
import {PersonIcon} from './PersonIcon';
import {TabletShot} from './TabletShot';
import {EquipmentModel,Transfer,WholeOntology} from './EquipmentModelV12';
import {LocalCorrespondence} from './LocalCorrespondence';
import {OfflineValue} from './OfflineValue';
type Scene=(typeof data.scenes)[number];
const ink='#18334e',blue='#1558d6',green='#16866b',muted='#60758c',paper='#f4f8ff';
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const appear=(f:number,start=0)=>interpolate(f,[start,start+14],[0,1],clamp);
function Shot({file}:{file:string}){return <Img src={staticFile(file)} style={{width:'100%',height:'100%',objectFit:'contain'}}/>}
function Capture({file,children}:{file:string;children:React.ReactNode}){return <div style={{display:'flex',height:'100%',width:'100%',gap:22,padding:18,background:paper}}><div style={{width:820,height:'100%',minWidth:0,display:'flex',alignItems:'center',background:'white',border:'1px solid #d0dce7',borderRadius:12,overflow:'hidden'}}><Shot file={file}/></div><aside style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',justifyContent:'center',padding:'10px 8px'}}>{children}</aside></div>}
const Small=({children}:{children:React.ReactNode})=><div style={{color:muted,fontSize:18,lineHeight:1.8}}>{children}</div>;
const Heading=({children}:{children:React.ReactNode})=><h2 style={{fontSize:28,lineHeight:1.55,margin:'12px 0 18px',fontWeight:750}}>{children}</h2>;
function Assignment(){return <Capture file="v8-assets/operations.jpg"><div style={{display:'flex',alignItems:'center',gap:12}}><PersonIcon person="morgan" size={62}/><span style={{fontSize:25,color:muted}}>→</span><PersonIcon person="alex" size={62}/></div><Heading>サーバーを<br/>点検してほしい</Heading><Small>管理者から作業者へ<br/>担当する設備と作業を指定</Small></Capture>}
function Local(){return <Capture file="v8-assets/local-graph.jpg"><div style={{fontSize:20,fontWeight:700,color:green}}>作業者の端末内</div><Heading>Relateで<br/>設備モデルを読む</Heading><div style={{background:'#e7efff',borderRadius:10,padding:16,color:blue,fontSize:24,fontWeight:700,lineHeight:1.7}}>設備の情報<br/>＋ 関係</div><Small>通信なしで参照できる</Small></Capture>}
function Trace({s,f}:{s:Scene;f:number}){
 const beat=f<s.cues[1].start?0:f<s.cues[2].start?1:2;
 const nodes=[['サーバー側','サーバーのポート'],['配線','ケーブル'],['反対側','接続パネルのポート']];
 return <div style={{width:'100%',height:'100%',background:paper,padding:'18px 28px',display:'flex',gap:32}}><div style={{width:540,height:'100%'}}><Shot file={beat===0?'v8-assets/local-graph.jpg':'assets/uplink-a.png'}/></div><div style={{flex:1,padding:'8px 0'}}><div style={{fontSize:21,color:muted,marginBottom:18}}>端末内にある「接続」の関係をたどる</div>{nodes.map((n,i)=><React.Fragment key={n[1]}>{i>0&&<div style={{fontSize:23,color:green,height:30,textAlign:'center'}}>↕</div>}<div style={{background:i===beat?'#e2f3ed':'white',border:`${i===beat?2:1}px solid ${i===beat?green:'#bad4ca'}`,borderRadius:10,padding:'10px 20px'}}><span style={{fontSize:15,color:muted}}>{n[0]}</span><div style={{fontSize:26,fontWeight:750,marginTop:3}}>{n[1]}</div></div></React.Fragment>)}</div></div>
}
function Meaning({s,f}:{s:Scene;f:number}){const later=f>=s.cues[1].start;return <div style={{height:'100%',width:'100%',background:paper,position:'relative'}}><div style={{height:385}}><EquipmentModel local/></div><div style={{position:'absolute',bottom:22,left:35,right:35,display:'flex',justifyContent:'center',gap:22}}>{['設置場所の関係','部品の関係','接続先の関係'].map((x,i)=><div key={x} style={{background:'white',border:'1px solid #bcd4cb',borderRadius:10,padding:'12px 25px',fontSize:20,fontWeight:700,color:green,opacity:later?appear(f,s.cues[1].start+i*18):.4}}>{x}</div>)}</div></div>}
function Visual({s,f}:{s:Scene;f:number}){switch(s.visual){
 case'assignment':return <Assignment/>;
 case'why-offline':return <OfflineValue ready={f>=s.cues[2].start}/>;
 case'ontology':return f<s.cues[1].start?<EquipmentModel others/>:<WholeOntology highlight={f>=s.cues[2].start}/>;
 case'slice':return <Transfer start={s.cues[1].start}/>;
 case'local':return <Local/>;
 case'locate':return f<s.cues[1].start?<TabletShot image="assets/tablet-destination.png" heading="点検するサーバーの設置場所を確認" lines={['どの機器棚にある？','棚のどの位置に載っている？']}/>:<Shot file="assets/rack-front.png"/>;
 case'trace':return <Trace s={s} f={f}/>;
 case'meaning':return <LocalCorrespondence/>;
 default:return null;
}}
function Panel({s}:{s:Scene}){
 const f=useCurrentFrame(),cue=s.cues.find(c=>f>=c.start&&f<c.start+c.frames),manager=s.actor==='morgan',closing=s.visual==='closing';
 return <AbsoluteFill style={{background:'#f7f9fc',color:ink,fontFamily:'"Hiragino Kaku Gothic ProN",sans-serif'}}>
 {closing?<div style={{position:'absolute',top:128,left:0,right:0,display:'flex',alignItems:'center',flexDirection:'column',opacity:appear(f)}}><Img src={staticFile('assets/graphsatchel-logo.png')} style={{width:252,height:252,borderRadius:48}}/><h1 style={{fontSize:59,margin:'30px 0 0'}}>GraphSatchel</h1></div>:<>
 <div style={{position:'absolute',left:42,top:20,color:muted,fontSize:15}}>GraphSatchel / 設備の知識を現場へ</div>
 <h1 style={{position:'absolute',left:42,right:320,top:48,fontSize:s.id==='meaning'?25:28,lineHeight:1.5,margin:0,fontWeight:750}}>{s.title}</h1>
 <div style={{position:'absolute',right:42,top:18,width:260,display:'flex',alignItems:'center',gap:12}}><PersonIcon person={manager?'morgan':'alex'}/><div><div style={{fontSize:23,fontWeight:750,color:manager?'#52627e':blue}}>{manager?'Morgan':'Alex'}</div><div style={{fontSize:16,marginTop:5,color:muted}}>{manager?'管理者':'担当作業者'}</div></div></div>
 <div style={{position:'absolute',left:42,right:42,top:108,height:466,background:'white',border:'1px solid #d2deea',overflow:'hidden',opacity:appear(f)}}><Visual s={s} f={f}/></div>
 <div style={{position:'absolute',left:42,right:42,bottom:21,display:'flex',justifyContent:'space-between',fontSize:14,color:muted}}><span>{s.chapter}</span><span>{manager?'中央の設備モデル':'持ち出した設備モデル'}</span></div>
 </>}
 <div style={{position:'absolute',left:42,right:42,top:590,minHeight:78,display:'flex',alignItems:'center',justifyContent:'center',fontSize:25,lineHeight:1.55,fontWeight:600,textAlign:'center'}}>{cue?.text.split(/(Relate)/g).map((x,i)=>x==='Relate'?<strong key={i} style={{color:green,borderBottom:'3px solid #8bd5bd'}}>Relate</strong>:x)||''}</div>
 <Sequence from={s.audioStart} durationInFrames={s.audioFrames} layout="none"><Audio src={staticFile(s.audio)}/></Sequence>
 </AbsoluteFill>
}
function Film(){return <AbsoluteFill>{data.scenes.map(s=><Sequence key={s.id} from={s.start} durationInFrames={s.frames}><Panel s={s}/></Sequence>)}</AbsoluteFill>}
export function FullJaV14Root(){return <Composition id="FullJaV14" component={Film} fps={data.fps} width={1280} height={720} durationInFrames={data.totalFrames}/>}
