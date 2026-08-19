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

function graphSnapshot(graph) {
  return {
    vertexCount: graph.vertexCount(),
    edgeCount: graph.edgeCount(),
    edges: edgeList(graph),
  };
}

function relabelGraph(graph, oldToNew) {
  const relabeled = new Graph(graph.vertexCount());

  for (const [u, v] of edgeList(graph)) {
    relabeled.addEdge(oldToNew[u], oldToNew[v]);
  }

  return relabeled;
}

function sortedDegreeSequence(graph) {
  const degrees = [];

  for (let vertex = 0; vertex < graph.vertexCount(); vertex += 1) {
    degrees.push(graph.degree(vertex));
  }

  return degrees.sort((a, b) => a - b);
}

function* permutations(values, start = 0) {
  if (start === values.length) {
    yield [...values];
    return;
  }

  for (let index = start; index < values.length; index += 1) {
    [values[start], values[index]] = [values[index], values[start]];
    yield* permutations(values, start + 1);
    [values[start], values[index]] = [values[index], values[start]];
  }
}

function enumerateLabeledGraphs(order) {
  const possibleEdges = [];

  for (let u = 0; u < order; u += 1) {
    for (let v = u + 1; v < order; v += 1) {
      possibleEdges.push([u, v]);
    }
  }

  const graphs = [];
  const graphCount = 2 ** possibleEdges.length;

  for (let edgeMask = 0; edgeMask < graphCount; edgeMask += 1) {
    const graph = new Graph(order);

    possibleEdges.forEach(([u, v], bit) => {
      if ((edgeMask & (1 << bit)) !== 0) {
        graph.addEdge(u, v);
      }
    });

    graphs.push(graph);
  }

  return graphs;
}

const REPRESENTATIVE_GRAPHS = [
  {
    name: "P4",
    graph: graphFromEdges(4, [[0, 1], [1, 2], [2, 3]]),
  },
  {
    name: "K1,3",
    graph: graphFromEdges(4, [[0, 1], [0, 2], [0, 3]]),
  },
  {
    name: "C4",
    graph: graphFromEdges(4, [[0, 1], [1, 2], [2, 3], [3, 0]]),
  },
  {
    // The paw is a triangle with one pendant vertex.
    name: "paw",
    graph: graphFromEdges(4, [[0, 1], [1, 2], [2, 0], [0, 3]]),
  },
];

const ORDER_FOUR_PERMUTATIONS = [...permutations([0, 1, 2, 3])];

test("edge insertion order and endpoint orientation do not affect signatures", () => {
  const graphA = graphFromEdges(4, [
    [0, 3],
    [2, 1],
    [0, 1],
    [2, 3],
  ]);
  const graphB = graphFromEdges(4, [
    [1, 2],
    [3, 0],
    [3, 2],
    [1, 0],
  ]);

  assert.deepEqual(edgeList(graphA), edgeList(graphB));
  assert.equal(canonicalSignature(graphA), canonicalSignature(graphB));
  assert.deepEqual(deckSignature(graphA), deckSignature(graphB));
  assert.equal(areIsomorphic(graphA, graphB), true);
  assert.equal(decksAreEquivalent(graphA, graphB), true);
});

test("all relabelings of P4, K1,3, C4, and the paw preserve both signatures", () => {
  for (const { name, graph } of REPRESENTATIVE_GRAPHS) {
    const expectedCanonicalSignature = canonicalSignature(graph);
    const expectedDeckSignature = deckSignature(graph);
    let relabelingCount = 0;

    for (const relabeling of ORDER_FOUR_PERMUTATIONS) {
      const relabeled = relabelGraph(graph, relabeling);
      assert.equal(
        canonicalSignature(relabeled),
        expectedCanonicalSignature,
        `${name} canonical signature changed under ${relabeling}`,
      );
      assert.deepEqual(
        deckSignature(relabeled),
        expectedDeckSignature,
        `${name} deck signature changed under ${relabeling}`,
      );
      relabelingCount += 1;
    }

    assert.equal(relabelingCount, 24);
  }
});

