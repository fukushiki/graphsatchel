> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# GraphSatchel — shorter pauses and correlated local screenshot v13

All 18 spoken lines and normal-speed AWS Polly narration are retained. The
120-second source had scene-boundary silence up to 8.73 seconds. Long
scene-tail holds are shortened while retaining complete utterances and a
0.45-second post-speech margin (0.95 seconds at the closing). Retimed output
is 92 seconds, removing 28 seconds of silence/holds. Natural pauses within
utterances are unchanged.

The local-reference scene now places the equipment relationship diagram beside
the actual local graph screenshot. Matching numbered/color annotations identify
(1) the server, (2) the cable and (3) the connection panel. The screenshot is
the existing fictional Safari capture, enlarged to its Network pane. Its pixels
and graph content are unchanged; borders and numbers are video annotations.

The new scene replaces only the local-reference visuals. Other retained frames
are cut from v12; timestamps, SRT/VTT and HTML seek links are recalculated.
Earlier movie versions remain available. No fresh cloud synthesis, product
change, upload or submission is performed.

```sh
cd docs/demo-video
python3 scripts/prepare-v13.py
npm run check
PREVIEW_SCENES=meaning node scripts/render-v13.mjs --preview
node scripts/render-v13.mjs --patch
python3 scripts/assemble-v13.py
python3 scripts/validate-v13.py
python3 out/scenario-lab/source/build_v13_page.py
```

The editor detects silence in v12 at -42 dB for at least 0.6 seconds, then
rounds kept bounds to whole frames. It asserts that every source audio file
and caption still fits the retained scene. Final output is checked by full
audio/video decode and a second silence scan. This is signal/timing validation,
not an independent pronunciation/prosody listening review.
