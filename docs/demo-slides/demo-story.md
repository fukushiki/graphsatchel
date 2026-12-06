---
marp: true
size: 16:9
theme: default
paginate: true
title: GraphSatchel — A Relate demo story
description: Alex's pre-refresh inspection, from the whole building to a queryable offline graph
author: GraphSatchel
footer: GraphSatchel / Relate hackathon demo
style: |
  section { font-family: Arial, sans-serif; padding: 42px 54px; background: #f7f9fc; color: #18334e; font-size: 25px; justify-content: flex-start; }
  h1 { font-size: 39px; line-height: 1.12; margin: 0 0 12px; color: #18334e; letter-spacing: -1px; }
  h2 { font-size: 26px; color: #18334e; margin: 0 0 10px; }
  p { margin: 0 0 16px; }
  strong { color: #1558d6; }
  .subtitle { color: #526c85; font-size: 23px; margin-bottom: 26px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 26px; align-items: start; }
  .wide { grid-template-columns: 300px 1fr; }
  .screen { width: 100%; object-fit: contain; border: 1px solid #d2deea; border-radius: 8px; background: white; }
  .roles .screen { height: 285px; object-fit: contain; }
  .roles h2 { font-size: 25px; margin: 0 0 10px; }
  .roles p { font-size: 22px; margin-top: 12px; }
  .hero { grid-template-columns: 420px 1fr; align-items: center; height: 540px; }
  .hero h1 { font-size: 58px; margin-bottom: 24px; }
  .hero .screen { height: 400px; object-fit: contain; }
  .tag { font-size: 17px; color: #16866b; margin-bottom: 22px; letter-spacing: 2px; font-weight: 700; }
  .caption { font-size: 17px; color: #526c85; line-height: 1.4; margin-top: 12px; }
  .callout { font-size: 24px; color: #155d4b; padding: 16px 20px; background: #e5f4ec; border-left: 4px solid #16866b; margin-top: 20px; }
  .diagram { width: 100%; height: 300px; object-fit: contain; margin-top: 18px; }
  .diagram.return { height: 270px; }
  .graph-shot { display: block; height: 440px; width: auto; max-width: 100%; object-fit: contain; margin: 0 auto; }
  .rack-shot { width: 100%; height: 330px; object-fit: contain; }
  .path { font-size: 27px; line-height: 1.5; margin-top: 20px; }
  .path span { display: block; padding: 10px 0; border-bottom: 1px solid #d5e1ec; }
  .code { font-family: Arial, sans-serif; font-size: 17px; line-height: 1.5; padding: 14px 18px; background: #eaf0f6; margin-top: 16px; white-space: pre-wrap; }
  footer { left: 54px; bottom: 18px; font-size: 13px; color: #60758c; }
  section::after { font-size: 13px; color: #60758c; right: 34px; bottom: 18px; }
  .proof { display: grid; grid-template-columns: 1.1fr 1fr; gap: 44px; margin-top: 35px; }
  .proof p { font-size: 25px; line-height: 1.45; margin-bottom: 22px; }
  .proof p.caption { font-size: 18px; line-height: 1.5; }
  .model-roles { display: grid; grid-template-columns: 1fr 1fr 1.3fr; gap: 30px; margin: 16px 0 8px; }
  .model-roles p { font-size: 23px; line-height: 1.4; }
  .diagram.model { height: 225px; margin-top: 0; }
  .questions { width: 100%; border-collapse: collapse; margin: 8px 0 10px; font-size: 23px; }
  .questions th, .questions td { text-align: left; padding: 14px 16px; border-bottom: 1px solid #d5e1ec; background: transparent; }
  .questions th { color: #526c85; font-size: 20px; }
  .questions td:first-child { width: 40%; font-weight: 700; }
  .diagram.ai { height: 185px; margin-top: 0; }
---
<!-- _paginate: false -->
<!-- _footer: "" -->
<div class="grid hero">
<div>
<p class="tag">RELATE HACKATHON DEMO</p>

# GraphSatchel

Carry a queryable graph into an offline inspection

<p class="caption">Alex Rivera / WO-1042<br>Harbor Data Center<br>Fictional facility and demo identities</p>
</div>
<img class="screen" src="assets/cover-orientation.png" alt="The authorized Level 02 destination in the building schematic">
</div>

<!--
Notes: Open with the field problem. Alex must verify a server before replacement, inside a facility where the demo workflow requires working offline. Relate preserves the connected knowledge he needs on the device. The building geometry is illustrative.
Sources: ../PROJECT_CONTEXT.md, ../architecture.md, ../../frontend/src/InspectionScene.tsx. Screenshot: ../verification-assets/inspection-3d/building-field.png, cropped to the destination schematic.
Timing: 0–8 seconds.
-->

---

# One building, two responsibilities
<p class="subtitle">Morgan prepares the work. Alex carries only its permitted context</p>

<div class="grid roles">
<div>
<h2>Morgan / Facility manager</h2>
<img class="screen" src="assets/manager.png" alt="Manager building view with multiple floors and tenant areas">
<p>See the facility inventory.<br>Assign work and review returned evidence.</p>
</div>
<div>
<h2>Alex / Field technician</h2>
<img class="screen" src="assets/destination.png" alt="Alex's authorized destination on Level 02">
<p>Inspect S-12 in Rack R12.<br>Keep unrelated customer data outside the package.</p>
</div>
</div>
<p class="caption">Visible context does not grant physical access or inspection rights.</p>

<!--
Notes: Morgan sees the facility-wide source graph. The operations screenshot was captured in desktop Safari for this deck, with all four floors visible. The server derives Alex's scope from the assigned work order and permissions. Alex's package excludes S-14 as irrelevant, S-20 / R14 as forbidden, and C-99 / port 9 as unauthorized connections. Do not switch the technician to the manager inventory endpoint.
Sources: ../../backend/app.py scope(), permitted(), package(); ../verification.md. Screenshots: current Safari operations view captured for this deck (assets/manager.png), and building-field.png in ../verification-assets/inspection-3d/.
Timing: 8–20 seconds.
-->

---

# Alex knows where to go and what to inspect
<p class="subtitle">WO-1042 checks Server S-12 before the refresh</p>

<div class="grid wide">
<div class="path">
<span>Harbor Data Center</span>
<span><strong>Level 02</strong></span>
<span>Aster compute (A2)</span>
<span>Rack R12</span>
</div>
<div>
<img class="screen" style="height:360px" src="assets/destination.png" alt="Building overview with Level 02, Aster compute and Rack R12 highlighted">
<p class="caption">The screen stops at the destination. Alex chooses “Inspect Server S-12” to enter the rack view.</p>
</div>
</div>
<p class="caption">Schematic layout. The field view shows only floors and areas included in Alex's package.</p>

<!--
Notes: Walk through the hierarchy before opening the rack. Location relationships come from the graph reopened from local Relate. The app does not know the actual floor plan or walking route. This diagram is an orientation aid, not an indoor navigation system.
Sources: ../../frontend/src/BuildingOrientation.tsx, ../../frontend/src/inspection-scene.ts locationNodes(), ../../backend/seed.py inventory(). Screenshot: building-field.png.
Timing: 20–30 seconds.
-->

---

# REC + Brick describe the facility graph
<p class="subtitle">Redfish JSON snapshots can enrich known IT assets through an explicit RDF mapping</p>

<div class="model-roles">
<div><h2>REC</h2><p>Building, level and zone.<br>Where Alex needs to go.</p></div>
<div><h2>Brick</h2><p>Rack and equipment types.<br>What Alex needs to inspect.</p></div>
<div><h2>GraphSatchel extension</h2><p>IT ports, cables and rack mounting.<br>Work orders and permissions.</p></div>
</div>

<img class="diagram model" src="assets/ontology-relate.svg" alt="Optional Redfish JSON snapshot maps to a candidate REC and Brick RDF inventory, followed by review and adoption, task scoping and the local Relate graph">
<p class="caption">The snapshot adapter maps attributes and cable endpoints to existing assets. Live Redfish access and rack-placement conversion are outside this implementation.</p>

<!--
Notes: REC supplies spatial classes, while Brick supplies rack/equipment vocabulary. The IT extension gives physical ports and cables explicit types and endpoints. Redfish is the optional input format: an explicit service-qualified identity map translates JSON resources into a candidate central RDF graph for review. It does not automatically replace the demo inventory. ComputerSystem supplies serial/model/asset-tag attributes, Port resolves known identities, and Cable supplies endpoint references. Provenance remains central. RackOffset starts at zero and needs units/height to become a UI U-span, so the adapter preserves the existing rack position. A server-side compatibility projection preserves the version-1 scoped Turtle and Relate contract. No generic OWL reasoning, complete SHACL conformance or live BMC connection is claimed.
Sources: ../ontology.md, ../../backend/ontology.py, ../../backend/ontology.ttl, ../../backend/redfish.py, ../verification.md REC/Brick source model and Redfish snapshot ingestion. Brick/REC integration: https://docs.brickschema.org/extra/brick-rec.html . DMTF resource definitions: https://redfish.dmtf.org/schemas/DSP2046_2022.2.html . Diagram: relate-workflow.drawio, Ontology and Redfish page.
Timing: 30–45 seconds.
-->

---

# Relate keeps the task graph on the device
<p class="subtitle">Offline readiness requires a saved graph that survives reopening</p>

<img class="diagram" src="assets/prepare-relate.svg" alt="Facility knowledge and permissions produce a scoped Turtle package, which Relate imports, closes, reopens and verifies">

<div class="callout">“Local graph verified” follows the actual Relate persistence check</div>
<p class="caption">Alex's demo package contains 15 resources and 16 relationships. Relate runs in a dedicated worker with OPFS storage.</p>

<!--
Notes: Explain why Relate is central. The server checks ownership and permissions, then exports Turtle. The worker checks SHA-256, imports into a fresh OPFS store, closes and reopens it, and reads the graph back. Only then does the app mark the package ready. The prior completed package remains intact if preparation fails. The UI reads the persisted graph rather than using downloaded graph JSON as its visualization source.
Sources: ../../backend/app.py package(), ../../frontend/src/graph.worker.ts prepare/read, ../../frontend/src/App.tsx prepare(). Diagram: relate-workflow.drawio, Prepare the local graph page.
Timing: 45–58 seconds.
-->

---

# Explore the same Relate graph in two views
<p class="subtitle">Hierarchy explains location. Network exposes connections</p>

<img class="graph-shot screen" src="assets/local-graph.png" alt="Current Local Graph screen with side-by-side Hierarchy and Network projections of the same 15-resource, 16-relationship Relate graph">
<p class="caption">Select a resource in either view. Shared selection updates the highlights and the asset context's local Cypher query.</p>

<!--
Notes: Show Both views and, if useful, one single-view button. Select S-12 / NIC 1 in Network. The Hierarchy highlight and asset context follow the same selection. The local engine executes the fixed neighborhood query in graph.worker.ts: MATCH (a:Resource)-[r:LINK]->(b:Resource) WHERE a.key = $key OR b.key = $key RETURN a.key AS source, b.key AS target, r.relation AS relation. The drawing library is React Flow; Relate supplies persistence and queries. Camera motion and layout switching do not execute a graph query themselves.
Sources: ../../frontend/src/FieldGraph.tsx, ../../frontend/src/relate.ts, ../../frontend/src/graph.worker.ts, ../verification.md Follow-up browser verification. Screenshot: local-graph-comparison.png, desktop Safari.
Timing: 58–71 seconds.
-->

---

# Verify the server, then follow its uplink
<p class="subtitle">S-12 occupies 12–13U. Uplink A connects NIC 1 through C-8 to P-3 / Port 7</p>

<div class="grid">
<div>
<h2>Rack R12 / Front</h2>
<img class="rack-shot screen" src="assets/rack-front.png" alt="Rack front with S-12 highlighted across 12U and 13U">
</div>
<div>
<h2>Rack R12 / Rear and remote endpoint</h2>
<img class="rack-shot screen" src="assets/uplink-a.png" alt="S-12 NIC 1, cable C-8 and P-3 Port 7 in separate Rack R13">
</div>
</div>
<p class="caption">P-3 is in Rack R13 and is context only for Alex. Port positions are illustrative. The physical cable route is unknown.</p>

<!--
Notes: Choose Verify rack position, then Trace uplink A. Read the label on site and compare it with the graph. U numbers increase upward. Missing occupancy is not shown as empty. The origin_port reference selects NIC 1, and endpoint edges supply C-8 and P-3 Port 7. Uplink B uses NIC 2, C-10 and P-3 Port 8. These images crop the rack detail from real application captures and omit the surrounding older toolbar.
Sources: ../../backend/app.py CHECKS, ../../backend/seed.py inventory(), ../../frontend/src/inspection-scene.ts portConnections(). Screenshots: rack-front.png and uplink-a-rear.png in ../verification-assets/inspection-3d/.
Timing: 71–83 seconds.
-->

---

# Ask Gemma, inspect the Relate evidence
<p class="subtitle">Optional scenario: prepare Gemma 3 1B online before disconnecting</p>

<table class="questions">
<thead><tr><th>Ask in English</th><th>Evidence to verify in the local graph</th></tr></thead>
<tbody>
<tr><td>“Where is S-12?”</td><td>Harbor / Level 02 / Aster compute / R12</td></tr>
<tr><td>“Where does cable C-8 go?”</td><td>S-12 / NIC 1, C-8, P-3 / Port 7</td></tr>
</tbody>
</table>

<img class="diagram ai" src="assets/local-llm.svg" alt="Gemma proposes a read-only tool, the application validates the tool and resource, Relate retrieves local evidence, and Gemma summarizes it alongside an evidence graph">
<p class="caption">Scenario only: successful Gemma inference and offline model restart remain unverified. If AI is unavailable, use “Where is it?” / “What connects to it?” for direct Relate queries.</p>

<!--
Notes: This is a proposed local-LLM demo, not a screenshot or a successful model transcript. Before recording, open Alex WO-1042, Ask & evidence, Enable free-text questions with Gemma 3 1B. On a secure origin with a compatible WebGPU device, Prepare Gemma for offline use while online. First download/warmup may take minutes and is outside the presentation timing. Continue only after the fresh cache-only worker loads and generates successfully and the UI shows Cache-only AI ready. After reopening, use Load cached Gemma. Actually disconnect browser networking and type the English questions shown here, then choose Ask locally. These are expected graph facts, not guaranteed AI wording: verify retrieved resource chips and evidence edges. The model selects locate/S-12 or connections/C-8, validation checks the scope, and fixed Relate queries collect evidence; the model then summarizes it. Camera movement itself is not inference or retrieval. As an optional boundary test, ask Where is S-20? The result must stay unresolved within this package, without claiming nonexistence or permission denial. Queries never mark checks complete or modify inventory. If preparation or generation fails, disclose that and demonstrate the direct query buttons without presenting them as LLM inference. No cloud inference endpoint is configured, and question-time fetches are cache-only. The prior browser attempt failed with Unable to find a compatible GPU; actual generation, answer quality and full model offline restart remain unverified.
Sources: ../../frontend/src/LocalAssistantPanel.tsx load()/ask()/trace(), ../../frontend/src/assistant.ts plan()/answer(), ../../frontend/src/assistant-tools.ts validatePlan()/collectEvidence(), ../../frontend/src/assistant.worker.ts, ../verification.md Gemma 3 1B assistant integration, ../../README.md On-device questions with Gemma 3 1B. Diagram: relate-workflow.drawio, Local LLM questions page.
Timing: 83–103 seconds for a narrated scenario with the model prepared in advance. Live generation latency may extend this segment. If no compatible device is available, present it as a scenario only.
-->

---

# Save evidence offline and return it for review
<p class="subtitle">An observation remains pending until the server returns a receipt</p>

<img class="diagram return" src="assets/return-evidence.svg" alt="Alex records an append-only observation, reconnects and syncs, and Morgan receives the evidence with a receipt">

<div class="callout">If authority changed while offline, evidence goes to review</div>
<p class="caption">The inventory baseline stays unchanged. Submission retries remain idempotent.</p>

<!--
Notes: For a live demo, save a uniquely identified observation while browser networking is disabled, then reconnect and sync. Explain that an observed label is evidence, not an automatic inventory edit. The completed desktop test saved one uplink-A observation offline and received exactly one submitted event after reconnection. The sync flow stores receipts in IndexedDB before the pending count clears. The outbox uses IndexedDB rather than Relate. No new observation was created solely for this slide deck.
Sources: ../../frontend/src/App.tsx save()/sync(), ../../frontend/src/storage.ts, ../../backend/app.py submissions(), ../verification.md 2026-12-06 Alex inspection schematic. Diagram: relate-workflow.drawio, Return inspection evidence page.
Timing: 103–115 seconds.
-->

---

# The demo shows Relate doing local graph work
<p class="subtitle">A prepared graph remains useful after the network disappears</p>

<div class="proof">
<div>
<h2>What the audience can see</h2>
<p>A saved graph reopens from <strong>Relate WASM / OPFS</strong>.</p>
<p>Selecting a resource runs a <strong>local Cypher query</strong>.</p>
<p>Location and connectivity guide the inspection.</p>
</div>
<div>
<h2>What we have verified</h2>
<p>Desktop Chrome and Safari graph interactions.</p>
<p>Browser-level network isolation, offline reload and save, then receipt-confirmed sync.</p>
<p class="caption">Physical iPad / Safari airplane-mode testing and successful Gemma inference / offline model restart remain unverified.</p>
<p class="caption">REC/Brick projection and Redfish conversion pass automated checks. The browser workflow after this migration remains unverified.</p>
</div>
</div>

<!--
Notes: Close on Relate's role rather than on the 3D animation. Historical browser checks used the earlier app baseline: Chrome DevTools Offline, not hardware airplane mode, and Safari preparation/graph interactions, not a full Safari offline save/sync cycle. The REC/Brick and Redfish implementation at 76bd1f7 passed build and 28 automated tests (16 backend, 12 frontend). The projected 295 triples match the pre-migration inventory. These checks do not establish a new browser/offline run after the migration or a live Redfish connection. All identities and infrastructure are fictional. This is a demo storyboard, not a recorded movie.
Sources: ../verification.md, ../PROJECT_CONTEXT.md, ../ontology.md. Implementation baseline: 76bd1f7. Screenshot provenance remains the historical captures documented in README.md.
Timing: 115–125 seconds.
-->
