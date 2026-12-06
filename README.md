# GraphSatchel

**The right context. Anywhere.**

A working prototype for pre-refresh data-center inspections in disconnected areas. Operations manages the whole building. Each field technician carries only the RDF subgraph needed for an assigned task and permitted by their rights. Relate runs the local property graph in a dedicated browser worker, backed by OPFS.

All people, tenants, locations, hardware and inspection records are fictional. The English interface is designed for desktop reviewers and an iPad field workflow.

Demo materials: [bilingual slides](docs/demo-slides/README.md) and [video production / opening rough](docs/demo-video/README.md). The video rough uses existing screen captures; it is not a new recording of live offline operations.

## Run locally

Requirements: Node.js 22.6+ and Python 3.11+ (tested with Node 24 and Python 3.12). The first setup needs internet access to download dependencies.

```sh
npm run setup
npm run build
npm run dev
```

Open **http://localhost:3000**. The single FastAPI process serves the compiled web app and `/api`. `npm run setup` creates an isolated Python `.venv` and uses the frontend lockfile. Set `PYTHON=python3` if your system does not have a `python` command.

```sh
npm test
```

For frontend development, run `npm run dev` in the root, and `npm --prefix frontend run dev` in a separate terminal. Vite proxies `/api` to port 3000. Use the production build served by FastAPI for offline/PWA testing.

Alternatively:

```sh
docker compose up --build
```

The Compose port is deliberately bound to localhost. Docker is an optional delivery route; it was not executed in the build environment.

### Demo accounts

The role cards call a real session API; the server enforces the account’s permissions. All three deliberately public demo accounts use `fieldscope-demo` as the password. They are not suitable for private or production data.

| Account  | Role                    | Work                                                                         |
| -------- | ----------------------- | ---------------------------------------------------------------------------- |
| `morgan` | Facility manager        | All floors/customers; scope preview, rack grant changes, inspection receipts |
| `alex`   | Server technician       | WO-1042: S-12 pre-refresh survey in Aster’s level-02 suite                   |
| `sam`    | Interconnect technician | WO-1043: P-3 ports 7/8 in shared interconnect; WO-1044: Boreal S-31 survey   |

Use **separate browser profiles** to demonstrate two people simultaneously. A session cookie is shared by tabs in the same profile. An actor header detects accidental cross-tab account changes. Per-user local namespaces organize cached data; they do not prevent a device owner from reading another user’s browser storage.

## Main demonstration

1. Enter as **Morgan**. Explore levels 01–04 and the Aster/Boreal/Cobalt customer filter.
2. Open **Work orders → WO-1042 → Preview portable scope**. The central RDF graph is traversed dynamically. The export includes S-12, permitted ports/cables, remote endpoint references and location ancestors. S-14, S-20, R14, C-99 and P-3 port 9 are excluded.
3. Switch to **Alex**. Open WO-1042 and **Prepare for offline use**. The app verifies the TTL checksum, parses it with N3, imports it into Relate, closes and reopens the OPFS store, queries the persisted graph and only then commits the package metadata.
4. Choose **Simulate offline**. This blocks app API calls, but is explicitly a simulation. For a real disconnected test, stop the local server or turn off networking after preparing. Reload the app; open the saved task.
5. Inspect the asset tag and serial. Select Match / Mismatch / Unable to verify and **Save observation**. Use **Local graph** and **Connected context** to query Relate locally. Saved evidence survives a reload.
6. Restart the server / reconnect, exit simulated offline mode if enabled, and **Sync results**. IndexedDB records are marked submitted only after receiving server receipts. Retrying the same observation ID is idempotent.
7. Switch to **Morgan → Inspection results**. Review what was observed. Inventory remains unchanged.

See [docs/demo-script.md](docs/demo-script.md) for a short English presentation and [docs/architecture.md](docs/architecture.md) for the design.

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

