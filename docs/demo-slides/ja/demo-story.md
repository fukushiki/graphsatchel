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
  .model-roles { display: grid; grid-template-columns: 1fr 1fr 1.3fr; gap: 30px; margin: 16px 0 8px; }
  .model-roles p { font-size: 23px; line-height: 1.4; }
  .diagram.model { height: 225px; margin-top: 0; }
  .questions { width: 100%; border-collapse: collapse; margin: 8px 0 10px; font-size: 23px; }
  .questions th, .questions td { text-align: left; padding: 14px 16px; border-bottom: 1px solid #d5e1ec; background: transparent; }
  .questions th { color: #526c85; font-size: 20px; }
  .questions td:first-child { width: 40%; font-weight: 700; }
  .diagram.ai { height: 185px; margin-top: 0; }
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

# REC＋Brickで施設のグラフを表す
<p class="subtitle">RedfishのJSONは、明示的な対応づけでRDF台帳に取り込む</p>

<div class="model-roles">
<div><h2>REC</h2><p>建物・階・エリア。<br>Alexが向かう場所を表す。</p></div>
<div><h2>Brick</h2><p>ラック・設備の分類。<br>点検対象の種類を表す。</p></div>
<div><h2>GraphSatchelの拡張</h2><p>ITポート・ケーブル・ラック搭載。<br>作業票と権限を扱う。</p></div>
</div>

<img class="diagram model" src="assets/ontology-relate.svg" alt="任意のRedfish JSONをRDF台帳の候補へ変換し、レビューして採用後に権限で絞り、端末内のRelateへ渡す流れ">
<p class="caption">変換処理は既存機器の属性とケーブル接続先に対応。実機Redfishへの接続とラック搭載位置の変換は対象外です。</p>

<!--
発表メモ：場所はREC、ラックや設備の分類はBrickを使い、ITポートやケーブルは独自拡張で表します。Redfishは入力形式です。サービスのURIを含む明示的なID対応表で、保存済みJSONをRDF台帳の候補へ変換し、レビューしてから採用します。デモ台帳を自動更新する処理ではありません。ComputerSystemのシリアル・モデル・資産タグ、Portの既知ID、Cableの接続ポート参照に対応しています。取得元は中央側に保持します。RedfishのRackOffsetは0始まりで、U表示への変換には単位や機器の高さも必要なため、既存の搭載位置を維持します。サーバー側の互換変換により、持ち出すTurtleとRelateの既存形式を保ちます。汎用OWL推論、完全なSHACL適合、実機BMC接続を実装済みとはしていません。
出典：../../ontology.md、../../../backend/ontology.py、../../../backend/ontology.ttl、../../../backend/redfish.py、../../verification.mdのREC/Brick source model and Redfish snapshot ingestion。BrickとRECの連携：https://docs.brickschema.org/extra/brick-rec.html 。DMTFの設備定義：https://redfish.dmtf.org/schemas/DSP2046_2022.2.html 。図：relate-workflow.drawio「オントロジーとRedfish」。
目安：30〜45秒。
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
目安：45〜58秒。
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
目安：58〜71秒。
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
目安：71〜83秒。
-->

---

# Gemmaに質問し、Relateの根拠を確認する
<p class="subtitle">追加シナリオ：Gemma 3 1Bをオンラインで準備してから、通信を切る</p>

<table class="questions">
<thead><tr><th>英語UIで入力する質問</th><th>端末内のグラフで確認する根拠</th></tr></thead>
<tbody>
<tr><td>“Where is S-12?”</td><td>Harbor / Level 02 / Aster compute / R12</td></tr>
<tr><td>“Where does cable C-8 go?”</td><td>S-12 / NIC 1、C-8、P-3 / Port 7</td></tr>
</tbody>
</table>

<img class="diagram ai" src="assets/local-llm.svg" alt="Gemmaが読み取り用ツールを選び、アプリが対象と権限範囲を検証し、Relateが端末内の根拠を取得して、Gemmaが根拠グラフとともに要約を返す流れ">
<p class="caption">シナリオ案です。Gemmaの推論成功とモデルのオフライン再起動は未検証。利用できない場合は「Where is it?」「What connects to it?」でRelateへ直接問い合わせます。</p>

<!--
発表メモ：このページはローカルLLMを使うデモ手順の案であり、推論成功の画面や回答ログではありません。録画前にAlexのWO-1042からAsk & evidenceを開き、Enable free-text questions with Gemma 3 1Bを展開します。安全なオリジンとWebGPU対応端末で、オンライン中にPrepare Gemma for offline useを実行します。初回のダウンロードや準備には数分かかるため、発表時間に含めません。新しいキャッシュ専用Workerでの読み込みと生成に成功し、Cache-only AI readyになった場合だけ先へ進みます。アプリを開き直した場合はLoad cached Gemmaを使います。実際にブラウザの通信を切り、表示した英語の質問を入力してAsk locallyを押します。表は確認すべきグラフの情報であり、AI回答の文面を保証するものではありません。リソースと根拠のエッジを照合します。モデルがlocate/S-12またはconnections/C-8を提案し、アプリが検証して、Relateの固定クエリで根拠を集め、モデルが要約します。カメラの移動は推論や検索ではありません。余裕があればWhere is S-20?も質問し、このパッケージ内では解決できないことを確認します。存在しない、または権限がないと断定してはいけません。質問だけで点検済みになったり台帳が更新されたりはしません。準備や生成に失敗した場合は明示し、直接検索ボタンを使います。その結果をLLMの推論として紹介してはいけません。クラウド推論エンドポイントは設定しておらず、質問時のfetchはキャッシュだけを許可します。過去のブラウザ試行ではUnable to find a compatible GPUで失敗しており、実際の生成・回答品質・モデルのオフライン再起動は未検証です。
出典：../../../frontend/src/LocalAssistantPanel.tsxのload()/ask()/trace()、../../../frontend/src/assistant.tsのplan()/answer()、../../../frontend/src/assistant-tools.tsのvalidatePlan()/collectEvidence()、../../../frontend/src/assistant.worker.ts、../../verification.mdのGemma 3 1B assistant integration、../../../README.mdのOn-device questions with Gemma 3 1B。図：relate-workflow.drawio「ローカルLLMへの質問」。
目安：83〜103秒。モデル準備済みの状態で手順を説明する想定です。実際の生成には追加時間がかかる可能性があります。対応端末がなければシナリオ案として紹介します。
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
目安：103〜115秒。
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
<p class="caption">実機iPad / Safariの機内モード、Gemmaの推論成功、モデルのオフライン再起動は未検証です。</p>
<p class="caption">REC＋Brickの互換変換とRedfish変換は自動テスト済み。移行後のブラウザ操作は未検証です。</p>
</div>
</div>

<!--
発表メモ：最後はRelateの役割に戻って締めます。これまでのブラウザ検証は移行前のアプリを対象にしています。Chrome DevToolsのOffline機能で通信を遮断しましたが、端末を機内モードにしたわけではありません。Safariでは準備とグラフ操作を検証し、保存・同期の一連のオフライン検証は実施していません。REC＋BrickとRedfishの実装基準76bd1f7ではビルドと自動テスト28件（バックエンド16件、フロントエンド12件）が成功し、変換後の295トリプルは移行前と一致しました。移行後のブラウザ検証や実機Redfish接続まで確認したものではありません。施設と人物はすべて架空です。これは発表用のストーリーであり、録画済み動画ではありません。
出典：../../verification.md、../../PROJECT_CONTEXT.md、../../ontology.md。実装基準：76bd1f7。画面キャプチャの出典は既存READMEの通りで、撮り直していません。
目安：115〜125秒。
-->
