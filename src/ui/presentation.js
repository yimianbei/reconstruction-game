export function edgeKey(vertexA, vertexB) {
  const from = Math.min(vertexA, vertexB);
  const to = Math.max(vertexA, vertexB);
  return `${from}:${to}`;
}

export function graphEdgeKeys(graph) {
  const keys = [];

  for (let u = 0; u < graph.vertexCount(); u += 1) {
    for (let v = u + 1; v < graph.vertexCount(); v += 1) {
      if (graph.hasEdge(u, v)) {
        keys.push(edgeKey(u, v));
      }
    }
  }

  return keys;
}

export function findAddedEdgeKeys(previousEdgeKeys, currentEdgeKeys) {
  const previous = new Set(previousEdgeKeys);
  return new Set(currentEdgeKeys.filter((key) => !previous.has(key)));
}
