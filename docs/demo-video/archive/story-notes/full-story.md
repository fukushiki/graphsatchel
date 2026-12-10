> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# GraphSatchel 通し版シナリオ（日本語）

締めの余韻を含め118.77秒。提出上限2分以内で、複数顧客のデータセンター、Morganの準備、Alexの現場点検、報告へつなぎます。

台詞の原本は `briefs/full-ja.json`。時刻は音声生成後のタイムラインに基づきます。

## 実画面の根拠

タブレットのUIはMacのChromeでiPad Mini相当の1024×768を表示して撮影しました。実機iPadの検証とは区別しています。左メニューは通常閉じ、ハンバーガーで開き、閉じるボタンや項目選択で閉じることを確認しました。

ブラウザの通信遮断と再読み込み後、保存済み作業票を開き、Gemmaをキャッシュから起動して質問しました。実際の回答は `C-8 connects S-12-NIC1 and P-3-Port7.` で、Relateの両端の根拠と一致しました。「検証中」という台詞は削除しています。

無線制限は台帳の `networkPolicy: No wireless communication` に由来します。一般的なデータセンターすべての規則とはしていません。

## 0.00–11.60秒：Before the server refresh

人物：Morgan

> ここは、複数のお客様のサーバールームがある、ハーバー・データセンター。
> 施設管理者のモーガンは、交換前の点検を準備しています。

## 11.60–22.97秒：Morgan asks Alex to inspect S-12

人物：Alex

> 技術者のアレックスに、サーバーＳ１２の点検を依頼しました。
> 交換前に、設置位置と２本の配線を台帳と照合します。

## 22.97–33.03秒：No wireless in the work area

人物：Alex

> 作業エリアでは、施設のルールで無線通信を使えません。
> 現場の端末は、オフラインで点検する想定です。

## 33.03–42.47秒：Carry a graph for one job

人物：Alex

> 入室前に、作業票と権限に合う情報だけを端末へ。
> ほかのお客様の設備情報は含めません。

## 42.47–51.40秒：Ontology to an offline Relate graph

人物：Alex

> 設備と場所、配線を結ぶオントロジー。
> そのグラフをRelateに保存し、開き直して確認します。

画面補足：Ontology: REC + Brick + IT extension / equipment, locations and connections.

## 51.40–58.53秒：Level 02 / Aster compute / R12

人物：Alex

> 作業票が示す目的地は、２階。
> アスター・コンピュートの、ラックＲ１２です。

## 58.53–69.07秒：Find S-12 at 12–13U

人物：Alex

> Ｓ１２は、ラックのＵ番号で１２番と１３番にまたがっています。
> 実機と見比べ、搭載位置を確認します。

画面補足：Rack R12 / U positions 12 and 13. Verify the installed position against the physical label.

## 69.07–77.40秒：Trace NIC 1 / C-8 / P-3 Port 7

人物：Alex

> アップリンクＡは、ＮＩＣ１からケーブルＣ８へ。
> 別ラックのＰ３、ポート７につながります。

## 77.40–86.97秒：Query the carried graph offline

人物：Alex

> 通信が切れても、Relateは端末内で関係を検索。
> 場所と配線の根拠を、その場でたどれます。

## 86.97–98.30秒：Ask a local LLM, verify with Relate

人物：Alex

> ローカルLLMに、ケーブルＣ８の接続先を質問。
> Relateが根拠を検索し、両端のポートを示す回答が返ります。

## 98.30–107.53秒：Return observations to Morgan

人物：Morgan

> アレックスは、点検結果を端末に記録。
> 再接続後に同期し、モーガンが証拠を確認します。

画面補足：Record offline. Sync after reconnecting. Morgan reviews the evidence.

## 107.53–118.77秒：Carry knowledge. Keep inspecting.

人物：Alex

> 必要な知識を持ち運び、通信なしで点検を続ける。
> グラフサッチェルは、Relateで設備のつながりを現場へ。

## 冒頭の演出と表記

冒頭は生成したデータセンターのイラストにカメラの寄りとMorganの作業カードを加えたアニメーションです。実施設や実人物の映像ではありません。人物自体の動作を撮影した動画ではなく、静止画をアニメーション化しています。制作・検証注記は動画に載せず、ここに記録しています。機器名にはケーブル・ポート・ラック・サーバーのアイコンを添えています。

最後の場面は、既存アプリのロゴを中央に、その下にGraphSatchelを置く締め画面です。発話後は字幕を消して約1秒静止します。
