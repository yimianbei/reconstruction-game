const MAX_VERTEX_COUNT = 8;

export function circularLayout(vertexCount, options) {
  validateVertexCount(vertexCount);
  const { width, height, padding = 24 } = validateOptions(options);

  if (vertexCount === 0) {
    return [];
  }

  const centerX = width / 2;
  const centerY = height / 2;

  if (vertexCount === 1) {
    return [{ x: centerX, y: centerY }];
  }

  const radius = Math.min(width, height) / 2 - padding;

  return Array.from({ length: vertexCount }, (_, vertex) => {
    const angle = -Math.PI / 2 + (2 * Math.PI * vertex) / vertexCount;

    return {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    };
  });
}

function validateVertexCount(vertexCount) {
  if (!Number.isInteger(vertexCount)) {
    throw new TypeError("Layout vertex count must be an integer.");
  }

  if (vertexCount < 0 || vertexCount > MAX_VERTEX_COUNT) {
    throw new RangeError(
      `Layout vertex count must be between 0 and ${MAX_VERTEX_COUNT}.`,
    );
  }
}

function validateOptions(options) {
  if (options === null || typeof options !== "object") {
    throw new TypeError("Layout options must be an object.");
  }

  const { width, height, padding = 24 } = options;

  if (!Number.isFinite(width) || width <= 0) {
    throw new RangeError("Layout width must be a positive finite number.");
  }

  if (!Number.isFinite(height) || height <= 0) {
    throw new RangeError("Layout height must be a positive finite number.");
  }

  if (!Number.isFinite(padding) || padding < 0) {
    throw new RangeError("Layout padding must be a non-negative finite number.");
  }

  if (padding * 2 >= Math.min(width, height)) {
    throw new RangeError("Layout padding must leave positive drawing space.");
  }

  return { width, height, padding };
}
