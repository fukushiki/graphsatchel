# GraphSatchel

**Which port does Server S-12’s cable connect to—even when the network is down?**

GraphSatchel is a working prototype for pre-refresh inspections in a multi-tenant data center. A manager reviews the whole facility; a technician carries only the ontology subset needed for one assigned job and permitted by their rights. The technician queries that graph offline through **actual Relate WASM**, saves observations, then returns the evidence to the manager.

All people, customers and equipment are fictional.

<p align="center"><img src="docs/submission/devpost-thumbnail.png" alt="GraphSatchel carries the permitted equipment graph from the whole facility to an offline field tablet." width="720" /></p>

## Demo

[Watch Demo](https://raw.githubusercontent.com/fukushiki/graphsatchel/main/frontend/public/media/graphsatchel-demo-en-calm-v3.mp4)

## Run locally

Requirements: **Node.js 22.6+** and **Python 3.11+**. Initial dependency installation needs internet access. The basic demo needs no API keys, AWS account, model download or Docker.

```sh
git clone https://github.com/fukushiki/graphsatchel.git
cd graphsatchel
npm run setup
npm run build
npm run dev
```

Open [the app](http://localhost:3000) or [the project overview](http://localhost:3000/story.html). The overview includes a short demo and compact Alex/manager walkthrough videos; these are included in the source delivery.

`setup` creates a local Python `.venv` and installs pinned Python dependencies and locked frontend dependencies. To select Python explicitly, use `PYTHON=python3.12 npm run setup` (PowerShell: `$env:PYTHON="python"; npm run setup`). Stop the server with Ctrl+C. If port 3000 is busy, use `npm run dev -- --port 3001` and keep using that origin throughout the offline demo.

## Try the main scenario

1. Choose **Start Alex’s demo**. Alex Rivera is inspecting **Server S-12 / WO-1042** before replacement.
2. Select **Prepare work → Prepare for offline use**. Wait for **Local graph verified**: the package is imported into Relate, closed, reopened and queried before it is ready.
3. Select **Simulate offline**, reload, and reopen the saved task. Inspect the asset tag, serial number, rack position and both uplinks. Choose **Matches → Save observation** for each check. The cable scenes are interactive fictional schematics.
4. Explore **Local graph** or ask a direct graph question. Equipment, locations, cables and ports are read from the reopened local engine. Direct questions do not require an LLM.
5. Reconnect and select **Sync results**. Only server receipts clear the pending observations.
6. Switch to **Morgan**, the manager. Preview the portable scope, confirm the device-saved copy, and read the five returned observations. Results remain separate from the inventory.

**Restart demo** repeats the checklist without deleting previous evidence. For two people at once, use separate browser profiles: tabs in one profile share a session. Demo identities `alex`, `morgan` and `sam` use the intentionally public password `fieldscope-demo`.

The app's offline switch is explicitly a simulation. A stronger desktop check prepares the app and graph, stops the server, reloads, queries and saves, then restarts the server to sync. Physical-iPad installation and airplane-mode testing remain unverified. Keep the same browser profile and origin; changing localhost to 127.0.0.1 or changing ports uses different local storage.

## Watch the workflow

After starting the app, open [the project overview](http://localhost:3000/story.html#videos).
The demo link above opens the complete video without signing in. The longer Alex and Morgan
walkthroughs are linked below and can also be played in the project overview.

| Included recording | Duration |
| --- | --- |
| [Demo](frontend/public/media/graphsatchel-demo-en-calm-v3.mp4) | 1:42 |
| [Alex · field walkthrough](frontend/public/media/graphsatchel-alex-guide-en-v1.mp4) | 3:45 |
| [Morgan · manager walkthrough](frontend/public/media/graphsatchel-manager-guide-en-v1.mp4) | 1:52 |

The demo is 101.7 seconds. The longer guides are supplementary. The
video is publicly accessible without running the app; localhost links require
the app to be running.

## Why the ontology matters

A screenshot captures one view. A graph can answer the next question: where is this server, which ports belong to it, and where does this cable lead? FastAPI/RDFLib derives a task-scoped Turtle package from the work order and permissions. A fixed mapping imports it into the local property graph. The UI reads back from **Relate in a dedicated worker with OPFS persistence**.

The manager's full graph has 50 resources. Alex's scoped package has 15: unrelated equipment, forbidden racks and unauthorized connections are excluded from the export. Information visibility, physical access and inspection rights are distinct. This is explicit graph traversal and policy filtering, not OWL reasoning or NL2SPARQL.

Observations are append-only. Submission retries are idempotent. Changed authority routes returned evidence to review, and central revocation cannot erase a disconnected copy. This is a fictional prototype with public demo identities, not a production identity or device-security system.

## How it uses Relate

- **Mode:** persistent browser directory storage via **Relate WASM 1.2.0 + OPFS**, running in a dedicated worker; the prepared graph is not an in-memory mock.
- **Why:** the field device must reopen and query the same permitted relationships after reload, without a database server or network connection.
- **Graph model:** equipment, racks, location ancestors, ports and cables, linked by containment, location and endpoint relationships. Parameterized Cypher reads support graph browsing and direct questions.

## Where the data lives

The worker opens `opfs://fs_<user>_<package-id-without-hyphens>`. Its persistent
files live under `relate/fs_<user>_<package-id-without-hyphens>/` in the current
origin's browser-private file system, including Relate's `catalog` and `slot-*`
files. They are created during task preparation, not inside the Git checkout.
The source inventory is [backend/inventory.ttl](backend/inventory.ttl).

To inspect the store, prepare Alex's job in desktop Chrome, wait for **Local
graph verified**, then run this read-only snippet in that app tab's DevTools
Console to list the actual store directories:

```js
const opfs = await navigator.storage.getDirectory();
const stores = await opfs.getDirectoryHandle("relate");
for await (const [name] of stores.entries()) console.log(`relate/${name}/`);
```

Reload and reopen **Local graph** to query the persisted store. **Export TTL**
provides the scoped source snapshot; it is not a native Relate database export.
IndexedDB separately holds package metadata and pending observations. Do not
clear site data before completing the offline/sync demonstration.

## Verification

```sh
npm test
npm run build
npm run check:submission
```

The source check verifies the required documentation, selected media, license
and local-file exclusions. The repository itself is the submission source;
reviewers install and run it using the commands above.

## Repository map

| Location | Purpose |
| --- | --- |
| [frontend/src](frontend/src) | Manager/technician UI, Relate worker, OPFS lifecycle and local outbox |
| [backend](backend) | FastAPI, fictional inventory, permissions, scoped Turtle export and receipts |
| [docs/architecture.md](docs/architecture.md) | Architecture and persistence contracts |
| [docs/ontology.md](docs/ontology.md) | REC/Brick profile and mapping |
| [docs/user-guide.md](docs/user-guide.md) | Detailed UI, optional Gemma, inspection and audit behavior |
| [docs/verification.md](docs/verification.md) | Dated checks and unverified environments |
| [docs/SUBMISSION.md](docs/SUBMISSION.md) | Delivery contents and submission preparation |
| [docs/demo-video](docs/demo-video) | Optional authoring source and current media notes |
| [frontend/public/media](frontend/public/media) | Selected demo/guide videos, posters and captions |

The optional Gemma assistant needs a separate model preparation and WebGPU; it is not required for inspection or direct graph questions. Optional Docker instructions remain in [the technical guide](docs/user-guide.md); Docker has not been verified. HTML overview pages are cached with the app, but large videos are not included in offline preparation.

Submission graphics and a reviewable English Devpost draft are in [docs/submission](docs/submission/README.md).

## License and credits

© 2026 fukushiki. Project code is licensed under the [MIT License](LICENSE). Third-party libraries and ontology vocabularies retain their own licenses; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

OpenAI Codex assisted implementation, design, recording, editing and verification. The icon was AI-generated; the video background music is original. Amazon Polly generated the recorded narration; runtime does not call AWS. See the media notes for production details.
