import React from 'react';
import {interpolate,useCurrentFrame} from 'remotion';
const ink='#18334e',green='#16866b',blue='#1558d6';
const parts=[
 {id:'R12',kind:'rack',label:'Equipment rack',x:145,y:90,color:'#60758c'},
 {id:'S-12',kind:'server',label:'Server to inspect',x:440,y:90,color:blue},
 {id:'S-12-NIC1',kind:'port',label:'Server port',x:440,y:310,color:blue},
 {id:'C-8',kind:'cable',label:'Cable',x:710,y:310,color:'#a77527'},
 {id:'P-3-Port7',kind:'port',label:'Remote port',x:980,y:310,color:green},
 {id:'P-3',kind:'panel',label:'Patch panel',x:980,y:90,color:green},
];
function Icon({kind,color}:{kind:string;color:string}){return <g fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">{kind==='rack'?<><rect x="-13" y="-20" width="26" height="40" rx="3"/><path d="M-8-12H8M-8-4H8M-8 4H8M-8 12H8"/></>:kind==='server'?<><rect x="-24" y="-14" width="48" height="28" rx="4"/><path d="M-16-5H6M-16 4H6"/><circle cx="15" cy="0" r="2.2"/></>:kind==='cable'?<><path d="M-17-12V4C-17 22 17 22 17 4V-12"/><rect x="-22" y="-20" width="10" height="13" rx="2"/><rect x="12" y="-20" width="10" height="13" rx="2"/></>:kind==='panel'?<><rect x="-27" y="-11" width="54" height="22" rx="3"/>{[-17,-6,6,17].map(x=><rect key={x} x={x-3} y="-4" width="6" height="8"/>)}</>:<><rect x="-18" y="-16" width="36" height="32" rx="3"/><path d="M-9-8V0M-3-8V0M3-8V0M9-8V0M-8 8H8"/></>}</g>}
export function EquipmentModel({local=false,others=false,focus='all'}:{local?:boolean;others?:boolean;focus?:'all'|'location'|'parts'|'connection'}){
 const frame=useCurrentFrame();const alpha=interpolate(frame,[0,18],[0,1],{extrapolateRight:'clamp'});
 const edge=(key:string,d:string,x:number,y:number,label:string)=><g key={key} opacity={focus==='all'||focus===key?1:.25}><path d={d} stroke={key==='connection'?'#bd963e':green} strokeWidth="3" fill="none"/><rect x={x-64} y={y-17} width="128" height="31" rx="7" fill="#f4f8ff"/><text x={x} y={y+4} textAnchor="middle" fill={ink} fontSize="18" fontWeight="600">{label}</text></g>;
 return <svg viewBox="0 0 1196 466" width="100%" height="100%" role="img" aria-label="Server location, components, cable and endpoints">
 <rect width="1196" height="466" fill="#f4f8ff"/>
 {edge('location','M255 90H330',292,90,'Location')}
 {edge('parts','M440 145V255',440,200,'Component')}
 {edge('connection','M550 310H600',575,310,'Link')}
 {edge('connection','M820 310H870',845,310,'Link')}
 {edge('parts','M980 145V255',980,200,'Component')}
 {parts.map(n=><g key={n.id} opacity={alpha}><rect x={n.x-108} y={n.y-52} width="216" height="104" rx="12" fill="white" stroke={n.color} strokeWidth="2"/><g transform={`translate(${n.x} ${n.y-16})`}><Icon kind={n.kind} color={n.color}/></g><text x={n.x} y={n.y+33} textAnchor="middle" fontSize="19" fontWeight="700" fill={ink}>{n.label}</text></g>)}
 {others&&<g opacity=".4"><rect x="42" y="244" width="205" height="113" rx="12" fill="#e1e7ee" stroke="#a7b5c4" strokeDasharray="5 5"/><text x="144" y="288" textAnchor="middle" fontSize="18" fill="#60758c">Other equipment</text><text x="144" y="322" textAnchor="middle" fontSize="15" fill="#60758c">Outside this job</text></g>}
 <text x="598" y="436" textAnchor="middle" fontSize="19" fontWeight="600" fill={local?blue:green}>{local?'Assigned equipment model, read on the device':'Equipment and relationships managed centrally'}</text>
 </svg>
}
export function WholeOntology({highlight=true}:{highlight?:boolean}){
 return <svg viewBox="0 0 1196 466" width="100%" height="100%" role="img" aria-label="Facility equipment ontology and the selected subset">
 <rect width="1196" height="466" fill="#f4f8ff"/><rect x="12" y="12" width="1172" height="442" rx="16" fill="#f7f9fc" stroke="#b9cbdc" strokeWidth="2"/>
 <text x="34" y="48" fontSize="24" fontWeight="750" fill={ink}>Facility-wide equipment ontology</text>
 <rect x="28" y="76" width="746" height="316" rx="13" fill="white" stroke={highlight?blue:'#c5d3df'} strokeWidth={highlight?4:1.5}/>
 <text x="48" y="107" fontSize="21" fontWeight="700" fill={highlight?blue:ink}>{highlight?'Take only this part for the assigned job':'Context around the assigned server'}</text>
 <svg x="35" y="120" width="730" height="265"><EquipmentModel/></svg>
 {[['Other servers / racks',84],['Other cables / endpoints',242]].map(([label,y])=><g key={String(label)} opacity={highlight?.5:.9}><rect x="802" y={Number(y)} width="354" height="134" rx="12" fill="#e9eff5" stroke="#bfccd8"/><text x="979" y={Number(y)+32} textAnchor="middle" fontSize="20" fontWeight="600" fill={mutedColor}>{label}</text><g transform={`translate(979 ${Number(y)+86})`} stroke="#8399ac" strokeWidth="2" fill="white"><rect x="-121" y="-20" width="55" height="40" rx="5"/><rect x="-28" y="-20" width="55" height="40" rx="5"/><rect x="65" y="-20" width="55" height="40" rx="5"/><path d="M-110-8H-77M-110 1H-77M-16-8H15M-16 1H15M78-8H108M78 1H108"/></g></g>)}
 <text x="598" y="433" textAnchor="middle" fontSize="21" fontWeight="700" fill={highlight?blue:'#60758c'}>{highlight?'Carry a subset that fits the work order and permissions':'The whole facility contains other equipment and connections'}</text>
 </svg>
}
const mutedColor='#60758c';
export function Transfer({start}:{start:number}){
 const frame=useCurrentFrame();const p=interpolate(frame,[start,start+40],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 return <div style={{width:'100%',height:'100%',background:'#f4f8ff',padding:'22px 25px',display:'flex',flexDirection:'column'}}><div style={{display:'flex',justifyContent:'space-between',fontSize:23,fontWeight:700,color:ink}}><span>Facility-wide equipment ontology</span><span>Assigned equipment model on the device</span></div><div style={{display:'flex',alignItems:'center',gap:18,flex:1}}><div style={{width:470,height:268,border:'1px solid #c7d7e3',borderRadius:12,overflow:'hidden'}}><WholeOntology/></div><div style={{width:140,textAlign:'center'}}><div style={{fontSize:15,color:green,fontWeight:700,lineHeight:1.8}}>Extract a subset<br/>Job + permissions</div><div style={{fontSize:53,color:green,transform:`translateX(${p*6}px)`}}>→</div></div><div style={{flex:1,height:286,border:'11px solid #263746',borderRadius:22,background:'white',padding:7}}><div style={{height:'100%',opacity:p}}><EquipmentModel local/></div></div></div><div style={{fontSize:22,textAlign:'center',fontWeight:700,color:blue}}>A subset on the device, with relationships intact</div></div>
}
