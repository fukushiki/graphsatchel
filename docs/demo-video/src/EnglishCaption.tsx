import React from 'react';
import layouts from '../briefs/demo-caption-layout.json';

// Keep highlighted words in normal inline flow. Splitting a sentence directly
// into flex children loses its spaces and gives each fragment its own wrapping.
export function EnglishCaption({text}: {text: string}) {
  const lines: string[] = (layouts as Record<string, string[]>)[text] ?? [text];
  return <span style={{display:'block',width:'100%',maxWidth:1120,textAlign:'center',lineHeight:1.5}}>
    {lines.map((line, index) => <React.Fragment key={index}>
      {index > 0 && <br/>}
      {line.split(/(\bRelate\b)/g).map((part, i) => part === 'Relate'
        ? <strong key={i} style={{color:'#16866b',whiteSpace:'nowrap',borderBottom:'3px solid #8bd5bd'}}>{part}</strong>
        : part)}
    </React.Fragment>)}
  </span>;
}