test("exact canonicalization distinguishes equal coarse invariants", () => {
  // P5 is connected; K3 + K2 is disconnected. Both have order 5, size 4,
  // and sorted degree sequence [1, 1, 2, 2, 2].
  const pathOnFive = graphFromEdges(5, [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
  ]);
  const triangleAndEdge = graphFromEdges(5, [
    [0, 1],
    [1, 2],
    [2, 0],
    [3, 4],
  ]);

  assert.equal(pathOnFive.vertexCount(), triangleAndEdge.vertexCount());
  assert.equal(pathOnFive.edgeCount(), triangleAndEdge.edgeCount());
  assert.deepEqual(sortedDegreeSequence(pathOnFive), [1, 1, 2, 2, 2]);
  assert.deepEqual(
    sortedDegreeSequence(pathOnFive),
    sortedDegreeSequence(triangleAndEdge),
  );
  assert.notEqual(
    canonicalSignature(pathOnFive),
    canonicalSignature(triangleAndEdge),
  );
  assert.equal(areIsomorphic(pathOnFive, triangleAndEdge), false);
});

test("deleteVertex removes incident edges and relabels below and above the gap", () => {
  const graph = graphFromEdges(5, [
    [0, 1],
    [0, 3],
    [3, 4],
    [1, 2],
    [2, 4],
  ]);
  const before = graphSnapshot(graph);

  const deleted = graph.deleteVertex(2);

  assert.deepEqual(graphSnapshot(deleted), {
    vertexCount: 4,
    edgeCount: 3,
    edges: [[0, 1], [0, 2], [2, 3]],
  });
  assert.deepEqual(graphSnapshot(graph), before);
});

test("all 64 labeled order-4 graphs agree between canonical groups and isomorphism", () => {
  const graphs = enumerateLabeledGraphs(4);
  const signatures = graphs.map((graph) => canonicalSignature(graph));
  const canonicalGroups = new Map();

  signatures.forEach((signature, index) => {
    const group = canonicalGroups.get(signature) ?? [];
    group.push(index);
    canonicalGroups.set(signature, group);
  });

  assert.equal(graphs.length, 64);
  assert.equal(canonicalGroups.size, 11);

  for (let first = 0; first < graphs.length; first += 1) {
    for (let second = first; second < graphs.length; second += 1) {
      assert.equal(
        areIsomorphic(graphs[first], graphs[second]),
        signatures[first] === signatures[second],
        `canonical/isomorphism disagreement for labeled graphs ${first} and ${second}`,
      );
    }
  }

  for (let graphIndex = 0; graphIndex < graphs.length; graphIndex += 1) {
    for (const relabeling of ORDER_FOUR_PERMUTATIONS) {
      assert.equal(
        canonicalSignature(relabelGraph(graphs[graphIndex], relabeling)),
        signatures[graphIndex],
        `labeled graph ${graphIndex} changed canonical group under ${relabeling}`,
      );
    }
  }
});

test("all 64 labeled order-4 graphs have structurally valid, relabeling-invariant decks", () => {
  const graphs = enumerateLabeledGraphs(4);

  for (let graphIndex = 0; graphIndex < graphs.length; graphIndex += 1) {
    const graph = graphs[graphIndex];
    const deck = generateDeck(graph);
    const expectedDeckSignature = deckSignature(graph);

    assert.equal(deck.length, 4);
    assert.equal(expectedDeckSignature.length, 4);

    for (const card of deck) {
      assert.equal(card.vertexCount(), 3);
    }

    for (const relabeling of ORDER_FOUR_PERMUTATIONS) {
      assert.deepEqual(
        deckSignature(relabelGraph(graph, relabeling)),
        expectedDeckSignature,
        `labeled graph ${graphIndex} changed deck under ${relabeling}`,
      );
    }
  }
});

test("all canonical and deck operations preserve source order and edges", () => {
  const graphA = graphFromEdges(5, [
    [0, 1],
    [0, 3],
    [1, 2],
    [1, 4],
    [2, 3],
  ]);
  const graphB = relabelGraph(graphA, [4, 2, 0, 3, 1]);
  const beforeA = graphSnapshot(graphA);
  const beforeB = graphSnapshot(graphB);

  canonicalSignature(graphA);
  areIsomorphic(graphA, graphB);
  generateDeck(graphA);
  deckSignature(graphA);
  decksAreEquivalent(graphA, graphB);

  assert.deepEqual(graphSnapshot(graphA), beforeA);
  assert.deepEqual(graphSnapshot(graphB), beforeB);
});
