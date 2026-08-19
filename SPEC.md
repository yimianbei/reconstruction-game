# Reconstruction — MVP Specification

## 1. Purpose

Reconstruction is a small educational puzzle game about the vertex reconstruction problem for finite simple undirected graphs.

For a target graph \(G\) with \(n\) vertices, the player sees its unlabeled vertex deck

\[
D(G) = \{G-v : v \in V(G)\},
\]

including repeated isomorphism classes. The player edits a candidate graph \(H\). A solution is accepted exactly when \(D(H)=D(G)\) as multisets of unlabeled graphs.

The target graph itself is never needed for the win comparison except to create its deck. In particular, the rule is deck equality, not a direct test that \(H\) and \(G\) are isomorphic.

## 2. Scope

### v0.2 release

- A Chinese-first public interface.
- A five-scene onboarding tutorial covering vertex, edge, graph, Card, and reconstruction concepts.
- Six curated puzzles whose target graphs have 3–5 vertices.
- One puzzle at a time, with previous/next navigation.
- A candidate-focused SVG editor with a secondary Cards tray containing every target-deck card.
- Add or remove an edge by selecting/clicking a pair of vertices.
- Reset the candidate and check the proposed reconstruction.
- Clear textual success, mismatch, selection, and focus states.
- Responsive desktop, tablet, and mobile layouts, including a horizontally scrollable Cards tray on narrow screens.
- Short presentation-only animations with `prefers-reduced-motion` support.

### Engine limit

All mathematical modules must work correctly for graphs with 0–8 vertices, even though the initial puzzle set uses only 3–5. Supporting 0–2 vertices in the pure model makes vertex deletion total and easy to test; those orders are not playable puzzles.

### Not in the MVP

- A backend, accounts, persistence, analytics, or a database.
- Network access or multiplayer play.
- Procedural puzzle generation in the UI.
- Graphs above eight vertices.
- Directed graphs, loops, parallel edges, weights, or labels as mathematical data.
- Drag-created vertices or changing the candidate's vertex count.
- A general-purpose graph editor.
- Hints, scoring, timers, campaigns, or an exhaustive reconstruction-conjecture explorer.

## 3. Mathematical rules

### 3.1 Graph model

A graph is finite, simple, and undirected. Internally its temporary vertex identifiers are integers `0` through `n - 1`. These identifiers are implementation handles only; they have no mathematical meaning.

Required invariants:

- `0 <= n <= 8`.
- Every edge is an unordered pair of distinct in-range vertices.
- An edge occurs at most once.
- Equality of stored vertex identifiers is not used as unlabeled graph equality.

An edge should have one normalized representation, with the smaller endpoint first. Public graph operations validate their inputs and preserve the invariants.

### 3.2 Vertex deletion

Deleting vertex `v` removes `v` and every incident edge, then relabels the remaining implementation identifiers contiguously from `0`. The result has `n - 1` vertices.

The vertex deck contains one card for each original vertex. It therefore always has exactly `n` cards. Isomorphic cards are retained separately; multiplicity is part of the puzzle data and part of the comparison.

### 3.3 Unlabeled isomorphism and canonical signatures

Because the hard limit is eight vertices, the MVP uses an exact, transparent brute-force canonical form rather than graph heuristics or an external library.

For a graph of order `n`:

1. Enumerate every permutation of its `n` vertices.
2. For each permutation, encode the upper triangle of the permuted adjacency matrix in a documented, fixed pair order.
3. Choose the lexicographically smallest bit string.
4. Prefix the order, producing a signature such as `n:bits`.

Two supported graphs are isomorphic if and only if their canonical signatures match. The order prefix is required, including for empty bit strings.

At the maximum order, canonicalization examines at most `8! = 40,320` permutations. This is appropriate for an educational MVP. Results may be memoized by a labeled adjacency encoding, but caching must not change behavior.

### 3.4 Deck equality

To compute a deck signature:

1. Delete each vertex once.
2. Canonicalize every resulting card independently.
3. Sort the `n` card signatures lexicographically.
4. Compare the sorted arrays element by element (or serialize them unambiguously).

