> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# GraphSatchel — Japanese whole-and-subset clarification v12

At 00:14 the diagram shows the facility-wide equipment ontology, including
other equipment groups. At 00:19.5 the assigned subset gains a blue outline and
the narration says that the carried model is one part of the whole. This state
remains visible around 00:23. The following extraction illustration carries
that subset, with its relationships, to the field device.

The eight scene boundaries and 120-second total are retained. New AWS Polly
Kazuha utterances cover only ontology/extraction. The other six narration
tracks and cue times reuse v11 exactly. The output replaces 00:10–00:42 with
the new footage and reuses the v11 lead-in and later scenes, re-encoding the
assembled MP4. Previous outputs remain intact.

The whole-facility diagram is schematic, not a quantitative node layout. It
clarifies scope without claiming that full REC/Brick definitions or arbitrary
OWL reasoning are transported. The carried artifact remains the permitted
application equipment graph.

```sh
cd docs/demo-video
python3 scripts/prepare-v12.py
npm run check
node scripts/render-v12.mjs --preview
node scripts/render-v12.mjs --patch
python3 scripts/assemble-v12.py
python3 scripts/validate-v12.py
python3 out/scenario-lab/source/build_v12_page.py
```

A full render is also supported by omitting `--patch`; assembly is unnecessary
for that path. No application behavior, upload or submission is changed.
