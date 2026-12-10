import React from 'react';
import {Img,staticFile} from 'remotion';
import {PersonIcon} from './PersonIcon';
const blue='#1558d6',green='#16866b',muted='#60758c',red='#b34848';
function NoWireless(){return <svg width="78" height="70" viewBox="0 0 100 85"><g fill="none" stroke="#60758c" strokeWidth="6" strokeLinecap="round"><path d="M10 28Q50-5 90 28M25 44Q50 22 75 44M40 59Q50 50 60 59"/><circle cx="50" cy="72" r="3" fill="#60758c"/></g><path d="M14 78L87 9" stroke={red} strokeWidth="8" strokeLinecap="round"/></svg>}
export function OfflineValueEn({ready}:{ready:boolean}){return <div style={{width:'100%',height:'100%',background:'#f4f8ff',padding:'22px 25px',position:'relative'}}>
 <div style={{position:'absolute',left:25,top:24,width:325,height:355,border:'2px solid #b7cde5',borderRadius:14,background:'white',padding:20,textAlign:'center'}}>
 <div style={{fontSize:23,fontWeight:750}}>This facility’s work area</div>
 <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:25,marginTop:24}}><svg width="95" height="145" viewBox="0 0 95 145"><rect x="7" y="5" width="80" height="135" rx="8" fill="#e7efff" stroke={blue} strokeWidth="3"/>{[25,55,85,115].map(y=><g key={y}><rect x="18" y={y-10} width="58" height="21" rx="3" fill="white" stroke={blue} strokeWidth="2"/><circle cx="66" cy={y} r="2.5" fill={blue}/></g>)}</svg><PersonIcon person="alex" size={95}/></div>
 <div style={{marginTop:19,fontSize:20,fontWeight:700,color:blue}}>Look up the server’s<br/>connection on site</div>
 <div style={{fontSize:16,color:muted,marginTop:15}}>Wireless prohibited by facility rules</div>
 </div>
 <div style={{position:'absolute',left:365,top:130,width:120,textAlign:'center'}}>{ready?<div style={{fontSize:62,color:green,fontWeight:700}}>✓</div>:<NoWireless/>}<div style={{fontSize:16,color:ready?green:red,fontWeight:750,lineHeight:1.7,marginTop:15}}>{ready?<>No network<br/>needed</>:<>Central system<br/>unreachable</>}</div><div style={{fontSize:40,color:ready?green:'#b8c6d2',marginTop:12}}>→</div></div>
 <div style={{position:'absolute',left:500,top:24,right:25,height:355,border:`2px solid ${ready?'#99cbb7':'#c4d2df'}`,borderRadius:14,background:'white',padding:'16px 20px',textAlign:'center'}}>
 <div style={{fontSize:23,fontWeight:750,color:ready?green:'#18334e'}}>{ready?'Saved model on Alex’s device':'Central management system'}</div>
 <div style={{height:250,marginTop:13,borderRadius:ready?14:5,border:ready?'8px solid #263746':'1px solid #d4dee8',overflow:'hidden',background:ready?'#f7f9fc':'white'}}><Img src={staticFile(ready?'v8-assets/local-graph.jpg':'v8-assets/operations.jpg')} style={{width:'100%',height:'100%',objectFit:'contain'}}/></div>
 <div style={{fontSize:17,fontWeight:700,color:ready?green:red,marginTop:9}}>{ready?'Read saved equipment and relationships locally':'A network connection is needed to look up information'}</div>
 </div>
 <div style={{position:'absolute',left:25,right:25,bottom:24,textAlign:'center',fontSize:25,fontWeight:750,color:ready?green:muted}}>{ready?'Check on site, without leaving the work area':'A lookup means walking back to a connected area'}</div>
 </div>}
