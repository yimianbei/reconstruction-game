export const TUTORIAL_SCENES = Object.freeze([
  "vertex",
  "edge",
  "graph",
  "card",
  "reconstruction",
]);

const INITIAL_PHASE = Object.freeze({
  vertex: "complete",
  edge: "awaiting-interaction",
  graph: "complete",
  card: "idle",
  reconstruction: "complete",
});

export function createTutorialState() {
  return createState({ sceneIndex: 0 });
}

export function advanceTutorial(state) {
  validateTutorialState(state);

  if (state.tutorialComplete) {
    throw new RangeError("A completed tutorial cannot advance to another scene.");
  }

  if (state.scene === "edge" && state.phase !== "complete") {
    throw new RangeError(
      "The edge tutorial cannot advance until two distinct vertices are connected.",
    );
  }

  if (state.scene === "card" && state.phase !== "complete") {
    throw new RangeError(
      "The Card tutorial cannot advance until the deletion demonstration starts.",
    );
  }

  if (state.sceneIndex === TUTORIAL_SCENES.length - 1) {
    throw new RangeError(
      "The reconstruction scene must be finished with completeTutorial().",
    );
  }

  return createState({ sceneIndex: state.sceneIndex + 1 });
}

export function activateTutorialVertex(state, vertex) {
  validateTutorialState(state);
  validateEdgeSceneVertex(vertex);

  if (state.scene !== "edge" || state.phase !== "awaiting-interaction") {
    throw new RangeError(
      "Tutorial vertices can only be activated while the edge scene awaits interaction.",
    );
  }

  if (state.selectedVertex === null) {
    return createState({
      sceneIndex: state.sceneIndex,
      selectedVertex: vertex,
    });
  }

  if (state.selectedVertex === vertex) {
    return createState({ sceneIndex: state.sceneIndex });
  }

  return createState({
    sceneIndex: state.sceneIndex,
    phase: "complete",
    edgeCreated: true,
  });
}

export function startCardDeletion(state) {
  validateTutorialState(state);

  if (state.scene !== "card" || state.phase !== "idle") {
    throw new RangeError(
      "The deletion demonstration can only start from the idle Card scene.",
    );
  }

  return createState({
    sceneIndex: state.sceneIndex,
    phase: "complete",
  });
}

export function completeTutorial(state) {
  validateTutorialState(state);

  if (state.scene !== "reconstruction" || state.tutorialComplete) {
    throw new RangeError(
      "The tutorial can only be completed once from the reconstruction scene.",
    );
  }

  return createState({
    sceneIndex: state.sceneIndex,
    tutorialComplete: true,
  });
}

function createState({
  sceneIndex,
  phase = INITIAL_PHASE[TUTORIAL_SCENES[sceneIndex]],
  selectedVertex = null,
  edgeCreated = false,
  tutorialComplete = false,
}) {
  return Object.freeze({
    scene: TUTORIAL_SCENES[sceneIndex],
    sceneIndex,
    phase,
    selectedVertex,
    edgeCreated,
    tutorialComplete,
  });
}

function validateTutorialState(state) {
  if (
    state === null ||
    typeof state !== "object" ||
    !Number.isInteger(state.sceneIndex) ||
    state.sceneIndex < 0 ||
    state.sceneIndex >= TUTORIAL_SCENES.length ||
    state.scene !== TUTORIAL_SCENES[state.sceneIndex]
  ) {
    throw new TypeError("state must be a valid tutorial state.");
  }
}

function validateEdgeSceneVertex(vertex) {
  if (!Number.isInteger(vertex)) {
    throw new TypeError("Tutorial vertex must be an integer.");
  }

  if (vertex < 0 || vertex > 1) {
    throw new RangeError("Tutorial vertex must be 0 or 1.");
  }
}
