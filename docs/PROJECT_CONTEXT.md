# GraphSatchel — project context for Codex

## Why it exists

GraphSatchel started as a Relate hackathon prototype. A technician doing a pre-refresh survey in a multi-tenant data center needs to trace equipment, ports and cables in an area with no usable network. A screenshot or checklist is not enough to answer follow-up questions. Copying the entire facility graph, on the other hand, would disclose unrelated customer infrastructure. The product should make the minimum authorized context available for **one assigned job**, keep it queryable offline, and bring back evidence for review.

The ontology matters because it connects equipment, ports, cables, racks and locations. It is not just a diagram: those relationships determine what gets carried and explain the technician's answers. Relate is the actual local query engine, not a label for the graph visualization. The prototype uses a fixed RDF-to-property-graph mapping, not general OWL reasoning.

The central inventory now uses REC spaces and Brick equipment with a small IT extension. A server-side compatibility projection preserves the version-1 scoped Turtle and Relate contract. An optional offline Redfish snapshot adapter enriches known assets; no live BMC is connected. See [the ontology profile](ontology.md) for mappings and limits.

## Who does what

- **Morgan, operations manager:** reviews the facility inventory, previews what the assigned technician can carry, distinguishes a generated preview from an issued copy and a device-confirmed save, and reviews returned observations.
- **Sam, field technician:** the alternative scenario inspects P-3 on WO-1043. The earlier English storyboard follows P-3 port 8 → C-10 → S-12 NIC 2 and records C-18. Preserve this scenario when working on that historical storyboard; a mismatch is evidence, not an automatic inventory edit.
- **Alex, field technician:** the current main interactive demo checks Server S-12 on WO-1042: asset tag, serial, rack position, uplink A (NIC 1/C-8/Port 7) and uplink B (NIC 2/C-10/Port 8). Current entry and About pages lead with Alex; the latest English guides use successful cable checks. See [the current media release](demo-video/launch-media.md) and [the Mac setup guide](LOCAL_SETUP_JA.md).

All identities and data are fictional. Desktop is the operations/reviewer surface; iPad is the field target.

## Design decisions to preserve

- FastAPI derives the portable Turtle package from the assigned work order and server-side permissions. Task relevance, information visibility, physical access and inspection rights are different checks. Verify exclusions in the **serialized export**, not just the UI.
- A dedicated worker imports the package into Relate WASM backed by OPFS. Check the checksum, then prove the graph survives close/reopen and can be queried before marking a package ready. Keep the prior working package if the new import fails.
- The PWA service worker caches the app, not server API responses. IndexedDB holds package metadata and the observation outbox. Offline observations are append-only. Repeated submission of the same observation must be idempotent, and the outbox clears only after the server issues a receipt. Stale permission or assignment sends evidence to review; it does not silently change inventory. Nothing remotely erases a copy already taken offline.
- Questions should show which relationships support the answer. Direct queries already provide a non-LLM route. Optional Gemma 3 1B runs locally through WebLLM and may select only validated, read-only tools against the prepared graph. Model preparation and offline package readiness are separate. Do not present an untested model path as working, or make basic inspection depend on it.

## Current priority: submission preparation

The accepted site uses the original explanation-led layout with small selected
video cards in both languages. Keep only the calm concept movie on the site.
The current reviewer scenario is Alex's five successful checks, followed by
Morgan's scope, saved-copy and returned-evidence views.

Use the root README and `docs/REVIEWER_GUIDE.md` as the recipient entry points.
App runtime and six selected videos are part of the source delivery; local
production recordings and voice/music caches are not. `npm run build:about`
uses committed template/translation/chapter metadata. Source packaging must
preserve the user's work and omit databases, credentials and generated caches.
See `docs/SUBMISSION.md` for packaging and the remaining event-specific checks.

Continue recording what actually passes in `docs/verification.md`. Do not infer
physical-iPad, hardware airplane-mode, Docker, live-model or CI execution from a
desktop build. Publication, remote pushes and actual submission remain separate
actions from preparing a reviewable local archive.

## Where to look next

- [README](../README.md): entry points, demos and boundaries.
- [Architecture and data contracts](architecture.md): scope, package contract and persistence.
- [Demo script](demo-script.md): proposed recording, not proof of a recording.
- [Verification log](verification.md): evidence and known gaps.
- [Mac setup (Japanese)](LOCAL_SETUP_JA.md): commands for this local checkout.

Hackathon submission and any public deployment are separate decisions. Treat this file as context, not permission to deploy, publish, submit, or use production data.
