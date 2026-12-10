import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {PersonIcon} from './PersonIcon';

function GraphMark({x, y}: {x: number; y: number}) {
  return <g transform={`translate(${x} ${y})`} fill="#1558d6" stroke="#1558d6" strokeWidth="3">
    <path d="M-26-16L24-22L28 20L-18 24Z M-26-16L28 20" fill="none"/>
    {[[-26,-16],[24,-22],[28,20],[-18,24]].map(([cx,cy],i)=><circle key={i} cx={cx} cy={cy} r="7"/>)}
  </g>;
}

/** Illustration of carrying context, not a recording or readiness indicator. */
export function CarryGraph() {
  const frame=useCurrentFrame();
  const transfer=interpolate(frame,[15,85],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const packed=interpolate(frame,[65,90],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const carry=interpolate(frame,[95,135],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <div style={{width:'100%',height:'100%',position:'relative',background:'#f4f8ff'}}>
    <svg width="100%" height="100%" viewBox="0 0 1196 466" aria-label="Morgan prepares a permitted graph; Alex carries it on his device into the field">
      <defs><marker id="carry-arrow" markerWidth="10" markerHeight="10" refX="7" refY="5" orient="auto"><path d="M1 1L7 5L1 9" fill="none" stroke="#7690aa" strokeWidth="1.5"/></marker></defs>
      <text x="170" y="64" textAnchor="middle" fill="#18334e" fontSize="28" fontWeight="700">Prepare online</text>
      <text x="592" y="64" textAnchor="middle" fill="#18334e" fontSize="28" fontWeight="700">Pack the task graph</text>
      <text x="1015" y="64" textAnchor="middle" fill="#18334e" fontSize="28" fontWeight="700">Carry into the field</text>
      <rect x="87" y="122" width="168" height="168" rx="18" fill="#e9edf4" stroke="#b9c9dc" strokeWidth="2"/>
      <GraphMark x={170} y={196}/>
      <path d="M275 209H421 M756 209H866" stroke="#7690aa" strokeWidth="3" fill="none" markerEnd="url(#carry-arrow)"/>
      <g transform={`translate(${450+carry*30} 113)`}>
        <path d="M85 41V22c0-31 75-31 75 0v19" stroke="#16866b" strokeWidth="9" fill="none"/>
        <rect x="23" y="39" width="222" height="141" rx="22" fill="#e2f3ed" stroke="#16866b" strokeWidth="4"/>
        <path d="M24 79H244" stroke="#16866b" strokeWidth="3"/>
        <g opacity={packed}><GraphMark x={134} y={122}/></g>
      </g>
      <g opacity={1-packed}><GraphMark x={300+transfer*284} y={232}/></g>
      <rect x="916" y="118" width="181" height="181" rx="21" fill="white" stroke="#1558d6" strokeWidth="4"/>
      <rect x="935" y="135" width="143" height="137" rx="8" fill="#e7efff"/>
      <g opacity={carry}><GraphMark x={1007} y={204}/></g>
      <circle cx="1007" cy="285" r="5" fill="#1558d6"/>
      <text x="170" y="330" textAnchor="middle" fill="#526c85" fontSize="22">Morgan / Operations</text>
      <text x="592" y="330" textAnchor="middle" fill="#155d4b" fontSize="22">Permitted context only</text>
      <text x="1015" y="330" textAnchor="middle" fill="#1558d6" fontSize="22">Alex / On-device graph</text>
      <text x="598" y="425" textAnchor="middle" fill="#155d4b" fontSize="22">The equipment relationships stay queryable on Alex’s device.</text>
    </svg>
    <div style={{position:'absolute',left:46,top:250}}><PersonIcon person="morgan" size={60}/></div>
    <div style={{position:'absolute',right:38,top:248}}><PersonIcon person="alex" size={60}/></div>
  </div>;
}
