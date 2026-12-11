# Verification record

Current delivery preparation (2026-12-11): see the final dated section below.
The older entries are chronological evidence, not the current test counts.

Build date: 2026-11-24 (Japan time).

## Automated checks

- TypeScript type check: passed (`tsc -b`).
- Vite production build and Workbox precache: passed. WASM and dedicated worker included in the offline asset set.
- Fresh setup via `npm run setup`: passed in an isolated Python virtual environment.
- Backend tests: **8 passed**, including in that fresh virtual environment.
  - Session enforcement and required same-origin application header.
  - Dynamic task-based graph extraction, forbidden IDs absent from TTL, no dangling unauthorized edges, context-only property projection.
  - Different users' tasks/packages cannot be read or submitted across accounts.
  - Idempotent receipts, rejection of conflicting replay, original inventory unchanged.
  - Rack revocation blocks new packages; old evidence is retained with review required.
  - A batch conflict rolls back earlier inserts in that batch.
  - Cross-tab actor/session mismatch returns a conflict before returning task data.
- Real Relate 1.2.0 WASM engine smoke check: parameterized node creation, link creation, resource reads and neighborhood queries passed. No fake graph-engine implementation is used.
- `npm audit --omit=dev --audit-level=high`: zero reported runtime dependency vulnerabilities at verification time. This is not a full security audit.

## Desktop Chromium walkthrough

1. Signed in through the three-role demo entry flow as Morgan and Alex.
2. Loaded the manager’s floor explorer with Aster and Boreal suites, R12/R14/R21 and server inventory.
3. Previewed WO-1042's server-extracted graph: **15 resources, 16 relationships**. Inspected the allowed resource list.
4. Prepared Alex's work package; Relate imported into OPFS, closed, reopened and passed the count check. UI showed **Local graph verified**.
5. Turned on the clearly labeled offline simulation and reloaded. The prepared work returned from local storage.
6. Saved an asset-tag mismatch in IndexedDB with API requests blocked.
7. **Stopped the FastAPI preview server**, then reloaded the browser. The service-worker-cached app opened, the OPFS graph was queried successfully, and the earlier observation was still present.
8. With the server still stopped, navigated local connections and saved a serial-number observation.
9. Restarted the server, reconnected and synced. Both events received **Submitted** receipts and the pending count reached zero.
10. Applied a prompted service-worker update after the pending count reached zero. Previously saved packages and observations remained available.
11. Saved a third observation, switched to Morgan and revoked Alex’s R12 grant through the UI.
12. Signed back in as Alex. The cached task remained available and showed **Access review required**. Sync preserved the new evidence with **Review required**.
13. Morgan’s inspection results showed the two ordinary receipts and the review-required receipt, separately from inventory.

Browser date/time strings use the browser’s locale/timezone; displayed timestamps in the test environment were UTC.

## Not yet verified

- Physical iPad Safari / Add to Home Screen installation / actual airplane-mode restart on that device.
- Tablet-size browser emulation, accessibility audit, load testing or multiple real devices.
- Optional Docker build/run path and external HTTPS/public deployment.
- Storage eviction, sudden device power loss, corrupted OPFS files or interrupted writes at every possible instruction boundary.
- Production identity, encryption, managed-device revocation or a general enterprise policy engine (not implemented in this prototype).

The offline proof above stops the application server; it is stronger than the UI-only simulation, but it is not a claim that every browser/network environment has been tested.

## GraphSatchel graph explorer update

- The manager's primary view is now the complete node-link graph: 50 resources and 90 RDF relationships, including explicit Customer and Operator resources.
- The physical floor view remains a secondary tab. The chosen GraphSatchel name and generated satchel icon appear in the app shell and PWA metadata.
- Added a stable force-based layout, resource-type legend, relationship labels, resource selection/search, and zoom controls. Scope highlighting keeps the whole graph's positions stable; isolation removes out-of-scope nodes.
- Browser checked: Alex's information-visibility overlay contains 16 resources / 17 relationships, with 34 other resources dimmed. WO-1042 contains 15 resources / 16 relationships. Isolating that work package produces exactly 15 rendered nodes, with neither S-14 nor R14 present.
- Package comparison cards use actual server scope previews. Their targets are highlighted; structurally identical task graphs may still have different property visibility.
- An isolated task's property inspector uses its server-projected graph, while the whole-graph inspector retains manager visibility.
- Existing seven authorization and submission tests still pass with the expanded central RDF graph. PWA production build and TypeScript checks pass.

## Readable resource names

The graph, task targets, scope badges and asset inspectors now pair resource IDs with their type: `Rack R13`, `Server S-12`, `Patch panel P-3`, and `Cable C-8`. Selection adds a short plain-English definition and an ancestor path derived from the displayed graph. For Rack R13 the path is `Harbor Data Center → Level 01 → Shared interconnect (A1) → Rack R13`. Inspector relationship text is directional (`Contains` versus `Located in`, `Has component` versus `Component of`); underlying RDF keys and local identifiers remain unchanged.

## Technician graph views

- Prepared work-order cards now expose separate `View local graph` and `Open inspection` actions. Unprepared work shows `Prepare work`.
- Sam and other technicians can switch the same local Relate graph between `Hierarchy` and `Network`. Selecting a resource updates the shared asset-context inspector. The graph uses a wider layout with the checklist hidden while exploring.
- Browser verified as Sam: WO-1043 reopens its persisted graph with 15 resources / 16 relationships. Both layouts render the same authorized resource set; S-14, R14, S-20 and C-99 are absent. Selecting Server S-12 exposes its context and location without its full inventory properties.
- Production build / TypeScript and all seven backend tests passed.
- With Sam’s offline simulation enabled and the page reloaded, both Hierarchy and Network reopened the persisted package with 15 nodes / 16 relationships. This addition used UI simulation, not a new server-stop or physical-iPad test.

## Hierarchy routing readability

- Hierarchy nodes align to their containment branches. Every relationship has a distinct endpoint, with ports placed toward their actual neighboring column; Bézier curves replace looping shared orthogonal trunks. RDF edge directions remain unchanged.
- Selected-resource edges are highlighted and labeled; other edges are muted. `All relationship labels` is optional. Cable cross-links may still cross where the topology requires it.
- Both local layouts offer `Expand graph` and a `Focus selected resource` control. Fit View restores the full package.
- Browser verified in Sam’s WO-1043 hierarchy: expanded view separates the two floor branches and distinct connection anchors. Focus selected resource zooms to Patch panel P-3, Rack R13 and ports 7/8 with legible, non-overlapping local relationship labels.

## Project showcase and matching movie story

