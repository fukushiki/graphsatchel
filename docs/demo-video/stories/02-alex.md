# Try it yourself · Alex Rivera — current script

日本語音声版と英語版の動画は [最新版一覧](../out/index.html) から開けます。以下の時刻は英語版の台本です。日本語版は発話に合わせて章の時刻を調整しています。

Duration: 225.367s. English narration; Japanese subtitle translation below each sentence.

[Movies](../out/index.html) · [Production notes](../launch-media.md)

## 00:00.00 / Start with Alex

Action: **Start Alex’s demo**

Alex is the main interactive demo.

Start at the entry page and choose Start Alex's demo.

入口で「Start Alex’s demo」を選びます。

You are Alex Rivera, the technician checking Server S twelve before its refresh.

あなたは作業者のAlex Rivera。更新前のサーバーS-12を点検します。

## 00:08.30 / Start with Alex

Action: **Open the work order**

WO-1042 · Server S-12 · Five checks

Open Prepare work.

「Prepare work」を開きます。

This work order contains five checks: the asset tag, serial number, rack position, and two uplinks.

作業指示には、資産タグ、シリアル番号、ラック位置、2本のアップリンクの計5項目があります。

## 00:16.53 / Prepare before you disconnect

Action: **Prepare for offline use**

Wait for Local graph verified.

While connected, choose Prepare for offline use.

通信できるうちに「Prepare for offline use」を選びます。

The server selects the equipment context allowed for this work order.

サーバー側で、この作業と権限に合う設備情報を切り出します。

Wait for Local graph verified: the saved graph has been reopened and read from the local Relate engine.

「Local graph verified」を待ちます。保存したグラフを端末内のRelateで開き直し、読み出せた状態です。

## 00:28.93 / Reopen without a network

Action: **Simulate offline · Reopen**

Same browser · Same saved work

Choose Simulate offline, reload the page, and open the inspection again.

「Simulate offline」を選び、ページを再読み込みして点検を開き直します。

In this recording, browser networking is also disabled.

この収録では、ブラウザー側の通信も無効にしています。

The prepared graph stays on this device; you do not need to return online to look up the server's connections.

準備したグラフは端末に残るので、接続先を調べるためにオンラインへ戻る必要はありません。

## 00:42.93 / Check the asset tag

Action: **Magnify asset tag**

Saved reference: INV-S-12

Select Verify asset tag, then magnify the front label.

「Verify asset tag」を選び、前面ラベルを拡大します。

This is the saved inventory reference, not a live camera reading.

これは保存済みの台帳の参照値で、カメラが読み取った値ではありません。

Compare it with the label on the equipment you are inspecting.

点検する実機のラベルと照らし合わせます。

## 00:53.83 / Check the asset tag

Action: **Matches → Save observation**

Saving opens the next unchecked item.

In this fictional walkthrough, the tag matches.

この架空の点検では、タグが一致しています。

Enter the observed value, choose Matches, and press Save observation.

実際の値を入力し、「Matches」から「Save observation」を押します。

Choosing a verdict alone does not save.

判定を選ぶだけでは保存されません。

Saving opens the next unchecked item.

保存すると、次の未確認項目が開きます。

## 01:06.23 / Pull out the serial reference

Action: **Pull out serial plate**

Saved serial: AX-012

For Verify serial number, pull out the identification plate.

「Verify serial number」では、識別用の銘板を引き出します。

The enlarged reference shows serial A X zero one two, together with the server and model.

拡大した参照には、シリアルAX-012とサーバー名、機種が表示されます。

These values are read from the saved graph.

これらの値は、保存済みグラフから読み出しています。

## 01:17.80 / Pull out the serial reference

Action: **Record the serial check**

Use Mismatch or Unable to verify when needed.

Record what you found and save.

確認した内容を記録して保存します。

If the physical value differs, choose Mismatch and describe it.

実物の値が違う場合は「Mismatch」を選び、内容を記載します。

If you cannot read it, choose Unable to verify.

読めない場合は「Unable to verify」を選びます。

The inventory baseline remains unchanged.

設備台帳の元の値は変更されません。

## 01:29.33 / Locate the installed U range

Action: **Highlight saved rack position**

Rack R12 · 12–13U

For Verify rack position, highlight the saved location.

「Verify rack position」で、保存されている搭載位置をハイライトします。

Server S twelve occupies rack positions twelve and thirteen in Rack R twelve.

サーバーS-12は、ラックR12の12〜13Uに搭載されています。

Compare that highlighted range with the physical rack markings.

光っている範囲と、実際のラックの目盛りを照合します。

## 01:41.00 / Locate the installed U range

Action: **Save the position check**

Continue to Trace uplink A.

Choose the appropriate verdict and save the observation.

適切な判定を選び、確認結果を保存します。

The next check is Trace uplink A.

次は「Trace uplink A」です。

## 01:46.50 / Trace uplink A

Action: **NIC 1 · Turn the cable tag**

