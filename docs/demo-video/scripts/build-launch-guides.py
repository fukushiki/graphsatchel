"""Reproducible guides: AWS Polly Matthew + timestamped, real UI captures.
Run with `uv run --with pillow python scripts/build-launch-guides.py --prepare`.
Then run without --prepare after capture.mjs completes. No voice cloning/ducking.
"""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
import array, hashlib, html, json, math, os, re, subprocess, sys, wave
from PIL import Image, ImageDraw, ImageFont
B=Path(__file__).resolve().parents[1]
OUT=B/'out/launch-202612'; CACHE=B/'public/launch-audio'; CACHE.mkdir(exist_ok=True)
LANG=os.environ.get('GUIDE_LANG','en');JA=LANG=='ja';VOICE='Takumi' if JA else 'Matthew';TAG='ja-v1' if JA else 'en-v1'
TIMING=OUT/('guides-timing-ja.json' if JA else 'guides-timing.json')
CAPTURE_ROOT=OUT/os.environ.get('GUIDE_CAPTURE_DIR','captures-v2' if (OUT/'captures-v2/recording.json').exists() else 'captures')
LOCAL=json.loads((B/'briefs/launch-guide-overlays.json').read_text())
BRIEF=json.loads((B/'briefs/launch-guides-en.json').read_text())
TRANSLATIONS=json.loads((B/'briefs/launch-subtitles-ja.json').read_text())
if JA:
 for film in BRIEF['films']:
  film['title']='実際に触ってみよう · '+('Alex編' if film['id']=='alex' else '管理者Morgan編')
  film['role']='Alex · 現場の作業者' if film['id']=='alex' else 'Morgan · 設備管理者'
  for ci,chapter in enumerate(film['chapters']):
   chapter['title']=LOCAL['chaptersJa'][film['id']][ci]
   for item in chapter['items']:
    item['lines']=TRANSLATIONS[item['clip']];item['text']=''.join(item['lines']);item['detail']='画面の操作: '+item['action'];item['action']=LOCAL['results'][item['clip']]['actionJa']
ALIASES={'Prepare for offline use':'オフラインで使う準備','Local graph verified':'ローカルグラフの確認完了','Verify asset tag':'資産タグの確認','Verify serial number':'シリアル番号の確認','Verify rack position':'ラックの搭載位置の確認','Use in observation form':'確認結果のフォームへ反映','Save observation':'確認結果を保存','Unable to verify':'確認できない','Device save confirmed':'端末への保存完了','Inspect extracted Turtle':'切り出したタートルを見る','Show only carried context':'持ち出した範囲だけを表示','What connects to it?':'何につながっているか','Check Alex’s scope':'アレックスの持ち出し範囲を確認','Check saved copies':'保存済みコピーを確認','Refresh issued copies':'発行済みコピーを更新','Inspection results':'点検結果','Start Alex’s demo':'アレックスのデモを始める','Enter as Morgan':'モーガンで入る','Prepare work':'作業を準備','Simulate offline':'オフラインを試す','Restart demo':'デモを最初からやり直す','My work orders':'自分の作業指示','Sync center':'同期センター','Sync results':'結果を同期','Ask & evidence':'質問と証跡','Local graph':'ローカルグラフ','Trace uplink A':'アップリンクエーをたどる','Matches':'一致','Mismatch':'不一致','Relate':'リレイト','Alex Rivera':'アレックス・リベラ','Morgan Chen':'モーガン・チェン','GraphSatchel':'グラフサッチェル','Alex':'アレックス','Morgan':'モーガン','S-12':'エスじゅうに','P-3':'ピーさん','R12':'アールじゅうに','C-10':'シーテン','C-8':'シーエイト','NIC 1':'エヌアイシーいち','NIC 2':'エヌアイシーに','Port 7':'ポートなな','Port 8':'ポートはち','WO-1042':'作業指示いちぜろよんに','TTL':'ティーティーエル','RDF':'アールディーエフ','AX-012':'エーエックスぜろいちに'}
def jp_ssml(text):
 pattern=re.compile('|'.join(re.escape(x) for x in sorted(ALIASES,key=len,reverse=True)));at=0;parts=[]
 for match in pattern.finditer(text):
  parts.extend([html.escape(text[at:match.start()]),'<sub alias="'+html.escape(ALIASES[match[0]],quote=True)+'">'+html.escape(match[0])+'</sub>']);at=match.end()
 parts.append(html.escape(text[at:]));return ''.join(parts)
