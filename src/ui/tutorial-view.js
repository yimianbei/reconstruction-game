import { Graph } from "../graph/graph.js";
import { generateDeck } from "../graph/deck.js";
import {
  TUTORIAL_SCENES,
  activateTutorialVertex,
  advanceTutorial,
  completeTutorial,
  startCardDeletion,
} from "../onboarding/tutorial.js";
import { circularLayout } from "./layout.js";
import { renderGraphSvg } from "./graph-svg.js";

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
const TUTORIAL_WIDTH = 480;
const TUTORIAL_HEIGHT = 280;

export function createTutorialView({
  initialState,
  copy,
  root,
  progressRoot,
  titleRoot,
  visualRoot,
  explanationRoot,
  secondaryRoot,
  actionButton,
  onComplete,
}) {
  let state = initialState;

  actionButton.addEventListener("click", handlePrimaryAction);

  return Object.freeze({
    start() {
      renderScene();
    },
  });

  function handlePrimaryAction() {
    if (state.scene === "card" && state.phase === "idle") {
      state = startCardDeletion(state);
      renderScene({ focusAction: true });
      return;
    }

    if (state.scene === "reconstruction") {
      state = completeTutorial(state);
      onComplete();
      return;
    }

    state = advanceTutorial(state);
    renderScene({ focusHeading: true });
  }

  function handleVertexActivation(vertex) {
    state = activateTutorialVertex(state, vertex);

    if (state.phase === "complete") {
      renderScene({ focusAction: true });
    } else {
      renderScene({ focusVertex: vertex });
    }
  }

  function renderScene({
    focusHeading = false,
    focusVertex = null,
    focusAction = false,
  } = {}) {
    const sceneCopy = copy.tutorial.scenes[state.scene];

    root.dataset.scene = state.scene;
    root.dataset.phase = state.phase;
    progressRoot.textContent = copy.tutorial.progress(
      state.sceneIndex + 1,
      TUTORIAL_SCENES.length,
    );
    titleRoot.textContent = sceneCopy.title;
    explanationRoot.textContent = explanationForScene(sceneCopy);
    secondaryRoot.textContent = sceneCopy.secondary ?? "";
    secondaryRoot.hidden = !sceneCopy.secondary;
    actionButton.textContent = actionText();
    actionButton.disabled =
      state.scene === "edge" && state.phase !== "complete";
    visualRoot.replaceChildren(renderSceneVisual());

    if (focusHeading) {
      titleRoot.focus();
    } else if (focusVertex !== null) {
      visualRoot
        .querySelector(`[data-tutorial-vertex="${focusVertex}"]`)
        ?.focus();
    } else if (focusAction) {
      actionButton.focus();
    }
  }

  function explanationForScene(sceneCopy) {
    if (state.scene === "edge") {
      return state.phase === "complete"
        ? sceneCopy.complete
        : sceneCopy.instruction;
    }

    return sceneCopy.explanation;
  }

  function actionText() {
    if (state.scene === "card" && state.phase === "idle") {
      return copy.tutorial.demonstrateDeletion;
    }

    if (state.scene === "reconstruction") {
      return copy.tutorial.startGame;
    }

    return copy.tutorial.next;
  }

  function renderSceneVisual() {
    switch (state.scene) {
      case "vertex":
        return renderVertexScene(copy);
      case "edge":
        return renderEdgeScene(state, copy, handleVertexActivation);
      case "graph":
        return renderGraphScene(copy);
      case "card":
        return renderCardScene(state, copy);
      case "reconstruction":
        return renderReconstructionScene(copy);
      default:
        throw new RangeError(`Unsupported tutorial scene "${state.scene}".`);
    }
  }
}

function renderVertexScene(copy) {
  const svg = createTutorialSvg(copy.tutorial.scenes.vertex.graphLabel);
  svg.append(
    createTutorialVertex({
      x: TUTORIAL_WIDTH / 2,
      y: TUTORIAL_HEIGHT / 2,
    }),
  );
  return svg;
}

function renderEdgeScene(state, copy, onVertexActivate) {
  const svg = createTutorialSvg(
    copy.tutorial.scenes.edge.graphLabel,
    "group",
  );
  const coordinates = tutorialPairCoordinates();

  if (state.edgeCreated) {
    const edge = createTutorialEdge(coordinates[0], coordinates[1]);
    edge.classList.add("tutorial-edge-created");
    svg.append(edge);
  }

  coordinates.forEach((coordinate, vertex) => {
    const selected = state.selectedVertex === vertex;

    if (selected) {
      svg.append(createTutorialSelectionRing(coordinate));
    }

    const circle = createTutorialVertex(coordinate);
    circle.classList.add("tutorial-vertex-interactive");
    circle.classList.toggle("tutorial-vertex-selected", selected);
    circle.setAttribute("data-tutorial-vertex", String(vertex));
    circle.setAttribute("tabindex", state.phase === "complete" ? "-1" : "0");
    circle.setAttribute("role", "button");
    circle.setAttribute("aria-pressed", String(selected));
    circle.setAttribute(
      "aria-label",
      copy.tutorial.vertexLabel(vertex + 1, coordinates.length, selected),
    );

    if (state.phase === "complete") {
      circle.setAttribute("aria-disabled", "true");
    } else {
      const activate = () => onVertexActivate(vertex);
      circle.addEventListener("click", activate);
      circle.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          activate();
        }
      });
    }

    svg.append(circle);
  });

  return svg;
}

function renderGraphScene(copy) {
  const graph = createIllustrativeGraph();
  const svg = renderGraphSvg(graph, {
    width: TUTORIAL_WIDTH,
    height: TUTORIAL_HEIGHT,
    padding: 72,
    vertexRadius: 22,
    accessibleLabel: copy.tutorial.scenes.graph.graphLabel,
  });

  svg.classList.add("tutorial-example-svg");
  return svg;
}

