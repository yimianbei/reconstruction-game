import { circularLayout } from "./layout.js";
import { edgeKey } from "./presentation.js";

const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

export function renderGraphSvg(graph, options) {
  const {
    width,
    height,
    padding,
    vertexRadius,
    interactive = false,
    selectedVertex = null,
    animatedEdgeKeys = new Set(),
    pulseSelection = false,
    accessibleLabel,
    onVertexActivate = null,
    getVertexAccessibleLabel = null,
  } = options;
  const coordinates = circularLayout(graph.vertexCount(), {
    width,
    height,
    padding,
  });
  const svg = createSvgElement("svg");

  svg.classList.add("graph-svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("width", String(width));
  svg.setAttribute("height", String(height));
  svg.setAttribute("aria-label", accessibleLabel);
  svg.setAttribute("role", interactive ? "group" : "img");

  for (let u = 0; u < graph.vertexCount(); u += 1) {
    for (let v = u + 1; v < graph.vertexCount(); v += 1) {
      if (graph.hasEdge(u, v)) {
        svg.append(
          createEdge(
            coordinates[u],
            coordinates[v],
            animatedEdgeKeys.has(edgeKey(u, v)),
          ),
        );
      }
    }
  }

  coordinates.forEach((coordinate, vertex) => {
    if (interactive && vertex === selectedVertex) {
      svg.append(
        createSelectionRing(coordinate, vertexRadius + 9, pulseSelection),
      );
    }

    svg.append(
      createVertex({
        coordinate,
        vertex,
        vertexCount: graph.vertexCount(),
        vertexRadius,
        interactive,
        selected: vertex === selectedVertex,
        onVertexActivate,
        getVertexAccessibleLabel,
      }),
    );
  });

  return svg;
}

function createEdge(from, to, animate) {
  const edge = createSvgElement("line");
  edge.classList.add("graph-edge");
  edge.classList.toggle("graph-edge-new", animate);
  edge.setAttribute("x1", String(from.x));
  edge.setAttribute("y1", String(from.y));
  edge.setAttribute("x2", String(to.x));
  edge.setAttribute("y2", String(to.y));
  return edge;
}

function createSelectionRing(coordinate, radius, pulse) {
  const ring = createSvgElement("circle");
  ring.classList.add("selection-ring");
  ring.classList.toggle("selection-ring-pulse", pulse);
  ring.setAttribute("cx", String(coordinate.x));
  ring.setAttribute("cy", String(coordinate.y));
  ring.setAttribute("r", String(radius));
  ring.setAttribute("aria-hidden", "true");
  return ring;
}

function createVertex({
  coordinate,
  vertex,
  vertexCount,
  vertexRadius,
  interactive,
  selected,
  onVertexActivate,
  getVertexAccessibleLabel,
}) {
  const circle = createSvgElement("circle");
  circle.classList.add("graph-vertex");
  circle.setAttribute("cx", String(coordinate.x));
  circle.setAttribute("cy", String(coordinate.y));
  circle.setAttribute("r", String(vertexRadius));

  if (!interactive) {
    return circle;
  }

  if (typeof getVertexAccessibleLabel !== "function") {
    throw new TypeError(
      "Interactive graph rendering requires a vertex accessible-label formatter.",
    );
  }

  circle.classList.add("graph-vertex-interactive");
  circle.classList.toggle("graph-vertex-selected", selected);
  circle.setAttribute("data-vertex", String(vertex));
  circle.setAttribute("tabindex", "0");
  circle.setAttribute("role", "button");
  circle.setAttribute("aria-pressed", String(selected));
  circle.setAttribute(
    "aria-label",
    getVertexAccessibleLabel(vertex + 1, vertexCount, selected),
  );

  const activate = () => onVertexActivate(vertex);
  circle.addEventListener("click", activate);
  circle.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      activate();
    }
  });

  return circle;
}

function createSvgElement(name) {
  return document.createElementNS(SVG_NAMESPACE, name);
}
