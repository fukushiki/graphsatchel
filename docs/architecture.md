# Architecture and data contract

## System boundary

```mermaid
flowchart TB
  Manager[Manager browser] --> API[FastAPI: sessions and policy enforcement]
  API --> RDF[Central RDF inventory]
  API --> DB[SQLite: work orders and receipts]
  API --> Package[Task-specific TTL package]
  Package --> Worker[Dedicated worker: N3 and Relate WASM]
  Worker --> OPFS[OPFS: persistent local graph]
  Tablet[Technician PWA] --> Worker
  Tablet --> Local[IndexedDB: package manifest and outbox]
  Local -->|Explicit online submission| API
```

One origin serves both the static app and API. Deployment can be any host that runs Python with persistent storage and trusted HTTPS. The supplied local server and Docker configuration do not require a cloud provider.

## Scope extraction

The input is `(authenticated user, assigned work order, current graph, current policy)`.

1. Verify that the authenticated user owns the work order.
2. Verify inspection rights for the target and physical rights for its rack and area. A revoked rack blocks issuance.
3. Start from the target. Add permitted component ports, cables terminating on those ports, and authorized remote endpoints.
4. Add only permitted location/ownership ancestors. This traversal does not expand into all siblings or all nearby devices.
5. Project full permitted properties for full grants. For context-only grants, expose only type, label and approved parent links.
6. Drop links whose subject or object is outside the allowed node set. Serialized exports must not reveal forbidden endpoint IDs.
7. Bind the resulting snapshot to its user, task and versions. Store the exact issued package server-side for later submission validation.

`S-14` is an important distinction: Alex has rights for it, but the S-12 work order does not require it. `S-20` is both out of task and out of bounds. `P-3` is visible to Alex only as a minimal connection reference; seeing it does not grant permission to enter R13 or inspect it.

The export is a projection of the central TTL graph at request time. `backend/inventory.ttl` is not a set of per-device export files.

## Package contract

| Field                                                                   | Meaning                                                      |
| ----------------------------------------------------------------------- | ------------------------------------------------------------ |
| `id`, `user_id`, `task_id`                                              | Server-generated package ID and binding                      |
| `target`, `title`, `description`, `checks`                              | Assigned inspection and expected baseline                    |
| `inventory_version`, `policy_version`, `schema_version`, `task_version` | Snapshot provenance                                          |
| `issued_at`                                                             | Server issuance time                                         |
| `ttl`, `sha256`                                                         | Scoped Turtle and transfer-integrity checksum                |
| `graph`                                                                 | Server visualization projection used by manager preview      |
| `store`                                                                 | Client-added OPFS store name after successful durable import |

The hash detects transfer corruption; it is not a digital signature or an authorization mechanism. Server validation always uses the previously issued package and current account, rather than trusting a submitted client manifest.

## RDF → local property graph

The central inventory uses REC space types/containment, Brick rack types/component relationships and a small IT extension. `backend/ontology.py` explicitly projects these into the version-1 application vocabulary before scoping. The optional Redfish JSON snapshot adapter returns a candidate central RDF graph; it does not bypass policy or change issued packages. See [the ontology profile](ontology.md) for the mapping, provenance boundary and limitations.

- `rdf:type` becomes `Resource.kind`; `rdfs:label` becomes `Resource.name`.
- The complete resource URI is preserved as `Resource.uri`. The stable fixture key is `Resource.key`.
- Supported literal fields are stored as a JSON property bag; this demo uses string presentation.
- Approved resource-to-resource triples become `LINK` relationships with a `relation` property (`locatedIn`, `partOf`, `endpoint`).
- All Cypher values are parameters; the UI uses fixed read queries and does not execute arbitrary user-supplied Cypher.
- The UI’s graph and connection lists are read back from Relate after import. They do not merely display the downloaded JSON graph.

## Persistence and failure handling

Every preparation uses a fresh store name. Parsing, checksum validation, writes and close/reopen verification finish before IndexedDB commits the package. An error leaves the prior completed package available. A fresh snapshot cannot replace active work with unsynced observations.

Saved observations are append-only events with client-generated UUIDs. Editing and saving creates another event, preserving earlier evidence. An unsaved form is not an observation; save before leaving a task. The form warns before unloading a page with unsaved edits and before switching checks.

The outbox groups pending events by package. A server SQLite transaction validates each event and issues a receipt. Repeated IDs with identical contents return the original receipt. Reused IDs with different contents fail with 409 and roll back the request. A lost response can safely be retried.

At receipt time the server checks package ownership and check membership. Changed policy/task versions, revoked access or changed assignment result in `review_pending`. This preserves evidence without treating stale offline authority as current permission. Inventory is never silently overwritten.

## Security boundary

Task minimization is enforced **before download**, independently of graph rendering. Authenticated API users cannot obtain the manager inventory. The worker is a performance/storage boundary, not a security sandbox for untrusted users. Local browser storage and the fixture login flow are not production-grade access protection. The portable graph intentionally remains available without a live identity provider, which means device trust and offline data handling must be part of a production design.


## Optional on-device assistant

Google Gemma 3 1B IT (q4f16_1) runs through WebLLM in a dedicated worker, alongside the existing Relate worker. Preparation downloads public model assets, terminates that worker, then verifies loading and generation in a fresh worker whose fetch path permits cache hits only. Questions never call a cloud inference service.

Natural-language question → Gemma JSON tool selection → application validation against the scoped resource catalogue → fixed, parameterized local Relate queries → bounded evidence traversal → Gemma summary + clickable graph evidence. Tools are location, connections and properties; none writes graph data or observations. Unknown resource IDs do not reach query execution. Location traverses outgoing containment; connection traversal follows cable endpoints and components and stops at remote equipment. No global-graph fallback exists.

Only one user turn is processed at once. A cancel, task exit or load failure terminates the model worker. Chat is memory-only and does not cross package boundaries. Model cache is shared public weight data, not task data. GPU/browser compatibility, cache eviction, inaccurate model intent selection and hallucinated summary text remain practical limits; evidence is shown independently of AI prose. The small-model context and traversal limits are documented in README.
