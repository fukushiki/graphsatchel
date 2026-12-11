# Submission preparation

[README](../README.md) · [Reviewer walkthrough](REVIEWER_GUIDE.md)

## Delivery

**Submit the public GitHub repository URL through Devpost.** The repository
must have the `relate` topic. A ZIP is only an optional local verification copy;
it is not the event's submission format.

The intended evaluation route is local execution from source:

```sh
npm run setup
npm run build
npm run dev
```

The app, manager/technician scenario, English/Japanese overview, selected concept
movie and both role walkthroughs are included. No runtime cloud credentials are
required. The optional assistant and video authoring are separate from the basic
evaluation path.

## Optional local archive for a fresh-install check

```sh
npm test
npm run build
npm run check:submission
npm run package:submission
```

The ZIP and SHA-256 manifest are written to ignored `artifacts/`. Packaging reads
the current Git-tracked and non-ignored source files, including work not yet
committed, and leaves the index/history untouched. Deleted tracked files are
omitted. Dependencies, build output, local databases, environment files, raw
recordings and narration/music caches are excluded. Selected website media in
`frontend/public/media/` are included as regular files, so no Git LFS setup or
external video download is required.

Extract into a new directory and run setup/build/tests there to check the
recipient path. The checked-in HTML is ready to serve; `npm run build:about`
regenerates it from the shared template, Japanese translations and committed
chapter metadata without needing production recordings.

## Included selected videos

| Video | English | Japanese |
| --- | --- | --- |
| Concept movie | `graphsatchel-demo-en-calm-v3.mp4` | `graphsatchel-demo-ja-calm-v1.mp4` |
| Alex walkthrough | `graphsatchel-alex-guide-en-v1.mp4` | `graphsatchel-alex-guide-ja-v1.mp4` |
| Manager walkthrough | `graphsatchel-manager-guide-en-v1.mp4` | `graphsatchel-manager-guide-ja-v1.mp4` |

All files are in `frontend/public/media/`, alongside posters and both caption
languages. Older visual variants and production outputs remain local, outside
the served media selection.

## Event requirements checked on 2026-12-11

The [official Relate by Neo4j rules](https://relate.devpost.com/rules) require a
public GitHub repository with topic `relate`, runnable setup instructions, a
demo video of up to2minutes or a working-demo link, and disclosure of Product,
third-party and significant AI-tool use. Keep the repository public with that
topic through judging and the winner announcement. The recommended extra topic
is `relate-neo4j-hackathon`. The selected English concept movie is101.7s.

The published deadline is December11,2026 at18:00PST (December12 at11:00JST).
Verify the official page before final submission. Judging emphasizes Relate and
connected context(30), functionality(25), usefulness(20), reproducibility(15),
and creativity(10).

The [gallery-thumbnail guide](https://help.devpost.com/article/126-know-your-submission-steps)
recommends3:2 and accepts PNG/JPG/GIF up to5MB. The prepared
[1200×800 thumbnail](submission/devpost-thumbnail.png) and
[English project-story draft](submission/devpost-entry.md) are ready for review.

## Still to complete outside this local preparation

The repository is now public at https://github.com/fukushiki/graphsatchel.
The current demo and submission materials are on `main`; both `relate` and
`relate-neo4j-hackathon` topics are set. The initial publication's GitHub Actions
setup/test/build/source-check run passed.

- The submitter provided the [YouTube demo](https://youtu.be/je0iNXQAoNs), now
  linked from the README. Use the same URL in Devpost and confirm signed-out
  playback before submitting.
- Review the prepared title, tagline, story, thumbnail and disclosures; fill in
  team/eligibility information and final links in Devpost.

These external steps have not been performed by the packaging command. The local
ZIP is a supplementary delivery and fresh-install check, not a replacement for
the required public repository.

## Rights and verification

© 2026 fukushiki · [MIT License](../LICENSE). Dependency terms are summarized in
[third-party notices](../THIRD_PARTY_NOTICES.md). Use [verification.md](verification.md)
for precise checked environments; do not represent physical-iPad or Docker
execution as verified.
