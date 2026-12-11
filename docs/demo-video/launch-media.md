# Current media release — Alex and Morgan

The current About pages are served at `/story.html` (English) and
`/story.ja.html` (Japanese). They use the original explanation-led layout:
a graph beside the hero, field story, workflow, ontology, local technology and
try-it instructions. A compact supplementary section follows, with the calm
concept movie and Alex/Morgan walkthroughs in three columns (360px each at a
1440px viewport). Native controls and a larger-view link remain available;
chapter lists are collapsed by default. Mobile stacks the cards. Both language
pages share the template in `templates/about.html`; Japanese text lives in
`briefs/about-ja.json`. The scenario follows Alex's current five successful
checks rather than the original Sam mismatch story.

Each page plays native narration. Guides use male voices (English Matthew /
Japanese Takumi); Japanese concept audio preserves the approved Japanese v19
track. Caption tracks are available in both languages.

Open [the local video index](out/index.html). English exports live in
`out/current/`; Japanese exports live in `out/current/ja/`.

| Movie | English | Japanese | Numbered filename |
| --- | ---: | ---: | --- |
| Concept / calm | 101.700s | 115.700s | `01-demo-calm.mp4` |
| Try it yourself / Alex | 225.367s | 316.900s | `03-alex-guide.mp4` |
| Try it yourself / Morgan | 111.767s | 151.400s | `04-manager-guide.mp4` |

Guides now show a result value and two things to check in the right-hand card,
instead of a RESULT DETAIL screenshot. An arrow cursor approaches the actual
button, its full boundary is outlined before the press, and a small click pulse
marks the press. Drag actions follow the connector. Fresh captures and bounding
boxes are retained in `captures-v2/recording.json`.

The Japanese concept trace scene covers every frame from its scene boundary
(81.433s) through its end. This removes the brief old-image flash before the
first narration cue at81.866s. The English variant uses the same boundary rule.
Both styles preserve the source language audio stream and timing.

Captions are in `out/current/subtitles/` with the same numbered names; thumbnails
are in `out/current/posters/`. Current production material lives in
`out/production/launch-202612/`; `out/launch-202612` remains a compatibility link
so previously shared file links and production scripts continue to work. The
original versioned movie/caption names inside production also link to current
exports. Previous releases and their paired pages moved together into
`out/archive/previous-2026-12-10/`. The organization manifest records every move;
no files were deleted. The active preview browser profile was left in place.


The concept variants preserve the English v2 story, captions, opening/closing,
timing, narration and fixed BGM. Their AAC stream hashes are identical to v2.
Updated images show the actual current manager overview, whole-to-scoped graph,
local graph, rack-position interaction, cable check and diagram/screenshot
correspondence. The energetic export adds short action banners, without changing the audio or
speeding up the story. Camera zoom/pullback and repeating border pulses were
removed after review; the image stays fixed. Earlier
movies remain available.

The two guides use a new recording of the current UI: compact field layout,
interactive identity references, both cable checks, actual local Relate queries,
explicit Save observation, receipts, and non-destructive Restart demo. Manager
actions distinguish a scope preview, an issued copy, a device-save confirmation,
and returned evidence. No manager approval/issuance workflow was invented.
Equipment interactions are fictional schematics; the remote cable endpoint is
context only. Direct graph questions are shown; optional Gemma generation is not.

## Recording and audio

Isolated Chrome contexts for Morgan and Alex use a separate fictional SQLite DB
on localhost:3002. Actual timestamped1440×900 JPEG sequences, not the clipped
native screencast surface, form the source footage. Click positions, button bounds, press times and source
frames are retained in `captures-v2/recording.json`. Failed attempt1 is archived and
excluded. During all five checks and the local graph query, both app simulated
offline and browser-context networking-offline were enabled. Alex saved five
events; reconnect/sync returned five receipts and reduced pending5→0. Morgan
then selected the issued copy and read all five observations. Restart retained
the evidence. This does not establish physical-iPad or hardware-airplane-mode
behavior.

AWS Polly Matthew (neural en-US) and Takumi (neural ja-JP), normal speed, generated guide narration.
Voice files and sentence marks are cached by voice/engine/text identity. A single
PCM narration timeline avoids per-chapter AAC padding. The guides now have two
separate, original brighter scores: Alex uses light plucked/marimba keys at116BPM
(-33.5LUFS), while Morgan uses warm electric-piano voicings at102BPM(-34.5LUFS).
Both use a constant gain with endpoint fades; no narration-driven ducking.
The concept movies keep their original language audio. Japanese guides have their
own measured sentence timings and chapters; translated captions follow the
corresponding audio timeline. No credentials are recorded.

## Reproduction

Run the app build first, then start a separate fresh fictional DB with
`FIELDSCOPE_DB` and `npm run dev -- --port 3002`. Do not reuse a DB containing
issued copies for the initial empty-state recording. The capture tool uses the
isolated `playwright-core` installation in `out/walkthrough/source/` and local
Chrome. It never clears the user's browser data.

From `docs/demo-video`:

```sh
node scripts/capture-launch.mjs
uv run --with pillow python scripts/build-launch-guides.py --prepare
uv run --with pillow python scripts/build-launch-guides.py
uv run --with numpy python scripts/prepare-launch-guide-bgm.py
GUIDE_LANG=ja uv run --with pillow python scripts/build-launch-guides.py --prepare
GUIDE_LANG=ja uv run --with numpy python scripts/prepare-launch-guide-bgm.py
GUIDE_LANG=ja uv run --with pillow python scripts/build-launch-guides.py
uv run --with pillow python scripts/build-launch-concept.py
CONCEPT_LANG=ja uv run --with pillow python scripts/build-launch-concept.py
uv run python scripts/prepare-launch-captions.py
uv run python scripts/build-about.py
uv run python scripts/validate-launch.py
npm run check
```

Guide synthesis uses the normal authenticated AWS CLI credential chain. It sends
only the fictional narration text. The production scripts use the FFmpeg path
recorded in `/tmp/graphsatchel-full-ffmpeg.txt`. The concept panel's whole-facility
image is the actual `captures/m-facility.png`; source media/posters are retained.
`build-about.py` copies final files into `frontend/public/media/`; root
`npm run build` makes them available through the local app server. MP4s are
excluded from PWA precaching. About pages themselves remain precached.

## Verification

Root build and32 tests (16 backend +16 frontend) passed; video TypeScript and
production syntax checks passed. All eight H.264/AAC files decoded completely;
stream/container durations match the measured timeline. Maximum guide narration
silence above the-42dB threshold was0.851s (Alex) and0.828s (Morgan). Signal/timing
checks and exported frame inspection do not establish independent listening or
prosody review.

Both About pages passed media metadata, subtitle loading, same-time style
switching, chapter seeking, single-active-player, HTTP206 range and responsive
checks at1440/1024/768/390px without horizontal overflow. Public and served media
hashes match the final source exports. Evidence is in `media-validation.json`,
`about-validation.json`, `capture-verification.json`, `page-review/` and the
exported review frames under the release directory. Nothing was uploaded,
published, submitted to a hackathon, or sent to a production system.
