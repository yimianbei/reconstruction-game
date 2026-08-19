# AGENTS.md

These instructions apply to the entire `reconstruction-game` repository.

## Project goal

Build a mathematically correct educational MVP for reconstructing a finite simple undirected graph from its unlabeled vertex deck. Read `SPEC.md` before making architectural or gameplay changes.

## Scope guardrails

- Use plain HTML, CSS, and browser-native JavaScript ES modules.
- Use SVG for graph rendering.
- Do not add React, another UI framework, a backend, a database, or an external graph library.
- Avoid runtime dependencies and a build step unless the user explicitly changes the project constraints.
- Keep the hard graph-order limit at eight. Initial shipped puzzles use orders three through five.
- Prefer a small, complete MVP over optional features. Do not add accounts, persistence, scoring, timers, procedural generation, hints, or campaigns without a request.

## Mathematical correctness

- Model only finite simple undirected graphs. Reject loops, parallel edges, invalid vertex ids, and orders outside `0..8`.
- Treat vertex ids as temporary implementation details, never as mathematical labels.
- Preserve multiplicity in vertex decks. A deck of an `n`-vertex graph has exactly `n` cards, including repeated isomorphism classes.
- Decide graph isomorphism with the exact canonical-signature algorithm specified in `SPEC.md`. Do not substitute layout, degree sequence, hashes, or other incomplete invariants.
- Decide a win by equality of the two deck multisets. Do not replace this with direct candidate/target isomorphism, even if those tests agree for current puzzles.
- Keep a straightforward brute-force canonicalizer as the reference implementation through order eight. Any optimization must be proven equivalent with tests.
- Derive decks and target signatures from graph data; do not duplicate them as manually maintained puzzle truth.

## Module boundaries

- Put graph representation and operations, canonicalization, and deck logic under `src/graph/`.
- Mathematical modules must not access the DOM or import from `src/ui/`, `src/game/`, or `src/puzzles/`.
- Put curated declarative puzzle records under `src/puzzles/`.
- Keep public localized UI copy under `src/ui/strings/`; curated puzzle records must not be used as public puzzle titles or teaching notes.
- Put game state and actions under `src/game/`; keep SVG and DOM manipulation out of this layer.
- Keep onboarding state independent of curated puzzle data and normal game state.
- Put layouts and rendering under `src/ui/`. UI code calls core math APIs and never reimplements graph comparison.
- Keep `src/main.js` limited to composition and startup.
- Keep graph values encapsulated or immutable at module boundaries so UI code cannot violate invariants.

## JavaScript conventions

- Use ES modules with explicit named exports where practical.
- Use clear domain names: `vertex`, `edge`, `card`, `deck`, `canonicalSignature`; avoid unexplained abbreviations.
- Normalize undirected edges consistently with the smaller endpoint first.
- Prefer pure functions for canonicalization, deletion, deck construction, layouts, and comparisons.
- Validate at public boundaries and throw actionable `TypeError` or `RangeError` messages for programmer/data errors.
- Document the adjacency-bit order and permutation convention next to the canonicalization code.
- Do not rely on object property order, locale-dependent sorting, SVG/DOM order, or random layouts for mathematical results.
- Keep comments focused on invariants, mathematical reasoning, and non-obvious choices.

## UI and accessibility

- Use SVG elements for graph edges and vertices; draw edges before vertices.
- Keep SVG coordinates out of graph-domain objects.
- Use deterministic layouts so tests and screenshots are repeatable.
- Do not show internal vertex ids on deck cards as if they were labels.
- Make controls keyboard usable and provide visible focus states and accessible names.
- Do not communicate success, failure, selection, or multiplicity by color alone.
- Preserve usability on narrow screens and at browser zoom.
- Keep animations presentation-only; they must never trigger or determine mathematical, tutorial, or game-state transitions.
- Preserve `prefers-reduced-motion` behavior without removing meaningful final, focus, or selection states.

## Testing expectations

- Add or update tests with every mathematical behavior change.
- Test invariants and boundary orders, not only shipped puzzle sizes.
- Include relabeling tests for canonical signatures and deck signatures.
- Include explicit multiplicity cases and negative comparisons between non-matching decks.
- Whenever fixing a mathematical bug, first add the smallest regression test that demonstrates it.
- Keep core tests deterministic and independent of the DOM.
- Run the relevant test page/suite after changes and report what was run. Never claim tests passed without running them.

## Change discipline

- Preserve the dependency direction and proposed layout in `SPEC.md`, or update the specification in the same change when a deliberate architectural decision changes it.
- Keep puzzle data reviewable as normalized edge lists with stable ids and concise teaching notes.
- Do not mix broad visual refactors with mathematical changes when they can be separated.
- Do not commit generated artifacts, dependency directories, editor state, or temporary screenshots.
- Keep public puzzle titles and teaching notes free of hidden graph names or other answer leakage.
- Avoid silently expanding the supported mathematical domain or product scope.

## Definition of done

A change is done when it respects the scope and module boundaries, mathematical edge cases have focused tests, relevant tests have actually run, and user-visible behavior remains accessible and usable without a network connection.
