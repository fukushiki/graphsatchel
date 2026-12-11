"""Build the paired English/Japanese About pages from the final media timeline."""
from pathlib import Path
from html import escape as E
import json, shutil, re
B=Path(__file__).resolve().parents[1];O=B/'out/launch-202612';P=B.parents[1]/'frontend/public'
# B=repo/docs/demo-video; parents[1] is the repository root.
assert P.exists(),P
manifest=json.loads((B/'briefs/site-media.json').read_text())
films=manifest['en'];films_ja=manifest['ja']
media=P/'media';media.mkdir(exist_ok=True)
names=['graphsatchel-demo-en-calm-v3','graphsatchel-alex-guide-en-v1','graphsatchel-manager-guide-en-v1','graphsatchel-demo-ja-calm-v1','graphsatchel-alex-guide-ja-v1','graphsatchel-manager-guide-ja-v1']
for n in names:
 for suffix in ['.mp4','.vtt','.ja.vtt','.en.vtt','.srt']:
  src=O/(n+suffix)
  if src.exists():shutil.copy2(src,media/src.name)
for n in ['concept','alex','manager','concept-ja','alex-ja','manager-ja']:
 src=O/(n+'-poster.jpg')
 if src.exists():shutil.copy2(src,media/src.name)
chapter_ja={
 'alex':['Alexで始める','通信できるうちに準備','通信を切って開き直す','資産タグを確認','シリアル番号を確認','ラックの搭載位置を確認','アップリンクAをたどる','アップリンクBをたどる','持ち出したグラフを参照','結果を同期して持ち帰る','最初からやり直す'],
 'manager':['管理者の3ステップ','Alexの持ち出し範囲を確認','切り出したTTLを見る','作業者への受け渡し','端末への保存完了を確認','実際に持ち出した範囲を見る','戻ってきた結果を読む']}
def clock(s):return f'{int(s)//60}:{int(s)%60:02}'
def media_stem(stem,lang):return stem.replace('-en-','-ja-').replace('-v3','-v1') if lang=='ja' else stem
def video(id,stem,lang,poster):
 stem=media_stem(stem,lang);japanese=lang=='ja';poster=poster+'-ja' if japanese else poster
 en=stem+('.en.vtt' if japanese else '.vtt');jp=stem+('.vtt' if japanese else '.ja.vtt')
 return f'''<video id="{id}" controls playsinline preload="metadata" poster="/media/{poster}-poster.jpg" src="/media/{stem}.mp4" aria-label="{E(id)}">
 <track kind="captions" src="/media/{en}" srclang="en" label="English">
 <track kind="captions" src="/media/{jp}" srclang="ja" label="日本語">
 </video>'''
def chapter_list(id,lang):
 chapters=manifest[lang][id]['chapters'];rows=[]
 for i,ch in enumerate(chapters):
  title=chapter_ja[id][i] if lang=='ja' else ch['title']
  rows.append(f'<li><button type="button" data-video="{id}-video" data-time="{ch["seconds"]:.6f}"><time>{clock(ch["seconds"])}</time><span>{E(title)}</span></button></li>')
 return '<ol class="chapters">'+''.join(rows)+'</ol>'
# Keep the original explanation-led page; videos are a small supplement.
CSS='''
.copyright{font-size:12px;padding-bottom:16px}.copyright a{color:var(--blue)}
html[lang=ja] .hero h1{font-size:clamp(38px,4.2vw,58px);line-height:1.28;letter-spacing:-2px}
.language{display:flex;align-items:center;gap:9px;font-size:12px;white-space:nowrap}.language [aria-current]{color:var(--blue);font-weight:750}.header .wrap{gap:20px}.nav{gap:20px}.language a{text-decoration:none}
.video-supplement{border-top:1px solid var(--line);background:#eef3f8;padding:40px 0}.video-supplement .section-heading{margin-bottom:20px}.video-supplement h2{font-size:28px;letter-spacing:-.7px}.video-supplement .section-heading p{font-size:14px}.video-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;align-items:start}.video-item{min-width:0;background:white;border:1px solid var(--line);border-radius:12px;overflow:hidden;scroll-margin-top:100px}.video-item video{display:block;width:100%;aspect-ratio:16/9;background:#102338}.video-item .video-copy{padding:15px 17px}.video-item h3{font-size:17px;line-height:1.5;margin:0 0 7px}.video-item p{font-size:12px;color:var(--muted);margin:0 0 12px}.video-meta{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;color:var(--muted)}.video-meta a{color:var(--blue)}.video-item details{margin:13px 0 0;padding:10px 0 0;border:0;border-radius:0;border-top:1px solid var(--line);background:transparent}.video-item summary{font-size:12px;padding:0;cursor:pointer}.chapters{list-style:none;padding:0;margin:10px 0 0;max-height:220px;overflow:auto}.chapters li{margin:0}.chapters button{border:0;width:100%;display:flex;gap:8px;align-items:baseline;background:none;padding:8px 3px;color:var(--muted);text-align:left;cursor:pointer;font:inherit;font-size:12px;line-height:1.5}.chapters button:hover,.chapters button[aria-current=true]{color:var(--blue);background:#eef4ff}.chapters time{font:11px ui-monospace,monospace;flex:0 0 34px}video::cue{background:#102338e8;color:white}button:focus-visible{outline:3px solid #2d73ef;outline-offset:3px}
@media(max-width:980px){.nav{gap:13px}.header .wrap{gap:12px}.video-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:650px){.video-grid{grid-template-columns:1fr;max-width:420px;margin:auto}.video-supplement{padding:30px 0}.language{gap:7px;font-size:11px}.header .wrap{gap:8px}.nav{gap:9px}.header .brand{gap:6px;font-size:17px}.nav .button{padding:8px;font-size:11px}html[lang=ja] .hero h1{font-size:39px;letter-spacing:-1.8px}html[lang=ja] h2{letter-spacing:-1px}}
'''
JS='''
const videos=[...document.querySelectorAll('video')];
videos.forEach(video=>video.addEventListener('play',()=>videos.forEach(other=>{if(other!==video)other.pause()})));
document.querySelectorAll('[data-time]').forEach(button=>button.addEventListener('click',()=>{const video=document.getElementById(button.dataset.video);const play=()=>{video.currentTime=Number(button.dataset.time);video.play().catch(()=>video.focus())};if(video.readyState)play();else video.addEventListener('loadedmetadata',play,{once:true})}));
videos.forEach(video=>video.addEventListener('timeupdate',()=>{const buttons=[...document.querySelectorAll(`[data-video="${video.id}"]`)];let active=null;buttons.forEach(b=>{if(Number(b.dataset.time)<=video.currentTime+.1)active=b});buttons.forEach(b=>b.setAttribute('aria-current',String(b===active)))}));
'''
translations=json.loads((B/'briefs/about-ja.json').read_text())
template=(B/'templates/about.html').read_text()
def japanese_page(html):
 head,body=html.split('<body>',1)
 def translate(match):
  original=match.group();key=re.sub(r'\s+',' ',original).strip()
  return original.replace(original.strip(),E(translations[key])) if key in translations else original
 body=re.sub(r'(?<=>)[^<>]+(?=<)',translate,body)
 head=head.replace('lang="en"','lang="ja"').replace('GraphSatchel — Carry the context. Keep working.','GraphSatchel — 設備の知識を、現場へ。')
 head=head.replace('Ontology-driven, task-scoped context for offline field work. Explore how GraphSatchel uses Relate to bring the right graph into disconnected spaces.','設備オントロジーのうち、作業と権限に合う情報を現場へ。Relateでグラフを端末に保存し、通信できない場所でも関係をたどります。')
 return head+'<body>'+body
