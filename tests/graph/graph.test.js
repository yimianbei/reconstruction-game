import test from "node:test";
import assert from "node:assert/strict";

import { Graph } from "../../src/graph/graph.js";

function edgeList(graph) {
  const edges = [];

  for (let u = 0; u < graph.vertexCount(); u += 1) {
    for (const v of graph.neighbors(u)) {
      if (u < v) {
        edges.push([u, v]);
      }
    }
  }

  return edges;
}

function pathOnThreeVertices() {
  const graph = new Graph(3);
  graph.addEdge(0, 1);
  graph.addEdge(1, 2);
  return graph;
}

test("constructor and vertexCount support every allowed boundary", () => {
  assert.equal(new Graph(0).vertexCount(), 0);
  assert.equal(new Graph(8).vertexCount(), 8);

  assert.throws(() => new Graph(-1), RangeError);
  assert.throws(() => new Graph(9), RangeError);
  assert.throws(() => new Graph(2.5), TypeError);
  assert.throws(() => new Graph("3"), TypeError);
});

test("a new graph has no edges", () => {
  const graph = new Graph(4);

  assert.equal(graph.edgeCount(), 0);
  assert.deepEqual(graph.neighbors(2), []);
  assert.equal(graph.degree(2), 0);
});

test("addEdge creates one undirected edge", () => {
  const graph = new Graph(3);
  graph.addEdge(2, 0);

  assert.equal(graph.edgeCount(), 1);
  assert.equal(graph.hasEdge(0, 2), true);
  assert.equal(graph.hasEdge(2, 0), true);
  assert.equal(graph.hasEdge(0, 1), false);
  assert.equal(graph.hasEdge(1, 1), false);
});

test("addEdge rejects self-loops without changing the graph", () => {
  const graph = new Graph(3);

  assert.throws(() => graph.addEdge(1, 1), RangeError);
  assert.equal(graph.edgeCount(), 0);
  assert.deepEqual(graph.neighbors(1), []);
});

test("addEdge rejects duplicate undirected edges", () => {
  const graph = new Graph(3);
  graph.addEdge(0, 2);

  assert.throws(() => graph.addEdge(0, 2), RangeError);
  assert.throws(() => graph.addEdge(2, 0), RangeError);
  assert.equal(graph.edgeCount(), 1);
  assert.deepEqual(edgeList(graph), [[0, 2]]);
});

test("removeEdge removes an existing edge in either endpoint order", () => {
  const graph = pathOnThreeVertices();

  assert.equal(graph.removeEdge(1, 0), true);
  assert.equal(graph.edgeCount(), 1);
  assert.equal(graph.hasEdge(0, 1), false);
  assert.equal(graph.hasEdge(1, 2), true);

  assert.equal(graph.removeEdge(0, 1), false);
  assert.equal(graph.removeEdge(2, 2), false);
  assert.equal(graph.edgeCount(), 1);
});

test("neighbors is sorted and cannot mutate graph internals", () => {
  const graph = new Graph(4);
  graph.addEdge(3, 1);
  graph.addEdge(3, 0);
  graph.addEdge(3, 2);

  const neighbors = graph.neighbors(3);
  assert.deepEqual(neighbors, [0, 1, 2]);

  neighbors.pop();
  assert.deepEqual(graph.neighbors(3), [0, 1, 2]);
});

test("degree reports the number of neighbors", () => {
  const graph = pathOnThreeVertices();

  assert.equal(graph.degree(0), 1);
  assert.equal(graph.degree(1), 2);
  assert.equal(graph.degree(2), 1);
});

test("clone produces an independent graph", () => {
  const original = pathOnThreeVertices();
  const copy = original.clone();

  assert.notEqual(copy, original);
  assert.equal(copy.vertexCount(), 3);
  assert.deepEqual(edgeList(copy), [[0, 1], [1, 2]]);

  copy.removeEdge(0, 1);
  copy.addEdge(0, 2);

  assert.deepEqual(edgeList(copy), [[0, 2], [1, 2]]);
  assert.deepEqual(edgeList(original), [[0, 1], [1, 2]]);
});

test("deleteVertex on P3 deletes vertex 0 and produces K2", () => {
  const original = pathOnThreeVertices();
  const deleted = original.deleteVertex(0);

  assert.equal(deleted.vertexCount(), 2);
  assert.deepEqual(edgeList(deleted), [[0, 1]]);
  assert.deepEqual(edgeList(original), [[0, 1], [1, 2]]);
});

test("deleteVertex on P3 deletes vertex 1 and produces two isolates", () => {
  const original = pathOnThreeVertices();
  const deleted = original.deleteVertex(1);

  assert.equal(deleted.vertexCount(), 2);
  assert.equal(deleted.edgeCount(), 0);
  assert.deepEqual(deleted.neighbors(0), []);
  assert.deepEqual(deleted.neighbors(1), []);
  assert.deepEqual(edgeList(original), [[0, 1], [1, 2]]);
});

test("deleteVertex on P3 deletes vertex 2 and produces K2", () => {
  const original = pathOnThreeVertices();
  const deleted = original.deleteVertex(2);

  assert.equal(deleted.vertexCount(), 2);
  assert.deepEqual(edgeList(deleted), [[0, 1]]);
  assert.deepEqual(edgeList(original), [[0, 1], [1, 2]]);
});

test("deleteVertex on K3 produces K2", () => {
  const triangle = new Graph(3);
  triangle.addEdge(0, 1);
  triangle.addEdge(0, 2);
  triangle.addEdge(1, 2);

  const deleted = triangle.deleteVertex(1);

  assert.equal(deleted.vertexCount(), 2);
  assert.deepEqual(edgeList(deleted), [[0, 1]]);
  assert.equal(triangle.edgeCount(), 3);
});

test("deleteVertex removes an isolated vertex and relabels around it", () => {
  const graph = new Graph(4);
  graph.addEdge(0, 2);
  graph.addEdge(2, 3);

  const deleted = graph.deleteVertex(1);

  assert.equal(deleted.vertexCount(), 3);
  assert.deepEqual(edgeList(deleted), [[0, 1], [1, 2]]);
  assert.deepEqual(edgeList(graph), [[0, 2], [2, 3]]);
});

test("all vertex-taking operations reject invalid vertex indices", () => {
  const graph = new Graph(3);

  for (const invalidVertex of [-1, 3, 1.5, "1"]) {
    const ExpectedError = Number.isInteger(invalidVertex)
      ? RangeError
      : TypeError;

    assert.throws(() => graph.addEdge(invalidVertex, 0), ExpectedError);
    assert.throws(() => graph.addEdge(0, invalidVertex), ExpectedError);
    assert.throws(() => graph.removeEdge(invalidVertex, 0), ExpectedError);
    assert.throws(() => graph.removeEdge(0, invalidVertex), ExpectedError);
    assert.throws(() => graph.hasEdge(invalidVertex, 0), ExpectedError);
    assert.throws(() => graph.hasEdge(0, invalidVertex), ExpectedError);
    assert.throws(() => graph.neighbors(invalidVertex), ExpectedError);
    assert.throws(() => graph.degree(invalidVertex), ExpectedError);
    assert.throws(() => graph.deleteVertex(invalidVertex), ExpectedError);
  }
});

test("deleteVertex handles the one-vertex boundary", () => {
  const deleted = new Graph(1).deleteVertex(0);

  assert.equal(deleted.vertexCount(), 0);
  assert.equal(deleted.edgeCount(), 0);
});