- Added the English `/story.html` showcase, available without login and linked from the app entry screen and both role sidebars. It presents the value proposition, Sam / WO-1043 story, ontology relationships, implemented system architecture and interactive-demo steps. Detailed limitations and AI assistance are expandable.
- The hero graphic is explicitly an illustrative excerpt, not a live query result. Its relationships match the fictional panel/port/cable/server topology.
- Replaced the three-minute Alex script with a two-minute Sam storyboard (204 voiceover words) matching the page. No movie has been recorded.
- Build and seven backend tests pass. Workbox now precaches 13 assets including the showcase HTML. Desktop browser review checked the hero, story and architecture sections; a tablet or phone browser was not emulated.

## Gemma 3 1B assistant integration — 2026-11-24

- Added the real `@mlc-ai/web-llm@0.2.89` engine, pinned to Google's `gemma3-1b-it-q4f16_1-MLC`. No alternate model, paid API, cloud-inference proxy or canned successful AI answer is configured.
- Added a separate AI worker, online preparation, fresh-worker cache-only reload + short-generation check, cached-only reopening, cancellation, and visible preparation/error states. Work-package readiness does not imply AI readiness.
- Questions select validated location/connection/property tools. Each uses the prepared package's actual Relate store; multi-hop traversal repeatedly issues the existing fixed parameterized Cypher query. Retrieved evidence is independently displayed and highlighted in the graph. No write tool or arbitrary Cypher is exposed.
- Eight frontend tool-boundary tests cover missing/forbidden IDs, explicit unknown-ID substitution, rejected executable/write operations, both cable endpoints, port-to-remote-equipment traversal, directed location paths, dangling out-of-package edges, cycle termination and depth-limit disclosure. These use fixture query callbacks, not a fake claim of model inference or a new browser Relate integration test.
- Production TypeScript/Vite/Workbox build and the seven existing backend tests pass. The AI worker (~6.1 MB) is precached with the application shell; model assets require separate preparation.
- Desktop browser walkthrough: applied the PWA update, reopened Sam's persisted 15-resource/16-relationship graph, and clicked **Prepare Gemma for offline use**. The runtime reported **Unable to find a compatible GPU** in this cloud Chromium environment. The UI kept AI unloaded and disabled question submission; it did not claim offline AI readiness. After that failure, selecting P-3 / Port 8 still returned its actual local Relate connections. The offline simulation disabled model preparation, and the inspection checklist remained available; no new observation was submitted during this walkthrough.
- **Not verified:** actual Gemma model download/generation, structured tool-selection accuracy, follow-up reference resolution, generated summaries, successful fresh-worker model cache reload, real model offline restart, or physical iPad performance. GPU-backed runtime validation remains necessary before presenting an end-to-end AI demo as working. Existing non-AI inspection/offline evidence above remains separate.

## Visible evidence and issued-copy audit (2026-11-24)

- Added a manager-only graph-snapshot endpoint and immutable issued-copy audit endpoint. An additional test verifies that previews do not count as issued copies; cross-user confirmation and technician access to manager data are denied; checksums are checked; confirmations are idempotent; old package content survives central graph and policy changes.
- Direct question buttons use the existing validated Relate traversal tools, explicitly labeled as queries without AI generation. The free-text Gemma path remains integrated but actual model inference and iPad validation are still deferred.
- Desktop browser: Sam’s direct connection query retrieved 8 resources and 8 relationships from a prepared WO-1043 Relate store. The answer displayed an interactive evidence graph and clickable relationship list.
- Desktop browser: preparing a fresh Sam package reported saved readback to the server; Morgan’s audit displayed 15 resources / 16 relationships, 35 outside resources and “Device save confirmed”.
- Production TypeScript/Vite/PWA build and all 8 backend + 8 frontend tests passed for this update. No claim of physical iPad validation.

- Equipment icons now replace abstract letter circles in network views and accompany hierarchy cards. Small evidence chains use topology order, cycle evidence uses a circular order, and link anchors follow their direction. Full-facility views retain the dense network layout.
- Manager’s direct C-10 query was checked against the issued copy: 5 evidence resources / 4 relationships, connecting P-3 port 8 and S-12 NIC 2.

## 2026-12-06 — Alex inspection schematic

Implemented a React/CSS 3D schematic inside the existing Inspection tab. The scene consumes only the graph reopened by `Inspection` through `relate.read(p.store)`. It derives containment, rack position and cable endpoints from that graph; the only new package metadata is the optional `origin_port` on uplink checks. Existing packages without that reference retain their inspection text and do not guess a port. No facility-wide inventory, external model, CDN, extra graph store or new observation flow is used.

Verified on this Mac using desktop Chrome and the production frontend served by FastAPI at `http://127.0.0.1:3001`, with an isolated temporary demo database:

- Signed in as Alex, prepared WO-1042 and saw `Local graph verified` after the existing Relate checksum/import/close/reopen workflow.
- The approximately 4.5-second tour showed Harbor Data Center, Level 02 and Aster compute (A2), then Rack R12. Replay worked. The breadcrumb remained visible.
- Selected `Verify rack position`: front view highlighted S-12 across 12U and 13U, with U numbers increasing upward. Adjacent rows are explicitly not occupancy information; full rack capacity is not assumed.
- Selected `Trace uplink A`: rear view highlighted NIC 1, C-8 and P-3 / Port 7. Selected B: NIC 2, C-10 and P-3 / Port 8. The destination remained separate in Rack R13 / Level 01 / Shared interconnect, marked context only and no physical access.
- Enabled **Chrome DevTools Application → Service workers → Offline**, leaving the app's `Simulate offline` unused. Reloaded the page, reopened the saved inspection, and verified both the schematic and the Relate graph opened without network access. This is browser-level network emulation, not a physical Wi-Fi disconnect or airplane-mode test.
- While DevTools networking was offline, saved one uplink-A observation with the note `3D offline verification 2026-12-06: label and endpoint checked.` Replaying the tour preserved the unsaved note and did not mark the check complete. After saving, another offline reload retained one pending observation.
- Restored browser networking and used the existing Sync center. It showed `Submitted` and zero pending observations. A read-only query of the isolated server DB confirmed exactly one submitted WO-1042 / uplink-a observation.
- Emulated `prefers-reduced-motion: reduce` with Chrome DevTools. Replay stayed at the rack and checklist selection switched directly to the rear view. Restored the default emulation afterward.
- `npm run setup` completed; `npm run build` passed; `npm test` passed (8 backend and 12 frontend tests). Tests include containment cycles/missing parents, U parsing, independent origin-port tracing with non-demo IDs, missing/legacy references, and existing scope exclusions and idempotent submission behavior.

Screenshots (cropped to the inspection UI): [building and destination floor](verification-assets/inspection-3d/building-level.png), [rack front](verification-assets/inspection-3d/rack-front.png), [uplink A rear](verification-assets/inspection-3d/uplink-a-rear.png).

