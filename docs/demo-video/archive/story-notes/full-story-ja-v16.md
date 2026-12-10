> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# Japanese v16 — approved closing tagline

The closing narration and burned-in captions now read:

> 必要な設備の知識を、現場へ。
> GraphSatchelなら、そのつながりごと、どこへでも持ち歩けます。

New normal-speed AWS Polly Kazuha neural audio replaces the previous closing. All preceding v15 scenes and captions are retained unchanged. The new movie runs 112.7 seconds. SRT, VTT, the paired Japanese HTML and the main Japanese hub follow this version. Previous outputs remain available.

Reproduce from docs/demo-video: scripts/prepare-v16.py (authorized AWS credential chain), node scripts/render-v16.mjs, python3 scripts/assemble-v16.py, python3 scripts/validate-v16.py, python3 out/scenario-lab/source/build_v16_page.py. The closing uses the existing logo layout. Application behavior is unchanged.

Validation results are stored in out/graphsatchel-full-ja-v16-validation.json. Audio signal and timing validation do not establish independent listening/prosody review.

Final validation: complete decode passed, H.264/AAC 1280×720 at 30fps; both streams/container 112.700000 seconds. Maximum silence 0.950208 seconds. Exported closing frame visually inspected.
