# Demo movies and optional authoring workspace

The application delivery includes **three selected movies per language**:
concept (calm), Alex walkthrough and manager walkthrough. Final MP4s, captions
and posters are in [frontend/public/media](../../frontend/public/media), not in
the ignored production-output directory. Run the app, then open
[English About](http://localhost:3000/story.html#videos) or
[日本語 About](http://localhost:3000/story.ja.html#videos) to watch them.

- [Current media notes](launch-media.md): selected files, durations and production context.
- [Story scripts](stories/README.md): concept, Alex and Morgan narration.
- `templates/about.html`: shared explanation-led page template.
- `briefs/about-ja.json`: Japanese page translations.
- `briefs/site-media.json`: committed duration and chapter metadata.

From the repository root, `npm run build:about` regenerates both HTML pages from
these committed inputs and existing final assets. It requires Python 3.11+ but
no AWS credentials, Remotion installation or production recordings.

## Optional video production

`briefs/`, `src/`, `source-art/`, `source-captures/` and `scripts/` retain the
editing source and production history. This is separate from running the app.
The video workspace has its own lockfile; `npm ci` within this directory installs
its optional Remotion tooling, and `npm run check` checks video TypeScript.
Small timing/graph fixtures are committed so the type check does not require
ignored production output. `prepare:demo` can update the default timeline.

Narration generation uses either macOS voices or an authenticated AWS CLI/Polly
session, depending on the script. Some historical scripts refer to this Mac,
local FFmpeg helpers, archived masters and raw captures. A clean source delivery
**does not include the full production environment**. Do not run those scripts
to build or evaluate the application; selected exports are already included.

Local-only `out/current/`, `out/production/` and `out/archive/` contain current
exports, raw recordings, validation captures and old renders. Narration/music
caches and intermediate footage under `public/` are also excluded from Git and
the source ZIP. These files remain on the author's machine. The local
`out/index.html` is a convenience gallery, not a required repository file.

Historical notes are retained in [archive/](archive/). Their links and paths can
refer to local-only outputs or earlier layouts. They are not the reviewer entry
point. Use the root README and the final served assets above.
