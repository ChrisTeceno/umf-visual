# TD-096 Architecture evidence states

Add an optional `evidenceState` node reference in `umf.visual` 1.7.0. Each `flow/architecture`
document can declare `evidenceStates` in menu order. Each declaration has a symbolic `id`,
a full `label`, and a short `mark` for the canvas. Ids must be unique within the list, and
node references must resolve within the same document. The 1.6.0 profile stays frozen.

Evidence can change independently of feature maturity. Extending `maturity` would make one
field carry both meanings, and would complicate `namedStage` and the `planned` edge fallback.
The node reference reuses the maturity chip and menu, with independent filter choices for evidence
and maturity. Existing status, status-label inference, and maturity deep links keep their meaning.
Each view uses its own evidence declarations and counts. Hiding a state hides its nodes and
their incident connections, using the same visibility rules as the maturity filter.

The SVG draws the authored mark as text, so it also appears in the HTML canvas and its SVG
and PNG downloads. The PowerPoint download reports the omission when the view uses evidence
states. General-purpose presentation compilers continue to report architecture as unsupported.
