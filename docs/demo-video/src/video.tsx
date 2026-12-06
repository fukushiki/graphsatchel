import React from 'react';
import {AbsoluteFill, Audio, Composition, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import raw from './generated.json';

type Scene = (typeof raw.scenes)[number] & {video?: string; trimBefore?: number};

function Panel({scene}: {scene: Scene}) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  const cue = scene.cues.find(c => frame >= c.start && frame < c.start + c.frames);
  return <AbsoluteFill style={{background: '#f7f9fc', color: '#18334e', fontFamily: '"Hiragino Kaku Gothic ProN", sans-serif'}}>
    <div style={{position: 'absolute', left: 42, right: 42, top: 22, display: 'flex', justifyContent: 'space-between', fontSize: 16, color: '#526c85'}}>
      <span>GraphSatchel / Relate hackathon</span><span>{scene.label}</span>
    </div>
    <h1 style={{position: 'absolute', left: 42, right: 42, top: 48, margin: 0, fontSize: 33, lineHeight: 1.3}}>{scene.title}</h1>
    <div style={{position: 'absolute', left: 42, right: 42, top: 108, height: 466, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity, background: '#ffffff', border: '1px solid #d2deea', overflow: 'hidden'}}>
      {scene.video
        ? <OffthreadVideo src={staticFile(scene.video)} trimBefore={scene.trimBefore ?? 0} muted style={{width: '100%', height: '100%', objectFit: 'contain'}}/>
        : <Img src={staticFile(scene.image)} style={{width: '100%', height: '100%', objectFit: 'contain'}}/>}
    </div>
    <div style={{position: 'absolute', left: 42, right: 42, top: 595, height: 61, display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: 28, lineHeight: 1.4, fontWeight: 600, textAlign: 'center'}}>{cue?.text ?? ''}</div>
    <div style={{position: 'absolute', left: 42, right: 42, bottom: 21, display: 'flex', justifyContent: 'space-between', fontSize: 14, color: '#60758c'}}>
      <span>構成ラフ / 既存画面キャプチャ / Fictional demo data</span><span>Relate WASM + OPFS</span>
    </div>
    {scene.cues.map(c => <Sequence key={c.file} from={c.start} durationInFrames={c.frames} layout="none"><Audio src={staticFile(c.file)}/></Sequence>)}
  </AbsoluteFill>;
}

function Video() {
  return <AbsoluteFill>{raw.scenes.map(scene => <Sequence key={scene.id} name={scene.title} from={scene.start} durationInFrames={scene.frames}><Panel scene={scene}/></Sequence>)}</AbsoluteFill>;
}

export function Root() {
  return <Composition id="Explainer" component={Video} durationInFrames={raw.totalFrames} fps={raw.fps} width={1280} height={720}/>;
}
