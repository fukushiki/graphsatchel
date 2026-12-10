> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# Japanese v19 — steady background music

Remixes the original v18 score with a single constant gain (-19.02dB applied to the original raw score, targeting approximately -32LUFS integrated). Narration stays at unity gain. Removes narration-driven sidechain ducking and avoids dynamic loudness normalization, compression and automatic mix scaling. The existing 2.2-second opening fade and 2.4-second closing fade remain; ordinary musical note envelopes remain. Video is stream-copied from v18-no-bgm.mp4 and captions are copied unchanged. Duration remains115.7 seconds.

Reproduce from docs/demo-video: python3 scripts/add-bgm-v19.py; python3 scripts/validate-v19.py; python3 out/scenario-lab/source/build_v19_page.py. The original sample-free score and v18 remain available. Machine-readable mix settings:out/v19-mix-settings.json. No product behavior changed.

Validation results:out/graphsatchel-full-ja-v19-validation.json. Full decode, duration/format, clipping, identical encoded video stream and captions are checked. Audio signal/timing validation does not establish independent listening or subjective balance review. The paired Japanese page and hub now reference v19 and describe the constant-gain mix.
