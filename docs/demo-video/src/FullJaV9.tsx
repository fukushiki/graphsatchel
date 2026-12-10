import React from 'react';
import {AbsoluteFill,Audio,Composition,Img,Sequence,interpolate,staticFile,useCurrentFrame} from 'remotion';
import data from './v9-generated.json';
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
function Connection({s,f}:{s:Scene;f:number}){
 if(f<s.cues[1].start)return <Capture file="v8-assets/local-graph.jpg"><div style={{fontSize:18,color:muted}}>通信がなくても</div><Heading>接続先を<br/>調べられる</Heading><Small>端末に保存した<br/>場所・配線の情報を使う</Small></Capture>;
 const nodes=[['サーバーのポート','S-12 / NIC 1'],['台帳のケーブル','C-8'],['接続先','P-3 / Port 7']];
 return <div style={{width:'100%',height:'100%',background:paper,padding:'18px 28px',display:'flex',gap:32}}><div style={{width:540,height:'100%'}}><Shot file="assets/uplink-a.png"/></div><div style={{flex:1,padding:'8px 0'}}><div style={{fontSize:21,color:muted,marginBottom:18}}>保存済みの接続情報をたどる</div>{nodes.map((n,i)=><React.Fragment key={n[1]}>{i>0&&<div style={{fontSize:23,color:green,height:30,textAlign:'center'}}>↕</div>}<div style={{background:'white',border:'1px solid #bad4ca',borderLeft:`5px solid ${i===2?green:blue}`,borderRadius:10,padding:'10px 20px',opacity:appear(f,s.cues[1].start+i*12)}}><span style={{fontSize:15,color:muted}}>{n[0]}</span><div style={{fontSize:27,fontWeight:750,marginTop:3}}>{n[1]}</div></div></React.Fragment>)}</div></div>
}
function Discover({s,f}:{s:Scene;f:number}){
 const beat=f>=s.cues[2].start?2:f>=s.cues[1].start?1:0;
 return <div style={{width:'100%',height:'100%',background:paper,display:'flex',padding:20,gap:25,alignItems:'center'}}><div style={{width:740,height:420,overflow:'hidden',position:'relative',border:'1px solid #cad9e7',borderRadius:12}}><Img src={staticFile('v8-assets/cable-check.jpg')} style={{position:'absolute',width:'100%',top:-150}}/></div><div style={{flex:1}}><div style={{fontSize:15,color:'#9b6b1e',fontWeight:700}}>デモ機材のラベルを照合</div><div style={{display:'flex',gap:25,alignItems:'center',marginTop:22}}><div><Small>台帳</Small><div style={{fontSize:47,fontWeight:750}}>C-8</div></div><div style={{fontSize:37,color:'#b7892d'}}>≠</div></div><div style={{marginTop:15}}><Small>現物のラベル</Small><div style={{fontSize:70,color:'#9b6b1e',fontWeight:750}}>C-18</div></div><div style={{marginTop:24,color:beat===2?blue:muted,fontSize:21,lineHeight:1.6,fontWeight:beat===2?700:400}}>{beat===2?'「ラベルが違う」と記録する':'接続先は同じ。ラベルが違う。'}</div></div></div>
}
function Record({s,f}:{s:Scene;f:number}){
 const reopened=f>=s.cues[1].start;
 return <div style={{height:'100%',width:'100%',background:paper,display:'flex',alignItems:'center',padding:'30px 48px',gap:55}}><div style={{width:240,textAlign:'center'}}><PersonIcon person="alex" size={130}/><h2 style={{fontSize:27}}>Alexの点検報告</h2><Small>通信できない現場</Small></div><div style={{fontSize:38,color:muted}}>→</div><div style={{flex:1,padding:'25px 30px',background:'white',border:'2px solid #bed0e7',borderRadius:15}}><div style={{color:blue,fontSize:20,fontWeight:750}}>端末に保存済み · 送信待ち</div><h2 style={{fontSize:32,margin:'20px 0'}}>ラベルが台帳と違う</h2><div style={{fontSize:23,lineHeight:1.8,color:muted}}>台帳：C-8<br/>観測：C-18</div><div style={{borderTop:'1px solid #dbe4ee',marginTop:18,paddingTop:15,fontSize:24,color:reopened?green:blue,fontWeight:700}}>{reopened?'✓ 開き直しても、記録は残る':'✓ オフラインで記録できる'}</div></div></div>
}
function Review(){return <Capture file="v8-assets/results.jpg"><PersonIcon person="morgan" size={74}/><Heading>現場の不一致が<br/>管理者に届く</Heading><div style={{fontSize:33,color:'#9b6b1e',fontWeight:750,margin:'2px 0 18px'}}>C-18 ≠ C-8</div><Small>報告を受領済み<br/>元の台帳と比べて確認</Small></Capture>}
function Visual({s,f}:{s:Scene;f:number}){switch(s.visual){
 case'facility':return <FacilityOpening image="assets/datacenter-morgan-v1.png" focusStart={s.cues[1].start}/>;
 case'assignment':return <Assignment/>;
 case'prepare':return <Prepare/>;
 case'arrive':return f<s.cues[1].start?<TabletShot image="assets/tablet-destination.png" heading="作業票から、担当する場所へ" lines={['2階 / Aster compute','ラックR12 / サーバーS-12']}/>:<Shot file="assets/rack-front.png"/>;
 case'connection':return <Connection s={s} f={f}/>;
 case'discover':return <Discover s={s} f={f}/>;
 case'record':return <Record s={s} f={f}/>;
 case'review':return <Review/>;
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
export function FullJaV9Root(){return <Composition id="FullJaV9" component={Film} fps={data.fps} width={1280} height={720} durationInFrames={data.totalFrames}/>}
