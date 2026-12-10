"""Group reviewable exports, prior releases and production material without deletion.
One-time migration; the manifest records every top-level move and export hash.
"""
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit, unquote, quote
import hashlib, html, json, os, re
B=Path(__file__).resolve().parents[1];O=B/'out';C=O/'current';P=O/'production';A=O/'archive/previous-2026-12-10';L=O/'launch-202612';NEW=P/'launch-202612';MANIFEST=P/'organization-2026-12-10.json'
if MANIFEST.exists():
 print('Already organized; manifest:',MANIFEST)
 raise SystemExit(0)
assert L.is_dir() and not L.is_symlink()
for d in [C/'subtitles',C/'posters',P,A]:d.mkdir(parents=True,exist_ok=True)
manifest={'moved':[],'exports':[],'htmlLinksRewritten':[],'deleted':[],'keptActiveProfile':str(O/'app-preview-profile')}
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
L.rename(NEW);L.symlink_to(Path('production/launch-202612'),target_is_directory=True)
manifest['moved'].append({'from':str(L),'to':str(NEW),'compatibilityLink':True})
reserved={'current','archive','production','launch-202612','app-preview-profile','AGENTS.md'}
old_entries=[p for p in O.iterdir() if p.name not in reserved]
for src in sorted(old_entries):
 dst=A/src.name;assert not dst.exists()
 row={'from':str(src),'to':str(dst),'directory':src.is_dir()}
 if src.is_file():row['sha256Before']=digest(src)
 src.rename(dst);manifest['moved'].append(row)
# Existing capture tools import their isolated Playwright installation here.
(O/'walkthrough').symlink_to(Path('archive/previous-2026-12-10/walkthrough'),target_is_directory=True)
export_names=[
 ('graphsatchel-demo-en-calm-v3','01-demo-calm','Concept movie · calm','デモMovie · 落ち着いた版','1:37'),
 ('graphsatchel-demo-en-energetic-v3','02-demo-energetic','Concept movie · energetic','デモMovie · 演出強め版','1:37'),
 ('graphsatchel-alex-guide-en-v1','03-alex-guide','Try it yourself · Alex','実際に触ってみよう · Alex編','3:45'),
 ('graphsatchel-manager-guide-en-v1','04-manager-guide','Try it yourself · Morgan','実際に触ってみよう · 管理者編','1:52'),
]
for old,name,en,ja,duration in export_names:
 for ext,suffix in [('.mp4','.mp4'),('.vtt','.en.vtt'),('.ja.vtt','.ja.vtt'),('.srt','.en.srt')]:
  src=NEW/(old+ext);dest=(C if ext=='.mp4' else C/'subtitles')/(name+suffix);assert src.is_file() and not dest.exists();sha=digest(src);src.rename(dest);src.symlink_to(os.path.relpath(dest,src.parent));assert digest(src)==sha
  manifest['exports'].append({'original':str(L/(old+ext)),'current':str(dest),'sha256':sha})
for name in ['concept','alex','manager']:
 src=NEW/(name+'-poster.jpg');dest=C/'posters'/src.name
 src.rename(dest);src.symlink_to(os.path.relpath(dest,src.parent))
# Keep archived pages functional: move their own sibling assets together, and
# recalculate links that point out of the archive (e.g. docs/LOCAL_SETUP_JA.md).
def relocated(path):
 try:relative=path.relative_to(O)
 except ValueError:return path
 if relative.parts and relative.parts[0]=='launch-202612':return NEW.joinpath(*relative.parts[1:])
 if relative.parts and relative.parts[0] in {p.name for p in old_entries}:return A/relative
 return path
pattern=re.compile(r'(?P<prefix>\b(?:href|src|poster)\s*=\s*)(?P<quote>[\'"])(?P<url>[^\'"]*)(?P=quote)',re.I)
for page in A.rglob('*.html'):
 if 'node_modules' in page.parts:continue
 old_page=O/page.relative_to(A);text=page.read_text(errors='strict');changed=[0]
 def fix(match):
  raw=html.unescape(match['url']);parts=urlsplit(raw)
  if not parts.path or parts.scheme or parts.netloc or parts.path.startswith('/'):return match[0]
  target=Path(os.path.normpath(old_page.parent/unquote(parts.path)));new_target=relocated(target)
  relative=os.path.relpath(new_target,page.parent);url=urlunsplit(('', '',quote(relative,safe='/@:+'),parts.query,parts.fragment))
  if url==raw:return match[0]
  changed[0]+=1;return match['prefix']+match['quote']+html.escape(url,quote=True)+match['quote']
 rewritten=pattern.sub(fix,text)
 if changed[0]:page.write_text(rewritten);manifest['htmlLinksRewritten'].append({'page':str(page),'links':changed[0]})
