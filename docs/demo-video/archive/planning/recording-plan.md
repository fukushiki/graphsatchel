> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# Submission recording plan

Use Alex / WO-1042 throughout this version. The existing Sam two-minute script
remains a separate storyline. The current ten-slide deck is supporting material;
the video should spend most of its time on application interaction.

The official rules specify a video of up to two minutes. Target **110–115 seconds**
to leave headroom. The [official rules](https://relate.devpost.com/rules) and
[submission checklist](https://relate.devpost.com/) were checked on 2026-12-06.
Submission-language and hosting details still need confirmation. No video is
published or submitted by this production workflow.

## Record as independent clips

| Clip | App action and evidence | Proposed final interval |
| --- | --- | --- |
| Problem | Alex and the disconnected field-work context | 0–8 s |
| Operations | Morgan's full facility, WO-1042 assignment and permitted scope | 8–20 s |
| Destination | Alex opens the work order, Level 02 / A2 / R12 | 20–32 s |
| Offline graph | Local graph verified, disable browser networking, reload, reopen and query the saved graph | 32–52 s |
| Target and uplink | Verify rack position, trace A, select evidence in the local graph | 52–72 s |
| Questions | Conditional Gemma question and retrieved evidence, or explicitly labeled direct query | 72–90 s |
| Return | Save offline, reconnect, sync and show Morgan's one received event | 90–105 s |
| Relate benefit | Local relationships remain queryable without the facility server | 105–115 s |

## Explain what Relate makes possible

Lead with the technician's outcome: **Alex can ask where equipment is and follow
its connections even after losing the network.** Relate persists the permitted
graph in the browser and traverses its relationships locally. Show three actions:
the graph survives reopening, a resource selection executes a local query, and
the returned edges identify NIC 1 / C-8 / P-3 Port 7.

Keep a person icon and name/role visible when the viewpoint changes. Morgan plans
and reviews, Alex inspects a server, and Sam inspects interconnects. This version
uses Morgan and Alex only; do not insert Sam into Alex's assigned work order.

Do not attribute server-side authorization or IndexedDB observation storage to
Relate. REC/Brick describe the source model, GraphSatchel derives the permitted
task scope, and Relate supplies durable local graph storage and queries. This
does not claim other databases cannot support offline applications.

Cut or accelerate disclosed waiting time. Keep enough context around each result
to understand the trigger. A camera move or a static screenshot does not prove a
query, persistence check or network interruption.

## Before recording

- Rebuild and test current source. Use an isolated fictional demo DB/browser
  context so existing work and unsynced observations remain intact.
- Recheck preparation and offline reload/save/sync after the REC/Brick migration;
  existing browser verification predates that migration.
- Keep window size, zoom and framing consistent. Leave room below the app image
  for captions; show English UI labels and exact equipment IDs.
- Track source commit, clip name, actions, connectivity method and result. Use
  browser-level offline emulation honestly if that is the method used.

## Conditional local LLM segment

Use the exact preparation gates and questions in
[the optional scenario](../../../demo-script.md#optional-alex-extension--local-llm-questions).
Verify successful model generation and cache-only reopening on a compatible
device before recording this as a working feature. Prepare model files before
the timed walkthrough.

Ask **Where is S-12?**, then **Where does cable C-8 go?** Inspect the actual
Relate evidence and generated summary. Do not create a synthetic answer overlay.
If the GPU/model path remains unavailable, show direct graph queries and label
the proposed Gemma flow separately. Do not present direct results as inference.

## Ontology explanation

A short diagram can explain REC spaces, Brick equipment, the IT extension and
optional Redfish JSON-to-RDF ingestion. Keep it separate from evidence of live
service access. No live Redfish connection has been verified. The submission's
central demonstrated mechanism is a scoped graph imported, reopened and queried
through Relate WASM / OPFS.

## Final checks

Review the exported MP4 and captions. Check legible IDs, narration pronunciation,
subtitle boundaries and synchronization. Confirm a full-frame-safe crop at the
submission resolution. Verify the saved observation arrives once and retain the
raw recording that establishes it. Export the final language and resolution only
after the competition requirements are confirmed.
