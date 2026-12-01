---
name: video
description: Make a finished video (MP4) with SparrowCodes characters, backgrounds, music, sound effects, a voiceover and word-timed captions, built and rendered with HyperFrames. Use when someone asks for a video, reel, short, explainer, promo or training clip that should have a presenter or character, a voice, or captions. Needs a paid SparrowCodes plan for the kit and the HyperFrames skills for rendering.
---

# SparrowCodes Video

You make the whole video: plan, kit assets, voiceover, captions, HyperFrames composition, checks and the MP4.
HyperFrames does the rendering; this skill adds the SparrowCodes kit and the voice and caption steps.

The helper script is `node "${CLAUDE_PLUGIN_ROOT}/scripts/kit.mjs"` (call it `kit` below). Run it from the video
project folder. It uses the SparrowCodes login or `SPARROWCODES_API_KEY`; never print or write the key.

## 0. Before anything

1. `kit status`. If it says the kit needs a paid plan, stop and tell the person in one line that characters,
   backgrounds and music come with paid SparrowCodes plans (https://sparrowcodes.com/pricing). Offer to make the
   video with HyperFrames alone (text, shapes, charts, their own images) instead. Do not work around the plan check.
2. Load the HyperFrames skill (`hyperframes:hyperframes` in SparrowCodes, `hyperframes` in Claude Code) and follow
   its rules for the composition, the CLI and the work loop. If it is not installed, tell the person to run
   `sparrowcodes plugin install hyperframes@sparrowcodes` (in Claude Code: `/plugin install hyperframes@sparrowcodes`),
   and stop. That listing is pinned to a released HyperFrames whose CLI is on npm.
3. Make a new folder for the project unless the person named one.

## 1. Brief (keep it short)

Write `BRIEF.md` with: purpose, audience, length in seconds, frame (1080x1920 vertical, 1920x1080 wide or 1080x1080
square), language, voice yes or no, and the facts to say. Ask only for what you cannot infer; if the person said
"no questions", decide and note your choices in the brief.

**Facts rule:** say only what the person told you or what their own material says. Never invent features, numbers,
prices, integrations, security claims, awards, store badges, logos, customer names or quotes. When the script needs a
fact you do not have, leave it out or ask.

## 2. Pick from the kit

- `kit library` lists everything; `kit library characters` (or backgrounds, music, sfx) lists one section.
- Pick one main character (at most two on screen) and, per scene, the actions that act out the line being said
  (wave to greet, point to show, think for a question). Pick one background per scene, one music track at most,
  and a few sound effects for scene changes.
- Use only audio from the kit or from the person. If the kit has no music, make the video without music and say so
  in the report; never generate or synthesise music or sound effects yourself.
- Download only what you use: `kit fetch <file> <file> ... --into assets/kit` with the `file` values from the listing.
  Read [references/kit.md](references/kit.md) for how characters, backgrounds and audio behave.

## 3. Voiceover

1. `kit models` shows the speech models and their languages. `kit voices --model <model> --language <lang>` lists
   voices. Pick a voice that fits the audience and language; use the same voice for the whole video. For Hindi and
   other Indian languages, `deepgram/flux` has native voices (for example `flux-anjali-hi`) and Indian-accent English
   (`flux-priya-en`, `flux-naveen-en`).
2. Write the script in the brief's language, one short paragraph per scene, spoken style, no on-screen-only words.
   Write for the ear: say web addresses, codes and odd spellings the way a person would ("micro-soft dot com, with a
   zero instead of the o"), and show the exact spelling on screen instead. Listen-check: a scene whose voice line runs
   far longer than planned usually means something was read out letter by letter.
3a. Give each scene its own look: use a different kit background (or a designed full-frame ground) per scene unless
   the story needs one place, and make the scene's visual the largest thing on screen, readable on a phone.
3. One file per scene: `kit voice --model <model> --voice <id> --text-file scenes/01.txt --out assets/vo/01.mp3`.
4. Measure each file with `ffprobe -v error -show_entries format=duration -of csv=p=0 <file>`. Each scene lasts its
   voice line plus about 0.4 s of air. The video's length comes from the voice, not the other way round.

## 4. Captions

For each voice file: `kit captions assets/vo/01.mp3 --model deepgram/nova-3 --language <code> --out assets/vo/01.words.json`.
Use `deepgram/nova-3-multilingual` (no `--language`) when the voice mixes languages, such as Hinglish. Both return
word timings; other speech-to-text models may not.
The JSON has `words: [{text, start, end}]` in seconds from the start of that file; add the scene's start time. Build
the caption layer from these timings following the HyperFrames captions reference (groups of 2 to 4 words, the
spoken word highlighted, safe from the frame edges and never over the character's face). Never hand-guess timings.

## 5. Build

Follow the HyperFrames skill: one composition, sized root, `data-start`/`data-duration` on every timed element,
one paused timeline, lint and check clean. Kit specifics are in [references/kit.md](references/kit.md). Keep it
readable: big type, at most about 7 words of on-screen text per beat besides captions, strong contrast.

## 6. Check, look, render

Run the HyperFrames work loop: lint, check until clean, snapshot the middle of every scene and look at the frames
(character feet on the floor, face visible, text readable, nothing cut off). Then render to `out.mp4` and confirm
with `ffprobe` that duration, width and height match the brief.

**Stay within budget:** at most three fix-and-check rounds after the first full build. If something still fails,
render what works and tell the person what is left. Do not keep polishing.

## 7. Report

One short message: the MP4 path, length, frame, the character, background, music and voice used, and the speech
cost the kit printed. Mention anything you left out (for example a fact you did not have).
