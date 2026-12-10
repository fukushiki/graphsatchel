> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# GraphSatchel — Japanese source-to-local ontology demo v11

The 120-second story follows the origin and use of portable equipment knowledge:
central equipment ontology → permitted task-specific equipment model → local
Relate storage → local reference of location, component and connection relations.
Japanese narration names servers, racks, ports, cables and connection panels.
Asset identifiers remain only in genuine product screenshots.

## What the ontology claim means

The carried artifact is the scoped application graph extracted/projected from
the central ontology-backed inventory. It preserves permitted equipment kinds,
properties and selected relations. The browser does not download full REC/Brick
definitions or perform arbitrary OWL reasoning. The narration consistently says
that local users reference equipment relations based on the ontology.

The diagrams use real package identities internally: S-12 locatedIn R12;
S-12-NIC1 partOf S-12; C-8 endpoint S-12-NIC1 and P-3-Port7; P-3-Port7 partOf P-3.
They depict a legible excerpt, not every central or carried node. The same
colors and relational structure are retained in the transfer illustration.
Actual query screenshots come from the previously verified local Relate store.

## Media and validation boundaries

Real app screenshots plus explanatory animation, not continuous UI recordings.
Only fictional demo data. The application still uses its dedicated Relate WASM
worker and OPFS; no application logic is changed by the video work. Full source
ontology definitions, generic OWL inference and physical-iPad tests are not
claimed. Japanese AWS Polly Kazuha neural speech runs at normal speed, with
SSML cue marks and local amplitude normalization. Listening review of prosody
and pronunciation has not been performed.

## Build

```sh
cd docs/demo-video
# Set AWS_PROFILE as needed for your local credential chain.
python3 scripts/prepare-v11.py
npm run check
node scripts/render-v11.mjs --preview
node scripts/render-v11.mjs
python3 scripts/validate-v11.py
python3 out/scenario-lab/source/build_v11_page.py
```

The brief fixes eight scenes to 120 seconds. Complete utterances must fit before
the 3,600-frame timeline is accepted. Older movies and the product UI are kept.
No publication, submission, commit or push occurs.

## Timed narration

## 00:00 — 点検に必要な設備の知識を、現場へ

- 管理者が、作業者にサーバーの点検を依頼しました。
- 通信できない現場へ、必要な設備情報を持っていきます。

## 00:10 — 持ち出す元は、管理者側の設備オントロジー

- 持ち出す元は、管理者側の設備オントロジーです。
- サーバーや機器棚、ケーブルと、場所や接続の関係をまとめて管理しています。

## 00:26 — 担当する設備と、その関係を切り出す

- 担当するサーバーと、設置場所、ポート、ケーブル、接続先を切り出します。
- 作業と権限に合う範囲を、関係を保ったまま端末へ持ち出します。

## 00:42 — 端末内のRelateに保存して、ローカルで読む

- この設備モデルを、端末内のRelateに保存します。
- 通信がなくても、持ち出した設備と関係をローカルで参照できます。

## 00:54 — このサーバーは、どの機器棚の、どの位置？

- 現場でまず調べたいのは、このサーバーがどこにあるか。
- 設置場所の関係をたどり、機器棚と、その中の搭載位置を確認します。

## 01:08 — このケーブルの反対側は、どこ？

- 次は、このサーバーのケーブルが、どこにつながっているか。
- 差し込み口であるポートから、ケーブルをたどります。
- その先の接続パネルと、つながるポートまで、端末だけで確認できます。

## 01:30 — オントロジーに基づく設備の関係を、ローカルで参照

- ローカルでも、オントロジーに基づく設備同士の関係を参照できます。
- 場所も、部品も、接続先も。同じ設備モデルをたどって調べられます。

## 01:46 — GraphSatchel

- 中央の設備オントロジーから、仕事に必要な知識を現場へ。
- GraphSatchelは、Relateでその知識をオフラインでも調べられるアプリです。
