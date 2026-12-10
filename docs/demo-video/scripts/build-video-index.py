"""A small local index: four current films, with Japanese and English choices."""
from pathlib import Path
import json,re,shutil
B=Path(__file__).resolve().parents[1];O=B/'out';L=O/'launch-202612';C=O/'current';J=C/'ja';(J/'posters').mkdir(exist_ok=True)
en={x['id']:x['frames']/30 for x in json.loads((L/'guides-timing.json').read_text())};ja={x['id']:x['frames']/30 for x in json.loads((L/'guides-timing-ja.json').read_text())}
def clock(n):return f'{round(n)//60}:{round(n)%60:02}'
items=[('01-demo-calm','concept','デモMovie',115.7,96.7),('03-alex-guide','alex','実際に触ってみよう・Alex編',ja['alex'],en['alex']),('04-manager-guide','manager','実際に触ってみよう・管理者編',ja['manager'],en['manager'])]
for role in ['concept','alex','manager']:shutil.copy2(L/f'{role}-ja-poster.jpg',J/'posters'/f'{role}-poster.jpg')
cards=[]
for name,role,title,jseconds,eseconds in items:
 cards.append(f'<article><a href="current/ja/{name}.mp4"><img src="current/ja/posters/{role}-poster.jpg" alt=""><h2>{title}</h2></a><p>日本語音声 {clock(jseconds)} · English {clock(eseconds)}</p><a class="button" href="current/ja/{name}.mp4">日本語版を開く →</a> <a href="current/{name}.mp4">English</a><small><a href="current/ja/subtitles/{name}.vtt">日本語字幕</a> · <a href="current/ja/subtitles/{name}.en.vtt">English captions</a></small></article>')
old=(O/'index.html').read_text();css=re.search(r'<style>(.*?)</style>',old,re.S)[1]
(O/'index.html').write_text(f'<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GraphSatchel · 最新動画</title><style>{css}</style><main><p>GraphSatchel / CURRENT RELEASE</p><h1>最新版は3種類。日本語と英語で。</h1><p>Alex編・管理者編は、矢印カーソルとボタン枠を目印に操作を追えます。右側の「ここを確認」で、見るべき結果を確認できます。</p><nav><a href="http://localhost:3000/story.ja.html">About日本語・比較プレイヤー →</a><a href="http://localhost:3000/story.html">About English →</a><a href="current/ja/">日本語版フォルダー</a><a href="current/">Englishフォルダー</a></nav><div class="grid">'+''.join(cards)+'</div><div class="note"><strong>旧版・制作素材</strong><p><a href="archive/previous-2026-12-10/">archive：以前の動画</a><br><a href="production/launch-202612/">production：収録・編集・検証素材</a></p><p>Aboutページでは章ジャンプと演出比較も使えます。実アプリのUIは英語、説明見出し・字幕・音声は各言語です。</p></div></main></html>')
(J/'README.md').write_text('# 日本語音声版\n\n01：デモMovie\n\n02：デモMovie・演出強め版\n\n03：Alex編（日本語・男性ナレーション）\n\n04：管理者編（日本語・男性ナレーション）\n\n字幕は `subtitles/`。実アプリのUIは英語です。\n')
readme=C/'README.md';s=readme.read_text()
if '日本語音声版は' not in s:s=s.replace('# 最新動画4本','# 最新動画4本\n\n日本語音声版は [ja/](ja/) にあります。ルートの4本は英語版です。')
readme.write_text(s)
print('Built bilingual local video index')