Not verified: physical iPad/Safari, hardware airplane mode, mobile viewport behavior, Docker, or actual facility geometry/port positions/cable routing. Building plates show only included floors; the floor layout, rack chassis and port placement are explicitly schematic. The source inventory has no physical cable route.

## 2026-12-06 — Building-first orientation and Relate emphasis

The introduction now stops at the building/area overview instead of automatically entering the rack. `Inspect Server S-12` enters the rack; `Back to building` returns to the overview. The rack retains a compact building/location view. Reduced motion stops directly at the building destination rather than animating the introduction.

A shared `BuildingOrientation` renders only the supplied graph. Morgan's Facility overview uses the full manager-authorized inventory and offers an assignment selector; Alex's Inspection uses only the reopened local package graph. The matching Operations/Field role strips explain planning/review versus carrying/inspecting/returning evidence. Destination highlighting in Morgan's full graph is explicitly distinguished from a package preview.

The Inspection scene now names Relate WASM / OPFS, shows the actual reopened graph's resource/relationship counts, and links to the existing Local graph view. The operations screen shows the task/permissions → Turtle → Relate → offline-query flow. No camera motion is presented as executing a Cypher query. The Relate worker, package readiness, outbox and submission paths are unchanged.

Browser checks on desktop Chrome: the updated PWA retained Alex's saved package and submitted observation after updating; the introduction remained at the destination with an explicit Inspect button; entering the rack preserved the compact location overview; selecting uplink A still showed NIC 1 / C-8 / P-3 Port 7; Back to building restored the overview. Morgan's view showed all four inventory floors and the same destination. Build and all 20 automated tests passed. The earlier network-isolation/save/sync check above applies to the initial 3D implementation; this layout refinement has not repeated that entire cycle, nor added physical iPad/Safari validation.

## 2026-12-06 — Compare local graph projections

`FieldGraph` now defaults to a side-by-side Hierarchy and Network view. `Both views`, `Hierarchy only` and `Network only` buttons select the visible projections. Both consume the same reopened Relate graph and share resource selection, relationship labels and evidence highlighting. Each pane has its own zoom/focus controls. Switching layout remounts the graph renderer so its initial fit uses the new pane width. Below 700px, both panes stack vertically.

`npm run build`, `npm test` (8 backend + 12 frontend tests), and `git diff --check` passed. No engine, permissions, persistence, or submission changes were made. Browser verification was attempted against the local production app, but Chrome Computer Use repeatedly timed out and the final split/single layout interactions were not visually verified. This section does not extend the earlier offline save/sync or physical-device claims.

### Follow-up browser verification — local graph comparison

Opened a fresh browser session rather than relying on existing tabs. In desktop Safari on this Mac, signed in as Alex, prepared a new WO-1042 package and confirmed `Local graph verified` (15 resources / 16 relationships). Verified default Both views, Hierarchy only, Network only, return to Both views, expanded Both views, and closing expanded view. Each single mode rendered only its named graph pane. The shared-selection behavior was separately observed in desktop Chrome: selecting NIC 1 in Network updated the highlighted relationships in both projections and the asset context, whose local Relate query returned Cable C-8. No implementation changes were needed during this follow-up.

Screenshot: [expanded Hierarchy and Network comparison](verification-assets/inspection-3d/local-graph-comparison.png). This supersedes the pending desktop interaction check in the previous section. It does not claim physical iPad validation or another full offline save/sync cycle.

## 2026-12-06 — Hierarchy follows the selected resource

The technician's Hierarchy pane now initially fits the selected resource and its direct neighbors. Selecting a different resource, including through Network, reframes Hierarchy automatically. Fit View restores the whole graph and remains there until the selection changes. Single-view / expanded remounts use the current selection. Other GraphView callers retain their whole-graph default; Network's camera remains independent. Reduced-motion preference disables the automatic camera transition.

Verified in desktop Safari on Alex / WO-1042: initial S-12 framing, selecting NIC 1 in Network reframes Hierarchy to NIC 1 / Server S-12 / Cable C-8, and Fit View restores the full package while NIC 1 remains selected. [Focused comparison capture](verification-assets/inspection-3d/local-graph-focused.png). No new physical-device or offline-sync claim is made.

## 2026-12-06 — REC/Brick source model and Redfish snapshot ingestion

The authoritative fictional Turtle now uses REC spaces, Brick racks/component relationships and a documented IT extension. A server-side projection preserves the version-1 scope/Relate vocabulary. Compared the projected source with the pre-change inventory using RDF graph isomorphism: both contain 295 triples and are equivalent. Seed regeneration also matches the checked-in canonical inventory.

Added an offline Redfish JSON snapshot adapter for known ComputerSystem, Port and two-ended Cable resources. Automated tests change a server attribute and a cable endpoint in a candidate graph, then verify the change reaches an issued Alex package while source BMC provenance and S-14, S-20/R14, C-99/port 9 remain excluded. Tests reject unresolved/wrong-kind identities, cross-service references, missing endpoints, duplicate assets and unsupported types without mutating the input graph. Existing policy, receipts and submission tests continue to pass.

Ran the CLI against fictional resource objects and an explicit service-qualified identity map. Parsed its candidate Turtle and verified the changed serial and endpoint in the application projection (298 central triples including 3 provenance references; 295 projected triples). The command did not replace the demo inventory. `npm test` passed (16 backend + 12 frontend tests), `npm run build` passed, and `git diff --check` passed.

Not verified in this change: a live Redfish service, full Redfish schema validation, formal Brick/REC SHACL conformance, browser preparation/offline/save/sync after the ontology migration, or a physical iPad. The scoped Turtle and frontend worker contract remain version 1; earlier browser observations above are historical checks, not a new migration browser run. Redfish rack offsets, equipment heights, Chassis associations and physical cable routes are deliberately not inferred.

## 2026-12-06 — Demo decks: ontology and local LLM scenarios

Updated both English and Japanese Marp sources, HTML and PDFs to ten slides. Added the REC/Brick/IT profile and optional Redfish snapshot-to-RDF candidate flow, plus a conditional Gemma scenario asking where S-12 is and where C-8 connects. The diagrams distinguish model tool selection, application validation, local Relate retrieval and generated summarization. All four diagrams in each language remain editable in draw.io.

Regenerated both PDFs with Marp CLI 4.5.1. Verified ten pages per language, extracted and normalized the model/LLM slide text, checked all local image references and four draw.io pages, rendered every slide, inspected changed model/LLM/closing slides at full size, and scanned both complete decks for unintended changes. The first 30 seconds remain focused on roles and destination; the narrated deck is now approximately 125 seconds, excluding initial model preparation and variable generation latency.

This is a documentation update. No new model inference, browser offline cycle or Redfish connection was performed. The LLM slide explicitly presents proposed questions and expected graph evidence, not an actual model transcript. Speaker notes document preparation gates, unknown-resource behavior and the direct-query fallback without presenting deterministic results as AI inference.

