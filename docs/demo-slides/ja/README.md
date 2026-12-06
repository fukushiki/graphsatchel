# GraphSatchel デモスライド 日本語版

AlexのWO-1042を使った、全10枚・約125秒のデモストーリーです。[英語版](../README.md)と同じ順序で、説明文、図のラベル、発表メモを日本語化しています。モデルの事前準備や実際の推論時間は別途必要です。アプリの画面キャプチャは英語UIのままです。

- [PDF](demo-story.pdf)：閲覧・発表用
- [HTML](demo-story.html)：ブラウザで表示。`../assets/`と`assets/`を含むフォルダ構成を保ってください
- [Marp原稿](demo-story.md)：スライドと発表メモの編集用
- [draw.io図](relate-workflow.drawio)：日本語の編集可能な4ページ構成

リポジトリのルートから再生成できます。

```sh
python3 docs/demo-slides/export-diagrams.py docs/demo-slides/ja/relate-workflow.drawio
npx --yes @marp-team/marp-cli@4.5.1 docs/demo-slides/ja/demo-story.md --html -o docs/demo-slides/ja/demo-story.html
npx --yes @marp-team/marp-cli@4.5.1 docs/demo-slides/ja/demo-story.md --html --pdf --allow-local-files -o docs/demo-slides/ja/demo-story.pdf
```

日本語フォントはmacOSのヒラギノを優先し、游ゴシック、メイリオを代替に指定しています。PDF生成にはローカルブラウザが必要です。スクリーンショットの出典と検証範囲は[英語版の説明](../README.md)と各ページの発表メモに記載しています。実機iPadの機内モードやローカルAI推論を検証済みとはしていません。

4枚目に、RECの場所モデル、Brickの設備モデル、IT設備の拡張とRedfishの入力変換を追加しました。RedfishのJSONをRDF台帳の候補へ変換し、レビュー後に採用して、権限で絞りRelateへ渡す流れを示しています。実機Redfish接続とラック搭載位置の変換は対象外です。実装基準76bd1f7ではビルドと自動テスト28件が成功しています。移行後のブラウザ検証は未実施で、画面は撮り直していません。

6枚目には、NIC 1を選択してHierarchyが自動拡大したSafari画面を使用しています。初期表示、Network選択への追従、Fit Viewで全体に戻す操作を確認したときのキャプチャです。一般向けの説明では「端末内のRelateで接続関係を検索」とし、Cypherの説明は発表メモに記載しています。

8枚目にはローカルLLMへの問い合わせシナリオを追加しました。「Where is S-12?」「Where does cable C-8 go?」を入力し、Gemmaのツール選択、アプリの検証、Relateの検索、根拠に沿った要約という役割を示します。推論成功の実績や回答ログではありません。発表メモにモデル準備・通信遮断・根拠確認の手順と、利用できない場合の直接検索への切り替えを記載しています。