See [docs/verification.md](docs/verification.md) for tested behavior and remaining device/model-quality validation. Model hosting revisions may change; the runtime package is locked, but production deployments should additionally pin and audit all model artifacts.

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
- The central inventory uses REC + Brick with a small IT extension. An optional Redfish snapshot adapter enriches known assets through explicit identity mappings; no live Redfish service is connected. See [the ontology profile](docs/ontology.md).
- Demo rights are server-owned explicit allowlists; the rack-revocation UI and task-assignment API exercise them. There is no general policy editor, identity-provider integration, MDM, device-bound key storage or encrypted local database in this prototype.
- Login shortcuts are public demo identities. Do not expose the demo publicly with private inventory. A production deployment needs real identity, device controls, audit retention and a reviewed policy model.
- Checks and work orders are seeded for the demonstration. No work-order authoring UI, camera evidence, background sync, physical door/rack control or automatic inventory edits are included.
- Browser package stores are retained so older evidence keeps its baseline. Production needs explicit retention and storage-recovery UX.
- No AWS, Neptune, Neo4j server or other paid service is required. Relate is integrated as `@relate/relate-wasm@1.2.0`; its upstream license is Apache-2.0. Other dependencies retain their respective licenses.

## Verification

See [docs/verification.md](docs/verification.md) for the exact automated and browser checks, including limitations. The optional Docker path and physical iPad installation are not represented as tested.

## Whole graph and portable graphs

The manager now opens on **Knowledge graph**: the full inventory represented as 50 resource nodes and 90 relationships. Select **Alex/Sam · visible resources** to show information entitlements, or a work order to highlight its server-extracted package. **Isolate scope** shows only that graph. The cards below compare current extraction previews; identical node topology can still have different property visibility. Use **Floor layout** for the original physical view.

The UI/PWA brand is now GraphSatchel. Existing internal database names, API headers, RDF namespace URIs, demo credentials and storage keys deliberately remain compatible with previously prepared work. The source workspace directory is still `fieldscope`; the downloadable archive uses `graphsatchel` as its root directory.

### Field graph exploration

For Sam or Alex, open a prepared work order with **View local graph**. Switch between **Hierarchy** (location and containment) and **Network** (node-link graph). Both are read from the task's persisted Relate store and work offline. Select a resource to inspect its permitted context, use the focus control to zoom into its direct connections, or choose **Expand graph**. Relationship labels are shown around the selection; **All relationship labels** reveals the rest.

## Project overview and movie

Open **About GraphSatchel** from the entry screen or either role’s sidebar. The English project page at `/story.html` presents the product’s value, Sam’s cable-inspection story, the RDF ontology model, actual Relate architecture and prototype boundaries. It is a project showcase, with technical details behind expandable sections. The page is included in the offline application cache.

`docs/demo-script.md` now follows that same Sam / WO-1043 story in a two-minute storyboard. The movie itself is not yet recorded.

## Visible evidence and issued-copy audit

- **Sam / Alex:** open a prepared task, then **Ask & evidence**. Select an asset and use **Where is it?**, **What connects to it?**, or **Show recorded details**. These explicit questions execute the real Relate read tools without loading a model. Free-text questions still require Gemma preparation. Answers include an interactive evidence graph, clickable resources and relationships, and **Expand evidence** for full-screen reading.
- **Morgan:** open **Ask & carried context**. Choose the whole facility or a specific issued copy by assignee, work order, time and ID. The map shows that copy within the full graph; **Show only carried context** removes other resources. A resource picker and full-screen graph make small nodes easier to inspect.
- The issued-copy audit records the immutable exported TTL, exact nodes/links/properties, extraction reasons, inventory/policy versions and hash. Task previews never appear as issued copies. Older packages explicitly say when an extraction reason was not recorded.
- **Issued** and **Device save confirmed** are separate states. Confirmation is sent after local Relate readback and IndexedDB package saving. A failed confirmation is retried via **Sync results**, even with no pending observations. Confirmation is a client report, not device attestation or live monitoring.
- The manager imports the selected graph into a separate manager Relate store for evidence queries. Historical package content is not recomputed from current permissions. Existing receipt and inspection behavior is preserved.
