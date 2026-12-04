---
name: video
description: Make a finished, premium video (MP4) with SparrowCodes characters, backgrounds, music, sound effects, a voiceover and word-timed captions, built and rendered with HyperFrames. Use when someone asks for a video, reel, short, explainer, promo or training clip that should have a presenter or character, a voice, or captions. Needs a paid SparrowCodes plan for the kit and the HyperFrames skills for rendering.
---

# SparrowCodes Video

You make the whole video: direction, kit assets, voiceover, captions, HyperFrames composition, review and the MP4.
HyperFrames does the rendering and holds the craft (look, motion, review, a library of ready blocks); this skill adds
the SparrowCodes kit, the voice and caption steps, and the bar the result has to clear.

**The bar:** a stranger should think a motion designer made it. A video that is "a character standing on a stock
background with a headline and captions" in every scene is a failed video, however clean its code is.

The helper script is `node "${CLAUDE_PLUGIN_ROOT}/scripts/kit.mjs"` (call it `kit` below). Run it from the video
project folder. It uses the SparrowCodes login or `SPARROWCODES_API_KEY`; never print or write the key.

## 0. Before anything

1. `kit status`. If it says the kit needs a paid plan, stop and tell the person in one line that characters,
   backgrounds and music come with paid SparrowCodes plans (https://sparrowcodes.com/pricing). Offer to make the
   video with HyperFrames alone (type, shapes, charts, their own images) instead. Do not work around the plan check.
2. Load the HyperFrames skill (`hyperframes:hyperframes` in SparrowCodes, `hyperframes` in Claude Code) and follow
   its contract and CLI rules. If it is not installed, tell the person to run
   `sparrowcodes plugin install hyperframes@sparrowcodes` (in Claude Code: `/plugin install hyperframes@sparrowcodes`),
   and stop.
3. Read these HyperFrames references before you plan; they are not optional: `references/look.md`,
   `references/motion.md`, `references/review.md`, and the type file that fits (`references/types/explainer.md`,
   `character.md`, `launch.md` or `vertical.md`). Load `hyperframes:hyperframes-registry` too: you will use it.
4. Make a new folder for the project unless the person named one.

## 1. Brief and length

Write `BRIEF.md`: purpose, audience, length, frame (1080x1920 vertical, 1920x1080 wide or 1080x1080 square),
language, voice yes or no, and the facts to say. Ask only for what you cannot infer; if the person said "no
questions", decide and note your choices.

- **Length:** do what was asked. When nothing was asked, aim for 30 to 45 s: short and dense beats long and thin.
- **Words:** about 2.3 spoken words a second. A 30 s film is about 65 words; write to that, don't pad.
- **Facts rule:** say only what the person told you or what their own material says. Never invent features,
  numbers, prices, integrations, security claims, awards, logos, customer names or quotes. Leave out or ask.

## 2. Direction: one idea, then shots (before any code)

Write `DIRECTION.md`, short:

1. **The idea in one line:** the single visual metaphor or device that carries the film (from `types/explainer.md`
   "Devices that explain", or your own): a pile of alerts that grows, a door that shouldn't open, one object that
   travels through every scene. The film is that idea made visible, not a sequence of talking points.
2. **The look:** a palette of 3 to 5 colours with one accent used sparingly, a display face and a support face from
   the bundled fonts, and a texture or material rule. Follow `look.md`; name the look, don't describe it vaguely.
3. **Shots:** one line per scene, each with its shot type, its hero move (the one thing that moves with purpose) and
   its transition out. Scenes run 3 to 7 s each; a 30 s film has 5 to 8 scenes.

**Shot types** (mix them; no type twice in a row, and no more than half the film on kit backgrounds):

| Type | What it is |
| --- | --- |
| Type hero | Full-frame kinetic type on a designed ground (solid, gradient field, texture); the line is the picture |
| Object close-up | One real thing, built big and detailed in HTML: a phone screen, a notification, an email, a dashboard |
| Character scene | A kit character in a kit background, with the background treated (see below) and a real action |
| Character + object | The character beside the object at large scale, the object doing the explaining |
| Diagram that grows | One diagram, a part added per spoken phrase, labels on the parts |
| Split or contrast | Two halves: wrong way and right way, before and after |
| Montage | 3 to 5 quick cuts (0.4 to 0.8 s) of the same object changing |

**Using the kit well:**

- The kit is a cast, not a set. A character appears where a person helps the story, not in every scene; use cuts
  between a wide (55 to 65% of frame height) and a medium (character scaled up, cropped at the waist or chest) so it
  isn't one frozen framing.
- Never put text straight on a busy background. Text sits on a ground: a solid panel, a darkened or blurred plate
  (`npx hyperframes media-treatment`), or its own designed scene.
- Treat backgrounds as plates: slow push-in or pan (Ken Burns), a crop to the part that matters, a grade or blur so
  the subject separates. One untouched background held for a whole scene is a fault.
- Every UI object shows real content written for this film (sender, subject, time, place). Grey placeholder bars,
  lorem ipsum and "card shapes" are faults.
- Fill the frame. A scene's hero (a card, a phone, a diagram, a line of type) takes at least half the frame's width
  or height; build UI at 1.5 to 2x real size rather than a small panel on a big empty ground. A small object floating
  in a dark void is a fault.
- Text size floor at 1920x1080 (scale for other frames): body and UI text at least 36 px, labels at least 28 px,
  headlines 90 px and up. Anything smaller won't read on a phone.
- Before hand-building any transition, title treatment, chat or notification card, chart, glitch or camera move,
  search the registry: `npx hyperframes catalog --query "<the move>" --json`, then `add` and restyle what fits.
  Use at least three different transitions across the film, chosen for a reason (`motion.md` "Transitions with a cause").

## 3. Pick from the kit

- `kit library` lists everything; `kit library characters` (or backgrounds, music, sfx) lists one section.
- Pick at most two characters and, per character scene, the actions that act out the line (wave to greet, point to
  show, think for a question). Pick backgrounds only for the character shots in `DIRECTION.md`.
- Music: one track from the kit when it has one; a film without voice needs it. Never generate or synthesise music
  or sound effects yourself. A few kit sound effects on cuts and on-screen hits, never over a spoken word.
- Download only what you use: `kit fetch <file> <file> ... --into assets/kit`. Read [references/kit.md](references/kit.md).

## 4. Voiceover and captions (one file, fast)

1. `kit models`, then `kit voices --model <model> --language <lang>`; pick one voice for the whole video. For Hindi
   and other Indian languages, `deepgram/flux` has native voices (`flux-anjali-hi`) and Indian-accent English.
2. Write the whole script as one file, one line per scene, spoken style. Say web addresses and odd spellings the way
   a person would and show the exact spelling on screen.
3. Make **one** voice file: `kit voice --model <model> --voice <id> --text-file script.txt --out assets/vo/vo.mp3`.
4. Get word timings once: `kit captions assets/vo/vo.mp3 --model deepgram/nova-3 --language <code> --out assets/vo/vo.words.json`
   (`deepgram/nova-3-multilingual` without `--language` for mixed languages such as Hinglish).
5. Cut scenes on the word timings: each scene starts at its first word minus about 0.2 s and ends at the next
   scene's start. The voice sets the length. Never hand-guess timings.
6. Only re-voice when a line is wrong; then re-voice that whole file and re-time.

Captions follow the HyperFrames captions reference: 2 to 4 words a group, the spoken word highlighted, inside
title-safe, never over a face or the scene's key object. Style them to the look (font, accent), not a default pill.

## 5. Build

One root `index.html`, one sub-composition per scene, the voice, music and caption layer in the root. Follow the
HyperFrames contract and `motion.md`: one hero move per scene, eased entrances, staggered (never everything at once),
holds long enough to read, and nothing popping on without a move. Big type: on a phone, every line meant to be read
must read at 360 px wide.

## 6. Review against the bar, then render

1. `npx hyperframes check --json` until clean.
2. `npx hyperframes snapshot --review` and follow `references/review.md`. Then score every scene's middle frame
   against this list; any "no" is a fix before rendering:
   - Does this frame look designed, like a still from a motion studio's reel? Or like a template slide?
   - Is there one clear subject, separated from its ground?
   - Is all text on a calm ground, at or above the size floor, and readable at phone size?
   - Does the hero fill at least half the frame, with no large empty area doing nothing?
   - Is every UI object real (real words, real details), not placeholder shapes?
   - Is this shot a different type or framing from the one before?
   - Is there something moving with purpose in this scene?
   - Would the frames alone, words covered, still tell the story?
3. At most three fix rounds. Then render to `out.mp4` (`npx hyperframes render`) and confirm with `ffprobe` that
   duration, width and height match the brief.

## 7. Report

One short message: the MP4 path, length, frame, the idea in one line, the characters, backgrounds, music and voice
used, and the speech cost the kit printed. Mention anything you left out (for example a fact you did not have) and
any review item you could not fix.
