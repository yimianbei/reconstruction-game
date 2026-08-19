import test from "node:test";
import assert from "node:assert/strict";

import { deckSignature } from "../../src/graph/deck.js";
import {
  checkCandidate,
  createGameState,
  getCandidateGraph,
  resetCandidate,
  toggleEdge,
} from "../../src/game/state.js";
import {
  PUZZLES,
  createTargetGraph,
  getPuzzleById,
} from "../../src/puzzles/puzzles.js";

function stateFor(puzzleId) {
  return createGameState(getPuzzleById(puzzleId));
}

function addEdges(state, edges) {
  for (const [u, v] of edges) {
    toggleEdge(state, u, v);
  }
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

function puzzleSnapshot(puzzle) {
  return {
    id: puzzle.id,
    title: puzzle.title,
    teachingNote: puzzle.teachingNote,
    vertexCount: puzzle.vertexCount,
    edges: puzzle.edges.map((edge) => [...edge]),
  };
}

test("every puzzle creates the correct initial editing state", () => {
  for (const puzzle of PUZZLES) {
    const state = createGameState(puzzle);
    const candidate = getCandidateGraph(state);

    assert.equal(state.puzzleId, puzzle.id);
    assert.equal(state.status, "editing");
    assert.equal(candidate.vertexCount(), puzzle.vertexCount);
    assert.equal(candidate.edgeCount(), 0);
    assert.deepEqual(
      state.targetDeckSignature,
      deckSignature(createTargetGraph(puzzle)),
    );
    assert.equal("targetGraph" in state, false);
  }
});

test("toggleEdge adds and removes the same undirected edge", () => {
  const state = stateFor("p4");

  toggleEdge(state, 0, 1);
  assert.deepEqual(edgeList(getCandidateGraph(state)), [[0, 1]]);

  toggleEdge(state, 1, 0);
  assert.deepEqual(edgeList(getCandidateGraph(state)), []);

  toggleEdge(state, 0, 2);
  assert.equal(getCandidateGraph(state).hasEdge(2, 0), true);
  toggleEdge(state, 2, 0);
  assert.equal(getCandidateGraph(state).hasEdge(0, 2), false);
});

test("toggleEdge rejects loops and invalid vertex ids without editing", () => {
  const state = stateFor("p3");

  assert.throws(() => toggleEdge(state, 1, 1), RangeError);
  assert.throws(() => toggleEdge(state, -1, 1), RangeError);
  assert.throws(() => toggleEdge(state, 0, 3), RangeError);
  assert.throws(() => toggleEdge(state, 0.5, 1), TypeError);
  assert.throws(() => toggleEdge(state, 0, "1"), TypeError);
  assert.equal(getCandidateGraph(state).edgeCount(), 0);
  assert.equal(state.status, "editing");
});

test("resetCandidate replaces edits with a fresh edgeless candidate", () => {
  const state = stateFor("p4");
  addEdges(state, [[0, 1], [1, 2], [2, 3]]);
  const candidateBeforeReset = getCandidateGraph(state);

  assert.equal(checkCandidate(state), "success");
  resetCandidate(state);

  const candidateAfterReset = getCandidateGraph(state);
  assert.notEqual(candidateAfterReset, candidateBeforeReset);
  assert.equal(candidateAfterReset.vertexCount(), 4);
  assert.equal(candidateAfterReset.edgeCount(), 0);
  assert.equal(state.status, "editing");
  assert.deepEqual(edgeList(candidateBeforeReset), [[0, 1], [1, 2], [2, 3]]);
});

test("a one-edge P3 candidate is a mismatch", () => {
  const state = stateFor("p3");
  toggleEdge(state, 0, 1);

  assert.equal(checkCandidate(state), "mismatch");
  assert.equal(state.status, "mismatch");
  assert.deepEqual(edgeList(getCandidateGraph(state)), [[0, 1]]);
});

test("a path reconstructs P3 successfully", () => {
  const state = stateFor("p3");
  addEdges(state, [[0, 2], [2, 1]]);

  assert.equal(checkCandidate(state), "success");
  assert.equal(state.status, "success");
});

test("a differently labeled P4 reconstruction succeeds by deck equality", () => {
  const state = stateFor("p4");

  // This is the path 0-2-3-1, not the target's stored labeling 0-1-2-3.
  addEdges(state, [[0, 2], [2, 3], [3, 1]]);

  assert.notDeepEqual(
    edgeList(getCandidateGraph(state)),
    getPuzzleById("p4").edges,
  );
  assert.equal(checkCandidate(state), "success");
  assert.equal(state.status, "success");
});

test("K1,3 is a mismatch for P4 despite equal order and edge count", () => {
  const state = stateFor("p4");
  addEdges(state, [[0, 1], [0, 2], [0, 3]]);
  const candidate = getCandidateGraph(state);

  assert.equal(candidate.vertexCount(), 4);
  assert.equal(candidate.edgeCount(), 3);
  assert.equal(checkCandidate(state), "mismatch");
});

test("editing after mismatch or success restores editing status", () => {
  const mismatchState = stateFor("p3");
  toggleEdge(mismatchState, 0, 1);
  checkCandidate(mismatchState);
  assert.equal(mismatchState.status, "mismatch");
  toggleEdge(mismatchState, 1, 2);
  assert.equal(mismatchState.status, "editing");

  const successState = stateFor("p3");
  addEdges(successState, [[0, 1], [1, 2]]);
  checkCandidate(successState);
  assert.equal(successState.status, "success");
  toggleEdge(successState, 0, 2);
  assert.equal(successState.status, "editing");
});

test("reset after success returns to an empty editing candidate", () => {
  const state = stateFor("p3");
  addEdges(state, [[0, 1], [1, 2]]);
  checkCandidate(state);
  assert.equal(state.status, "success");

  resetCandidate(state);

  assert.equal(state.status, "editing");
  assert.equal(getCandidateGraph(state).edgeCount(), 0);
});

test("state instances, puzzle data, and target signatures remain independent", () => {
  const puzzle = getPuzzleById("p4");
  const beforePuzzle = puzzleSnapshot(puzzle);
  const first = createGameState(puzzle);
  const second = createGameState(puzzle);
  const exposedTargetSignature = first.targetDeckSignature;

  exposedTargetSignature.pop();
  toggleEdge(first, 0, 1);

  assert.equal(getCandidateGraph(first).edgeCount(), 1);
  assert.equal(getCandidateGraph(second).edgeCount(), 0);
  assert.equal(first.targetDeckSignature.length, puzzle.vertexCount);
  assert.deepEqual(second.targetDeckSignature, first.targetDeckSignature);
  assert.deepEqual(puzzleSnapshot(puzzle), beforePuzzle);

  const candidateSnapshot = getCandidateGraph(first);
  candidateSnapshot.addEdge(0, 2);
  assert.deepEqual(edgeList(getCandidateGraph(first)), [[0, 1]]);
});

test("all six curated puzzles can reach success through the state API", () => {
  for (const puzzle of PUZZLES) {
    const state = createGameState(puzzle);

    addEdges(state, puzzle.edges);

    assert.equal(
      checkCandidate(state),
      "success",
      `${puzzle.id} did not reach success`,
    );
    assert.equal(state.status, "success");
  }
});

test("state actions reject values not created by createGameState", () => {
  assert.throws(() => getCandidateGraph(null), TypeError);
  assert.throws(() => toggleEdge({}, 0, 1), TypeError);
  assert.throws(() => resetCandidate(undefined), TypeError);
  assert.throws(() => checkCandidate({}), TypeError);
});
