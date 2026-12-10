import React from 'react';
import {Img,staticFile} from 'remotion';
import {EquipmentModel} from './EquipmentModelEn';
const blue='#1558d6',amber='#a77527',green='#16866b',ink='#18334e';
const entries=[{n:1,label:'Server',color:blue,sx:570,sy:223,sw:32,sh:31,mx:525,my:48},{n:2,label:'Cable',color:amber,sx:739,sy:205,sw:33,sh:30,mx:795,my:268},{n:3,label:'Patch panel',color:green,sx:662,sy:308,sw:33,sh:33,mx:1065,my:48}];
/** Video annotations link a schematic excerpt to the unchanged actual screenshot. */
export function LocalCorrespondenceEn(){
 const width=662,scale=width/396;
 return <div style={{width:'100%',height:'100%',background:'#f4f8ff',position:'relative'}}>
 <div style={{position:'absolute',left:24,top:17,fontSize:20,fontWeight:750,color:ink}}>Ontology relationships (diagram)</div>
 <div style={{position:'absolute',left:510,top:17,fontSize:20,fontWeight:750,color:ink}}>Actual local view (enlarged)</div>
 <div style={{position:'absolute',left:24,top:55,width:458,height:232,border:'1px solid #c8d7e3',borderRadius:12,overflow:'hidden',background:'white'}}>
  <EquipmentModel local/>
  <svg viewBox="0 0 1196 466" width="100%" height="100%" style={{position:'absolute',inset:0}}>{entries.map(e=><g key={e.n}><circle cx={e.mx} cy={e.my} r="34" fill={e.color} stroke="white" strokeWidth="5"/><text x={e.mx} y={e.my+15} textAnchor="middle" fill="white" fontSize="44" fontWeight="750">{e.n}</text></g>)}</svg>
 </div>
 <div style={{position:'absolute',left:24,top:299,width:458,display:'flex',flexDirection:'column',gap:9}}>{entries.map(e=><div key={e.n} style={{display:'flex',alignItems:'center',gap:14,padding:'7px 15px',background:'white',border:`1px solid ${e.color}`,borderRadius:9,color:e.color,fontWeight:750,fontSize:20}}><span style={{display:'grid',placeItems:'center',borderRadius:'50%',width:27,height:27,color:'white',background:e.color,fontSize:17}}>{e.n}</span>{e.label}</div>)}</div>
 <div style={{position:'absolute',left:510,top:55,width,height:width*210/396,overflow:'hidden',border:'1px solid #aebfce',borderRadius:12,background:'#0e1824'}}>
  <Img src={staticFile('v8-assets/local-graph.jpg')} style={{position:'absolute',width:800*scale,height:555*scale,maxWidth:'none',left:-404*scale,top:-140*scale}}/>
  {entries.map(e=><React.Fragment key={e.n}><div style={{position:'absolute',left:(e.sx-404)*scale,top:(e.sy-140)*scale,width:e.sw*scale,height:e.sh*scale,border:`3px solid ${e.color}`,borderRadius:8,boxShadow:'0 0 0 2px #ffffffbb'}}/><div style={{position:'absolute',left:(e.sx-404)*scale-13,top:(e.sy-140)*scale-15,width:29,height:29,border:'2px solid white',borderRadius:'50%',background:e.color,color:'white',display:'grid',placeItems:'center',fontSize:18,fontWeight:750}}>{e.n}</div></React.Fragment>)}
 </div>
 <div style={{position:'absolute',left:510,right:24,bottom:23,fontSize:18,color:'#60758c',lineHeight:1.5}}>Matching numbers and colors link the diagram to the actual view</div>
 </div>
}
