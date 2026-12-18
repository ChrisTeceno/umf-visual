# Checks

Round 2 (2026-12-18): the fixes for the owner reviews of #40 and #41. The earlier rounds are kept below under "Earlier rounds".

## What was tested

| Name | Commit | What it is |
|---|---|---|
| main | `ed8d9fe` | main after #40 (the base of the follow-up) |
| follow-up to #40 | `e29c63a` | `architecture-page-fixes`, seven commits on `ed8d9fe` |
| #41 | `72aa003` | `architecture-concern-markers`, with the follow-up merged in and the four review fixes |
| before | `b80f9c9` | #41 as the owner reviewed it |

None of the branches was pushed. CI has not run on either head, because the clone has no push access.

## Linux, with Graphviz

Ubuntu 24.04.5 on arm64 in a container from `umf-visual-ci:bun1.4.3-pw1.63` (Node 26.12.1, Bun 1.4.3, Graphviz 2.43.0 from the Ubuntu package, Playwright 1.63 with Chromium and WebKit). Each run is a fresh clone of the commit and runs the 29 steps of the CI `fast` and `nightly` jobs and the install check of `release.yml`, in order (`run.sh`).

| Commit | Steps with exit 0 | `bun run test` |
|---|---|---|
| main `ed8d9fe` | 29 of 29 | 952 pass, 0 fail, 149 files |
| follow-up to #40 `e29c63a` | 29 of 29 | 958 pass, 0 fail, 150 files |
| #41 `72aa003` | 29 of 29 | 974 pass, 0 fail, 152 files |

Main has no failures of its own here. The four DOT sequence geometry failures that the owner saw (Graphviz 16.1.2) do not occur with Graphviz 2.43.0, and no commit here touches DOT. No step changed a tracked file in any run (`git status` was empty after each).

Per step, for #41 (`72aa003`):

```
install exit=0 0s
check-source exit=0 1s
typecheck exit=0 0s
fetch-lini exit=0 26s
playwright exit=0 43s
test exit=0 298s
build exit=0 1s
test-package exit=0 9s
test-native exit=0 1s
test-browser exit=0 33s
test-excalidraw exit=0 2s
size-guard exit=0 0s
test-native-full exit=0 45s
test-native-wave2 exit=0 19s
test-native-annotated exit=0 12s
lini-entities-cohort exit=0 0s
lini-version-boundary exit=0 1s
mermaid-annotated exit=0 1s
mermaid-er-probe exit=0 1s
dot-cohort exit=0 1s
test-native-layout exit=0 1s
build-showcase exit=0 11s
build-reviews exit=0 60s
build-catalog exit=0 103s
build-site exit=0 0s
test-site exit=0 56s
test-site-showcase exit=0 47s
test-site-profiles exit=0 6s
release-quickstart exit=0 54s
 974 pass
 0 fail
```

Per step, for the follow-up (`e29c63a`):

```
install exit=0 0s
check-source exit=0 0s
typecheck exit=0 1s
fetch-lini exit=0 21s
playwright exit=0 26s
test exit=0 319s
build exit=0 0s
test-package exit=0 11s
test-native exit=0 0s
test-browser exit=0 30s
test-excalidraw exit=0 2s
size-guard exit=0 0s
test-native-full exit=0 45s
test-native-wave2 exit=0 20s
test-native-annotated exit=0 12s
lini-entities-cohort exit=0 0s
lini-version-boundary exit=0 1s
mermaid-annotated exit=0 2s
mermaid-er-probe exit=0 1s
dot-cohort exit=0 1s
test-native-layout exit=0 2s
build-showcase exit=0 10s
build-reviews exit=0 58s
build-catalog exit=0 99s
build-site exit=0 0s
test-site exit=0 56s
test-site-showcase exit=0 46s
test-site-profiles exit=0 8s
release-quickstart exit=0 52s
 958 pass
 0 fail
```

Per step, for main (`ed8d9fe`):

