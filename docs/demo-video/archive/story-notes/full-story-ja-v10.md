> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# GraphSatchel — Japanese offline knowledge demo v10

A 120-second scenario: Morgan assigns S-12 to Alex. Alex prepares the necessary
knowledge, finds the server, traces both connections, checks whether the remote
endpoint is within the inspection scope, and keeps looking up information after
reopening. The outcome is continuing the assigned inspection without returning
for information.

## Timing and speech

Exactly 3,600 frames at 30 fps. Scene allocations are 10, 12, 15, 13, 17, 17,
11.5, 11 and 13.5 seconds. Every full utterance fits its allocation. The
connection and rights explanations each receive 17 seconds, with readable
visual states. Playback is not accelerated. Japanese narration uses AWS Polly
Kazuha, neural, us-east-1. Identical utterances reuse the prior Polly cache; new
ones are synthesized per scene with SSML cue marks. Captions retain the written
asset identifiers while speech expands them to their Japanese readings.

## Source facts

The saved WO-1042 package contains C-8 endpoints S-12-NIC1 / P-3-Port7 and C-10
endpoints S-12-NIC2 / P-3-Port8. Its P-3 scope manifest allows contextual
visibility while physical_access and inspection_target are both false. Those
values drive the rights illustration. Local graph preparation, readback and
desktop server-stop reopening were verified previously; this video does not add
physical-iPad or physical cable tests.

The movie combines actual app captures and explanatory animation, rather than
a continuous UI recording. The existing opening illustration is fictional.
The rendered Japanese annotations do not change the English product UI.
Pronunciation/prosody have not been independently assessed by listening.

## Build

```sh
cd docs/demo-video
# Set AWS_PROFILE for your local credential setup if needed.
python3 scripts/prepare-v10.py
npm run check
node scripts/render-v10.mjs --preview
node scripts/render-v10.mjs
python3 scripts/validate-v10.py
python3 out/scenario-lab/source/build_v10_page.py
```

The pipeline preserves v7/v8/v9 and the application implementation. Only the
fictional narration is sent to AWS. No media is uploaded or submitted.

## Narration

## 00:00.0 — 通信できない現場で、設備について調べたい (10.0s)

- サーバーの点検中に、場所や配線の接続先を調べたい。
- でも、作業エリアでは通信が使えません。

## 00:10.0 — 管理者から、S-12の点検を任される (12.0s)

- 管理者のモーガンは、アレックスにサーバーS-12の点検を依頼します。
- 管理画面では、担当者と確認する項目をまとめて見られます。

## 00:22.0 — 担当する設備の情報を、端末へ保存 (15.0s)

- アレックスは入室前に、担当するサーバーの情報を端末に保存。
- 必要な場所と配線の情報だけを持ち出せます。
- 一度保存すれば、現場でネットにつながなくても使えます。

## 00:37.0 — このサーバーは、どこにある？ (13.0s)

- 現場では、保存した作業票からサーバーの場所を確認。
- 2階のラックR12。取り付け位置は12Uと13Uです。

## 00:50.0 — このケーブルは、どこにつながっている？ (17.0s)

- 通信がなくても、配線の接続先を調べられます。
- S-12からケーブルC-8をたどると、接続先はP-3のポート7です。
- サーバーとポート、ケーブルのつながりごと持ち出しています。

## 01:07.0 — 接続先も、自分が点検していい？ (17.0s)

- では、接続先のパネルも、自分が点検してよいのでしょうか。
- ここは接続先として参照できますが、立ち入りや点検は今回の対象外です。
- 今回は、担当するS-12側の確認を進めます。

## 01:24.0 — では、もう一本の配線は？ (11.5s)

- もう一本の配線も、同じ情報からたどれます。
- NIC2からケーブルC-10を通り、同じパネルのポート8につながっています。

## 01:35.5 — 開き直しても、その場で調べ続けられる (11.0s)

- アプリを開き直しても、保存した場所や接続先を確認できます。
- 情報を取りに戻らず、その場で次の確認に進めます。

## 01:46.5 — GraphSatchel (13.5s)

- 場所も、配線も、作業の範囲も。その場で調べて、点検を進める。
- GraphSatchelは、Relateで必要な知識を現場に持ち運ぶアプリです。
