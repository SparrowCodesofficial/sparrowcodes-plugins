# SparrowCodes plugins

The official [SparrowCodes](https://sparrowcodes.com) plugin marketplace, in the Claude Code plugin format.

| Plugin | What it does |
| --- | --- |
| `sparrowcodes-video` | Make finished videos with SparrowCodes characters, backgrounds, voiceover and word-timed captions, rendered with HyperFrames. The kit needs a paid SparrowCodes plan. |
| `hyperframes` | HyperFrames by HeyGen (Apache-2.0), pinned to a released version whose CLI is on npm. |

## SparrowCodes CLI

The CLI adds this marketplace for you:

```
sparrowcodes plugin install hyperframes
sparrowcodes plugin install sparrowcodes-video
```

## Claude Code

```
/plugin marketplace add sparrowcodesofficial/sparrowcodes-plugins
/plugin install hyperframes@sparrowcodes
/plugin install sparrowcodes-video@sparrowcodes
```

Plugins that call the SparrowCodes API use your SparrowCodes login, or `SPARROWCODES_API_KEY`.

More: https://sparrowcodes.com/plugins
