> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# GraphSatchel — Japanese scenario demo v9

The cut follows one pre-refresh job: Morgan assigns S-12 to Alex; Alex prepares
its information, finds the server, traces the recorded connection while offline,
finds C-18 instead of C-8, saves the discrepancy and returns it to Morgan.
Headers, callouts and narration describe what users can do. The main cut no
longer introduces ontology vocabulary, storage stages, resource counts or receipt
protocol details. Actual product screenshots remain English.

## Speech and timing

AWS Polly, Kazuha, neural engine, us-east-1. Each scene is synthesized as one
cohesive SSML utterance with 220 ms breaks between captions. SSML speech marks
from the same input provide caption starts. Playback is not sped up. WAV peaks
are normalized locally, with no pitch adjustment. The resulting timeline is
97.17 seconds with 19 cues across nine scenes. Only fictional narration is sent
to AWS. Existing credential-chain authentication is used; credentials and profile
identifiers are not recorded in the production sources.

Voice availability was checked against the AWS API and
[Amazon Polly Japanese neural voices](https://docs.aws.amazon.com/polly/latest/dg/neural-voices.html).
Speech quality is not scored by the signal checks; pronunciation and prosody
have not been independently reviewed by listening.

## Rebuild

```sh
cd docs/demo-video
# Set AWS_PROFILE if required by your local credential setup.
python3 scripts/prepare-v9.py
npm run check
node scripts/render-v9.mjs --preview
node scripts/render-v9.mjs
python3 scripts/validate-v9.py
python3 out/scenario-lab/source/build_v9_page.py
```

`FFMPEG_BIN` selects a full FFmpeg build for speech decoding. The current local
build can discover its cached executable from the ignored temporary path. AWS
output, SSML and marks are cached by voice/engine/region/input hash to avoid
resynthesizing unchanged narration. Earlier v7/v8 outputs are preserved.

## Evidence boundary

The visuals combine actual app screenshots and explanatory animation. They are
not continuous live-operation recordings. The opening is existing fictional
generated artwork. Offline readback, query, observation persistence and server
receipt were tested on desktop. Physical-iPad behavior and physical recabling
are not demonstrated. The returned report uses the actual fictional mismatch
event 3c02c53c. No application behavior is changed by this production work.

## Timed narration

## 00:00 — 通信できない現場で、配線を点検する

- サーバーを交換する前に、場所と配線が台帳どおりか確かめたい。
- でも、作業エリアでは通信が使えません。

## 00:09 — 管理者が、担当者と点検項目を確認

- 管理者のモーガンは、アレックスにサーバーS-12の点検を依頼します。
- 管理画面では、担当者と確認する項目をまとめて見られます。

## 00:20 — 担当する設備の情報を、端末へ保存

- アレックスは入室前に、担当するサーバーの情報を端末に保存。
- 必要な場所と配線の情報だけを持ち出せます。

## 00:30 — 作業票を開いて、サーバーの場所を確認

- 現場では、保存した作業票からサーバーの場所を確認。
- 2階のラックR12。取り付け位置は12Uと13Uです。

## 00:41 — このサーバーは、どこにつながっている？

- 通信がなくても、配線の接続先を調べられます。
- S-12からケーブルC-8をたどると、接続先はP-3のポート7です。

## 00:52 — 実物のラベルが、台帳と違う

- では、現物と比べてみましょう。
- デモのケーブルにはC-18。台帳のC-8と違います。
- 接続先を確かめ、ラベルの不一致を記録します。

## 01:05 — 通信できなくても、その場で報告を残せる

- 報告は、通信できない間も端末に保存できます。
- アプリを開き直しても残るので、見つけたことを持ち帰れます。

## 01:15 — 通信が戻ったら、管理者に報告が届く

- 通信が戻ったら、保存した報告を送信。
- モーガンに同じ不一致が届き、元の台帳と見比べて確認できます。

## 01:25 — GraphSatchel

- 担当する設備を調べ、違いを記録し、管理者へ届ける。
- GraphSatchelは、Relateでこの点検をオフラインでも続けられるようにします。