```
install exit=0 623s
check-source exit=0 0s
typecheck exit=0 1s
fetch-lini exit=0 27s
playwright exit=0 24s
test exit=0 382s
build exit=0 0s
test-package exit=0 13s
test-native exit=0 1s
test-browser exit=0 32s
test-excalidraw exit=0 2s
size-guard exit=0 0s
test-native-full exit=0 51s
test-native-wave2 exit=0 22s
test-native-annotated exit=0 14s
lini-entities-cohort exit=0 0s
lini-version-boundary exit=0 1s
mermaid-annotated exit=0 2s
mermaid-er-probe exit=0 2s
dot-cohort exit=0 1s
test-native-layout exit=0 2s
build-showcase exit=0 12s
build-reviews exit=0 67s
build-catalog exit=0 129s
build-site exit=0 0s
test-site exit=0 57s
test-site-showcase exit=0 40s
test-site-profiles exit=0 7s
release-quickstart exit=0 73s
 952 pass
 0 fail
```

## macOS, without Graphviz

`bun run test`, on the same three commits (Graphviz is missing, so the DOT tests fail):

| Commit | Pass | Fail |
|---|---|---|
| main `ed8d9fe` | 841 | 100 |
| follow-up to #40 `e29c63a` | 847 | 100 |
| #41 `72aa003` | 863 | 100 |

The failing tests were listed by name for each run and compared: the same 100 fail on all three, none more and none fewer. They are the DOT profiles and the native verifiers that need Graphviz (27 flow profile, 14 native quality verifier, 6 sequence profile, 5 entities profile, 4 structure helpers, 4 entity field badge ownership, 3 circular profile, 3 DOT scene adapter, and 34 single tests). All 100 pass on Linux.

`bun run typecheck` and `bun run check:source` pass on every commit of both branches (run commit by commit, see below). `bun run test:package` needs `dist`, which only the Linux run builds, so it is not counted on macOS.

## Every new commit on its own

The tests a commit adds, run at that commit (`CI=true bun test <files>` on macOS), and `typecheck` and `check:source` at each of the 12 commits, all passing:

| Commit | Test files | Result |
|---|---|---|
| `f89b67f` | architecture-page-fixes.test.ts | 1 pass 0 fail |
| `055ff1f` | architecture-page-fixes.test.ts | 2 pass 0 fail |
| `7b9f81d` | architecture-page-fixes.test.ts | 3 pass 0 fail |
| `014a471` | architecture-page-fixes.test.ts | 4 pass 0 fail |
| `14385ba` | source-paths.test.ts | 5 pass 0 fail |
| `ae724fa` | architecture-page-fixes.test.ts | 5 pass 0 fail |
| `28731b1` | architecture-feedback-fixes.test.ts | 2 pass 0 fail |
| `533df42` | architecture-feedback-fixes.test.ts architecture-svg.test.ts | 63 pass 0 fail |
| `1be366d` | architecture-feedback-fixes.test.ts | 4 pass 0 fail |
| `8e3cc41` | architecture-feedback-fixes.test.ts architecture-svg.test.ts | 65 pass 0 fail |

`e29c63a` and `72aa003` are changelog lines and have no test. The two merges (`a2a56f5`, `93ce57f`) are covered by the Linux runs of the tip.

## Tests that fail without a fix

Each fix was checked by running its test against the code before it. In the table of the page `review.html` each case is run in Chromium and Playwright WebKit, before (`b80f9c9`) and after (`72aa003`):

| Case | Where | Chromium before | Chromium after | WebKit before | WebKit after |
|---|---|---|---|---|---|
| A1 a rule stays in view on a phone | 4 rules, 2 orders, 3 sizes | 10 of 24 | 24 of 24 | 10 of 24 | 24 of 24 |
| A2 address after a rule | 3 sizes | 0 of 3 | 3 of 3 | 0 of 3 | 3 of 3 |
| A3 focus on walkthrough buttons | 3 sizes | 0 of 3 | 3 of 3 | 0 of 3 | 3 of 3 |
| A4 no empty walkthrough box | 3 sizes | 0 of 3 | 3 of 3 | 0 of 3 | 3 of 3 |
| A6 wording of a line with no direction | standalone and inline, 3 sizes | 0 of 6 | 6 of 6 | 0 of 6 | 6 of 6 |
| B1 risk and question on one short line | 3 sizes | 0 of 3 | 3 of 3 | 0 of 3 | 3 of 3 |
| B4 focus after picking a feedback item | 1 and 30 items, standalone and inline, 3 sizes | 0 of 12 | 12 of 12 | 0 of 12 | 12 of 12 |

