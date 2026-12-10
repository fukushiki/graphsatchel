# GraphSatchel user and technical guide

[Quick start](../README.md) · [Reviewer walkthrough](REVIEWER_GUIDE.md)

## On-device questions with Gemma 3 1B

The optional assistant uses **Google Gemma 3 1B IT**, 4-bit, through `@mlc-ai/web-llm@0.2.89` in a separate Web Worker. The only selectable model is `gemma3-1b-it-q4f16_1-MLC`; no cloud inference endpoint or API key is used. The app does not ship model weights in this source archive.

1. Prepare a work package, then open **View local graph → Ask your portable graph**.
2. On a WebGPU-capable browser and secure origin, choose **Prepare Gemma for offline use** while online. Read the linked [Gemma terms](https://ai.google.dev/gemma/terms). Model assets are downloaded from the MLC distribution on Hugging Face and the MLC runtime repository; allow several hundred MB and a few minutes on first use.
3. Preparation loads and warms the model, terminates its worker, opens a **fresh cache-only worker**, then performs a short generation. Only success enables **Ask locally**. This tests asset reuse; it does not replace a physical airplane-mode restart test.
4. Ask `Where does cable C-10 go?`, then `Where is that server?`. The model proposes a typed read-only tool (`connections`, `locate`, `details`), the app validates its resource against the package, and parameterized Relate neighborhood queries collect bounded multi-hop evidence. Gemma summarizes that evidence; both graph layouts highlight the retrieved edges. Click the evidence resource chips to inspect them.
5. Ask `Where is S-20?`. An unresolved or out-of-package resource must not be treated as nonexistent or permission-denied. The assistant cannot grant physical access, inspect assets or modify observations/inventory.
6. After reopening the app, choose **Load cached Gemma**, which blocks network fetching even if the device is online. Missing/evicted assets fail visibly. The UI offline simulation also disables model preparation. Actual device offline testing is still required.

During questions the AI worker blocks network fetches. Only task-scoped resource names, the current question, the preceding turn's resource context and the retrieved evidence enter the model. Conversation state is memory-only and is cleared when leaving the task. The model can still choose the wrong tool/resource or produce an inaccurate summary: the graph evidence is authoritative and summaries are explicitly labeled AI-generated. Unsupported or ambiguous requests ask for clarification. There is no arbitrary model-generated Cypher execution and no OWL reasoning.

This first version bounds the catalogue to 64 resources, traversal to 8 hops / 32 resources, question length to 500 characters and context to 4K tokens. Oversized inputs or GPU failures are surfaced rather than replaced with a canned successful AI response. **Stop** terminates the worker and releases its GPU resources; graph browsing and inspection remain independent. Preparation status is deliberately separate from the existing **Local graph verified** status.

See [docs/verification.md](verification.md) for tested behavior and remaining device/model-quality validation. Model hosting revisions may change; the runtime package is locked, but production deployments should additionally pin and audit all model artifacts.

## PWA / iPad

- Desktop localhost is a secure context for service workers and OPFS.
- An iPad connecting to your computer’s LAN IP requires a **trusted HTTPS origin**. Plain HTTP over a LAN is not sufficient for the offline browser features. Put this same-origin app behind your normal trusted HTTPS reverse proxy or development tunnel; do not bypass certificate warnings.
- Open Safari, use **Share → Add to Home Screen**, prepare a package online, then test after closing and reopening the installed app in airplane mode. Keep the hostname stable; browser storage is origin-specific.
- Device-level airplane-mode behavior, Safari/iPad OPFS support, storage eviction and home-screen installation need testing on the actual target iPad. This build was verified in desktop Chromium, not on physical iPad hardware.
- Browser storage persistence is requested where supported; it is not guaranteed. Keep an operational procedure for device loss or eviction. Do not clear site data before syncing.
- A second tab cannot hold the same Relate OPFS store concurrently. If a lock error appears, close the other GraphSatchel tab and reopen the task.
- The app caches JavaScript, CSS, the worker and the ~7.2 MB Relate WASM. API requests are never service-worker cached. Updates are user-triggered and disabled while there are pending observations.

## Source map

```text
backend/app.py                 Sessions, scoped export, policy checks, idempotent submission API
backend/seed.py                 Fictional facility generator
backend/inventory.ttl           Authoritative RDF inventory, checked into source
backend/ontology.py             REC/Brick → compatible application projection
backend/ontology.ttl            Documented IT extension vocabulary
backend/redfish.py              Offline Redfish snapshot → candidate RDF adapter
backend/tests/test_workflow.py  Authorization, scope leakage, replay and revocation tests
frontend/src/App.tsx            Manager + technician workflows
frontend/src/GraphView.tsx      Interactive property-graph visualization
frontend/src/graph.worker.ts    Actual Relate WASM, parameterized Cypher, OPFS lifecycle
frontend/src/assistant.worker.ts Gemma inference and cache-only network guard
frontend/src/assistant-tools.ts  Validated read-only multi-hop evidence traversal
frontend/src/LocalAssistantPanel.tsx  Preparation, questions and evidence UI
frontend/src/storage.ts         IndexedDB packages, cached tasks and observation outbox
frontend/vite.config.ts         Offline application-shell precache and PWA manifest
scripts/                       Setup / build-server / test entry points
```

OpenAPI is available at `/docs` while the server is running. API session cookies are HttpOnly and SameSite=Strict. Mutating API calls require the application’s custom same-origin header; CORS is not enabled. Set `FIELDSCOPE_SECURE_COOKIE=1` behind HTTPS. `FIELDSCOPE_DB` controls the server SQLite path (default `backend/data/fieldscope.sqlite`).

## Boundaries of this prototype

- It is a **prepared snapshot workflow**, not live replication or a full offline IAM system. Central permission revocation cannot erase an offline copy. Changed authorization and changed task versions route later evidence into `review_pending`; the demo displays that state but does not implement an approval or inventory-mutation workflow.
- The schema is a deliberate fixed mapping from RDF resources/literals/relationships into Relate nodes and links. It does **not** preserve arbitrary RDF semantics, named graphs, datatype-aware inference, OWL reasoning or SPARQL. Relate is the embedded property-graph engine; the ontology and policies are our application model.
- The central inventory uses REC + Brick with a small IT extension. An optional Redfish snapshot adapter enriches known assets through explicit identity mappings; no live Redfish service is connected. See [the ontology profile](ontology.md).
- Demo rights are server-owned explicit allowlists; the rack-revocation UI and task-assignment API exercise them. There is no general policy editor, identity-provider integration, MDM, device-bound key storage or encrypted local database in this prototype.
- Login shortcuts are public demo identities. Do not expose the demo publicly with private inventory. A production deployment needs real identity, device controls, audit retention and a reviewed policy model.
- Checks and work orders are seeded for the demonstration. No work-order authoring UI, camera evidence, background sync, physical door/rack control or automatic inventory edits are included.
- Browser package stores are retained so older evidence keeps its baseline. Production needs explicit retention and storage-recovery UX.
- No AWS, Neptune, Neo4j server or other paid service is required. Relate is integrated as `@relate/relate-wasm@1.2.0`; its upstream license is Apache-2.0. Other dependencies retain their respective licenses.

## Verification

See [docs/verification.md](verification.md) for the exact automated and browser checks, including limitations. The optional Docker path and physical iPad installation are not represented as tested.

## Whole graph and portable graphs

The manager now opens on **Knowledge graph**: the full inventory represented as 50 resource nodes and 90 relationships. Select **Alex/Sam · visible resources** to show information entitlements, or a work order to highlight its server-extracted package. **Isolate scope** shows only that graph. The cards below compare current extraction previews; identical node topology can still have different property visibility. Use **Floor layout** for the original physical view.

The UI/PWA brand is now GraphSatchel. Existing internal database names, API headers, RDF namespace URIs, demo credentials and storage keys deliberately remain compatible with previously prepared work. The source archive uses `graphsatchel` as its root directory.

### Field graph exploration

For Sam or Alex, open a prepared work order with **View local graph**. Switch between **Hierarchy** (location and containment) and **Network** (node-link graph). Both are read from the task's persisted Relate store and work offline. Select a resource to inspect its permitted context, use the focus control to zoom into its direct connections, or choose **Expand graph**. Relationship labels are shown around the selection; **All relationship labels** reveals the rest.

## Visible evidence and issued-copy audit

- **Sam / Alex:** open a prepared task, then **Ask & evidence**. Select an asset and use **Where is it?**, **What connects to it?**, or **Show recorded details**. These explicit questions execute the real Relate read tools without loading a model. Free-text questions still require Gemma preparation. Answers include an interactive evidence graph, clickable resources and relationships, and **Expand evidence** for full-screen reading.
- **Morgan:** open **Saved copies & graph**. Choose the whole facility or a specific issued copy by assignee, work order, time and ID. The map shows that copy within the full graph; **Show only carried context** removes other resources. A resource picker and full-screen graph make small nodes easier to inspect.
- The issued-copy audit records the immutable exported TTL, exact nodes/links/properties, extraction reasons, inventory/policy versions and hash. Task previews never appear as issued copies. Older packages explicitly say when an extraction reason was not recorded.
- **Issued** and **Device save confirmed** are separate states. Confirmation is sent after local Relate readback and IndexedDB package saving. A failed confirmation is retried via **Sync results**, even with no pending observations. Confirmation is a client report, not device attestation or live monitoring.
- The manager imports the selected graph into a separate manager Relate store for evidence queries. Historical package content is not recomputed from current permissions. Existing receipt and inspection behavior is preserved.


## Start the main interactive demo

The entry page recommends **Alex Rivera** and selects him by default. Choose
**Start Alex’s demo** to inspect Server S-12: read labels, trace both cables,
and query the prepared graph offline. After the field flow, switch to **Morgan
Chen** for scope, device-save confirmation and returned evidence. **Sam Okafor**
remains available as another field assignment. Offline use requires preparation.

## Manager workflow

Morgan's overview has three explicit actions. **Check Alex's scope** opens the
server-computed preview for the assigned server, its location and permitted
connections. The preview explains the handoff: Alex signs in on the field device
and selects **Prepare for offline use**. Previewing or downloading Turtle does
not issue a copy or confirm a device save.

**Check saved copies** opens **Saved copies & graph**. Select an issued copy and
look for **Device save confirmed**. **Read returned results** shows observations
after the technician syncs; read values/notes and investigate mismatches, unable
to verify, or authority-review findings. Results do not automatically change the
inventory. The full facility explorer is expandable below the overview.

## Restarting the demo

Use **Restart demo** on a prepared work-order card or beside **Sync** in the
inspection workspace. It starts a new local attempt at the first check, with
empty verdicts and fields, using the same verified offline graph. Completed and
pending observations from earlier attempts remain in **Sync center**; Sync still
submits all pending events. Restart works offline and survives reload. Only an
unsaved draft needs discard confirmation. It does not issue a new work order,
refresh permissions, or replace the server-issued package.

## Compact inspection workspace

The checklist sits above the current check. On screens at least 1050px wide,
the equipment reference and observation form are side by side; recording controls
stay visible while scrolling through cable results. Smaller screens use a stacked
layout with a sticky save row inside the observation form. Equipment details and
connected context can be expanded below the workspace. Explicit saving still
advances to the next unchecked item.

## Equipment identity references

Alex's first three checks have distinct interactive saved references: enlarge the
front asset tag, pull out the serial plate, or highlight the installed U range.
Values come from the reopened local Relate graph. These schematic views do not
scan equipment or record evidence. Compare them with the physical equipment,
choose a verdict, then press **Save observation** to continue. Missing properties
remain unavailable. Reduced-motion preferences disable the reveal animations.

## Hands-on cable inspection demo

As **Alex**, prepare **WO-1042**, open **Inspection**, select **Trace uplink A**
or **Trace uplink B**, and choose **Start cable check**. Uplink A follows
NIC 1 → C-8 → Port 7. Uplink B uses a blue cable and follows
NIC 2 → C-10 → Port 8. Both support dragging or selecting the remote reference.
For uplink A: Select NIC 1, turn over the cable tag, then drag
the loose connector onto the Port 7 reference (or select the reference with a
click, tap, or keyboard). Selecting another port prompts the user to follow the correct reference
without completing the step. The connector snaps into place and a visual relationship
trace reveals the connection read from the saved Relate graph.

The fictional equipment scenes have their own fixed labels **C-8** and **C-10**, independent of
the inventory graph. The default walkthrough confirms that both the endpoint
references and the cable label match, using a green success comparison.
**Use in observation form** drafts a successful match; it does not save it.
The comparison still reports a mismatch if the saved inventory label differs. **Save observation** uses the existing append-only local outbox,
and **Sync results** returns the explicitly labeled `DEMO SIMULATION` evidence
to Morgan. An unsaved form is replaced only after confirmation. Replay does not
save or delete observations.

This is an interactive CSS 3D schematic, not a live device or a recabling order.
Port 7 on P-3 remains connection context; Alex does not gain permission to inspect
or enter the remote rack. The scene is available only for the compatible assigned
check, with target inspection/physical-access metadata and complete endpoints
in the reopened graph. Legacy packages without that metadata keep the normal
inspection workflow. The original package, Relate graph, and inventory are not
modified. The moving light illustrates a graph relationship, not measured traffic
or link health. Reduced-motion preferences disable the animated reveals.


## Operations workspace

Morgan's Facility overview starts with an operations desk: assigned work, received
observation events, field exceptions (mismatch or unable), and authority-review
receipts. Counts use the current server response, not simulated live telemetry.
The building illustration uses actual inventory floor/rack counts with an
illustrative arrangement. Work rows open the existing server-side scope preview;
previews remain distinct from issued copies and confirmed device saves. Recent
receipts link to Inspection results, and the carried-context entry opens the
existing issued-copy audit. No approval or inventory-write action is added.


## Development and optional Docker

For frontend development, run `npm run dev` at the root, then
`npm --prefix frontend run dev` in a second terminal. Vite proxies `/api` to
port3000. Use the production build served by FastAPI for offline/PWA checks.

`docker compose up --build` is an optional delivery path. Compose binds the
service to localhost and keeps the server DB in a named volume. Docker has not
been executed for this preparation pass; use the verified local setup for review.