cards=[]
for old,name,en,ja,duration in export_names:
 poster='concept' if 'demo' in name else 'alex' if 'alex' in name else 'manager'
 cards.append(f'<article><a href="current/{name}.mp4"><img src="current/posters/{poster}-poster.jpg" alt=""><h2>{ja}</h2></a><p>{en} · {duration}</p><a class="button" href="current/{name}.mp4">動画を開く →</a><small><a href="current/subtitles/{name}.ja.vtt">日本語字幕</a> · <a href="current/subtitles/{name}.en.vtt">English captions</a></small></article>')
(O/'index.html').write_text('''<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GraphSatchel · 最新動画4本</title><style>*{box-sizing:border-box}body{margin:0;background:#f4f7fb;color:#19354e;font:15px/1.8 -apple-system,BlinkMacSystemFont,"Hiragino Sans",sans-serif}main{max-width:1080px;margin:45px auto;padding:0 22px}h1{font-size:35px;line-height:1.4}a{color:#1558d6}nav{display:flex;gap:18px;flex-wrap:wrap;margin:24px 0}.grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}article{background:white;border:1px solid #d9e3ef;border-radius:12px;padding:18px}article>a:first-child{text-decoration:none;color:inherit}img{width:100%;aspect-ratio:16/9;object-fit:contain;background:#112338;border-radius:7px}h2{font-size:20px;margin:14px 0 5px}p{color:#61788e}.button{display:inline-block;background:#1558d6;color:white;border-radius:6px;padding:9px 16px;text-decoration:none}small{display:block;margin-top:12px}.note{padding:20px;border:1px solid #d9e3ef;border-radius:9px;margin-top:25px}@media(max-width:650px){.grid{grid-template-columns:1fr}h1{font-size:28px}}</style><main><p>GraphSatchel / CURRENT RELEASE</p><h1>いま見る動画は、この4本。</h1><p>デモMovieの2版は同じ音声・同じ尺です。Aboutページでは同じ再生位置で切り替えて比較できます。</p><nav><a href="http://localhost:3000/story.ja.html">About 日本語・比較プレイヤー →</a><a href="http://localhost:3000/story.html">About English →</a><a href="current/">currentフォルダー</a></nav><div class="grid">'''+''.join(cards)+'''</div><div class="note"><strong>旧版と制作素材</strong><p><a href="archive/previous-2026-12-10/">archive：以前の動画・HTML・検証素材</a><br><a href="production/launch-202612/">production：今回の収録・編集・検証素材</a></p><p>旧日本語ナレーション版：<a href="archive/previous-2026-12-10/graphsatchel-full-ja-v19.mp4">日本語デモ v19</a> · <a href="archive/previous-2026-12-10/walkthrough/index.ja.html">旧日本語操作ガイド</a></p><p>Aboutページはアプリ起動中に開けます。動画は英語音声。日本語・英語の字幕を別ファイルで用意しています。</p></div></main></html>''')
(O/'README.md').write_text('''# GraphSatchel 動画置き場

まず [動画一覧](index.html) を開いてください。

- **current/** — 今見る最新版4本。01/02は演出比較、03はAlex編、04は管理者編。
- **current/subtitles/** — 日本語/英語字幕。ファイル番号は動画と対応。
- **archive/previous-2026-12-10/** — 以前の動画、説明HTML、ビルド・検証素材。削除していません。
- **production/launch-202612/** — 今回の収録、音声、編集途中、台本、検証結果。

Aboutページ：[日本語](http://localhost:3000/story.ja.html) / [English](http://localhost:3000/story.html)。
アプリの配信用ファイルは `frontend/public/media/` に残してあるので、サイトのリンクは変わりません。

`launch-202612` と `walkthrough` は過去リンク・制作ツール向けの互換リンクです。
`app-preview-profile` は開いている確認用ブラウザーのプロファイルなので移動していません。
移動記録は `production/organization-2026-12-10.json`。
''')
(C/'README.md').write_text('''# 最新動画4本

| ファイル | 内容 | 長さ |
| --- | --- | --- |
| 01-demo-calm.mp4 | デモMovie・落ち着いた版 | 1:37 |
| 02-demo-energetic.mp4 | デモMovie・演出強め版 | 1:37 |
| 03-alex-guide.mp4 | 実際に触ってみよう・Alex編 | 3:45 |
| 04-manager-guide.mp4 | 実際に触ってみよう・管理者編 | 1:52 |

英語・男性ナレーション。字幕は `subtitles/`、サムネイルは `posters/`。
比較・章ジャンプ・日本語字幕付きの再生は [About日本語](http://localhost:3000/story.ja.html) から。
''')
MANIFEST.write_text(json.dumps(manifest,indent=2,ensure_ascii=False));print('Moved',len(manifest['moved']),'top-level entries; current MP4s:',len(list(C.glob('*.mp4'))));print('Manifest:',MANIFEST)
