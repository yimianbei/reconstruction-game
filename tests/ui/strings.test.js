import test from "node:test";
import assert from "node:assert/strict";

import { PUZZLES } from "../../src/puzzles/puzzles.js";
import { ZH_CN } from "../../src/ui/strings/zh-CN.js";

const EXPECTED_TITLES = {
  p3: "第一次重构",
  p4: "重复的 Cards",
  "k1-3": "新的结构",
  c4: "处处相同",
  paw: "不同的局部",
  p5: "更长的挑战",
};

test("every curated puzzle has complete Chinese public display copy", () => {
  assert.deepEqual(Object.keys(ZH_CN.puzzles), PUZZLES.map((puzzle) => puzzle.id));

  for (const puzzle of PUZZLES) {
    const displayCopy = ZH_CN.puzzles[puzzle.id];

    assert.ok(displayCopy);
    assert.equal(displayCopy.title, EXPECTED_TITLES[puzzle.id]);
    assert.equal(typeof displayCopy.teachingNote, "string");
    assert.notEqual(displayCopy.teachingNote.trim(), "");
  }
});

test("level and deck-count formatters produce deterministic Chinese text", () => {
  assert.equal(ZH_CN.formatters.level(2, 6), "第 2 / 6 关");
  assert.equal(
    ZH_CN.formatters.deckCount(5),
    "共 5 张 Cards，每一张都算数。",
  );
});

test("accessible-label formatters produce the required Chinese labels", () => {
  assert.equal(ZH_CN.accessibility.cardLabel(2, 5), "第 2 张卡片，共 5 张");
  assert.equal(
    ZH_CN.accessibility.candidateVertexLabel(2, 4),
    "候选图顶点 2，共 4 个",
  );
  assert.equal(
    ZH_CN.accessibility.candidateVertexLabel(2, 4, true),
    "候选图顶点 2，共 4 个，已选择",
  );
  assert.equal(
    ZH_CN.accessibility.candidateGraph,
    "可编辑的候选图。依次选择两个顶点来添加或删除边。",
  );
  assert.equal(ZH_CN.accessibility.cardTray, "目标 Cards");
  assert.equal(ZH_CN.accessibility.selectedSuffix, "，已选择");
});

test("tutorial copy covers every scene and its accessible formatters", () => {
  assert.deepEqual(Object.keys(ZH_CN.tutorial.scenes), [
    "vertex",
    "edge",
    "graph",
    "card",
    "reconstruction",
  ]);

  for (const scene of Object.values(ZH_CN.tutorial.scenes)) {
    assert.equal(typeof scene.title, "string");
    assert.notEqual(scene.title.trim(), "");
  }

  assert.equal(ZH_CN.tutorial.progress(2, 5), "教程第 2 步，共 5 步");
  assert.equal(
    ZH_CN.tutorial.vertexLabel(1, 2, true),
    "教程顶点 1，共 2 个，已选择",
  );
  assert.equal(
    ZH_CN.tutorial.cardLabel(3, 3),
    "教程 Card 3，共 3 张",
  );
  assert.equal(ZH_CN.tutorial.cardCaption(3), "Card 3");
});

test("public copy for protected puzzles does not expose obvious graph names", () => {
  const answerTerms = /星|K1,3|C4|四边形|环|三角形|paw|爪/i;

  for (const puzzleId of ["k1-3", "c4", "paw"]) {
    const displayCopy = ZH_CN.puzzles[puzzleId];
    const publicText = `${displayCopy.title} ${displayCopy.teachingNote}`;

    assert.doesNotMatch(publicText, answerTerms, puzzleId);
  }
});

test("the Chinese localization object and nested records are frozen", () => {
  assert.equal(Object.isFrozen(ZH_CN), true);
  assert.equal(Object.isFrozen(ZH_CN.product), true);
  assert.equal(Object.isFrozen(ZH_CN.game), true);
  assert.equal(Object.isFrozen(ZH_CN.formatters), true);
  assert.equal(Object.isFrozen(ZH_CN.status), true);
  assert.equal(Object.isFrozen(ZH_CN.accessibility), true);
  assert.equal(Object.isFrozen(ZH_CN.tutorial), true);
  assert.equal(Object.isFrozen(ZH_CN.tutorial.scenes), true);
  assert.equal(Object.isFrozen(ZH_CN.puzzles), true);

  for (const sceneCopy of Object.values(ZH_CN.tutorial.scenes)) {
    assert.equal(Object.isFrozen(sceneCopy), true);
  }

  for (const puzzleCopy of Object.values(ZH_CN.puzzles)) {
    assert.equal(Object.isFrozen(puzzleCopy), true);
  }

  assert.throws(() => {
    ZH_CN.puzzles.p3.title = "已修改";
  }, TypeError);
  assert.equal(ZH_CN.puzzles.p3.title, "第一次重构");
});
