import test from "node:test";
import assert from "node:assert/strict";

import { createGameController } from "../../src/game/controller.js";
import { PUZZLES } from "../../src/puzzles/puzzles.js";

function createRecordingView() {
  return {
    puzzleRenders: [],
    deckRenders: [],
    candidateRenders: [],
    statusRenders: [],

    renderPuzzle(model) {
      this.puzzleRenders.push({ ...model });
    },

    renderDeck(deck) {
      this.deckRenders.push({
        cardCount: deck.length,
        cardOrders: deck.map((card) => card.vertexCount()),
      });
    },

    renderCandidate(graph, selectedVertex, focusVertex = null) {
      this.candidateRenders.push({
        vertexCount: graph.vertexCount(),
        edgeCount: graph.edgeCount(),
        selectedVertex,
        focusVertex,
      });
    },

    renderStatus(status) {
      this.statusRenders.push(status);
    },
  };
}

function createController(initialPuzzleIndex = 0) {
  const view = createRecordingView();
  const controller = createGameController({
    puzzles: PUZZLES,
    view,
    initialPuzzleIndex,
  });

  return { controller, view };
}

function last(values) {
  return values.at(-1);
}

function activateEdges(controller, edges) {
  for (const [u, v] of edges) {
    controller.onVertexActivate(u);
    controller.onVertexActivate(v);
  }
}

test("start loads the first curated puzzle with its fresh candidate and deck", () => {
  const { controller, view } = createController();

  controller.start();

  assert.deepEqual(last(view.puzzleRenders), {
    puzzleId: "p3",
    title: "The First Reconstruction",
    teachingNote: PUZZLES[0].teachingNote,
    levelNumber: 1,
    levelCount: 6,
    canGoPrevious: false,
    canGoNext: true,
  });
  assert.deepEqual(last(view.deckRenders), {
    cardCount: 3,
    cardOrders: [2, 2, 2],
  });
  assert.deepEqual(last(view.candidateRenders), {
    vertexCount: 3,
    edgeCount: 0,
    selectedVertex: null,
    focusVertex: null,
  });
  assert.equal(last(view.statusRenders), "editing");
});

test("next and previous visit all curated puzzles in their declared order", () => {
  const { controller, view } = createController();
  controller.start();

  for (let index = 1; index < PUZZLES.length; index += 1) {
    controller.onNext();
  }

  assert.deepEqual(
    view.puzzleRenders.map((render) => render.puzzleId),
    PUZZLES.map((puzzle) => puzzle.id),
  );

  for (let index = PUZZLES.length - 2; index >= 0; index -= 1) {
    controller.onPrevious();
  }

  assert.deepEqual(
    view.puzzleRenders.slice(PUZZLES.length).map((render) => render.puzzleId),
    ["paw", "c4", "k1-3", "p4", "p3"],
  );
});

test("navigation stops at the first and last puzzle boundaries", () => {
  const { controller, view } = createController();
  controller.start();

  controller.onPrevious();
  assert.equal(view.puzzleRenders.length, 1);
  assert.equal(last(view.puzzleRenders).canGoPrevious, false);

  for (let index = 1; index < PUZZLES.length; index += 1) {
    controller.onNext();
  }

  assert.equal(last(view.puzzleRenders).puzzleId, "p5");
  assert.equal(last(view.puzzleRenders).canGoNext, false);

  controller.onNext();
  assert.equal(view.puzzleRenders.length, PUZZLES.length);
});

test("an explicit initial puzzle index selects the matching curated level", () => {
  const { controller, view } = createController(3);

  controller.start();

  assert.equal(last(view.puzzleRenders).puzzleId, "c4");
  assert.equal(last(view.puzzleRenders).levelNumber, 4);
  assert.equal(last(view.candidateRenders).vertexCount, 4);
  assert.equal(last(view.deckRenders).cardCount, 4);
});

test("switching puzzles clears candidate edges, selection, and feedback", () => {
  const { controller, view } = createController();
  controller.start();

  controller.onVertexActivate(0);
  controller.onVertexActivate(1);
  assert.equal(last(view.candidateRenders).edgeCount, 1);

  controller.onCheck();
  assert.equal(last(view.statusRenders), "mismatch");

  controller.onVertexActivate(2);
  assert.equal(last(view.candidateRenders).selectedVertex, 2);

  controller.onNext();
  assert.equal(last(view.puzzleRenders).puzzleId, "p4");
  assert.deepEqual(last(view.candidateRenders), {
    vertexCount: 4,
    edgeCount: 0,
    selectedVertex: null,
    focusVertex: null,
  });
  assert.equal(last(view.statusRenders), "editing");

  controller.onVertexActivate(0);
  assert.equal(last(view.candidateRenders).edgeCount, 0);
  assert.equal(last(view.candidateRenders).selectedVertex, 0);
});

test("every level supports dynamic deck size, reset, edge removal, and check", () => {
  const { controller, view } = createController();
  controller.start();

  PUZZLES.forEach((puzzle, index) => {
    if (index > 0) {
      controller.onNext();
    }

    assert.equal(last(view.puzzleRenders).puzzleId, puzzle.id);
    assert.equal(last(view.candidateRenders).vertexCount, puzzle.vertexCount);
    assert.equal(last(view.deckRenders).cardCount, puzzle.vertexCount);
    assert.deepEqual(
      last(view.deckRenders).cardOrders,
      Array(puzzle.vertexCount).fill(puzzle.vertexCount - 1),
    );

    controller.onVertexActivate(0);
    controller.onVertexActivate(1);
    assert.equal(last(view.candidateRenders).edgeCount, 1);
    controller.onVertexActivate(1);
    controller.onVertexActivate(0);
    assert.equal(last(view.candidateRenders).edgeCount, 0);

    controller.onReset();
    assert.equal(last(view.candidateRenders).vertexCount, puzzle.vertexCount);
    assert.equal(last(view.candidateRenders).edgeCount, 0);
    assert.equal(last(view.statusRenders), "editing");

    activateEdges(controller, puzzle.edges);
    controller.onCheck();
    assert.equal(last(view.statusRenders), "success");
  });
});
