import { deckSignature } from "../graph/deck.js";
import { Graph } from "../graph/graph.js";
import { createTargetGraph } from "../puzzles/puzzles.js";

const EDITING = "editing";
const SUCCESS = "success";
const MISMATCH = "mismatch";

class GameState {
  #candidateGraph;
  #puzzleId;
  #status = EDITING;
  #targetDeckSignature;
  #vertexCount;

  constructor(puzzle) {
    const targetGraph = createTargetGraph(puzzle);

    this.#puzzleId = puzzle.id;
    this.#vertexCount = puzzle.vertexCount;
    this.#targetDeckSignature = Object.freeze(deckSignature(targetGraph));
    this.#candidateGraph = new Graph(this.#vertexCount);
  }

  get puzzleId() {
    return this.#puzzleId;
  }

  get status() {
    return this.#status;
  }

  get targetDeckSignature() {
    return [...this.#targetDeckSignature];
  }

  candidateSnapshot() {
    return this.#candidateGraph.clone();
  }

  toggleEdge(u, v) {
    if (this.#candidateGraph.hasEdge(u, v)) {
      this.#candidateGraph.removeEdge(u, v);
    } else {
      this.#candidateGraph.addEdge(u, v);
    }

    this.#status = EDITING;
  }

  resetCandidate() {
    this.#candidateGraph = new Graph(this.#vertexCount);
    this.#status = EDITING;
  }

  checkCandidate() {
    const candidateDeckSignature = deckSignature(this.#candidateGraph);

    this.#status = signaturesMatch(
      candidateDeckSignature,
      this.#targetDeckSignature,
    )
      ? SUCCESS
      : MISMATCH;

    return this.#status;
  }
}

export function createGameState(puzzle) {
  return Object.freeze(new GameState(puzzle));
}

export function getCandidateGraph(state) {
  validateGameState(state);
  return state.candidateSnapshot();
}

export function toggleEdge(state, u, v) {
  validateGameState(state);
  state.toggleEdge(u, v);
}

export function resetCandidate(state) {
  validateGameState(state);
  state.resetCandidate();
}

export function checkCandidate(state) {
  validateGameState(state);
  return state.checkCandidate();
}

function signaturesMatch(signatureA, signatureB) {
  return (
    signatureA.length === signatureB.length &&
    signatureA.every((value, index) => value === signatureB[index])
  );
}

function validateGameState(state) {
  if (!(state instanceof GameState)) {
    throw new TypeError("state must be a game state created by createGameState.");
  }
}