Fictional equipment · Cable C-8

Start the cable check, select N I C one on the server rear, and turn the cable tag.

ケーブル確認を開始し、サーバー背面のNIC 1を選び、タグをめくります。

The fictional tag reads C eight.

架空のタグにはC-8と書かれています。

This exercise is clearly labeled as a demo.

この操作はデモとして明示されています。

## 01:56.83 / Trace uplink A

Action: **Drag to Port 7**

Server port → Cable → Patch-panel port

Drag the loose connector onto the Port seven reference, or select that port.

ケーブル端をPort 7の参照へドラッグするか、そのポートを選びます。

The light traces the saved relationship to Patch panel P three.

光が、パッチパネルP-3までの保存済みの関係をたどります。

This joins endpoint references; it does not perform physical recabling.

端点の参照を対応づける操作です。実機の配線変更は行いません。

## 02:09.17 / Trace uplink A

Action: **Use in form → Save**

C-8 matches the saved connection.

The cable label and saved connection match.

ケーブルラベルと保存済みの接続が一致しています。

Choose Use in observation form, then Save observation.

「Use in observation form」から「Save observation」を押します。

The evidence is marked as a demo simulation and kept in the local outbox.

証跡にはデモシミュレーションと記され、端末内の送信待ちに保存されます。

## 02:19.63 / Trace uplink B

Action: **NIC 2 · Read C-10**

A separate check with a blue cable

Uplink B is a separate check.

アップリンクBは、別の確認項目です。

Select N I C two and turn the tag on the blue cable.

NIC 2を選び、青いケーブルのタグをめくります。

This time the label is C ten.

今度のラベルはC-10です。

## 02:27.27 / Trace uplink B

Action: **Drag to Port 8**

Patch panel P-3 · Port 8

Join the cable end to Port eight on Patch panel P three.

ケーブル端を、パッチパネルP-3のPort 8へ対応づけます。

The saved-reference panel names the inspection port, cable label, and destination separately.

保存済みの参照欄には、確認するポート、ケーブルラベル、接続先が分けて表示されます。

The remote destination remains context only.

離れた接続先は、あくまで参照情報です。

## 02:39.10 / Trace uplink B

Action: **Save the fifth check**

All five checks saved on this device

Use the successful result in the form, then save.

一致した結果をフォームへ入れ、保存します。

All five checks are now recorded on this device.

これで5項目すべてを端末へ記録できました。

They still need to be synced before the manager can read them.

管理者が読むには、さらに同期が必要です。

## 02:48.47 / Explore the graph you carried

Action: **Local graph · Expand graph**

Read actual relationships from local Relate.

Open Local graph and expand the view.

「Local graph」を開き、表示を拡大します。

The hierarchy shows where equipment belongs, while the network shows how it connects.

階層図は設備がどこに属するか、ネットワーク図はどうつながるかを示します。

Select a cable to follow the actual relationships read from local Relate.

ケーブルを選ぶと、端末内のRelateから読み出した関係をたどれます。

## 02:59.53 / Explore the graph you carried

Action: **What connects to it?**

Direct graph questions · No model download required

Open Ask and evidence and choose What connects to it.

「Ask & evidence」で「What connects to it?」を選びます。

This direct question runs against the prepared graph without a language model.

この直接質問は、言語モデルを使わず、準備済みグラフに問い合わせます。

It works offline and shows the relationships supporting the answer.

オフラインでも動作し、回答の根拠となる関係を表示します。

## 03:10.00 / Bring the evidence back

Action: **Open Sync center**

Five observations awaiting a server receipt

Open Sync center.

「Sync center」を開きます。

The five observations are pending, including the two explicitly labeled cable simulations.

5件が送信待ちです。2件のケーブル確認には、シミュレーションと明記されています。

Saving on the device is separate from submitting to the manager.

端末への保存と、管理者への提出は別の段階です。

## 03:20.10 / Bring the evidence back

Action: **Reconnect · Sync results**

Outbox clears only after server receipts.

When connected again, choose Sync results.

通信が戻ったら「Sync results」を選びます。

Each event stays pending until the server returns its receipt.

各イベントは、サーバーから受領確認が返るまで送信待ちに残ります。

Here the count falls from five to zero, and Morgan can now read the returned findings.

ここでは5件から0件になり、Morganが戻ってきた結果を読めるようになります。

## 03:31.43 / Run the demo again

Action: **Restart demo**

Fresh checklist · Previous evidence kept

To repeat the walkthrough, return to My work orders and choose Restart demo.

繰り返し試すときは「My work orders」へ戻り、「Restart demo」を選びます。

The checklist starts again at zero of five, while previous saved observations and receipts are kept.

チェックリストは0/5に戻りますが、過去の保存記録と受領確認は残ります。

Continue with the manager video to see the other side of the handoff.

管理者編へ進むと、情報を渡し、結果を受け取る側の操作が分かります。

