# Checks

Main is `11d8171`. Branch 1 is `architecture-page-improvements` at `c6ea9ab` (the first pull request). Branch 2 is `architecture-concern-markers` at `95cf470` (the second, on top of the first). The branch name is the old one on purpose: renaming a branch closes its pull request. `95cf470` renames the field `concerns` to `feedback`; the checks below for branch 2 were run again on it. The columns for main and branch 1 are from the earlier run, whose commits have not changed.

## Linux, with Graphviz

A disposable Docker container with copies of the code and nothing mounted from the host. Ubuntu 24.04, Node 26.12.1, Bun 1.4.3, Graphviz from the Ubuntu package (2.42.2-9ubuntu0.1), Chromium from Playwright. These are the versions and the install commands of `.github/workflows/ci.yml`.

Every step of the `fast` and `nightly` jobs, then the install check from `release.yml`:

| Command | main | branch 1 | branch 2 |
|---|---|---|---|
| `bun install --frozen-lockfile --ignore-scripts` | pass | pass | pass |
| `bun run check:source` | pass | pass | pass |
| `bun run typecheck` | pass | pass | pass |
| `bun run fetch:lini` | pass | pass | pass |
| `bunx playwright install --with-deps chromium` | pass | pass | pass |
| `bun run test` | 927 pass, 0 fail | 945 pass, 0 fail | 954 pass, 0 fail |
| `bun run build` | pass | pass | pass |
| `bun run test:package` | pass | pass | pass |
| `bun run test:native` | pass | pass | pass |
| `bun run test:browser` | pass | pass | pass |
| `bun run test:excalidraw` | pass | pass | pass |
| `TREE_BUDGET_MB=10 python3 .github/size_guard.py` | pass | pass | pass |
| `bun run test:native:full` | pass | pass | pass |
| `bun run test:native:wave2` | pass | pass | pass |
| `bun run test:native:annotated` | pass | pass | pass |
| `bun scripts/native-lini-entities-cohort.ts` | pass | pass | pass |
| `bun scripts/native-lini-model-version-boundary.ts` | pass | pass | pass |
| `bun scripts/native-mermaid-annotated.ts` | pass | pass | pass |
| `bun scripts/native-mermaid-er-probe.ts` | pass | pass | pass |
| `bun scripts/native-dot-cohort.ts` | pass | pass | pass |
| `bun run test:native:layout` | pass | pass | pass |
| `bun run build:showcase` | pass | pass | pass |
| `bun run build:reviews` | pass | pass | pass |
| `bun run build:catalog` | pass | pass | pass |
| `bun run build:site` | pass | pass | pass |
| `bun run test:site` | pass | pass | pass |
| `bun run test:site:showcase` | pass | pass | pass |
| `bun run test:site:profiles` | pass | pass | pass |
| `npm pack, fresh install, README quickstart (release.yml)` | pass | pass | pass |

- **No failures on main or on either branch**, so there is nothing to compare by name. Branch 2 ran in a new container (`umf-visual-feedback`, a fresh clone of `95cf470`), removed afterwards: 29 steps, 29 passes.
- **No step changed a committed file** on any of the three commits: `git status` was empty after each one, and again on `95cf470`.

