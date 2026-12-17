# Checks

Main is `000bd68` (the merge of #42, 2026-12-17; it is still the newest main). The branch is `architecture-page-improvements`, the first pull request (#40), at `54bd6d0`: its eight commits ending at `c6ea9ab`, a merge commit of main (`84056d1`), and four fixes (`79a99e5`, `819eaaf`, `22bd0c3`, `54bd6d0`). The Linux run below is of `54bd6d0`, the tip, and of main; an earlier Linux run of `819eaaf` (950 pass, 0 fail) was before the two WebKit fixes and is not repeated. The second pull request (#41, `architecture-concern-markers`) waits for an answer from the maintainer and was not touched, so its results are those of the earlier round, kept at the end of this file.

## Linux, with Graphviz

A disposable Docker container named `umf-visual-main42` with copies of the code and nothing mounted from the host, removed when the run ended. Ubuntu 24.04 (arm64), Node 26.12.1, Bun 1.4.3, Graphviz 2.43.0 from the Ubuntu package, Chromium from Playwright. These are the versions and the install commands of `.github/workflows/ci.yml`.

Every step of the `fast` and `nightly` jobs, then the install check from `release.yml`: 29 steps.

| Command | main `000bd68` | branch `54bd6d0` |
|---|---|---|
| `bun install --frozen-lockfile --ignore-scripts` | pass | pass |
| `bun run check:source` | pass | pass |
| `bun run typecheck` | pass | pass |
| `bun run fetch:lini` | pass | pass |
| `bunx playwright install --with-deps chromium` | pass | pass |
| `bun run test` | 930 pass, 0 fail | 952 pass, 0 fail |
| `bun run build` | pass | pass |
| `bun run test:package` | pass | pass |
| `bun run test:native` | pass | pass |
| `bun run test:browser` | pass | pass |
| `bun run test:excalidraw` | pass | pass |
| `TREE_BUDGET_MB=10 python3 .github/size_guard.py` | pass | pass |
| `bun run test:native:full` | pass | pass |
| `bun run test:native:wave2` | pass | pass |
| `bun run test:native:annotated` | pass | pass |
| `bun scripts/native-lini-entities-cohort.ts` | pass | pass |
| `bun scripts/native-lini-model-version-boundary.ts` | pass | pass |
| `bun scripts/native-mermaid-annotated.ts` | pass | pass |
| `bun scripts/native-mermaid-er-probe.ts` | pass | pass |
| `bun scripts/native-dot-cohort.ts` | pass | pass |
| `bun run test:native:layout` | pass | pass |
| `bun run build:showcase` | pass | pass |
| `bun run build:reviews` | pass | pass |
| `bun run build:catalog` | pass | pass |
| `bun run build:site` | pass | pass |
| `bun run test:site` | pass | pass |
| `bun run test:site:showcase` | pass | pass |
| `bun run test:site:profiles` | pass | pass |
| `npm pack, fresh install, README quickstart (release.yml)` | pass | pass |

- **Main has no failures of its own** on Linux, and neither has the branch, so there is nothing to compare by name. The branch has 22 more passing tests than main: 18 from the first round and 4 new ones for the four fixes. The branch run was a fresh container (`umf-visual-main42`, removed afterwards) with Node 26.12.1, Bun 1.4.3 and Graphviz 2.43.0; main was run in an earlier container with the same versions.
- **No step changed a committed file** on either commit (the per-step `git status` was empty).

Differences from CI: arm64 instead of x64, a plain Ubuntu image plus `libatomic1` (Node needs it, and GitHub's image has it) instead of GitHub's runner image, and `bun run test` (which fetches Lini first) where the job runs `bun test`. `actions/*` steps, uploads, and the release and publish jobs were not run.

## macOS, without Graphviz

| Command | main `000bd68` | branch `54bd6d0` |
|---|---|---|
| `bun run check:source` | pass | pass |
| `bun run typecheck` | pass | pass |
| `bun run test` | 819 pass, 100 fail | 841 pass, 100 fail |

The 100 failures are the same 100 tests by name on both commits (compared with `comm` on the sorted `(fail)` lines: no test fails on the branch that does not fail on main, and none fails on main only). All 100 come from the missing Graphviz and pass in the container. The Mac run of the merged tree before the two fixes showed 101 failures; the extra one, `boundary rejects private SDK and sibling source imports`, failed only because the clone sat in a folder named `umf`, which that test's `../../umf/src/index` path resolves into `src`. It passes in a folder with any other name, and that is how the numbers above were taken.

## Every new commit on its own

On macOS: `bun run check:source`, `bun run typecheck`, and `bun test` on the architecture SVG, evidence, package, visual vocabulary, node (source path) and catalogue data tests.

| Commit | Change | Related tests |
|---|---|---|
| `84056d1` | Merge main into architecture-page-improvements | 120 pass, 0 fail |
| `79a99e5` | Keep the maturity and evidence menu inside the window when the controls wrap | 121 pass, 0 fail |
| `819eaaf` | Do not read the details panel on the inline widget when checking what the panel covers | 122 pass, 0 fail |
| `22bd0c3` | Reserve the details panel's height before scrolling it, so a hover does not scroll the page in WebKit | not run on its own; the whole suite passes at `54bd6d0` |
| `54bd6d0` | Zoom the drawing on the gesture events of a desktop Safari pinch | not run on its own; the whole suite passes at `54bd6d0` |

The eight earlier commits are as in the first round and were not changed.

## Tests that fail without a fix

| Test (in `tests/presentation/architecture-svg.test.ts`) | Without the fix | With it |
|---|---|---|
| keeps the open maturity and evidence menu inside the window at every width | left edge of the menu at 720 px is off the page | menu inside the window at 390, 720, 800, 900, 1024, 1200 and 1440 px |
| opens and selects on the inline widget without a page error | `Cannot read properties of null (reading 'classList')` three times | no page error at 1440 and 390 px |
| does not shorten the page while the details change under a pointer | the page is 1253 px tall while the panel is scrolled, against 1413 before | not shorter |
| zooms the drawing on the gesture events of a desktop Safari pinch and does not let the page zoom | zoom stays 100% and the events are not cancelled | zoom above 200%, every event cancelled |

#42's own tests (`tests/presentation/architecture-evidence.test.ts` and the six other test files it touched) pass unchanged. None of those files differs from main.

## Drawings against main

The SVG of each architecture fixture (the five in `fixtures/visual/architecture`, #42's watershed fixture among them) and the web shop example, with three option sets each: 18 comparisons, 0 differences. The layout data differs in six of them only by the ordering warning this branch adds (web shop and `aiq-studio-internals.json`, three option sets each).

## Evidence states and the page features together

Chromium, at 1440, 1024 and 390 px (390 by 844 and, for the docked panel, also 390 by 568; 1024 by 768 and 1440 by 900). Two pages: #42's watershed fixture with a three-step walkthrough added, and the web shop with `umf.visual` 1.7.0, three evidence states on 15 of its 20 boxes and two maturity stages. Both were built from the code at `819eaaf`. Also a page with both documents as two views, and the inline widget.

| Check | Result |
|---|---|
| Evidence marks, at every zoom level from 100% to the largest | 801 mark checks on both pages (297 with the default options at 1440, 1024 and 390 px, 504 with details off, internals off and the dark theme at 1440 and 390 px): every mark inside its box and clear of the name, detail, maturity chip and parts |
| Mark height, whole drawing at 1440 / 390 px | 6 to 8 px / 2 px (like the box names there); 17 px at the largest zoom |
| Filter with a box, a line and a walkthrough step selected, then hide the state of the selection | box and line: selection cleared, details back to the overview, nothing dimmed. Step: stays open, with the boxes of its focus hidden and every other box dimmed (the maturity filter on main does the same) |
| Show the state again | box back, `hide-evidence` leaves the address |
| Maturity menu against the zoom buttons | menu above the buttons where they overlap (1440, 390), and inside the window at every width from 390 to 1440 after `79a99e5` |
| Share link with `flow`, `step`, `hide` and `hide-evidence` | all four in the address; the reopened page has the same checkboxes, the same hidden boxes and the same step |
| Link with an unknown evidence id next to a real one | unknown id ignored, real one applied |
| Two views: filter in each, switch back and forth | each view keeps its own filter; the address carries only the open view's |
| SVG download with a filter | hidden boxes absent, the marks of the other boxes present, `viewBox` and size of the whole drawing, no zoom |
| PNG download with a filter | valid PNG at twice the drawing's size (3660 by 3010), no zoom |
| PowerPoint download with a filter | hidden boxes absent, the notes say that evidence states and maturity stages are not drawn |
| Select every box and every line of both pages at 1024 and 390 px, then press Zoom in three times | 41 parts on the web shop and 8 on the watershed page, each in view and clear of the docked panel, before and after each zoom press; no page errors |
| Inline widget | marks drawn, menu opens inside the window, filter works, no page error after `819eaaf` |

## Playwright's WebKit

Playwright 1.63.0 with its WebKit build 2359 (WebKit 26.6, user agent `Version/26.6 Safari/605.1.15`), installed into this run's own folder, on the Mac (macOS 26.4, arm64), the same machine as the Chromium runs. It is the Safari engine, not the Safari app, and not a phone. Built from `819eaaf`, then `54bd6d0` for the last rows. Pages: the web shop, the watershed fixture with a walkthrough, the web shop with evidence states, an invented tall drawing of 72 boxes, and the inline widget (the web shop, with evidence states, and the watershed fixture). Sizes: 1440 by 900, 1024 by 768, 390 by 844 and 390 by 568, the last two with touch.

| Check | Result |
|---|---|
| Page errors, network requests | none, on every page and size |
| Layout (drawing, details column, docked panel, zoom buttons) against Chromium | same positions, except 15 px of scroll bar width at 1440 in Chromium and 4 to 6 px of text height on the tall drawing |
| Select every box (mouse click, or touch tap at 390) and every line (click event) of the three small pages at all four sizes, 45 parts of the tall one, then press Zoom in three times | after `22bd0c3`, every part selected and in view, clear of the docked panel, before and after each press |
| Same, before `22bd0c3` | 22 failures at 1024 by 768 only: moving the pointer over the drawing scrolled the page by 56 px, so the click landed on a line or on nothing; Chromium: 0 |
| Zoom by the button, Ctrl and wheel, Cmd and wheel (1440, 1024) | all zoom (149% for one notch); a plain wheel scrolls the page |
| Trackpad pinch as gesture events (sent from a script) | before `54bd6d0`: nothing happens; after: 220%, every event cancelled |
| Touch pinch | cannot be simulated: WebKit on the desktop throws on `new Touch`, so it was not tried here |
| Filter menu inside the window, first checkbox clickable | at 320, 360, 390, 600, 700, 701, 768, 900, 1024, 1200, 1440 and 1920 px |
| Filter with a box selected, with a line selected | selection cleared, details back to the overview, `hide-evidence` in the address, at 1440, 1024 and 390 px |
| Walkthrough steps 1 to 4, Previous, then a filter during a step | each step shows its own title; the address carries `flow`, `step` and `hide-evidence` |
| Share link reopened | same filters, same step |
| SVG download | 26,793 bytes, drawn boxes present, 10 evidence marks, the hidden state's marks absent |
| PNG download | 3660 by 3010, about 514 KB, opened and looked at: the drawing without the hidden boxes |
| PowerPoint download (1440) | 73,384 bytes, a valid zip with 20 files |
| Light and dark themes, three pages and sizes | background white and `rgb(15, 20, 25)`; screenshots looked right |

The same scripts run in Chromium on `54bd6d0` give no failures, and the gesture row also zooms there (Chromium needs the events to be sent as plain events).

Not tested: the Safari app, a real iPhone or iPad, and a real trackpad.

## Pictures

The pictures on the review page are of the web shop example, which declares no evidence states. The page it is built from changed only in the filter code and the menu's CSS, so the pictures were not retaken. A pixel comparison of the old and new pages in the same states was tried, but two runs of the same page already differ from each other, so it proved nothing in either direction. In 28 of 40 comparisons the screenshots were byte-identical anyway, and the others differed in the way two runs of the same page differ.

## Privacy

Searched the commit messages and added lines of the five new commits and of the merge, the patch files, the example pages, `review.html`, `pr-1.md` and this file for the client and company names the brief lists, for local paths (home folders, temporary folders, run folders) and for names of this machine, and checked the author and committer of every commit from main to the tip and of the commit on `review-assets`: no hit, and the only address is the noreply address.

## Patch files

`patches/1/` has the commits of the first pull request as `git format-patch` writes them (`0001` to `0008` are the eight commits as before and apply to the old main `11d8171`; `0009` to `0012` are the four fixes and apply on top of the branch), and `pr-40-on-main-000bd68.patch`, one diff from `000bd68` to `54bd6d0` that applies to the current main with `git apply`. Applied to `000bd68`, it gives a tree identical to the branch tip (checked by comparing tree hashes). The per-commit patches do not apply to the new main: the merge commit holds the conflict resolution, which a patch series cannot.

## Earlier round: main `11d8171`, before #42

Kept because the second pull request's description links to this file. These results are for main `11d8171`, branch 1 at `c6ea9ab` and branch 2 at its tip then, and were not rerun.

Main is `11d8171`. Branch 1 is `architecture-page-improvements` at `c6ea9ab` (the first pull request). Branch 2 is `architecture-concern-markers` at `95cf470` (the second, on top of the first). The branch name is the old one on purpose: renaming a branch closes its pull request. `95cf470` renames the field `concerns` to `feedback`; the checks below for branch 2 were run again on it. The columns for main and branch 1 are from the earlier run, whose commits have not changed.

### Linux, with Graphviz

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

### macOS, without Graphviz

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

### Every commit on its own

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

### Drawings against main

The SVG of each architecture fixture and the web shop example, with three option sets each: 15 comparisons, 0 differences, on both branches. Run again on `95cf470`: 15 comparisons, 0 differences.

### A tall drawing on a phone

An invented library with 72 boxes, a long heading, three tabs and three walkthroughs, at 390 by 844, 390 by 568 and 1024 by 768 px, with the details docked. The tests are in `c6ea9ab` and, for feedback, `5a8636f`.

| Check | Without the fix | With it |
|---|---|---|
| Select a box or a line, with or without a label | can stay behind the details | in view, clear of the details |
| Then press Zoom in three times | a line can leave the view | stays in view |
| Select something that is in view already | the page can move | the page does not move |
| Pick a feedback item, then press Zoom in three times | its box can stay behind the details | in view |

### Pages used at 1440, 1200, 1024 and 390 px wide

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

### The rename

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
