# GraphSatchel video production

The first deliverable is a **35.77-second Japanese opening rough**, not a new
recording of live application interaction. It uses historical real UI captures,
Japanese narration and captions, and English screen headings. The footer labels
the entire video as a storyboard using existing screen captures. The fictional
facility and identities remain unchanged.

## Outputs

- `out/rough-ja.mp4`: 1280 × 720, 30 fps opening rough.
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
`/usr/bin/say` and `afconvert`; it sends no script to a voice API. Captions use the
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
3. **permitted-context:** Alex carries information allowed for WO-1042.
4. **destination:** Level 02, Aster compute, Rack R12.
5. **local-relate:** the selected neighborhood and network in the same graph.

The rough establishes visual scale and narration pace. It does not demonstrate
offline reload, model inference, a live cable trace, or a new saved observation.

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

See [slide provenance](../demo-slides/README.md) and
[verification](../verification.md). These images predate the ontology migration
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
introduced. See [the recording plan](recording-plan.md) before replacing assets.

## Validation of the first rough

TypeScript checking passed. The final MP4 reports H.264 video, AAC audio,
1280 × 720 at 30 fps and 35.776 seconds. A complete audio/video decode passed.
Preview frames extracted from each of the five scenes were visually inspected
for screen framing, captions and draft disclosure. Cue times were checked against
scene boundaries. The narration has not been reviewed by listening for natural
prosody or proper-name pronunciation. A QuickTime UI preview attempt timed out;
the frame inspection used the exported MP4 rather than the source images.
