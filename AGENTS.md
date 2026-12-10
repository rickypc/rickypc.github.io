# Project Instructions

This project extends the shared parent policy at `~/.agents/AGENTS.md`.

Because this repository is public, project-specific rules and conventions live in the **private
knowledge base** (not committed to the repo) to avoid exposing local machine paths and other private
context. The full project instructions are retrieved on demand.

The owner committed this repository's wrap deliberately narrower than the band, so do not reflow it
into the band: run the reflow transform in its default over-limit mode only and never point `--band`
at it.

## How to load project conventions

Run the knowledge-base skill to retrieve the canonical project conventions:

```text
/knowledge-base search <private-kb-root> <repo-search-index> "rickypc.github.io project conventions"
```

The `<private-kb-root>` is the configured KB root resolved at runtime (platform-specific
`agent-knowledge-base` location); the `<repo-search-index>` is this project's indexed name. The
canonical concept is `preferences/project-conventions.md` under this project's index, with the
sort/length extraction lesson at `preferences/sort-and-function-length-extraction.md`.

Reflow work has two canonical concepts under this index. Retrieve them before any reflow task that
could widen below-band prose:

| Topic           | Concept path under this index                      |
| --------------- | -------------------------------------------------- |
| Reflow proof    | `lessons/mdx-reflow-invariant-rendered-content.md` |
| Rewrap contract | `lessons/mdx-summary-rewrap-contract.md`           |

When the runtime cannot resolve the KB root or index automatically, ask the user to confirm them; do
not hardcode or guess absolute paths.

## Editor-only type diagnostics are a gate

`tests/unit/**` uses bun:test and `tests/e2e/**` uses Playwright, and their `expect` implementations
differ: `await expect(p).rejects.toThrow(...)` is correct in e2e and silently broken in unit tests,
because bun-types types every matcher as returning `void` (for example
`toThrow(expected?: unknown): void`), so awaiting the chain awaits a void and the assertion never
reaches the test. `bun check` cannot see this: the compiler never prints the 80000-series suggestion
diagnostics that editors run through the language service.

So `test:type` runs a second check, `bun run test:type:hints`, which drives the same TypeScript
language service over the same program and fails on any 80000-series diagnostic. A rejection
assertion in a unit test uses the shared `tests/unit/helper/Rejection.ts` helper: capture the
reason, then assert on the value. A top-level `require` of the SUT (used to defer the import until
after `mock.module` registration) becomes `await import(...)`, which is not hoisted; requires inside
`mock.module` factories stay as they are.

---

All code © Richard Huang.