for lang in ['en','ja']:
 ja=lang=='ja';txt=lambda en,jp:jp if ja else en
 html=japanese_page(template) if ja else template
 html=html.replace(f'href="/story{".ja" if ja else ""}.html" lang="{lang}"',f'href="/story{".ja" if ja else ""}.html" lang="{lang}" aria-current="page"')
 if ja:html=html.replace('aria-label="Project navigation"','aria-label="ページ内ナビゲーション"').replace('aria-label="System architecture"','aria-label="システム構成"')
 cards=[]
 for role in ['concept','alex','manager']:
  if role=='concept':
   stem='graphsatchel-demo-en-calm-v3';title=txt('GraphSatchel in brief','GraphSatchelでできること');description=txt('Take the right equipment knowledge offline, then bring the findings back.','設備の知識を持ち出し、現場で確認して結果を返す。');seconds=manifest[lang]['concept']['frames']/30;chapters='';section='demo-movie'
  else:
   stem=f'graphsatchel-{role}-guide-en-v1';title=txt('Alex · Field walkthrough','Alex編 · 現場での操作') if role=='alex' else txt('Morgan · Manager walkthrough','管理者編 · Morganの操作');description=(txt('Prepare one job, inspect five items, query locally and sync.','作業を準備し、5項目を点検。ローカルで参照して同期。') if role=='alex' else txt('Check the portable scope, handoff and returned observations.','持ち出す範囲、受け渡し、戻った結果を確認。'));seconds=(films_ja if ja else films)[role]['frames']/30;section=role+'-guide';chapters=f'<details><summary>{txt("Jump to a step","手順を選んで再生")}</summary>{chapter_list(role,lang)}</details>'
  cards.append(f'<article class="video-item" id="{section}">{video(role+"-video",stem,lang,role)}<div class="video-copy"><h3>{title}</h3><p>{description}</p><div class="video-meta"><span>{clock(round(seconds))} · {txt("English audio","日本語音声")}</span><a href="/media/{media_stem(stem,lang)}.mp4">{txt("Open video ↗","動画を大きく開く ↗")}</a></div>{chapters}</div></article>')
 supplement=f'<section class="video-supplement" id="videos"><div class="wrap"><div class="section-heading"><div><span class="eyebrow">{txt("WATCH THE WORKFLOW","動画で作業を見る")}</span><h2>{txt("A closer look, in three short films.","操作の流れを、動画でも。")}</h2></div><p>{txt("A short overview and two walkthroughs. Play here or open a larger view.","短い紹介と、作業者・管理者それぞれの操作動画です。この場で再生でき、大きく開くこともできます。")}</p></div><div class="video-grid">'+''.join(cards)+'</div></div></section>'
 html=html.replace('<!-- VIDEO_SECTION -->',supplement).replace('</style>',CSS+'\n</style>').replace('</body>',f'<script>{JS}</script></body>')
 html=html.replace('</head>','<link rel="alternate" hreflang="en" href="/story.html"><link rel="alternate" hreflang="ja" href="/story.ja.html"></head>')
 (P/('story.ja.html' if ja else 'story.html')).write_text('\n'.join(line.rstrip() for line in html.splitlines())+'\n')
print('Restored explanation-led About pages with compact video cards')
