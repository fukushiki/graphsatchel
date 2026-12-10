> Archived production note. See [current scripts](../stories/README.md) and [current release](../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# GraphSatchel video production

Latest: [Four-video release and bilingual About page](../launch-media.md) — refreshed calm/energetic concept movies plus separate Alex and Morgan operational guides. Use [the video index](../out/index.html) or `out/current/` to find the four current exports. Older files are in `out/archive/previous-2026-12-10/`; the earlier sections below are production history and their original paths predate that move.

## AWS Polly comparison cut

- `out/graphsatchel-full-en-v2-polly.mp4`: English video with Polly narration, approximately 118.07 seconds.
- `out/graphsatchel-full-en-v2-polly.srt`: subtitles retimed to the new speech.
- [full-story-en-polly.md](story-notes/full-story-en-polly.md): measured scene times and unchanged English script.

Provider: Amazon Polly, Danielle, generative engine, us-east-1; 24 kHz MP3 synthesis decoded to 16-bit WAV. The unadjusted preparation measured 128.90 seconds and the duration guard preserved the previous working timeline. A pitch-preserving 1.10× local tempo adjustment brings the measured timeline to 118.07 seconds without removing the mounting-position/cable explanation. The earlier Samantha video is retained for comparison.

```sh
cd docs/demo-video
AWS_PROFILE=your-profile VIDEO_TTS=polly VIDEO_AUDIO_SPEED=1.10 VIDEO_BRIEF=briefs/full-en.json npm run prepare:demo
npm run check
VIDEO_OUTPUT=out/graphsatchel-full-en-v2-polly.mp4 VIDEO_CONCURRENCY=4 node scripts/render.mjs
```

`VIDEO_VOICE` (default Danielle for English Polly), `VIDEO_POLLY_ENGINE` (default generative), `VIDEO_POLLY_REGION` (default us-east-1) and `VIDEO_POLLY_RATE` (SSML percent, default 100) configure synthesis. `VIDEO_AUDIO_SPEED` is a separate local, pitch-preserving timing adjustment. Every provider/voice/engine/region/rate/SSML combination is cached separately; audio adjustment reuses the original speech and does not call AWS again. Invalid/empty synthesis output is not cached. Captions come from the brief, and times are recalculated from the actual output WAVs.

Only video-production narration is sent to AWS. The app’s local LLM and offline Relate query paths are unchanged. No credentials or account/profile identifiers are written into production sources. Default preparation still uses macOS voices. This optional path requires an already authenticated AWS CLI with Polly synthesis rights. It creates no hosted resource or voice clone.

The English script is 1,686 characters before SSML/acronym expansion. At the published generative rate of $30 per million characters, one synthesis pass is about US$0.05 before free tier/taxes; the exact billed character count may differ after pronunciation expansion. See [Polly pricing](https://aws.amazon.com/polly/pricing/), [generative voices](https://docs.aws.amazon.com/polly/latest/dg/generative-voices.html), [speech rate support](https://docs.aws.amazon.com/polly/latest/dg/prosody-tag.html) and [speech output formats](https://docs.aws.amazon.com/polly/latest/APIReference/API_SynthesizeSpeech.html).

## English submission cut and closing card

- `out/graphsatchel-full-en-v1.mp4`: English narration and captions, approximately 117.77 seconds.
- `out/graphsatchel-full-en-v1.srt`: matching English captions.
- [full-story-en.md](story-notes/full-story-en.md): English narration and measured scene times.
- `briefs/full-en.json`: editable English source; macOS Samantha voice.
- `out/graphsatchel-full-ja-v7.mp4`: Japanese cut with the same closing card, approximately 118.77 seconds.
- `out/graphsatchel-full-ja-v7.srt`: matching Japanese captions.
- `out/closing-card.png`: preview of the clean closing frame.

The English version explains numbered rack mounting positions, how S-12 spans positions twelve and thirteen (12U/13U), that NIC 1 is its network port, that C-8 is the cable label checked on the equipment, and that P-3 is a patch panel in a separate rack. This adds about six seconds compared with the initial English timing. The recorded connection is explicitly schematic.

The closing scene replaces the previous carry illustration with the existing app’s logo centered above GraphSatchel. There is a one-second clean hold after narration. No actor badge, heading or production note appears on this card.

```sh
cd docs/demo-video
VIDEO_BRIEF=briefs/full-en.json npm run prepare:demo
npm run check
VIDEO_OUTPUT=out/graphsatchel-full-en-v1.mp4 VIDEO_CONCURRENCY=4 node scripts/render.mjs
```

For the Japanese version, prepare `briefs/full-ja.json` and render the full timeline as usual, or reuse the unchanged v6 lead-in with the updated final scene:

```sh
VIDEO_BRIEF=briefs/full-ja.json npm run prepare:demo
VIDEO_FRAMES=3226-3562 VIDEO_OUTPUT=out/ja-closing-v7.mp4 node scripts/render.mjs
node scripts/replace-closing.mjs out/graphsatchel-full-ja-v6.mp4 out/ja-closing-v7.mp4 3226 out/graphsatchel-full-ja-v7.mp4
```

`language` controls speech pronunciation and the default installed voice; captions retain Relate and LLM. English speech reads LLM/NIC as individual letters. English and Japanese outputs have separate names and subtitle files. Frame ranges are inclusive. Generated timelines are saved locally with each version for verification.

## Full-story Japanese cut

The revised Japanese full-story rough is **118.77 seconds**, within the official two-minute
video limit. It introduces the fictional multi-tenant data center, Morgan as the
manager assigning pre-refresh work, and Alex as the technician comparing S-12's
rack position/uplinks with the inventory. The recorded no-wireless policy explains
why this demo workflow prepares an offline device before entering the area.

- `out/graphsatchel-full-ja-v1.mp4`: complete narrated storyboard.
- `out/graphsatchel-full-ja-v1.srt`: matching captions.
- `out/graphsatchel-full-ja-v2.mp4`: revised U explanation, tablet workspace and verified local AI answer.
- `out/graphsatchel-full-ja-v2.srt`: revised captions.
- Version 3 was superseded during rendering; its partial output is not a deliverable.
- `out/graphsatchel-full-ja-v4.mp4`: U positions 12 and 13, equipment icons, and audience-facing labels.
- `out/graphsatchel-full-ja-v4.srt`: matching captions.
- `out/graphsatchel-full-ja-v3.srt`: matching captions.
- `out/graphsatchel-full-ja-v5.mp4`: data-center opening, multi-customer context, ontology and local LLM wording.
- `out/graphsatchel-full-ja-v5.srt`: matching captions.
- `out/graphsatchel-full-ja-v6.mp4`: Relate spelling/highlighting and ローカルLLM captions.
- `out/graphsatchel-full-ja-v6.srt`: matching captions.
- [full-story.md](story-notes/full-story.md): readable narration and measured scene timings.
- `briefs/full-ja.json`: editable scene/narration source.

To regenerate this version:

```sh
cd docs/demo-video
npm ci
VIDEO_BRIEF=briefs/full-ja.json npm run prepare:demo
npm run check
VIDEO_OUTPUT=out/graphsatchel-full-ja-v7.mp4 VIDEO_CONCURRENCY=2 node scripts/render.mjs
```

Voice preparation refuses to replace the generated timeline if this brief exceeds
the brief’s duration guard (119 seconds for the Japanese cut). It writes an ignored timing report so narration can be shortened.
Generated WAVs are cached by voice/text hash; changing one line does not require
regenerating unchanged speech. SRT timestamps still come from measured audio.

Validated on 2026-12-07: TypeScript checking passed, the MP4 reports H.264/AAC,
1280 × 720 at 30 fps and 112.640 seconds, and both streams decoded completely.
All 24 cues match the brief and fit their contiguous scene boundaries. All voice
files contain audio signal. All twelve scenes were extracted from the exported
movie and reviewed as a contact sheet; the new relationship/policy/preparation
scenes and later uplink/AI/return/closing scenes were also inspected individually.
The narration has not been reviewed by listening for prosody or pronunciation.

This full cut uses still captures and original illustrations. Its model-preparation and evidence-return diagrams
are explanations rather than new live-operation recordings. Version 2 replaces
the unverified-AI narration with an actual successful answer and its Relate evidence
captured after Chrome network isolation/reload and cached model startup. Tablet
shots use the actual responsive 1024 × 768 UI in a tablet illustration, with an
opening/closed menu sequence and readable accompanying callouts. This is a
desktop browser viewport test, not physical iPad validation. No video has been
published or submitted, and video-production changes are not being committed or pushed.

Version 2 explains that U measures rack height, the diagram's position numbers
increase from bottom to top, and S-12 occupies positions 12 and 13, spanning two
units. It does not infer a full rack capacity or convert Redfish zero-based
offsets. [DMTF rack-unit definitions](https://redfish.dmtf.org/schemas/v1/DSP0268_2025.2.html)
provide background on rack units; the actual position comes from the demo graph.

Version 3 supersedes that narration with: “Ｓ１２は、ラックのＵ番号で１２番と１３番にまたがっています。” The second line asks Alex to compare the installed position with the real equipment. The visible annotation likewise names the rack's U positions without defining U as a measurement unit.

Version 2 validation (2026-12-07): 117.440-second H.264/AAC output, 1280 × 720 at
30 fps, complete audio/video decode passed, all 24 cues match the source, and no
unverified-inference narration remains. Fourteen frames were extracted from the
movie, all twelve scenes were scanned together, and both tablet-menu states,
the rack-unit explanation and the actual AI result were inspected at full size.
Audio pronunciation/prosody has not been reviewed by listening. Application build
and 29 automated tests passed; see the dated browser/Gemma log in verification.

## Earlier opening roughs

The earlier deliverable is a **35.47-second Japanese opening rough**, not a new
recording of live application interaction. It uses historical real UI captures,
an original illustration of carrying a graph, Japanese narration/captions and
English headings. The footer labels the entire video as a storyboard using
screen captures and schematic illustrations. The fictional facility and
identities remain unchanged.

## Outputs

- `out/rough-ja.mp4`: 1280 × 720, 30 fps opening rough.
- `out/rough-ja-v2.mp4`: revised rough with people, a portable-graph animation and explicit Relate benefit.
- `out/people.png`: the original Morgan, Alex and Sam icon concepts.
- `out/demo.srt`: captions timed from the generated voice audio.
- `briefs/demo.json`: editable narration, scene IDs and asset choices.

Generated media and dependency directories are ignored by Git. The source,
locked dependencies and production scripts are committed. No media is published
by these commands. A later submission-language version should use its own brief
and explicitly named output.

## Rebuild on macOS

```sh
cd docs/demo-video
npm ci
npm run prepare:demo
npm run check
npm run still
node scripts/render.mjs
```

The local `npm run render` command also prepares assets/audio before rendering.
It replaces this project's `out/rough-ja.mp4` and `out/demo.srt`, so copy versions
you want to retain or select `VIDEO_OUTPUT` for the render. It never writes into
the separate video-automation project.

Use `VIDEO_VOICE` to select an installed macOS voice. Audio generation uses
`/usr/bin/say` and `afconvert`; the default macOS mode sends no script to a voice API. The optional Polly mode below sends only the fictional narration to AWS. Captions use the
brief's `lines`, and scene/caption timings come from actual generated WAV lengths.
Do not hand-edit `src/generated.json`.

Rendering uses an installed Google Chrome if available; `VIDEO_CHROME` can select
another executable. First-time installation may need internet access. Rendering
does not visit the app or access production inventory.

For a frame preview after preparation:

```sh
VIDEO_FRAME=300 VIDEO_OUTPUT=out/frame-300.png npm run still
```

## Scene sequence

1. **field-problem:** disconnected inspection and the building overview.
2. **manager-overview:** Morgan's whole-facility context.
3. **permitted-context:** a schematic graph enters a satchel/device; Alex carries only the permitted task context.
4. **destination:** Level 02, Aster compute, Rack R12.
5. **local-relate:** the selected neighborhood and network in the same graph.

The rough establishes visual scale and narration pace. It does not demonstrate
offline reload, model inference, a live cable trace, or a new saved observation.

`src/PersonIcon.tsx` contains original symbolic people and role badges: Morgan's
plan, Alex's server and Sam's cable. The opening uses Morgan and Alex only.
`src/CarryGraph.tsx` animates a generic graph into portable context; it uses no
duplicate equipment inventory and does not assert that package preparation
succeeded. Render all three people with `node scripts/render.mjs --cast`.

The spoken Relate benefit is explicit: it keeps equipment relationships on the
device so Alex can search locations and connections after losing the network.
The [115-second submission script](planning/submission-script.md) makes reopening and
local querying the central proof sequence. The official video limit is two
minutes. Model and live-offline recording gates remain in the recording plan.

## Sources and implementation

Adapted from the user's private
[video-automation](https://github.com/fukushiki/video-automation) kit at `9b1a55a`.
The locked Remotion 4.0.547 / React dependencies and macOS speech-to-timing
preparation originate there. This project supplies a GraphSatchel screen-focused
composition and output names; it reuses the kit's existing `asset` layout.
This production accepts that layout only. It contains a large screen region rather than the
kit's generic title/art split.

`scripts/assets.mjs` copies only these documented app captures into the ignored
Remotion public folder:

| Production asset | Existing source |
| --- | --- |
| cover-orientation.png | ../demo-slides/assets/cover-orientation.png |
| manager.png | ../demo-slides/assets/manager.png |
| destination.png | ../demo-slides/assets/destination.png |
| local-graph-focused.png | ../demo-slides/ja/assets/local-graph.png |

See [slide provenance](../../demo-slides/README.md) and
[verification](../../verification.md). These images predate the ontology migration
and do not establish a new browser test of the current source.

For this first local build, the installed dependency directory from the separate
kit was reused through an ignored symlink. The committed lockfile allows an
independent `npm ci`; a fresh installation has not been repeated for this rough.

## Replacing stills with recordings

The existing `asset` layout can accept `video: "assets/clip-name.mp4"` instead of
`image`. Put recordings in `public/assets/` (ignored) and omit `image`. Optional
`trimBefore` is a nonnegative **frame** offset at the composition's 30 fps.
Recording audio is muted so the narration remains clear. The file needs enough
frames after that offset to cover its generated scene duration. Do not loop a
short clip to imply an operation happened again.

The MP4 playback path is implemented and type-checked, but this first rough uses
stills only. Actual recording/trim playback still needs validation when a clip is
introduced. See [the recording plan](planning/recording-plan.md) before replacing assets.

## Validation of the first rough

TypeScript checking passed. The final MP4 reports H.264 video, AAC audio,
1280 × 720 at 30 fps and 35.776 seconds. A complete audio/video decode passed.
Preview frames extracted from each of the five scenes were visually inspected
for screen framing, captions and draft disclosure. Cue times were checked against
scene boundaries. The narration has not been reviewed by listening for natural
prosody or proper-name pronunciation. A QuickTime UI preview attempt timed out;
the frame inspection used the exported MP4 rather than the source images.

The revised `rough-ja-v2.mp4` is 35.477 seconds (1064 frames), also H.264/AAC,
1280 × 720 at 30 fps. TypeScript checking, complete audio/video decoding and cue
boundary checks passed. Six frames from the exported movie were inspected,
including early/late states of the portable-graph animation, plus the separate
three-person overview. This remains a schematic rough, not new browser evidence.
The narration has still not been reviewed by listening.

Version 4 removes production and validation captions from the movie, including viewport/browser details, rough-cut labels and live-recording disclaimers. Testing conditions and asset provenance remain documented here. The connection diagram retains application scope/access labels because they explain Alex’s permitted work. Inline vector icons distinguish racks, servers, cables and ports in existing scene titles/callouts without introducing a second equipment table. The narrative and 117.73-second timeline are unchanged from the prepared version-3 script.

Version 4 validation (2026-12-07): TypeScript passed; all 24 cues match the source. The exported H.264/AAC MP4 is 117.739 seconds. Full audio/video decode passed. Frames from all twelve exported scenes were reviewed together; the AI/tablet result and uplink icon/title layout were also reviewed at full size. Production/viewport disclaimers are absent from the movie overlays. Listening review remains outstanding. No commit or push was performed.

Version 5 replaces the opening screenshot with original fictional data-center artwork, showing four staff among server racks and Morgan preparing Alex’s work at a desk. A camera push and animated work-order card lead from the facility context to Morgan. This is an animated still illustration, not moving-person footage. The opening names multiple customers’ separate server rooms so the later permitted-information boundary has context. The script explicitly says ontology and local LLM. The ontology sequence describes equipment/location/connection relationships (REC + Brick + IT extension) and a scoped RDF graph imported into Relate; it does not claim OWL reasoning. Narration measures 117.90 seconds.

Opening artwork: `source-art/datacenter-morgan-v1.png`, generated with the built-in imagegen tool. The exact final prompt is saved in `source-art/datacenter-morgan-v1.prompt.txt`. No CLI/API fallback was used.

Version 5 validation (2026-12-07): TypeScript passed, all 24 cues match the brief, exported H.264/AAC duration is 117.909 seconds, and complete audio/video decode passed. Twelve exported scene frames were reviewed together; the new opening camera states, ontology sequence and local-LLM scene were also inspected individually. The local-only HTTP video link returns 200 with video/mp4. No listening review, commit, push, external upload or submission was performed.

Version 6 uses `Relate` in every Japanese caption, highlighted in bold green with an underline, and `ローカルLLM` for the question scene. Only speech input converts brand/acronym spellings to their Japanese readings; the brief, generated captions and SRT retain the proper spelling. The prepared timeline is 117.77 seconds.

Version 6 validation (2026-12-07): TypeScript passed, all 24 display cues match the source, and captions contain neither リレート nor エルエルエム. The H.264/AAC output is 117.781 seconds and complete audio/video decode passed. All twelve scene frames were scanned together; the exported local-query and local-LLM captions were reviewed at full size. The local video URL returns HTTP 200 video/mp4. No commit or push was performed.

English v1 / Japanese v7 validation (2026-12-07): TypeScript passed. All English cues match the brief. English H.264/AAC output is 117.781 seconds, Japanese output 118.776 seconds; complete video/audio decode passed for both. Twelve English scene frames were reviewed together; rack position, cable-label explanation and the clean closing hold were reviewed at full size. The Japanese closing frame was reviewed at full size; its lead-in reuses v6. The original Japanese narration remains unchanged. Voices are locally generated; listening review for pronunciation/prosody is still pending. No commit, push, upload or submission was performed.

Polly usage/cost verification (2026-12-07): CloudWatch `AWS/Polly` / `RequestCharacters` for `SynthesizeSpeech` over 2026-12-06 16:49–16:51 UTC reports 786 + 905 = **1,691 billable characters**, sample count 14 + 18 = **32 requests**. This matches the locally reconstructed pronunciation-adjusted text. At $30 per million characters, the audio synthesis list-price equivalent is **US$0.05073** (about five cents), before free tier/credits/tax. No extra synthesis was requested for the cached tempo adjustment. Exact invoice charges have not been checked. See ignored `out/polly-cost-report.json`. This is the Polly synthesis cost, not a total for Codex/earlier artwork.

Polly v2 validation (2026-12-07): TypeScript and JavaScript syntax checks passed, all 32 generated WAVs contain non-silent PCM audio, and all cues retain the source English text. Exported H.264/AAC duration is 118.080 seconds; full audio/video decode passed. Twelve scene frames were scanned together, with the rack-position caption and clean final logo reviewed at full size. The local video URL returns HTTP 200 video/mp4. Opening WAV samples are available for direct comparison against Samantha. A listening review for pronunciation/prosody has not been completed. No commit or push was performed.

## Japanese v8: selected field loop with the v7 visual treatment

`out/graphsatchel-full-ja-v8.mp4` is the new Japanese demo, prepared at 117.87
seconds. It retains the v7 fictional facility opening, people icons, blue/white
panels, Kyoko voice and clean closing logo. The central sequence now shows the
50-to-15 task scope, ontology relationships, durable local readback, the saved
graph after application-server shutdown, the C-18/C-8 mismatch, the pending
observation and the actual manager receipt. Local-LLM and long tour sections
are omitted from this cut to give the concrete field discovery a clear outcome.

- `out/scenario-lab/full-ja-v8.html`: paired storyboard, playback and Japanese script.
- `out/scenario-lab/index.ja.html#selected`: section 03 now features the v8 movie;
  the previous 106-second English screen storyboard remains linked for comparison.
- `briefs/full-ja-v8.json`: isolated Japanese source.
- [full-story-ja-v8.md](story-notes/full-story-ja-v8.md): timed narration and provenance.
- `out/graphsatchel-full-ja-v8.srt` / `.vtt`: matching Japanese captions.
- `out/graphsatchel-full-ja-v8-validation.json`: export verification report.

```sh
python3 scripts/prepare-v8.py
npm run check
node scripts/render-v8.mjs --preview
node scripts/render-v8.mjs
python3 scripts/validate-v8.py
python3 out/scenario-lab/source/build_v8_page.py
```

This is an animated screen storyboard, not a continuous live-operation recording.
The real receipt is ordinary submitted evidence; it does not demonstrate the
changed-authority review state. The new pipeline preserves v7 and the prior
`src/generated.json`. The output has not been uploaded or submitted.

Japanese v8 validation (2026-12-10 JST): TypeScript and script syntax checks passed.
All 21 caption cues match the Japanese brief and fit 11 contiguous scenes. All
21 narration files have non-silent PCM signal. The exported H.264/AAC MP4 is
117.867 seconds, 1280 × 720 at 30 fps. Complete audio/video decode passed;
max audio level is -11.7 dB. Review frames were extracted from every exported
scene. Native iPad, physical cable handling and listening review remain outside
this verification. No application behavior was changed by this video work.

## Japanese v9: capability-first scenario, AWS Polly narration

`out/graphsatchel-full-ja-v9.mp4` follows one assigned S-12 inspection: prepare
its information, locate the server, trace a connection without communication,
record C-18 instead of C-8, and return the discrepancy to Morgan. Japanese
headings and callouts state what the user can do. Ontology/storage-protocol
explanations have been removed from the main narrative.

Japanese speech uses Amazon Polly Kazuha, neural, us-east-1, at normal speed.
Each scene is synthesized as a cohesive utterance; SSML speech marks supply
caption timing. There are 19 cues in nine scenes, 97.17 seconds total. The
actual app screenshots retain English. Only fictional narration was sent to AWS.

- `out/scenario-lab/full-ja-v9.html`: concise capability-first story and video.
- `out/scenario-lab/index.ja.html#selected`: section 03 features v9.
- `briefs/full-ja-v9.json`: Japanese scenario source.
- [full-story-ja-v9.md](story-notes/full-story-ja-v9.md): narration and provenance.
- `scripts/prepare-v9.py`, `render-v9.mjs`, `validate-v9.py`: isolated pipeline.

V7 and v8 are preserved. This remains actual screenshots plus explanatory
animation, not continuous live operation. No application behavior is changed.
The new voice was synthesized successfully, but pronunciation/prosody have not
been independently reviewed by listening. No upload or submission is performed.

Japanese v9 validation (2026-12-10 JST): TypeScript and production-script syntax
checks passed. All 19 captions match the scenario brief and AWS SSML cue marks.
The nine non-silent scene utterances are played at normal speed. Exported
H.264/AAC duration is 97.173 seconds, 1280 × 720 at 30 fps. Both streams decoded
completely; max audio level is -4.8 dB. Frames were extracted from all nine
scenes for visual review; companion HTML and final asset links were checked.
Polly synthesis succeeded; this is not an independent listening/prosody review.
The original v7/v8 media and application behavior are preserved.

## Japanese v10: carry knowledge and look up field questions

The 120-second cut focuses on one assigned inspection. Alex finds S-12, traces
C-8 to P-3 Port 7, checks the remote inspection boundary, follows the second
connection C-10 to P-3 Port 8, and continues after reopening the saved graph.
The practical outcome is answering equipment questions on site without
communication.

- `out/graphsatchel-full-ja-v10.mp4`: 120-second Japanese demo.
- `out/scenario-lab/full-ja-v10.html`: matching scenario and timed script.
- `out/scenario-lab/index.ja.html#selected`: section 03 features v10.
- `briefs/full-ja-v10.json`: scene script and explicit duration allocations.
- [full-story-ja-v10.md](story-notes/full-story-ja-v10.md): source facts and narration.

AWS Polly Kazuha neural speech runs at normal speed. The two central
connection/rights explanations receive 17 seconds each. Full utterance length
is checked before a fixed 3,600-frame timeline is accepted. Actual package
relationships and P-3 scope values were checked against the explanatory paths.
Application behavior and previous movie versions are preserved.

Japanese v10 validation (2026-12-10 JST): TypeScript, production-script syntax,
21 exact caption matches and actual package paths/scope assertions passed.
Both exported streams and container report exactly 120.000000 seconds. The
H.264/AAC MP4 is 1280 × 720 at 30 fps and decoded completely. Audio max level
is -4.9 dB. All nine exported scene frames were extracted for visual review,
and final video/caption/image links resolve. Listening/prosody review and
physical-iPad validation remain outside these checks.

## Japanese v11: where the portable knowledge comes from

This cut explains the central equipment ontology, the task/permission-based
extraction of equipment and relations, local Relate storage, and offline
reference of location/component/connection relations. Speech and diagrams use
equipment nouns rather than reading asset codes. The carried artifact remains
the scoped application graph; full ontology definitions and arbitrary OWL
reasoning are not claimed.

- `out/graphsatchel-full-ja-v11.mp4`: 120-second Japanese movie.
- `out/scenario-lab/full-ja-v11.html`: source/carried/local explanation and video.
- `out/scenario-lab/index.ja.html#selected`: section 03 features v11.
- `src/EquipmentModel.tsx`: consistent source/local equipment diagrams.
- `briefs/full-ja-v11.json`: eight-scene narration and pacing.
- [full-story-ja-v11.md](story-notes/full-story-ja-v11.md): ontology scope, source facts and script.

The Japanese Kazuha neural voice is synthesized using AWS Polly at normal speed.
Only fictional narration is sent. Earlier versions and application behavior
remain unchanged.

Japanese v11 validation (2026-12-10 JST): TypeScript and script checks passed.
All 17 timed captions match the Japanese brief; narration contains equipment
nouns rather than asset codes. All depicted source model relations match the
saved package. The exported H.264/AAC video/audio/container each report exactly
120.000000 seconds, 1280 × 720 at 30 fps. Complete decode passed; max audio
level is -4.9 dB. All eight exported scenes were extracted and visually reviewed,
including the source-to-device transfer and three local relation categories.
Final HTML asset links resolve. Voice prosody has not been independently
reviewed by listening, and physical-iPad testing is not claimed.

## Japanese v12: the carried model is a subset of the whole

Around 00:23 the facility-wide ontology is shown with the carried subset in a
blue outline; the narration explicitly states that only one part is carried.
The following transfer view keeps the whole on the left and puts the selected
model on the device. Only 00:10–00:42 is replaced; other scenes reuse v11.

- `out/graphsatchel-full-ja-v12.mp4`: revised 120-second movie.
- `out/scenario-lab/full-ja-v12.html`: paired explanation.
- [full-story-ja-v12.md](story-notes/full-story-ja-v12.md): edit timing and reproduction.

Validation (2026-12-10 JST): TypeScript passed. Unchanged six scenes retain
identical source speech bytes, captions and timing. Exported H.264/AAC
video/audio/container each report exactly 120.000000 seconds, 1280 × 720 at
30 fps; complete decode passed, max audio level -5.0 dB. The exported 00:23
frame and the 00:42.8 join were reviewed, as were all eight extracted scenes.
Final HTML links resolve. Listening/prosody review remains unperformed.

## Japanese v13: shorter silence and diagram/screenshot correspondence

Long scene-tail holds are removed from v12 while preserving all 18 spoken
lines and normal-speed AWS Polly narration. The source had gaps up to 8.73
seconds; v13 removes 28 seconds and runs for 92 seconds. The local-reference
scene now puts the equipment diagram next to the actual enlarged local graph.
Matching colors/numbers identify the server, cable and connection panel.

- `out/graphsatchel-full-ja-v13.mp4`: shortened movie.
- `out/scenario-lab/full-ja-v13.html`: paired explanation and retimed seek links.
- `out/v13-silence-edit.json`: measured source gaps and frame-safe edit bounds.
- [full-story-ja-v13.md](story-notes/full-story-ja-v13.md): editing method and reproduction.

Validation (2026-12-10 JST): TypeScript and script checks passed; all source
utterances and captions remain intact and fit their retimed scenes. Exported
H.264/AAC video/audio/container each report 92.000000 seconds, 1280 × 720 at
30 fps. Full decode passed. A second silence scan (-42 dB, minimum 0.6s)
measured a maximum remaining silence of 0.982563 seconds, including the final
hold. All eight exported frames were extracted; the diagram/screenshot scene
was inspected at full size. Final HTML video/image/caption links resolve.
There was no fresh cloud synthesis or product change. Listening/prosody review
remains outside the signal/timing checks. Earlier media are preserved.

## Japanese v14: why offline knowledge helps the technician

A short voiced scenario explains the practical problem: in this fictional
facility, wireless communication is not permitted in the work area, yet the
technician needs an endpoint from the central inventory. The visual changes
from an unavailable remote lookup to a saved local equipment model, showing
how the technician can check in place and continue. This is a scenario
benefit, not a measured time-saving benchmark or an industry-wide rule.

- `out/graphsatchel-full-ja-v14.mp4`: approximately 110-second Japanese movie.
- `out/scenario-lab/full-ja-v14.html`: paired explanation.
- [full-story-ja-v14.md](story-notes/full-story-ja-v14.md): narration context and reproduction.

The 92-second v13 story, short pauses and matching diagram/screenshot
annotations are retained. New AWS Polly Kazuha neural narration adds 17.97
seconds, at normal speed. Previous outputs and application logic are preserved.

Japanese v14 validation (2026-12-10 JST): TypeScript and production-script
checks passed. All v13 source speech/cues/scene durations remain intact; three
new AWS Polly cues fit the 17.97-second insert. Exported H.264/AAC video,
audio and container report 109.966667 seconds, 1280 × 720 at 30 fps. Full
decode passed, max audio level -5.0 dB. The final silence scan remains below
one second (0.982563s at -42 dB, minimum 0.6s). Nine exported scene frames
were extracted and the inserted scenario was visually reviewed. Final paired
HTML assets and seek-link timing were checked. The wireless restriction is
a fictional scenario condition; physical-iPad and listening/prosody review
are not established by these checks.

## Japanese v15: find the task inside the whole ontology

A manager-side view of the full fictional facility graph asks which part is needed for the assigned job, then leads into the blue authorized subset and local transfer. The new voiced scene adds 5.97 seconds to v14; the final movie is 115.93 seconds.

- `out/graphsatchel-full-ja-v15.mp4`
- `out/scenario-lab/full-ja-v15.html`
- [full-story-ja-v15.md](story-notes/full-story-ja-v15.md)

Validation (2026-12-10 JST): TypeScript passed; full H.264/AAC decode passed at 1280×720, 30fps. Video/audio/container duration 115.933333 seconds. Maximum silence remains 0.982563 seconds. New transition frames were visually inspected; HTML media and image links resolve. Normal-speed AWS Polly Kazuha neural is retained. Signal/timing checks do not establish listening/prosody review. No application behavior changed.

## Japanese v16: approved closing tagline

The final narration and burned-in captions now say: 「必要な設備の知識を、現場へ。GraphSatchelなら、そのつながりごと、どこへでも持ち歩けます。」 New normal-speed AWS Polly Kazuha neural audio replaces the closing; all preceding v15 material remains.

- `out/graphsatchel-full-ja-v16.mp4`
- `out/scenario-lab/full-ja-v16.html`
- [full-story-ja-v16.md](story-notes/full-story-ja-v16.md)

Validation (2026-12-10 JST): TypeScript and production-script checks passed; complete H.264/AAC decode passed. Duration 112.700000 seconds, 1280×720 at 30fps; 22 captions. Maximum silence 0.950208 seconds (-42dB/minimum0.6s). Final closing frame and HTML text/assets reviewed. Signal/timing validation does not establish independent listening/prosody review. No product behavior changed.

## Japanese v17: original ambient BGM

Adds soft synthesizer pads and sparse electric-key tones below the approved v16 narration. Music is ducked automatically while speaking and fades out at the end. No external recordings or samples; see [full-story-ja-v17.md](story-notes/full-story-ja-v17.md).

- `out/graphsatchel-full-ja-v17.mp4`: 112.7 seconds, with BGM.
- `out/scenario-lab/full-ja-v17.html`: paired explanation.
- v16 remains available without BGM.

Validation: full H.264/AAC decode passed; video stream SHA256 unchanged from v16, captions identical; maximum audio -4.9dB. HTML local links resolve. Audio signal/timing checks do not establish independent listening or subjective balance review. No application changes.

## Japanese v18: opening title

Adds a three-second logo/title card: GraphSatchel and 「必要な設備の知識を、現場へ。」, without a Demo label. BGM continues from the opening into the existing story; captions and HTML seek links move by three seconds.

- `out/graphsatchel-full-ja-v18.mp4`
- `out/scenario-lab/full-ja-v18.html`
- [full-story-ja-v18.md](story-notes/full-story-ja-v18.md)

Validation (2026-12-10 JST): TypeScript and production-script checks passed; full H.264/AAC decode passed, 115.700000 seconds at 1280×720/30fps; audio max -4.8dB. All22 captions retain their wording and shift exactly3s. Opening render visually inspected; paired HTML media/assets/caption links resolve. No application changes. Signal/timing checks do not establish independent listening/prosody review.

## Demo-site scope explanation

The Japanese v18 explanation now includes `#scope`: a server pre-refresh scenario explaining task selection, relationship expansion, server-side permissions and TTL delivery. Current Python/RDFLib rule-based extraction is explicitly separated from unimplemented natural-language task interpretation and SPARQL CONSTRUCT templates. Neo4j/Cypher-to-RDF is presented only as an alternative concept. The Japanese hub links from the selected movie to this explanation. Source: `out/scenario-lab/source/scope_explainer.py`, integrated into the v18 page builder.

Validation: production Python/JavaScript syntax checks passed, generated local links and unique demo anchor verified, rendered scope section visually inspected. Video and application behavior unchanged.

## Japanese v19: steady BGM

Removes narration-driven music ducking. The original instrumental is mixed at a single constant gain (approximately-32LUFS integrated); only the original opening/end fades remain. Narration unity gain, mix normalization disabled.

- `out/graphsatchel-full-ja-v19.mp4`
- `out/scenario-lab/full-ja-v19.html`
- [full-story-ja-v19.md](story-notes/full-story-ja-v19.md)

Validation: full H.264/AAC decode passed,115.700000seconds,1280×720/30fps, max audio-4.3dB. Encoded video SHA256 and22 captions are identical to v18; HTML references resolve. Production-script syntax checks passed. No application changes. Audio signal checks do not establish independent listening or subjective balance review.

## Japanese operational walkthrough

A separate393.4-second guide follows real UI actions from Morgan’s scope preview and extracted TTL to Alex’s local preparation, app-simulated offline reload, location/connection lookup, optional cable exercise, graph selection, observation, sync and Morgan’s receipt review. Japanese AWS Polly Kazuha narration,46 captions, fixed quiet BGM and23 chapters.

- `out/walkthrough/graphsatchel-walkthrough-ja-v1.mp4`
- `out/walkthrough/index.ja.html`: paired chapter/step guide, linked from the Japanese introduction site.
- `out/walkthrough/source/production-notes.md`: provenance and reproduction.

Validation: app build,16 backend tests and15 frontend tests passed before capture; video TypeScript and production-script checks passed. Dedicated fictional DB and isolated Chrome; captured one serial observation and receipt, outbox1→0. Final H.264/AAC full decode passed,1920×1080/30fps; video/audio/container393.400000s; max audio-1.4dB. No application source changes. App-level offline simulation is not browser network isolation or physical-iPad testing. Listening/prosody review not performed.

Walkthrough HTML verification: desktop/mobile previews had no horizontal overflow. Playback metadata393.4seconds,46WebVTT cues and local-graph chapter-button seeking passed with no media error using a range-capable local server. Final exported cable,expanded graph and receipt frames were visually inspected.

## English male-voice demo

The Japanese v19 concept movie is now available in English: AWS Polly Matthew,male en-US neural voice at normal speed. All explanatory overlays and captions are English; actual app screenshots stay unchanged. Same opening, whole-ontology/confusion/subset story, offline value, location/connection lookup and diagram-to-local-screen correspondence. Fixed quiet BGM without ducking.

- `out/graphsatchel-full-en-v2.mp4`:96.7seconds.
- `out/scenario-lab/full-en-v2.html`: paired English explanation, linked from the English hub and latest Japanese page.
- [full-story-en-v2.md](story-notes/full-story-en-v2.md): reproduction and scope.

Validation: TypeScript/script checks passed; H.264/AAC1280×720/30fps full decode passed,video/audio/container96.700000s,22captions,max audio-4.5dB. English annotation sources contain no Japanese text. Whole/subset and offline-benefit frames inspected. HTML desktop/mobile had no horizontal overflow; duration,captions and chapter seeking passed with no media error. Signal/timing checks do not establish independent listening/prosody review.

## Walkthrough v2: successful cable verification

The default cable scene now reads C-8 and confirms a successful match with the saved C-8 connection. Updated the three corresponding chapters in `out/walkthrough/graphsatchel-walkthrough-ja-v2.mp4` and the paired `out/walkthrough/index.ja.html`. Narration,timing and46captions are unchanged. v1 remains available. Full decode passed:393.400000s,H.264/AAC1920×1080/30fps,max audio-1.4dB. UI verification also confirmed a match draft without saving an observation.
