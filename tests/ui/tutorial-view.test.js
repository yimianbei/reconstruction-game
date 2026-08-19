import assert from "node:assert/strict";
import test from "node:test";

import { createTutorialState } from "../../src/onboarding/tutorial.js";
import { ZH_CN } from "../../src/ui/strings/zh-CN.js";
import { createTutorialView } from "../../src/ui/tutorial-view.js";

test("the vertex scene shows one vertex before the edge scene shows two", () => {
  const originalDocument = globalThis.document;
  globalThis.document = createFakeDocument();

  try {
    const roots = createTutorialRoots();
    const view = createTutorialView({
      initialState: createTutorialState(),
      copy: ZH_CN,
      ...roots,
      onComplete() {},
    });

    view.start();
    assert.equal(countClass(roots.visualRoot, "tutorial-vertex"), 1);
    assert.equal(
      roots.visualRoot.children[0].attributes.get("aria-label"),
      "教程示意图：一个顶点。",
    );
    assert.equal(countAttribute(roots.visualRoot, "tabindex", "0"), 0);

    roots.actionButton.click();
    assert.equal(countClass(roots.visualRoot, "tutorial-vertex"), 2);
    assert.equal(countAttribute(roots.visualRoot, "tabindex", "0"), 2);
    assert.equal(countAttribute(roots.visualRoot, "role", "button"), 2);
    assert.equal(roots.titleRoot.focused, true);
  } finally {
    globalThis.document = originalDocument;
  }
});

function createTutorialRoots() {
  return {
    root: new FakeElement("main"),
    progressRoot: new FakeElement("p"),
    titleRoot: new FakeElement("h2"),
    visualRoot: new FakeElement("div"),
    explanationRoot: new FakeElement("p"),
    secondaryRoot: new FakeElement("p"),
    actionButton: new FakeElement("button"),
  };
}

function createFakeDocument() {
  return {
    createElementNS(_namespace, name) {
      return new FakeElement(name);
    },
  };
}

function countClass(element, className) {
  const ownCount = element.classList.contains(className) ? 1 : 0;
  return (
    ownCount +
    element.children.reduce(
      (count, child) => count + countClass(child, className),
      0,
    )
  );
}

function countAttribute(element, name, value) {
  const ownCount = element.attributes.get(name) === value ? 1 : 0;
  return (
    ownCount +
    element.children.reduce(
      (count, child) => count + countAttribute(child, name, value),
      0,
    )
  );
}

class FakeElement {
  constructor(name) {
    this.name = name;
    this.children = [];
    this.dataset = {};
    this.listeners = new Map();
    this.attributes = new Map();
    this.classList = new FakeClassList();
    this.focused = false;
  }

  addEventListener(type, listener) {
    this.listeners.set(type, listener);
  }

  append(...children) {
    this.children.push(...children);
  }

  replaceChildren(...children) {
    this.children = children;
  }

  setAttribute(name, value) {
    this.attributes.set(name, value);
  }

  click() {
    this.listeners.get("click")?.();
  }

  focus() {
    this.focused = true;
  }
}

class FakeClassList {
  constructor() {
    this.classes = new Set();
  }

  add(...classNames) {
    classNames.forEach((className) => this.classes.add(className));
  }

  contains(className) {
    return this.classes.has(className);
  }

  toggle(className, force) {
    if (force) {
      this.classes.add(className);
    } else {
      this.classes.delete(className);
    }
  }
}