## 2026-12-06 — Opening video rough

Created an isolated Remotion production under `docs/demo-video`, adapting the user's video-automation kit at 9b1a55a without changing that separate project. Rendered a 35.776-second, 1280 × 720 / 30 fps H.264 + AAC MP4 with local macOS Kyoko narration and ten subtitle cues. The five scenes use documented historical application captures for the field problem, Morgan's full facility, Alex's permitted context, Level 02 / A2 / R12, and the local graph. Every frame labels the video as a rough using existing screen captures.

TypeScript checking passed, the final MP4's video/audio streams decoded completely, and exported-video preview frames from all five scenes were visually inspected. Audio/caption timing came from the generated WAV durations and cue boundaries were checked. QuickTime UI preview timed out; natural speech quality and proper-name pronunciation have not been reviewed by listening. The optional MP4-asset playback path is type-checked but has not been exercised with a recording.

This rough is not a new browser recording, a post-migration offline test or evidence of Gemma inference. The production brief, dependency lock and scripts are versioned; generated MP4/WAV/SRT files remain local ignored outputs. No video was published or submitted. The two-minute recording plan remains conditional on competition requirements and successful current-app/device validation.

## 2026-12-07 — Tablet navigation and actual offline Gemma question

Used a separate current-source server on port 3002 with `/tmp/graphsatchel-ai-video.sqlite` and a dedicated desktop Chrome window. Prepared Alex's WO-1042 from the REC/Brick-backed inventory and observed Local graph verified, 15 resources / 16 relationships. Downloaded Gemma 3 1B and observed successful fresh-worker cache-only loading/generation. The first unmodified summary omitted one endpoint and, on a follow-up, incorrectly treated the cable itself as an endpoint; the Relate evidence contained the correct ports throughout.

Added an explicit, scoped cable-to-port fact projection for the summarizer and instructions to name all listed port endpoints. A new test rejects equipment/unknown IDs as cable port endpoints and prevents dangling references entering summary facts. The model still chooses the read-only tool and generates its own summary; no canned successful AI response replaces generation.

Applied the rebuilt PWA, set Chrome's device toolbar to iPad Mini landscape (1024 × 768), enabled **DevTools Application → Service workers → Offline**, and reloaded. This is browser-level network isolation, not the app's Simulate offline control or physical airplane mode. Reopened the saved work order, loaded cached Gemma in a fresh worker, and asked `Where does cable C-8 go?`. The UI reported Complete / local inference + local Relate queries. Its generated answer was `C-8 connects S-12-NIC1 and P-3-Port7.` The evidence graph/list showed C-8 to each port and each port to S-12 / P-3. Actual viewport captures are stored under `docs/demo-video/source-captures/` and are not synthetic transcripts.

At widths up to 1200px the sidebar is now a temporary MUI Drawer, closed initially, with labeled Open navigation / Close navigation buttons. Observed opening, closing, automatic close on selecting My work orders, and close while retaining the active Inspection view. Desktop retains its permanent sidebar. No checklist observation was created or altered by menu operations.

`npm run build` and `npm test` passed (16 backend + 13 frontend tests). The test above validates this Mac's GPU/browser and this cable question; it does not establish arbitrary-answer quality, physical-iPad WebGPU compatibility, hardware airplane mode, or a new offline observation/sync cycle. Video-related work remains uncommitted/unpushed at the user's request. Earlier unverified-AI entries above describe historical attempts, not this successful run.


## 2026-12-08 — Hands-on cable inspection and operations desk

Added an opt-in Alex / WO-1042 / uplink-A cable scene to the existing Inspection
view. It renders a CSS 3D server rear, connector, cable tag and separate endpoint
reference. A fixed fictional physical fixture reads C-18 independently of the
reopened Relate inventory, whose recorded cable is C-8. Joining endpoint
references triggers connector snap, a decorative relationship trace, and the
inventory/observed label comparison. The scene expands across the workspace;
leaving it restores checklist and context panels. The remote panel remains
context only, with no physical inspection or recabling instruction. Missing
rights metadata, legacy origin references, missing endpoints or ambiguous
connections suppress the demo rather than guessing.

The demo drafts a mismatch into the existing observation form only on request.
It does not auto-save, update Relate, or mutate inventory. Saved notes explicitly
say DEMO SIMULATION, including the fixture ID and the remote-context boundary.
Unsaved form replacement requires confirmation. Replay changes only scene state.

Added Morgan's operations desk and dark green navigation: actual assignment,
received-event, field-exception and authority-review counts; work rows that open
the existing server scope preview; recent receipts; and links to results and the
issued-copy audit. The building graphic uses inventory floor/rack counts but its
arrangement is illustrative. This is a current server snapshot, not live
technician tracking or network telemetry. No new approval, inventory mutation,
issuance or permission API was introduced.

Checks on this Mac with a dedicated temporary DB and production FastAPI on
127.0.0.1:3003:

- Chrome: prepared Alex's work and observed Local graph verified (15 resources,
  16 relationships). NIC 2 and Port 8 selections were rejected with guidance.
  The point-and-select path showed CONNECTION TRACED, local endpoint evidence,
  and the C-8 / C-18 comparison. Connector anchors were visually checked against
  the socket positions after replacing fixed coordinates with measured anchors.
- Safari: prepared a separate package, stopped the application server, reloaded
  the service-worker-cached app, reopened the local Relate graph (15/16), and
  opened the cable scene. In a subsequent server-stop run on the final workflow,
  selected NIC 1, read the C-18 tag, selected the Port 7 reference and drafted
  the mismatch. Saved while the server was stopped; another reload retained
  one pending observation. Restarted the server and synced; UI showed Submitted
  and zero pending. A read-only server DB query confirmed exactly one mismatch
  event, ID 3c02c53c-2f79-4dee-9552-07515f1ff1f9, with the C-18 actual value and
  submitted status. Three earlier test observations were retained separately.
  This uses an unavailable application server, not airplane mode or device-wide
  network isolation; no new Gemma inference was tested.
- Safari: Morgan's new dashboard rendered with actual server counts and recent
  receipts. Preview scope opened the existing WO-1042 dialog with 15 resources /
  16 relationships. Screenshot review checked sidebar, hero, metrics and work rows.
  After the offline mismatch sync, Morgan saw Inventory mismatch reported on
  the dashboard; Review field evidence opened Inspection results with the same
  observation ID (3c02c53c), C-18 value and DEMO SIMULATION provenance.
- `npm run build`, `npm test` (16 backend + 15 frontend), and `git diff --check`
  passed. New tests cover independent physical/baseline labels, explicitly
  simulated draft provenance, missing/ambiguous graph context, scope metadata
  and invalid endpoint selections. Existing authorization/export exclusions and
  idempotent submission tests remain in the suite.

