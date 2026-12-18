# umf.visual 1.8.0: risks and open questions on architecture diagrams

Builds on #40, merged as `ed8d9fe`, so the diff shows only this pull request. The branch merged #40 (`54bd6d0`) in `65f56e2`, a merge commit with no rebase, and then moved the new field to a new format version in `700dcd6`. New here are `ac041d2`, `66f4170`, `d3e4fb3`, `5a8636f` and `95cf470` (the work as first written, on 1.7.0), the merge `65f56e2`, and three commits after it: `700dcd6`, `9d55646` and `b80f9c9`.

**Updated after the owner review of `b80f9c9`** ([review](https://github.com/DocumentDrivenDX/umf-visual/pull/41#pullrequestreview-6414010173), [combined comment](https://github.com/DocumentDrivenDX/umf-visual/pull/41#issuecomment-7846674837)). The review found four things that block merge and says the open items of #40 apply here as well. #40 was merged minutes after its own review, so its fixes are in a follow-up pull request from `architecture-page-fixes` (seven commits from `ed8d9fe`). This branch merges that branch in `a2a56f5`, again in `93ce57f` for its changelog line (merge commits, no rebase, nothing rewritten), and fixes the four items in `28731b1`, `533df42`, `1be366d` and `8e3cc41`. `72aa003` adds the changelog line. Review the follow-up first.

The field is called `feedback` because "concern" has a meaning in HELIX (cross-cutting concerns). It is unreleased, so there is no alias.

A document can list risks and open questions as feedback. Each item marks the boxes and lines it is about, and picking one highlights them. This needs vocabulary 1.8.0. Main made 1.7.0 the evidence-states version in #42, so 1.7.0 stays exactly as main has it, frozen like 1.6.0, and 1.8.0 is 1.7.0 plus `feedback`.

The pictures show an invented web shop. To try it, download the [page with feedback](https://github.com/ChrisTeceno/umf-visual/blob/review-assets/example-feedback.html) and open the file in a browser (GitHub shows HTML as source). It has three views: the web shop with feedback, the web shop with evidence states and feedback together, and #42's watershed fixture with feedback. The page [without feedback](https://github.com/ChrisTeceno/umf-visual/blob/review-assets/example-after.html) is the result of #40. The pages for the review fixes are `example-marks-before.html` and `example-marks-after.html` (one short line with a risk and a question) and `example-30-before.html` and `example-30-after.html` (thirty feedback items), linked from [review.html](https://github.com/ChrisTeceno/umf-visual/blob/review-assets/review.html).

## What the review found, and where each item is fixed

| # | Item in the review | Commit | Test |
|---|---|---|---|
| 1 | **Blocks.** A risk and a question about one short unlabeled line were both drawn at (750, 138). Only the `?` showed, on the arrowhead, with no warning | `28731b1` | `tests/presentation/architecture-feedback-fixes.test.ts`: two kinds on one short line, in the SVG and in the slides, for the two-box document and for the web shop with a `web` to `cart` line |
| 2 | **Should fix.** The static SVG listed only `/feedback/i/text` and said nothing about `detail` | `533df42` | `architecture-svg.test.ts` (the test that pinned the omission now expects `0/text` and `0/detail`) and a new test with and without a detail |
| 3 | **Should fix.** The PowerPoint notes wrote every line as "A → B" | `1be366d` | `architecture-feedback-fixes.test.ts`: one way, no direction, both ways and a part, against the line inspector of the page in a browser |
| 4 | **Should fix.** Enter on the only feedback button left focus on `<body>`, and with 30 items the last button was below the window | `8e3cc41` | same file: 1 and 30 items, standalone and inline, 900x700 |

The items of #40's review come in with the merge of the follow-up: a selected rule on a phone, the address after a rule, focus on the walkthrough buttons, the empty walkthrough box, source-path checks and the wording of a line with no direction.

### 1. A risk and a question on one short line

A short line has no spot along it, so the only spot was its middle. When that was taken, the fallback took `spots[0]` again. A mark with no clear spot along its line now goes beside the line, on either side and as near as it will clear it, and a mark that cannot clear everything is put where it touches no other mark, with a layout warning. The first mark stays where it was, so documents that had no clash draw as before. The arrowhead stays readable: the second mark is 12 px clear of the line, and the test checks that no mark meets the last 11 px of a directed line.

Over 300 random documents with one to three zones and up to 15 boxes, with both kinds on every line, the old code overlapped marks in 290 and this code in none, with no warning needed. The warning path itself is not reached by any document I could build, so no test covers it.

| Before | After |
|---|---|
| <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/b1-before-marks.jpg" alt="One mark on the line, the other hidden behind it"> | <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/b1-after-marks.jpg" alt="The question above the line, the risk on it, the arrowhead clear"> |

In the PowerPoint the two shapes `feedback:risk:wc` and `feedback:question:wc` had the same offset before (6016853, 1593077 EMU). After, the question is at 6016853, 1418955 and does not overlap the risk. The slide is checked by reading its XML.

### 2. The detail in the static SVG

An item with a `detail` that has a mark now gives two omissions, `/feedback/0/text` and `/feedback/0/detail`, and one without a detail gives `/text` only. An item that names nothing drawn still gives the whole item.

### 3. Lines in the PowerPoint notes

The notes use `lineEndsText`, the function #40's follow-up added for the box details, which the page script also embeds. A line is `A → B`, `A – B` or `A ↔ B`, and a part of a box is named after its box (`Web shop → Order store › Orders table`). The label comes first, as before.

| Before | After |
|---|---|
| `Cart → Order store`<br>`copies: Order store → Audit log`<br>`Web shop → Order store` | `Cart – Order store`<br>`copies: Order store ↔ Audit log`<br>`Web shop → Order store › Orders table` |

### 4. Focus after a pick

After a pick, focus goes to the Close button of the details (to the details strip inline, which is now focusable with `tabindex="-1"`), and the details are scrolled into view. Pressing Enter on the same item again closes it and returns focus to that item in the list, scrolled into view. The test from this pull request that expected focus on the list button after a pick (`lists feedback, highlights the scope of the one picked ...`) now expects it inside the details and not on a list button. That is the only assertion of an existing test that changed besides the omission paths in item 2. #42's tests are untouched.

| Before, 30 items, 390x800 | After |
|---|---|
| <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/b4-before-phone-30.jpg" alt="Focus is on a button far below the window" width="260"> | <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/b4-after-phone-30.jpg" alt="Focus is on the Close button of the details" width="260"> |

### Left as follow-up

The review's follow-up, that hiding a scope can dim the only remaining box without saying why, is not a blocker and is not done here. It would say that the scope is hidden and offer to reveal it.

## Before and after, the feature itself

A triangle with `!` is a risk, a circle with `?` is an open question.

| Before (#40) | After |
|---|---|
| <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/5-marks-before-risk.jpg" alt="Without feedback: the payment gateway and its line"> | <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/5-marks-after-risk.jpg" alt="Risk marks on a line and a box"> |

| Before (#40) | After |
|---|---|
| <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/5-marks-before-question.jpg" alt="Without feedback: the basket service"> | <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/5-marks-after-question.jpg" alt="A question mark on a box"> |

Next to the evidence marks of #42, on the box (the dark labels at the top right) and the line into it:

| Basket service | Payment gateway |
|---|---|
| <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/6-both-crop-basket.jpg" alt="Basket service with its maturity and evidence labels at the top right and a question mark at the bottom left"> | <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/6-both-crop-gateway.jpg" alt="Payment gateway with its maturity and evidence labels and a risk mark, and the risk mark on the line into it"> |

With the risk picked, its box and line light up, with the line's other end:

| A risk picked |
|---|
| <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/5-risk-picked-desktop.jpg" alt="The risk is picked: its text is in the panel and its box and line are highlighted"> |

| The same, phone |
|---|
| <img src="https://raw.githubusercontent.com/ChrisTeceno/umf-visual/review-assets/images/5-risk-picked-phone.jpg" alt="The same on a phone" width="240"> |

The two feedback items in the first view, without their `detail`:

```json
"feedback": [
  {"id": "gateway-outage", "kind": "risk", "text": "No second payment provider",
   "scope": ["gateway", "checkout--gateway"]},
  {"id": "basket-expiry", "kind": "question", "text": "Is 14 days the right time to keep a basket?",
   "scope": ["basket"]}
]
```

## What changed

1. **Vocabulary.** `./schema/1.8.0` and `./manifest/1.8.0` are the latest (`spec/extensions/visual/schema.json` and `package.json`). 1.7.0 moves to `spec/extensions/visual/1.7.0`, byte for byte what main has, with its hashes in a test, and `./schema/1.7.0` and `./manifest/1.7.0` point there. It is registered the way #42 registered 1.6.0: its manifest, and the shared semantics checked against its own schema. A 1.7.0 document that has `feedback` keeps it as unknown content (`VISUAL_UNKNOWN`), as for any unknown field. Existing 1.7.0 documents and the watershed fixture are valid and draw the same bytes.
2. **Field.** An optional root `feedback[]`, modelled on `invariants[]`: `id`, `kind` (`risk` or `question`), `text`, optional `detail`, optional `scope`. Ids share the visual's namespace. A scope entry must name an existing box or line (`VISUAL_REFERENCE`).
3. **Drawing.** The marks use the ink colour, so shape and sign carry the meaning, and the legend names each kind drawn. They sit on the lower edge of a box, so they do not meet the maturity and evidence labels at its top right, and two marks about one short line stand apart. The page lists every feedback item, keeps the scope of the one picked in view while the zoom buttons are used, and shows a box's or line's feedback with its details. The PowerPoint download has the marks, and the text in its speaker notes.
4. **A fix found by trying both together.** The PowerPoint download left out the marks of boxes and lines a maturity or evidence filter hides, but still put every feedback item in the notes, with the names of the hidden boxes. The notes now follow the filter (`b80f9c9`, with a test that fails without it).

## The merges

`65f56e2` merges `architecture-page-improvements` (`54bd6d0`) into this branch. Twelve files conflicted. In the merge itself `feedback` is still in 1.7.0 next to the evidence states, so that the commit builds; `700dcd6` then moves it.

- Text only (changelog, `docs/architecture.md`, CONTRACT-089, two comments): both sides kept, with main's wording for the version range.
- `spec/extensions/visual/package.json` and `generated.ts`: the schema had merged cleanly with both fields; the manifest text was combined and `generated.ts` was produced again with `bun run generate`.
- `src/extensions/visual/index.ts`: main's version (it freezes 1.6.0 from its manifest) plus this branch's three feedback lines, gated on the schema declaring `feedback`. `legacy-1-6.ts`, which `ac041d2` added for the same job, is no longer needed and is removed.
- `architecture-svg.ts`: main's chip function (maturity and evidence) plus this branch's mark drawing. `architecture-html.ts`: both sets of types, and both the evidence and the feedback lines of the PowerPoint payload.
- Tests: both sides' new tests kept; the number of schema definitions is 31 (main 30, plus `feedbackItem`).

`a2a56f5` merges `architecture-page-fixes` (`ed8d9fe` and the first six commits after it). One file conflicted, `src/presentation/architecture-html.ts`, in two places: the rule handler, where this branch also clears `activeFeedbackId`, so the merged handler has both that and the follow-up's `syncQuery()` and `reveal(...)`; and the list of `.replace(...)` calls that fill the page script, which now has the feedback labels and the line-text function. `93ce57f` merges the follow-up again for its changelog commit. `CHANGELOG.md` conflicted there, and both lines were kept.

Every conflict is listed in [checks.md](https://github.com/ChrisTeceno/umf-visual/blob/review-assets/checks.md).

## Version pins

Moving the latest version to 1.8.0 changes these lines, which only name the latest version. #42 made the same edit for 1.6.0 to 1.7.0. No other line of #42's tests changed, and `tests/presentation/architecture-evidence.test.ts` is untouched. All are in `9d55646`.

- `scripts/native-lini-model-version-boundary.ts` line 18
- `scripts/package-smoke.ts` line 103
- `tests/catalog/data.test.ts` line 46 (the schema id)
- `tests/interchange/lini-model-version-boundary.test.ts` line 18
- `tests/visual/model-1-2.test.ts` line 36
- `tests/visual/model-1-3.test.ts` lines 17 and 26
- `tests/visual/model-1-5.test.ts` lines 12 and 13
- `tests/visual/versioning.test.ts` line 18

## Why

A diagram in review often has known risks and unanswered questions. Today they go in free text away from the part they are about, or are left out.

## Compatibility

- Documents without feedback draw as before: SVG output is byte-identical to main (`ed8d9fe`) for every architecture fixture, at the automatic width, 640 and 1500. The layout object gains a `feedbackMarks` array, empty for them. A document with feedback changes only where two marks used to lie on each other.
- Under 1.7.0 and earlier, `feedback` is retained as unknown content. So is `concerns` in any version, since nothing was released under that name.
- `compilePresentation` and `renderTimelineSvg` do not draw feedback and list `/feedback` in their omissions. The static architecture SVG lists the text and the detail it leaves out (both are not drawn, the text is a tooltip on the mark) and any feedback item with nothing to mark. Native interchange and the editable adapters already refuse documents of this version.

## How it was tested

- **Linux** (Ubuntu 24.04 on arm64, Node 26.12.1, Bun 1.4.3, Graphviz 2.43.0 from the Ubuntu package, Chromium and WebKit from Playwright 1.63.0): every step of the CI `fast` and `nightly` jobs and the install check of `release.yml`, 29 steps, passes on main (`ed8d9fe`), on the follow-up to #40 (`e29c63a`) and on this branch (`72aa003`). `bun run test`: main 952 pass, the follow-up 958, this branch 974, all with 0 fail. No step changed a committed file. Every command is in [checks.md](https://github.com/ChrisTeceno/umf-visual/blob/review-assets/checks.md). GitHub's runners are x64, and CI has not run on this branch.
- **macOS**, where Graphviz is missing: the same 100 tests fail by name as on main, and none more. `bun run test` there: 863 pass at the tip, 841 on main.
- **Every case in the review** again in Chromium and Playwright WebKit at 1440x900, 1024x768 and 390x800, before (`b80f9c9`) and after (this tip), with screenshots: 54 cases per engine, 44 of them fail before and all pass after.
- **Both marks together** and the downloads, as in the first round: Chromium at 1440, 1024 and 390 px, every zoom level, no page errors.
- The PowerPoint was checked by reading its XML and in an earlier round in macOS Quick Look, not in PowerPoint itself.
- Erik's four DOT sequence geometry failures (Graphviz 16.1.2) do not appear with Graphviz 2.43.0, and nothing here touches DOT.

## For the maintainers to decide

1. Are `risk` and `question` the right kinds?
2. `scope` is optional, as on `invariants[]`. A feedback item without one is listed but not marked. Should it be required?
3. `scope` accepts nodes, sequence participants, edges, references, transitions, and messages. Should it also accept parts and zones?
4. Feedback is valid on every kind of visual, but only `flow/architecture` draws it. Should other kinds refuse it until they do?
5. Are the mark shapes and the ink colour right, or do you want a colour per kind as well?
6. Other presentations leave out `invariants[]` and `flows[]` without listing them. That is not changed here. Should they be listed too?
7. A maturity or evidence filter now also hides the feedback about what it hides from the PowerPoint notes. Should the legend also drop a kind with no visible mark, as it does not for other legend entries?
8. Focus after a pick now goes to the details, not the list button. Is that the behavior you want when the list is short?
