const MAX_VERTEX_COUNT = 8;

/**
 * A finite simple undirected graph with vertices 0 through n - 1.
 */
export class Graph {
  #adjacency;
  #edgeCount = 0;

  constructor(n) {
    if (!Number.isInteger(n)) {
      throw new TypeError("Graph vertex count must be an integer.");
    }

    if (n < 0 || n > MAX_VERTEX_COUNT) {
      throw new RangeError(
        `Graph vertex count must be between 0 and ${MAX_VERTEX_COUNT}.`,
      );
    }

    this.#adjacency = Array.from({ length: n }, () => new Set());
  }

  vertexCount() {
    return this.#adjacency.length;
  }

  edgeCount() {
    return this.#edgeCount;
  }

  addEdge(u, v) {
    this.#validateVertex(u);
    this.#validateVertex(v);

    if (u === v) {
      throw new RangeError("A simple graph cannot contain a self-loop.");
    }

    if (this.#adjacency[u].has(v)) {
      throw new RangeError(`Edge ${this.#formatEdge(u, v)} already exists.`);
    }

    this.#adjacency[u].add(v);
    this.#adjacency[v].add(u);
    this.#edgeCount += 1;
  }

  removeEdge(u, v) {
    this.#validateVertex(u);
    this.#validateVertex(v);

    if (u === v || !this.#adjacency[u].has(v)) {
      return false;
    }

    this.#adjacency[u].delete(v);
    this.#adjacency[v].delete(u);
    this.#edgeCount -= 1;
    return true;
  }

  hasEdge(u, v) {
    this.#validateVertex(u);
    this.#validateVertex(v);

    return u !== v && this.#adjacency[u].has(v);
  }

  neighbors(v) {
    this.#validateVertex(v);
    return [...this.#adjacency[v]].sort((a, b) => a - b);
  }

  degree(v) {
    this.#validateVertex(v);
    return this.#adjacency[v].size;
  }

  clone() {
    const copy = new Graph(this.vertexCount());

    for (let u = 0; u < this.vertexCount(); u += 1) {
      for (const v of this.#adjacency[u]) {
        if (u < v) {
          copy.addEdge(u, v);
        }
      }
    }

    return copy;
  }

  deleteVertex(vertex) {
    this.#validateVertex(vertex);
    const result = new Graph(this.vertexCount() - 1);

    const relabel = (oldVertex) =>
      oldVertex < vertex ? oldVertex : oldVertex - 1;

    for (let u = 0; u < this.vertexCount(); u += 1) {
      if (u === vertex) {
        continue;
      }

      for (const v of this.#adjacency[u]) {
        if (u < v && v !== vertex) {
          result.addEdge(relabel(u), relabel(v));
        }
      }
    }

    return result;
  }

  #validateVertex(vertex) {
    if (!Number.isInteger(vertex)) {
      throw new TypeError("Vertex index must be an integer.");
    }

    if (vertex < 0 || vertex >= this.vertexCount()) {
      throw new RangeError(
        `Vertex index ${vertex} is outside 0..${this.vertexCount() - 1}.`,
      );
    }
  }

  #formatEdge(u, v) {
    return u < v ? `{${u}, ${v}}` : `{${v}, ${u}}`;
  }
}
