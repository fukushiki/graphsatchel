---
marp: true
size: 16:9
theme: default
paginate: true
title: GraphSatchel — Relate デモストーリー 日本語版
lang: ja
description: 建物全体から点検対象へ。Relateで持ち出すオフライン点検の知識
author: GraphSatchel
footer: GraphSatchel / Relate ハッカソンデモ
style: |
  section { font-family: "Hiragino Kaku Gothic ProN", "Yu Gothic", Meiryo, sans-serif; padding: 42px 54px; background: #f7f9fc; color: #18334e; font-size: 25px; justify-content: flex-start; }
  h1 { font-size: 37px; line-height: 1.12; margin: 0 0 12px; color: #18334e; letter-spacing: -1px; }
  h2 { font-size: 26px; color: #18334e; margin: 0 0 10px; }
  p { margin: 0 0 16px; }
  strong { color: #1558d6; }
  .subtitle { color: #526c85; font-size: 23px; margin-bottom: 26px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 26px; align-items: start; }
  .wide { grid-template-columns: 300px 1fr; }
  .screen { width: 100%; object-fit: contain; border: 1px solid #d2deea; border-radius: 8px; background: white; }
  .roles .screen { height: 285px; object-fit: contain; }
  .roles h2 { font-size: 25px; margin: 0 0 10px; }
  .roles p { font-size: 22px; margin-top: 12px; }
  .hero { grid-template-columns: 420px 1fr; align-items: center; height: 540px; }
  .hero h1 { font-size: 58px; margin-bottom: 24px; }
  .hero .screen { height: 400px; object-fit: contain; }
  .tag { font-size: 17px; color: #16866b; margin-bottom: 22px; letter-spacing: 2px; font-weight: 700; }
  .caption { font-size: 17px; color: #526c85; line-height: 1.4; margin-top: 12px; }
  .callout { font-size: 24px; color: #155d4b; padding: 16px 20px; background: #e5f4ec; border-left: 4px solid #16866b; margin-top: 20px; }
  .diagram { width: 100%; height: 300px; object-fit: contain; margin-top: 18px; }
  .diagram.return { height: 270px; }
  .graph-shot { display: block; height: 440px; width: auto; max-width: 100%; object-fit: contain; margin: 0 auto; }
  .rack-shot { width: 100%; height: 330px; object-fit: contain; }
  .path { font-size: 27px; line-height: 1.5; margin-top: 20px; }
  .path span { display: block; padding: 10px 0; border-bottom: 1px solid #d5e1ec; }
  .code { font-family: "Hiragino Kaku Gothic ProN", "Yu Gothic", Meiryo, sans-serif; font-size: 17px; line-height: 1.5; padding: 14px 18px; background: #eaf0f6; margin-top: 16px; white-space: pre-wrap; }
  footer { left: 54px; bottom: 18px; font-size: 13px; color: #60758c; }
  section::after { font-size: 13px; color: #60758c; right: 34px; bottom: 18px; }
  .proof { display: grid; grid-template-columns: 1.1fr 1fr; gap: 44px; margin-top: 35px; }
  .proof p { font-size: 25px; line-height: 1.45; margin-bottom: 22px; }
  .proof p.caption { font-size: 18px; line-height: 1.5; }
---
<!-- _paginate: false -->
<!-- _footer: "" -->
<div class="grid hero">
<div>
<p class="tag">RELATE ハッカソンデモ</p>

# GraphSatchel

問い合わせできるグラフを、<br>オフラインの点検現場へ

<p class="caption">Alex Rivera / WO-1042<br>Harbor Data Center<br>施設・人物は架空のデモデータです</p>
</div>
<img class="screen" src="../assets/cover-orientation.png" alt="建物の模式図で示す、許可された2階の作業場所">
</div>

<!--
発表メモ：Alexはサーバー交換前の点検を担当します。現場ではネットワークを使えない想定です。Relateが、点検に必要な場所や接続の知識を端末に保持します。建物の形状は模式図です。
出典：../../PROJECT_CONTEXT.md、../../architecture.md、../../../frontend/src/InspectionScene.tsx。画面素材：../../verification-assets/inspection-3d/building-field.pngの切り抜き。
目安：0〜8秒。
-->

---

# 同じ建物でも、管理者と技術者の役割は違う
<p class="subtitle">Morganが作業を準備し、Alexは許可された範囲の知識を持ち出す</p>

<div class="grid roles">
<div>
<h2>Morgan / 施設管理者</h2>
<img class="screen" src="../assets/manager.png" alt="複数の階と顧客エリアを確認できる管理者の画面">
<p>施設全体の台帳を把握。<br>作業を割り当て、返ってきた証拠を確認。</p>
</div>
<div>
<h2>Alex / 現場の技術者</h2>
<img class="screen" src="../assets/destination.png" alt="Alexに許可された2階の作業場所">
<p>Rack R12のS-12を点検。<br>無関係な顧客の情報は持ち出さない。</p>
</div>
</div>
<p class="caption">情報が見えること、立ち入れること、点検できることは、それぞれ別の権限です。</p>

<!--
発表メモ：Morganは施設全体のグラフを見ます。サーバーが、作業指示とAlexの権限から持ち出し範囲を求めます。S-14は作業と無関係、S-20とR14は権限外、C-99とポート9は許可されていない接続として除外されます。管理者画面での目的地の強調は、持ち出しパッケージのプレビューとは区別します。
出典：../../../backend/app.pyのscope()、permitted()、package()、../../verification.md。管理者画面は英語版スライド作成時にデスクトップSafariで撮影。技術者画面の出典はbuilding-field.png。
目安：8〜20秒。
-->

---

# どこへ行き、何を点検するかをつかむ
<p class="subtitle">WO-1042は、交換前のServer S-12を確認する作業</p>

<div class="grid wide">
<div class="path">
<span>Harbor Data Center</span>
<span><strong>Level 02（2階）</strong></span>
<span>Aster compute (A2)</span>
<span>Rack R12</span>
</div>
<div>
<img class="screen" style="height:360px" src="../assets/destination.png" alt="Level 02、Aster compute、Rack R12を強調した建物の模式図">
<p class="caption">目的地の表示でいったん止まり、「Inspect Server S-12」からラックの表示へ進みます。</p>
</div>
</div>
<p class="caption">実際の間取りを表す図ではありません。Alexのパッケージに含まれる階とエリアだけを示します。</p>

<!--
発表メモ：ラックの細部を見る前に、建物、階、エリア、ラックという場所の階層を説明します。場所の情報は、ローカルのRelateから読み戻したグラフに由来します。実際の間取りや徒歩の経路は分かりません。これは作業場所を理解するための模式図です。
出典：../../../frontend/src/BuildingOrientation.tsx、../../../frontend/src/inspection-scene.tsのlocationNodes()、../../../backend/seed.pyのinventory()。画面素材：building-field.png。
目安：20〜30秒。
-->

---

# Relateが作業用グラフを端末に保持する
<p class="subtitle">再オープンしても読めることを確かめて、オフライン準備完了にする</p>

<img class="diagram" src="assets/prepare-relate.svg" alt="作業指示と権限からTurtleを抽出し、Relateへ取り込み、終了・再オープンして保存を検証する流れ">

<div class="callout">「Local graph verified」は、Relateの永続化を実際に検証した結果</div>
<p class="caption">Alexのデモ用パッケージは15リソース、16の関係。Relateは専用Workerで動き、OPFSへ保存します。</p>

<!--
発表メモ：Relateの役割をここで明確にします。サーバーは所有者と権限を確認してTurtleを出力します。WorkerはSHA-256を確認し、新しいOPFSストアへ取り込み、一度閉じてから開き直し、グラフを読み戻します。その検証後に準備完了と表示します。新しい準備に失敗しても、前の完了済みパッケージは保持します。画面の描画元は、ダウンロードJSONではなく保存後のグラフです。
出典：../../../backend/app.pyのpackage()、../../../frontend/src/graph.worker.tsのprepare/read、../../../frontend/src/App.tsxのprepare()。図：relate-workflow.drawio「ローカルグラフの準備」。
目安：30〜43秒。
-->

---

# 同じRelateグラフを、2つの見方で探索する
<p class="subtitle">Hierarchyで場所の階層を、Networkで接続を確認する</p>

<img class="graph-shot screen" src="assets/local-graph.png" alt="同じローカルRelateグラフをHierarchyとNetworkで横並びに表示した画面">
<p class="caption">どちらで選んでも選択状態が連動し、機器の詳細では、端末内のRelateで検索した接続関係を確認できます。</p>

<!--
発表メモ：Both viewsを開き、必要なら単独表示へ切り替えます。NetworkでS-12 / NIC 1を選ぶと、Hierarchy側の強調と機器の詳細も連動します。今回の更新で、Hierarchyは選択中のリソースと直接つながる関係を自動で拡大するようになりました。Fit Viewで全体へ戻れます。添付キャプチャは自動拡大の追加後に撮影し、NIC 1とその隣接関係を拡大しています。
技術補足：Cypherはグラフの検索言語です。「端末内のRelateで接続関係を検索」とは、端末に保存したグラフへCypherで問い合わせることを指します。Relateはgraph.worker.tsの固定クエリを実行します。MATCH (a:Resource)-[r:LINK]->(b:Resource) WHERE a.key = $key OR b.key = $key RETURN a.key AS source, b.key AS target, r.relation AS relation。React Flowは描画、Relateは保存と照会を担当します。カメラ移動やレイアウト切り替え自体では照会しません。
出典：../../../frontend/src/FieldGraph.tsx、../../../frontend/src/relate.ts、../../../frontend/src/graph.worker.ts、../../verification.md。画面素材：自動拡大の追加後にデスクトップSafariで撮影したassets/local-graph.png。
目安：43〜56秒。
-->

---

# S-12を特定し、アップリンクをたどる
<p class="subtitle">S-12は12〜13U。アップリンクAはNIC 1からC-8を通り、P-3 / Port 7へ接続</p>

<div class="grid">
<div>
<h2>Rack R12 / 正面</h2>
<img class="rack-shot screen" src="../assets/rack-front.png" alt="12Uと13Uをまとめて強調したS-12の正面図">
</div>
<div>
<h2>Rack R12 / 背面と接続先</h2>
<img class="rack-shot screen" src="../assets/uplink-a.png" alt="S-12 NIC 1、C-8、別ラックR13にあるP-3 Port 7">
</div>
</div>
<p class="caption">P-3はRack R13にあり、Alexには参照用の接続情報です。ポートの配置は模式表現で、実際の配線経路は不明です。</p>

<!--
発表メモ：Verify rack positionを選び、次にTrace uplink Aを選びます。現場のラベルと台帳の情報を比較します。U番号は上向きに増えます。パッケージにない搭載状況を空きとは表示しません。origin_portがNIC 1を指定し、endpoint関係からC-8とP-3 Port 7を求めます。アップリンクBはNIC 2、C-10、P-3 Port 8です。画像は実画面のラック部分を切り抜いたもので、後から追加した周辺の小さな建物図は含みません。
出典：../../../backend/app.pyのCHECKS、../../../backend/seed.pyのinventory()、../../../frontend/src/inspection-scene.tsのportConnections()。画面素材：../../verification-assets/inspection-3d/rack-front.png、uplink-a-rear.png。
目安：56〜68秒。
-->

---

# オフラインで記録し、再接続後に証拠を返す
<p class="subtitle">サーバーの受領確認が返るまで、観測記録は送信待ちのまま</p>

<img class="diagram return" src="assets/return-evidence.svg" alt="Alexが追記型の観測記録を端末へ保存し、再接続して同期すると、Morganが証拠を受領する流れ">

<div class="callout">オフライン中に権限が変わっていたら、証拠をレビューへ回す</div>
<p class="caption">台帳の基準値は変更しません。送信を再試行しても、同じ記録を重複登録しません。</p>

<!--
発表メモ：ライブデモでは、ブラウザの通信を遮断して固有IDの観測記録を保存し、再接続して同期します。現場で見つけたラベルは調査のための証拠であり、台帳を自動更新する指示ではありません。既存のデスクトップ検証では、オフラインで保存したアップリンクAの記録が、再接続後に1件だけ受領されました。受領情報をIndexedDBへ保存してから送信待ち件数が減ります。送信待ち記録の保存先はRelateではなくIndexedDBです。スライド用に新しい観測記録を送信したわけではありません。
出典：../../../frontend/src/App.tsxのsave()/sync()、../../../frontend/src/storage.ts、../../../backend/app.pyのsubmissions()、../../verification.md。図：relate-workflow.drawio「点検証拠の返送」。
目安：68〜80秒。
-->

---

# Relateの価値は、端末内で関係を問い合わせること
<p class="subtitle">ネットワークがなくても、準備したグラフを点検に使い続けられる</p>

<div class="proof">
<div>
<h2>デモで見せること</h2>
<p>保存済みグラフを<br><strong>Relate WASM / OPFS</strong>から再オープン。</p>
<p>リソースを選び、<br><strong>端末内のRelateで接続関係を検索</strong>。</p>
<p>場所と接続関係を根拠に、点検を進める。</p>
</div>
<div>
<h2>確認できていること</h2>
<p>デスクトップのChromeとSafariで、<br>グラフ操作を確認。</p>
<p>ブラウザで通信を遮断。<br>再読み込みと端末保存の後、<br>再接続して受領確認まで検証。</p>
<p class="caption">実機iPad / Safariの機内モードは未検証です。任意のローカルAI推論は、このデモの対象外です。</p>
</div>
</div>

<!--
発表メモ：最後は3D演出ではなく、Relateの役割に戻って締めます。通信遮断の検証はChrome DevToolsのOffline機能を使っており、端末を機内モードにしたわけではありません。Safariではパッケージ準備とグラフ表示を検証し、オフライン保存から同期までの一連の検証は実施していません。施設と人物はすべて架空です。アプリのソース基準6c40c13ではビルドと自動テスト20件が成功しています。これは発表用のストーリーであり、録画済み動画ではありません。
出典：../../verification.md、../../PROJECT_CONTEXT.md。日本語版は英語版スライドと同じ順序と根拠を使用しています。
目安：80〜90秒。
-->