Differences from CI: arm64 instead of x64, a plain Ubuntu image plus `libatomic1` (Node needs it, and GitHub's image has it) instead of GitHub's runner image, and `bun run test` (which fetches Lini first) where the job runs `bun test`. `actions/*` steps, uploads, and the release and publish jobs were not run.

## macOS, without Graphviz

| Command | main | branch 1 | branch 2 |
|---|---|---|---|
| `bun run check:source` | pass | pass | pass |
| `bun run typecheck` | pass | pass | pass |
| `bun run test` | 816 pass, 100 fail | 834 pass, 100 fail | 843 pass, 100 fail |
| `bun run build` | pass | pass | pass |
| `bun run test:package` | pass | pass | pass |
| `bun run test:browser` | pass | pass | pass |
| `bun run test:excalidraw` | pass | pass | pass |
| `bun run test:native` | stops: no `dot` | stops: no `dot` | stops: no `dot` |
| `bun run build:showcase` | stops: no `dot` | stops: no `dot` | stops: no `dot` |
| `bun run build:reviews` | stops: no `dot` | stops: no `dot` | stops: no `dot` |
| `bun run build:catalog` | stops: no `dot` | stops: no `dot` | stops: no `dot` |
| `bun run build:site` | stops: no `dot` | stops: no `dot` | stops: no `dot` |
| `bun run test:site` | stops: no `dot` | stops: no `dot` | stops: no `dot` |

The 100 failures are the same 100 tests by name on all three commits, all from the missing Graphviz. On `95cf470` the failures were compared with main by name: no new failure, none gone. The same tests pass in the container. `build:site` and `test:site` stop because the steps before them made no output.

## Every commit on its own

On macOS: `bun run check:source`, `bun run typecheck`, and `bun test` on the architecture, vocabulary, package, catalogue data, and source path tests.

| Commit | Change | Related tests |
|---|---|---|
| `92817aa` | Wrap long source paths in the architecture inspector | 100 pass, 0 fail |
| `f72e316` | Give the architecture drawing the window width with the inspector beside or docked below it | 101 pass, 0 fail |
| `cba7aff` | Open the architecture page on the whole drawing and let the reader zoom it | 102 pass, 0 fail |
| `20acec2` | Select lines on the architecture page and show their authored details | 108 pass, 0 fail |
| `b14a924` | Show the active walkthrough step beside the architecture drawing | 109 pass, 0 fail |
| `ca0fae4` | Warn when a zone does not follow its layout.order | 110 pass, 0 fail |
| `029d1b3` | Add an opt-in check that cited source paths exist at a git revision | 115 pass, 0 fail |
| `ac041d2` | Freeze umf.visual 1.6.0 and start 1.7.0 | 117 pass, 0 fail |
| `66f4170` | Add concerns to umf.visual 1.7.0 | 120 pass, 0 fail |
| `d3e4fb3` | Draw concerns on the architecture page, its SVG, and its PowerPoint | 123 pass, 0 fail |
| `c6ea9ab` | Keep the selected part clear of the docked panel on a tall drawing (branch 1) | 117 pass, 0 fail |
| `0b6c4dc` | Merge branch 1 into branch 2 | 125 pass, 0 fail |
| `5a8636f` | Test that a picked concern stays clear of the docked panel | 126 pass, 0 fail |
| `95cf470` | Rename concerns to feedback in umf.visual 1.7.0 | 126 pass, 0 fail |

The subjects of the earlier commits are as they were committed, before the rename.

## Drawings against main

The SVG of each architecture fixture and the web shop example, with three option sets each: 15 comparisons, 0 differences, on both branches. Run again on `95cf470`: 15 comparisons, 0 differences.

## A tall drawing on a phone

An invented library with 72 boxes, a long heading, three tabs and three walkthroughs, at 390 by 844, 390 by 568 and 1024 by 768 px, with the details docked. The tests are in `c6ea9ab` and, for feedback, `5a8636f`.

| Check | Without the fix | With it |
|---|---|---|
| Select a box or a line, with or without a label | can stay behind the details | in view, clear of the details |
| Then press Zoom in three times | a line can leave the view | stays in view |
| Select something that is in view already | the page can move | the page does not move |
| Pick a feedback item, then press Zoom in three times | its box can stay behind the details | in view |

## Pages used at 1440, 1200, 1024 and 390 px wide

Chromium, with the three example pages (the one with feedback is `example-feedback.html`; `example-concerns.html` has the same content, because the posted description links to that name). No page errors and no network requests. The two new pages were also driven in WebKit in the container at 1440, 1024 and 390 px (select a line, zoom by button with the line staying in view, zoom by a simulated Ctrl and wheel event, walkthrough): same behaviour, no errors. Pinch was not tried in WebKit, and no real phone was used.

| Action | Before | After and with feedback |
|---|---|---|
| Box name size with the whole drawing, at 1440 / 1200 / 1024 / 390 | 9.3 / 8.1 / 6.8 / 3.6 px | 11 / 8.8 / 10.5 / 3.6 px |
| Page opens with no sideways scrolling | yes | yes |
| Details panel | beside from 960 px | beside at 1440 and 1200, below and docked at 1024 and 390 |
| Click or tap a line | nothing happens | details open; the drawing keeps its place and size |
| Tap every box and line at 390 px, whole drawing | not tried | all 20 boxes and 21 lines selected |
| Zoom in three times at 390 px | no zoom | 338%, 12.1 px names, page does not scroll sideways |
| Pinch at 390 px, Ctrl and wheel at 1024 and 1440 | no zoom | the point under the fingers or pointer stays within about 2 px |
| Select Checkout while zoomed | no zoom | comes into view, same zoom |
| Third walkthrough step while zoomed | no zoom | comes into view, same zoom |
| Select one of 10 boxes or 3 lines, press Zoom in three times, at 1440 and 390 | no zoom | stays in view, clear of the panel; the button does not move |
| Each of the 4 walkthrough steps, press Zoom in three times, at 1440 and 390 | no zoom | at least one whole box of the step stays in view; the button does not move |
| A feedback item, press Zoom in three times, at 1440 and 390 | n/a | its box stays in view; the button does not move (feedback page only) |
| Turn the phone | n/a | back to the whole drawing |
| Arrow key then Enter from Checkout | selects Checkout itself | opens the line "pays" |
| Select Checkout (long path) | page scrolls sideways | path wraps |
| Step through the walkthrough | panel keeps the overview | panel shows all 4 steps |
| Old share link | opens the step, no caption in the panel | same step, with caption, same query |
| Pick a feedback item | n/a | its box and line light up, with the line's other end |

## The rename

Checked on `95cf470` against the code before it (`5a8636f`) and against main.

| Check | Result |
|---|---|
| `git diff main` adds a line with "concern" | 0 lines. The lines that keep the word on main (for example "Concern Alignment" and the HELIX fixtures) are not touched |
| The frozen 1.6.0 files (`spec/extensions/visual/1.6.0/*`, `legacy-1-6.ts`) | unchanged; the hashes in `tests/visual/model-1-7.test.ts` still match |
| `bun run generate --check` | the manifest and `generated.ts` match the schema |
| A 1.7.0 document that still has `concerns[]` | `inspectVisual`: valid, not complete, one `VISUAL_UNKNOWN` warning at `/extensions/umf.visual/concerns`; `compilePresentation` refuses it with the same code. A 1.6.0 document that has the field was already unknown content |
| SVG of documents without feedback | byte-identical to main (the 15 comparisons above) |
| Web shop example with feedback, before and after the rename | 3 marks, same position and radius for each; the SVG is identical apart from the name in the `data-feedback` and `uxb-feedback` attributes and the words in the tooltips |
| Example page at 1440 and 390 px (touch at 390) | a risk picked, then an open question picked, each zoomed in three times (255% and 338%): the right boxes stay lit, no page error, no network request, no sideways scrolling |
| Pictures retaken | `5-risk-picked-desktop.jpg` and `5-risk-picked-phone.jpg`, where the list heading and panel text changed. The two mark pictures are byte-identical to the earlier ones, so they stay |
| Privacy search of the commits, pages and texts | no client or company names and no local paths; the only address is the GitHub noreply one |
