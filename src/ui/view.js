import { renderGraphSvg } from "./graph-svg.js";
import {
  findAddedEdgeKeys,
  graphEdgeKeys,
} from "./presentation.js";

export function createGameView({
  copy,
  deckRoot,
  candidateRoot,
  candidateStageRoot,
  statusRoot,
  titleRoot,
  levelRoot,
  teachingNoteRoot,
  deckNoteRoot,
  previousButton,
  nextButton,
  resetButton,
  checkButton,
  productCategoryRoot,
  productTitleRoot,
  productTaglineRoot,
  instructionsRoot,
  deckKickerRoot,
  deckHeadingRoot,
  candidateKickerRoot,
  candidateHeadingRoot,
  candidateNoteRoot,
  navigationRoot,
  controlsRoot,
}) {
  let actions = null;
  let previousCandidateEdgeKeys = null;
  let previousSelectedVertex = null;

  renderStaticCopy();

  previousButton.addEventListener("click", () => actions.onPrevious());
  nextButton.addEventListener("click", () => actions.onNext());
  resetButton.addEventListener("click", () => actions.onReset());
  checkButton.addEventListener("click", () => actions.onCheck());

  return {
    bindActions(nextActions) {
      actions = nextActions;
    },

    renderPuzzle({
      puzzleId,
      levelNumber,
      levelCount,
      canGoPrevious,
      canGoNext,
    }) {
      const puzzleCopy = copy.puzzles[puzzleId];

      if (!puzzleCopy) {
        throw new Error(`Puzzle "${puzzleId}" has no localized display copy.`);
      }

      titleRoot.textContent = puzzleCopy.title;
      levelRoot.textContent = copy.formatters.level(levelNumber, levelCount);
      teachingNoteRoot.textContent = puzzleCopy.teachingNote;
      previousButton.disabled = !canGoPrevious;
      nextButton.disabled = !canGoNext;
      previousCandidateEdgeKeys = null;
      previousSelectedVertex = null;
    },

    renderDeck(deck) {
      deckNoteRoot.textContent = copy.formatters.deckCount(deck.length);
      const cards = deck.map((card, index) => {
        const figure = document.createElement("figure");
        const label = copy.accessibility.cardLabel(index + 1, deck.length);
        const caption = document.createElement("figcaption");

        figure.classList.add("deck-card");
        figure.classList.add("deck-card-enter");
        figure.style.setProperty("--deck-card-index", String(index));
        figure.append(
          renderGraphSvg(card, {
            width: 150,
            height: 120,
            padding: 30,
            vertexRadius: 12,
            accessibleLabel: label,
          }),
        );
        caption.textContent = label;
        figure.append(caption);
        return figure;
      });

      deckRoot.replaceChildren(...cards);
    },

    renderCandidate(graph, selectedVertex, focusVertex = null) {
      const currentEdgeKeys = graphEdgeKeys(graph);
      const animatedEdgeKeys =
        previousCandidateEdgeKeys === null
          ? new Set()
          : findAddedEdgeKeys(previousCandidateEdgeKeys, currentEdgeKeys);
      const pulseSelection =
        selectedVertex !== null && selectedVertex !== previousSelectedVertex;
      const svg = renderGraphSvg(graph, {
        width: 640,
        height: 500,
        padding: 84,
        vertexRadius: 32,
        interactive: true,
        selectedVertex,
        animatedEdgeKeys,
        pulseSelection,
        accessibleLabel: copy.accessibility.candidateGraph,
        onVertexActivate: (vertex) => actions.onVertexActivate(vertex),
        getVertexAccessibleLabel: (index, total, selected) =>
          copy.accessibility.candidateVertexLabel(index, total, selected),
      });

      candidateRoot.replaceChildren(svg);
      previousCandidateEdgeKeys = currentEdgeKeys;
      previousSelectedVertex = selectedVertex;

      if (focusVertex !== null) {
        svg.querySelector(`[data-vertex="${focusVertex}"]`)?.focus();
      }
    },

    renderStatus(status) {
      statusRoot.textContent = copy.status[status];
      statusRoot.className = `game-status status-${status}`;
      candidateStageRoot.classList.toggle("is-success", status === "success");
    },
  };

  function renderStaticCopy() {
    productCategoryRoot.textContent = copy.product.category;
    productTitleRoot.textContent = copy.product.name;
    productTaglineRoot.textContent = copy.product.tagline;
    instructionsRoot.textContent = copy.game.instructions;
    deckKickerRoot.textContent = copy.game.deckKicker;
    deckHeadingRoot.textContent = copy.game.deckHeading;
    candidateKickerRoot.textContent = copy.game.candidateKicker;
    candidateHeadingRoot.textContent = copy.game.candidateHeading;
    candidateNoteRoot.textContent = copy.game.candidateNote;
    previousButton.textContent = `← ${copy.game.previous}`;
    previousButton.setAttribute("aria-label", copy.game.previous);
    nextButton.textContent = `${copy.game.next} →`;
    nextButton.setAttribute("aria-label", copy.game.next);
    resetButton.textContent = copy.game.reset;
    checkButton.textContent = copy.game.check;
    navigationRoot.setAttribute("aria-label", copy.game.navigationLabel);
    controlsRoot.setAttribute("aria-label", copy.game.controlsLabel);
    deckRoot.setAttribute("aria-label", copy.accessibility.cardTray);
  }
}