Native pointer-drag verification was attempted but the UI automation returned
noWindowsAvailable; the click/select alternative was verified. The pointer
handlers, small-screen/touch layout, reduced-motion behavior and physical iPad
have not received a complete interactive verification in this change. Reveal
animations do not hide critical labels while a background browser pauses its
animation clock. No commit, push, external upload or submission was performed.

## 2026-12-10 — Default cable experience confirms a successful match

Changed the independent fictional Alex/uplink-A physical fixture to C-8
(fixture `alex-uplink-a-label-v2`). The default saved inventory and observed
label now match on S-12-NIC1 → P-3-Port7. The comparison displays
“Connection verified. Label matches.” with a green badge, observed-value card
and equality sign. The invite now says “Follow the cable. Verify the connection.”
The comparison logic remains genuine: the existing test also changes the saved
label to C-18 and checks that a mismatch is still drafted without changing the
fixture or graph. Earlier C-18 walkthroughs above describe historical versions.

`npm run build` and `npm test` passed (16 backend + 15 frontend tests). In an
isolated Chrome context and fictional DB, prepared the real Relate package,
entered app-level simulated offline, selected NIC 1, read C-8 and selected the
Port 7 reference. Observed the green success comparison; “Use in observation
form” selected Matches and populated an explicit DEMO SIMULATION/C-8 draft.
No observation was saved or submitted in this check. Target rights, remote
context restrictions, Relate storage and receipt/outbox behavior are unchanged.
Screenshots, full-viewport recording and details are in
`docs/demo-video/out/walkthrough/success-cable/`. This is desktop/browser and
app-level offline simulation, not physical-iPad or airplane-mode testing.

## 2026-12-10 — Verdict buttons save and advance the checklist

Matches, Mismatch and Unable to verify now save the selected verdict and the
current observed value/notes before opening the next unchecked item (wrapping
back to earlier unchecked items). Save observation follows the same progression
for edits and cable drafts. The last item displays a local completion notice;
server sync still requires a receipt. No inventory values are invented from the
expected baseline. Returning to an unchanged saved verdict does not append a
duplicate; actual amendments append a new observation event.

Verified in isolated Chrome with a separate fictional DB on localhost:3002:
real Relate preparation, app-level simulated offline, and all five checks.
Injected a failing IndexedDB observations write: no advance, no event, and draft
fields retained. Retried successfully, then double-clicked Matches: one event
and one-step advance. Mismatch retained the typed observed value; Unable retained
its note. The fifth check showed completion and an unchanged repeat click did
not create an event. Reload retained five events; a serial-note amendment added
a sixth event while preserving the original. Sync center showed six pending.
No submission to the server was performed. Screenshots/report are in
`docs/demo-video/out/walkthrough/checklist-advance/`.

`npm run build` and `npm test` passed (16 backend +15 frontend tests). The normal
localhost:3000 app serves the updated build. Not physical-iPad, browser-network
isolation or Docker verification.

## 2026-12-10 — Explicit Save observation, then show the next check at the top

Supersedes the verdict-autosave interaction above. Choosing Matches, Mismatch
or Unable to verify only updates the draft. Save observation persists it before
selecting the next unchecked item. A prominent current-check heading above the
inspection schematic shows the new check number/name. After the selection has
rendered, scrolling places this heading 85px from the viewport top. Unchanged
saved verdicts remain clean; amendments append events rather than replacing them.

`npm run build` and `npm test` passed (16 backend +15 frontend tests). An isolated
Chrome run on localhost:3002 verified all three verdicts stay on the current item
without saving until Save observation is pressed. A failing IndexedDB write kept
the item and fields; retry persisted and advanced. The next heading's viewport
position was checked, and a screenshot confirms the serial-number check at the
top after saving the asset-tag check. Double-clicking Save did not skip or create
extra observations. All five checks completed, offline reload retained them, and
an amendment appended a sixth local event. Six pending events remained; no server
submission was performed. Evidence:
`docs/demo-video/out/walkthrough/checklist-save-next/`.

The normal localhost:3000 app serves the new build. No physical-iPad, hardware
network-disconnection or Docker test was performed. Relate import/readback,
server-side scope and receipt-confirmed syncing are unchanged.

## 2026-12-10 — Interactive equipment identity references

The first three Alex checks now have different read-only schematic interactions:
asset-tag magnification, a sliding serial plate, and a saved rack-position
highlight. Values are passed from the reopened local Relate graph, not a new
fixture or sensor. Unavailable properties are not inferred. Opening/closing these
references does not select a verdict, save an observation, or mutate inventory.
The explicit Matches → Save observation → next-check flow remains in place.
Check completion and current-heading transitions respect reduced-motion settings.

`npm run build` and `npm test` passed (16 backend +15 frontend). Isolated Chrome,
using a separate fictional database on localhost:3002 and app simulated offline,
verified INV-S-12, AX-012, and the highlighted 12–13U range. All three reference
interactions left the observation store empty. Choosing Matches still did not
save; Save observation appended one event and selected the serial check.
At 390px viewport width there was no horizontal overflow; the rack-position note
remained inside its section, and reduced motion disabled the reveal animation.
Desktop/mobile screenshots and report:
`docs/demo-video/out/walkthrough/identity-inspection/`.
The normal localhost:3000 app serves the new build. This was not a physical-iPad,
hardware offline, live equipment, or Docker test.


## 2026-12-10 — Hands-on uplink B

Alex's Trace uplink B now offers the same explicit inspection sequence as A:
select NIC 2, turn the fictional C-10 tag, drag or select the Port 8 reference,
then reveal the saved Relate connection and label comparison. B has a blue cable
jacket and an independent fictional label fixture. All instructions and evidence
use the selected check's NIC/port. Target rights and complete unambiguous local
endpoints are still required; the remote endpoint remains context only.

`npm run build` and `npm test` passed (16 backend +16 frontend). Added coverage
for B's independent endpoints/label, mismatch on inventory relabeling, missing
remote data/authority, and rejection of A's endpoints. An isolated Chrome run
with a separate fictional database on localhost:3002 and app simulated offline
verified wrong-NIC/port feedback, pointer dragging to Port 8, mobile tap selection,
replay, and reduced-motion particle suppression. No horizontal overflow at390px.
Interaction and form drafting left zero observations; explicit Save appended one
and advanced to the next unchecked item. A still produced the C-8 match.
Screenshots/report: `docs/demo-video/out/walkthrough/uplink-b/`.
No server observation submission, physical-iPad, hardware-network-offline or
Docker test was performed. The normal localhost:3000 app serves the new build.

## 2026-12-10 — Compact inspection layout

