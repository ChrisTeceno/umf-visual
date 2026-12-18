# Checks

Round 3 (2026-12-18): the two follow-ups to #41 and #43, branch `architecture-followups`. The checks of the earlier rounds are kept in `checks-40-41.md`.

## What was tested

| Name | Commit | What it is |
|---|---|---|
| main | `43acb3a` | upstream main after #43 and #41 were merged (fetched read only; it had not moved) |
| tip | `ffe90d3` | `architecture-followups`: the rule button focus (`ba164e3`), the hidden scope notice (`14d3884`) and the changelog line |

Nothing was pushed. CI has not run on the branch, because the clone has no push access.

## Linux, with Graphviz

Ubuntu 24.04 on arm64 in a container from `umf-visual-ci:bun1.4.3-pw1.63` (Node 26.12.1, Bun 1.4.3, Graphviz 2.43.0, Playwright 1.63 with Chromium and WebKit, already in the image; no browser was downloaded). Each run is a fresh clone of the commit and runs the 29 steps of the CI `fast` and `nightly` jobs and the install check of `release.yml`, in order (`run.sh`). The `playwright` step only lists the browsers in the image instead of installing them.

| Commit | Steps with exit 0 | `bun run test` |
|---|---|---|
| main `43acb3a` | 29 of 29 | 974 pass, 0 fail, 152 files |
| tip `ffe90d3` | 29 of 29 | 979 pass, 0 fail, 153 files |

Main has no failures of its own here. The tip adds five tests (two for the focus, three for the notice), all in one new file. No step changed a tracked file in either run (`git status` was empty after each).

Per step, for the tip:

```
install exit=0 0s
check-source exit=0 0s
typecheck exit=0 1s
fetch-lini exit=0 28s
playwright exit=0 0s
test exit=0 262s
build exit=0 0s
test-package exit=0 7s
test-native exit=0 0s
test-browser exit=0 27s
test-excalidraw exit=0 1s
size-guard exit=0 0s
test-native-full exit=0 40s
test-native-wave2 exit=0 16s
test-native-annotated exit=0 10s
lini-entities-cohort exit=0 0s
lini-version-boundary exit=0 1s
mermaid-annotated exit=0 1s
mermaid-er-probe exit=0 2s
dot-cohort exit=0 0s
test-native-layout exit=0 2s
build-showcase exit=0 9s
build-reviews exit=0 51s
build-catalog exit=0 91s
build-site exit=0 0s
test-site exit=0 56s
test-site-showcase exit=0 43s
test-site-profiles exit=0 5s
release-quickstart exit=0 13s
```

## Mac

Apple silicon, Bun 1.4.3, no Graphviz (`dot`) on the path. `bun test` over the whole repository, failures compared by name:

| Commit | pass | fail |
|---|---|---|
| main `43acb3a` | 863 | 100 |
| tip `ffe90d3` | 867 | 101 |

The 100 failures of main are all in the tip. They need `dot`, or the native runtimes that are not installed here, and are not related to this change. The one extra failure on the tip is `a presentation that does not draw feedback says so, and one without feedback is unchanged` in `tests/visual/model-1-8.test.ts`. It timed out at 5000 ms (it took 5.4 s) while the whole suite ran. Run alone, `bun test tests/visual/model-1-8.test.ts` gives 6 pass, 0 fail on the tip and on main. The file is not touched by this change. The tip's pass count is main's 863 plus the five new tests, minus that one.

`bun run typecheck` and `bun run check:source` pass on the tip.

## The new tests fail without the fix

Each test was run against the tip's tests with `src/presentation/architecture-html.ts` taken back to the version before its commit.

| Test | Without the fix |
|---|---|
| keeps the keyboard focus on the rule button that was pressed | fails: expected focus on `rule-0`, got `BODY` |
| keeps the focus on the rule button after a mouse press, and after Escape clears the rule | fails: expected `rule-0`, got `BODY` |
| says which filter hides what a rule, a feedback item or a step names, and shows it again on one press | fails: no note |
| names the evidence filter, and both filters when two hide a zone, and turns both off | fails: no note |
| names a line that a hidden box takes with it, and only what the picked item names | fails: no note |

## SVG output

`renderArchitectureSvg` was run on every document with `"form": "architecture"` in the repository (the five files in `fixtures/visual/architecture`), with the default options and with `staticColors: false, edgeLabels: 'on-focus'`: 10 drawings. The files from main and from the tip are byte-identical (`diff -rq` reports nothing).

## Pictures

`review.html` and the example pages. Each case was run at 1440x900, 1024x768 and 390x800 (the focus cases also at 900x700), in Chromium and Playwright WebKit on Linux, on main (before) and on the tip (after).

| Case | Chromium before | Chromium after | WebKit before | WebKit after |
|---|---|---|---|---|
| H1: a rule that names a hidden box | 0 of 3 | 3 of 3 | 0 of 3 | 3 of 3 |
| H2: a feedback item about a hidden box | 0 of 3 | 3 of 3 | 0 of 3 | 3 of 3 |
| H3: a walkthrough step at a hidden box | 0 of 3 | 3 of 3 | 0 of 3 | 3 of 3 |
| H4: a rule that names a box the evidence filter hides | 0 of 3 | 3 of 3 | 0 of 3 | 3 of 3 |
| H5: a rule that names a zone hidden by both filters | 0 of 3 | 3 of 3 | 0 of 3 | 3 of 3 |
| F1: focus on the only rule button | 0 of 4 | 4 of 4 | 0 of 4 | 4 of 4 |
| F2: focus on one of 14 rule buttons | 0 of 4 | 4 of 4 | 0 of 4 | 4 of 4 |

A hidden scope case passes when the note names the right filter and the hidden item, and one press of its button shows the item again, not dimmed, with the focus inside the details. A focus case passes when, after Tab to the rule button and Enter, Enter again, and then a mouse press, the focus is on that rule's button each time. No page error was logged in any run.

## Privacy

The commits, patches, example pages, test file and these texts were searched for client names, local paths and AI attribution: none found. The only address in the commits is `96085297+ChrisTeceno@users.noreply.github.com`. The examples use an invented corner shop.
