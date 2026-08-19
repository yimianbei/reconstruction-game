import test from "node:test";
import assert from "node:assert/strict";

import { canonicalSignature, areIsomorphic } from "../../src/graph/canonical.js";
import {
  generateDeck,
  deckSignature,
  decksAreEquivalent,
} from "../../src/graph/deck.js";
import { Graph } from "../../src/graph/graph.js";

function graphFromEdges(order, edges) {
  const graph = new Graph(order);

  for (const [u, v] of edges) {
    graph.addEdge(u, v);
  }

  return graph;
}

function relabelGraph(graph, oldToNew) {
  const relabeled = new Graph(graph.vertexCount());

  for (let u = 0; u < graph.vertexCount(); u += 1) {
    for (let v = u + 1; v < graph.vertexCount(); v += 1) {
      if (graph.hasEdge(u, v)) {
        relabeled.addEdge(oldToNew[u], oldToNew[v]);
      }
    }
  }

  return relabeled;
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

function uniqueEntries(sortedValues) {
  return sortedValues.filter(
    (value, index) => index === 0 || value !== sortedValues[index - 1],
  );
}

const K2_SIGNATURE = "2:1";
const TWO_ISOLATES_SIGNATURE = "2:0";
const P3_SIGNATURE = "3:011";
const EDGE_AND_ISOLATE_SIGNATURE = "3:001";
const THREE_ISOLATES_SIGNATURE = "3:000";

const P3_EDGES = [[0, 1], [1, 2]];
const P4_EDGES = [[0, 1], [1, 2], [2, 3]];
const C4_EDGES = [[0, 1], [1, 2], [2, 3], [3, 0]];
const STAR_EDGES = [[0, 1], [0, 2], [0, 3]];

test("generateDeck gives P3 the cards K2, K2, and two isolates", () => {
  const path = graphFromEdges(3, P3_EDGES);
  const deck = generateDeck(path);
  const k2 = graphFromEdges(2, [[0, 1]]);
  const twoIsolates = new Graph(2);

  assert.equal(deck.length, 3);
  assert.equal(deck.filter((card) => areIsomorphic(card, k2)).length, 2);
  assert.equal(deck.filter((card) => areIsomorphic(card, twoIsolates)).length, 1);
  assert.deepEqual(deckSignature(path), [
    TWO_ISOLATES_SIGNATURE,
    K2_SIGNATURE,
    K2_SIGNATURE,
  ]);
});

test("P4 deck has two P3 cards and two edge-plus-isolate cards", () => {
  const path = graphFromEdges(4, P4_EDGES);

  assert.deepEqual(deckSignature(path), [
    EDGE_AND_ISOLATE_SIGNATURE,
    EDGE_AND_ISOLATE_SIGNATURE,
    P3_SIGNATURE,
    P3_SIGNATURE,
  ]);
});

test("C4 deck retains all four P3 cards", () => {
  const cycle = graphFromEdges(4, C4_EDGES);

  assert.deepEqual(deckSignature(cycle), [
    P3_SIGNATURE,
    P3_SIGNATURE,
    P3_SIGNATURE,
    P3_SIGNATURE,
  ]);
});

test("K1,3 deck has one three-isolate card and three P3 cards", () => {
  const star = graphFromEdges(4, STAR_EDGES);

  assert.deepEqual(deckSignature(star), [
    THREE_ISOLATES_SIGNATURE,
    P3_SIGNATURE,
    P3_SIGNATURE,
    P3_SIGNATURE,
  ]);
});

test("deckSignature preserves multiplicity rather than collapsing to a set", () => {
  const pathSignature = deckSignature(graphFromEdges(4, P4_EDGES));
  const wrongMultiplicities = [
    EDGE_AND_ISOLATE_SIGNATURE,
    P3_SIGNATURE,
    P3_SIGNATURE,
    P3_SIGNATURE,
  ];

  assert.deepEqual(
    uniqueEntries(pathSignature),
    uniqueEntries(wrongMultiplicities),
  );
  assert.notDeepEqual(pathSignature, wrongMultiplicities);
  assert.equal(pathSignature.length, 4);
});

test("P4 deck signatures and comparisons are invariant under relabeling", () => {
  const path = graphFromEdges(4, P4_EDGES);
  const relabeledPath = relabelGraph(path, [2, 0, 3, 1]);

  assert.deepEqual(deckSignature(path), deckSignature(relabeledPath));
  assert.equal(decksAreEquivalent(path, relabeledPath), true);
});

test("C4 deck signatures and comparisons are invariant under relabeling", () => {
  const cycle = graphFromEdges(4, C4_EDGES);
  const relabeledCycle = relabelGraph(cycle, [3, 1, 0, 2]);

  assert.deepEqual(deckSignature(cycle), deckSignature(relabeledCycle));
  assert.equal(decksAreEquivalent(cycle, relabeledCycle), true);
});

test("deck comparison rejects P4 versus K1,3", () => {
  const path = graphFromEdges(4, P4_EDGES);
  const star = graphFromEdges(4, STAR_EDGES);

  assert.equal(decksAreEquivalent(path, star), false);
});

test("deck comparison rejects P4 versus C4", () => {
  const path = graphFromEdges(4, P4_EDGES);
  const cycle = graphFromEdges(4, C4_EDGES);

  assert.equal(decksAreEquivalent(path, cycle), false);
});

test("deck comparison rejects graphs of different orders", () => {
  const pathOnThree = graphFromEdges(3, P3_EDGES);
  const pathOnFour = graphFromEdges(4, P4_EDGES);

  assert.equal(decksAreEquivalent(pathOnThree, pathOnFour), false);
});

test("zero- and one-vertex graphs have the correct boundary decks", () => {
  const zeroVertexGraph = new Graph(0);
  const oneVertexGraph = new Graph(1);
  const oneVertexDeck = generateDeck(oneVertexGraph);

  assert.deepEqual(generateDeck(zeroVertexGraph), []);
  assert.deepEqual(deckSignature(zeroVertexGraph), []);
  assert.equal(oneVertexDeck.length, 1);
  assert.equal(oneVertexDeck[0].vertexCount(), 0);
  assert.equal(canonicalSignature(oneVertexDeck[0]), "0:");
  assert.deepEqual(deckSignature(oneVertexGraph), ["0:"]);
});

test("every generated deck has n cards of order n - 1", () => {
  const testedGraphs = [
    new Graph(1),
    graphFromEdges(3, P3_EDGES),
    graphFromEdges(4, P4_EDGES),
    graphFromEdges(4, C4_EDGES),
    graphFromEdges(4, STAR_EDGES),
    new Graph(8),
  ];

  for (const graph of testedGraphs) {
    const deck = generateDeck(graph);
    assert.equal(deck.length, graph.vertexCount());

    for (const card of deck) {
      assert.equal(card.vertexCount(), graph.vertexCount() - 1);
    }
  }
});

test("deck operations do not mutate source graphs", () => {
  const graphA = graphFromEdges(4, P4_EDGES);
  const graphB = relabelGraph(graphA, [2, 0, 3, 1]);
  const beforeA = edgeList(graphA);
  const beforeB = edgeList(graphB);

  const deck = generateDeck(graphA);
  deckSignature(graphA);
  decksAreEquivalent(graphA, graphB);

  assert.deepEqual(edgeList(graphA), beforeA);
  assert.deepEqual(edgeList(graphB), beforeB);

  deck[0].removeEdge(0, 1);
  assert.deepEqual(edgeList(graphA), beforeA);
});

test("deck APIs reject non-Graph inputs", () => {
  assert.throws(() => generateDeck(null), TypeError);
  assert.throws(() => deckSignature({ vertexCount: () => 0 }), TypeError);
  assert.throws(() => decksAreEquivalent(new Graph(0), null), TypeError);
  assert.throws(() => decksAreEquivalent(null, new Graph(0)), TypeError);
});