The inspection checklist is a horizontal row above the current check. At viewport
widths of1050px and above, equipment visuals and a320px observation form sit side
by side; the form stays sticky while the visual scrolls. Repeated form titles
were removed, spacing reduced, notes capped at four visible rows, and equipment
properties/connected context moved into an expandable section. Cable mode omits
redundant location panels. Drafting cable evidence avoids an explicit scroll on
wide screens. Smaller screens keep the stacked layout with compact references
and a sticky save row within the form. Saving and the graph engine are unchanged.

`npm run build` and `npm test` passed (16 backend +16 frontend). In isolated
Chrome with a dedicated fictional DB on localhost:3002, real Relate preparation
and simulated offline inspection worked. At1440×900, the serial reference and
recording controls were side by side (workspace height approximately721px).
A cable-B match could be drafted and its Save button remained visible. Explicit
saving advanced to the next unchecked item. The expandable context and local
graph tab remained accessible. No document horizontal overflow at1280,1050,
1024,768 or390px. Screenshots and report:
`docs/demo-video/out/walkthrough/compact-layout/`.
No physical-iPad, hardware offline or Docker verification was performed.


## 2026-12-10 — Non-destructive demo restart

Restart demo is available on prepared work-order cards and in the inspection
package bar. It first reads the existing Relate store, then saves a new local
attempt ID in package metadata and remounts the checklist at its first item.
New observations carry that local attempt ID; the checklist/task progress uses
only the active attempt. All observations and receipts remain intact, and sync
counts/submits pending events across attempts. The attempt field is omitted from
server submissions. This does not issue a new package, change authority, mutate
inventory, or erase any outbox item. Unsaved drafts require discard confirmation.

`npm run build` and `npm test` passed (16 backend +16 frontend). Isolated Chrome
with a separate fictional database completed all five checks, then restarted
with the browser context offline as well as app offline simulation. Progress
returned to0/5 with empty fields/unselected verdict and the same graph/store,
package ID, TTL, checksum and confirmation. Previous observations were unchanged.
Canceling the unsaved-draft dialog retained the draft. A new save appended a
sixth event with the new attempt ID; reload retained1/5 progress and Sync center
showed all six pending. Restart from the task list again reset to0/5 without
removing events. At390px there was no horizontal page overflow. Evidence:
`docs/demo-video/out/walkthrough/restart-demo/`.
No observation submission, physical-iPad or Docker test was performed.

## 2026-12-10 — Readable observation reference

The observation form's cable reference now separates Inspect here, Cable label,
and Connects to, using named equipment instead of a compact arrow chain. Values
come from the reopened local Relate connection; the destination is explicitly
reference only. The source caption says Saved for offline use · Inventory vN.
Non-connection checks retain their saved expected value under Saved reference.

Build and tests passed (16 backend +16 frontend). Isolated Chrome with a separate
fictional DB and app simulated offline verified B: Server S-12 · NIC2, C-10,
Patch panel P-3 · Port8; A: NIC1/C-8/Port7; and the AX-012 serial reference.
At390px there was no page horizontal overflow. No observation was saved.
Screenshots/report: `docs/demo-video/out/walkthrough/expectation/`.
No physical-iPad or Docker test was performed.


## 2026-12-10 — Action-oriented manager workflow

Morgan's overview now presents three explicit steps: check the assigned scope,
check the technician's saved copy, and read synced inspection results. The scope
preview identifies the assignee/target/check count and explains that preparation
occurs on the technician's device. It links directly to saved-copy investigation.
No approval/issue action was invented. The saved-copy page explains selecting a
copy and checking its device-save confirmation; its empty state gives the actual
preparation steps. The full facility explorer is expandable to keep the primary
workflow visible. Results guidance directs attention to reported values/notes
and exceptions, without implying an inventory update or review-resolution API.

Build and tests passed (16 backend +16 frontend). In isolated Chrome contexts
for Morgan and Alex against a separate fictional DB on localhost:3002, verified:
Morgan opened Alex's scope, the saved-copy page was initially empty, Alex then
prepared the actual Relate/OPFS graph and saved/synced one match, and Morgan
selected the resulting issued copy, saw Device save confirmed, and read the
received result. Expanding the facility explorer kept the graph control
accessible. No page horizontal overflow at390px. Screenshots/report:
`docs/demo-video/out/walkthrough/manager-workflow/`.
This used local fictional server submissions; no production service or person
was contacted. No physical-iPad or Docker test was performed.


## 2026-12-10 — Alex-first demo entrance

The login page now leads with “Go offline. Keep the connections.” Alex appears
first, is selected by default, and has a Start here · Main demo badge and
Start Alex’s demo action. His card describes the actual server-label, cable and
offline-graph interactions. Morgan is labeled Manager's view, Sam another field
scenario. Selecting another role still updates the entry action. A mobile sticky
action keeps the selected entry accessible. Offline preparation remains explicit;
existing signed-in sessions and local observations are unchanged.

Build and tests passed (16 backend +16 frontend). Isolated Chrome verified Alex's
default/first position, the badge, absent selected-card arrow, selection of both
other roles and their corresponding entry buttons, and the main action opening
Alex's Server S-12 work order. No horizontal overflow at1440,1024,768 or390px;
the main action remained visible at390×844. Screenshots/report:
`docs/demo-video/out/walkthrough/alex-entry/`.
No physical-iPad or Docker test was performed.


## 2026-12-10 — Four movies and bilingual About page

The current release in `docs/demo-video/out/launch-202612/` contains two96.700s
concept variants and separate Alex225.367s / Morgan111.767s operational guides.
Concept variants retain the existing English v2 narration, score and timing;
AAC stream hashes match v2 exactly. Updated UI shots include the current manager
workflow, actual whole/scoped graphs, rack position, cable reference and numbered
local-graph correspondence. The energetic version changes visual emphasis only.
Both guides use new timestamped1440×900 browser captures and AWS Polly Matthew
neural narration. English and Japanese caption tracks accompany all four movies.
The music stays quiet at constant gain; no narration-driven ducking was added.

Recording used separate Morgan/Alex Chrome contexts and a fresh fictional DB on
localhost:3002. With both app offline simulation and browser networking disabled,
Alex completed all five checks and queried the actual local Relate graph.
Reconnection/sync returned five receipts and reduced pending5→0; Morgan read
all five results and the device-save confirmation. Restart retained the evidence.
The failed first capture is archived and excluded from the final movies.

The rewritten `/story.html` and `/story.ja.html` embed the movies, a same-position
calm/energetic switch, and guide chapter buttons. They explain what users can do,
manager/technician responsibilities, the authorized ontology subset, implemented
server extraction, and prototype limits. HTML is precached; videos are excluded
from offline package preparation and served as media, with HTTP206 range support.

