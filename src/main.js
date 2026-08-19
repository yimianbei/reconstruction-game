import { createGameController } from "./game/controller.js";
import { createTutorialState } from "./onboarding/tutorial.js";
import { PUZZLES } from "./puzzles/puzzles.js";
import { ZH_CN } from "./ui/strings/zh-CN.js";
import { createTutorialView } from "./ui/tutorial-view.js";
import { createGameView } from "./ui/view.js";

document.documentElement.lang = ZH_CN.locale;
document.title = ZH_CN.product.name;

const tutorialRoot = requiredElement("tutorial-screen");
const gameRoot = requiredElement("game-screen");
const puzzleTitleRoot = requiredElement("puzzle-title");
const view = createGameView({
  copy: ZH_CN,
  deckRoot: requiredElement("target-deck"),
  candidateRoot: requiredElement("candidate-graph"),
  candidateStageRoot: requiredElement("candidate-stage"),
  statusRoot: requiredElement("game-status"),
  titleRoot: puzzleTitleRoot,
  levelRoot: requiredElement("level-position"),
  teachingNoteRoot: requiredElement("puzzle-note"),
  deckNoteRoot: requiredElement("deck-note"),
  previousButton: requiredElement("previous-button"),
  nextButton: requiredElement("next-button"),
  resetButton: requiredElement("reset-button"),
  checkButton: requiredElement("check-button"),
  productCategoryRoot: requiredElement("product-category"),
  productTitleRoot: requiredElement("product-title"),
  productTaglineRoot: requiredElement("product-tagline"),
  instructionsRoot: requiredElement("interaction-instructions"),
  deckKickerRoot: requiredElement("deck-kicker"),
  deckHeadingRoot: requiredElement("deck-heading"),
  candidateKickerRoot: requiredElement("candidate-kicker"),
  candidateHeadingRoot: requiredElement("candidate-heading"),
  candidateNoteRoot: requiredElement("candidate-note"),
  navigationRoot: requiredElement("level-navigation"),
  controlsRoot: requiredElement("puzzle-controls"),
});
const controller = createGameController({ puzzles: PUZZLES, view });
const tutorialView = createTutorialView({
  initialState: createTutorialState(),
  copy: ZH_CN,
  root: tutorialRoot,
  progressRoot: requiredElement("tutorial-progress"),
  titleRoot: requiredElement("tutorial-scene-title"),
  visualRoot: requiredElement("tutorial-visual"),
  explanationRoot: requiredElement("tutorial-explanation"),
  secondaryRoot: requiredElement("tutorial-secondary"),
  actionButton: requiredElement("tutorial-action"),
  onComplete: startGame,
});

view.bindActions(controller);
tutorialView.start();

function startGame() {
  tutorialRoot.hidden = true;
  gameRoot.hidden = false;
  document.body.classList.add("game-active");
  controller.start();
  puzzleTitleRoot.focus();
}

function requiredElement(id) {
  const element = document.getElementById(id);

  if (!element) {
    throw new Error(`Required page element #${id} was not found.`);
  }

  return element;
}
