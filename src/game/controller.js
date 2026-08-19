import {
  checkCandidate,
  createGameState,
  getCandidateGraph,
  resetCandidate,
  toggleEdge,
} from "./state.js";
import { generateDeck } from "../graph/deck.js";
import { createTargetGraph } from "../puzzles/puzzles.js";

export function createGameController({ puzzles, view, initialPuzzleIndex = 0 }) {
  validateControllerOptions(puzzles, view, initialPuzzleIndex);

  let currentPuzzleIndex = initialPuzzleIndex;
  let state = null;
  let selectedVertex = null;

  function renderCandidate(focusVertex = null) {
    view.renderCandidate(
      getCandidateGraph(state),
      selectedVertex,
      focusVertex,
    );
  }

  function loadPuzzle(puzzleIndex) {
    const puzzle = puzzles[puzzleIndex];

    currentPuzzleIndex = puzzleIndex;
    state = createGameState(puzzle);
    selectedVertex = null;

    view.renderPuzzle({
      puzzleId: puzzle.id,
      title: puzzle.title,
      teachingNote: puzzle.teachingNote,
      levelNumber: puzzleIndex + 1,
      levelCount: puzzles.length,
      canGoPrevious: puzzleIndex > 0,
      canGoNext: puzzleIndex < puzzles.length - 1,
    });
    view.renderDeck(generateDeck(createTargetGraph(puzzle)));
    renderCandidate();
    view.renderStatus(state.status);
  }

  return {
    start() {
      loadPuzzle(currentPuzzleIndex);
    },

    onPrevious() {
      if (currentPuzzleIndex > 0) {
        loadPuzzle(currentPuzzleIndex - 1);
      }
    },

    onNext() {
      if (currentPuzzleIndex < puzzles.length - 1) {
        loadPuzzle(currentPuzzleIndex + 1);
      }
    },

    onVertexActivate(vertex) {
      if (selectedVertex === null) {
        selectedVertex = vertex;
      } else if (selectedVertex === vertex) {
        selectedVertex = null;
      } else {
        toggleEdge(state, selectedVertex, vertex);
        selectedVertex = null;
      }

      renderCandidate(vertex);
      view.renderStatus(state.status);
    },

    onReset() {
      resetCandidate(state);
      selectedVertex = null;
      renderCandidate();
      view.renderStatus(state.status);
    },

    onCheck() {
      checkCandidate(state);
      view.renderStatus(state.status);
    },
  };
}

function validateControllerOptions(puzzles, view, initialPuzzleIndex) {
  if (!Array.isArray(puzzles) || puzzles.length === 0) {
    throw new TypeError("Controller puzzles must be a non-empty array.");
  }

  if (view === null || typeof view !== "object") {
    throw new TypeError("Controller view must be an object.");
  }

  if (
    !Number.isInteger(initialPuzzleIndex) ||
    initialPuzzleIndex < 0 ||
    initialPuzzleIndex >= puzzles.length
  ) {
    throw new RangeError(
      `Initial puzzle index must be between 0 and ${puzzles.length - 1}.`,
    );
  }
}
