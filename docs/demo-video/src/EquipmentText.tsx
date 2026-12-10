import React from 'react';

type Kind = 'cable' | 'rack' | 'server' | 'panel' | 'port';

function EquipmentIcon({kind}: {kind: Kind}) {
  return <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" style={{verticalAlign:'-0.12em',marginRight:'0.2em',color:'#1558d6'}} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {kind==='cable' ? <><path d="M4 3v5h5V3M6.5 8v5a5 5 0 0010 0v-2M14 6v5h5V6M6.5 1v2M16.5 4v2"/></>
      : kind==='port' ? <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h10v5h-3v2h-4v-2H7z"/></>
      : kind==='rack' ? <><rect x="5" y="2" width="14" height="20" rx="1"/><path d="M8 6h8M8 10h8M8 14h8M8 18h8"/></>
      : kind==='server' ? <><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h1M6 15h1M11 9h7M11 15h7M2 12h20"/></>
      : <><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10v4M10 10v4M14 10v4M18 10v4"/></>}
  </svg>;
}

/** Decorates the existing scene labels; contains no equipment or connection table. */
export function EquipmentText({text}: {text:string}) {
  const token=/(S-\d+-NIC\d+|P-\d+-Port\d+|P-\d+ Port \d+|NIC \d+|Port \d+|C-\d+|S-\d+|P-\d+|R\d+)\b/g;
  const nodes:React.ReactNode[]=[];
  let cursor=0;
  for (const match of text.matchAll(token)) {
    const label=match[0], index=match.index!;
    nodes.push(text.slice(cursor,index));
    const kind:Kind=label.includes('NIC')||label.includes('Port')?'port':label.startsWith('C-')?'cable':label.startsWith('R')?'rack':label.startsWith('S-')?'server':'panel';
    nodes.push(<span key={index} style={{whiteSpace:'nowrap'}}><EquipmentIcon kind={kind}/>{label}</span>);
    cursor=index+label.length;
  }
  nodes.push(text.slice(cursor));
  return <>{nodes}</>;
}
