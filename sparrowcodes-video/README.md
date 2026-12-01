# SparrowCodes Video

Make finished videos with any model: SparrowCodes characters, backgrounds, music and sound effects, a voiceover and
word-timed captions, built and rendered with [HyperFrames](https://hyperframes.heygen.com).

## Install

SparrowCodes:

```
sparrowcodes plugin install hyperframes
sparrowcodes plugin install sparrowcodes-video
```

The SparrowCodes marketplace is added automatically. Claude Code: `/plugin marketplace add sparrowcodesofficial/sparrowcodes-plugins`,
then `/plugin install hyperframes@sparrowcodes` and `/plugin install sparrowcodes-video@sparrowcodes`.

## Requirements

- A paid SparrowCodes plan for the kit (characters, backgrounds, music, sound effects). Without one, the skill says
  so and offers a HyperFrames-only video.
- Logged in to the SparrowCodes CLI, or `SPARROWCODES_API_KEY` set.
- Node.js 22.19+ and FFmpeg (HyperFrames needs them to render).

## What it adds

- Skill `sparrowcodes-video:video`: the full workflow from brief to MP4.
- `scripts/kit.mjs`: lists and downloads kit files, makes voiceovers (`/v1/audio/speech`) and word-timed captions
  (`/v1/audio/transcriptions`).

Speech and transcription are billed to the SparrowCodes account like any other API use.