function renderCardScene(state, copy) {
  const sourceGraph = createIllustrativeGraph();
  const cardGraph = sourceGraph.deleteVertex(0);
  const demo = document.createElement("div");
  const before = document.createElement("figure");
  const beforeCaption = document.createElement("figcaption");

  demo.classList.add("tutorial-deletion-demo");
  before.classList.add("tutorial-deletion-layer", "tutorial-deletion-before");
  before.append(
    renderDeletionSource(
      sourceGraph,
      0,
      copy.tutorial.scenes.card.graphLabel,
    ),
  );
  beforeCaption.textContent = copy.tutorial.scenes.card.beforeCaption;
  before.append(beforeCaption);
  demo.append(before);

  if (state.phase === "complete") {
    const after = document.createElement("figure");
    const afterCaption = document.createElement("figcaption");
    const cardSvg = renderGraphSvg(cardGraph, {
      width: TUTORIAL_WIDTH,
      height: TUTORIAL_HEIGHT,
      padding: 82,
      vertexRadius: 22,
      accessibleLabel: copy.tutorial.scenes.card.resultLabel,
    });

    demo.classList.add("tutorial-deletion-complete");
    after.classList.add("tutorial-deletion-layer", "tutorial-deletion-after");
    cardSvg.classList.add("tutorial-example-svg");
    after.append(cardSvg);
    afterCaption.textContent = copy.tutorial.scenes.card.afterCaption;
    after.append(afterCaption);
    demo.append(after);
  }

  return demo;
}

function renderReconstructionScene(copy) {
  const deck = generateDeck(createIllustrativeGraph());
  const deckRoot = document.createElement("div");

  deckRoot.classList.add("tutorial-card-grid");
  deckRoot.setAttribute("role", "group");
  deckRoot.setAttribute(
    "aria-label",
    copy.tutorial.scenes.reconstruction.deckLabel,
  );

  deck.forEach((card, index) => {
    const figure = document.createElement("figure");
    const caption = document.createElement("figcaption");
    const label = copy.tutorial.cardLabel(index + 1, deck.length);

    figure.classList.add("tutorial-card");
    figure.style.setProperty("--tutorial-card-index", String(index));
    figure.append(
      renderGraphSvg(card, {
        width: 150,
        height: 120,
        padding: 34,
        vertexRadius: 12,
        accessibleLabel: label,
      }),
    );
    caption.textContent = copy.tutorial.cardCaption(index + 1);
    figure.append(caption);
    deckRoot.append(figure);
  });

  return deckRoot;
}

function renderDeletionSource(graph, deletedVertex, accessibleLabel) {
  const coordinates = circularLayout(graph.vertexCount(), {
    width: TUTORIAL_WIDTH,
    height: TUTORIAL_HEIGHT,
    padding: 72,
  });
  const svg = createTutorialSvg(accessibleLabel);

  for (let u = 0; u < graph.vertexCount(); u += 1) {
    for (let v = u + 1; v < graph.vertexCount(); v += 1) {
      if (!graph.hasEdge(u, v)) {
        continue;
      }

      const edge = createTutorialEdge(coordinates[u], coordinates[v]);

      if (u === deletedVertex || v === deletedVertex) {
        edge.classList.add("tutorial-incident-edge");
      }

      svg.append(edge);
    }
  }

  coordinates.forEach((coordinate, vertex) => {
    if (vertex === deletedVertex) {
      const ring = createTutorialSelectionRing(coordinate);
      ring.classList.add("tutorial-delete-ring");
      svg.append(ring);
    }

    const circle = createTutorialVertex(coordinate);

    if (vertex === deletedVertex) {
      circle.classList.add("tutorial-delete-vertex");
    }

    svg.append(circle);
  });

  return svg;
}

function createIllustrativeGraph() {
  const graph = new Graph(3);
  graph.addEdge(0, 1);
  graph.addEdge(0, 2);
  graph.addEdge(1, 2);
  return graph;
}

function tutorialPairCoordinates() {
  return [
    { x: 150, y: TUTORIAL_HEIGHT / 2 },
    { x: 330, y: TUTORIAL_HEIGHT / 2 },
  ];
}

function createTutorialSvg(accessibleLabel, role = "img") {
  const svg = createSvgElement("svg");
  svg.classList.add("tutorial-svg");
  svg.setAttribute("viewBox", `0 0 ${TUTORIAL_WIDTH} ${TUTORIAL_HEIGHT}`);
  svg.setAttribute("role", role);
  svg.setAttribute("aria-label", accessibleLabel);
  return svg;
}

function createTutorialEdge(from, to) {
  const edge = createSvgElement("line");
  edge.classList.add("tutorial-edge");
  edge.setAttribute("x1", String(from.x));
  edge.setAttribute("y1", String(from.y));
  edge.setAttribute("x2", String(to.x));
  edge.setAttribute("y2", String(to.y));
  return edge;
}

function createTutorialVertex(coordinate) {
  const vertex = createSvgElement("circle");
  vertex.classList.add("tutorial-vertex");
  vertex.setAttribute("cx", String(coordinate.x));
  vertex.setAttribute("cy", String(coordinate.y));
  vertex.setAttribute("r", "24");
  return vertex;
}

function createTutorialSelectionRing(coordinate) {
  const ring = createSvgElement("circle");
  ring.classList.add("tutorial-selection-ring");
  ring.setAttribute("cx", String(coordinate.x));
  ring.setAttribute("cy", String(coordinate.y));
  ring.setAttribute("r", "35");
  ring.setAttribute("aria-hidden", "true");
  return ring;
}

function createSvgElement(name) {
  return document.createElementNS(SVG_NAMESPACE, name);
}
