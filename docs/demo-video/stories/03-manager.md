# Try it yourself · Morgan Chen — current script

日本語音声版と英語版の動画は [最新版一覧](../out/index.html) から開けます。以下の時刻は英語版の台本です。日本語版は発話に合わせて章の時刻を調整しています。

Duration: 111.767s. English narration; Japanese subtitle translation below each sentence.

[Movies](../out/index.html) · [Production notes](../launch-media.md)

## 00:00.00 / Follow the three-step workflow

Action: **Enter as Morgan**

The manager’s view of Alex’s visit

At the entry page, choose Morgan Chen, then Enter as Morgan.

入口でMorgan Chenを選び、「Enter as Morgan」を押します。

You are the facility manager overseeing Alex's inspection of Server S twelve.

あなたは、AlexのサーバーS-12点検を見守る設備管理者です。

## 00:08.77 / Follow the three-step workflow

Action: **Scope · Saved copy · Results**

Three actions, before and after the visit

The overview gives you three actions: check what Alex can take, confirm that the device saved its copy, and read the results after sync.

管理者の操作は3つ。持ち出し範囲を確認し、端末への保存を確かめ、同期後の結果を読みます。

Start with the first card.

最初のカードから始めましょう。

## 00:18.30 / Check what Alex can take

Action: **Check Alex’s scope**

WO-1042 · Assigned Server S-12

Choose Check Alex's scope.

「Check Alex’s scope」を選びます。

The server derives this preview from Alex's work order and permissions.

サーバー側が、Alexの作業指示と権限からプレビューを作ります。

It includes the assigned server, its location, ports, cables, and permitted connection context, rather than the whole facility.

施設全体ではなく、対象サーバーと場所、ポート、ケーブル、許可された接続先の情報が含まれます。

## 00:32.27 / Inspect the portable equipment model

Action: **Inspect extracted Turtle**

Ontology subset · Relationships preserved

Open Inspect extracted Turtle to see the actual R D F export.

「Inspect extracted Turtle」を開くと、実際のRDF出力を確認できます。

This is the portable part of the equipment ontology.

これが、設備オントロジーのうち持ち出す部分です。

The current prototype uses server-side extraction rules; the preview is not a language-model-generated graph.

現在の試作はサーバー側の抽出ルールを使います。言語モデルが生成したグラフではありません。

## 00:45.33 / The technician saves the copy

Action: **Check saved copies**

Previewing does not issue or save a copy.

Next, open Check saved copies.

次に「Check saved copies」を開きます。

A preview alone does not issue a package or prove a device save.

プレビューしただけでは、パッケージの発行や端末への保存確認にはなりません。

Alex must sign in on the field device, open the work order, and choose Prepare for offline use.

Alexが現場端末でログインし、作業指示を開いて「Prepare for offline use」を選ぶ必要があります。

If no copies exist yet, this page explains that next step.

まだコピーがない場合は、この画面が次の手順を案内します。

## 01:01.20 / Confirm the device save

Action: **Refresh · Select Alex’s copy**

Look for Device save confirmed.

After Alex prepares the work, refresh the issued copies and select Alex's copy for work order ten forty-two.

Alexの準備が終わったら一覧を更新し、作業指示WO-1042のAlexのコピーを選びます。

Look for Device save confirmed.

「Device save confirmed」を確認します。

The device reported successful local graph readback; this is a preparation confirmation, not live tracking of an offline technician.

端末がローカルグラフの読み出し成功を報告した状態です。オフライン中の作業者を追跡する表示ではありません。

## 01:17.17 / See exactly what was carried

Action: **Show only carried context**

Inspect the historical issued copy.

Choose Show only carried context to focus on the equipment and relationships in that issued copy.

「Show only carried context」で、発行済みコピーに含まれる設備と関係へ絞ります。

You can inspect its recorded properties and scope reasons.

保存されたプロパティや、その設備を含めた理由も確認できます。

This historical record shows what was issued, even if permissions later change.

あとから権限が変わっても、この履歴で発行時の内容を確認できます。

## 01:30.03 / Read the returned findings

Action: **Inspection results · Refresh**

Received evidence is separate from inventory.

After Alex reconnects and syncs, open Inspection results and refresh.

Alexが再接続して同期したら、「Inspection results」を開き、更新します。

Read each reported value and its notes.

実際の値とメモを1件ずつ読みます。

This walkthrough returns five successful checks, with the cable exercises explicitly labeled as simulations.

この手順では5件とも一致です。ケーブル操作はシミュレーションと明示されています。

In other cases, start with mismatches, unreadable checks, or authority reviews.

不一致、確認できなかった項目、権限変更による要レビューがあれば、そこから確認します。

Receiving evidence does not automatically edit the inventory.

結果を受け取っただけで、設備台帳が自動変更されることはありません。

