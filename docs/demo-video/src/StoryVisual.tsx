import React from 'react';
import {PersonIcon} from './PersonIcon';

export type Stage = {heading: string; detail: string};

export function Workflow({stages, note}: {stages: Stage[]; note: string}) {
  return <div style={{width:'100%',height:'100%',background:'#f4f8ff',display:'flex',flexDirection:'column',justifyContent:'center',padding:'35px 28px',boxSizing:'border-box'}}>
    <div style={{display:'flex',alignItems:'center',gap:14}}>
      {stages.map((stage,i)=><React.Fragment key={stage.heading}>
        {i>0&&<span style={{fontSize:32,color:'#7690aa'}}>→</span>}
        <div style={{flex:1,height:164,border:'2px solid '+(stage.heading.includes('Relate')?'#16866b':'#bed0e4'),borderRadius:14,background:stage.heading.includes('Relate')?'#e2f3ed':'white',display:'flex',flexDirection:'column',justifyContent:'center',textAlign:'center',padding:8,boxSizing:'border-box'}}>
          <strong style={{fontSize:23,lineHeight:1.3}}>{stage.heading}</strong>
          <span style={{fontSize:18,color:'#526c85',marginTop:18,lineHeight:1.4}}>{stage.detail}</span>
        </div>
      </React.Fragment>)}
    </div>
    <p style={{textAlign:'center',fontSize:19,color:'#526c85',lineHeight:1.5,margin:'40px 12px 0'}}>{note}</p>
  </div>;
}

export function Handoff() {
  return <div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'space-around',background:'#f4f8ff',textAlign:'center'}}>
    <div><PersonIcon person="morgan" size={160}/><h2 style={{fontSize:28,marginBottom:10}}>Morgan</h2><p style={{fontSize:21,color:'#526c85'}}>Facility manager</p><p style={{fontSize:20}}>Assigns and reviews work</p></div>
    <div style={{width:365}}><p style={{fontSize:26,fontWeight:700,color:'#1558d6'}}>WO-1042</p><p style={{fontSize:24}}>S-12 refresh readiness</p><div style={{fontSize:45,color:'#7690aa'}}>→</div><p style={{fontSize:21,color:'#526c85'}}>Verify rack position<br/>Trace uplinks A and B</p></div>
    <div><PersonIcon person="alex" size={160}/><h2 style={{fontSize:28,marginBottom:10}}>Alex</h2><p style={{fontSize:21,color:'#526c85'}}>Server technician</p><p style={{fontSize:20}}>Inspects and returns evidence</p></div>
  </div>;
}

export function FieldPolicy() {
  return <div style={{width:'100%',height:'100%',background:'#f4f8ff',display:'flex',alignItems:'center',justifyContent:'center',gap:95}}>
    <div style={{textAlign:'center'}}><PersonIcon person="alex" size={180}/><p style={{fontSize:24,fontWeight:700}}>Alex / Field technician</p></div>
    <div style={{maxWidth:650}}>
      <svg width="100" height="85" viewBox="0 0 100 85" aria-label="No wireless communication"><g fill="none" stroke="#526c85" strokeWidth="6" strokeLinecap="round"><path d="M10 28Q50-5 90 28M25 44Q50 22 75 44M40 59Q50 50 60 59"/><circle cx="50" cy="72" r="3" fill="#526c85"/></g><path d="M14 78L87 9" stroke="#b34848" strokeWidth="8" strokeLinecap="round"/></svg>
      <h2 style={{fontSize:31,margin:'18px 0'}}>No wireless communication</h2>
      <p style={{fontSize:24,lineHeight:1.5,color:'#526c85'}}>Harbor Data Center / Aster compute</p>
      <p style={{fontSize:25,fontWeight:700,color:'#1558d6'}}>Prepare online. Inspect offline.</p>
    </div>
  </div>;
}
