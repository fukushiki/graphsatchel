> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# GraphSatchel — why offline reference is useful, Japanese v14

A voiced 17.97-second scene follows the manager assignment. In the fictional
Harbor Data Center scenario, the work area does not permit wireless
communication. A technician who needs a cable endpoint cannot access the
central management system there. Carrying the equipment model allows the
technician to look up the endpoint in place and continue the inspection,
avoiding a return to a connected location just to obtain that information.

The restriction is a fictional scenario condition, not an industry-wide rule.
This describes a practical benefit, not a measured field-productivity result.
The central and local screenshots are real prior demo captures; the wireless
restriction and before/after transition are explanatory graphics, not a fresh
live disconnect recording.

All v13 footage, narration, shortened pauses and diagram/screenshot
correspondence are retained. The new Kazuha neural voice is synthesized with
AWS Polly at normal speed, using SSML marks for three new caption cues. Total
timeline length is 109.97 seconds. No silent filler is added to reach two
minutes. Only fictional narration is sent to AWS.

```sh
cd docs/demo-video
# Set AWS_PROFILE for your local credential chain as required.
python3 scripts/prepare-v14.py
npm run check
PREVIEW_SCENES=why-offline node scripts/render-v14.mjs --preview
node scripts/render-v14.mjs --patch
python3 scripts/assemble-v14.py
python3 scripts/validate-v14.py
python3 out/scenario-lab/source/build_v14_page.py
```

The insert is placed after the original assignment. The remainder is reused
from v13 and SRT/VTT/HTML seek positions are retimed. Validation checks whole
audio/video decode and the maximum remaining silence. Existing application
logic and previous media versions are preserved. Physical-iPad testing and
independent listening/prosody review are not claimed.
