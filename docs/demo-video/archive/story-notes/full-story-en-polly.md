> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# GraphSatchel — English Polly narration

Timeline: 118.07 seconds. Amazon Polly / Danielle / generative / us-east-1. 24 kHz source speech, pitch-preserving 1.10× local tempo adjustment. Captions retain the exact source text. The earlier Samantha MP4 and subtitles remain separate.

## 0.00–8.13s — Before the server refresh

> Harbor Data Center has separate server rooms for many customers.
> Morgan, the facility manager, is preparing a server refresh.

## 8.13–15.63s — Morgan asks Alex to inspect S-12

> Morgan assigns Alex to inspect server S-12 before replacement.
> Alex must check its rack position and both uplinks.

## 15.63–22.50s — No wireless in the work area

> Wireless communication is not allowed in this work area.
> Alex needs to inspect offline, with no server connection.

## 22.50–33.97s — Carry a graph for one job

> Before entering, Alex prepares work order WO-1042.
> Only information allowed for this job goes onto the device.
> Other customers’ equipment stays outside the package.

## 33.97–45.60s — Ontology to an offline Relate graph

> An ontology links equipment, locations, ports and cables.
> Relate stores the scoped graph on the device.
> Reopening and querying it verifies it is ready offline.

## 45.60–54.43s — Level 02 / Aster compute / R12

> The destination is Level 02, Aster compute, then Rack R12.
> The same local graph drives the location and network views.

## 54.43–65.13s — Find S-12 at 12–13U

> Rack positions are numbered from the bottom.
> S-12 spans positions twelve and thirteen, marked 12U and 13U.
> Alex checks these against the physical server.

## 65.13–80.73s — Trace NIC 1 / C-8 / P-3 Port 7

> Uplink A starts at S-12’s network port, NIC 1.
> C-8 is the cable label Alex checks on the equipment.
> It connects to patch panel P-3, Port 7.
> P-3 is in another rack, R13; the line is schematic.

## 80.73–87.93s — Query the carried graph offline

> Without a network, Relate still queries these relationships.
> Alex can follow the evidence for locations and connections.

## 87.93–99.17s — Ask a local LLM, verify with Relate

> Alex asks a local LLM: Where does cable C-8 go?
> Relate retrieves evidence from the graph on the device.
> The answer identifies both ports, with no cloud inference.

## 99.17–108.37s — Return observations to Morgan

> Alex records observations on the device while offline.
> After reconnecting, they sync for Morgan to review.
> The inventory is not changed automatically.

## 108.37–118.07s — Carry knowledge. Keep inspecting.

> Carry the knowledge for one job. Keep inspecting offline.
> GraphSatchel brings equipment relationships into the field,
> powered by Relate.

