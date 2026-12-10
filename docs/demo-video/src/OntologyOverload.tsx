import React from 'react';
import {AbsoluteFill,Audio,Composition,Sequence,interpolate,staticFile,useCurrentFrame} from 'remotion';
import graph from '../fixtures/graph-snapshot.json';
import insert from '../fixtures/v15-insert.json';
import {PersonIcon} from './PersonIcon';
const ink='#18334e',muted='#60758c';
const names:Record<string,string>={Building:'建物',Floor:'フロア',Area:'区画',Rack:'ラック',Server:'サーバー',PatchPanel:'接続パネル',Port:'ポート',Cable:'ケーブル',Customer:'顧客',Operator:'管理者'};
function Overload(){
 const f=useCurrentFrame(),bubble=interpolate(f,[18,36],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 const groups=[['Building','Floor'],['Area'],['Rack'],['Server','PatchPanel'],['Port'],['Cable'],['Customer','Operator']];
 const positions=new Map<string,{x:number;y:number;h:number}>();groups.forEach((ks,i)=>{const nodes=graph.facility.nodes.filter(n=>ks.includes(n.kind));nodes.forEach((n,j)=>positions.set(n.id,{x:65+i*116,y:55+(j+.5)*300/Math.max(1,nodes.length),h:Math.min(22,300/Math.max(1,nodes.length)-3)}))});
 return <AbsoluteFill style={{background:'#f7f9fc',color:ink,fontFamily:'"Hiragino Kaku Gothic ProN",sans-serif'}}>
 <div style={{position:'absolute',left:42,top:20,color:muted,fontSize:15}}>GraphSatchel / 設備の知識を現場へ</div><h1 style={{position:'absolute',left:42,right:320,top:48,fontSize:28,lineHeight:1.5,margin:0}}>今回の作業に必要なのは、どこ？</h1>
 <div style={{position:'absolute',right:42,top:18,width:260,display:'flex',alignItems:'center',gap:12}}><PersonIcon person="morgan"/><div><div style={{fontSize:23,fontWeight:750,color:'#52627e'}}>Morgan</div><div style={{fontSize:16,marginTop:5,color:muted}}>管理者</div></div></div>
 <div style={{position:'absolute',left:42,right:42,top:108,height:466,border:'1px solid #d2deea',background:'#f4f8ff'}}>
 <div style={{position:'absolute',left:20,top:18,fontSize:22,fontWeight:750}}>施設全体の設備オントロジー</div>
 <svg viewBox="0 0 850 390" width="850" height="390" style={{position:'absolute',left:5,top:50}} aria-label="管理者側の施設全体の実デモグラフ、50項目と90関係">
 {graph.facility.edges.map((e,i)=>{const a=positions.get(e.source),b=positions.get(e.target);if(!a||!b)return null;return <path key={i} d={`M${a.x} ${a.y} C${(a.x+b.x)/2} ${a.y},${(a.x+b.x)/2} ${b.y},${b.x} ${b.y}`} stroke="#91a6b8" strokeWidth="1.1" opacity=".65" fill="none"/>})}
 {graph.facility.nodes.map(n=>{const p=positions.get(n.id);if(!p)return null;return <g key={n.id}><rect x={p.x-45} y={p.y-p.h/2} width="90" height={p.h} rx="5" fill="#eef3f8" stroke="#96afc2"/><text x={p.x} y={p.y+4} textAnchor="middle" fontSize={p.h<18?10:11} fontWeight="600" fill="#536f85">{names[n.kind]||n.kind}</text></g>})}
 </svg>
 <div style={{position:'absolute',left:880,top:65,width:286,opacity:bubble,transform:`translateY(${(1-bubble)*10}px)`}}><div style={{background:'white',border:'2px solid #aebfce',borderRadius:17,padding:'22px 17px',fontSize:25,lineHeight:1.6,fontWeight:750,textAlign:'center'}}>今回の作業で<br/>見るのは、どこ…？</div><svg width="286" height="30"><path d="M110 0L141 28L152 0" fill="white" stroke="#aebfce" strokeWidth="2"/></svg><div style={{display:'flex',justifyContent:'center',marginTop:5}}><PersonIcon person="morgan" size={110}/></div><p style={{fontSize:18,color:muted,textAlign:'center',margin:'14px 0'}}>持ち出す情報を準備中</p></div>
 </div>
 <div style={{position:'absolute',left:42,right:42,top:590,minHeight:78,display:'flex',alignItems:'center',justifyContent:'center',fontSize:25,lineHeight:1.55,fontWeight:600,textAlign:'center'}}>{f>=insert.cues[0].start&&f<insert.cues[0].start+insert.cues[0].frames?insert.cues[0].text:''}</div>
 <div style={{position:'absolute',left:42,right:42,bottom:21,display:'flex',justifyContent:'space-between',fontSize:14,color:muted}}><span>全体から、今回必要な部分へ</span><span>中央の設備モデル（管理者）</span></div>
 <Sequence from={insert.audioStart} durationInFrames={insert.audioFrames} layout="none"><Audio src={staticFile(insert.audio)}/></Sequence>
 </AbsoluteFill>
}
export function OntologyOverloadRoot(){return <Composition id="OntologyOverloadInsert" component={Overload} fps={30} width={1280} height={720} durationInFrames={insert.frames}/>}
