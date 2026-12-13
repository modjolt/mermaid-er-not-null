# mermaid-js/mermaid: Mark NOT NULL columns in Mermaid erDiagrams with an NN key, like PK, FK and UK

_In the author's words:_ Support a NOT NULL attribute key in erDiagram syntax (mermaid issue #4429 'Support NOT NULL attribute key for erDiagram syntax'): attribute keys accept NN alongside PK, FK and UK, also combined (e.g. 'PK, NN'), and NN is drawn in the key column the same way PK, FK and UK are; diagrams without NN render exactly as before.

## What it does

**Benefit:** in a Mermaid `erDiagram` you can mark a column as **NOT NULL** with the key `NN`, the same way you mark `PK`, `FK` and `UK` today, instead of the `PK "NN"` comment workaround. It shows in the key column exactly as the other keys do.

```text
erDiagram
    CUSTOMER {
        int id PK, NN
        string email UK, NN
        string display_name NN "shown on invoices"
        int referrer_id FK
    }
```

- `NN` alone (`string display_name NN`) or combined with the other keys in any order (`PK, NN`, `FK, NN`, `UK,NN`, `PK, FK, NN`), with or without a comment after it.
- Drawn in the existing key column, joined with commas like `PK,FK` today (`PK,NN`). No new styling, no new column.
- Like `PK`, `FK` and `UK`, the key is matched without regard to case (`nn` works too, and is shown as typed).
- Diagrams that do not use `NN` render byte-identically to stock.
- The syntax docs (`entityRelationshipDiagram.md`, both copies), the type of `Attribute.keys`, a parser unit test and a changeset are included, as an upstream PR would have them.

