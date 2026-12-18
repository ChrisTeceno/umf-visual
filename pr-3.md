# Follow-up to #40: a selected rule on a phone, shared links, focus, the empty walkthrough box, source-path checks and line wording

Follows up #40, which was merged into main as `ed8d9fe` minutes after Erik LaBianca's owner review of `54bd6d0` ([review](https://github.com/DocumentDrivenDX/umf-visual/pull/40#pullrequestreview-6414009820), [combined comment](https://github.com/DocumentDrivenDX/umf-visual/pull/40#issuecomment-7846674276)). The review found two things to fix before merge, three to fix ideally, and two small ones. None of them was fixed when the PR went in, so this branch fixes all of them. It starts from `ed8d9fe` and has seven commits, one per item, each with a test that fails without it, and a changelog line.

The pictures use the example pages in `review.html` on the `review-assets` branch. To try a page, download it and open the file in a browser (GitHub shows HTML as source). Before is `b80f9c9`, the tip of #41, which has the same page code as main for these items.

## What the review found, and where each item is fixed

| # | Item in the review | Commit | Test |
|---|---|---|---|
| 1 | **Must fix.** At 390x800, selecting a rule with a scope leaves none of its boxes visible clear of the docked panel, and zooming keeps it that way. The rule handler never called `reveal(...)` | `f89b67f` | `tests/presentation/architecture-page-fixes.test.ts`: all four scoped rules of `aiq-studio-ecosystem.json`, selecting then zooming and zooming then selecting, in, out and fit, with no page errors |
| 2 | **Shared links.** Selecting a rule cleared the flow and step on the page but not in the address | `055ff1f` | same file: flow and step are in the address during step 1, gone after the rule is picked and after a reload |
| 3 | **Focus.** `renderFlows()` rebuilt the buttons and focus fell to `<body>` | `7b9f81d` | same file: Enter on a flow button, on a step button twice and on All components, each keeps focus on the same button |
| 4 | **Low priority.** `checkSourcePaths` called `src/./index.ts` and `src/[ab].ts` missing, and found `src/index.ts/` | `14385ba` | `tests/node/source-paths.test.ts`: dot segments, doubled slashes, a trailing slash on a file, patterns, and absolute paths that still read as not relative |
| 5 | **Must fix, one line.** `.arch-flows{display:flex}` beat `hidden`, so an empty box showed above a drawing with no flows | `014a471` | `architecture-page-fixes.test.ts`: `portal-platform` has no box (display none, height 0) at 1440 and 390, and a drawing with flows still shows it |
| 6 | **Wording, from the combined comment.** A box said "Uses: Cart" for a line with no direction | `ae724fa` | same file: standalone and inline, a line one way, a line with no direction, a line both ways |

Commit `e29c63a` adds the changelog line.

### 1. A selected rule on a phone

`reveal(...)` in the rule handler was not enough on its own. With the drawing zoomed first, the card was low in the window, only a sliver of it lay above the docked panel, and the part was clipped by the top of the card. `reveal` now brings the card's top up when the card is zoomed, the panel covers it, and none of the parts is in that sliver. It does nothing at 100% zoom or when a part can be seen already, so the existing "leaves the page where it is" test passes unchanged.

| Before, rule picked | After, rule picked and zoomed five times |
|---|---|
| <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/a1-before-phone-zoomed.jpg" alt="At 390 wide the panel covers the card and the drawing is out of sight" width="260"> | <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/a1-after-phone-zoomed.jpg" alt="At 390 wide the Weft box is above the panel at 640 percent" width="260"> |

### 2. The address

With step 1 of the walkthrough open, picking a rule leaves `?flow=flow-agent-edit&step=step-edit-1` in the address before, and no `flow` or `step` after.

### 3. Focus

Before, the flow and step buttons lost focus on Enter and the next Tab started at the top of the page. After, the same button has it:

| Before | After |
|---|---|
| <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/a3-before-focus.jpg" alt="Step 1 picked, no focus ring"> | <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/a3-after-focus.jpg" alt="Step 1 picked, with a focus ring"> |

### 4. The empty box

| Before | After |
|---|---|
| <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/a4-before-desktop.jpg" alt="An empty box above the drawing of portal-platform"> | <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/a4-after-desktop.jpg" alt="The drawing follows the controls directly"> |

### 5. Source paths

Statuses in a repository that has `src/index.ts`:

| Cited | Before | After |
|---|---|---|
| `src/./index.ts`, `src//index.ts`, `./src/./` | missing | found |
| `src/index.ts/` | found | not checked (names a folder, but this is a file) |
| `src/[ab].ts` | missing | not checked (a pattern) |
| `src/*.ts`, `src/gone.ts`, `src/gone/` | not checked, missing, missing | the same |

A file whose name really contains brackets, such as `pages/[id].tsx`, is still found, because the exact name is looked up first. The contract text (CONTRACT-083) says so.

### 6. Wording

A line authored with `directed: false` is not something a box uses, and a line with `bidirectional: true` is not used one way. In a box's details such lines now sit under **Connected** and are named by both ends, with the text the line inspector uses (`–` and `↔`, and the part of a box a line joins). `Uses` and `Used by` stay for lines with a direction. The text comes from one function, `lineEndsText`, that the page script embeds the way it embeds the PowerPoint builder, so the page and #41's PowerPoint notes cannot drift apart.

| Before | After |
|---|---|
| <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/a6-before-details.jpg" alt="Cart: Uses Order store, Used by Web shop"> | <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/a6-after-details.jpg" alt="Cart: Used by Web shop, Connected Cart – Order store"> |

## Checks

- **Linux, Graphviz 2.43.0:** the 29 steps of `fast`, `nightly` and the release install check, in a container from the saved CI image. Main `ed8d9fe`: 952 pass, 0 fail. This branch: 958 pass, 0 fail. No step changed a tracked file. Details are in `checks.md` on the `review-assets` branch.
- **macOS, no Graphviz:** `check:source` and `typecheck` pass. `bun run test`: main 841 pass and 100 fail, this branch 847 pass and 100 fail. The 100 are the same tests by name (all need Graphviz and pass on Linux).
- **Erik's four DOT sequence geometry failures** (Graphviz 16.1.2) do not appear with Graphviz 2.43.0, and this branch does not touch DOT. They are not from this PR.
- **SVG output** is byte-identical to main for the five architecture fixtures at the automatic width, 640 and 1500, with no exception. Nothing in the SVG path changed in this PR.
- **Every case in the review** was run again in Chromium and Playwright WebKit at 1440x900, 1024x768 and 390x800, before and after, with screenshots. Each of the 54 cases per engine fails before where the review says it does and passes after. The table and the pictures are in `checks.md`.
- **CI on this head.** The review asks for a `fast` run on the head. The branch was not pushed from where this was written, so CI has not run on it yet.

## Not done here

- The rule buttons are rebuilt by `renderInvariants()` as well, so focus also leaves a rule button after it is pressed. The review names flows and steps only, so this is left as is.
- The tests for items 1, 2, 3, 5 and 6 each also assert that the page raised no errors.

#41 merges this branch in a merge commit and goes on from there (see its description).
