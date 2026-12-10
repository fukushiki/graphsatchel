> Archived production note. See [current scripts](../../stories/README.md) and [current release](../../launch-media.md). Historical output paths now live under `out/archive/previous-2026-12-10/`.

# Japanese v17 — original ambient BGM

Adds an original procedural ambient instrumental to the approved v16 movie. The score uses warm pads, sparse electric-key tones, stereo delay, and 96 BPM open D-major/B-minor/G-major/A-suspended harmony. No external music recordings or samples are used. Score source and provenance: scripts/add-bgm-v17.py and public/bgm/README.md.

Music is normalized to -27 LUFS before sidechain ducking driven by narration (threshold .035, ratio4, attack15ms/release350ms). The voice stays at unity gain; only music is attenuated. The music fades in over 2.2 seconds and out over 2.4 seconds. No video re-encoding is performed. The approved tagline, 22 cues and 112.7-second timeline remain.

Run `uv run --with numpy python scripts/add-bgm-v17.py`, `python3 scripts/validate-v17.py`, and `python3 out/scenario-lab/source/build_v17_page.py` from docs/demo-video.

Validation (2026-12-10 JST): full video/audio decode passed, 112.700000-second H.264/AAC 1280×720 30fps, audio max -4.9dB. Encoded video stream SHA256 matches v16; captions are identical. Paired HTML image/video/caption links resolve. Signal/timing checks were performed; independent listening/prosody and subjective musical balance review were not performed. Product behavior unchanged. v16 remains as the no-music alternative.
