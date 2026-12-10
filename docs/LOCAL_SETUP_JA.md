# GraphSatchel v0.5｜Macでの起動・確認手順

このプロトタイプには架空の設備・点検データが入っています。基本デモにはAWS、外部APIキー、モデルのダウンロード、Dockerは不要です。

## 1. 初回セットアップ

必要環境：Node.js 22.6以上、Python 3.11以上、依存関係を取得できるネット接続。

```sh
git clone https://github.com/fukushiki/graphsatchel.git
cd graphsatchel
npm run setup
npm run build
```

`setup` はPython 3.11以上を探し、プロジェクト内に `.venv` を作ります。Pythonの依存関係と、ロックファイルに沿ったフロントエンドの依存関係を入れます。Pythonを指定する場合は `PYTHON=python3.12 npm run setup` のように実行します。既存の `.venv` が要件未満なら、別名に退避してセットアップし直してください。

## 2. 起動・停止

```sh
cd graphsatchel
npm run dev
```

ブラウザーで [http://localhost:3000](http://localhost:3000) を開きます。止めるときは起動したターミナルで **Ctrl+C**。2回目以降、依存関係やソースを変えていなければ `npm run dev` だけで起動できます。フロントエンドを編集した場合は `npm run build` をやり直します。

ポート3000が使用中なら、既存プロセスは止めずに `npm run dev -- --port 3001` で [http://localhost:3001](http://localhost:3001) を開けます。ポートが変わるとブラウザ上の保存先も別になるので、オフライン検証中は同じURLを使います。

## 3. まず試すデモ

1. **Alex** のカードから入り、**WO-1042** を開く。手入力ならデモ用ユーザー名は `alex`、パスワードは `fieldscope-demo`。
2. **Prepare for offline use** を押し、準備完了を待つ。
3. **Simulate offline** に切り替え、**View local graph** で S-12 周辺を確認する。**Matches / Mismatch / Unable to verify** を選び、必要なら観測値・メモを入力して **Save observation** を押す。保存に成功すると次の未チェック項目に切り替わり、その見出しが画面上部に表示される。判定を選んだだけでは保存・移動しない。
4. **Reconnect demo** → **Sync results**。同期後、**Morgan → Inspection results** で結果を確認する。AlexとMorganを同時に使うなら別のブラウザプロファイルを使う。

このモードはアプリ内の模擬オフラインで、実機の通信断とは別です。基本デモではGemmaの準備は不要です。

## 4. iPadで本当にオフラインになるか確認する

- Mac上の通常起動はローカル専用です。iPadからは、同じアプリ（画面とAPI）を**信頼できるHTTPS**経由で開けるようにしてください。MacのLAN IPに `http://` で直接アクセスするだけでは、オフライン機能に必要なService Workerが使えません。証明書の警告は無視せず、デモ用アカウントのまま一般公開もしないでください。
- Safariで開くか、ホーム画面に追加してから、**実際にテストする方の画面**でオンラインのうちに Alex の WO-1042 を準備します。
- 機内モードにしてWi-Fiも切り、アプリを閉じて開き直します。保存した作業とローカルグラフが開け、点検結果を保存できるか確認します。
- 通信を戻して同期し、管理画面に結果が1件だけ出るか確認します。同期前にサイトデータを消さないでください。iPad実機とGemma推論は未確認です。

## 自動テストと関連資料

プロジェクト直下で `npm test`。詳しい構成は [README](../README.md)、検証範囲は [verification.md](verification.md) を参照してください。


## 解説と動画

[日本語の解説サイト](http://localhost:3000/story.ja.html)に、短いデモ動画・Alex編・管理者編を埋め込んでいます。動画はソースに同梱され、AWSの設定は不要です。アプリのオフライン準備には動画を含めません。

## 提出用のアーカイブ

`npm run check:submission` で同梱ファイルを確認し、`npm run package:submission` で `artifacts/graphsatchel-submission.zip` を作れます。依存関係、ローカルDB、動画制作キャッシュは含みません。詳細は [SUBMISSION.md](SUBMISSION.md) を参照してください。
