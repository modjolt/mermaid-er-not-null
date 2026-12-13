# Mermaid: NOT NULL key in erDiagram

> **Official ModJolt catalog mod.**

In [Mermaid](https://github.com/mermaid-js/mermaid) **mermaid@12.4.1**, an `NN` (NOT NULL) attribute key in erDiagram, next to PK, FK and UK.

![Mermaid erDiagram with attributes keyed PK,NN, FK,NN and UK,NN in the key column](images/nn-keys.png)

## Try this mod

**Where it works** (ModJolt 0.4.0-rc.3, adding this mod as someone else's code):

| System | This mod | How we know |
|---|---|---|
| macOS (Apple silicon) | Not supported in 0.4.0-rc.3 | Its checks drive a browser, and on macOS ModJolt starts no browser for someone else's code. After your approval the import stops with the reason; `modjolt abort` leaves the mod out. |
| Linux | Not yet verified | Tried by the maintainers, not verified yet: the no-network install-scripts step of 0.4.0-rc.2's isolated install fails in a Debian 13 VM: canvas (node-gyp) needs to download Node headers. |

Build notes: Node.js 22. pnpm: on macOS use pnpm 10 or 11 (pnpm 12 cannot install isolated). Builds the app before its checks.

For Linux: paste this into Claude Code on a Linux machine. This mod is not yet verified on Linux; browser checks of someone else's mods are verified there only in the maintainers' virtual machines, never on real hardware. On a Mac it stops after your approval (see above).

```text
Give me mermaid-js/mermaid with this exact mod: https://github.com/modjolt/mermaid-er-not-null/tree/045de8d49f77fe8f6c408dfe2ece6c0e24d98c62/er-not-null and nothing else. If ModJolt is not installed, get it only from its official release https://github.com/modjolt/modjolt/releases/tag/v0.4.0-rc.3 and, before installing, verify the release and asset attestations with gh and check that the archive's SHA-256 is 0157dd5af28eb511f6777d3ef3fb35b0e6e86d9928a8ddb3c059999b18410053. Use a fresh copy of the Mermaid version the mod names. Show me what the mods change and stop for my own approval before any third-party code runs. Then open the working app. Stop if any verification fails.
```

This link is pinned to one exact version (commit `045de8d49f77fe8f6c408dfe2ece6c0e24d98c62`); this page can change, the pinned files can't.

**Before you paste it:**
- Check that the ModJolt link in it really is `github.com/modjolt/modjolt`. An attestation shows the file came from that release; it doesn't make the code safe.
- It needs Claude Code on macOS (Apple silicon) or Linux ([see PLATFORMS](https://github.com/modjolt/modjolt/blob/main/docs/PLATFORMS.md)), Node.js 22, git, the GitHub CLI (`gh`) signed in to any GitHub account (to verify the release), on Linux also bubblewrap and Chromium from the distribution (not a snap), and a few GB free ([full list](https://github.com/modjolt/modjolt/blob/main/docs/QUICKSTART.md)).
- Use a test setup: the customised app runs with your own rights, and undo restores code, not data.

**What it does and doesn't do:** `NN` is accepted as an erDiagram attribute key, alone or combined with PK, FK and UK in any order, with or without a comment, and is drawn in the existing key column like the other keys. Checked in headless Chrome against the built mermaid.min.js: a diagram using NN fails to parse on stock and renders with the expected keys on every row with the mod; five existing erDiagrams (the docs example, every PK/FK/UK combination, comments, the `"NN"` comment workaround) render byte-identical SVG to stock. Mermaid's erDiagram parser and erDb tests pass (864, with 1 new). Limit: `NN` becomes a reserved word inside entity blocks, like PK. It answers [mermaid#4429](https://github.com/mermaid-js/mermaid/issues/4429).

**[What it changes, its checks and evidence →](er-not-null/README.md)** · **Did it work for you? [Tell us](https://github.com/modjolt/modjolt/issues/new?template=it-worked.yml&title=Worked%3A%20modjolt/mermaid-er-not-null%20on%20%3Csystem%3E)** (two minutes, optional) · Problems with this mod: open an issue here (no tokens, private URLs or credentials). ModJolt itself: [its repository](https://github.com/modjolt/modjolt).

Made with [ModJolt](https://github.com/modjolt/modjolt): *Don't rebuild it. Make it yours.* Independent mod, not endorsed by the Mermaid project; the code change follows Mermaid's MIT licence ([UPSTREAM-LICENSE](er-not-null/UPSTREAM-LICENSE)); this repository's own files (checks, docs) are MIT ([LICENSE](LICENSE)).

---

**This is a ModJolt mod:** one feature for your own copy of Mermaid, with the checks that show it works and the exact version it was built on. [ModJolt](https://github.com/modjolt/modjolt) brings game-style modding to the open-source apps you use every day, powered by AI: create features, install and combine other people's mods, share your own, and keep them working as the app evolves.

**[More mods in the catalog →](https://github.com/modjolt/modjolt#the-catalog)** · **[Make your own →](https://github.com/modjolt/modjolt#what-would-you-change)** · *Make the feature. Keep the change.*
