import test from "node:test";
import assert from "node:assert/strict";

import { canonicalSignature } from "../../src/graph/canonical.js";
import { deckSignature, generateDeck } from "../../src/graph/deck.js";
import { Graph } from "../../src/graph/graph.js";
import {
  PUZZLES,
  createTargetGraph,
  getPuzzleById,
} from "../../src/puzzles/puzzles.js";

function graphFromEdges(vertexCount, edges) {
  const graph = new Graph(vertexCount);

  for (const [u, v] of edges) {
    graph.addEdge(u, v);
  }

  return graph;
}

function edgeList(graph) {
  const edges = [];

  for (let u = 0; u < graph.vertexCount(); u += 1) {
    for (let v = u + 1; v < graph.vertexCount(); v += 1) {
      if (graph.hasEdge(u, v)) {
        edges.push([u, v]);
      }
    }
  }

  return edges;
}

function sortedEdges(edges) {
  return edges
    .map((edge) => [...edge])
    .sort(([uA, vA], [uB, vB]) => uA - uB || vA - vB);
}

function compareStrings(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function expectedDeckSignature(cards) {
  return cards.map((card) => canonicalSignature(card)).sort(compareStrings);
}

function target(id) {
  return createTargetGraph(getPuzzleById(id));
}

test("the initial puzzle set has exactly the intended six levels in order", () => {
  assert.equal(PUZZLES.length, 6);
  assert.deepEqual(
    PUZZLES.map((puzzle) => puzzle.id),
    ["p3", "p4", "k1-3", "c4", "paw", "p5"],
  );
  assert.deepEqual(
    PUZZLES.map((puzzle) => puzzle.title),
    [
      "The First Reconstruction",
      "Repeated Cards",
      "The Star",
      "Symmetry",
      "A Triangle and a Tail",
      "A Longer Path",
    ],
  );
});

test("puzzle ids are unique and every declarative edge is normalized", () => {
  const ids = PUZZLES.map((puzzle) => puzzle.id);
  assert.equal(new Set(ids).size, ids.length);

  for (const puzzle of PUZZLES) {
    assert.equal(Number.isInteger(puzzle.vertexCount), true);
    assert.equal(puzzle.vertexCount >= 3 && puzzle.vertexCount <= 5, true);

    for (const [u, v] of puzzle.edges) {
      assert.equal(Number.isInteger(u), true);
      assert.equal(Number.isInteger(v), true);
      assert.equal(u < v, true);
      assert.equal(u >= 0 && v < puzzle.vertexCount, true);
    }
  }
});

test("every puzzle produces the declared graph exactly", () => {
  for (const puzzle of PUZZLES) {
    const graph = createTargetGraph(puzzle);

    assert.equal(graph instanceof Graph, true);
    assert.equal(graph.vertexCount(), puzzle.vertexCount);
    assert.equal(graph.edgeCount(), puzzle.edges.length);
    assert.deepEqual(edgeList(graph), sortedEdges(puzzle.edges));

    const deck = generateDeck(graph);
    assert.equal(deck.length, puzzle.vertexCount);
    assert.equal(
      deck.every((card) => card.vertexCount() === puzzle.vertexCount - 1),
      true,
    );
  }
});

test("getPuzzleById returns known puzzles and leaves unknown ids unresolved", () => {
  assert.equal(getPuzzleById("paw"), PUZZLES[4]);
  assert.equal(getPuzzleById("missing"), undefined);
  assert.throws(() => getPuzzleById(""), TypeError);
  assert.throws(() => getPuzzleById(null), TypeError);
});

test("target graph construction is fresh and independent of puzzle data", () => {
  const puzzle = getPuzzleById("p3");
  const first = createTargetGraph(puzzle);
  const second = createTargetGraph(puzzle);
  const originalEdges = puzzle.edges.map((edge) => [...edge]);

  assert.notEqual(first, second);
  first.removeEdge(0, 1);
  first.addEdge(0, 2);

  assert.deepEqual(edgeList(first), [[0, 2], [1, 2]]);
  assert.deepEqual(edgeList(second), [[0, 1], [1, 2]]);
  assert.deepEqual(puzzle.edges, originalEdges);
});

test("puzzle records are immutable data without derived mathematical values", () => {
  const allowedKeys = ["edges", "id", "teachingNote", "title", "vertexCount"];

  assert.equal(Object.isFrozen(PUZZLES), true);

  for (const puzzle of PUZZLES) {
    assert.deepEqual(Object.keys(puzzle).sort(), allowedKeys);
    assert.equal(Object.isFrozen(puzzle), true);
    assert.equal(Object.isFrozen(puzzle.edges), true);
    assert.equal(puzzle.edges.every((edge) => Object.isFrozen(edge)), true);
    assert.equal(
      Object.values(puzzle).some((value) => value instanceof Graph),
      false,
    );
  }
});

test("P3 target has deck K2 x2 and two isolates x1", () => {
  const k2 = graphFromEdges(2, [[0, 1]]);
  const twoIsolates = new Graph(2);

  assert.deepEqual(
    deckSignature(target("p3")),
    expectedDeckSignature([k2, k2, twoIsolates]),
  );
});

test("P4 target has deck P3 x2 and K2 + K1 x2", () => {
  const p3 = graphFromEdges(3, [[0, 1], [1, 2]]);
  const edgeAndIsolate = graphFromEdges(3, [[0, 1]]);

  assert.deepEqual(
    deckSignature(target("p4")),
    expectedDeckSignature([p3, p3, edgeAndIsolate, edgeAndIsolate]),
  );
});

test("K1,3 target has deck three isolates x1 and P3 x3", () => {
  const threeIsolates = new Graph(3);
  const p3 = graphFromEdges(3, [[0, 1], [1, 2]]);

  assert.deepEqual(
    deckSignature(target("k1-3")),
    expectedDeckSignature([threeIsolates, p3, p3, p3]),
  );
});

test("C4 target has deck P3 x4", () => {
  const p3 = graphFromEdges(3, [[0, 1], [1, 2]]);

  assert.deepEqual(
    deckSignature(target("c4")),
    expectedDeckSignature([p3, p3, p3, p3]),
  );
});

test("paw target independently has deck K3, P3 x2, and K2 + K1", () => {
  const k3 = graphFromEdges(3, [[0, 1], [0, 2], [1, 2]]);
  const p3 = graphFromEdges(3, [[0, 1], [1, 2]]);
  const edgeAndIsolate = graphFromEdges(3, [[0, 1]]);

  assert.deepEqual(
    deckSignature(target("paw")),
    expectedDeckSignature([k3, p3, p3, edgeAndIsolate]),
  );
});

test("P5 target has deck P4 x2, P3 + K1 x2, and 2K2 x1", () => {
  const p4 = graphFromEdges(4, [[0, 1], [1, 2], [2, 3]]);
  const p3AndIsolate = graphFromEdges(4, [[0, 1], [1, 2]]);
  const twoDisjointEdges = graphFromEdges(4, [[0, 1], [2, 3]]);

  assert.deepEqual(
    deckSignature(target("p5")),
    expectedDeckSignature([
      p4,
      p4,
      p3AndIsolate,
      p3AndIsolate,
      twoDisjointEdges,
    ]),
  );
});

test("createTargetGraph rejects malformed puzzle records with actionable errors", () => {
  const validPuzzle = {
    id: "test",
    title: "Test puzzle",
    teachingNote: "Used only to exercise validation.",
    vertexCount: 3,
    edges: [[0, 1]],
  };

  assert.throws(() => createTargetGraph(null), /puzzle record/);
  assert.throws(
    () => createTargetGraph({ ...validPuzzle, id: "" }),
    /puzzle\.id.*non-empty string/,
  );
  assert.throws(
    () => createTargetGraph({ ...validPuzzle, title: " " }),
    /puzzle\.title.*non-empty string/,
  );
  assert.throws(
    () => createTargetGraph({ ...validPuzzle, teachingNote: null }),
    /puzzle\.teachingNote.*non-empty string/,
  );
  assert.throws(
    () => createTargetGraph({ ...validPuzzle, vertexCount: 3.5 }),
    /vertexCount.*integer/,
  );
  assert.throws(
    () => createTargetGraph({ ...validPuzzle, vertexCount: 2 }),
    /vertexCount.*between 3 and 5/,
  );
  assert.throws(
    () => createTargetGraph({ ...validPuzzle, vertexCount: 6 }),
    /vertexCount.*between 3 and 5/,
  );
  assert.throws(
    () => createTargetGraph({ ...validPuzzle, edges: null }),
    /edges.*array/,
  );
  assert.throws(
    () => createTargetGraph({ ...validPuzzle, edges: [[0, 1, 2]] }),
    /two-endpoint array/,
  );
  assert.throws(
    () => createTargetGraph({ ...validPuzzle, edges: [[0, 1.5]] }),
    /endpoints.*integers/,
  );
  assert.throws(
    () => createTargetGraph({ ...validPuzzle, edges: [[0, 3]] }),
    /endpoints.*between 0 and 2/,
  );
  assert.throws(
    () => createTargetGraph({ ...validPuzzle, edges: [[1, 1]] }),
    /self-loop/,
  );
  assert.throws(
    () => createTargetGraph({ ...validPuzzle, edges: [[1, 0]] }),
    /smaller endpoint first/,
  );
  assert.throws(
    () => createTargetGraph({ ...validPuzzle, edges: [[0, 1], [0, 1]] }),
    /duplicates edge/,
  );
});
