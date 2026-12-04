# The SparrowCodes Video kit

## Characters

Each character has actions. Every action is one transparent WebM clip (VP9 with alpha) with these fields:

| Field | Meaning |
| --- | --- |
| `file` | Clip path in the kit; download with `kit fetch` |
| `poster` | A still of the clip (WebP) for planning |
| `secs` | Clip length in seconds |
| `w`, `h` | Clip size in pixels |
| `ground` | Y pixel inside the clip where the feet touch the floor |
| `cx` | X pixel inside the clip of the character's centre line |
| `tags` | What the action shows |

Placing a character:

- Use a `<video>` with `muted playsinline class="clip"`, an `id`, `data-start` and `data-duration`. The clip has no
  sound. Do not set `crossorigin`.
- A clip plays once. A scene longer than one clip chains clips: the next `<video>` starts where the previous one
  ends, each with `data-duration` no longer than its `secs`. Alternate actions (idle, then a gesture, then idle) so
  the presenter looks alive; HyperFrames has no loop attribute.
- Scale the clip so the character is about 55 to 75 percent of the frame height in vertical video. To stand on a
  floor line at `floorY` in the frame: with scale `k`, place the clip's top at `floorY - ground * k` and its left at
  `characterX - cx * k`. Keep the head inside the frame and away from captions.
- Frame the character like a camera would. Wide: the whole body at 55 to 65 percent of the frame height. Medium:
  scale up about 1.6x so the frame cuts at the waist (the feet and floor line go off frame; that is fine). Cut
  between wide and medium across scenes, and let a scene push in slowly on the character group (a transform on a
  wrapper, never on the `<video>`).
- Keep the same character and framing within one shot; change framing at cuts.

## Backgrounds

- Kit backgrounds are landscape images (about 16:9). In a vertical or square video they must still fill the whole
  frame: `position:absolute; inset:0; width:100%; height:100%; object-fit:cover` and pick `object-position` so the
  interesting part stays in view. Never size them by width alone or use `contain`: that leaves dark bands above and
  below. Snapshot a frame and check the top and bottom edges are covered.
- `kind: image` is a still WebP: an `<img>` filling the frame as above.
- `kind: loop` is a silent MP4: a muted `<video>` filling the frame. Measure its length with `ffprobe` and chain
  copies if the scene is longer.
- `dark: true` backgrounds need light text; check contrast with the HyperFrames check.
- `color` is the dominant colour, useful for picking text and caption colours that match.
- A background is a plate, not a slide: give it a slow push-in or pan, crop to the part that matters, and darken or
  blur it (`npx hyperframes media-treatment`) when text or an object sits over it. Don't hold the same background
  untouched for a whole scene, and don't use it in two scenes in a row unless the story stays in that place.

## Music and sound effects

- Music: one `<audio>` with an `id` and `data-volume` around 0.15 to 0.25 under a voiceover (0.6 without one),
  faded in and out. Lower it further while the voice speaks if it competes.
- Sound effects: short `<audio>` elements with an `id`, at scene changes or on-screen hits, `data-volume` 0.4 to 0.7.
  Use few; never stack them on top of the voice.

## Voice and captions

- Voice files come from `kit voice`; each one is an `<audio>` with an `id`, `data-volume="1"`, starting at its
  scene's start.
- Caption timings come from `kit captions` (per word, seconds from the start of that voice file).

## Errors

- `PLAN REQUIRED`: the account has no active paid plan. Stop and tell the person (see the skill, step 0).
- `401` or a missing key: the person needs to log in to SparrowCodes or set `SPARROWCODES_API_KEY`.
- A speech error names the model or voice: pick another voice from `kit voices`.
