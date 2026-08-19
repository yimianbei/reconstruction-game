const PUZZLE_COPY = Object.freeze({
  p3: Object.freeze({
    title: "第一次重构",
    teachingNote: "每张 Card 都来自同一个目标图，重复出现的卡片也要分别保留。",
  }),
  p4: Object.freeze({
    title: "重复的 Cards",
    teachingNote: "注意重复出现的 Card，它们的数量也是信息的一部分。",
  }),
  "k1-3": Object.freeze({
    title: "新的结构",
    teachingNote: "相同数量的顶点和边，也可能产生不同的卡片组。",
  }),
  c4: Object.freeze({
    title: "处处相同",
    teachingNote: "从不同位置删去顶点，可能得到结构相同的 Card。",
  }),
  paw: Object.freeze({
    title: "不同的局部",
    teachingNote: "一组 Cards 可以包含几种不同的结构。",
  }),
  p5: Object.freeze({
    title: "更长的挑战",
    teachingNote: "顶点更多时，仍然要把每张 Card 作为信息的一部分。",
  }),
});

const TUTORIAL_SCENES = Object.freeze({
  vertex: Object.freeze({
    title: "顶点",
    explanation: "这是一个顶点。",
    graphLabel: "教程示意图：一个顶点。",
  }),
  edge: Object.freeze({
    title: "边",
    instruction: "依次选择两个顶点，把它们连起来。",
    complete: "两个顶点之间可以连接一条边。",
    graphLabel: "可交互教程图。依次选择两个顶点来创建边。",
  }),
  graph: Object.freeze({
    title: "图",
    explanation: "顶点和边组成一个图。",
    graphLabel: "教程示意图：由三个顶点和三条边组成的图。",
  }),
  card: Object.freeze({
    title: "Card（卡片）",
    explanation:
      "从一个图中删去一个顶点，以及与它相连的所有边，就得到一张 Card（卡片）。",
    graphLabel: "删除演示的原图。一个顶点及其相连的边已被标出。",
    resultLabel: "删除一个顶点及其相连的边后得到的 Card。",
    beforeCaption: "删除前",
    afterCaption: "Card（卡片）",
  }),
  reconstruction: Object.freeze({
    title: "图重构",
    explanation: "现在，你只能看到这些 Cards。",
    secondary: "试着把原来的图重新构造出来。",
    deckLabel: "由教程示例图生成的完整 Cards。",
  }),
});

export const ZH_CN = Object.freeze({
  locale: "zh-CN",

  product: Object.freeze({
    name: "图重构",
    category: "图论拼图",
    tagline: "只看 Cards，还原隐藏的图。",
    description: "从顶点删除卡片组中重构隐藏图的中文图论拼图。",
  }),

  game: Object.freeze({
    instructions: "依次选择两个顶点来切换边，让你的图生成相同的 Cards。",
    deckKicker: "线索",
    deckHeading: "Cards · 卡片组",
    candidateKicker: "你的重构",
    candidateHeading: "你的图",
    candidateNote: "依次选择两个顶点，切换它们之间的边。",
    check: "检查",
    reset: "重置",
    previous: "上一关",
    next: "下一关",
    navigationLabel: "关卡导航",
    controlsLabel: "游戏操作",
  }),

  formatters: Object.freeze({
    level(current, total) {
      return `第 ${current} / ${total} 关`;
    },

    deckCount(count) {
      return `共 ${count} 张 Cards，每一张都算数。`;
    },
  }),

  status: Object.freeze({
    editing: "依次选择两个顶点来添加或删除一条边，然后检查你的图。",
    mismatch: "还不匹配。这个图生成的 Cards 与目标卡片组不同。",
    success: "重构成功！",
  }),

  accessibility: Object.freeze({
    cardLabel(index, total) {
      return `第 ${index} 张卡片，共 ${total} 张`;
    },

    candidateGraph: "可编辑的候选图。依次选择两个顶点来添加或删除边。",

    candidateVertexLabel(index, total, selected = false) {
      return `候选图顶点 ${index}，共 ${total} 个${selected ? "，已选择" : ""}`;
    },

    selectedSuffix: "，已选择",
    cardTray: "目标 Cards",
  }),

  tutorial: Object.freeze({
    name: "图重构入门教程",

    progress(current, total) {
      return `教程第 ${current} 步，共 ${total} 步`;
    },

    next: "下一步",
    demonstrateDeletion: "删去这个顶点",
    startGame: "开始重构",

    vertexLabel(index, total, selected = false) {
      return `教程顶点 ${index}，共 ${total} 个${selected ? "，已选择" : ""}`;
    },

    cardLabel(index, total) {
      return `教程 Card ${index}，共 ${total} 张`;
    },

    cardCaption(index) {
      return `Card ${index}`;
    },

    scenes: TUTORIAL_SCENES,
  }),

  puzzles: PUZZLE_COPY,
});
