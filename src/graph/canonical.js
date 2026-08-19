import { Graph } from "./graph.js";

/**
 * Returns the exact unlabeled canonical signature of a graph.
 *
 * A permutation maps each new adjacency-matrix position to an original vertex.
 * For each permutation, bits are read from the strict upper triangle in this
 * fixed order: (0,1), (0,2), ..., (0,n-1), (1,2), ..., (n-2,n-1).
 */
export function canonicalSignature(graph) {
  validateGraph(graph, "graph");

  const order = graph.vertexCount();
  const permutation = Array.from({ length: order }, (_, vertex) => vertex);
  let smallestBits = null;

  for (const candidatePermutation of permutations(permutation)) {
    const bits = encodeUpperTriangle(graph, candidatePermutation);

    if (smallestBits === null || bits < smallestBits) {
      smallestBits = bits;
    }
  }

  return `${order}:${smallestBits ?? ""}`;
}

/**
 * Tests graph isomorphism exactly. Cheap invariants only reject impossible
 * matches; graphs that survive them are compared by their canonical forms.
 */
export function areIsomorphic(graphA, graphB) {
  validateGraph(graphA, "graphA");
  validateGraph(graphB, "graphB");

  if (graphA.vertexCount() !== graphB.vertexCount()) {
    return false;
  }

  if (graphA.edgeCount() !== graphB.edgeCount()) {
    return false;
  }

  const degreesA = sortedDegreeSequence(graphA);
  const degreesB = sortedDegreeSequence(graphB);

  if (degreesA.some((degree, index) => degree !== degreesB[index])) {
    return false;
  }

  return canonicalSignature(graphA) === canonicalSignature(graphB);
}

function encodeUpperTriangle(graph, permutation) {
  let bits = "";

  for (let i = 0; i < permutation.length; i += 1) {
    for (let j = i + 1; j < permutation.length; j += 1) {
      bits += graph.hasEdge(permutation[i], permutation[j]) ? "1" : "0";
    }
  }

  return bits;
}

function* permutations(values, start = 0) {
  if (start === values.length) {
    yield values;
    return;
  }

  for (let index = start; index < values.length; index += 1) {
    [values[start], values[index]] = [values[index], values[start]];
    yield* permutations(values, start + 1);
    [values[start], values[index]] = [values[index], values[start]];
  }
}

function sortedDegreeSequence(graph) {
  const degrees = [];

  for (let vertex = 0; vertex < graph.vertexCount(); vertex += 1) {
    degrees.push(graph.degree(vertex));
  }

  return degrees.sort((a, b) => a - b);
}

function validateGraph(graph, name) {
  if (!(graph instanceof Graph)) {
    throw new TypeError(`${name} must be a Graph.`);
  }
}
