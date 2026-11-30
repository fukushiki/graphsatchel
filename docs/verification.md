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
