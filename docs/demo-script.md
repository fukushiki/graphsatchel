# GraphSatchel — two-minute English demo

For the current Alex / WO-1042 slide walkthrough, see [the Marp deck, PDF and editable draw.io diagrams](demo-slides/README.md).

This storyboard targets a maximum of two minutes. Rehearse and edit to fit; timings are a production plan, not a recorded video. All people, facility data and observations are fictional.

## 00:00–00:20 · One task. Limited access. No connection.

**On screen:** Show Sam’s P-3 work order and the fictional secure-room setting.

**Voiceover:** Tomorrow, a customer’s server is being replaced. Today, Sam must verify the cable labels at its shared patch panel. Inside the secure room, his tablet must stay offline. He needs connection details, but not access to every customer’s infrastructure.

## 00:20–00:40 · Carry only the context that matters.

**On screen:** As Morgan, select WO-1043 in the whole graph, then isolate its scope.

**Voiceover:** An ontology describes the equipment, its location, and its connections. GraphSatchel combines those relationships with Sam’s task and permissions to extract a focused graph. Sam can see the remote server as context without seeing its full inventory details.

## 00:40–01:00 · Prepared online. Useful offline.

**On screen:** As Sam, prepare WO-1043. Show Local graph verified. Disconnect and reload.

**Voiceover:** Sam prepares the work package before entering. The permitted Turtle data is imported into Relate, persisted on the device, and reopened to verify it. Now disconnect and reload: the saved graph is still available.

## 01:00–01:35 · Follow the connections. Capture the evidence.

**On screen:** Open View local graph. Trace P-3 → Port 8 → C-10 → S-12 / NIC 2. Open inspection, select port 8, save Mismatch / C-18.

**Voiceover:** Sam follows the connection from panel port eight, through cable C-10, to the server’s second network port. Relate queries these relationships locally. The physical label reads C-18 instead. Sam records the mismatch offline. This is evidence to investigate, not proof that the cable is connected incorrectly.

## 01:35–01:50 · Return the evidence.

**On screen:** Reconnect, sync, then switch to Morgan’s Inspection results.

**Voiceover:** Back online, Sam syncs the observation. Morgan receives the mismatch for review before the replacement. The original inventory stays unchanged, and repeated submissions do not create duplicate evidence.

## 01:50–02:00 · Carry the context. Keep working.

**On screen:** Close on the project name and the scoped graph.

**Voiceover:** GraphSatchel turns connected facility knowledge into task-scoped, portable context. Powered by Relate, ready for the other side of offline.

## Recording notes

- Use one task throughout: Sam / WO-1043 / Patch panel P-3 ports 7 and 8.
- C-18 is an example observed label entered in the inspection form, not a new inventory resource. Do not change the graph baseline.
- For real offline proof, prepare first, stop the application server, reload the app and query the graph. Restart before syncing. The Simulate offline button blocks app API calls but is not physical disconnection; label it honestly if used.
- Login shortcuts are fictional demo identities. Show only the scoped view after switching to Sam.
- Local graph verified reflects a real Relate close/reopen and readback check, not a decorative badge.
- Physical iPad airplane-mode testing remains outstanding. A desktop recording must not imply it was tested on an iPad.
- Rehearse role switches and screen captures. Keep technical details on the project page; do not spend the movie reading the architecture.

## Alex alternative — 30-second Relate walkthrough

Use this as a short alternate walkthrough for WO-1042; the main Sam storyline above remains separate.

- **0–7s, Morgan / Facility overview:** “Operations sees the whole building. Alex needs only the graph for one assigned inspection.” Show the four-floor building and WO-1042 destination; this highlights a destination in the full inventory, not the exported scope.
- **7–15s, Alex / prepared WO-1042:** “His permitted context is imported into Relate, closed and reopened on this device.” Show the building overview, Level 02 → Aster compute → R12, and the local Relate resource/relationship counts. Prepare the work beforehand; never imply that merely downloading proves offline readiness.
- **15–22s, rack and uplink:** “Relate keeps location and cable relationships queryable offline.” Enter the rack, select `Trace uplink A`, and follow NIC 1 → C-8 → P-3 / Port 7. `Explore local graph` opens the existing Relate-backed exploration view; select a resource to execute the fixed local Cypher query. Camera motion itself does not issue a query.
- **22–30s, observation and return:** “Alex records evidence offline and syncs it later. The inventory baseline stays unchanged.” Save an observation and show the receipt-confirmed submission. Use prearranged connectivity controls; identify any simulated network isolation accurately.

The CSS schematic explains the relationships stored in Relate. It is not a digital twin, a physical navigation route or proof of real port geometry. Optional local AI is not needed for this walkthrough.

## Optional Alex extension — local LLM questions

This is a proposed scenario, not a verified inference transcript. Add it after tracing the uplink. Allow about 20 seconds to explain the flow, plus actual generation latency; prepare the model before the presentation.

1. Open **Ask & evidence** on Alex's prepared WO-1042. Expand **Enable free-text questions with Gemma 3 1B** and choose **Prepare Gemma for offline use** while online on a compatible WebGPU device. Proceed only after the fresh cache-only worker check succeeds and the UI shows **Cache-only AI ready**. After reopening, use **Load cached Gemma**.
2. Disconnect browser networking. Ask **Where is S-12?** using **Ask locally**. Verify the retrieved hierarchy reaches Rack R12, Aster compute, Level 02 and Harbor Data Center.
3. Ask **Where does cable C-8 go?** Verify the evidence includes S-12 NIC 1, C-8 and P-3 Port 7. Gemma selects a supported tool and summarizes; validated fixed Relate queries retrieve the facts from the local package. Read the evidence chips and graph rather than relying on exact generated wording.
4. If time permits, ask **Where is S-20?** The assistant must leave it unresolved in this package without claiming nonexistence or permission denial.

Successful Gemma generation, answer quality and full model offline restart remain unverified. If model preparation fails, explain the limitation and show **Where is it?** / **What connects to it?** as direct Relate queries. Do not present those deterministic results as LLM inference. Queries do not complete inspection checks or alter observations/inventory.
