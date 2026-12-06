# Verification record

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