Answers [mermaid-js/mermaid#4429 "Support NOT NULL attribute key for erDiagram syntax"](https://github.com/mermaid-js/mermaid/issues/4429).

![After: NN shown in the key column, alone and with PK, FK and UK (Mermaid Local Editor, dark theme; the blue box is the editor's keyboard selection)](images/nn-keys.png)

![The source and the drawing in the repository's Mermaid Local Editor](images/editor.png)

- **Verified on:** Mermaid **mermaid@12.4.1** (commit `9667c1be1b07`, released 2026-12-01, the latest release), macOS (darwin-arm64), **Node 22.22.1**. This changes your own build of Mermaid (the `mermaid.min.js` and packages you build from this repository, and the repository's Mermaid Local Editor), not mermaid.live, the Mermaid rendering on GitHub or GitLab, or the `mermaid` package from npm.

**Checks** (headless Chrome loading the built `mermaid.min.js` on a test page and calling `mermaid.render`, with deterministic ids and a fixed `handDrawnSeed`):

- `nn-key-rendered` (proof, fails without the mod: stock stops with `Parse error ... Expecting 'ATTRIBUTE_KEY', got 'ATTRIBUTE_WORD'`): a made-up shop schema (3 entities, 11 attributes) using `NN` alone and as `UK, NN`, `PK, NN`, `FK, NN`, `PK,NN` and `PK, FK, NN`, two of them with comments, renders; in every entity each row's key column shows exactly the expected text (`UK,NN`, `PK,FK,NN`, `NN`, or nothing); all keys of an entity sit in one column, to the right of the names, inside the entity box and visible; the comments are still shown.
- `stock-unchanged` (guard): 5 erDiagrams that stock already renders (the docs example with keys and comments; every `PK`/`FK`/`UK` combination and spacing, including `PK , UK "comment"` and an attribute named `nn_flag`; the `PK "NN"` comment workaround; relationships only; `direction LR` without keys) give SVG byte-identical to stock mermaid@12.4.1 (`checks/stock-svg.json`, recorded from stock with `er.mjs record`, recorded twice and identical; numbers rounded to 3 decimals).
- The app's own tests (`modjolt test`): `vitest` on `packages/mermaid/src/diagrams/er/` (the erDiagram parser, subgraph and erDb specs), the diagram detection spec and `mermaidAPI.spec.ts`: untouched mermaid@12.4.1 passes (6 files, 863 tests, 1 skipped) and so does the mod (6 files, 864 tests: the mod adds one parser test for `NN` alone, combined, with comments, and an attribute named `nn_note`). `eslint` and `prettier` are clean on the touched files.

**Limits**

- `NN` becomes a reserved word inside an entity block, as `PK`, `FK` and `UK` already are: an attribute whose name or type is exactly `nn` (any case) no longer parses. Names that only contain it (`nn_flag`, `nnz`) are fine, and a backtick-escaped name (`` `nn` ``) works.
- Only `NN` is added; other markers raised in the thread (`AI` for auto-increment, a separate nullability column) are not.
- Like the other keys, `NN` is shown as text in the key column; no icon, no colour.
- The run command builds the Mermaid Local Editor with the repository's own build script, which rewrites `packages/tiny/package.json` with the same version (no change in content).

## Get this feature

_No link to this mod has been added yet, so there is no request to paste. Its author adds one when they publish it (`modjolt export er-not-null --url <its GitHub address, pinned to a commit>`)._

## What changes

- `.changeset/er-not-null-key.md`
- `docs/syntax/entityRelationshipDiagram.md`
- `packages/mermaid/src/diagrams/er/erTypes.ts`
- `packages/mermaid/src/diagrams/er/parser/erDiagram.jison`
- `packages/mermaid/src/diagrams/er/parser/erDiagram.spec.js`
- `packages/mermaid/src/docs/syntax/entityRelationshipDiagram.md`

## Compatibility and verification

| Field | Value |
|---|---|
| Upstream source | https://github.com/mermaid-js/mermaid.git |
| Base / mod version | mermaid@12.4.1 (`9667c1be1b07`) / mod `4efd4fd53fea` |
| Last tested | VERIFIED on mermaid@12.4.1 · darwin-arm64 · Node 22.22.1 (the repository asks for Node >= 22.12) · 2026-12-13 |
| Behavioral checks | `nn-key-rendered` (fail without the mod, pass with it); guards: `stock-unchanged` (must not change) |
| Application regression coverage | `modjolt test` run by the author on 2026-12-13: `vitest` on the erDiagram parser and erDb specs, diagram detection and `mermaidAPI` passes on untouched mermaid@12.4.1 (6 files, 863 tests) and with the mod (6 files, 864 tests), no failures added |
| Runtime | `modjolt use --link` gives you a command that builds the last verified copy and serves the repository's Mermaid Local Editor on http://127.0.0.1:8093/ (the built `mermaid.min.js` is in `packages/mermaid/dist/` of that copy) |
| Permissions and trust | Someone else's code. Nothing of it runs before your own approval. Its checks, dependency install and build then run in the macOS sandbox: your home folder, other projects and drives closed, writes only inside the app copy, no network (the dependency download alone reaches package registries, with no install scripts). The app then runs with your own rights |
| Dependencies | none |

Author-reported evidence; your agent runs every check again on your copy before the mod is used. A passing check proves the behaviour it tests, not that the code is safe or bug-free. This is not a security certification.

## Make it yours

```text
Extend this mod with my idea: <your idea>. Keep er-not-null as a pinned parent, verify my new behavior independently and prepare my extension for sharing without publishing it yet.
```

## Update or remove

Ask your agent to update mermaid-js/mermaid or remove this mod. An update carries the mod to the new release and checks it again; if it cannot be made green, your copy stays as it was. `modjolt undo` goes back one step. This covers the app's code only; data the app stored while the mod ran stays.

## Credits and license

- Mermaid is made by Knut Sveidqvist and the Mermaid contributors (MIT). The request is #4429 by gvenzl (2023), with 51 thumbs-up; it proposed `NN` next to `PK`, `FK` and `UK` and pointed at the attribute-key rule in the grammar, which is the change made here.
- tomperr called it a simple grammar change that needs tests and docs (both included here); Haratsu and pZacca discussed `NN` and a nullability field in the thread. No upstream pull request for it was found (2026-12-13).
- Upstream: [mermaid-js/mermaid](https://github.com/mermaid-js/mermaid.git), MIT; its notice: [UPSTREAM-LICENSE](UPSTREAM-LICENSE). The code change is a modification of mermaid-js/mermaid and is shared under its licence.
- This mod: ModJolt
- Independent mod, not endorsed by the mermaid-js/mermaid project. Made with ModJolt (this line may be removed; licence notices stay).
