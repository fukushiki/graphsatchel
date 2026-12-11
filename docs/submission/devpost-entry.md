# GraphSatchel

**Tagline:** Trace a server’s cables offline with Relate, using only the equipment data each technician is allowed to carry.

Where does this cable go when the inventory portal is out of reach? Before Alex enters a disconnected equipment area, GraphSatchel narrows a 50-resource facility graph to the 15 resources his work order and permissions allow. Offline, he can trace Server S-12’s NIC 1 through Cable C-8 to Port 7 on Patch panel P-3. After reconnecting, Morgan receives all five inspection findings.

## Inspiration

A technician preparing to replace a server needs more than a checklist. They
need to know where it sits, which ports belong to it, and where its cables lead.
In a secure equipment area without usable networking, the inventory portal is
unavailable. Copying the whole facility graph would expose unrelated customer
infrastructure. A screenshot would freeze one view and lose the next question.

## What it does

GraphSatchel carries an authorized slice of equipment knowledge to the field.
Morgan, the operations manager, reviews the whole facility and the scope of a
job. Alex, the technician, prepares Server S-12's inspection while connected.
The server extracts the assigned equipment and permitted location, component
and connection relationships as a Turtle package.

The field device imports that package into Relate WASM, closes and reopens the
OPFS-backed store, and verifies the graph before declaring it ready. Alex can
then reopen the app offline, inspect identity and rack references, trace two
interactive cable schematics, and ask direct questions against the local graph.

Five observations are saved locally. After reconnecting, server receipts clear
the pending events and Morgan can read the returned evidence. Observations stay
separate from the inventory, and changed authority routes evidence to review.

## How we built it

The frontend is a React/TypeScript PWA. Relate1.2.0 runs in a dedicated browser
worker with OPFS. The UI reads the actual local graph through parameterized
Cypher queries; React Flow and D3 visualize those relationships. A fixed mapping
translates the RDF package into property-graph nodes and links.

FastAPI/RDFLib derives the scope from the assigned work order and server-owned
permissions. Information visibility, physical access and inspection rights are
separate checks. IndexedDB retains package metadata and an append-only outbox;
SQLite retains issued copies and idempotent server receipts.

An optional WebLLM/Gemma3 1B assistant selects validated read-only tools against
the prepared graph. It requires a separate model download and supported WebGPU;
the main inspection flow and explicit questions need no LLM or paid API key.

## Challenges and accomplishments

The important boundary is readiness. A downloaded package is not enough: the
local graph must survive close/reopen and support queries. Refresh failures must
also preserve previously completed packages.

The other boundary is authority. A visible remote endpoint does not imply
permission to enter its rack or inspect it. Forbidden equipment and connections
are excluded from the serialized export, and an offline observation never
silently changes the inventory.

The source-delivery check includes setup in a fresh environment, a production
build, automated tests and desktop browser inspection. Exact results and limits
are documented in the repository's verification record. Physical-iPad and Docker
execution are not represented as tested.

## What we learned

An ontology becomes useful when its relationships remain available for the
next question in the field. Relate makes the portable context queryable, while
task scope and permissions keep that context bounded.

## What's next

Validate the cold-start offline workflow on physical iPads, improve storage
recovery and retention, and connect a real identity and policy system. The
prototype uses fictional data and public demo identities throughout.

## Tools and AI disclosure

Relate WASM/OPFS, React, TypeScript, FastAPI, RDFLib, N3, IndexedDB, SQLite,
React Flow, D3 and Workbox. Optional local assistant: WebLLM with Gemma3 1B.
No AWS or cloud inference is needed to run the basic demo.

OpenAI Codex substantially assisted implementation, design, debugging, recording,
editing and documentation. The icon was AI-generated. The recorded videos use
Amazon Polly narration and original sample-free background music; voice
production is separate from app runtime. Dependencies keep their own licenses.
Project code: MIT, ©2026 fukushiki.
