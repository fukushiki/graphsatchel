> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# Japanese v18 — GraphSatchel opening title

A three-second opening shows the existing logo, GraphSatchel and 「必要な設備の知識を、現場へ。」. There is no “Demo” label and no new narration. The title fades in gently and fades into the existing background before the first scenario. The original procedural BGM is regenerated across the full timeline so it begins with the title and continues through the story. Narration remains the approved v16 content; captions and HTML seek times move by exactly three seconds. Total duration:115.7 seconds.

Reproduction from docs/demo-video: npm run check; node scripts/render-v18.mjs; python3 scripts/assemble-v18.py; uv run --with numpy python scripts/add-bgm-v18.py; python3 scripts/validate-v18.py; python3 out/scenario-lab/source/build_v18_page.py. Sources:src/OpeningV18.tsx; score provenance:public/bgm-v18/README.md. No external recordings or samples.

Previous versions remain. Application behavior is unchanged. Validation report:out/graphsatchel-full-ja-v18-validation.json. Signal/timing validation does not establish independent listening/prosody review.

Final verification: TypeScript passed; full H.264/AAC decode passed, video/audio/container duration115.700000s, 1280×720/30fps, max audio-4.8dB. Opening render visually inspected. All22 caption texts preserved and shifted3s; HTML references resolve.