Sorting retains duplicates and makes the deck a multiset rather than a set. A candidate wins exactly when its deck signature equals the target deck signature.

### 3.5 Display versus identity

SVG coordinates, colors, DOM order, card order, and visible vertex positions never participate in graph identity. The UI may choose deterministic layouts for readability. Cards may be grouped or annotated by multiplicity later, but the first release should render all copies so repeated cards are explicit.

## 4. Game rules and interaction

### 4.1 Onboarding

The application opens with five scenes in this order: vertex, edge, graph, Card, and reconstruction. The first scene shows one vertex. The edge scene introduces the second vertex and requires the player to select two distinct vertices before continuing. The Card scene demonstrates valid vertex deletion. Completing the reconstruction scene with **开始重构** opens the first curated puzzle.

The onboarding state and illustrative graphs are independent of curated puzzle data and normal game state.

### 4.2 Puzzle play

1. Loading a puzzle fixes `n` from the target graph.
2. The game displays all `n` vertex-deleted cards without meaningful vertex labels.
3. The candidate starts as the edgeless graph on `n` displayed vertices unless a puzzle explicitly supplies a documented initial candidate.
4. The player toggles candidate edges. Loops and duplicate edges cannot be created.
5. **Check** computes the candidate deck through the same pure deck logic used for the target.
6. Matching deck multisets produce success. A mismatch leaves the graph editable and gives neutral feedback without revealing the target.
7. **Reset** restores the puzzle's initial candidate.

The first release does not require the player to reproduce a particular drawing or labeling. Any candidate satisfying the deck rule is accepted.

## 5. Architecture

The project is a static site using plain HTML, CSS, and browser-native JavaScript ES modules. It has no runtime dependencies and no build step. Mathematical code must not import DOM, SVG, CSS, or game-controller modules.

### 5.1 Layers

#### Mathematical core (`src/graph/`)

- Owns graph representation and invariant-preserving operations.
- Performs vertex deletion.
- Computes exact canonical signatures and isomorphism.
- Builds and compares vertex decks with multiplicity.
- Is deterministic and side-effect free at its public comparison boundaries.

#### Puzzle data (`src/puzzles/`)

- Stores curated targets as small declarative records: stable id, internal review metadata, vertex count, and normalized edge list.
- Does not store hand-authored deck signatures; decks are derived by the core to avoid duplicated mathematical truth.
- Validates puzzle records when they are loaded.
- Does not supply public puzzle titles or teaching notes; localized display copy is keyed separately under `src/ui/strings/`.

#### Game/application state (`src/game/`)

- Owns the selected puzzle, candidate graph, status, and user actions.
- Calls the graph core to check a candidate.
- Contains no SVG geometry or direct DOM queries.

#### Onboarding (`src/onboarding/`)

- Owns the pure tutorial scene state and transition rules.
- Does not import curated puzzles, game state, DOM, CSS, or animation timing.
- May be consumed by a tutorial UI that uses independent illustrative graphs.

#### UI (`src/ui/`)

- Renders graphs into SVG from graph data plus layout data.
- Converts pointer/keyboard actions into game actions.
- Renders the candidate-focused gameplay stage, Cards tray, controls, instructions, and status.
- Never implements its own isomorphism or deck comparison.
- Renders the onboarding scenes separately from the shipped puzzle UI.
- Owns localized public copy under `src/ui/strings/`.
- Keeps edge, selection, Card-entry, and success animations presentation-only and disables them under `prefers-reduced-motion`.

#### Entry point (`src/main.js`)

- Locates required DOM roots and composes the tutorial and game/controller.
- Starts the initial puzzle only after the tutorial completes.

### 5.2 Dependency direction

Dependencies flow inward:

```text
index.html / styles
        |
        v
     main.js
        |
   +----+-----+
   v          v
 game/       ui/
   |          |
   +----+-----+
        v
      graph/

puzzles/ --> graph/ (construction and validation only)
```

`graph/` imports no outer layer. `ui/` may read graph values for rendering but cannot mutate graph internals.

### 5.3 State shape

The application state should be small and explicit:

```js
{
  puzzleId,
  targetGraph,
  targetDeck,
  candidateGraph,
  status // "editing" | "success" | "mismatch"
}
```

