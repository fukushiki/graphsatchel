import React from 'react';
import {AbsoluteFill,Audio,Composition,Img,Sequence,interpolate,staticFile,useCurrentFrame} from 'remotion';
import data from './v10-generated.json';
import snapshot from '../fixtures/graph-snapshot.json';
import {PersonIcon} from './PersonIcon';
import {FacilityOpening} from './FacilityOpening';
import {TabletShot} from './TabletShot';
type Scene=(typeof data.scenes)[number];
const ink='#18334e',blue='#1558d6',green='#16866b',muted='#60758c',paper='#f4f8ff';
const clamp={extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
const appear=(f:number,start=0)=>interpolate(f,[start,start+14],[0,1],clamp);
function Shot({file}:{file:string}){return <Img src={staticFile(file)} style={{width:'100%',height:'100%',objectFit:'contain'}}/>}
function Capture({file,children}:{file:string;children:React.ReactNode}){return <div style={{display:'flex',height:'100%',width:'100%',gap:22,padding:18,background:paper}}><div style={{width:820,height:'100%',minWidth:0,display:'flex',alignItems:'center',background:'white',border:'1px solid #d0dce7',borderRadius:12,overflow:'hidden'}}><Shot file={file}/></div><aside style={{flex:1,minWidth:0,display:'flex',flexDirection:'column',justifyContent:'center',padding:'10px 8px'}}>{children}</aside></div>}
const Small=({children}:{children:React.ReactNode})=><div style={{color:muted,fontSize:18,lineHeight:1.8}}>{children}</div>;
const Heading=({children}:{children:React.ReactNode})=><h2 style={{fontSize:28,lineHeight:1.55,margin:'12px 0 18px',fontWeight:750}}>{children}</h2>;
function Assignment(){return <Capture file="v8-assets/operations.jpg"><div style={{display:'flex',alignItems:'center',gap:12}}><PersonIcon person="morgan" size={62}/><span style={{fontSize:25,color:muted}}>→</span><PersonIcon person="alex" size={62}/></div><Heading>S-12を<br/>交換前に点検</Heading><Small>担当：Alex<br/>確認：設置場所と配線</Small><div style={{color:blue,fontSize:18,fontWeight:700,marginTop:24}}>作業指示 WO-1042</div></Capture>}
function Prepare(){return <Capture file="v8-assets/worker-home.jpg"><PersonIcon person="alex" size={74}/><Heading>現場で使う情報を<br/>先に保存する</Heading><div style={{background:'#e7efff',padding:16,borderRadius:10,fontSize:21,lineHeight:1.9,color:blue}}>サーバーの場所<br/>ポートとケーブル</div><Small>担当作業に必要な範囲だけ</Small></Capture>}
function Connection({s,f,second=false}:{s:Scene;f:number;second?:boolean}){
 if(f<s.cues[1].start)return <Capture file="v8-assets/local-graph.jpg"><div style={{fontSize:18,color:muted}}>通信がなくても</div><Heading>{second?<>もう一本の配線も<br/>調べられる</>:<>接続先を<br/>調べられる</>}</Heading><Small>端末に保存した<br/>場所・配線の情報を使う</Small></Capture>;
 const nodes=second?[['サーバーのポート','S-12 / NIC 2'],['台帳のケーブル','C-10'],['接続先','P-3 / Port 8']]:[['サーバーのポート','S-12 / NIC 1'],['台帳のケーブル','C-8'],['接続先','P-3 / Port 7']];
 return <div style={{width:'100%',height:'100%',background:paper,padding:'18px 28px',display:'flex',gap:32}}><div style={{width:540,height:'100%'}}><Shot file={second?"v8-assets/local-graph.jpg":"assets/uplink-a.png"}/></div><div style={{flex:1,padding:'8px 0'}}><div style={{fontSize:21,color:muted,marginBottom:18}}>保存済みの接続情報をたどる</div>{nodes.map((n,i)=><React.Fragment key={n[1]}>{i>0&&<div style={{fontSize:23,color:green,height:30,textAlign:'center'}}>↕</div>}<div style={{background:'white',border:'1px solid #bad4ca',borderLeft:`5px solid ${i===2?green:blue}`,borderRadius:10,padding:'10px 20px',opacity:appear(f,s.cues[1].start+i*12)}}><span style={{fontSize:15,color:muted}}>{n[0]}</span><div style={{fontSize:27,fontWeight:750,marginTop:3}}>{n[1]}</div></div></React.Fragment>)}</div></div>
}
function Rights({s,f}:{s:Scene;f:number}){
 const permitted=snapshot.package.scope_manifest['P-3'];
 const items=[['接続先として参照',permitted.visibility==='context'?'できる':'対象外',green],['現地への立ち入り',permitted.physical_access?'できる':'対象外',muted],['物理的な点検',permitted.inspection_target?'担当する':'対象外',muted]];
 return <div style={{width:'100%',height:'100%',background:paper,display:'flex',gap:32,padding:'20px 28px'}}><div style={{width:540,height:'100%'}}><Shot file="assets/uplink-a.png"/></div><div style={{flex:1,padding:'8px 0'}}><div style={{fontSize:24,fontWeight:750,marginBottom:17}}>接続先 P-3 / 別ラック R13</div>{items.map(([label,value,color],i)=><div key={label} style={{display:'flex',alignItems:'center',justifyContent:'space-between',background:'white',border:'1px solid #cedbe5',borderRadius:10,padding:'19px 22px',marginBottom:13,opacity:appear(f,s.cues[1].start+i*16)}}><span style={{fontSize:21}}>{label}</span><strong style={{fontSize:25,color}}>{value}</strong></div>)}<div style={{fontSize:18,color:blue,marginTop:13,opacity:appear(f,s.cues[2].start)}}>今回の点検対象は S-12</div></div></div>
}
function Reopen({s,f}:{s:Scene;f:number}){return <Capture file={f<s.cues[1].start?'v8-assets/worker-home.jpg':'v8-assets/local-graph.jpg'}><PersonIcon person="alex" size={74}/><Heading>開き直しても<br/>その場で調べる</Heading><div style={{fontSize:24,color:green,fontWeight:750,lineHeight:1.9}}>場所<br/>接続先<br/>作業の範囲</div><Small>保存した知識を使って<br/>次の確認へ</Small></Capture>}
function Visual({s,f}:{s:Scene;f:number}){switch(s.visual){
 case'facility':return <FacilityOpening image="assets/datacenter-morgan-v1.png" focusStart={s.cues[1].start}/>;
 case'assignment':return <Assignment/>;
 case'prepare':return <Prepare/>;
 case'arrive':return f<s.cues[1].start?<TabletShot image="assets/tablet-destination.png" heading="作業票から、担当する場所へ" lines={['2階 / Aster compute','ラックR12 / サーバーS-12']}/>:<Shot file="assets/rack-front.png"/>;
 case'connection':return <Connection s={s} f={f}/>;
 case'rights':return <Rights s={s} f={f}/>;
 case'another':return <Connection s={s} f={f} second/>;
 case'reopen':return <Reopen s={s} f={f}/>;
 default:return null;
}}
function Panel({s}:{s:Scene}){
 const f=useCurrentFrame(),cue=s.cues.find(c=>f>=c.start&&f<c.start+c.frames),manager=s.actor==='morgan',closing=s.visual==='closing';
 return <AbsoluteFill style={{background:'#f7f9fc',color:ink,fontFamily:'"Hiragino Kaku Gothic ProN",sans-serif'}}>
 {closing?<div style={{position:'absolute',top:128,left:0,right:0,display:'flex',alignItems:'center',flexDirection:'column',opacity:appear(f)}}><Img src={staticFile('assets/graphsatchel-logo.png')} style={{width:252,height:252,borderRadius:48}}/><h1 style={{fontSize:59,margin:'30px 0 0'}}>GraphSatchel</h1></div>:<>
 <div style={{position:'absolute',left:42,top:20,color:muted,fontSize:15}}>GraphSatchel / 通信できない現場の点検</div>
 <h1 style={{position:'absolute',left:42,right:325,top:48,fontSize:29,lineHeight:1.5,margin:0,fontWeight:750}}>{s.title}</h1>
 <div style={{position:'absolute',right:42,top:18,width:260,display:'flex',alignItems:'center',gap:12}}><PersonIcon person={manager?'morgan':'alex'}/><div><div style={{fontSize:23,fontWeight:750,color:manager?'#52627e':blue}}>{manager?'Morgan':'Alex'}</div><div style={{fontSize:16,marginTop:5,color:muted}}>{manager?'管理者':'担当作業者'}</div></div></div>
 <div style={{position:'absolute',left:42,right:42,top:108,height:466,background:'white',border:'1px solid #d2deea',overflow:'hidden',opacity:appear(f)}}><Visual s={s} f={f}/></div>
 <div style={{position:'absolute',left:42,right:42,bottom:21,display:'flex',justifyContent:'space-between',fontSize:14,color:muted}}><span>{s.chapter}</span><span>WO-1042 / S-12の交換前点検</span></div>
 </>}
 <div style={{position:'absolute',left:42,right:42,top:590,minHeight:78,display:'flex',alignItems:'center',justifyContent:'center',fontSize:26,lineHeight:1.55,fontWeight:600,textAlign:'center'}}>{cue?.text.split(/(Relate)/g).map((x,i)=>x==='Relate'?<strong key={i} style={{color:green,borderBottom:'3px solid #8bd5bd'}}>Relate</strong>:x)||''}</div>
 <Sequence from={s.audioStart} durationInFrames={s.audioFrames} layout="none"><Audio src={staticFile(s.audio)}/></Sequence>
 </AbsoluteFill>
}
function Film(){return <AbsoluteFill>{data.scenes.map(s=><Sequence key={s.id} from={s.start} durationInFrames={s.frames}><Panel s={s}/></Sequence>)}</AbsoluteFill>}
export function FullJaV10Root(){return <Composition id="FullJaV10" component={Film} fps={data.fps} width={1280} height={720} durationInFrames={data.totalFrames}/>}
