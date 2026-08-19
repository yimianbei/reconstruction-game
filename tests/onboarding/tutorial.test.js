import test from "node:test";
import assert from "node:assert/strict";

import {
  TUTORIAL_SCENES,
  activateTutorialVertex,
  advanceTutorial,
  completeTutorial,
  createTutorialState,
  startCardDeletion,
} from "../../src/onboarding/tutorial.js";

function reachEdgeScene() {
  return advanceTutorial(createTutorialState());
}

function completeEdgeScene(state = reachEdgeScene()) {
  return activateTutorialVertex(
    activateTutorialVertex(state, 0),
    1,
  );
}

function reachCardScene() {
  return advanceTutorial(advanceTutorial(completeEdgeScene()));
}

function reachReconstructionScene() {
  return advanceTutorial(startCardDeletion(reachCardScene()));
}

test("the tutorial starts at the completed vertex scene", () => {
  assert.deepEqual(createTutorialState(), {
    scene: "vertex",
    sceneIndex: 0,
    phase: "complete",
    selectedVertex: null,
    edgeCreated: false,
    tutorialComplete: false,
  });
  assert.equal(Object.isFrozen(createTutorialState()), true);
});

test("tutorial scenes follow the required order", () => {
  let state = createTutorialState();
  const visited = [state.scene];

  state = advanceTutorial(state);
  visited.push(state.scene);
  state = completeEdgeScene(state);
  state = advanceTutorial(state);
  visited.push(state.scene);
  state = advanceTutorial(state);
  visited.push(state.scene);
  state = startCardDeletion(state);
  state = advanceTutorial(state);
  visited.push(state.scene);

  assert.deepEqual(visited, TUTORIAL_SCENES);
});

test("the edge scene cannot advance without the required interaction", () => {
  assert.throws(() => advanceTutorial(reachEdgeScene()), RangeError);
});

test("selecting one edge-scene vertex records a visible selection", () => {
  const state = activateTutorialVertex(reachEdgeScene(), 1);

  assert.equal(state.scene, "edge");
  assert.equal(state.phase, "awaiting-interaction");
  assert.equal(state.selectedVertex, 1);
  assert.equal(state.edgeCreated, false);
});

test("activating the selected tutorial vertex again cancels selection", () => {
  let state = activateTutorialVertex(reachEdgeScene(), 0);
  state = activateTutorialVertex(state, 0);

  assert.equal(state.selectedVertex, null);
  assert.equal(state.phase, "awaiting-interaction");
  assert.equal(state.edgeCreated, false);
});

test("a second distinct vertex creates the edge and completes the scene", () => {
  const state = completeEdgeScene();

  assert.equal(state.selectedVertex, null);
  assert.equal(state.phase, "complete");
  assert.equal(state.edgeCreated, true);
});

test("the completed edge scene advances to the graph scene", () => {
  const state = advanceTutorial(completeEdgeScene());

  assert.equal(state.scene, "graph");
  assert.equal(state.phase, "complete");
});

test("the Card scene requires its deletion demonstration before advancing", () => {
  const cardState = reachCardScene();

  assert.equal(cardState.phase, "idle");
  assert.throws(() => advanceTutorial(cardState), RangeError);

  const demonstrated = startCardDeletion(cardState);
  assert.equal(demonstrated.phase, "complete");
  assert.equal(advanceTutorial(demonstrated).scene, "reconstruction");
});

test("the tutorial completes only from the final reconstruction scene", () => {
  assert.throws(() => completeTutorial(createTutorialState()), RangeError);

  const complete = completeTutorial(reachReconstructionScene());
  assert.equal(complete.scene, "reconstruction");
  assert.equal(complete.tutorialComplete, true);
  assert.throws(() => completeTutorial(complete), RangeError);
  assert.throws(() => advanceTutorial(complete), RangeError);
});

test("creating a new tutorial state resets all progress", () => {
  completeTutorial(reachReconstructionScene());

  assert.deepEqual(createTutorialState(), {
    scene: "vertex",
    sceneIndex: 0,
    phase: "complete",
    selectedVertex: null,
    edgeCreated: false,
    tutorialComplete: false,
  });
});

test("invalid vertices and out-of-scene vertex actions are rejected", () => {
  const edgeState = reachEdgeScene();

  assert.throws(() => activateTutorialVertex(edgeState, 0.5), TypeError);
  assert.throws(() => activateTutorialVertex(edgeState, -1), RangeError);
  assert.throws(
    () => activateTutorialVertex(createTutorialState(), 0),
    RangeError,
  );
});