FF=Path('/tmp/graphsatchel-full-ffmpeg.txt').read_text().strip()
FONTS=Path('/System/Library/Fonts/Supplemental')
def run(args): subprocess.run(args,check=True,stdout=subprocess.DEVNULL)
def speak(item):
    text=item['text']
    body=''.join(f'<mark name="cue{i}"/>'+jp_ssml(line)+'<break time="100ms"/>' for i,line in enumerate(item['lines'])) if JA else html.escape(text).replace('Relate','<sub alias="relate">Relate</sub>')
    ssml='<speak><prosody rate="100%">'+body+'</prosody></speak>' 
    key=hashlib.sha256(json.dumps({'voice':VOICE,'engine':'neural','ssml':ssml,'sampleRate':24000},sort_keys=True).encode()).hexdigest()
    base=CACHE/key;ss=base.with_suffix('.ssml');ss.write_text(ssml);mp3=base.with_suffix('.mp3');wav=base.with_suffix('.wav');marks=base.with_suffix('.json')
    cli=['aws','polly','synthesize-speech','--region','us-east-1','--engine','neural','--voice-id',VOICE,'--sample-rate','24000','--text-type','ssml','--text','file://'+str(ss),'--cli-connect-timeout','15','--cli-read-timeout','45']
    if not wav.exists():
        run(cli+['--output-format','mp3',str(mp3)])
        run([FF,'-hide_banner','-loglevel','error','-i',str(mp3),'-ar','24000','-ac','1','-c:a','pcm_s16le','-y',str(wav)])
        with wave.open(str(wav),'rb') as w: params=w.getparams(); samples=array.array('h',w.readframes(w.getnframes()))
        gain=min(3,25500/max(1,max(map(abs,samples))))
        with wave.open(str(wav),'wb') as w:w.setparams(params);w.writeframes(array.array('h',(round(x*gain) for x in samples)).tobytes())
    if not marks.exists():run(cli+[str(marks),'--output-format','json','--speech-mark-types',('ssml' if JA else 'sentence')])
    with wave.open(str(wav),'rb') as w: seconds=w.getnframes()/w.getframerate()
    sentences=[json.loads(x) for x in marks.read_text().splitlines() if x.strip()]
    if JA:
        assert len(sentences)==len(item['lines'])
        for i,mark in enumerate(sentences):mark['value']=item['lines'][i]
    for sentence in sentences: sentence['value']=html.unescape(re.sub(r'<[^>]+>', '', sentence['value']))
    return {**item,'wav':str(wav),'speechSeconds':seconds,'frames':math.ceil((seconds+.65)*30),'marks':sentences}
def prepare():
    films=[]
    for film in BRIEF['films']:
        items=[]
        for ci,chapter in enumerate(film['chapters']):
            for ii,item in enumerate(chapter['items']): items.append({**item,'chapter':chapter['title'],'chapterId':chapter['id'],'chapterNumber':ci+1,'itemNumber':ii+1,'chapterCount':len(film['chapters'])})
        prepared=[None]*len(items)
        with ThreadPoolExecutor(max_workers=3) as pool:
            futures={pool.submit(speak,item):i for i,item in enumerate(items)}
            for f in as_completed(futures):
                i=futures[f];prepared[i]=f.result(); print('Voice',film['id'],prepared[i]['clip'],round(prepared[i]['speechSeconds'],1),flush=True)
        at=0
        for item in prepared:item['start']=at;at+=item['frames']
        films.append({**film,'items':prepared,'frames':at,'fps':30})
    TIMING.write_text(json.dumps(films,indent=2,ensure_ascii=False))
    return films
JP_FONT=next(Path('/System/Library/Fonts').glob('*W6.ttc'))
JP_REGULAR=next(Path('/System/Library/Fonts').glob('*W3.ttc'))
def font(size,bold=False):return ImageFont.truetype(str((JP_FONT if bold else JP_REGULAR) if JA else FONTS/('Arial Bold.ttf' if bold else 'Arial.ttf')),size)
def wrap(d,text,f,width):
    lines=[];line='';cjk=any('\u3000'<=x<='\u9fff' for x in text)
    tokens=re.findall(r"[A-Za-z0-9][A-Za-z0-9’'-]*|\s+|.",text) if cjk else text.split()
    for word in tokens:
        trial=(line+word) if cjk else (line+('' if not line else ' ')+word)
        if d.textlength(trial,font=f)>width and line:lines.append(line);line=word
        else:line=trial
    if line:lines.append(line)
    return lines
