import { canonicalSignature } from "./canonical.js";
import { Graph } from "./graph.js";

/**
 * Generates one vertex-deleted card for every vertex of graph.
 */
export function generateDeck(graph) {
  validateGraph(graph, "graph");
  const deck = [];

  for (let vertex = 0; vertex < graph.vertexCount(); vertex += 1) {
    deck.push(graph.deleteVertex(vertex));
  }

  return deck;
}

/**
 * Returns the vertex deck as a sorted multiset of canonical card signatures.
 * The array intentionally retains every duplicate entry.
 */
export function deckSignature(graph) {
  return generateDeck(graph)
    .map((card) => canonicalSignature(card))
    .sort(compareStrings);
}

/**
 * Tests exact equality of two unlabeled vertex decks, including multiplicity.
 */
export function decksAreEquivalent(graphA, graphB) {
  validateGraph(graphA, "graphA");
  validateGraph(graphB, "graphB");

  if (graphA.vertexCount() !== graphB.vertexCount()) {
    return false;
  }

  const signatureA = deckSignature(graphA);
  const signatureB = deckSignature(graphB);

  return signatureA.every(
    (cardSignature, index) => cardSignature === signatureB[index],
  );
}

function compareStrings(a, b) {
  if (a < b) {
    return -1;
  }

  if (a > b) {
    return 1;
  }

  return 0;
}

function validateGraph(graph, name) {
  if (!(graph instanceof Graph)) {
    throw new TypeError(`${name} must be a Graph.`);
  }
}
