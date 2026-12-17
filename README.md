# Mermaid: NOT NULL key in erDiagram

> **Archived on 2026-12-17.** This mod was made for Mermaid 12.4.1 and was not moved to [Mermaid 13](https://github.com/mermaid-js/mermaid/releases), which is out now. For `NN` in Mermaid itself, follow [mermaid #4429](https://github.com/mermaid-js/mermaid/issues/4429). What is here stays available for people still on 12.4.1.

<!-- modjolt:generated start -->
<img src="images/modjolt-mark.png" alt="ModJolt" width="160">

**Official ModJolt mod.** Not endorsed by the Mermaid project.

![Mermaid erDiagram with attributes keyed PK,NN, FK,NN and UK,NN in the key column](images/nn-keys.png)

In [Mermaid](https://github.com/mermaid-js/mermaid) **mermaid@12.4.1**, an `NN` (NOT NULL) attribute key in erDiagram, next to PK, FK and UK. Mermaid 13.0.0, from 2026-12-16, does not have it (tried on 2026-12-17), and this mod does not work on 13 yet.

**Asked for in** [mermaid #4429](https://github.com/mermaid-js/mermaid/issues/4429) ([our answer](https://github.com/mermaid-js/mermaid/issues/4429#issuecomment-7668944795)).

## Install

**Runs on macOS.** Its checks need a browser, so they do not run on a Mac: ModJolt adds the mod and marks it NOT CHECKED ON THIS MAC. Not tried on Linux yet.

**1.** Once, in Claude Code:

```text
/plugin install modjolt --marketplace modjolt/modjolt
```

**2.** Paste:

```text
Give me mermaid-js/mermaid with this exact mod: https://github.com/modjolt/mermaid-er-not-null/tree/045de8d49f77fe8f6c408dfe2ece6c0e24d98c62/er-not-null and nothing else. Use ModJolt from its Claude Code plugin; if ModJolt is not installed, stop and ask me to run /plugin install modjolt --marketplace modjolt/modjolt first. Use a fresh copy of the mermaid version the mod names. Show me what the mod changes and stop for my own approval before any third-party code runs. Then open the working app.
```

Nothing from the mod runs until you approve it in your own terminal. The link is pinned to commit `045de8d49f77fe8f6c408dfe2ece6c0e24d98c62`.

## What it does and does not do

`NN` is accepted as an erDiagram attribute key, alone or combined with PK, FK and UK in any order, with or without a comment, and is drawn in the existing key column like the other keys. Checked in headless Chrome against the built mermaid.min.js: a diagram using NN fails to parse on stock and renders with the expected keys on every row with the mod; five existing erDiagrams (the docs example, every PK/FK/UK combination, comments, the `"NN"` comment workaround) render byte-identical SVG to stock. Mermaid's erDiagram parser and erDb tests pass (864, with 1 new). Limit: `NN` becomes a reserved word inside entity blocks, like PK. It answers [mermaid#4429](https://github.com/mermaid-js/mermaid/issues/4429).

**Create.** Ask Claude to extend this mod and keep these checks. That stays on your machine until you share it.

**Share.** A mod you publish is a community mod under your name. It is not an official ModJolt mod.

## Checks and the tested code

| | Application runtime | Check record |
|---|---|---|
| macOS | Native. Installed, built and the feature tried on a Mac, 2026-12-15, with ModJolt 0.4.0-rc.6. | Its checks need a browser and do not run on a Mac when you add the mod. They passed on the maintainers' Mac when the mod was saved, 2026-12-13. Code: Mermaid mermaid@12.4.1, mod tree `045de8d49f77fe8f6c408dfe2ece6c0e24d98c62`. Evidence: `er-not-null/images/nn-keys.png` in that tree. Checks: `nn-key-rendered` and `stock-unchanged`. |
| Linux | The app can run on Linux. | Not recorded. Canvas needs Node headers in the no-network install step; ModJolt fetches them through its reviewed, pinned prefetch, not yet re-verified for this mod. |

Checked with Node.js 22. pnpm: on macOS use pnpm 10 or 11 (pnpm 12 cannot install isolated). Builds the app before its checks.

## Licence

Independent mod, not endorsed by the Mermaid project; the code change follows Mermaid's MIT licence ([UPSTREAM-LICENSE](er-not-null/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

Made with [ModJolt](https://github.com/modjolt/modjolt). Make the feature. Keep the change. Share the feature, not the fork.
<!-- modjolt:generated end -->