def block(d,xy,text,size,width,color,bold=False,spacing=1.3):
    x,y=xy;f=font(size,bold)
    for line in wrap(d,text,f,width):d.text((x,y),line,font=f,fill=color);y+=round(size*spacing)
    return y
def plate(film,item,caption,dest):
    im=Image.new('RGB',(1920,1080),'#0d182b');d=ImageDraw.Draw(im)
    d.rectangle((0,0,1920,6),fill='#66e5c4')
    d.text((38,30),('GraphSatchel  /  実際に触ってみよう' if JA else 'GraphSatchel  /  TRY IT YOURSELF'),font=font(21,True),fill='#a2bed5')
    d.text((1395,30),film['role'],font=font(16,True),fill='#69e5c5')
    d.rounded_rectangle((34,101,1362,934),radius=9,fill='white',outline='#415a75',width=2)
    d.text((1400,120),f'{item["chapterNumber"]:02} / {item["chapterCount"]:02}',font=font(60,True),fill='#69e5c5')
    y=block(d,(1400,210),item['chapter'],29,465,'#a8bbd2',True)
    y=block(d,(1400,y+24),item['action'],40,465,'#ffffff',True)
    d.rectangle((1400,y+21,1462,y+25),fill='#71a8ff')
    y=block(d,(1400,y+50),item['detail'],25,445,'#c1d4e9')
    result=LOCAL['results'][item['clip']];ty=max(560,min(620,y+50))
    d.text((1400,ty-34),'ここを確認' if JA else 'CHECK THE RESULT',font=font(17,True),fill='#6ce5c5')
    d.rounded_rectangle((1398,ty,1864,919),radius=12,fill='#142c42',outline='#4a8e8a',width=2)
    ry=block(d,(1420,ty+22),result['valueJa' if JA else 'valueEn'],31,422,'#89f0cf',True,1.35)
    for point in result['pointsJa' if JA else 'pointsEn']:
        ry+=18;d.ellipse((1422,ry+9,1428,ry+15),fill='#75adce');ry=block(d,(1441,ry),point,22,398,'#d2e3f4',False,1.45)
    assert ry<905,(item['clip'],ry)
    d.text((1400,937),('実アプリの操作映像 · 架空のデモデータ' if JA else 'REAL APP · FICTIONAL DEMO DATA'),font=font(13,True),fill='#8098b2')
    d.rectangle((0,954,1920,1080),fill='#071020')
    f=font(28,True);lines=wrap(d,caption,f,1770);assert len(lines)<=3,(item['clip'],lines)
    yy=970+(3-len(lines))*13
    for line in lines:d.text(((1920-d.textlength(line,font=f))/2,yy),line,font=f,fill='#f4f8ff');yy+=35
    im.save(dest)
def stamp(sec,sep='.'):
    ms=round(sec*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02}{sep}{ms%1000:03}'
def source_clip(record):
    folder=CAPTURE_ROOT/record['id'];dest=folder/'motion.mp4'
    if dest.exists():return dest
    lines=['ffconcat version 1.0'];frames=record['frames']
    for i,x in enumerate(frames):
        length=(frames[i+1]['time'] if i+1<len(frames) else record['duration'])-x['time'];lines.extend([f"file '{folder/x['file']}'",f'duration {max(.01,length):.6f}'])
    lines.append(f"file '{folder/frames[-1]['file']}'");playlist=folder/'motion.ffconcat';playlist.write_text('\n'.join(lines)+'\n')
    run([FF,'-hide_banner','-loglevel','error','-f','concat','-safe','0','-i',str(playlist),'-vf','fps=30','-an','-c:v','libx264','-threads','2','-preset','fast','-crf','18','-pix_fmt','yuv420p','-y',str(dest)])
    return dest
