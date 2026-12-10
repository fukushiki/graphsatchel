> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# English v2 — male-voice version of the Japanese v19 demo

Keeps the Japanese v19 narrative and visual structure: short branded opening; Morgan assigns Alex’s server inspection; wireless restriction and why on-site knowledge helps; manager-side whole ontology and confusion; authorized subset; transfer to local Relate; server location and cable endpoint lookup; diagram-to-actual-local-view correspondence; approved closing idea. This is separate from the six-minute operational guide.

English narration and all explanatory overlays are localized. Equipment is spoken as server, port, cable and patch panel rather than bare fixture IDs. The actual application screenshots remain unchanged and are already English. Dense graph data retains the same50 fictional resources/90relationships. The portable model remains an authorized application graph, not full REC/Brick schema import or general OWL reasoning.

AWS Polly Matthew, male en-US neural voice,us-east-1,100% rate. Voice availability was checked through Polly describe-voices. Continuous scene SSML with cue marks drives captions; only fictional narration text is synthesized. Normal speed produces a96.7-second movie including the3-second title; no silence is added to pad to two minutes. The same original procedural music theme is fitted to the English timeline with one constant gain targeting-32LUFS; no narration-driven ducking. Japanese versions and the operational guide remain.

Reproduce from docs/demo-video: AWS credential chain + python3 scripts/prepare-en-v2.py; uv run --with numpy python scripts/prepare-en-v2-bgm.py; npm run check; node scripts/render-en-v2.mjs; python3 scripts/mix-en-v2.py; python3 scripts/validate-en-v2.py; python3 out/scenario-lab/source/build_en_v2_page.py. Preview stills:node scripts/render-en-v2.mjs --preview. No application behavior changed, no new physical-iPad/Docker claim. Listening/prosody review is not established by signal/timing validation.

Outputs:out/graphsatchel-full-en-v2.mp4,.srt,.vtt; paired English page:out/scenario-lab/full-en-v2.html. English hub section03 uses this movie; the latest Japanese page links to it.

Final validation on2026-12-10JST: TypeScript passed; full video/audio decode passed; both streams and container96.700000s,H.264/AAC1280×720 at30fps;22cues; max audio-4.5dB; longest measured silence0.645125s(-42dB/minimum0.6s). Final scene frames were exported. English page desktop/mobile overflow=0;22WebVTT cues loaded; chapter seek passed with media error=null.
