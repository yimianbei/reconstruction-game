import assert from "node:assert/strict";
import test from "node:test";

import { Graph } from "../../src/graph/graph.js";
import {
  edgeKey,
  findAddedEdgeKeys,
  graphEdgeKeys,
} from "../../src/ui/presentation.js";

test("edge keys are normalized and independent of endpoint orientation", () => {
  assert.equal(edgeKey(0, 3), "0:3");
  assert.equal(edgeKey(3, 0), "0:3");
});

test("graphEdgeKeys returns a deterministic presentation snapshot", () => {
  const graph = new Graph(4);
  graph.addEdge(2, 1);
  graph.addEdge(3, 0);

  assert.deepEqual(graphEdgeKeys(graph), ["0:3", "1:2"]);
});

test("findAddedEdgeKeys marks only edges absent from the previous render", () => {
  const added = findAddedEdgeKeys(
    ["0:1", "1:2"],
    ["0:1", "0:3", "1:2"],
  );

  assert.deepEqual([...added], ["0:3"]);
});

test("existing and removed edges are never reported as newly added", () => {
  assert.deepEqual(
    [...findAddedEdgeKeys(["0:1", "1:2"], ["0:1", "1:2"])],
    [],
  );
  assert.deepEqual(
    [...findAddedEdgeKeys(["0:1", "1:2"], ["1:2"])],
    [],
  );
});
