<p align="center">
  <a href="https://sparrowcodes.com/plugins">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/SparrowCodesofficial/.github/main/profile/assets/sparrowcodes-dark.png">
      <img src="https://raw.githubusercontent.com/SparrowCodesofficial/.github/main/profile/assets/sparrowcodes-light.png" alt="SparrowCodes" width="360">
    </picture>
  </a>
</p>

# SparrowCodes plugins

The official [SparrowCodes](https://sparrowcodes.com) plugin marketplace, in the Claude Code plugin format. Every plugin
here works in the SparrowCodes CLI and in Claude Code.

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
/plugin marketplace add SparrowCodesofficial/sparrowcodes-plugins
/plugin install hyperframes@sparrowcodes
/plugin install sparrowcodes-video@sparrowcodes
```

Plugins that call the SparrowCodes API use your SparrowCodes login, or `SPARROWCODES_API_KEY`.

## Adding a plugin

Each plugin is a folder with `.claude-plugin/plugin.json` and its skills, commands, agents or MCP servers, listed in
`.claude-plugin/marketplace.json`. Check changes with `claude plugin validate .` before opening a pull request.

More: https://sparrowcodes.com/plugins. Security issues: see [SECURITY.md](https://github.com/SparrowCodesofficial/.github/blob/main/SECURITY.md).
