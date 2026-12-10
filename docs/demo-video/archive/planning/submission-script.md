> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# Alex submission script: target 115 seconds

Planned narration and recording cues, not a transcript of completed recording.
The [official maximum is two minutes](https://relate.devpost.com/rules).
Keep Morgan and Alex's person icons, names and roles consistent across shots.
Sam has a separate assignment and does not appear in this Alex story.

## 0–8 seconds: the field problem

**Picture:** Alex and his WO-1042 destination. English UI and fictional-data label.

**Voice:** Alex needs to inspect a server before replacement. In this part of the
data center, he must work without a network connection.

## 8–20 seconds: prepare what he can carry

**Picture:** Morgan's whole-facility view, then the permitted task scope. Brief
illustration of a task graph entering Alex's device.

**Voice:** Morgan assigns the work. GraphSatchel uses the task and Alex's
permissions to select the equipment, locations and connections he needs.
Alex carries that graph on his device.

## 20–32 seconds: explain the destination

**Picture:** Alex's prepared inspection. Building, Level 02, Aster compute, R12.

**Voice:** The building view takes him to Level Two, Aster compute, Rack R12.
His target is Server S-12. Other customers' unrelated infrastructure stays
outside the package.

## 32–52 seconds: demonstrate the Relate benefit

**Picture:** Show preparation verification. Disable browser networking with the
method visible, reload the app and reopen the saved graph. Select S-12 and show
its local location evidence. Label any accelerated waiting time.

**Voice:** Relate stores the permitted graph in the browser. We close and reopen
it to verify persistence. Now disconnect and reload. Alex can still query the
saved relationships locally, without contacting the facility server.

## 52–72 seconds: use relationships to inspect

**Picture:** Rack front, then uplink A and its evidence path. Keep IDs legible.

**Voice:** S-12 occupies twelve and thirteen U. Follow its first network port
through cable C-8 to P-3, Port Seven. Relate retrieves the connected records;
the schematic helps Alex compare them with the equipment in front of him.

## 72–90 seconds: questions backed by evidence

**Picture:** Conditional on successful model validation, ask Where does cable
C-8 go? Show the actual tool/evidence result and generated summary. Otherwise,
use the direct What connects to it? button and the alternate narration.

**Voice, only after successful model validation:** Alex can also ask Gemma a
question on the device. The app validates its tool choice, Relate retrieves the
local evidence, and Gemma summarizes it. Alex checks the evidence graph.

**Alternate voice if AI remains unavailable:** Alex selects a resource and asks
what connects to it. The app queries Relate directly and shows the supporting
ports and cable. Free-text local AI remains a separate, unverified scenario.

## 90–105 seconds: return evidence

**Picture:** Save a uniquely identified offline observation, reconnect and sync.
Show Morgan receiving the same event once. Preserve the uncut source recording.

**Voice:** Alex saves his observation offline. Back online, he syncs it for
Morgan's review. The inventory baseline stays unchanged, and the record remains
pending until the server acknowledges receipt.

## 105–115 seconds: close on the user outcome

**Picture:** Alex's device with the graph and a short location/connection excerpt.
Optional small REC/Brick model caption. Keep Redfish outside the main proof shot.

**Voice:** With Relate, the graph Alex carries stays queryable in the field.
He can find equipment and trace its connections even when the network is gone.

## Production boundaries

Rehearse against actual voice duration before locking cuts; the intervals are
targets. Do not claim this playback, network isolation or model inference has
been recorded merely because the narration exists. Relate supplies local graph
persistence and queries. The server derives scope, IndexedDB stores observations,
and REC/Brick describe the source model. Redfish is an optional snapshot adapter,
not a verified live service in this demo.
