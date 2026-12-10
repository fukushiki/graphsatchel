import React from 'react';
import {Img, staticFile, useCurrentFrame} from 'remotion';
import {EquipmentText} from './EquipmentText';

/** Chrome's actual 1024×768 tablet viewport, with explanatory video callouts. */
export function TabletShot({image, introImage, heading, lines}: {image:string;introImage?:string;heading:string;lines:string[]}) {
  const frame=useCurrentFrame();
  const source=introImage && frame<45 ? introImage : image;
  return <div style={{display:'flex',width:'100%',height:'100%',alignItems:'center',gap:35,padding:'8px 22px',boxSizing:'border-box',background:'#f4f8ff'}}>
    <div style={{width:584,height:448,flexShrink:0,padding:'13px 19px',borderRadius:25,background:'#263746',boxShadow:'0 8px 18px #18334e22',position:'relative'}}>
      <div style={{position:'absolute',left:6,top:218,width:6,height:6,borderRadius:'50%',background:'#91a5b4'}}/>
      <Img src={staticFile(source)} style={{display:'block',width:'100%',height:'100%',objectFit:'contain',background:'#f7f9fc',borderRadius:8}}/>
    </div>
    <div style={{flex:1,minWidth:0}}>
      <p style={{fontSize:16,color:'#16866b',fontWeight:700,letterSpacing:1}}>ALEX / TABLET WORKSPACE</p>
      <h2 style={{fontSize:28,lineHeight:1.3,margin:'16px 0 24px'}}><EquipmentText text={heading}/></h2>
      {lines.map(line=><p key={line} style={{fontSize:24,lineHeight:1.5,margin:'0 0 16px'}}><EquipmentText text={line}/></p>)}
    </div>
  </div>;
}