Derived signatures need not be exposed to the UI. State changes occur through named actions such as `toggleEdge`, `resetCandidate`, `checkCandidate`, and `loadPuzzle`.

### 5.4 Rendering

- Use SVG elements for vertices and edges.
- Keep layout functions separate from SVG element creation.
- Use a deterministic circular layout initially; it is sufficient for orders up to eight and makes display independent of stored labels.
- Draw edges before vertices so vertices remain legible.
- Candidate vertices must be keyboard reachable, and edge controls must not depend solely on color.
- Give every deck card an accessible name such as “Card 2 of 5”; do not expose temporary mathematical labels as clues.
- The candidate graph is the dominant normal-game surface; target Cards remain separately visible in a secondary tray.
- The UI must remain usable at narrow viewport widths without page-level horizontal scrolling. The Cards tray may scroll horizontally while retaining one visible card per deck entry.
- Animations never trigger or determine graph edits, checks, navigation, or tutorial progress.
- All meaningful final states remain visible when reduced motion is requested.

## 6. Current file structure

```text
reconstruction-game/
├── AGENTS.md
├── README.md
├── SPEC.md
├── index.html
├── package.json
├── styles/
│   └── main.css
├── src/
│   ├── main.js
│   ├── onboarding/
│   │   └── tutorial.js
│   ├── graph/
│   │   ├── graph.js
│   │   ├── canonical.js
│   │   └── deck.js
│   ├── puzzles/
│   │   └── puzzles.js
│   ├── game/
│   │   ├── state.js
│   │   └── controller.js
│   └── ui/
│       ├── layout.js
│       ├── graph-svg.js
│       ├── presentation.js
│       ├── tutorial-view.js
│       ├── strings/
│       │   └── zh-CN.js
│       └── view.js
└── tests/
    ├── game/
    ├── graph/
    ├── onboarding/
    ├── puzzles/
    └── ui/
```

The automated suite uses Node's built-in test runner. Production remains a no-dependency, no-build static site.

## 7. Correctness and verification

The mathematical core is the highest-priority test target.

Minimum test coverage:

- Graph construction accepts all valid orders from 0–8 and rejects invalid endpoints, loops, and duplicate/non-normalized inputs as defined by the API.
- Edge toggling preserves simplicity and undirected behavior.
- Deleting every possible vertex produces the correct order and incident-edge removal.
- Canonical signatures are unchanged by many/all relabelings for representative graphs.
- Known non-isomorphic graphs of the same order have different signatures.
- Empty and complete graphs are handled at boundary orders.
- A deck has exactly `n` cards of order `n - 1`.
- Duplicate cards remain duplicate entries.
- Deck signatures are invariant under relabeling of the source graph.
- Known small examples have independently specified expected card multiplicities.
- Candidate checking accepts relabeled reconstructions and rejects same-order graphs with different decks.

For orders used by shipped puzzles, an optional exhaustive test may enumerate labeled edge sets, group them by canonical signature, and cross-check deck behavior. Such tests belong outside runtime UI code.

## 8. Performance expectations

- Interactions should feel immediate for first-release orders 3–5.
- The core must remain correct through order eight; canonicalization can be cached if interactive checks become slow.
- Do not add a more complex canonical-labeling algorithm without measured need and focused equivalence tests against the brute-force reference.
- Deck computation should be performed on puzzle load and on explicit candidate checks, not on every pointer movement or SVG render.

## 9. Error handling

- Invalid graph or puzzle data fails loudly with actionable errors during development.
- User actions that would create an invalid graph are prevented by the UI and still rejected by the core if they reach it.
- Missing DOM roots are startup errors, not silent no-ops.
- A malformed puzzle must not enter playable state.

## 10. v0.2 release criteria

The v0.2 release is complete when:

- Six curated puzzles across orders 3, 4, and 5 are playable after the five-scene onboarding.
- The visible deck and candidate checks follow the exact rules above, including multiplicities.
- Pure mathematical tests pass for supported boundary orders and representative isomorphism cases.
- The entire game runs as static files in a modern browser using ES modules.
- It has no external graph library, backend, database, framework, or required network call.
