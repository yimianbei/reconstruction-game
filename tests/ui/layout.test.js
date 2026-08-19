import test from "node:test";
import assert from "node:assert/strict";

import { circularLayout } from "../../src/ui/layout.js";

const OPTIONS = { width: 320, height: 240, padding: 30 };

test("circularLayout returns no coordinates for order zero", () => {
  assert.deepEqual(circularLayout(0, OPTIONS), []);
});

test("circularLayout centers a one-vertex graph", () => {
  assert.deepEqual(circularLayout(1, OPTIONS), [{ x: 160, y: 120 }]);
});

test("circularLayout returns one bounded coordinate per vertex for orders 0..8", () => {
  for (let order = 0; order <= 8; order += 1) {
    const coordinates = circularLayout(order, OPTIONS);

    assert.equal(coordinates.length, order);

    for (const { x, y } of coordinates) {
      assert.equal(Number.isFinite(x), true);
      assert.equal(Number.isFinite(y), true);
      assert.equal(x >= OPTIONS.padding && x <= OPTIONS.width - OPTIONS.padding, true);
      assert.equal(y >= OPTIONS.padding && y <= OPTIONS.height - OPTIONS.padding, true);
    }
  }
});

test("circularLayout is deterministic", () => {
  const first = circularLayout(5, OPTIONS);
  const second = circularLayout(5, OPTIONS);

  assert.deepEqual(second, first);
  assert.notEqual(second, first);
});

test("multi-vertex coordinates lie on one circle", () => {
  const coordinates = circularLayout(8, OPTIONS);
  const center = { x: OPTIONS.width / 2, y: OPTIONS.height / 2 };
  const expectedRadius = Math.min(OPTIONS.width, OPTIONS.height) / 2 - OPTIONS.padding;

  for (const { x, y } of coordinates) {
    assert.ok(
      Math.abs(Math.hypot(x - center.x, y - center.y) - expectedRadius) < 1e-10,
    );
  }
});

test("circularLayout rejects unsupported orders and invalid geometry", () => {
  assert.throws(() => circularLayout(-1, OPTIONS), RangeError);
  assert.throws(() => circularLayout(9, OPTIONS), RangeError);
  assert.throws(() => circularLayout(2.5, OPTIONS), TypeError);
  assert.throws(() => circularLayout(3), TypeError);
  assert.throws(
    () => circularLayout(3, { ...OPTIONS, width: 0 }),
    RangeError,
  );
  assert.throws(
    () => circularLayout(3, { ...OPTIONS, height: Number.NaN }),
    RangeError,
  );
  assert.throws(
    () => circularLayout(3, { ...OPTIONS, padding: -1 }),
    RangeError,
  );
  assert.throws(
    () => circularLayout(3, { width: 100, height: 100, padding: 50 }),
    RangeError,
  );
});