At 1440 wide the panel is a column beside the drawing, so some A1 runs pass before. No page error was raised in any run. The screenshots of every run, 117 files with `results.json`, are in `images/recheck/`. A5 (source paths), B2 (the omissions) and B3 (the notes) are not pictures; their before and after text is in `review.html`.

A5, the status of each cited path before and after, from `checkSourcePaths` on a repository with `src/index.ts`:

| Cited | Before | After |
|---|---|---|
| `src/index.ts` | found | found |
| `src/./index.ts` | missing | found |
| `src//index.ts` | missing | found |
| `./src/./` | missing | found |
| `src/index.ts/` | found | not checked |
| `src/[ab].ts` | missing | not checked |
| `src/*.ts` | not checked | not checked |
| `src/gone.ts` | missing | missing |
| `src/gone/` | missing | missing |

## SVG output is unchanged

The five architecture fixtures in `fixtures/visual/architecture/`, drawn at the automatic width, at 640 and at 1500, are byte-identical on main, on the follow-up and on #41. No exception. None of the fixtures has feedback, and nothing in the SVG path changed for documents without feedback. A document with feedback changes only where two marks used to be drawn on each other.

## Marks that cannot overlap

300 random documents (one to three zones, up to 15 boxes, random lines, both a risk and a question about every line): marks overlapped in 290 of them with the old placement and in none with the new one, and no layout warning was needed. The warning path (`Feedback mark on "..." could not clear every box and line`) was not reached by any document I could build, so no test covers it.

## Privacy

Searched the author, committer and message of every commit of both branches since `ed8d9fe` and `b80f9c9`, the diff of each commit, the 12 patch files, both PR descriptions, `checks.md`, `review.html`, the earlier-round page and the example pages, for the names of the client work, the company, local paths, home folders and AI attribution trailers. Nothing found. The only address is `96085297+ChrisTeceno@users.noreply.github.com` (the commits' author and committer; one merge commit of GitHub's own has `noreply@github.com` as committer, and it is not ours). `shop@example.com` appears in a fixture.

## Patches

`patches/3/` has the follow-up (`git am` in order on `ed8d9fe`, 0001 to 0007; the tip tree is `d638582`). `patches/2/` has the changes to #41: `0000` is the diff of the first merge (`b80f9c9` to `a2a56f5`), `0001` to `0004` are the four fixes (`git am`), `0005` is the diff of the second merge and `0006` is the changelog line. The merges are diffs, because `git format-patch` does not write merge commits; apply `0000` and `0005` with `git apply` and commit them as merges of `architecture-page-fixes`. Each series was applied to a clean clone and the result has the same tree as the branch tip (`d638582` and `b6a45ad`).

## What the owner suggested that was not done as written

