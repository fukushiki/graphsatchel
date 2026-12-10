import React from 'react';
import {Img, interpolate, staticFile, useCurrentFrame} from 'remotion';

/** Illustrated setting: camera moves from the shared facility toward Morgan. */
export function FacilityOpening({image,focusStart}: {image:string;focusStart:number}) {
  const frame=useCurrentFrame();
  const push=interpolate(frame,[focusStart-18,focusStart+95],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const label=interpolate(frame,[focusStart+8,focusStart+25],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const setting=interpolate(frame,[focusStart-18,focusStart+8],[1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <div style={{position:'relative',width:'100%',height:'100%',overflow:'hidden',background:'#102c3d'}}>
    <Img src={staticFile(image)} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 22%',transform:`scale(${1+push*0.19})`,transformOrigin:'86% 10%'}}/>
    <div style={{position:'absolute',inset:0,background:'linear-gradient(0deg,rgba(5,22,36,.8),transparent 40%)'}}/>
    <div style={{position:'absolute',left:30,bottom:25,color:'white',opacity:setting}}>
      <div style={{fontSize:29,fontWeight:700}}>Harbor Data Center</div>
      <div style={{fontSize:21,marginTop:8}}>Multiple customers. Separate server rooms.</div>
    </div>
    <div style={{position:'absolute',left:30,bottom:24,opacity:label,transform:`translateY(${(1-label)*12}px)`,padding:'16px 22px',borderLeft:'4px solid #55d5b2',borderRadius:6,background:'rgba(12,30,45,.9)',color:'white'}}>
      <div style={{fontSize:25,fontWeight:700}}>Morgan / Facility manager</div>
      <div style={{fontSize:20,marginTop:8}}>Preparing Alex’s pre-refresh inspection</div>
      <div style={{fontSize:17,color:'#9ce6d1',marginTop:8}}>WO-1042 · Server S-12</div>
    </div>
  </div>;
}
