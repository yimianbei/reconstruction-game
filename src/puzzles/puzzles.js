import { Graph } from "../graph/graph.js";

const MIN_INITIAL_VERTEX_COUNT = 3;
const MAX_INITIAL_VERTEX_COUNT = 5;

const PUZZLE_DEFINITIONS = [
  {
    id: "p3",
    title: "The First Reconstruction",
    teachingNote:
      "Every card is obtained by deleting exactly one vertex from the target graph.",
    vertexCount: 3,
    edges: [[0, 1], [1, 2]],
  },
  {
    id: "p4",
    title: "Repeated Cards",
    teachingNote:
      "Repeated isomorphism classes and their multiplicities are part of the deck.",
    vertexCount: 4,
    edges: [[0, 1], [1, 2], [2, 3]],
  },
  {
    id: "k1-3",
    title: "The Star",
    teachingNote:
      "Compare this graph with P4: they have the same order and size but structurally different decks.",
    vertexCount: 4,
    edges: [[0, 1], [0, 2], [0, 3]],
  },
  {
    id: "c4",
    title: "Symmetry",
    teachingNote:
      "Deleting any vertex can produce the same unlabeled card; here every card is P3.",
    vertexCount: 4,
    edges: [[0, 1], [1, 2], [2, 3], [0, 3]],
  },
  {
    id: "paw",
    title: "A Triangle and a Tail",
    teachingNote:
      "A deck with several card types calls for more deliberate reconstruction reasoning.",
    vertexCount: 4,
    edges: [[0, 1], [0, 2], [1, 2], [2, 3]],
  },
  {
    id: "p5",
    title: "A Longer Path",
    teachingNote:
      "The first five-vertex reconstruction has a deck with three isomorphism classes.",
    vertexCount: 5,
    edges: [[0, 1], [1, 2], [2, 3], [3, 4]],
  },
];

validatePuzzleCollection(PUZZLE_DEFINITIONS);

export const PUZZLES = Object.freeze(
  PUZZLE_DEFINITIONS.map((puzzle) => freezePuzzle(puzzle)),
);

export function getPuzzleById(id) {
  if (typeof id !== "string" || id.trim() === "") {
    throw new TypeError("Puzzle id must be a non-empty string.");
  }

  return PUZZLES.find((puzzle) => puzzle.id === id);
}

export function createTargetGraph(puzzle) {
  validatePuzzle(puzzle, "puzzle");
  const graph = new Graph(puzzle.vertexCount);

  for (const [u, v] of puzzle.edges) {
    graph.addEdge(u, v);
  }

  return graph;
}

function validatePuzzleCollection(puzzles) {
  if (!Array.isArray(puzzles)) {
    throw new TypeError("Puzzle collection must be an array.");
  }

  const ids = new Set();

  puzzles.forEach((puzzle, index) => {
    const name = `puzzles[${index}]`;
    validatePuzzle(puzzle, name);

    if (ids.has(puzzle.id)) {
      throw new RangeError(`Puzzle id "${puzzle.id}" is duplicated.`);
    }

    ids.add(puzzle.id);
  });
}

function validatePuzzle(puzzle, name) {
  if (puzzle === null || typeof puzzle !== "object" || Array.isArray(puzzle)) {
    throw new TypeError(`${name} must be a puzzle record.`);
  }

  validateNonEmptyString(puzzle.id, `${name}.id`);
  validateNonEmptyString(puzzle.title, `${name}.title`);
  validateNonEmptyString(puzzle.teachingNote, `${name}.teachingNote`);

  if (!Number.isInteger(puzzle.vertexCount)) {
    throw new TypeError(`${name}.vertexCount must be an integer.`);
  }

  if (
    puzzle.vertexCount < MIN_INITIAL_VERTEX_COUNT ||
    puzzle.vertexCount > MAX_INITIAL_VERTEX_COUNT
  ) {
    throw new RangeError(
      `${name}.vertexCount must be between ${MIN_INITIAL_VERTEX_COUNT} and ${MAX_INITIAL_VERTEX_COUNT}.`,
    );
  }

  if (!Array.isArray(puzzle.edges)) {
    throw new TypeError(`${name}.edges must be an array.`);
  }

  const seenEdges = new Set();

  puzzle.edges.forEach((edge, index) => {
    const edgeName = `${name}.edges[${index}]`;

    if (!Array.isArray(edge) || edge.length !== 2) {
      throw new TypeError(`${edgeName} must be a two-endpoint array.`);
    }

    const [u, v] = edge;

    if (!Number.isInteger(u) || !Number.isInteger(v)) {
      throw new TypeError(`${edgeName} endpoints must be integers.`);
    }

    if (
      u < 0 ||
      u >= puzzle.vertexCount ||
      v < 0 ||
      v >= puzzle.vertexCount
    ) {
      throw new RangeError(
        `${edgeName} endpoints must be between 0 and ${puzzle.vertexCount - 1}.`,
      );
    }

    if (u === v) {
      throw new RangeError(`${edgeName} cannot be a self-loop.`);
    }

    if (u > v) {
      throw new RangeError(
        `${edgeName} must be normalized with the smaller endpoint first.`,
      );
    }

    const edgeKey = `${u}:${v}`;

    if (seenEdges.has(edgeKey)) {
      throw new RangeError(`${edgeName} duplicates edge [${u}, ${v}].`);
    }

    seenEdges.add(edgeKey);
  });
}

function validateNonEmptyString(value, name) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new TypeError(`${name} must be a non-empty string.`);
  }
}

function freezePuzzle(puzzle) {
  const edges = puzzle.edges.map((edge) => Object.freeze([...edge]));

  return Object.freeze({
    ...puzzle,
    edges: Object.freeze(edges),
  });
}
