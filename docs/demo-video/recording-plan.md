# Submission recording plan

Use Alex / WO-1042 throughout this version. The existing Sam two-minute script
remains a separate storyline. The current ten-slide deck is supporting material;
the video should spend most of its time on application interaction.

The proposed final length is two minutes, pending the competition's actual time,
language and hosting requirements. Do not submit or publish until those are known.

## Record as independent clips

| Clip | App action and evidence | Proposed final interval |
| --- | --- | --- |
| Problem | Brief title and disconnected field-work context | 0–10 s |
| Operations | Morgan's full facility and assigned WO-1042 context, then scope preview | 10–25 s |
| Destination | Alex opens the prepared work order, building intro ends at Level 02 / A2 / R12 | 25–40 s |
| Offline graph | Prepare, show Local graph verified, disable browser networking, reload and reopen the saved package | 40–60 s |
| Target and uplink | Verify rack position, trace A and optionally B, select evidence in the local graph | 60–80 s |
| Questions | Conditional Gemma questions and retrieved evidence, after model preparation | 80–100 s |
| Return | Save an observation offline, reconnect, sync and show Morgan's one received event | 100–120 s |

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
[the optional scenario](../demo-script.md#optional-alex-extension--local-llm-questions).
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
