# GraphSatchel demo slides

[日本語版のスライド・PDF・draw.io図はこちら](ja/README.md)。

A ten-slide, approximately 125-second English walkthrough of Alex's WO-1042 inspection for the Relate hackathon. The first 30 seconds establish the role difference, destination and target. Added slides explain REC/Brick with optional Redfish snapshot ingestion, and a proposed on-device Gemma question scenario. Model preparation time and live generation latency are additional. Speaker notes contain the suggested narration, timing and source references. This Alex walkthrough supplements the main Sam movie storyboard in [the demo script](../demo-script.md).

- [PDF](demo-story.pdf): ready to read or present.
- [HTML](demo-story.html): browser presentation with presenter notes. Keep the `assets/` folder beside it. Open locally or serve the repository with a static server. No application backend is required.
- [Marp Markdown](demo-story.md): editable slide source, including theme CSS and notes.
- [draw.io source](relate-workflow.drawio): four editable pages, **Prepare the local graph**, **Return inspection evidence**, **Ontology and Redfish** and **Local LLM questions**. Open in diagrams.net or a compatible local editor.

## Story

1. GraphSatchel and the offline inspection problem.
2. Morgan's whole-facility view versus Alex's permitted task context.
3. Harbor Data Center, Level 02, Aster compute (A2), Rack R12.
4. REC spaces, Brick equipment and the IT extension. Optional Redfish JSON maps to a candidate RDF inventory for review before adoption.
5. Turtle import into Relate WASM / OPFS, followed by close/reopen verification.
6. Hierarchy and Network as two projections of the same local Relate graph.
7. S-12 at 12–13U and uplink A through C-8 to P-3 / Port 7.
8. Optional Gemma scenario: ask where S-12 is and where C-8 connects, then verify the retrieved Relate evidence. This is a scenario, not a successful inference transcript.
9. Local observation, reconnection, server receipt and review.
10. The Relate capability demonstrated and the limits of verification.

## Rebuild

Run from the repository root with Python 3 and Node.js available:

```sh
python3 docs/demo-slides/export-diagrams.py
npx --yes @marp-team/marp-cli@4.5.1 docs/demo-slides/demo-story.md --html -o docs/demo-slides/demo-story.html
npx --yes @marp-team/marp-cli@4.5.1 docs/demo-slides/demo-story.md --html --pdf --allow-local-files -o docs/demo-slides/demo-story.pdf
```

PDF export requires a locally installed supported browser. The commands do not alter the frontend dependencies. Marp CLI 4.5.1 / Marp Core 4.4.0 generated the delivered files.

To render all pages for review:

```sh
mkdir -p /tmp/graphsatchel-slide-review
npx --yes @marp-team/marp-cli@4.5.1 docs/demo-slides/demo-story.md --html --images png --allow-local-files -o /tmp/graphsatchel-slide-review/slide.png
```

Edit the `.drawio` source first, then run `export-diagrams.py`. The dependency-free exporter reads the simple text, rectangle and line geometry used here and writes `assets/prepare-relate.svg`, `assets/return-evidence.svg`, `assets/ontology-relate.svg` and `assets/local-llm.svg`. Each SVG embeds the draw.io XML. This is a deliberately small exporter for these diagrams, not a general diagrams.net renderer. If richer shapes or connectors are added, export the SVG from the diagram editor instead.

## Screen captures and evidence

The screenshots show real application UI using fictional data. Their source baseline is commit `6c40c13`; the model/adapter slide describes implementation commit `76bd1f7`. Screenshots have not been recaptured after the ontology migration.

- `assets/manager.png`: a fresh desktop Safari capture for this deck, cropped to all four floors and the assigned destination. Actual facility layout remains illustrative.
- `assets/destination.png`: cropped from [the building-first field capture](../verification-assets/inspection-3d/building-field.png). `cover-orientation.png` is a tighter crop of the same capture.
- `assets/local-graph.png`: cropped from [the verified side-by-side Local Graph screen](../verification-assets/inspection-3d/local-graph-comparison.png).
- `assets/rack-front.png` and `assets/uplink-a.png`: rack-detail crops of [the front](../verification-assets/inspection-3d/rack-front.png) and [the uplink-A rear](../verification-assets/inspection-3d/uplink-a-rear.png) captures. These captures predate the surrounding compact building strip; the displayed rack and topology detail is unchanged.

The deck distinguishes the graph engine from its visualization: Relate stores and queries the local graph, React Flow draws the graph projections, and CSS supplies the building/rack geometry. IndexedDB holds observations and receipts. It does not claim that Relate is the outbox or that camera movement runs Cypher.

Verification of offline reload/save/sync refers to the desktop Chrome network-isolation run already recorded in [verification.md](../verification.md). Safari checks covered preparation and graph interactions. Physical iPad airplane mode and actual Gemma generation/offline restart remain unverified. The LLM slide names the preparation gate, expected graph evidence and direct-query fallback. Its questions and graph facts are a proposed scenario, not fabricated AI answers. The diagram on evidence return explains the implemented workflow; it is not a screenshot or evidence of a new submission made for this deck.

The REC/Brick projection and Redfish adapter passed 28 automated tests and a build at `76bd1f7`. Live Redfish access and rack-placement conversion are outside the adapter. Browser preparation/offline/save/sync after the ontology migration remains unverified. See [the application profile](../ontology.md).

All ten slides were rendered for review. The exported PDF has ten pages. Local image references and all four draw.io pages were validated. This documentation change does not alter or re-test the application workflow.