Root build and32 tests passed (16 backend +16 frontend); video TypeScript and
production syntax checks passed. Every exported H.264/AAC stream decoded fully;
all stream/container durations matched, bilingual captions were checked, and
exported frames were visually inspected. Guide narration silence checks found
no gap longer than0.851s at-42dB (minimum detected gap0.8s). Both pages passed
metadata, Japanese subtitle loading, A/B position preservation, chapter seeking,
single-player playback and1440/1024/768/390px no-overflow checks. Source, public,
and built media hashes matched. `media-validation.json` and
`about-validation.json` retain exact measurements and scope. No independent
listening/prosody review, physical-iPad, hardware-airplane-mode or Docker test
was performed. No publication or external submission. See
`docs/demo-video/launch-media.md` for reproduction and complete paths.


## 2026-12-10 — Video-output organization

Reduced the video output root from330 entries to eight. `out/current/` contains
four numbered final MP4s, with subtitles/posters in subdirectories and a small
README. `out/index.html` is the review gallery. Prior releases and their paired
pages moved together into `out/archive/previous-2026-12-10/`; the current raw
recording/editing/verification material moved to `out/production/launch-202612/`.
No files were deleted. Previously shared latest-release paths and Playwright
imports remain available through compatibility symlinks. The active preview
browser profile was not moved. Archived HTML links leading out of their moved
trees were recalculated;16 pages needed link adjustments.

The organization manifest records329 top-level moves and the hashes of all final
movies/captions. Verified every final file's hash against its pre-move value and
its compatibility path; all non-HTML top-level archived files also retained their
hashes. All25 local gallery links resolved, and the four existing About MP4 URLs
still returned HTTP206 ranges. The local gallery displayed four cards with no
horizontal overflow at390px. Production-script syntax checks passed. Runtime
application assets were unchanged; no rebuild or application-test rerun was
needed for this filesystem/documentation organization. Evidence:
`docs/demo-video/out/production/organization-2026-12-10.json` and
`organization-validation.json`.


## 2026-12-10 — Story-document organization

Moved16 previous full-story notes plus the old production-history README and two
planning documents into `docs/demo-video/archive/` (19 documents total). The video
root now has only the short navigation README and current release notes as its
Markdown entry points. `stories/` contains three readable current scripts:
concept narration shared by both styles, Alex guide, and manager guide, with
measured timing and existing Japanese subtitle text. Existing relative Markdown
links were rebased. All80 local links across the navigation/current/archived
notes resolved. No movies, speech, application behavior or source briefs changed.
Move records are in `archive/story-organization.json`; link validation is in
`archive/story-organization-validation.json`.


## 2026-12-10 — Remove energetic-movie camera pullback

Removed the energetic concept movie's zoom/pullback filter and recurring border
pulse after review. Only short action banners distinguish it from the calm cut;
the camera remains fixed. The prior cut is retained in the video archive as
`graphsatchel-demo-en-energetic-v3-with-pullback.mp4`. Current numbered exports,
compatibility links and About-served copies now refer to the corrected movie.

The corrected H.264/AAC export decoded fully and remains96.700s with an AAC
stream identical to the calm cut. Excluding the banner area, full-film panel
SSIM against the calm cut was0.99942, consistent with unchanged framing and
re-encoding differences. A representative frame was visually inspected. Public,
built and HTTP-served file hashes matched. Build passed; audio/captions/timing
and runtime application behavior were unchanged. Focused evidence:
`docs/demo-video/out/production/launch-202612/energetic-fixed-validation.json`.


## 2026-12-10 — Separate brighter guide music

Alex and Morgan guides now use two separate original, sample-free compositions:
Alex's Daylight fieldwork uses light plucked/marimba keys at116BPM; Morgan's
A clear plan uses warm electric-piano voicings at102BPM. Each score is measured,
then rendered with a single constant gain and endpoint fades, without
narration-driven ducking. The existing PCM narration timeline is the source of
the new mix, so the old background music is not layered underneath. Encoded
video is copied unchanged; captions, chapters, story and timing remain intact.
The concept movies were not changed. Previous common-BGM versions are archived
under `out/archive/previous-2026-12-10/guide-common-bgm/`.

Both corrected H.264/AAC exports decoded fully and remain225.367s /111.767s.
Encoded video stream hashes match the previous guide exports. Stereo output
was checked. Measured music was-33.50LUFS (Alex) and-34.50LUFS (Morgan), with
final mix peaks-4.7dB and-4.8dB. Caption files were unchanged. Source/public/built
and HTTP-served hashes matched. Build and production Python syntax checks passed.
Evidence: `out/production/launch-202612/guide-bright-bgm-validation.json`.
No independent listening/prosody review was performed.


## 2026-12-10 — Result cards, cursor guidance and native Japanese movies

Both guides were re-recorded with actual button bounding boxes and press times.
The overlay uses an arrow cursor, a whole-button outline before the press and a
small click pulse. RESULT DETAIL thumbnails were replaced by a result value and
two checks. English durations remain225.367s /111.767s. Native Japanese male
Takumi narration is316.900s /151.400s, with its own sentence marks, chapters and
full-length steady-gain bright music. Japanese concept variants preserve v19
audio and115.700s timing. English variants preserve v2 audio and96.700s timing.

The Japanese trace replacement now starts at frame2443 (81.433s), rather than
the first speech cue at81.866s, and the final panel covers the scene tail.
Extracted frames at81.433/81.600/81.900s show the replacement throughout.
Frame-based overlay boundaries prevent one-frame gaps between panels.

All eight final H.264/AAC movies decoded completely, durations/captions were
checked, and both concept variants' AAC streams match their language source.
Root build and32 tests passed. Both About pages passed metadata, dual captions,
same-time A/B switching, chapter seeking, single-player playback, HTTP206 range
and responsive checks at1440/1024/768/390px. Japanese pages now select Japanese
audio. Evidence: `out/production/launch-202612/media-validation.json`,
`about-validation.json`, `ja-transition-fixed-contact.jpg`, and
`revision-v2-review/`. No physical-iPad or independent listening review claimed.


## 2026-12-10 — Visible embedded guide entry points

English and Japanese About pages retain inline Alex/Morgan video players and
chapter lists. Two prominent role-specific buttons now precede the concept
movie. A click scrolls to the matching embedded player and starts playback
in the same user gesture; other players pause. Root build and32 tests passed.


## 2026-12-11 — Keep only the calm concept on the site

Both language About pages now embed only the calm concept movie, followed by
Alex and manager guides. Removed style-switch controls, comparison copy and
switching JavaScript. The local video index likewise presents three selected
movies. Previous energetic files remain available through existing file links.


## 2026-12-11 — Restore the original explanation-led About layout

Restored the original hero graph and story/workflow/ontology/technology/try-it
structure from the repository template. Updated the story to current Alex
WO-1042, five successful checks, and existing validation. Japanese follows the
same shared structure with a complete text translation map. The three videos
are a supplementary section after the try-it instructions, with360×202.5px
players at1440px, native controls, larger-view links and collapsed chapter lists.
No visual-style selector or large video sections precede the explanation.