def encode(film,index,item):
    folder=OUT/('guide-parts-ja-v2' if JA else 'guide-parts-en-v2')/film['id']/f'{index:02}-{item["clip"]}';folder.mkdir(parents=True,exist_ok=True)
    duration=item['frames']/30;record=CAPTURES[item['clip']];clip=source_clip(record)
    cues=[(0,'')]+[(.3+x['time']/1000,x['value']) for x in item['marks']]
    cues.append((min(duration-.05,.3+item['speechSeconds']),''));lines=['ffconcat version 1.0']
    for i,(start,txt) in enumerate(cues):
        stop=cues[i+1][0] if i+1<len(cues) else duration
        png=folder/f'plate-{i}.png';plate(film,item,txt,png);lines.extend([f"file '{png}'",f'duration {max(.001,stop-start):.9f}'])
    lines.append(f"file '{folder/f'plate-{len(cues)-1}.png'}'");playlist=folder/'plates.ffconcat';playlist.write_text('\n'.join(lines)+'\n')
    speed=min(1.25,max(.35,(duration-1.0)/record['duration']))
    filters=[f'[0:v]fps=30,tpad=stop_mode=clone:stop_duration=1,trim=duration={duration},setpts=PTS-STARTPTS[base]',f'[1:v]setpts=PTS*{speed:.8f},fps=30,tpad=start_mode=clone:start_duration=0.45:stop_mode=clone:stop_duration={duration},trim=duration={duration},scale=1320:825,setsar=1[app]','[base][app]overlay=38:105:shortest=1[v0]']
    args=[FF,'-hide_banner','-loglevel','error','-filter_complex_threads','2','-f','concat','-safe','0','-i',str(playlist),'-i',str(clip)];prev='v0';input_index=2
    events=record['clicks'];px,py=1040.,830.
    for j,event in enumerate(events):
        start=.45+event.get('motionStart',max(0,event['time']-.6))*speed;press=.45+event['time']*speed;end=min(duration,press+.7)
        x=38+event['x']/1440*1320;y=105+event['y']/900*825
        if event.get('kind')=='drag':
            px,py=x,y;x=38+event['toX']/1440*1320;y=105+event['toY']/900*825;move_end=press
        else:move_end=max(start+.12,press-.32)
        if event.get('box') and event.get('kind')!='drag':
            box=event['box'];left=38+box['x']/1440*1320-5;top=105+box['y']/900*825-5;w=round(box['width']/1440*1320+10);h=round(box['height']/900*825+10)
            outline=Image.new('RGBA',(w,h));d=ImageDraw.Draw(outline);d.rounded_rectangle((2,2,w-3,h-3),radius=min(9,h//4),outline='#76eac8',width=3);path=folder/f'button-{j}.png';outline.save(path)
            args+=['-loop','1','-i',str(path)];st=max(start,press-.38);hold=press-st
            filters.append(f'[{input_index}:v]format=rgba,fade=t=in:st=0:d=0.14:alpha=1,fade=t=out:st={hold+.04}:d=0.18:alpha=1,setpts=PTS+{st}/TB[box{j}]');input_index+=1
            label=f'outlined{j}';filters.append(f'[{prev}][box{j}]overlay={left}:{top}:enable=\'between(t,{st},{press+.24})\'[{label}]');prev=label
        cursor=Image.new('RGBA',(40,52));d=ImageDraw.Draw(cursor);shape=[(3,2),(3,36),(12,28),(20,46),(28,42),(20,25),(34,25)];d.polygon([(x+1,y+2) for x,y in shape],fill=(0,0,0,65));d.polygon(shape,fill='#142132',outline='white',width=2);path=folder/f'cursor-{j}.png';cursor.save(path);args+=['-loop','1','-i',str(path)]
        progress=f'min(1,max(0,(t-{start})/{max(.1,move_end-start)}))';xx=f'{px}+({x-px})*{progress}-3';yy=f'{py}+({y-py})*{progress}-2';label=f'pointer{j}'
        filters.append(f'[{prev}][{input_index}:v]overlay=x=\'{xx}\':y=\'{yy}\':enable=\'between(t,{start},{end})\'[{label}]');input_index+=1;prev=label
        ring=Image.new('RGBA',(60,60));d=ImageDraw.Draw(ring);d.ellipse((8,8,52,52),outline='#8cebd5',width=3);d.ellipse((25,25,35,35),fill=(140,235,213,180));path=folder/f'click-{j}.png';ring.save(path);args+=['-loop','1','-i',str(path)]
        filters.append(f'[{input_index}:v]format=rgba,fade=t=in:st=0:d=0.04:alpha=1,fade=t=out:st=0.12:d=0.22:alpha=1,setpts=PTS+{press}/TB[ring{j}]');input_index+=1;label=f'clicked{j}'
        filters.append(f'[{prev}][ring{j}]overlay={x-30}:{y-30}:enable=\'between(t,{press},{press+.36})\'[{label}]');prev=label;px,py=x,y
    filters.append(f'[{prev}]drawbox=x=38:y=77:w={round(1320*(index+1)/len(film["items"]))}:h=3:color=0x67e5c5:t=fill[v]')
    dest=folder/'part.mp4';args+=['-filter_complex',';'.join(filters),'-map','[v]','-an','-frames:v',str(item['frames']),'-t',str(duration),'-r','30','-c:v','libx264','-threads','2','-preset','fast','-crf','19','-pix_fmt','yuv420p','-y',str(dest)];run(args)
    return index,dest

def render(films):
    for film in films:
        parts=[None]*len(film['items'])
        with ThreadPoolExecutor(max_workers=2) as pool:
            only=set(os.environ.get('GUIDE_ONLY','').split(',')) if os.environ.get('GUIDE_ONLY') else None
            jobs=[]
            for i,x in enumerate(film['items']):
                existing=OUT/('guide-parts-ja-v2' if JA else 'guide-parts-en-v2')/film['id']/f'{i:02}-{x["clip"]}'/'part.mp4'
                if only and x['clip'] not in only and existing.exists():parts[i]=existing
                else:jobs.append(pool.submit(encode,film,i,x))
            for future in as_completed(jobs):
                i,path=future.result();parts[i]=path;print('Rendered',film['id'],i,flush=True)
        playlist=OUT/f'{film["id"]}-{LANG}-film.ffconcat';playlist.write_text('ffconcat version 1.0\n'+'\n'.join(f"file '{p}'" for p in parts)+'\n')
        voice=OUT/f'graphsatchel-{film["id"]}-guide-{TAG}-silent.mp4'
        run([FF,'-hide_banner','-loglevel','error','-f','concat','-safe','0','-i',str(playlist),'-map','0:v:0','-an','-c:v','copy','-movflags','+faststart','-y',str(voice)])
        # A single PCM narration timeline avoids per-chapter AAC encoder padding.
        sr=24000; samples=array.array('h',[0])*round(film['frames']/30*sr)
        for item in film['items']:
            with wave.open(item['wav'],'rb') as w: voice_samples=array.array('h',w.readframes(w.getnframes()))
            at=round((item['start']/30+.3)*sr);samples[at:at+len(voice_samples)]=voice_samples
        narration=OUT/f'{film["id"]}{"-ja" if JA else ""}-narration.wav'
        with wave.open(str(narration),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes(samples.tobytes())
        # Each role has its own original bright score, at constant gain.
        bright=B/f'public/launch-bgm/{film["id"]}{"-ja" if JA else ""}-bright-fixed.wav'
        bed=bright if bright.exists() else B/'public/bgm-en-v2/graphsatchel-en-fixed.wav'
        bedgain=1 if bright.exists() else .7
        dest=OUT/f'graphsatchel-{film["id"]}-guide-{TAG}.mp4';temporary=OUT/f'{film["id"]}-{LANG}-new-render.mp4';seconds=film['frames']/30
        run([FF,'-hide_banner','-loglevel','error','-i',str(voice),'-i',str(narration),'-stream_loop','-1','-i',str(bed),'-filter_complex',f'[2:a]volume={bedgain}[bed];[1:a]aformat=channel_layouts=stereo[voice];[voice][bed]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[a]','-map','0:v:0','-map','[a]','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-t',str(seconds),'-movflags','+faststart','-y',str(temporary)]);temporary.replace(dest.resolve())
        subtitles=[];chapters=[]
        for item in film['items']:
            if not chapters or chapters[-1]['id']!=item['chapterId']:chapters.append({'id':item['chapterId'],'title':item['chapter'],'seconds':item['start']/30})
            for j,cue in enumerate(item['marks']):
                start=item['start']/30+.3+cue['time']/1000;end=item['start']/30+.3+(item['marks'][j+1]['time']/1000 if j+1<len(item['marks']) else item['speechSeconds']);subtitles.append((start,end,cue['value']))
        stem=dest.with_suffix('');stem.with_suffix('.vtt').write_text('WEBVTT\n\n'+'\n\n'.join(f'{stamp(a)} --> {stamp(b)}\n{t}' for a,b,t in subtitles)+'\n')
        stem.with_suffix('.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(a,",")} --> {stamp(b,",")}\n{t}' for i,(a,b,t) in enumerate(subtitles))+'\n')
        (OUT/f'{film["id"]}{"-ja" if JA else ""}-chapters.json').write_text(json.dumps(chapters,indent=2))
        (OUT/f'{film["id"]}{"-ja" if JA else ""}-script.txt').write_text('\n\n'.join(x['chapter']+'\n'+x['text'] for x in film['items']))
        print('FINAL',dest,round(seconds,2),'seconds',flush=True)
if __name__=='__main__':
    films=prepare() if '--prepare' in sys.argv or not TIMING.exists() else json.loads(TIMING.read_text())
    if '--prepare' not in sys.argv:
        CAPTURES={x['id']:x for x in json.loads((CAPTURE_ROOT/'recording.json').read_text())};render(films)
