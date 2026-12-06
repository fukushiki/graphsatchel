# GraphSatchel デモスライド 日本語版

AlexのWO-1042を使った、全8枚・約90秒のデモストーリーです。[英語版](../README.md)と同じ順序で、説明文、図のラベル、発表メモを日本語化しています。アプリの画面キャプチャは英語UIのままです。

- [PDF](demo-story.pdf)：閲覧・発表用
- [HTML](demo-story.html)：ブラウザで表示。`../assets/`と`assets/`を含むフォルダ構成を保ってください
- [Marp原稿](demo-story.md)：スライドと発表メモの編集用
- [draw.io図](relate-workflow.drawio)：日本語の編集可能な2ページ構成

リポジトリのルートから再生成できます。

```sh
python3 docs/demo-slides/export-diagrams.py docs/demo-slides/ja/relate-workflow.drawio
npx --yes @marp-team/marp-cli@4.5.1 docs/demo-slides/ja/demo-story.md --html -o docs/demo-slides/ja/demo-story.html
npx --yes @marp-team/marp-cli@4.5.1 docs/demo-slides/ja/demo-story.md --html --pdf --allow-local-files -o docs/demo-slides/ja/demo-story.pdf
```

日本語フォントはmacOSのヒラギノを優先し、游ゴシック、メイリオを代替に指定しています。PDF生成にはローカルブラウザが必要です。スクリーンショットの出典と検証範囲は[英語版の説明](../README.md)と各ページの発表メモに記載しています。実機iPadの機内モードやローカルAI推論を検証済みとはしていません。

5枚目には、NIC 1を選択してHierarchyが自動拡大した新しいSafari画面を使用しています。初期表示、Network選択への追従、Fit Viewで全体に戻す操作を確認しました。一般向けの説明では「端末内のRelateで接続関係を検索」とし、Cypherの説明は発表メモに記載しています。