Build and32 tests passed. Both languages passed video metadata, captions,
chapter seeking, single-active-player, HTTP206 and1440/1024/768/390px checks
without horizontal overflow. Desktop hero and compact player frames were
visually inspected. Evidence: `out/production/launch-202612/about-validation.json`
and `page-review/`.


## 2026-12-11 — Source-delivery and Devpost preparation

Reworked the root README into setup, the Alex/Morgan reviewer scenario and a
source map. Detailed usage moved to `docs/user-guide.md`; reviewer and submission
notes, an English Devpost draft, third-party notices, MIT LICENSE and copyright
links were added. The same license is served as `/license.txt`. Selected media
are six regular MP4 files with posters/captions. Rejected variants, loose design
references, raw captures and audio/BGM caches remain local and outside delivery.
Python dependencies now have a resolved lock file; frontend/video lockfiles
remain checked in. Setup checks Python3.11+ before creating a virtual environment.

The source packager uses tracked and non-ignored working files without staging
or committing. It checks required docs/assets, local-output exclusions, common
credential/private-key patterns,100MiB file sizes, copyright/served-license
consistency and key documentation/media links. This is a focused packaging check,
not a security audit. The ZIP includes a per-file SHA-256 manifest.

A candidate ZIP was extracted to a fresh directory. `npm run setup` installed
into a new Python3.12 virtual environment and new frontend dependency directory.
About regeneration worked without `docs/demo-video/out`, raw recordings, audio
caches or Remotion. All32 tests, build and submission checks passed.
A fresh isolated Chromium context against that extracted app verified actual
Relate import and OPFS close/reopen readback, offline reload, five successful
checks including both cable schematics, a direct graph query with browser
networking disabled, five server receipts, zero pending observations and all
five manager results. Both language pages loaded all three videos and the
served license. This was browser offline emulation, not hardware airplane mode.

Authoring TypeScript initially exposed imports into moved/ignored production
outputs; small fictional graph/timing fixtures are now committed and those
imports use the fixture directory. The default timeline metadata is included.
Video TypeScript check passed without changing exported media.

The Devpost thumbnail is1200×800PNG and JPEG, both under5MB. A vector source is
included; the1200px output and360px gallery preview were visually inspected.
Official event requirements were checked on2026-12-11; see `docs/SUBMISSION.md`
for the required public repository/topic and final public video-link steps.
GitHub Actions configuration was added but remote CI was not executed. No
repository visibility change, push, video upload or Devpost submission occurred.
Docker and physical-iPad behavior remain unverified. Evidence summary:
`docs/submission/validation.json`; detailed local browser records remain under
`docs/demo-video/out/production/launch-202612/`.


The final source ZIP also passed setup with `backend/requirements.lock.txt`,
page regeneration, all32 tests, build and source checks in a second fresh
directory. Optional video tooling installed there and passed TypeScript checks.
Frontend runtime `npm audit --omit=dev` reported zero vulnerabilities on this
date. The optional video workspace audit identified an affected transitive
WebSocket package; Remotion was advanced together from4.0.547 to4.0.549 and its
resolved lock audit then reported zero vulnerabilities. Exported movies were
not regenerated or changed. These are dependency-audit results at this date,
not a security certification. README presents the default English evaluation
path without language-selection or reviewer-guide navigation.


## 2026-12-11 — GitHub publication

Published the prepared source and selected media to `main` at commit
`25a7cd25c488df05f6ae1a10fe3efb944f21c21b`. The remote README blob and commit
matched the local checkout. Set `relate` and `relate-neo4j-hackathon` topics.
GitHub Actions run48583387312 completed successfully: fresh Ubuntu setup,
32 tests, About regeneration, production build and source-delivery checks.
After explicit approval, changed repository visibility from private to public.
Devpost submission and public video hosting remain separate outstanding steps.


## 2026-12-11 — Submission-review refinements and returned findings

README now opens with the concrete cable-to-port question and names both
Prepare work and Prepare for offline use. The English Devpost story has a
concrete opening and ends after Tools and AI disclosure; submission work notes
are separate. The old GitHub attachment URL returned404 when opened directly,
although GitHub rendered it as a player. It was removed as the primary entry.
A working public raw-MP4 link is used pending a supported YouTube upload.

The English concept movie retains all earlier scene timing, including the cable
trace and diagram/local-graph correspondence from70.933s to90.733s. Added a
5-second manager-results scene before the closing. It shows actual received
results and a five-findings summary backed by the five-observation capture.
Matthew neural narration says: Back online, Morgan receives all five inspection
findings. The insert uses the same steady-gain background score, with no ducking.
The closing shifts by5seconds; total duration is101.700s (3051 frames at30fps).
Both English and Japanese caption tracks were retimed.

Full H.264/AAC decoding, exact stream/container duration, subtitle ordering and
limits passed. Mix maximum is-4.6dB. The retained cable/local-graph sequence has
SSIM0.999586 against the previous movie after encoding. The new result panel was
visually inspected. Root build and32 tests passed. No physical-iPad or
independent listening claim is added. Detailed local evidence:
`out/production/launch-202612/return-results-validation.json`.


## 2026-12-11 — English demo typography

Fixed the English caption renderer: highlighted Relate is now inside one normal
inline sentence rather than a separate flex child. A shared caption-layout
fixture gives all23 cues semantic line breaks, at most two lines and1120px
width at1280×720. The selected movie's burned captions were repainted using
those layouts; English VTT/SRT follow the same line breaks. Assignment, local
graph and rack-reference side text respect explicit phrase boundaries, including
Read it locally / with Relate.

Reviewed complete frames at29/47/57/61/81/87/93/99seconds. The57s and81s Relate
spacing is clear, long sentences no longer end with an isolated final word,
and right-side headings/copy fit their panels. Root production build,32 tests
and source-delivery checks passed. The AAC stream is byte-identical
to the previous101.700s movie; all3051 frames and the complete audio decode.
Timing, voice and BGM are unchanged. Authoring TypeScript and Python syntax
checks passed. Local evidence: `typography-validation.json` and
`typography-review/after-contact.jpg` under the current production directory.

## 2026-12-11 — Remove caption background rectangle

The opening title no longer receives a caption mask. Later captions use
transparent text plates over paper pixels sampled from the decoded video,
avoiding the RGB/YUV level mismatch that produced a gray rectangle. Visually
reviewed the title, local graph and closing frames; background samples above,
inside and below the caption area match at 1.5/57/81/97/99 seconds. The full
101.7-second movie decodes and its AAC stream remains byte-identical. Root
build, 32 tests and submission checks passed. Local evidence:
`title-band-validation.json` and `title-band-review/fixed-*.png`.
