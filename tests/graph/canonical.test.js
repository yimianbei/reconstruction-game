import test from "node:test";
import assert from "node:assert/strict";

import { canonicalSignature, areIsomorphic } from "../../src/graph/canonical.js";
import { Graph } from "../../src/graph/graph.js";

function graphFromEdges(order, edges) {
  const graph = new Graph(order);

  for (const [u, v] of edges) {
    graph.addEdge(u, v);
  }

  return graph;
}

function completeGraph(order) {
  const graph = new Graph(order);

  for (let u = 0; u < order; u += 1) {
    for (let v = u + 1; v < order; v += 1) {
      graph.addEdge(u, v);
    }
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

const P4_EDGES = [[0, 1], [1, 2], [2, 3]];
const C4_EDGES = [[0, 1], [1, 2], [2, 3], [3, 0]];

test("zero- and one-vertex signatures retain their order prefix", () => {
  assert.equal(canonicalSignature(new Graph(0)), "0:");
  assert.equal(canonicalSignature(new Graph(1)), "1:");
  assert.notEqual(canonicalSignature(new Graph(0)), canonicalSignature(new Graph(1)));
});

test("empty graph signatures use the required number of zero bits", () => {
  for (const order of [2, 4, 8]) {
    const bitCount = (order * (order - 1)) / 2;
    assert.equal(canonicalSignature(new Graph(order)), `${order}:${"0".repeat(bitCount)}`);
  }
});

test("complete graph signatures use the required number of one bits", () => {
  for (const order of [2, 4, 8]) {
    const bitCount = (order * (order - 1)) / 2;
    assert.equal(canonicalSignature(completeGraph(order)), `${order}:${"1".repeat(bitCount)}`);
  }
});

test("the strict upper-triangle pair order gives an auditable signature", () => {
  const oneEdge = graphFromEdges(4, [[0, 1]]);

  // The minimum relabeling places the single edge in the last pair, (2,3).
  assert.equal(canonicalSignature(oneEdge), "4:000001");
});

test("differently labeled copies of P4 have the same signature", () => {
  const path = graphFromEdges(4, P4_EDGES);
  const relabeledPath = relabelGraph(path, [2, 0, 3, 1]);

  assert.equal(canonicalSignature(path), canonicalSignature(relabeledPath));
  assert.equal(areIsomorphic(path, relabeledPath), true);
});

test("P4 and K1,3 are not isomorphic", () => {
  const path = graphFromEdges(4, P4_EDGES);
  const star = graphFromEdges(4, [[0, 1], [0, 2], [0, 3]]);

  assert.equal(path.edgeCount(), star.edgeCount());
  assert.equal(areIsomorphic(path, star), false);
  assert.notEqual(canonicalSignature(path), canonicalSignature(star));
});

test("differently labeled copies of C4 are isomorphic", () => {
  const cycle = graphFromEdges(4, C4_EDGES);
  const relabeledCycle = relabelGraph(cycle, [3, 1, 0, 2]);

  assert.equal(areIsomorphic(cycle, relabeledCycle), true);
  assert.equal(canonicalSignature(cycle), canonicalSignature(relabeledCycle));
});

test("differently labeled copies of K4 are isomorphic", () => {
  const complete = completeGraph(4);
  const relabeledComplete = relabelGraph(complete, [2, 0, 3, 1]);

  assert.equal(areIsomorphic(complete, relabeledComplete), true);
  assert.equal(canonicalSignature(complete), canonicalSignature(relabeledComplete));
});

test("graphs with different vertex counts are not isomorphic", () => {
  const pathOnThree = graphFromEdges(3, [[0, 1], [1, 2]]);
  const pathOnFour = graphFromEdges(4, P4_EDGES);

  assert.equal(areIsomorphic(pathOnThree, pathOnFour), false);
});

test("same-order graphs with different edge counts are not isomorphic", () => {
  const path = graphFromEdges(4, P4_EDGES);
  const cycle = graphFromEdges(4, C4_EDGES);

  assert.equal(areIsomorphic(path, cycle), false);
});

test("same-order, same-size graphs with different degree sequences are not isomorphic", () => {
  const path = graphFromEdges(4, P4_EDGES);
  const star = graphFromEdges(4, [[0, 1], [0, 2], [0, 3]]);

  assert.equal(path.vertexCount(), star.vertexCount());
  assert.equal(path.edgeCount(), star.edgeCount());
  assert.deepEqual([0, 1, 2, 3].map((v) => path.degree(v)).sort(), [1, 1, 2, 2]);
  assert.deepEqual([0, 1, 2, 3].map((v) => star.degree(v)).sort(), [1, 1, 1, 3]);
  assert.equal(areIsomorphic(path, star), false);
});

test("canonical signatures survive several nontrivial relabelings", () => {
  const graph = graphFromEdges(5, [[0, 1], [0, 3], [1, 2], [1, 4], [2, 3]]);
  const expected = canonicalSignature(graph);

  for (const relabeling of [
    [4, 2, 0, 3, 1],
    [1, 3, 4, 0, 2],
    [2, 0, 3, 1, 4],
    [3, 4, 1, 2, 0],
  ]) {
    assert.equal(canonicalSignature(relabelGraph(graph, relabeling)), expected);
  }
});

test("every one of the 4! relabelings of P4 has one canonical signature", () => {
  const path = graphFromEdges(4, P4_EDGES);
  const expected = canonicalSignature(path);
  let relabelingCount = 0;

  for (const relabeling of permutations([0, 1, 2, 3])) {
    const relabeledPath = relabelGraph(path, relabeling);
    assert.equal(canonicalSignature(relabeledPath), expected);
    relabelingCount += 1;
  }

  assert.equal(relabelingCount, 24);
});

test("canonicalization and isomorphism checks do not mutate inputs", () => {
  const graphA = graphFromEdges(4, P4_EDGES);
  const graphB = relabelGraph(graphA, [2, 0, 3, 1]);
  const beforeA = edgeList(graphA);
  const beforeB = edgeList(graphB);

  canonicalSignature(graphA);
  areIsomorphic(graphA, graphB);

  assert.deepEqual(edgeList(graphA), beforeA);
  assert.deepEqual(edgeList(graphB), beforeB);
});

test("canonicalization APIs reject non-Graph inputs", () => {
  assert.throws(() => canonicalSignature(null), TypeError);
  assert.throws(() => canonicalSignature({ vertexCount: () => 0 }), TypeError);
  assert.throws(() => areIsomorphic(new Graph(0), null), TypeError);
  assert.throws(() => areIsomorphic(null, new Graph(0)), TypeError);
});
