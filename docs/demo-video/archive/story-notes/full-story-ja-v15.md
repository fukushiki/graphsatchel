> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# Japanese v15 — whole ontology to task-specific context

The manager first sees the facility-wide relationship graph and asks which part is needed for this job. The next existing scene highlights the authorized subset in blue, followed by transfer and local reference. The worker still receives only the server-scoped package.

The inserted explanatory graph uses the fictional fixture’s 50 nodes and 90 edges, with Japanese type labels. It is an explanatory animation, not a new product screen. The approximately six-second insert uses AWS Polly Kazuha neural at normal speed. The v14 narration, offline benefit and matching diagram/screenshot annotations remain.

Outputs: `out/graphsatchel-full-ja-v15.mp4`, `.srt`, `.vtt`; paired page `out/scenario-lab/full-ja-v15.html` and Japanese hub section 03.

Reproduce from `docs/demo-video`: run `scripts/prepare-v15.py` with an authorized AWS credential chain, `node scripts/render-v15.mjs`, `python3 scripts/assemble-v15.py`, `python3 scripts/validate-v15.py`, and `python3 out/scenario-lab/source/build_v15_page.py`. Audio is cached. The assembly retains v14 and inserts the new scene at frame 1102.

Validation on 2026-12-10 JST: TypeScript passed. Exported video/audio/container duration 115.933333 seconds; H.264/AAC, 1280×720, 30fps; complete decode passed. Maximum remaining silence 0.982563 seconds at -42dB, minimum 0.6 seconds. Captions: 22. Confusion and subsequent blue-subset frames were visually inspected. Paired HTML assets and caption/video links resolve. Audio signal and timing were checked; independent listening/prosody review was not performed. No app behavior changed and no new physical-iPad or Docker verification is claimed. Previous versions are preserved.
