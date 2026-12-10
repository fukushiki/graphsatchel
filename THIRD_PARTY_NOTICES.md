# Third-party notices

© 2026 fukushiki. The project's own code is offered under [MIT](LICENSE).
Third-party software keeps its original copyright notices and license terms.
Installing or bundling it does not relicense it as GraphSatchel code.

## Runtime

The frontend lockfile records exact dependency versions. Principal components
and their package-declared licenses in this checkout are:

| Component | License |
| --- | --- |
| Relate WASM (`@relate/relate-wasm` 1.2.0) | Apache-2.0 |
| WebLLM (`@mlc-ai/web-llm` 0.2.89; optional assistant) | Apache-2.0 |
| React / React DOM, Material UI, React Flow, N3 | MIT |
| D3 force and idb | ISC |
| FastAPI | MIT |
| Uvicorn | BSD-3-Clause |
| RDFLib | BSD-3-Clause |

This is a summary of principal dependencies, not a replacement for their full
license files. Package distributions installed by npm/pip contain the applicable
notices. Build tools and transitive dependencies retain their own terms too.

## Ontology profile and optional models

The repository defines an application profile using REC and Brick vocabulary
identifiers; it does not bundle their full ontology distributions. Profile
mappings, references and limitations are documented in [docs/ontology.md](docs/ontology.md).
The optional Redfish adapter consumes fictional snapshots, not a bundled DMTF
schema distribution or a live BMC service.

Gemma weights are not included in this repository. Preparing the optional model
requires the separate terms linked from the UI and downloads model/runtime
assets. No model is required for inspection or explicit graph questions.

## Media and tools

All facility, people and equipment data are fictional. OpenAI Codex assisted
implementation and media production. The project icon was AI-generated.
Selected videos use Amazon Polly narration and original generated music without
third-party music samples. AWS credentials and voice-generation caches are not
included. Watching the exported videos and running the app do not call AWS.

The optional video authoring workspace uses Remotion. Its package distribution
and licensing apply to that workspace separately from the app's MIT license.
Historical authoring scripts are retained as production records; raw recordings,
voice caches and intermediate renders are local-only and are not required to
build or run the app.

Mentioning Relate, Neo4j, Google, AWS or other tools does not imply endorsement.
