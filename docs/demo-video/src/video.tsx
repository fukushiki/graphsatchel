import React from 'react';
import {AbsoluteFill, Audio, Composition, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import raw from './generated.json';
import {PersonIcon, people, type Person} from './PersonIcon';
import {CarryGraph} from './CarryGraph';
import {Workflow, Handoff, FieldPolicy, type Stage} from './StoryVisual';
import {TabletShot} from './TabletShot';
import {EquipmentText} from './EquipmentText';
import {FacilityOpening} from './FacilityOpening';

type Scene = (typeof raw.scenes)[number] & {video?: string; trimBefore?: number; stages?: Stage[]; note?: string; device?:string; introImage?:string; calloutHeading?:string; calloutLines?:string[]};

function NarrationCaption({text}: {text:string}) {
  return <span>{text.split(/(Relate)/g).map((part,index)=>part==='Relate'
    ? <strong key={index} style={{color:'#08785c',fontWeight:800,borderBottom:'3px solid #8bd5bd',padding:'0 3px'}}>Relate</strong>
    : part)}</span>;
}

function EndCard({scene}: {scene:Scene}) {
  const frame=useCurrentFrame();
  const opacity=interpolate(frame,[0,18],[0,1],{extrapolateRight:'clamp'});
  const cue=scene.cues.find(c=>frame>=c.start && frame<c.start+c.frames);
  return <AbsoluteFill style={{background:'#f7f9fc',color:'#18334e',fontFamily:'"Hiragino Kaku Gothic ProN", sans-serif'}}>
    <div style={{position:'absolute',top:128,left:0,right:0,display:'flex',flexDirection:'column',alignItems:'center',opacity,transform:`translateY(${(1-opacity)*12}px)`}}>
      <Img src={staticFile('assets/graphsatchel-logo.png')} style={{width:252,height:252,borderRadius:48}}/>
      <h1 style={{margin:'30px 0 0',fontSize:59,fontWeight:750,letterSpacing:-1}}>GraphSatchel</h1>
    </div>
    <div style={{position:'absolute',left:42,right:42,top:595,height:61,display:'flex',alignItems:'center',justifyContent:'center',fontSize:28,lineHeight:1.4,fontWeight:600,textAlign:'center'}}><NarrationCaption text={cue?.text ?? ''}/></div>
    {scene.cues.map(c=><Sequence key={c.file} from={c.start} durationInFrames={c.frames} layout="none"><Audio src={staticFile(c.file)}/></Sequence>)}
  </AbsoluteFill>;
}

function Panel({scene}: {scene: Scene}) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  const cue = scene.cues.find(c => frame >= c.start && frame < c.start + c.frames);
  const person = scene.actor as Person;
  const actor = people[person];
  if (scene.visual==='endcard') return <EndCard scene={scene}/>;
  return <AbsoluteFill style={{background: '#f7f9fc', color: '#18334e', fontFamily: '"Hiragino Kaku Gothic ProN", sans-serif'}}>
    <div style={{position: 'absolute', left: 42, right: 42, top: 22, display: 'flex', justifyContent: 'space-between', fontSize: 16, color: '#526c85'}}>
      <span>GraphSatchel / Relate hackathon</span>
    </div>
    <h1 style={{position: 'absolute', left: 42, right: 355, top: 48, margin: 0, fontSize: 31, lineHeight: 1.3}}><EquipmentText text={scene.title}/></h1>
    <div style={{position: 'absolute', right: 42, top: 20, display: 'flex', alignItems: 'center', gap: 12, width: 292}}>
      <PersonIcon person={person}/>
      <div><div style={{fontSize: 21, fontWeight: 700, color: actor.color}}>{actor.name}</div><div style={{fontSize: 15, marginTop: 4, color: '#526c85'}}>{actor.role}</div></div>
    </div>
    <div style={{position: 'absolute', left: 42, right: 42, top: 108, height: 466, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity, background: '#ffffff', border: '1px solid #d2deea', overflow: 'hidden'}}>
      {scene.visual === 'facility' ? <FacilityOpening image={scene.image} focusStart={scene.cues[1]?.start ?? 170}/>
        : scene.visual === 'carry' ? <CarryGraph/>
        : scene.visual === 'handoff' ? <Handoff/>
        : scene.visual === 'policy' ? <FieldPolicy/>
        : scene.visual === 'workflow' ? <Workflow stages={scene.stages ?? []} note={scene.note ?? ''}/>
        : scene.device === 'tablet' ? <TabletShot image={scene.image} introImage={scene.introImage} heading={scene.calloutHeading ?? ''} lines={scene.calloutLines ?? []}/>
        : scene.video
        ? <OffthreadVideo src={staticFile(scene.video)} trimBefore={scene.trimBefore ?? 0} muted style={{width: '100%', height: '100%', objectFit: 'contain'}}/>
        : <div style={{width:'100%',height:'100%',display:'flex',flexDirection:'column'}}>
          <Img src={staticFile(scene.image)} style={{width:'100%',height:scene.note ? 'calc(100% - 56px)' : '100%',objectFit:'contain'}}/>
          {scene.note && <div style={{height:56,display:'flex',alignItems:'center',justifyContent:'center',padding:'0 20px',boxSizing:'border-box',fontSize:20,textAlign:'center',background:'#e7efff',color:'#18334e'}}><span><EquipmentText text={scene.note}/></span></div>}
        </div>}
    </div>
    <div style={{position: 'absolute', left: 42, right: 42, top: 595, height: 61, display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: 28, lineHeight: 1.4, fontWeight: 600, textAlign: 'center'}}><NarrationCaption text={cue?.text ?? ''}/></div>
    <div style={{position: 'absolute', left: 42, right: 42, bottom: 21, display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#60758c'}}>
      <span>GraphSatchel</span><span>{scene.label}</span>
    </div>
    {scene.cues.map(c => <Sequence key={c.file} from={c.start} durationInFrames={c.frames} layout="none"><Audio src={staticFile(c.file)}/></Sequence>)}
  </AbsoluteFill>;
}

function Video() {
  return <AbsoluteFill>{raw.scenes.map(scene => <Sequence key={scene.id} name={scene.title} from={scene.start} durationInFrames={scene.frames}><Panel scene={scene}/></Sequence>)}</AbsoluteFill>;
}

export function Root() {
  return <>
    <Composition id="Explainer" component={Video} durationInFrames={raw.totalFrames} fps={raw.fps} width={1280} height={720}/>
    <Composition id="People" component={Cast} durationInFrames={1} fps={30} width={1280} height={720}/>
  </>;
}

function Cast() {
  return <AbsoluteFill style={{background:'#f7f9fc',color:'#18334e',fontFamily:'"Hiragino Kaku Gothic ProN", sans-serif',padding:54}}>
    <h1 style={{fontSize:40,margin:'15px 0 72px'}}>GraphSatchel / Fictional demo roles</h1>
    <div style={{display:'flex',justifyContent:'space-around'}}>
      {(Object.keys(people) as Person[]).map(person=><div key={person} style={{width:340,textAlign:'center'}}>
        <PersonIcon person={person} size={190}/>
        <h2 style={{fontSize:29,color:people[person].color,margin:'30px 0 12px'}}>{people[person].name}</h2>
        <p style={{fontSize:22,margin:0}}>{people[person].role}</p>
        <p style={{fontSize:20,color:'#526c85',marginTop:22}}>{person==='morgan'?'Plan work and review evidence':person==='alex'?'Inspect S-12 / WO-1042':'Inspect P-3 / WO-1043'}</p>
      </div>)}
    </div>
    <p style={{position:'absolute',bottom:35,left:54,color:'#60758c',fontSize:18}}>Original symbolic icons. Alex and Sam have separate assignments.</p>
  </AbsoluteFill>;
}