- **A1.** Calling `reveal(...)` in the rule handler was not enough. With the drawing zoomed first, the card was low in the window and only a sliver of it lay above the docked panel, so the part stayed clipped. A zoomed card is now brought up when no part is visible in the sliver; at 100% zoom, and when a part is visible, nothing moves, so the existing test "leaves the page where it is when the selected part can be seen already" passes unchanged.
- **B4.** The review asks for focus on the Close button of the details or the visible selected detail. That contradicts an assertion in #41's own test (`architecture-svg.test.ts`, about line 1510, "activeElement is data-feedback-pick one-store"), which I changed to say focus is inside the details and not on a list button. The omission expectation at about line 1489 changed for B2. No test of #42 changed. The empty focus with a single item reproduces in the standalone page only, not in the inline one.
- **A5.** `src/index.ts/` is reported as not checked and not as missing, because it names a file with a folder's slash and neither answer is right about the file.
- **CI on the head** cannot be started from here (no push access), so it is untested on x64 GitHub runners.
- **Not done on purpose.** Dimming of a hidden scope (follow-up in the description of #41); the rule button also loses focus after being pressed (`renderInvariants()` rebuilds it), which the review does not name.
- WebKit ran on Linux only, not on macOS in this setup.

# Earlier rounds

Main is `000bd68` (the merge of #42, 2026-12-17; fetched again from GitHub on 2026-12-18, read only, and it has not moved). The first pull request (#40) is `architecture-page-improvements` at `54bd6d0`. The second (#41) is `architecture-concern-markers`; it was at `95cf470`, and its new tip is `b80f9c9`: the merge of `54bd6d0` (`65f56e2`, no rebase, nothing rewritten) and three commits after it, `700dcd6` (feedback moves from 1.7.0 to the new 1.8.0), `9d55646` (the version pins) and `b80f9c9` (a fix, with a test that fails without it). Everything below is about #41 and its tip, except the last section, "Earlier rounds", which is what this file held before and which the description of #40 still links to.

## Linux, with Graphviz

A disposable Docker container named `umf-visual-pr41` with copies of the code and nothing mounted from the host, removed when the run ended. Ubuntu 24.04 (arm64), Node 26.12.1, Bun 1.4.3, Graphviz 2.42.2-9ubuntu0.1 (`neato -V` prints 2.43.0) from the Ubuntu package, Chromium from Playwright. These are the versions and the install commands of `.github/workflows/ci.yml`.

Every step of the `fast` and `nightly` jobs, then the install check from `release.yml`: 29 steps.

| Command | main `000bd68` | tip `b80f9c9` |
|---|---|---|
| `bun install --frozen-lockfile --ignore-scripts` | pass | pass |
| `bun run check:source` | pass | pass |
| `bun run typecheck` | pass | pass |
| `bun run fetch:lini` | pass | pass |
| `bunx playwright install --with-deps chromium` | pass | pass |
| `bun run test` | 930 pass, 0 fail | 963 pass, 0 fail |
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

- **Main has no failures of its own** on Linux, and neither has the tip, so there is nothing to compare by name. The tip has 33 more passing tests than main (963 against 930), from #40, #41 and this round together. Since `54bd6d0` this round adds 1 test in `tests/presentation/architecture-svg.test.ts` and 1 net in `tests/visual/model-1-8.test.ts` (6 tests; the 1.7.0 file had 5), and changes the number of tests in no #42 file.
- **No step changed a committed file** on either commit (the per-step `git status` was empty).
- Both commits ran one after the other in this one container, from a git bundle of the local branches (main first, then `b80f9c9`). The first Playwright download took an hour on a slow link; the second run used the cached browser.

Differences from CI: arm64 instead of x64, a plain Ubuntu image plus `libatomic1` (Node needs it, and GitHub's image has it) instead of GitHub's runner image, and `bun run test` (which fetches Lini first) where the job runs `bun test`. `actions/*` steps, uploads, and the release and publish jobs were not run.

## macOS, without Graphviz

| Command | main `000bd68` | tip `b80f9c9` |
|---|---|---|
| `bun run check:source` | pass | pass |
| `bun run typecheck` | pass | pass |
| `bun run test` | 819 pass, 100 fail | 852 pass, 100 fail |

The 100 failures are the same 100 tests by name on main and on the tip (compared with `comm` on the sorted `(fail)` lines: none fails on the tip that does not fail on main, and none fails on main only). All 100 come from the missing Graphviz and pass in the container. Two earlier whole-suite runs on the Mac, made while another job was using the machine, showed one to three more failures; every one was a test with the default 5 second limit that passed when run alone (among them `a presentation that does not draw feedback says so, and one without feedback is unchanged`, which takes about 6 seconds when the machine is busy). The run above had the machine to itself.

Three tests that main does not fail did fail in one whole-suite run on the Mac (`t3`, while the machine was busy, 849 pass and 103 fail); each was run alone twice on the tip `b80f9c9` and, for the two that exist there, twice on `54bd6d0` (#40, with its Lini runtime copied in):

| Test | In the busy run | Alone on `b80f9c9` | Alone on `54bd6d0` | Cause |
|---|---|---|---|---|
| `a presentation that does not draw feedback says so, and one without feedback is unchanged` | timed out at 5.4 s against the 5 s default | pass, pass | not in that tree (new in #41) | load timing; it takes 5 to 6 s when the machine is busy. The timeout was not raised |
| `a nonqualifying present mask is unnecessary when its caption clears the owned route by eight CSS pixels` | failed at 19 ms | pass, pass | pass, pass | the run before it logged `Failed to create browser context` from Playwright, so the browser could not start under load; not a code difference |
| `independent disabled, shrunk, and overbroad masks fail the owned visible-ink proof` | timed out at 5.0 s | pass, pass | pass, pass | load timing |

The mask tests live in `tests/presentation/lini-visible-ink.test.ts`, which neither #41 nor this round touches. The later whole-suite run (852 pass, 100 fail) and the Linux runs (963 pass, 0 fail) show none of the three.

## Reusable test image

None was kept: the container was removed when the run ended, as planned, so there is no saved image. Setting it up again costs about an hour, almost all of it the Playwright download (the download server gave this machine roughly 128 KB/s). The browsers sit in the container user's `.cache/ms-playwright`, so an image made after the first run would make later runs start in minutes.

## Every new commit on its own

On macOS: `bun run check:source`, `bun run typecheck`, and `bun test` on the architecture SVG, evidence, package, visual vocabulary, node (source path) and catalogue data tests.

| Commit | Change | check:source, typecheck, related tests |
|---|---|---|
| `65f56e2` | Merge `54bd6d0` (#40) into `architecture-concern-markers` | pass, pass, 133 pass, 0 fail |
| `700dcd6` | Move feedback from umf.visual 1.7.0 to a new 1.8.0 | pass, 1 error, 129 pass, 5 fail: the version pins still name 1.7.0 as the latest (5 tests and one script); the next commit fixes exactly these |
| `9d55646` | Point the tests and scripts that name the latest vocabulary version at 1.8.0 | pass, pass, 134 pass, 0 fail |
| `b80f9c9` | Leave feedback about hidden boxes and lines out of the PowerPoint notes | pass, pass, 135 pass, 0 fail |

"Related tests" are `tests/presentation/architecture*`, `tests/visual`, `tests/node`, `tests/package.test.ts` and `tests/catalog/data.test.ts`. The fix was first committed as `b25d528` with a type error in its own test (`base.nodes` possibly undefined) that the test run does not show; it was amended before anything left this machine, and `b80f9c9` is the result. The pins are a separate commit as asked, so `700dcd6` alone does not pass its own tests.

## Tests that fail without a fix

| Test | Without the fix | With it |
|---|---|---|
| `leaves the feedback about what an evidence filter hides out of the PowerPoint notes` (`tests/presentation/architecture-svg.test.ts`) | the notes of the filtered download still say "Risk: The log is slow (Audit log)" and the other item names the hidden box | the item about only hidden parts is gone, and the one about a hidden and a shown part names only the shown one |

The other tests added since `54bd6d0` cover the move, not a defect: `1.7.0 stays frozen as released` (hashes of the two 1.7.0 files, which are the files on main), `1.8.0 is 1.7.0 plus feedback` (the only new property is `feedback`, the only new definition is `feedbackItem`, everything else equal to 1.7.0), and the upgrade, unknown-field and presentation tests renamed from the 1.7.0 round.

## #42's tests and the version pins

#42's `tests/presentation/architecture-evidence.test.ts` is identical to main's and passes. Moving the latest version to 1.8.0 changes the lines below, which only name the latest version (and the schema id of the latest). #42 made the same edit for 1.6.0 to 1.7.0 in the same files. Every assertion about 1.7.0 itself stays on 1.7.0: the two 1.7.0 files, their hashes, what 1.7.0 accepts, and the `1.7.0` in `architecture-evidence.test.ts`. All changed lines are in `9d55646`:

| File | Line |
|---|---|
| `scripts/native-lini-model-version-boundary.ts` | 18 |
| `scripts/package-smoke.ts` | 103 |
| `tests/catalog/data.test.ts` | 46 |
| `tests/interchange/lini-model-version-boundary.test.ts` | 18 |
| `tests/visual/model-1-2.test.ts` | 36 |
| `tests/visual/model-1-3.test.ts` | 17 and 26 |
| `tests/visual/model-1-5.test.ts` | 12 and 13 |
| `tests/visual/versioning.test.ts` | 18 |

`tests/visual/admission.test.ts` (changed by this pull request already, to run its loops on 1.7.0) now also lists 1.8.0 in its two lists. It is not one of #42's tests.

## The merge

`65f56e2`, `git merge --no-ff` of `54bd6d0` into `95cf470`. Twelve files conflicted; the merge commit keeps `feedback` in 1.7.0 so that it builds, and `700dcd6` moves it. Typecheck passed on the merge, and so did the 142 tests on the catalogue, vocabulary and architecture files except one that needs Graphviz (it fails on main too).

| File | Conflict | Resolution |
|---|---|---|
| `CHANGELOG.md` | both sides added lines at the top of Unreleased | both kept; this branch's "started 1.7.0, 1.6.0 frozen as `legacy-1-6.ts`" line dropped, as main has the start of 1.7.0 |
| `docs/architecture.md` | the sentence on the latest schema | combined: "adding document-local architecture evidence states and root `feedback`" |
| `docs/contracts/CONTRACT-089-presentation-rendering.md` | "1.5.0 to 1.7.0" against "1.5.0 through 1.7.0" | main's wording |
| `scripts/package-smoke.ts` | main added the 1.6.0 and 1.7.0 schema export check | kept |
| `scripts/render-architecture.ts` | the same comment | main's wording |
| `spec/extensions/visual/package.json` | the `semantics` text, and `native.version` and `subset` (this branch still said 1.5.0) | main's text plus the feedback sentence; version 1.7.0 |
| `src/extensions/visual/generated.ts` | both sides changed the generated types | made again with `bun run generate` from the merged schema, which had merged cleanly with both `evidenceStates` and `feedback`; `generate --check` passes |
| `src/extensions/visual/index.ts` | main freezes 1.6.0 from `manifest16`, this branch from a copy of the code, `legacy-1-6.ts` | main's version, plus this branch's three feedback lines gated on the schema declaring `feedback`; `legacy-1-6.ts` deleted, and its hash line removed from `tests/visual/model-1-7.test.ts` |
| `src/presentation/architecture-html.ts` | five hunks (comment, `FilterOption` and `RuntimeFeedback`, the view fields, `scopeName` and `filters`, the PowerPoint payload) | all of main's and all of this branch's lines kept |
| `src/presentation/architecture-svg.ts` | imports; main's chip function for maturity and evidence against this branch's `maturityChip` | main's chip function and this branch's `feedbackSign`; `maturityChip` dropped |
| `tests/catalog/data.test.ts` | the evidence assertion and the number of definitions | both assertions; 31 definitions (main 30, plus `feedbackItem`) |
| `tests/presentation/architecture-svg.test.ts` | two new tests added at the same place | both kept |

Files that merged without a conflict were read as well: `architecture-layout.ts` (main's evidence inset and this branch's `feedbackMarks` do not touch the same lines, and the marks sit on a box's lower edge while the chips use the top right), `architecture-pptx.ts`, `compile.ts`, the two contracts, `README.md`, `package.json`, `scripts/build.ts` and `check-source.ts`. The one fault found was in behaviour, not text: the PowerPoint notes (`b80f9c9`).

## Drawings against #40

The SVG of each architecture fixture (the five in `fixtures/visual/architecture`, #42's watershed fixture among them) and the web shop example, which has no feedback, with three option sets each, rendered by `54bd6d0` and by the tip: 18 comparisons, 0 differences. The layout data differs in all of them only by the empty `feedbackMarks` array. The two 1.7.0 fixtures and the 1.6.0 example draw the same bytes.

## Feedback and evidence marks together

Chromium, Playwright 1.63.0, on the Mac. Pages built from the tip: the web shop with `umf.visual` 1.8.0, three evidence states on 8 of its 20 boxes, two maturity stages and five feedback items (seven marks); and #42's watershed fixture, given five feedback items (seven marks), at 1440 by 900, 1024 by 768 and 390 by 844 (and 390 by 568 for the docked panel).

| Check | Result |
|---|---|
| Marks at every zoom level (100% and four presses of Zoom in), 1440, 1024 and 390 px, both pages | No feedback mark touches the name, detail, evidence label, maturity chip or part of any box, another mark, or any evidence label. The only contact is a line's mark with that line's own label, where the layout puts it on purpose |
| Mark size next to the evidence label, whole drawing at 1440 / 1024 / 390 px (web shop) | mark 10.4 / 10 / 3.5 px high, evidence label 7.7 / 7.4 / 2.6 px, box name 13 / 12 / 4 px. Watershed: marks 12.7 / 12.2 / 4.2 px. At the largest zoom the mark is 26.6 px at 1440 and 1024, and 17 to 21 px at 390 px after four presses. A mark is about 1.35 times as tall as an evidence label at every zoom level, so it reads wherever the label does |
| Pick every box and line that has a mark, at 390 by 844, 390 by 568 and 1024 by 768, after 0 to 3 presses of Zoom in | 168 picks. The picked box or line is in view and clear of the docked panel in all of them. Where the mark itself was out of view, the box or line it belongs to is larger than the visible part of the drawing; none was behind the panel |
| Pick each of the five feedback items on both pages at 1440 and 390 px, with a filter on | text and scope in the panel; no page error. An item whose boxes are all hidden opens its text and highlights nothing |
| Hide an evidence state in the menu, or open `?hide-evidence=idea,tested&hide=beta` | the marks of hidden boxes and of the lines into them leave the drawing (web shop: 7 marks, then 3, then 0); the list of feedback on the page keeps all five items |
| Share link | `view`, `hide`, `hide-evidence` and `theme` are in the address and a reopened page has the same checkboxes, hidden boxes and marks. A picked feedback item is not part of the address, as a picked rule is not |
| SVG download with a filter (1440 and 390 px) | hidden boxes absent; 3 of 7 marks present with "Idea only" hidden on the web shop, 6 of 7 with "Illustrative" hidden on the watershed page; evidence labels of the visible boxes present; legend kept |
| PNG download with a filter | valid PNG, 3660 by 2972 for the web shop, looked at: the hidden boxes and their marks are absent, the legend has Risk and Open question |
| PowerPoint download with a filter | a valid zip; the marks and legend entries of the visible boxes (`feedback:risk:gateway`, `legend:feedback:question`), and the notes say that evidence states and maturity stages are not drawn. Before `b80f9c9` the notes also listed the feedback about the hidden boxes |
| `example-feedback.html`, three views, at 1440 and 390 px | each view opens, 3 / 7 / 7 marks, no sideways scrolling, no page error, no network request |
| Light and dark themes | looked at; the marks use the ink colour, so they read in both |

Not tested: WebKit or Safari for this round (the earlier round did, for #40), a real phone, and PowerPoint itself.

## Privacy

Searched the commit messages and added lines from main to the tip, the patch files, `example-feedback.html`, `review.html`, `pr-2.md` and this file for the names of the client and company projects this work must not mention, for local folders and paths of the machine it was made on, and for email addresses. Nothing was found. The only address anywhere is `96085297+ChrisTeceno@users.noreply.github.com`: all 23 commits from main to the tip have it as author and committer, and so will the commit on `review-assets`. The only other addresses in added lines are `example.com` ones in the test fixtures that were already on this branch. No commit message names an AI tool or has a co-author line.

## Patch files

`patches/umf-visual/` has the three commits after the merge as `git format-patch` writes them (`0001` to `0003`; they apply on top of `65f56e2`), and `pr-41-on-main-000bd68.patch`, one diff from `000bd68` to the tip that applies to the current main with `git apply`. Applied to `000bd68`, it gives a tree identical to the branch tip (`c81a41e223272b9ec164b158928e6b20eeaa3b9e`, checked by comparing tree hashes). The merge cannot be a patch: `merge-65f56e2-conflicts.cc.txt` is `git show --cc` of it, the combined diff that shows only what was resolved, for reading. `patches/review-assets/` has the commit on `review-assets`.

## Earlier rounds

What follows is the file as it was before this round. The test results for #40 are those of `54bd6d0`, and the results at the end are for the old `11d8171` main.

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

