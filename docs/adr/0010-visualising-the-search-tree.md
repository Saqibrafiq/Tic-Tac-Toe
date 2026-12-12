# 0010. Visualising large search trees with good performance

- **Status:** Accepted
- **Date:** 2026-12-12

## Context

AI Insight shows how the computer searches the current position: every move it considered, the
score it found, the best line and the branches alpha-beta pruned. From the empty board the search
visits tens of thousands of positions. Drawing all of them would be slow to compute, slow to
send from the worker, slow to render and unreadable. The view must also work with a keyboard and a
screen reader, not only with a mouse.

## Options considered

1. **Draw the whole tree on a canvas.** Handles size, but a canvas has no accessible structure and
   still needs every node computed and sent.
2. **A D3-managed SVG (d3-selection, d3-zoom).** Familiar, but D3 and React would both own the
   DOM, and it adds weight for pan and zoom that is a few lines of code.
3. **Limited depth, lazy loading, d3-hierarchy for layout only, React + SVG for rendering.**
   React owns the DOM; d3-hierarchy only computes positions.

## Decision

Option 3, with these rules:

- **The search records itself.** `buildSearchTree` (pure, in `src/domain/ai`) runs the same
  alpha-beta search and records the positions it visits, including pruned branches and whether each
  score is exact or only a bound. It uses no cache, so the tree is the real search.
- **Depth limit with lazy expansion.** Only two levels are sent at first; deeper levels are still
  searched, so every score is real. Opening a node loads two more levels by re-searching that node
  with the same alpha-beta window it had, which reproduces exactly the subtree the full search saw.
- **Computed in the worker**, with the time measured there.
- **Only visible nodes are drawn**: nodes and links outside the viewport (plus a margin) are
  skipped, except the focused node.
- **Accessible as an ARIA tree**: `role="tree"` with flat `treeitem`s that carry `aria-level`,
  `aria-posinset`, `aria-setsize` and `aria-expanded`; roving tabindex; the tree keyboard pattern.
  Each node's accessible name is the move and outcome in words ("O plays top right, draw, best
  line"); the short visual labels (W3, D) sit in a separate decorative layer.
- **Loaded on demand**: the panel, d3-hierarchy and the tree view are a separate chunk loaded the
  first time Insight is opened, so they cost nothing on the first page load.

## Consequences

- Opening a deep node costs one worker round trip, which takes a few milliseconds.
- The full `/insight` page arrives with routing in Phase 7. It reuses this panel.
- Culling relies on the layout being cheap to compute for the visible part; collapsing subtrees
  keeps the laid-out set small.
