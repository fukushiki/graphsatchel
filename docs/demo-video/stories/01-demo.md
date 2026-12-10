# Demo movie — current narration

日本語音声版と英語版の動画は [最新版一覧](../out/index.html) から開けます。以下の時刻は英語版の台本です。日本語版は発話に合わせて章の時刻を調整しています。

One script is shared by the calm and energetic variants (96.700s). Narration and timing are unchanged from English v2.

[Movies](../out/index.html) · [Production notes](../launch-media.md)

## 00:00.00 / GraphSatchel

## 00:03.00 / Bring the right equipment knowledge to the field

**00:03.33** — Morgan, the manager, asks Alex to inspect a server.

管理者が、作業者にサーバーの点検を依頼しました。

**00:06.93** — Alex needs the right equipment knowledge in a disconnected work area.

通信できない現場へ、必要な設備情報を持っていきます。

## 00:11.00 / Keep inspecting, even without a connection

**00:11.33** — In this facility, wireless communication is not allowed in the work area.

この施設の作業エリアでは、ルールで無線通信を使えません。

**00:15.20** — Alex cannot reach the central system to look up a connection.

配線の接続先を調べたくても、中央の管理システムにアクセスできません。

**00:18.77** — Carrying the equipment model means checking on site, without walking back to get online.

設備の知識を端末に持っていけば、確認のために戻らず、その場で点検を進められます。

## 00:23.87 / Start with the manager’s equipment ontology

**00:24.20** — The source is the manager's equipment ontology: a model of the whole facility.

持ち出す元は、管理者側の設備オントロジーです。

**00:28.30** — It describes equipment types, properties, and relationships, including location, components, and connections.

ここには、施設全体の設備と、場所や接続の関係があります。

**00:35.43** — But looking at everything, which part does this job actually need?

全体の関係図では、今回の作業に必要なのはどこか、迷ってしまいます。

**00:39.23** — Alex carries only a relevant part of this whole.

持ち出すのは、この全体の一部です。

## 00:42.43 / Extract the assigned equipment and its relationships

**00:42.77** — For this job, GraphSatchel extracts the assigned server, its location, ports, cables, and connection context.

施設全体から、担当するサーバーと、その場所や配線の関係を切り出します。

**00:49.97** — The scope is determined by the work order and permissions, with the relationships kept intact.

作業と権限に合う範囲を、関係を保ったまま端末へ持ち出します。

## 00:55.30 / Save in Relate. Read locally.

**00:55.63** — That scoped equipment model is saved in Relate on Alex's device.

この設備モデルを、端末内のRelateに保存します。

**00:58.97** — Even without a network, Alex can read the equipment information and follow its relationships locally.

通信がなくても、持ち出した設備と関係をローカルで参照できます。

## 01:04.73 / Which rack? Which position?

**01:05.07** — Where is this server installed?

現場でまず調べたいのは、このサーバーがどこにあるか。

**01:06.67** — Follow the location relationships to find its rack and rack position.

設置場所の関係をたどり、機器棚と、その中の搭載位置を確認します。

## 01:10.93 / Where does the other end of this cable go?

**01:11.27** — Where does this cable lead?

次は、このサーバーのケーブルが、どこにつながっているか。

**01:12.67** — Follow the server's port, then the cable.

差し込み口であるポートから、ケーブルをたどります。

**01:15.43** — Find the patch panel and its port, using only the device.

その先の接続パネルと、つながるポートまで、端末だけで確認できます。

## 01:19.37 / The same equipment relationships, available locally

**01:19.70** — These ontology-based equipment relationships are read back from the local Relate engine.

ローカルでも、オントロジーに基づく設備同士の関係を参照できます。

**01:24.07** — The matching numbers and colors link the server, cable, and patch panel in the diagram to the actual local view.

対応する番号と色で、図のサーバー・ケーブル・接続パネルと、実際のローカル画面を結びます。

## 01:30.73 / GraphSatchel

**01:31.07** — Bring equipment knowledge to the field.

必要な設備の知識を、現場へ。

**01:32.97** — With GraphSatchel, take its connections wherever you go.

GraphSatchelなら、そのつながりごと、どこへでも持ち歩けます。

