# Say when a filter hides what a scope names, and keep focus on the rule button

Two follow-ups to #41 and #43 on the interactive architecture page, based on main at `43acb3a`. Both change only the page script and its styles. The SVG for every architecture fixture is byte-identical to main, with and without themed colors.

## What it covers

1. The maintainer's non-blocking follow-up on #41 ([comment](https://github.com/DocumentDrivenDX/umf-visual/pull/41#issuecomment-7846674837)): "hiding a scope can dim the only remaining box with no explanation; say when the scope is hidden and offer to reveal it."
2. The rule (invariant) button loses keyboard focus after it is pressed, because `renderInvariants()` rebuilds the buttons. #43 fixed this for the walkthrough buttons (`renderFlows()`); this does the same for rules, with the code shared.

## Commits and tests

| Commit | Change | Test (in `tests/presentation/architecture-followups.test.ts`) |
|---|---|---|
| `ba164e3` Keep keyboard focus on a rule button after it is pressed | `renderInvariants()` finds the held button again by its `data-inv` value. The lookup moves into `heldIn` and `holdAgain`, which `renderFlows()` now uses too. | `keeps the keyboard focus on the rule button that was pressed` (Enter and Space, 1 rule and 14, at 900x700); `keeps the focus on the rule button after a mouse press, and after Escape clears the rule` |
| `14d3884` Say when a filter hides what a picked rule, feedback item or step names | A note in the details lists what the picked item names that a filter hides, which filter hides it, and one button that turns those filters back off. Focus then goes to the details. | `says which filter hides what a rule, a feedback item or a step names, and shows it again on one press` (standalone and inline); `names the evidence filter, and both filters when two hide a zone, and turns both off`; `names a line that a hidden box takes with it, and only what the picked item names` |
| `ffe90d3` Note the hidden scope notice and the rule button focus in the changelog | One `CHANGELOG.md` line | none |

Each test fails on `43acb3a` without its fix: the two focus tests report focus on `BODY`, and the three notice tests find no note. No existing test changed.

## What the note says

With Planned turned off and the Cart rule picked, the details of the rule end with:

> Nothing it names is shown. Hidden by the maturity filter (Planned): Cart. [Show it]

When part of what it names is still drawn, the first sentence is left out and that part stays lit. A line is listed with its ends, for example `adds item (Web shop → Cart)`, and a zone by its name. Pressing the button turns the named filters back on (the share link follows), redraws, scrolls to what is now shown, and puts the focus on the details panel's Close button, or on the details strip in the inline page. The button itself is gone by then, so the focus has to go somewhere.

## Which cases occur

On main a picked item's boxes are hidden, and every other box dimmed, in these cases. All are covered.

- **A rule with a scope** (standalone page only: the inline page has no rule buttons).
- **A feedback item** (standalone and inline).
- **A walkthrough step** (standalone; inline through a `?flow=&step=` address).
- **The maturity filter**, hiding a box, a line (its own stage, or an end that is hidden or whose part is) or both.
- **The evidence filter**, hiding a box, and so the lines at it.
- **A hidden zone**, which happens only when a scope names a zone whose boxes are all hidden. The note names the filters that hide those boxes.

These do not occur, or are left as they are:

- A zone hidden on its own. No control hides a zone; it is collapsed only when all its boxes are hidden, which is the case above.
- The Internals toggle. It hides parts, not boxes, and a scope that names a part keeps its box lit, so nothing is left dimmed. A scope that names only a part of a box hidden by its own stage gets no note: the box stays lit.
- A whole walkthrough picked without a step. Its highlight is the union of its steps and does not name one scope. The note appears once a step is picked.
- A hovered or selected box or line. It takes over the details, and the scope is not in play.

## Checks

- Linux, 29 steps of the CI jobs and the release quickstart, in a fresh clone of each commit: main `43acb3a` 29 of 29 exit 0, 974 pass, 0 fail; tip `ffe90d3` 29 of 29 exit 0, 979 pass, 0 fail.
- Mac: 100 failures on main and 101 on the tip by name. The same 100 (no Graphviz `dot` on the path, among others) plus `a presentation that does not draw feedback says so...`, which timed out at 5 s under the full run and passes alone on both.
- Each case in Chromium and Playwright WebKit at 1440x900, 1024x768 and 390x800 (focus cases also at 900x700): every hidden scope case 3 of 3 after and 0 of 3 before, every focus case 4 of 4 after and 0 of 4 before.
- Pictures, before and after: [review.html](https://github.com/ChrisTeceno/umf-visual/blob/review-assets/review.html) on the `review-assets` branch, with example pages ([hidden before](https://github.com/ChrisTeceno/umf-visual/blob/review-assets/example-hidden-before.html), [hidden after](https://github.com/ChrisTeceno/umf-visual/blob/review-assets/example-hidden-after.html), [one rule before](https://github.com/ChrisTeceno/umf-visual/blob/review-assets/example-focus-1-before.html), [one rule after](https://github.com/ChrisTeceno/umf-visual/blob/review-assets/example-focus-1-after.html), [14 rules before](https://github.com/ChrisTeceno/umf-visual/blob/review-assets/example-focus-14-before.html), [14 rules after](https://github.com/ChrisTeceno/umf-visual/blob/review-assets/example-focus-14-after.html)) and [checks.md](https://github.com/ChrisTeceno/umf-visual/blob/review-assets/checks.md).

## Notes

- A note names what the filters do now, from the page's own state. If a reader turns a filter off while a rule is picked, the note appears at once, and it goes when the filter is turned back on.
- The button turns off every filter named in the note, not one at a time, so that one press shows everything the item names.
