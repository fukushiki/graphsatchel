> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# GraphSatchel — Japanese v8 demo

Japanese Kyoko narration and burned-in Japanese captions. 117.87 seconds, 1280 × 720 at 30 fps.

This cut combines the five-part Scenario Lab narrative with the v7 visual treatment. It preserves the fictional data-center illustration, people icons, white/blue panels and final logo. It replaces the long policy/tour/local-LLM sections with scope reduction, durable-readback explanation, the C-18/C-8 discrepancy, pending evidence and the actual manager receipt.

The movie uses real app captures plus explanatory animation, rather than continuous live interaction. The opening is generated fictional artwork. Desktop server-stop verification is not physical-iPad airplane-mode validation. The cable is a fictional independent demo fixture, not physical recabling.

The manager receipt screenshot is the actual received mismatch 3c02c53c, separate from authoritative inventory. The narration does not claim a changed-authority review_pending event.

## Rebuild

```sh
cd docs/demo-video
python3 scripts/prepare-v8.py
npm run check
node scripts/render-v8.mjs --preview
node scripts/render-v8.mjs
python3 out/scenario-lab/source/build_v8_page.py
```

The v8 pipeline uses its own brief, generated timeline, audio directory, composition and output name. It does not overwrite v7 or the original generated.json. Existing non-silent v7 speech is reused for the opening and closing. The remaining narration is synthesized locally with the same macOS Kyoko voice. No cloud speech, upload, publication, commit or push is involved.

## Timed script

### 00:00 — Before the server refresh

- ここは、複数のお客様のサーバールームがある、ハーバー・データセンター。
- 施設管理者のモーガンは、交換前の点検を準備しています。

### 00:12 — One job. The right knowledge.

- 担当はアレックス。作業票と権限から、持ち出す情報を選びます。
- 施設全体の５０件から、この点検に必要な１５件へ。

### 00:24 — Carry the relationships, too

- 機器の一覧だけでなく、場所、ポート、配線の関係も持ち出します。
- このオントロジーが、現場で調べるための知識になります。

### 00:35 — Ready means it reopens

- Relateに保存し、閉じて、もう一度開く。
- 端末で読み戻せて、初めてオフラインの準備完了です。

### 00:45 — S-12 / Rack R12 / 12–13U

- ２階、ラックＲ１２へ。Ｓ１２の搭載位置は、１２Ｕと１３Ｕです。

### 00:52 — The server stops. The graph stays.

- ここで、アプリのサーバーを停止して開き直します。
- それでもRelateは、端末内のグラフを検索できます。

### 01:02 — Follow the evidence to the port

- 台帳では、ＮＩＣ１からケーブルＣ８を通り、Ｐ３のポート７へ。
- この接続関係を、現物と照合します。

### 01:13 — The cable says C-18

- デモのケーブルラベルは、Ｃ１８。台帳のＣ８と違います。
- 接続先を確認し、不一致を証拠として記録します。

### 01:24 — Saved offline. Pending receipt.

- 通信できなくても、観測結果は端末に残ります。
- サーバーの受領確認が届くまで、送信待ちから消しません。

### 01:35 — The evidence comes back to Morgan

- 再接続して同期すると、モーガンに同じ不一致が届きます。
- 元の台帳は書き換えず、管理者が証拠を確認します。

### 01:46 — GraphSatchel

- 必要な知識を持ち運び、通信なしで点検を続ける。
- グラフサッチェルは、Relateで設備のつながりを現場へ。
