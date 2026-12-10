> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# GraphSatchel — English video story

Measured timeline: 117.77 seconds including the clean closing hold. Voice: macOS Samantha. The rack-position and uplink scenes explain mounting-position labels, the network port and cable labels.

## 0.00–8.33s — Before the server refresh

> Harbor Data Center has separate server rooms for many customers.
> Morgan, the facility manager, is preparing a server refresh.

## 8.33–15.83s — Morgan asks Alex to inspect S-12

> Morgan assigns Alex to inspect server S-12 before replacement.
> Alex must check its rack position and both uplinks.

## 15.83–23.33s — No wireless in the work area

> Wireless communication is not allowed in this work area.
> Alex needs to inspect offline, with no server connection.

## 23.33–35.17s — Carry a graph for one job

> Before entering, Alex prepares work order WO-1042.
> Only information allowed for this job goes onto the device.
> Other customers’ equipment stays outside the package.

## 35.17–45.80s — Ontology to an offline Relate graph

> An ontology links equipment, locations, ports and cables.
> Relate stores the scoped graph on the device.
> Reopening and querying it verifies it is ready offline.

## 45.80–54.50s — Level 02 / Aster compute / R12

> The destination is Level 02, Aster compute, then Rack R12.
> The same local graph drives the location and network views.

## 54.50–64.57s — Find S-12 at 12–13U

> Rack positions are numbered from the bottom.
> S-12 spans positions twelve and thirteen, marked 12U and 13U.
> Alex checks these against the physical server.

## 64.57–79.43s — Trace NIC 1 / C-8 / P-3 Port 7

> Uplink A starts at S-12’s network port, NIC 1.
> C-8 is the cable label Alex checks on the equipment.
> It connects to patch panel P-3, Port 7.
> P-3 is in another rack, R13; the line is schematic.

## 79.43–87.10s — Query the carried graph offline

> Without a network, Relate still queries these relationships.
> Alex can follow the evidence for locations and connections.

## 87.10–98.37s — Ask a local LLM, verify with Relate

> Alex asks a local LLM: Where does cable C-8 go?
> Relate retrieves evidence from the graph on the device.
> The answer identifies both ports, with no cloud inference.

## 98.37–108.07s — Return observations to Morgan

> Alex records observations on the device while offline.
> After reconnecting, they sync for Morgan to review.
> The inventory is not changed automatically.

## 108.07–117.77s — Carry knowledge. Keep inspecting.

> Carry the knowledge for one job. Keep inspecting offline.
> GraphSatchel brings equipment relationships into the field,
> powered by Relate.

## Provenance

The opening is a generated fictional illustration with camera movement. Application views are actual captures, not a continuous screen recording. The local-LLM result was captured after network isolation; see README and docs/verification.md. The closing uses the existing application logo above GraphSatchel; captions disappear for the final one-second hold.
