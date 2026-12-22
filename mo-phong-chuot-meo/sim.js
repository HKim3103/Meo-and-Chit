(() => {
  "use strict";

  // =========================================================================
  // CONSTANTS & CONFIGURATION
  // =========================================================================
  const COLS = 28;
  const ROWS = 16;
  const TILE = 48;
  const WORLD_W = COLS * TILE; // 1344
  const WORLD_H = ROWS * TILE; // 768

  const NEST_TILE = { x: 1, y: 8 };
  const NEST_POS = { x: (NEST_TILE.x + 0.5) * TILE, y: (NEST_TILE.y + 0.5) * TILE };

  const MOUSE_RADIUS = 13;
  const CAT_RADIUS = 18;
  const SPEEDS = [0.5, 1, 2];
  const DEFAULT_MICE = 5;
  const MAX_CATS = 7;
  const MAX_NESTS = 6;
  const BEST_TIME_KEY = "chuot-len-meo-records-v2";
  const MEMORY_STORAGE_KEY = "chuot-len-meo-memory-v1";

  const MOUSE_ROLES = [
    {
      id: "sprinter",
      label: "Đột kích",
      color: "#d96c27",
      dangerMult: 0.66,
      speedMult: 1.14,
      coverMult: 0.9,
      hearMult: 1.12,
      trapSenseBonus: 0,
      crowdPenalty: 2.8,
    },
    {
      id: "ghost",
      label: "Ẩn thân",
      color: "#2b8f64",
      dangerMult: 1.5,
      speedMult: 0.97,
      coverMult: 2.15,
      hearMult: 0.55,
      trapSenseBonus: 0.9 * TILE,
      crowdPenalty: 3.1,
    },
    {
      id: "flanker",
      label: "Đánh vòng",
      color: "#2e7eb8",
      dangerMult: 1.15,
      speedMult: 1.03,
      coverMult: 1.35,
      hearMult: 0.88,
      trapSenseBonus: 0.45 * TILE,
      crowdPenalty: 4.9,
    },
    {
      id: "scout",
      label: "Trinh sát",
      color: "#9d50b8",
      dangerMult: 0.96,
      speedMult: 1.08,
      coverMult: 1.1,
      hearMult: 0.95,
      trapSenseBonus: 2.0 * TILE,
      crowdPenalty: 3.5,
    },
  ];

  const MOUSE_COATS = [
    { name: "Xám tro", body: "#8d8684", stroke: "#4d4543", ear: "#f2a7af", tail: "#e8a1a5" },
    { name: "Kem sữa", body: "#cbbba3", stroke: "#695a48", ear: "#f2b2b6", tail: "#e8b4b4" },
    { name: "Nâu quế", body: "#a17962", stroke: "#53392c", ear: "#efb0b4", tail: "#dfa1a3" },
    { name: "Bạch tạng", body: "#ebe5dd", stroke: "#756b62", ear: "#f5a5b0", tail: "#f0b0ba" },
    { name: "Đen khói", body: "#5d5a60", stroke: "#2c292f", ear: "#dc9aa4", tail: "#cf939c" },
  ];

  const CAT_COATS = [
    { name: "Mướp vàng", body: "#e7913d", dark: "#b55d18", light: "#fce5c6", ear: "#f2a3a0", tailTip: "#fce5c6", eye: "#2f4f22", pattern: "tabby" },
    { name: "Mèo mun", body: "#3c3f48", dark: "#22242a", light: "#f3ede2", ear: "#d99296", tailTip: "#f3ede2", eye: "#e3c53c", pattern: "tuxedo" },
    { name: "Tam thể", body: "#f4ece1", dark: "#3f3530", accent: "#dc7a2d", light: "#fffaf2", ear: "#efb0ad", tailTip: "#dc7a2d", eye: "#466e35", pattern: "calico" },
    { name: "Mèo xám", body: "#84909d", dark: "#56616d", light: "#dfe5ea", ear: "#dca3a7", tailTip: "#dfe5ea", eye: "#528c68", pattern: "tabby" },
  ];

  const CAT_LESSON_LINES = [
    "Né nón nhìn xa hơn!",
    "Rón rén kỹ hơn!",
    "Nép sát tường an toàn!",
    "Ghi nhớ chỗ mèo rình!",
    "Chạy bền & phản xạ nhanh!",
    "Vòng rộng tránh góc khuất!",
  ];

  const TRAP_LESSON_LINES = [
    "Nhớ tránh bẫy vừa sập!",
    "Đánh hơi bẫy xa hơn!",
    "Không liều qua sát bẫy!",
    "Cảnh giác bẫy kể cả khi chạy!",
    "Ghi nhớ khu vực nguy hiểm!",
  ];

  const PRESETS = [
    {
      level: 1,
      name: "Bếp nhỏ",
      fullName: "Bếp nhỏ yên bình",
      difficulty: "Rất dễ",
      diffClass: "diff-very-easy",
      parTime: 30,
      starterMice: 5,
      catSpeedMult: 0.84,
      catVisionTiles: 4.3,
      catFovDeg: 66,
      catAlertRate: 0.76,
      walls: [
        [5, 4], [6, 4], [7, 4],
        [5, 11], [6, 11], [7, 11],
        [13, 6], [13, 7], [13, 8], [13, 9],
        [19, 4], [20, 4], [19, 11], [20, 11],
      ],
      cats: [{ x: 16, y: 8, dir: Math.PI }],
      cheeses: [{ x: 9, y: 3 }, { x: 10, y: 12 }, { x: 20, y: 7 }, { x: 24, y: 4 }],
      traps: [],
    },
    {
      level: 2,
      name: "Tủ bánh",
      fullName: "Góc tủ bánh",
      difficulty: "Rất dễ",
      diffClass: "diff-very-easy",
      parTime: 34,
      starterMice: 5,
      catSpeedMult: 0.88,
      catVisionTiles: 4.6,
      catFovDeg: 70,
      catAlertRate: 0.84,
      walls: [
        [4, 6], [4, 7], [4, 10],
        [8, 3], [9, 3], [10, 3], [8, 12], [9, 12], [10, 12],
        [14, 5], [14, 6], [14, 7], [14, 9], [14, 10],
        [20, 4], [20, 5], [20, 10], [20, 11],
      ],
      cats: [{ x: 16, y: 4, dir: Math.PI }, { x: 22, y: 12, dir: Math.PI }],
      cheeses: [{ x: 7, y: 2 }, { x: 12, y: 13 }, { x: 17, y: 3 }, { x: 23, y: 7 }, { x: 24, y: 12 }],
      traps: [{ x: 11, y: 8 }],
    },
    {
      level: 3,
      name: "Phòng ăn",
      fullName: "Phòng ăn đôi",
      difficulty: "Dễ",
      diffClass: "diff-easy",
      parTime: 38,
      starterMice: 5,
      catSpeedMult: 0.92,
      catVisionTiles: 4.9,
      catFovDeg: 74,
      catAlertRate: 0.9,
      walls: [
        [3, 6], [3, 7], [3, 10], [3, 11],
        [7, 3], [8, 3], [9, 3], [7, 4],
        [7, 11], [8, 11], [9, 11], [9, 12],
        [13, 6], [14, 6], [15, 6], [13, 9], [14, 9], [15, 9],
        [20, 4], [20, 5], [20, 10], [20, 11],
      ],
      cats: [{ x: 11, y: 4, dir: 0 }, { x: 22, y: 11, dir: Math.PI }],
      cheeses: [{ x: 6, y: 2 }, { x: 12, y: 12 }, { x: 16, y: 4 }, { x: 22, y: 6 }, { x: 25, y: 12 }],
      traps: [{ x: 10, y: 7 }, { x: 18, y: 11 }],
    },
    {
      level: 4,
      name: "Gia vị",
      fullName: "Quầy gia vị",
      difficulty: "Dễ",
      diffClass: "diff-easy",
      parTime: 42,
      starterMice: 5,
      catSpeedMult: 0.95,
      catVisionTiles: 5.2,
      catFovDeg: 76,
      catAlertRate: 0.96,
      walls: [
        [5, 3], [5, 4], [5, 11], [5, 12],
        [10, 5], [10, 6], [10, 9], [10, 10],
        [15, 3], [15, 4], [15, 11], [15, 12],
        [20, 5], [20, 6], [20, 9], [20, 10],
        [24, 7], [24, 8],
      ],
      cats: [{ x: 12, y: 4, dir: Math.PI / 2 }, { x: 17, y: 11, dir: -Math.PI / 2 }, { x: 22, y: 6, dir: Math.PI }],
      cheeses: [{ x: 8, y: 2 }, { x: 13, y: 8 }, { x: 14, y: 13 }, { x: 19, y: 3 }, { x: 22, y: 12 }, { x: 26, y: 4 }],
      traps: [{ x: 9, y: 7 }, { x: 15, y: 8 }, { x: 21, y: 9 }],
    },
    {
      level: 5,
      name: "Phòng bếp",
      fullName: "Phòng bếp bận rộn",
      difficulty: "Vừa",
      diffClass: "diff-medium",
      parTime: 46,
      starterMice: 5,
      catSpeedMult: 0.99,
      catVisionTiles: 5.4,
      catFovDeg: 79,
      catAlertRate: 1.0,
      walls: [
        [3, 6], [3, 7], [3, 10], [3, 11],
        [7, 3], [8, 3], [9, 3], [10, 3], [7, 4], [8, 4],
        [7, 11], [8, 11], [9, 11], [10, 11], [10, 12],
        [13, 6], [14, 6], [15, 6], [13, 7], [14, 7], [15, 7], [13, 9], [14, 9],
        [19, 3], [19, 4], [19, 5], [19, 10], [19, 11], [19, 12],
        [23, 6], [23, 7], [23, 8], [23, 9],
      ],
      cats: [{ x: 11, y: 4, dir: 0 }, { x: 17, y: 12, dir: Math.PI }, { x: 22, y: 6, dir: Math.PI }],
      cheeses: [{ x: 6, y: 2 }, { x: 12, y: 12 }, { x: 16, y: 4 }, { x: 21, y: 6 }, { x: 25, y: 3 }, { x: 25, y: 12 }],
      traps: [{ x: 9, y: 7 }, { x: 17, y: 11 }, { x: 22, y: 4 }],
    },
    {
      level: 6,
      name: "Mê cung",
      fullName: "Mê cung kho gạo",
      difficulty: "Vừa",
      diffClass: "diff-medium",
      parTime: 52,
      starterMice: 5,
      catSpeedMult: 1.02,
      catVisionTiles: 5.6,
      catFovDeg: 82,
      catAlertRate: 1.05,
      walls: [
        [3, 4], [3, 5], [3, 6], [3, 10], [3, 11], [3, 12],
        [6, 1], [6, 2], [6, 3], [6, 6], [6, 7], [6, 8], [6, 9], [6, 12], [6, 13],
        [9, 3], [9, 4], [9, 5], [9, 9], [9, 10], [9, 11], [9, 14],
        [12, 2], [12, 3], [12, 6], [12, 7], [12, 11], [12, 12], [12, 13],
        [15, 1], [15, 2], [15, 5], [15, 6], [15, 9], [15, 10], [15, 12],
        [18, 3], [18, 4], [18, 7], [18, 8], [18, 9], [18, 13], [18, 14],
        [21, 2], [21, 3], [21, 6], [21, 10], [21, 11], [21, 12],
        [24, 4], [24, 5], [24, 6], [24, 9], [24, 10], [24, 11],
      ],
      cats: [{ x: 10, y: 7, dir: Math.PI / 2 }, { x: 14, y: 12, dir: 0 }, { x: 19, y: 5, dir: Math.PI }, { x: 23, y: 13, dir: Math.PI }],
      cheeses: [{ x: 4, y: 2 }, { x: 8, y: 13 }, { x: 14, y: 4 }, { x: 16, y: 11 }, { x: 22, y: 8 }, { x: 25, y: 2 }],
      traps: [{ x: 7, y: 5 }, { x: 13, y: 9 }, { x: 19, y: 11 }, { x: 22, y: 13 }],
    },
    {
      level: 7,
      name: "Kho phô mai",
      fullName: "Kho phô mai",
      difficulty: "Vừa",
      diffClass: "diff-medium",
      parTime: 58,
      starterMice: 5,
      catSpeedMult: 1.05,
      catVisionTiles: 5.8,
      catFovDeg: 84,
      catAlertRate: 1.1,
      walls: [
        [4, 5], [4, 6], [4, 9], [4, 10],
        [8, 3], [8, 4], [8, 11], [8, 12],
        [12, 6], [12, 9],
        [15, 3], [15, 4], [15, 7], [15, 8], [15, 11], [15, 12],
        [19, 5], [19, 6], [19, 9], [19, 10],
        [22, 2], [22, 3], [22, 12], [22, 13],
      ],
      cats: [{ x: 10, y: 5, dir: Math.PI * 0.8 }, { x: 13, y: 12, dir: 0 }, { x: 17, y: 10, dir: -Math.PI / 2 }, { x: 23, y: 7, dir: Math.PI }],
      cheeses: [{ x: 13, y: 2 }, { x: 13, y: 13 }, { x: 20, y: 7 }, { x: 24, y: 4 }, { x: 25, y: 8 }, { x: 24, y: 11 }, { x: 25, y: 2 }],
      traps: [{ x: 10, y: 8 }, { x: 17, y: 5 }, { x: 21, y: 8 }, { x: 13, y: 10 }, { x: 24, y: 13 }],
    },
    {
      level: 8,
      name: "Hành lang",
      fullName: "Hành lang song song",
      difficulty: "Khó",
      diffClass: "diff-hard",
      parTime: 64,
      starterMice: 5,
      catSpeedMult: 1.08,
      catVisionTiles: 6.0,
      catFovDeg: 87,
      catAlertRate: 1.15,
      walls: [
        [5, 4], [6, 4], [7, 4], [8, 4], [10, 4], [11, 4], [12, 4], [13, 4], [15, 4], [16, 4], [17, 4], [18, 4], [20, 4], [21, 4], [22, 4],
        [5, 11], [6, 11], [7, 11], [8, 11], [10, 11], [11, 11], [12, 11], [13, 11], [15, 11], [16, 11], [17, 11], [18, 11], [20, 11], [21, 11], [22, 11],
        [9, 7], [9, 8], [16, 7], [16, 8], [23, 7], [23, 8],
      ],
      cats: [{ x: 11, y: 2, dir: 0 }, { x: 19, y: 2, dir: Math.PI }, { x: 13, y: 7, dir: Math.PI }, { x: 20, y: 13, dir: Math.PI }, { x: 25, y: 6, dir: Math.PI }],
      cheeses: [{ x: 12, y: 1 }, { x: 24, y: 2 }, { x: 13, y: 9 }, { x: 20, y: 7 }, { x: 25, y: 8 }, { x: 14, y: 13 }, { x: 24, y: 13 }],
      traps: [{ x: 9, y: 3 }, { x: 14, y: 2 }, { x: 12, y: 8 }, { x: 19, y: 7 }, { x: 9, y: 12 }, { x: 19, y: 12 }],
    },
    {
      level: 9,
      name: "Ngã tư",
      fullName: "Ngã tư nguy hiểm",
      difficulty: "Khó",
      diffClass: "diff-hard",
      parTime: 70,
      starterMice: 5,
      catSpeedMult: 1.1,
      catVisionTiles: 6.2,
      catFovDeg: 89,
      catAlertRate: 1.2,
      walls: [
        [7, 2], [7, 3], [7, 4], [7, 11], [7, 12], [7, 13],
        [11, 5], [11, 6], [11, 9], [11, 10],
        [15, 2], [15, 3], [15, 4], [15, 11], [15, 12], [15, 13],
        [19, 5], [19, 6], [19, 9], [19, 10],
        [23, 2], [23, 3], [23, 12], [23, 13],
        [13, 7], [13, 8],
      ],
      cats: [{ x: 9, y: 4, dir: Math.PI / 2 }, { x: 9, y: 12, dir: -Math.PI / 2 }, { x: 17, y: 7, dir: Math.PI }, { x: 21, y: 3, dir: Math.PI / 2 }, { x: 22, y: 12, dir: Math.PI }],
      cheeses: [{ x: 9, y: 1 }, { x: 9, y: 14 }, { x: 14, y: 5 }, { x: 14, y: 10 }, { x: 18, y: 2 }, { x: 18, y: 13 }, { x: 25, y: 5 }, { x: 25, y: 10 }],
      traps: [{ x: 7, y: 7 }, { x: 11, y: 3 }, { x: 11, y: 12 }, { x: 15, y: 7 }, { x: 19, y: 3 }, { x: 19, y: 12 }, { x: 23, y: 8 }],
    },
    {
      level: 10,
      name: "Pháo đài",
      fullName: "Pháo đài bếp trưởng",
      difficulty: "Rất khó",
      diffClass: "diff-very-hard",
      parTime: 76,
      starterMice: 5,
      catSpeedMult: 1.12,
      catVisionTiles: 6.3,
      catFovDeg: 92,
      catAlertRate: 1.24,
      walls: [
        [4, 4], [4, 5], [4, 10], [4, 11],
        [9, 3], [10, 3], [11, 3], [12, 3], [15, 3], [16, 3], [17, 3], [18, 3], [19, 3],
        [9, 12], [10, 12], [11, 12], [12, 12], [15, 12], [16, 12], [17, 12], [18, 12], [19, 12],
        [9, 4], [9, 5], [9, 10], [9, 11],
        [19, 4], [19, 5], [19, 10], [19, 11],
        [13, 6], [15, 6], [13, 9], [15, 9],
        [23, 4], [23, 5], [23, 10], [23, 11],
      ],
      cats: [
        { x: 7, y: 4, dir: Math.PI / 2 }, { x: 7, y: 11, dir: -Math.PI / 2 },
        { x: 14, y: 5, dir: 0 }, { x: 14, y: 10, dir: Math.PI },
        { x: 21, y: 4, dir: Math.PI / 2 }, { x: 22, y: 11, dir: Math.PI },
      ],
      cheeses: [
        { x: 11, y: 2 }, { x: 17, y: 13 },
        { x: 11, y: 5 }, { x: 17, y: 5 }, { x: 11, y: 10 }, { x: 17, y: 10 },
        { x: 25, y: 3 }, { x: 25, y: 12 },
      ],
      traps: [{ x: 9, y: 7 }, { x: 13, y: 3 }, { x: 14, y: 12 }, { x: 19, y: 8 }, { x: 22, y: 4 }, { x: 22, y: 11 }, { x: 16, y: 7 }],
    },
    {
      level: 11,
      name: "Xưởng nướng",
      fullName: "Xưởng nướng đêm",
      difficulty: "Rất khó",
      diffClass: "diff-very-hard",
      parTime: 82,
      starterMice: 5,
      catSpeedMult: 1.14,
      catVisionTiles: 6.5,
      catFovDeg: 94,
      catAlertRate: 1.28,
      walls: [
        [4, 2], [4, 3], [4, 12], [4, 13],
        [7, 5], [8, 5], [9, 5], [7, 10], [8, 10], [9, 10],
        [12, 2], [12, 3], [12, 7], [12, 8], [12, 12], [12, 13],
        [16, 4], [17, 4], [18, 4], [16, 11], [17, 11], [18, 11],
        [21, 2], [21, 3], [21, 7], [21, 8], [21, 12], [21, 13],
        [24, 5], [24, 10],
      ],
      cats: [
        { x: 8, y: 3, dir: 0 }, { x: 8, y: 12, dir: 0 },
        { x: 14, y: 6, dir: Math.PI }, { x: 17, y: 9, dir: 0 },
        { x: 23, y: 3, dir: Math.PI }, { x: 23, y: 12, dir: Math.PI },
      ],
      cheeses: [
        { x: 6, y: 2 }, { x: 6, y: 13 }, { x: 10, y: 7 }, { x: 14, y: 2 },
        { x: 14, y: 13 }, { x: 19, y: 7 }, { x: 23, y: 6 }, { x: 25, y: 2 }, { x: 25, y: 13 },
      ],
      traps: [
        { x: 6, y: 7 }, { x: 10, y: 3 }, { x: 10, y: 12 }, { x: 14, y: 9 },
        { x: 19, y: 3 }, { x: 19, y: 12 }, { x: 22, y: 6 }, { x: 22, y: 9 },
      ],
    },
    {
      level: 12,
      name: "Bẫy rập",
      fullName: "Mê cung bẫy rập",
      difficulty: "Rất khó",
      diffClass: "diff-very-hard",
      parTime: 88,
      starterMice: 5,
      catSpeedMult: 1.16,
      catVisionTiles: 6.6,
      catFovDeg: 96,
      catAlertRate: 1.32,
      walls: [
        [3, 3], [3, 4], [3, 5], [3, 10], [3, 11], [3, 12],
        [6, 2], [6, 5], [6, 6], [6, 9], [6, 10], [6, 13],
        [9, 3], [9, 4], [9, 7], [9, 8], [9, 11], [9, 12],
        [12, 1], [12, 2], [12, 5], [12, 6], [12, 9], [12, 10], [12, 13], [12, 14],
        [15, 3], [15, 4], [15, 7], [15, 8], [15, 11], [15, 12],
        [18, 2], [18, 5], [18, 6], [18, 9], [18, 10], [18, 13],
        [21, 3], [21, 4], [21, 7], [21, 8], [21, 11], [21, 12],
        [24, 5], [24, 6], [24, 9], [24, 10],
      ],
      cats: [
        { x: 7, y: 3, dir: 0 }, { x: 7, y: 12, dir: 0 },
        { x: 13, y: 4, dir: Math.PI / 2 }, { x: 16, y: 11, dir: Math.PI },
        { x: 22, y: 6, dir: Math.PI / 2 }, { x: 23, y: 13, dir: Math.PI },
      ],
      cheeses: [
        { x: 5, y: 1 }, { x: 8, y: 14 }, { x: 11, y: 4 }, { x: 14, y: 13 },
        { x: 17, y: 3 }, { x: 20, y: 12 }, { x: 23, y: 2 }, { x: 26, y: 7 }, { x: 26, y: 13 },
      ],
      traps: [
        { x: 5, y: 7 }, { x: 8, y: 4 }, { x: 8, y: 11 }, { x: 11, y: 8 },
        { x: 14, y: 6 }, { x: 14, y: 10 }, { x: 17, y: 8 }, { x: 20, y: 4 },
        { x: 23, y: 11 }, { x: 24, y: 3 },
      ],
    },
    {
      level: 13,
      name: "Hầm Vua Mèo",
      fullName: "Hầm dự trữ Vua Mèo",
      difficulty: "Cực khó",
      diffClass: "diff-extreme",
      parTime: 94,
      starterMice: 5,
      catSpeedMult: 1.18,
      catVisionTiles: 6.8,
      catFovDeg: 98,
      catAlertRate: 1.36,
      walls: [
        [4, 4], [4, 5], [4, 10], [4, 11],
        [8, 2], [8, 3], [8, 7], [8, 8], [8, 12], [8, 13],
        [12, 4], [12, 5], [12, 10], [12, 11],
        [15, 2], [15, 3], [15, 7], [15, 8], [15, 12], [15, 13],
        [19, 4], [19, 5], [19, 10], [19, 11],
        [23, 2], [23, 3], [23, 6], [23, 9], [23, 12], [23, 13],
      ],
      cats: [
        { x: 7, y: 5, dir: 0 }, { x: 7, y: 11, dir: 0 },
        { x: 11, y: 12, dir: -Math.PI / 2 }, { x: 14, y: 6, dir: Math.PI },
        { x: 18, y: 4, dir: 0 }, { x: 18, y: 10, dir: 0 },
        { x: 22, y: 7, dir: Math.PI },
      ],
      cheeses: [
        { x: 6, y: 1 }, { x: 6, y: 14 }, { x: 11, y: 2 }, { x: 11, y: 8 },
        { x: 14, y: 13 }, { x: 18, y: 2 }, { x: 18, y: 8 }, { x: 21, y: 13 },
        { x: 25, y: 4 }, { x: 25, y: 11 },
      ],
      traps: [
        { x: 6, y: 8 }, { x: 10, y: 5 }, { x: 10, y: 11 }, { x: 13, y: 8 },
        { x: 17, y: 5 }, { x: 17, y: 11 }, { x: 21, y: 3 }, { x: 21, y: 8 },
        { x: 21, y: 12 }, { x: 24, y: 7 },
      ],
    },
    {
      level: 14,
      name: "Cấm địa",
      fullName: "Cấm địa lồng sắt",
      difficulty: "Cực khó",
      diffClass: "diff-extreme",
      parTime: 102,
      starterMice: 5,
      catSpeedMult: 1.21,
      catVisionTiles: 7.0,
      catFovDeg: 101,
      catAlertRate: 1.4,
      walls: [
        [5, 2], [5, 3], [5, 6], [5, 9], [5, 12], [5, 13],
        [9, 4], [9, 5], [9, 10], [9, 11],
        [13, 1], [13, 2], [13, 5], [13, 6], [13, 9], [13, 10], [13, 13], [13, 14],
        [17, 4], [17, 5], [17, 10], [17, 11],
        [21, 2], [21, 3], [21, 6], [21, 9], [21, 12], [21, 13],
        [24, 5], [24, 10],
      ],
      cats: [
        { x: 7, y: 4, dir: Math.PI / 2 }, { x: 7, y: 11, dir: -Math.PI / 2 },
        { x: 11, y: 7, dir: 0 }, { x: 15, y: 3, dir: Math.PI / 2 },
        { x: 15, y: 12, dir: -Math.PI / 2 }, { x: 19, y: 7, dir: Math.PI },
        { x: 23, y: 7, dir: Math.PI },
      ],
      cheeses: [
        { x: 7, y: 1 }, { x: 7, y: 14 }, { x: 11, y: 2 }, { x: 11, y: 13 },
        { x: 15, y: 7 }, { x: 19, y: 2 }, { x: 19, y: 13 }, { x: 23, y: 2 },
        { x: 23, y: 13 }, { x: 26, y: 4 }, { x: 26, y: 11 },
      ],
      traps: [
        { x: 6, y: 7 }, { x: 9, y: 2 }, { x: 9, y: 13 }, { x: 11, y: 5 },
        { x: 11, y: 10 }, { x: 15, y: 5 }, { x: 15, y: 10 }, { x: 19, y: 4 },
        { x: 19, y: 11 }, { x: 22, y: 7 }, { x: 25, y: 6 }, { x: 25, y: 9 },
      ],
    },
    {
      level: 15,
      name: "Huyền Thoại",
      fullName: "Đại tiệc Huyền Thoại",
      difficulty: "Địa ngục",
      diffClass: "diff-hell",
      parTime: 112,
      starterMice: 5,
      catSpeedMult: 1.24,
      catVisionTiles: 7.2,
      catFovDeg: 104,
      catAlertRate: 1.45,
      walls: [
        [4, 3], [4, 4], [4, 11], [4, 12],
        [7, 6], [7, 7], [7, 8], [7, 9],
        [10, 2], [10, 3], [10, 12], [10, 13],
        [13, 4], [14, 4], [13, 11], [14, 11],
        [16, 6], [16, 9],
        [19, 2], [19, 3], [19, 12], [19, 13],
        [22, 5], [22, 6], [22, 9], [22, 10],
        [25, 7], [25, 8],
      ],
      cats: [
        { x: 8, y: 4, dir: 0 }, { x: 8, y: 12, dir: 0 },
        { x: 12, y: 7, dir: Math.PI }, { x: 15, y: 2, dir: 0 },
        { x: 15, y: 13, dir: 0 }, { x: 20, y: 7, dir: Math.PI },
        { x: 24, y: 4, dir: Math.PI },
      ],
      cheeses: [
        { x: 6, y: 1 }, { x: 6, y: 14 }, { x: 12, y: 2 }, { x: 12, y: 13 },
        { x: 14, y: 7 }, { x: 18, y: 5 }, { x: 18, y: 10 }, { x: 21, y: 1 },
        { x: 21, y: 14 }, { x: 24, y: 2 }, { x: 24, y: 13 }, { x: 26, y: 6 },
      ],
      traps: [
        { x: 6, y: 4 }, { x: 6, y: 11 }, { x: 9, y: 7 }, { x: 11, y: 4 },
        { x: 11, y: 11 }, { x: 14, y: 2 }, { x: 14, y: 13 }, { x: 17, y: 7 },
        { x: 19, y: 5 }, { x: 19, y: 10 }, { x: 21, y: 7 }, { x: 23, y: 4 },
        { x: 23, y: 11 }, { x: 25, y: 3 },
      ],
    },
  ];

  // =========================================================================
  // DOM REFERENCES
  // =========================================================================
  const canvas = document.getElementById("simCanvas");
  const ctx = canvas.getContext("2d");

  const stateBadge = document.getElementById("stateBadge");
  const timerValueEl = document.getElementById("timerValue");
  const scoreDeliveredEl = document.getElementById("scoreDelivered");
  const scoreCaughtEl = document.getElementById("scoreCaught");
  const countMiceEl = document.getElementById("countMice");
  const countCatsEl = document.getElementById("countCats");
  const countCheeseEl = document.getElementById("countCheese");
  const countTrapsEl = document.getElementById("countTraps");
  const hintBanner = document.getElementById("hintBanner");

  const CAT_HUNTER_ESCAPE_LINES = [
    "Rút kinh nghiệm: Đuổi nhanh hơn!",
    "Nhớ đường tẩu thoát rồi!",
    "Lần sau không để sổng nữa!",
    "Kéo dài truy đuổi hơn!",
  ];

  const CAT_HUNTER_STOLEN_LINES = [
    "Mất phô mai! Tuần tra kỹ hơn!",
    "Ghi nhớ chỗ chuột hay lấy!",
    "Mở rộng tầm quan sát!",
    "Đón đầu lối này vòng sau!",
  ];

  const CAT_HUNTER_DECOY_LINES = [
    "Rút kinh nghiệm: Coi chừng mồi nhử!",
    "Lần sau không dễ bị dụ!",
  ];

  const btnLessonMenu = document.getElementById("btnLessonMenu");
  const lessonPopover = document.getElementById("lessonPopover");
  const lessonCountEl = document.getElementById("lessonCount");
  const catLessonCountEl = document.getElementById("catLessonCount");
  const lessonTierEl = document.getElementById("lessonTier");
  const lessonSummaryEl = document.getElementById("lessonSummary");
  const btnClearMemory = document.getElementById("btnClearMemory");
  const btnClearCatMemory = document.getElementById("btnClearCatMemory");
  const btnClearAllMemory = document.getElementById("btnClearAllMemory");
  const catLessonTierEl = document.getElementById("catLessonTier");
  const catLessonSummaryEl = document.getElementById("catLessonSummary");
  const catSkillVisionPctEl = document.getElementById("catSkillVisionPct");
  const catSkillVisionBarEl = document.getElementById("catSkillVisionBar");
  const catSkillChasePctEl = document.getElementById("catSkillChasePct");
  const catSkillChaseBarEl = document.getElementById("catSkillChaseBar");
  const catSkillCounterPctEl = document.getElementById("catSkillCounterPct");
  const catSkillCounterBarEl = document.getElementById("catSkillCounterBar");
  const skillCautionPctEl = document.getElementById("skillCautionPct");
  const skillCautionBarEl = document.getElementById("skillCautionBar");
  const skillTrapPctEl = document.getElementById("skillTrapPct");
  const skillTrapBarEl = document.getElementById("skillTrapBar");
  const skillStealthPctEl = document.getElementById("skillStealthPct");
  const skillStealthBarEl = document.getElementById("skillStealthBar");

  const toolBtns = Array.from(document.querySelectorAll(".tool-btn"));
  const btnPlayPause = document.getElementById("btnPlayPause");
  const iconPause = document.getElementById("iconPause");
  const iconPlay = document.getElementById("iconPlay");
  const btnAutoPlay = document.getElementById("btnAutoPlay");
  const autoPlayLabel = document.getElementById("autoPlayLabel");
  const btnSpeed = document.getElementById("btnSpeed");
  const speedLabel = document.getElementById("speedLabel");
  const btnViewMenu = document.getElementById("btnViewMenu");
  const viewPopover = document.getElementById("viewPopover");
  const btnPreset = document.getElementById("btnPreset");
  const presetDiffDot = document.getElementById("presetDiffDot");
  const presetLabel = document.getElementById("presetLabel");
  const levelBackdrop = document.getElementById("levelBackdrop");
  const levelGrid = document.getElementById("levelGrid");
  const btnCloseLevels = document.getElementById("btnCloseLevels");
  const optKeepMemoryOnLevel = document.getElementById("optKeepMemoryOnLevel");
  const totalStarsLabel = document.getElementById("totalStarsLabel");
  const btnOpenLevelsFromSummary = document.getElementById("btnOpenLevelsFromSummary");
  const btnClearExtras = document.getElementById("btnClearExtras");
  const btnReset = document.getElementById("btnReset");
  const btnAudio = document.getElementById("btnAudio");
  const btnHelp = document.getElementById("btnHelp");
  const helpBackdrop = document.getElementById("helpBackdrop");
  const btnCloseHelp = document.getElementById("btnCloseHelp");
  const btnGotItHelp = document.getElementById("btnGotItHelp");
  const btnTestSound = document.getElementById("btnTestSound");
  const iconAudioOn = document.getElementById("iconAudioOn");
  const iconAudioOff = document.getElementById("iconAudioOff");

  const optVision = document.getElementById("optVision");
  const optPath = document.getElementById("optPath");
  const optRoles = document.getElementById("optRoles");
  const optMemory = document.getElementById("optMemory");
  const optDanger = document.getElementById("optDanger");
  const optGrid = document.getElementById("optGrid");
  const optAutoCheese = document.getElementById("optAutoCheese");
  const optMusic = document.getElementById("optMusic");
  const optSfx = document.getElementById("optSfx");
  const optVolume = document.getElementById("optVolume");
  const optVolumeVal = document.getElementById("optVolumeVal");

  const summaryBackdrop = document.getElementById("summaryBackdrop");
  const summaryStarsEl = document.getElementById("summaryStars");
  const summarySubtitleEl = document.getElementById("summarySubtitle");
  const summaryTimeEl = document.getElementById("summaryTime");
  const summaryBestEl = document.getElementById("summaryBest");
  const sumDeliveredEl = document.getElementById("sumDelivered");
  const sumCaughtEl = document.getElementById("sumCaught");
  const sumLessonsEl = document.getElementById("sumLessons");
  const sumCatLessonsEl = document.getElementById("sumCatLessons");
  const sumSquadNoteEl = document.getElementById("sumSquadNote");
  const roleSumListEl = document.getElementById("roleSumList");
  const btnReplayKeep = document.getElementById("btnReplayKeep");
  const btnNextPreset = document.getElementById("btnNextPreset");
  const btnReplayFresh = document.getElementById("btnReplayFresh");
  const btnCloseSummary = document.getElementById("btnCloseSummary");

  // =========================================================================
  // PROCEDURAL WEB AUDIO ENGINE (SFX + SNEAKY BACKGROUND MUSIC)
  // =========================================================================
  const AUDIO_STORAGE_KEY = "chuot-len-meo-audio-v1";
  const Sound = (() => {
    let ac = null;
    let masterGain = null;
    let sfxGain = null;
    let musicGain = null;
    let enabled = true;
    let sfxOn = true;
    let musicOn = true;
    let volume = 0.75;
    let musicStep = 0;
    let musicTimer = null;
    let nextNoteTime = 0;
    let duckUntil = 0;
    let alarmThrottle = 0;
    let hideThrottle = 0;

    try {
      const raw = JSON.parse(localStorage.getItem(AUDIO_STORAGE_KEY) || "null");
      if (raw && typeof raw === "object") {
        if (typeof raw.enabled === "boolean") enabled = raw.enabled;
        if (typeof raw.sfxOn === "boolean") sfxOn = raw.sfxOn;
        if (typeof raw.musicOn === "boolean") musicOn = raw.musicOn;
        if (typeof raw.volume === "number" && Number.isFinite(raw.volume)) volume = Math.max(0, Math.min(1, raw.volume));
      }
    } catch {}

    function saveAudioPrefs() {
      try { localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify({ enabled, sfxOn, musicOn, volume })); } catch {}
    }

    function applyGains() {
      if (!ac || !masterGain || !sfxGain || !musicGain) return;
      const now = ac.currentTime;
      masterGain.gain.setTargetAtTime(enabled ? volume : 0, now, 0.02);
      sfxGain.gain.setTargetAtTime(sfxOn ? 1 : 0, now, 0.02);
      const duckMult = now < duckUntil ? 0.25 : 1.0;
      musicGain.gain.setTargetAtTime(musicOn ? 0.30 * duckMult : 0, now, 0.06);
    }

    function ensure() {
      if (!ac) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        ac = new AudioCtx();
        masterGain = ac.createGain();
        sfxGain = ac.createGain();
        musicGain = ac.createGain();
        sfxGain.connect(masterGain);
        musicGain.connect(masterGain);
        masterGain.connect(ac.destination);
        applyGains();
      }
      if (ac.state === "suspended" && enabled) ac.resume().catch(() => {});
      if (!musicTimer) startMusicLoop();
      return ac;
    }

    function tone(freq, endFreq, dur, type = "sine", vol = 0.08, delay = 0, bus = "sfx") {
      if (!enabled) return;
      if (bus === "sfx" && !sfxOn) return;
      const a = ensure();
      if (!a) return;
      const now = (bus === "music" && delay > 0) ? delay : a.currentTime + delay;
      const osc = a.createOscillator();
      const gain = a.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.011);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(bus === "music" ? musicGain : sfxGain);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    }

    function noiseBurst(dur, freq, vol = 0.08, atTime = 0, bus = "sfx", q = 1.2) {
      if (!enabled) return;
      if (bus === "sfx" && !sfxOn) return;
      const a = ensure();
      if (!a) return;
      const start = atTime > 0 ? atTime : a.currentTime;
      const len = Math.max(1, Math.floor(a.sampleRate * dur));
      const buf = a.createBuffer(1, len, a.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
      const src = a.createBufferSource();
      src.buffer = buf;
      const filt = a.createBiquadFilter();
      filt.type = "bandpass";
      filt.frequency.value = freq;
      filt.Q.value = q;
      const gain = a.createGain();
      gain.gain.setValueAtTime(vol, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      src.connect(filt);
      filt.connect(gain);
      gain.connect(bus === "music" ? musicGain : sfxGain);
      src.start(start);
    }

    // Playful cozy sneaky D-minor pizzicato + marimba loop (speeds up subtly during CHASE!)
    const BASS_CALM = [146.83, 0, 174.61, 0, 164.81, 0, 130.81, 0, 146.83, 0, 196.0, 0, 174.61, 0, 138.59, 0];
    const MEL_CALM = [0, 0, 587.33, 622.25, 0, 659.25, 0, 523.25, 0, 0, 587.33, 0, 440.0, 0, 0, 0];
    const MEL_CHASE = [587.33, 698.46, 659.25, 587.33, 698.46, 783.99, 739.99, 698.46, 659.25, 587.33, 554.37, 587.33, 659.25, 698.46, 880.0, 0];

    function scheduleMusicStep(time) {
      if (!enabled || !musicOn || !ac || ac.state !== "running") return;
      if (document.hidden || paused || roundFinished) return;
      applyGains();
      const chasing = cats.some((c) => c.state === "CHASE");
      const i = musicStep % 16;
      const bass = BASS_CALM[i];
      if (bass > 0) {
        tone(bass, bass * 0.96, chasing ? 0.14 : 0.18, "triangle", chasing ? 0.24 : 0.18, time, "music");
      }
      const mel = chasing ? MEL_CHASE[i] : MEL_CALM[i];
      if (mel > 0) {
        tone(mel, mel, chasing ? 0.10 : 0.12, "sine", chasing ? 0.14 : 0.11, time, "music");
      }
      // Subtle woodblock/brush percussion on off-beats
      if (i % 4 === 2) {
        noiseBurst(0.035, chasing ? 2800 : 1900, chasing ? 0.08 : 0.045, time, "music", 2.2);
      } else if (chasing && i % 2 === 1) {
        noiseBurst(0.025, 3400, 0.045, time, "music", 3.0);
      }
      musicStep = (musicStep + 1) % 16;
    }

    function startMusicLoop() {
      if (musicTimer) return;
      nextNoteTime = ac ? ac.currentTime + 0.08 : 0;
      musicTimer = setInterval(() => {
        if (!ac || ac.state !== "running" || !enabled || !musicOn || paused || roundFinished || document.hidden) {
          nextNoteTime = ac ? ac.currentTime + 0.1 : 0;
          return;
        }
        const chasing = cats.some((c) => c.state === "CHASE");
        const stepDur = chasing ? 0.22 : 0.275; // ~136 BPM chase vs ~109 BPM sneaky calm
        if (nextNoteTime < ac.currentTime) nextNoteTime = ac.currentTime + 0.04;
        while (nextNoteTime < ac.currentTime + 0.12) {
          scheduleMusicStep(nextNoteTime);
          nextNoteTime += stepDur;
        }
      }, 45);
    }

    return {
      isEnabled: () => enabled,
      isMusicOn: () => musicOn,
      isSfxOn: () => sfxOn,
      getVolume: () => volume,
      toggle() { enabled = !enabled; saveAudioPrefs(); if (enabled) ensure(); applyGains(); return enabled; },
      setMusic(val) { musicOn = !!val; saveAudioPrefs(); ensure(); applyGains(); },
      setSfx(val) { sfxOn = !!val; saveAudioPrefs(); ensure(); applyGains(); },
      setVolume(val) { volume = Math.max(0, Math.min(1, val)); saveAudioPrefs(); ensure(); applyGains(); },
      unlock: ensure,
      uiClick() { tone(540, 420, 0.045, "triangle", 0.032); },
      placeMouse() { tone(760, 1080, 0.08, "sine", 0.068); tone(980, 1260, 0.06, "triangle", 0.045, 0.05); },
      placeNest() { tone(240, 150, 0.095, "triangle", 0.085); tone(380, 520, 0.085, "sine", 0.055, 0.05); },
      placeWall() { tone(165, 88, 0.075, "triangle", 0.085); noiseBurst(0.04, 420, 0.05); },
      placeCheese() { tone(520, 740, 0.09, "sine", 0.072); tone(780, 920, 0.06, "triangle", 0.035, 0.05); },
      placeTrap() { tone(420, 260, 0.06, "square", 0.035); tone(680, 520, 0.05, "triangle", 0.042, 0.04); },
      placeCat() { tone(430, 620, 0.11, "triangle", 0.068); tone(620, 460, 0.15, "triangle", 0.058, 0.09); },
      erase() { tone(300, 145, 0.065, "sine", 0.055); },
      pickup() { tone(620, 880, 0.09, "sine", 0.068); tone(880, 1180, 0.11, "sine", 0.058, 0.06); },
      decoy() { tone(960, 1340, 0.07, "sine", 0.055); tone(1220, 920, 0.085, "sine", 0.048, 0.07); },
      hideInNest() {
        const now = performance.now();
        if (now - hideThrottle < 160) return;
        hideThrottle = now;
        tone(420, 190, 0.08, "sine", 0.055);
        noiseBurst(0.05, 850, 0.035);
      },
      popOutNest() { tone(310, 590, 0.065, "sine", 0.04); },
      intercept() { tone(520, 380, 0.09, "triangle", 0.05); tone(460, 690, 0.1, "sine", 0.042, 0.08); },
      catPatrolAway() { tone(260, 175, 0.1, "triangle", 0.045); },
      alarm() {
        const now = performance.now();
        if (now - alarmThrottle < 1100) return;
        alarmThrottle = now;
        tone(1120, 1480, 0.06, "sine", 0.04, 0);
        tone(1280, 1620, 0.06, "sine", 0.035, 0.08);
      },
      deliver() {
        tone(523, 523, 0.1, "triangle", 0.075, 0);
        tone(659, 659, 0.1, "triangle", 0.075, 0.08);
        tone(784, 784, 0.1, "triangle", 0.075, 0.16);
        tone(1046, 1046, 0.24, "sine", 0.085, 0.24);
      },
      victory() {
        if (ac) duckUntil = ac.currentTime + 1.4;
        applyGains();
        tone(523, 523, 0.13, "triangle", 0.085, 0);
        tone(659, 659, 0.13, "triangle", 0.085, 0.11);
        tone(784, 784, 0.13, "triangle", 0.085, 0.22);
        tone(1046, 1046, 0.24, "triangle", 0.095, 0.34);
        tone(1319, 1319, 0.42, "sine", 0.09, 0.48);
      },
      lesson() { tone(587, 880, 0.12, "triangle", 0.055, 0.18); tone(880, 1175, 0.16, "sine", 0.052, 0.28); },
      catLesson() { tone(360, 290, 0.11, "triangle", 0.055, 0.06); tone(290, 420, 0.12, "triangle", 0.052, 0.16); },
      catCounter() { tone(540, 410, 0.08, "sawtooth", 0.032, 0); tone(410, 560, 0.1, "triangle", 0.042, 0.07); },
      alert() { tone(480, 920, 0.11, "sawtooth", 0.04); },
      snap() { noiseBurst(0.14, 1400, 0.14); tone(280, 85, 0.12, "square", 0.072); },
      caught() { tone(580, 240, 0.22, "sawtooth", 0.045); tone(300, 180, 0.18, "triangle", 0.052, 0.12); },
      testCombo() {
        tone(523, 659, 0.09, "triangle", 0.075, 0);
        tone(784, 1046, 0.14, "sine", 0.075, 0.1);
        tone(1180, 1460, 0.06, "sine", 0.05, 0.24);
      },
    };
  })();

  // =========================================================================
  // WORLD STATE, ROUND TIMER & SHARED COLONY MEMORY
  // =========================================================================
  let nextId = 1;
  let roleSpawnCursor = 0;
  let presetIndex = 0;
  let activeTool = "cat";
  let paused = false;
  let autoPlay = false;
  let autoPlayThinkTimer = 0;
  let autoAdvanceTimer = 0;
  let aiNestsPlacedThisRound = 0;
  let speedIndex = 1;

  const options = {
    vision: true,
    path: true,
    roles: true,
    memory: true,
    danger: false,
    grid: false,
    autoCheese: false,
  };

  let walls = new Uint8Array(COLS * ROWS);
  let dangerMap = new Float32Array(COLS * ROWS);
  let learnedDangerMap = new Float32Array(COLS * ROWS);
  let dangerDirty = true;
  let learnedDirty = true;
  let dangerTimer = 0;

  let nests = [];
  let mice = [];
  let cats = [];
  let cheeses = [];
  let traps = [];
  let particles = [];
  let popups = [];
  let pawprints = [];
  let rings = [];

  let stats = { delivered: 0, caught: 0, catCaught: 0, trapCaught: 0, carrierCaught: 0, decoySacrifices: 0, nestPile: 0 };
  let roleDelivered = { sprinter: 0, ghost: 0, flanker: 0, scout: 0 };

  let roundTime = 0;
  let roundNumber = 1;
  let extraCatsBonus = 0; // +1 extra cat added every replayed / looped round!
  let roundFinished = false;
  let roundHadCheese = false;
  let roundStartMouseLessons = 0;
  let roundStartCatLessons = 0;
  let catPopupCooldown = 0;

  const colonyMemory = {
    catLessons: 0,
    trapLessons: 0,
    knownTraps: new Set(),
    memorySpots: [],
    roleXP: { sprinter: 0, ghost: 0, flanker: 0, scout: 0 },
    lastAlarmPos: null,
    lastAlarmTimer: 0,
  };

  const catMemory = {
    chaseFailLessons: 0,
    cheeseStolenLessons: 0,
    decoyLessons: 0,
    hotspots: [], // { gx, gy, x, y, type: "stolen"|"escape"|"decoy", hits }
    lastDecoyTime: -999,
  };

  function savePersistedMemory() {
    try {
      localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify({
        mouseCat: colonyMemory.catLessons,
        mouseTrap: colonyMemory.trapLessons,
        mouseRoleXP: colonyMemory.roleXP,
        catEscape: catMemory.chaseFailLessons,
        catStolen: catMemory.cheeseStolenLessons,
        catDecoy: catMemory.decoyLessons,
      }));
    } catch {}
  }

  function loadPersistedMemory() {
    try {
      const raw = JSON.parse(localStorage.getItem(MEMORY_STORAGE_KEY) || "null");
      if (!raw || typeof raw !== "object") return;
      colonyMemory.catLessons = Math.max(0, Number(raw.mouseCat) || 0);
      colonyMemory.trapLessons = Math.max(0, Number(raw.mouseTrap) || 0);
      if (raw.mouseRoleXP && typeof raw.mouseRoleXP === "object") {
        for (const r of MOUSE_ROLES) {
          colonyMemory.roleXP[r.id] = Math.max(0, Number(raw.mouseRoleXP[r.id]) || 0);
        }
      }
      catMemory.chaseFailLessons = Math.max(0, Number(raw.catEscape) || 0);
      catMemory.cheeseStolenLessons = Math.max(0, Number(raw.catStolen) || 0);
      catMemory.decoyLessons = Math.max(0, Number(raw.catDecoy) || 0);
    } catch {}
  }

  function getCatSkills() {
    const e = catMemory.chaseFailLessons;
    const s = catMemory.cheeseStolenLessons;
    const d = catMemory.decoyLessons;
    const total = e + s + d;
    const vision = 1 - Math.exp(-(s * 0.14 + e * 0.09));
    const chase = 1 - Math.exp(-(e * 0.17 + s * 0.08));
    const counter = 1 - Math.exp(-(d * 0.34 + s * 0.10));
    let tier = "Mèo mới (chưa rút kinh nghiệm)";
    let badgeLevel = 0;
    if (total >= 15) { tier = "Bậc thầy săn chuột (vòng đỏ sao vàng)"; badgeLevel = 3; }
    else if (total >= 7) { tier = "Mèo săn tinh ranh (chuông vàng)"; badgeLevel = 2; }
    else if (total >= 2) { tier = "Mèo cảnh giác (vòng cổ xanh)"; badgeLevel = 1; }
    return {
      total, e, s, d, vision, chase, counter, tier, badgeLevel,
      visionBonusTiles: vision * 1.15,
      fovBonusRad: ((vision * 14) * Math.PI) / 180,
      alertBonusMult: 1.0 + vision * 0.45,
      chaseSpeedBonusMult: 1.0 + chase * 0.22,
      investigateSpeedBonusMult: 1.0 + chase * 0.18,
      loseSightBonusSec: chase * 1.2,
      decoyResist: counter * 0.85,
      leadMaxSec: 0.28 + chase * 0.14,
    };
  }

  function bumpLessonPill() {
    btnLessonMenu.classList.remove("bump");
    void btnLessonMenu.offsetWidth;
    btnLessonMenu.classList.add("bump");
  }

  function recordCatLesson(type, wx, wy, actorCat = null) {
    if (type === "escape") catMemory.chaseFailLessons++;
    else if (type === "stolen") catMemory.cheeseStolenLessons++;
    else if (type === "decoy") catMemory.decoyLessons++;

    const { gx, gy } = worldToGrid(wx, wy);
    const sx = clamp(gx, 1, COLS - 2);
    const sy = clamp(gy, 1, ROWS - 2);
    if (!isWall(sx, sy) && !isNest(sx, sy)) {
      const existing = catMemory.hotspots.find((h) => h.gx === sx && h.gy === sy && h.type === type);
      if (existing) existing.hits = Math.min(5, existing.hits + 1);
      else {
        catMemory.hotspots.push({ gx: sx, gy: sy, x: (sx + 0.5) * TILE, y: (sy + 0.5) * TILE, type, hits: 1 });
        if (catMemory.hotspots.length > 32) catMemory.hotspots.shift();
      }
    }

    // Apply evolved vision/FOV live to every cat on the board!
    const cSkills = getCatSkills();
    for (const c of cats) {
      c.visionBonusPx = cSkills.visionBonusTiles * TILE;
      c.fov = c.baseFov + cSkills.fovBonusRad;
      c.coneDirty = true;
    }

    savePersistedMemory();
    bumpLessonPill();
    syncMemoryUI();

    if (actorCat && catPopupCooldown <= 0) {
      const pool = type === "escape" ? CAT_HUNTER_ESCAPE_LINES : type === "stolen" ? CAT_HUNTER_STOLEN_LINES : CAT_HUNTER_DECOY_LINES;
      const line = pool[(catMemory.chaseFailLessons + catMemory.cheeseStolenLessons + catMemory.decoyLessons) % pool.length];
      spawnPopup(actorCat.x, actorCat.y - 34, line, "#9a2a23", 11.8, 1.35, -24);
      Sound.catLesson();
      catPopupCooldown = 1.8;
    }
  }

  function clearCatMemory(clearSpatialOnly = false) {
    if (!clearSpatialOnly) {
      catMemory.chaseFailLessons = 0;
      catMemory.cheeseStolenLessons = 0;
      catMemory.decoyLessons = 0;
      savePersistedMemory();
    }
    catMemory.hotspots = [];
    catMemory.lastDecoyTime = -999;
    const cSkills = getCatSkills();
    for (const c of cats) {
      c.visionBonusPx = cSkills.visionBonusTiles * TILE;
      c.fov = c.baseFov + cSkills.fovBonusRad;
      c.coneDirty = true;
    }
    syncMemoryUI();
  }

  function formatTime(sec) {
    const s = Math.max(0, sec);
    const mins = Math.floor(s / 60);
    const rem = s - mins * 60;
    const whole = Math.floor(rem);
    const tenths = Math.floor((rem - whole) * 10);
    return `${String(mins).padStart(2, "0")}:${String(whole).padStart(2, "0")}.${tenths}`;
  }

  function loadRecords() {
    try { return JSON.parse(localStorage.getItem(BEST_TIME_KEY) || "{}"); }
    catch { return {}; }
  }

  function saveLevelRecord(levelNum, timeSec, stars) {
    const map = loadRecords();
    const key = String(levelNum);
    const prev = map[key] || {};
    const rounded = Math.round(timeSec * 10) / 10;
    const isNewTime = typeof prev.bestTime !== "number" || rounded < prev.bestTime;
    const nextStars = Math.max(prev.stars || 0, stars);
    map[key] = {
      bestTime: isNewTime ? rounded : prev.bestTime,
      stars: nextStars,
    };
    try { localStorage.setItem(BEST_TIME_KEY, JSON.stringify(map)); } catch {}
    return { isNew: isNewTime, best: map[key].bestTime, stars: nextStars };
  }

  function renderLevelGrid() {
    const records = loadRecords();
    let totalStars = 0;
    levelGrid.innerHTML = "";
    PRESETS.forEach((p, i) => {
      const rec = records[String(p.level)] || {};
      const st = rec.stars || 0;
      totalStars += st;

      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card" + (i === presetIndex ? " active" : "");

      const top = document.createElement("div");
      top.className = "level-card-top";
      const title = document.createElement("span");
      title.className = "level-num";
      title.textContent = `Lv.${p.level} · ${p.fullName}`;
      const badge = document.createElement("span");
      badge.className = `level-badge ${p.diffClass}`;
      badge.textContent = p.difficulty;
      top.appendChild(title);
      top.appendChild(badge);

      const meta = document.createElement("div");
      meta.className = "level-meta";
      const totalCats = Math.min(MAX_CATS, p.cats.length + extraCatsBonus);
      meta.textContent = `${DEFAULT_MICE} chuột · ${totalCats}/${MAX_CATS} mèo (${Math.round(p.catSpeedMult * 100)}%) · ${p.cheeses.length} phô mai · ${p.traps.length} bẫy`;

      const bot = document.createElement("div");
      bot.className = "level-card-bot";
      const starsEl = document.createElement("span");
      starsEl.className = "level-stars";
      starsEl.textContent = "★".repeat(st) + "☆".repeat(3 - st);
      const bestEl = document.createElement("span");
      bestEl.className = "level-best";
      bestEl.textContent = typeof rec.bestTime === "number" ? `Kỷ lục: ${formatTime(rec.bestTime)}` : `Mốc 3★: ${formatTime(p.parTime)}`;
      bot.appendChild(starsEl);
      bot.appendChild(bestEl);

      card.appendChild(top);
      card.appendChild(meta);
      card.appendChild(bot);
      card.addEventListener("click", () => {
        Sound.unlock();
        const keepMem = optKeepMemoryOnLevel.checked;
        levelBackdrop.classList.add("hidden");
        loadPreset(i, !keepMem, false);
      });
      levelGrid.appendChild(card);
    });
    totalStarsLabel.textContent = `${totalStars} / ${PRESETS.length * 3} ★`;
  }

  function openLevelModal() {
    renderLevelGrid();
    levelBackdrop.classList.remove("hidden");
  }

  function closeLevelModal() {
    levelBackdrop.classList.add("hidden");
  }

  function getRoleMastery(roleId) {
    const xp = Math.max(0, colonyMemory.roleXP[roleId] || 0);
    const pct = 1 - Math.exp(-xp * 0.22);
    const tier = xp >= 10 ? 3 : xp >= 5 ? 2 : xp >= 2 ? 1 : 0;
    return {
      xp,
      pct,
      tier,
      speedBonus: roleId === "sprinter" ? pct * 0.12 : pct * 0.04,
      regenBonus: roleId === "sprinter" ? pct * 0.18 : 0,
      hearMult: roleId === "ghost" ? 1 - pct * 0.28 : 1.0,
      coverBonus: roleId === "ghost" ? pct * 0.9 : 0,
      crowdBonus: roleId === "flanker" ? pct * 2.2 : 0,
      dangerBonus: roleId === "flanker" ? pct * 0.35 : 0,
      trapBonusPx: roleId === "scout" ? pct * 1.6 * TILE : pct * 0.4 * TILE,
      decoyCdMult: roleId === "scout" ? 1 - pct * 0.28 : 1.0,
    };
  }

  function awardRoleXP(roleId, amount = 1) {
    if (!roleId || !(roleId in colonyMemory.roleXP)) return;
    colonyMemory.roleXP[roleId] = Math.round(((colonyMemory.roleXP[roleId] || 0) + amount) * 10) / 10;
    savePersistedMemory();
  }

  function getMemorySkills() {
    const c = colonyMemory.catLessons;
    const t = colonyMemory.trapLessons;
    const total = c + t;
    // Stretched learning curve so colony mastery grows steadily across levels
    const caution = 1 - Math.exp(-c * 0.16);
    const trapSense = 1 - Math.exp(-t * 0.20);
    const stealth = 1 - Math.exp(-(c * 0.11 + t * 0.08));
    let tier = "Tân binh (chưa có bài học)";
    let badgeLevel = 0;
    if (total >= 18) { tier = "Cao thủ né mèo (đai đỏ vàng)"; badgeLevel = 3; }
    else if (total >= 9) { tier = "Lén lút tinh ranh (khăn xanh lá)"; badgeLevel = 2; }
    else if (total >= 3) { tier = "Học trò khôn ngoan (khăn xanh lam)"; badgeLevel = 1; }
    return {
      total, c, t, caution, trapSense, stealth, tier, badgeLevel,
      dangerWeight: 1.0 + caution * 1.85,
      catHaloTiles: 4.5 + caution * 1.8,
      coverBonus: 0.14 + caution * 0.22,
      stealthRange: (4.2 + stealth * 2.5) * TILE,
      fleeBoost: stealth * 26,
      staminaRegen: 0.30 + stealth * 0.20,
      calmTrapDetect: (5.3 + trapSense * 3.4) * TILE,
      fleeTrapDetect: (1.85 + trapSense * 3.0) * TILE,
      smellTrapRange: (2.5 + trapSense * 2.2) * TILE,
      trapNeighborPenalty: trapSense * 20,
      terrainTrapSuspicion: 2.5 + trapSense * 8.5,
    };
  }

  function recordLesson(type, wx, wy, trapObj = null, roleId = null) {
    const { gx, gy } = worldToGrid(wx, wy);
    if (type === "trap") {
      colonyMemory.trapLessons++;
      if (trapObj) colonyMemory.knownTraps.add(trapObj.id);
    } else {
      colonyMemory.catLessons++;
    }
    if (roleId) awardRoleXP(roleId, 1);

    const existing = colonyMemory.memorySpots.find((s) => s.gx === gx && s.gy === gy && s.type === type);
    if (existing) existing.hits = Math.min(5, existing.hits + 1);
    else {
      colonyMemory.memorySpots.push({ gx, gy, x: (gx + 0.5) * TILE, y: (gy + 0.5) * TILE, type, hits: 1 });
      if (colonyMemory.memorySpots.length > 36) colonyMemory.memorySpots.shift();
    }

    learnedDirty = true;
    dangerDirty = true;
    for (const m of mice) m.replanTimer = 0;

    btnLessonMenu.classList.remove("bump");
    void btnLessonMenu.offsetWidth;
    btnLessonMenu.classList.add("bump");

    savePersistedMemory();
    const total = colonyMemory.catLessons + colonyMemory.trapLessons;
    const msg =
      type === "trap"
        ? `Bài học #${total}: ${TRAP_LESSON_LINES[(colonyMemory.trapLessons - 1) % TRAP_LESSON_LINES.length]}`
        : `Bài học #${total}: ${CAT_LESSON_LINES[(colonyMemory.catLessons - 1) % CAT_LESSON_LINES.length]}`;
    Sound.lesson();
    syncMemoryUI();
    return msg;
  }

  function clearMemory(clearSpatialOnly = false) {
    if (!clearSpatialOnly) {
      colonyMemory.catLessons = 0;
      colonyMemory.trapLessons = 0;
      colonyMemory.roleXP = { sprinter: 0, ghost: 0, flanker: 0, scout: 0 };
      savePersistedMemory();
    }
    colonyMemory.knownTraps.clear();
    colonyMemory.memorySpots = [];
    colonyMemory.lastAlarmPos = null;
    colonyMemory.lastAlarmTimer = 0;
    learnedDirty = true;
    dangerDirty = true;
    for (const m of mice) m.replanTimer = 0;
    syncMemoryUI();
  }

  function rebuildLearnedDangerMap() {
    learnedDangerMap.fill(0);
    for (const spot of colonyMemory.memorySpots) {
      const radius = spot.type === "cat" ? 2.6 : 1.7;
      const baseCost = (spot.type === "cat" ? 11.5 : 15.0) * (1 + (spot.hits - 1) * 0.4);
      const rCeil = Math.ceil(radius);
      for (let dy = -rCeil; dy <= rCeil; dy++) {
        for (let dx = -rCeil; dx <= rCeil; dx++) {
          const nx = spot.gx + dx;
          const ny = spot.gy + dy;
          if (!inBounds(nx, ny) || isWall(nx, ny)) continue;
          const d = Math.hypot(dx, dy);
          if (d <= radius) {
            const w = 1 - d / (radius + 0.35);
            learnedDangerMap[idx(nx, ny)] += baseCost * w * w;
          }
        }
      }
    }
    learnedDirty = false;
  }

  let simTime = 0;
  let shakeMag = 0;
  let autoCheeseTimer = 0;

  const pointer = {
    inside: false,
    worldX: 0, worldY: 0,
    gx: -1, gy: -1,
    dragging: false, dragMode: null, lastDragKey: "",
  };

  let viewScale = 1;
  let viewOffsetX = 0;
  let viewOffsetY = 0;
  let floorCanvas = null;

  // =========================================================================
  // MATH & GRID HELPERS
  // =========================================================================
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const dist = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
  const idx = (gx, gy) => gy * COLS + gx;
  const inBounds = (gx, gy) => gx >= 0 && gx < COLS && gy >= 0 && gy < ROWS;
  const isBorder = (gx, gy) => gx === 0 || gy === 0 || gx === COLS - 1 || gy === ROWS - 1;
  const isWall = (gx, gy) => !inBounds(gx, gy) || walls[idx(gx, gy)] === 1;
  const isNest = (gx, gy) => nests.some((n) => n.gx === gx && n.gy === gy);

  function createNest(gx, gy, isMain = false) {
    const pos = cellCenter(gx, gy);
    return {
      id: nextId++,
      gx, gy, x: pos.x, y: pos.y,
      isMain,
      pile: 0,
      popScale: isMain ? 1 : 0.2,
    };
  }

  function initMainNest() {
    nests = [createNest(NEST_TILE.x, NEST_TILE.y, true)];
  }

  function getNestContaining(x, y, rad = TILE * 0.62) {
    for (const n of nests) {
      if (dist(x, y, n.x, n.y) < rad) return n;
    }
    return null;
  }

  function nearestNestTo(x, y) {
    let best = nests[0] || { gx: NEST_TILE.x, gy: NEST_TILE.y, x: NEST_POS.x, y: NEST_POS.y, isMain: true, pile: 0 };
    let bestD = Infinity;
    for (const n of nests) {
      const d = dist(x, y, n.x, n.y);
      if (d < bestD) { bestD = d; best = n; }
    }
    return { nest: best, dist: bestD };
  }

  function pickRespawnNest() {
    let best = nests[0] || { gx: NEST_TILE.x, gy: NEST_TILE.y, x: NEST_POS.x, y: NEST_POS.y, isMain: true, pile: 0 };
    let bestScore = -1e9;
    for (const n of nests) {
      const dCat = cats.length > 0 ? minDistToCat(n.x, n.y) : 999;
      const blocked = isCatBlockingNest(n) ? -220 : 0;
      const score = dCat + blocked + (n.isMain ? 10 : 0);
      if (score > bestScore) { bestScore = score; best = n; }
    }
    return best;
  }

  function normalizeAngle(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }
  function lerpAngle(current, target, t) {
    return current + normalizeAngle(target - current) * clamp(t, 0, 1);
  }
  function angleDiff(a, b) { return Math.abs(normalizeAngle(a - b)); }
  function cellCenter(gx, gy) { return { x: (gx + 0.5) * TILE, y: (gy + 0.5) * TILE }; }
  function worldToGrid(wx, wy) { return { gx: Math.floor(wx / TILE), gy: Math.floor(wy / TILE) }; }

  function circleIntersectsTile(cx, cy, r, gx, gy) {
    const rx = gx * TILE, ry = gy * TILE;
    const dx = cx - clamp(cx, rx, rx + TILE);
    const dy = cy - clamp(cy, ry, ry + TILE);
    return dx * dx + dy * dy < r * r;
  }

  function resolveWallCollision(entity, radius) {
    const gx0 = Math.floor(entity.x / TILE);
    const gy0 = Math.floor(entity.y / TILE);
    for (let iter = 0; iter < 2; iter++) {
      for (let gy = gy0 - 1; gy <= gy0 + 1; gy++) {
        for (let gx = gx0 - 1; gx <= gx0 + 1; gx++) {
          if (!isWall(gx, gy)) continue;
          const rx = gx * TILE, ry = gy * TILE;
          const dx = entity.x - clamp(entity.x, rx, rx + TILE);
          const dy = entity.y - clamp(entity.y, ry, ry + TILE);
          const d2 = dx * dx + dy * dy;
          if (d2 < radius * radius) {
            if (d2 > 1e-6) {
              const d = Math.sqrt(d2);
              entity.x += (dx / d) * (radius - d);
              entity.y += (dy / d) * (radius - d);
            } else {
              const cx = rx + TILE * 0.5, cy = ry + TILE * 0.5;
              if (Math.abs(entity.x - cx) > Math.abs(entity.y - cy)) entity.x = entity.x > cx ? rx + TILE + radius : rx - radius;
              else entity.y = entity.y > cy ? ry + TILE + radius : ry - radius;
            }
          }
        }
      }
    }
    entity.x = clamp(entity.x, TILE + radius, WORLD_W - TILE - radius);
    entity.y = clamp(entity.y, TILE + radius, WORLD_H - TILE - radius);
  }

  function castRay(ox, oy, angle, maxDist) {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    let gx = Math.floor(ox / TILE), gy = Math.floor(oy / TILE);
    const stepX = dx >= 0 ? 1 : -1, stepY = dy >= 0 ? 1 : -1;
    const tDeltaX = Math.abs(dx) < 1e-8 ? 1e9 : TILE / Math.abs(dx);
    const tDeltaY = Math.abs(dy) < 1e-8 ? 1e9 : TILE / Math.abs(dy);
    let tMaxX = dx >= 0 ? ((gx + 1) * TILE - ox) / (Math.abs(dx) < 1e-8 ? 1e-8 : dx) : (gx * TILE - ox) / (Math.abs(dx) < 1e-8 ? -1e-8 : dx);
    let tMaxY = dy >= 0 ? ((gy + 1) * TILE - oy) / (Math.abs(dy) < 1e-8 ? 1e-8 : dy) : (gy * TILE - oy) / (Math.abs(dy) < 1e-8 ? -1e-8 : dy);
    let traveled = 0, steps = 0;
    while (traveled < maxDist && steps < 64) {
      steps++;
      if (Math.abs(tMaxX - tMaxY) < 1e-4) {
        const nx = gx + stepX, ny = gy + stepY;
        traveled = tMaxX;
        if (traveled > maxDist) break;
        if (isWall(nx, gy) || isWall(gx, ny) || isWall(nx, ny)) return { x: ox + dx * traveled, y: oy + dy * traveled, dist: traveled, hitWall: true };
        gx = nx; gy = ny; tMaxX += tDeltaX; tMaxY += tDeltaY;
      } else if (tMaxX < tMaxY) {
        traveled = tMaxX; if (traveled > maxDist) break;
        gx += stepX; tMaxX += tDeltaX;
        if (isWall(gx, gy)) return { x: ox + dx * traveled, y: oy + dy * traveled, dist: traveled, hitWall: true };
      } else {
        traveled = tMaxY; if (traveled > maxDist) break;
        gy += stepY; tMaxY += tDeltaY;
        if (isWall(gx, gy)) return { x: ox + dx * traveled, y: oy + dy * traveled, dist: traveled, hitWall: true };
      }
    }
    return { x: ox + dx * maxDist, y: oy + dy * maxDist, dist: maxDist, hitWall: false };
  }

  function segmentHitsAnyNest(x1, y1, x2, y2, pad = TILE * 0.72) {
    const dx = x2 - x1, dy = y2 - y1;
    const len2 = dx * dx + dy * dy;
    if (len2 < 1e-4) return false;
    for (const n of nests) {
      const t = clamp(((n.x - x1) * dx + (n.y - y1) * dy) / len2, 0, 1);
      const px = x1 + t * dx, py = y1 + t * dy;
      if (dist(px, py, n.x, n.y) < pad) return true;
    }
    return false;
  }

  function nearestWalkableNonNestTile(gx, gy) {
    if (inBounds(gx, gy) && !isWall(gx, gy) && !isNest(gx, gy)) return { gx, gy };
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const nx = gx + dx, ny = gy + dy;
      if (inBounds(nx, ny) && !isWall(nx, ny) && !isNest(nx, ny)) return { gx: nx, gy: ny };
    }
    return { gx, gy };
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    const d = dist(x1, y1, x2, y2);
    return d < 2 || !castRay(x1, y1, Math.atan2(y2 - y1, x2 - x1), d - 2).hitWall;
  }

  function pointInCatVision(cat, px, py) {
    const d = dist(cat.x, cat.y, px, py);
    if (d > cat.visionRange) return false;
    if (angleDiff(cat.angle, Math.atan2(py - cat.y, px - cat.x)) > cat.fov * 0.5) return false;
    return hasLineOfSight(cat.x, cat.y, px, py);
  }

  // =========================================================================
  // ENTITY CREATION & PRESETS
  // =========================================================================
  function createMouse(wx = NEST_POS.x, wy = NEST_POS.y, atNest = true, forcedRoleIndex = null) {
    const roleIdx = forcedRoleIndex !== null ? forcedRoleIndex : roleSpawnCursor++;
    const role = MOUSE_ROLES[roleIdx % MOUSE_ROLES.length];
    const coat = MOUSE_COATS[(nextId - 1) % MOUSE_COATS.length];
    const tail = [];
    for (let i = 0; i < 6; i++) tail.push({ x: wx - i * 4, y: wy });
    return {
      id: nextId++,
      role,
      coat,
      x: wx, y: wy, vx: 0, vy: 0,
      angle: 0,
      state: atNest ? "IDLE_NEST" : "SEEK_CHEESE",
      carrying: false,
      stolenFrom: null,
      wasDecoyTimer: 0,
      targetNestId: null,
      sneaking: false,
      invulnTimer: atNest ? 0.9 : 0.75,
      stateTimer: atNest ? 0.25 + Math.random() * 0.35 : 0,
      replanTimer: 0,
      decoyCooldown: 3.0,
      decoyTimer: 0,
      decoySpot: null,
      stamina: 1.0,
      path: [],
      pathTarget: null,
      targetCheeseId: null,
      tail,
      walkPhase: Math.random() * 10,
      pawTimer: 0,
      dustTimer: 0,
      stuckTimer: 0,
      lastCheckX: wx, lastCheckY: wy,
      coverWaitTimer: 0,
      deathMode: null,
      popScale: atNest ? 1 : 0.2,
    };
  }

  function createCat(gx, gy, dir = 0) {
    const p = PRESETS[presetIndex];
    const cSkills = getCatSkills();
    const pos = cellCenter(gx, gy);
    const coat = CAT_COATS[cats.length % CAT_COATS.length];
    const baseVisionPx = (p.catVisionTiles || 5.5) * TILE;
    const baseFov = ((p.catFovDeg || 82) * Math.PI) / 180;
    const cat = {
      id: nextId++,
      x: pos.x, y: pos.y, angle: dir, coat,
      state: "PATROL", alert: 0,
      baseVisionPx,
      visionBonusPx: cSkills.visionBonusTiles * TILE,
      visionRange: baseVisionPx + cSkills.visionBonusTiles * TILE,
      baseFov,
      fov: baseFov + cSkills.fovBonusRad,
      speedMult: p.catSpeedMult || 1.0,
      alertMult: p.catAlertRate || 1.0,
      fellForDecoy: false,
      targetMouseId: null, waypoint: null, path: [], pathTimer: 0,
      pauseTimer: 0.35 + Math.random() * 0.5, sweepBase: dir, sweepPhase: Math.random() * Math.PI * 2,
      lastKnown: null, lastKnownDir: null, sweepTarget: null, sweepAdvanceDone: false,
      investigateTimer: 0, loseSightTimer: 0, swipeTimer: 0, swipeCount: 0, guardNestPos: null,
      interceptTarget: null, interceptTimer: 0, lastDecoyTime: -999,
      walkPhase: Math.random() * 10, pawTimer: 0, breathPhase: Math.random() * Math.PI * 2,
      stuckTimer: 0, lastCheckX: pos.x, lastCheckY: pos.y,
      avoidNestTimer: 0, nestCampTimer: 0,
      popScale: 0.2, conePoly: [], coneDirty: true,
    };
    updateCatVisionPolygon(cat);
    return cat;
  }

  function createCheese(gx, gy) {
    const pos = cellCenter(gx, gy);
    return {
      id: nextId++, gx, gy, x: pos.x, y: pos.y,
      angle: (Math.random() - 0.5) * 0.7,
      bobPhase: Math.random() * Math.PI * 2,
      scentTimer: Math.random() * 0.8,
      popScale: 0.15,
    };
  }

  function createTrap(gx, gy) {
    const pos = cellCenter(gx, gy);
    return {
      id: nextId++, gx, gy, x: pos.x, y: pos.y,
      angle: (Math.random() - 0.5) * 0.45,
      armed: true, snapAnim: 0, popScale: 0.15,
    };
  }

  function initOuterWalls() {
    walls.fill(0);
    for (let x = 0; x < COLS; x++) { walls[idx(x, 0)] = 1; walls[idx(x, ROWS - 1)] = 1; }
    for (let y = 0; y < ROWS; y++) { walls[idx(0, y)] = 1; walls[idx(COLS - 1, y)] = 1; }
  }

  function closeSummaryModal() {
    summaryBackdrop.classList.add("hidden");
  }

  function setPaused(val) {
    paused = !!val;
    iconPause.classList.toggle("hidden", paused);
    iconPlay.classList.toggle("hidden", !paused);
  }

  function spawnBonusCats(count) {
    const room = Math.max(0, MAX_CATS - cats.length);
    const toAdd = Math.min(count, room);
    if (toAdd <= 0) return;
    const reachable = getReachableCells(NEST_TILE.x, NEST_TILE.y, true).filter((c) => {
      if (c.gx < 8) return false;
      if (traps.some((tr) => tr.gx === c.gx && tr.gy === c.gy)) return false;
      const p = cellCenter(c.gx, c.gy);
      return !cats.some((cat) => dist(cat.x, cat.y, p.x, p.y) < 1.8 * TILE);
    });
    for (let i = 0; i < toAdd && reachable.length > 0; i++) {
      const idxPick = Math.floor(Math.random() * reachable.length);
      const cell = reachable.splice(idxPick, 1)[0];
      const cat = createCat(cell.gx, cell.gy, Math.PI);
      cat.popScale = 1;
      cats.push(cat);
      for (let j = reachable.length - 1; j >= 0; j--) {
        if (Math.hypot(reachable[j].gx - cell.gx, reachable[j].gy - cell.gy) < 2) reachable.splice(j, 1);
      }
    }
  }

  function loadPreset(index, resetMemory = false, keepMiceCount = false) {
    const targetPreset = PRESETS[((index % PRESETS.length) + PRESETS.length) % PRESETS.length];
    const prevMiceCount = keepMiceCount ? Math.max(DEFAULT_MICE, mice.length) : DEFAULT_MICE;
    presetIndex = ((index % PRESETS.length) + PRESETS.length) % PRESETS.length;
    const p = PRESETS[presetIndex];
    presetLabel.textContent = extraCatsBonus > 0 ? `V${roundNumber} · Lv.${p.level}` : `Lv.${p.level} · ${p.name}`;
    presetDiffDot.className = `diff-dot ${p.diffClass}`;

    initOuterWalls();
    initMainNest();
    for (const [wx, wy] of p.walls) {
      if (!isBorder(wx, wy) && !isNest(wx, wy)) walls[idx(wx, wy)] = 1;
    }

    cats = []; cheeses = []; traps = [];
    particles = []; popups = []; pawprints = []; rings = [];

    for (const c of p.cats) {
      if (cats.length >= MAX_CATS) break;
      if (!isWall(c.x, c.y) && !isNest(c.x, c.y)) {
        const cat = createCat(c.x, c.y, c.dir || 0);
        cat.popScale = 1;
        cats.push(cat);
      }
    }
    if (extraCatsBonus > 0 && cats.length < MAX_CATS) {
      spawnBonusCats(extraCatsBonus);
    }
    for (const ch of p.cheeses) {
      if (!isWall(ch.x, ch.y) && !isNest(ch.x, ch.y)) {
        const cheese = createCheese(ch.x, ch.y);
        cheese.popScale = 1;
        cheeses.push(cheese);
      }
    }
    for (const tr of p.traps) {
      if (!isWall(tr.x, tr.y) && !isNest(tr.x, tr.y)) {
        const trap = createTrap(tr.x, tr.y);
        trap.popScale = 1;
        traps.push(trap);
      }
    }

    roleSpawnCursor = 0;
    mice = [];
    for (let i = 0; i < prevMiceCount; i++) {
      const m = createMouse(
        NEST_POS.x + (i === 0 ? 0 : (Math.random() - 0.5) * 14),
        NEST_POS.y + (i === 0 ? 0 : (Math.random() - 0.5) * 16),
        true
      );
      m.stateTimer = 0.12 + i * 0.14;
      mice.push(m);
    }

    stats.delivered = 0;
    stats.caught = 0;
    stats.catCaught = 0;
    stats.trapCaught = 0;
    stats.carrierCaught = 0;
    stats.decoySacrifices = 0;
    stats.nestPile = 0;
    roleDelivered = { sprinter: 0, ghost: 0, flanker: 0, scout: 0 };

    roundTime = 0;
    roundFinished = false;
    roundHadCheese = cheeses.length > 0;
    aiNestsPlacedThisRound = 0;
    autoAdvanceTimer = 0;
    closeSummaryModal();
    setPaused(false);

    if (resetMemory) {
      clearMemory(false);
      clearCatMemory(false);
    } else {
      // Moving to a new room forgets old floor coordinates, KEEPS BOTH mouse & cat lessons!
      clearMemory(true);
      clearCatMemory(true);
    }

    roundStartMouseLessons = colonyMemory.catLessons + colonyMemory.trapLessons;
    roundStartCatLessons = catMemory.chaseFailLessons + catMemory.cheeseStolenLessons + catMemory.decoyLessons;

    markWorldChanged();
    syncHud();
    syncMemoryUI();
    timerValueEl.textContent = formatTime(roundTime);
  }

  function clearInterior() {
    initOuterWalls();
    initMainNest();
    cats = []; cheeses = []; traps = [];
    particles = []; popups = []; pawprints = []; rings = [];
    roleSpawnCursor = 0;
    mice = [];
    for (let i = 0; i < DEFAULT_MICE; i++) {
      const m = createMouse(NEST_POS.x + (i === 0 ? 0 : (Math.random() - 0.5) * 14), NEST_POS.y + (i === 0 ? 0 : (Math.random() - 0.5) * 16), true);
      m.stateTimer = 0.12 + i * 0.14;
      mice.push(m);
    }
    roundTime = 0;
    roundFinished = false;
    roundHadCheese = false;
    stats.delivered = 0; stats.caught = 0; stats.catCaught = 0; stats.trapCaught = 0; stats.carrierCaught = 0; stats.decoySacrifices = 0; stats.nestPile = 0;
    roleDelivered = { sprinter: 0, ghost: 0, flanker: 0, scout: 0 };
    closeSummaryModal();
    clearMemory(true);
    clearCatMemory(true);
    markWorldChanged();
    syncHud();
    timerValueEl.textContent = formatTime(roundTime);
  }

  function markWorldChanged() {
    dangerDirty = true;
    for (const cat of cats) { cat.coneDirty = true; cat.pathTimer = 0; }
    for (const m of mice) m.replanTimer = 0;
  }

  // =========================================================================
  // PARTICLES, RINGS & POPUPS
  // =========================================================================
  function spawnParticles(x, y, count, color, speed = 80, life = 0.5, size = 3.5, gravity = 0) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.8);
      particles.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
        color, life, maxLife: life, size: size * (0.7 + Math.random() * 0.7), gravity,
      });
    }
  }

  function spawnRing(x, y, color, maxRadius = 64, life = 0.65) {
    rings.push({ x, y, color, maxRadius, life, maxLife: life });
  }

  function spawnPopup(x, y, text, color = "#342318", size = 15, life = 1.0, vy = -34) {
    popups.push({ x, y, vy, text, color, size, life, maxLife: life });
  }

  function spawnPawprint(x, y, angle, isCat = false) {
    pawprints.push({ x, y, angle, isCat, life: isCat ? 2.4 : 1.7, maxLife: isCat ? 2.4 : 1.7 });
    if (pawprints.length > 180) pawprints.shift();
  }

  // =========================================================================
  // VISION POLYGON & DANGER MAP
  // =========================================================================
  function updateCatVisionPolygon(cat) {
    const rays = 42;
    const base = (cat.baseVisionPx || 5.5 * TILE) + (cat.visionBonusPx || 0);
    const range = cat.state === "CHASE" ? base + 0.9 * TILE : base;
    cat.visionRange = range;
    const startAng = cat.angle - cat.fov * 0.5;
    const poly = [{ x: cat.x, y: cat.y }];
    for (let i = 0; i <= rays; i++) {
      const hit = castRay(cat.x, cat.y, startAng + (cat.fov * i) / rays, range);
      poly.push({ x: hit.x, y: hit.y });
    }
    cat.conePoly = poly;
    cat.coneDirty = false;
  }

  function rebuildDangerMap() {
    if (learnedDirty) rebuildLearnedDangerMap();
    const skills = getMemorySkills();
    dangerMap.fill(0);

    const cSkills = getCatSkills();
    const predictedCats = [];
    let anyChaseAlarm = false;
    for (const cat of cats) {
      if (cat.state === "CHASE") anyChaseAlarm = true;
      const spMult = cat.speedMult || 1.0;
      const estSpeed = cat.state === "GUARD_NEST" || (cat.state === "PATROL" && cat.pauseTimer > 0)
        ? 0
        : cat.state === "CHASE"
          ? 126 * spMult * cSkills.chaseSpeedBonusMult
          : cat.state === "SUSPICIOUS"
            ? 88 * spMult * cSkills.investigateSpeedBonusMult
            : 66 * spMult;
      const preds = [];
      if (estSpeed > 1) {
        const horizons = cat.state === "CHASE" ? [0.35, 0.7, 1.0] : [0.5, 0.9];
        for (const t of horizons) {
          let remain = estSpeed * t;
          let px = cat.x, py = cat.y;
          if (cat.path && cat.path.length > 0) {
            for (const wp of cat.path) {
              const seg = dist(px, py, wp.x, wp.y);
              if (seg <= 0.1) continue;
              if (seg >= remain) {
                px += ((wp.x - px) / seg) * remain;
                py += ((wp.y - py) / seg) * remain;
                remain = 0;
                break;
              }
              px = wp.x; py = wp.y; remain -= seg;
            }
          }
          if (remain > 4) {
            const dx = Math.cos(cat.angle), dy = Math.sin(cat.angle);
            const steps = Math.max(1, Math.ceil(remain / (TILE * 0.45)));
            const stepLen = remain / steps;
            for (let s = 0; s < steps; s++) {
              const nx = px + dx * stepLen, ny = py + dy * stepLen;
              const ng = worldToGrid(nx, ny);
              if (!inBounds(ng.gx, ng.gy) || isWall(ng.gx, ng.gy)) break;
              px = nx; py = ny;
            }
          }
          preds.push({ x: px, y: py, rad: (2.35 - t * 0.5) * TILE, mult: cat.state === "CHASE" ? 10.5 - t * 2.5 : 4.2 - t * 1.1 });
        }
      }
      predictedCats.push({ cat, preds });
    }
    if (anyChaseAlarm) {
      const chaser = cats.find((c) => c.state === "CHASE");
      if (chaser) {
        colonyMemory.lastAlarmPos = { x: chaser.x, y: chaser.y };
        colonyMemory.lastAlarmTimer = Math.max(colonyMemory.lastAlarmTimer, 1.2);
      }
    }

    for (let gy = 1; gy < ROWS - 1; gy++) {
      for (let gx = 1; gx < COLS - 1; gx++) {
        const i = idx(gx, gy);
        if (walls[i]) { dangerMap[i] = 999; continue; }
        const cx = (gx + 0.5) * TILE, cy = (gy + 0.5) * TILE;
        let dScore = learnedDangerMap[i];

        if (isWall(gx - 1, gy) || isWall(gx + 1, gy) || isWall(gx, gy - 1) || isWall(gx, gy + 1)) {
          dScore -= skills.coverBonus;
        }

        const haloPx = skills.catHaloTiles * TILE;
        for (const pc of predictedCats) {
          const cat = pc.cat;
          const d = dist(cat.x, cat.y, cx, cy);
          if (d < haloPx) {
            const norm = 1 - d / haloPx;
            const mult = cat.state === "CHASE" ? 12.5 : cat.state === "SUSPICIOUS" ? 7 : 4.6;
            dScore += norm * norm * mult;
          }
          if (pointInCatVision(cat, cx, cy)) {
            const mult = cat.state === "CHASE" ? 28 : 17;
            const rangeFactor = 1.15 - clamp(d / cat.visionRange, 0, 1) * 0.45;
            dScore += mult * rangeFactor;
          }
          // Predicted future trajectory penalty (0.35s - 1.0s ahead)
          for (const pr of pc.preds) {
            const pd = dist(pr.x, pr.y, cx, cy);
            if (pd < pr.rad) {
              const pn = 1 - pd / pr.rad;
              dScore += pn * pn * pr.mult;
            }
          }
        }
        dangerMap[i] = dScore;
      }
    }
    dangerDirty = false;
  }

  // =========================================================================
  // WEIGHTED A* PATHFINDING + ANTI-TRAIN SQUAD REPULSION
  // =========================================================================
  const DIRS_8 = [
    { dx: 1, dy: 0, cost: 1 }, { dx: -1, dy: 0, cost: 1 },
    { dx: 0, dy: 1, cost: 1 }, { dx: 0, dy: -1, cost: 1 },
    { dx: 1, dy: 1, cost: 1.414 }, { dx: -1, dy: 1, cost: 1.414 },
    { dx: 1, dy: -1, cost: 1.414 }, { dx: -1, dy: -1, cost: 1.414 },
  ];

  function buildSquadPenaltyMap(selfMouse) {
    if (mice.length <= 1) return null;
    const map = new Float32Array(COLS * ROWS);
    const weight = selfMouse.role.crowdPenalty + getRoleMastery(selfMouse.role.id).crowdBonus;

    for (const o of mice) {
      if (o === selfMouse || o.state === "CAUGHT" || o.state === "TRAPPED" || o.state === "IDLE_NEST") continue;

      // Penalize tiles along teammate's planned path so mice take DIFFERENT corridors!
      if (o.path && o.path.length > 0) {
        const limit = Math.min(o.path.length, 14);
        for (let k = 0; k < limit; k++) {
          const g = worldToGrid(o.path[k].x, o.path[k].y);
          if (inBounds(g.gx, g.gy) && !isNest(g.gx, g.gy)) {
            map[idx(g.gx, g.gy)] += weight * 0.75;
          }
        }
      }

      // Penalize immediate space around teammate to prevent nose-to-tail trains
      const og = worldToGrid(o.x, o.y);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = og.gx + dx, ny = og.gy + dy;
          if (!inBounds(nx, ny) || isNest(nx, ny) || isWall(nx, ny)) continue;
          const d = Math.hypot(dx, dy);
          if (d <= 2.1) {
            map[idx(nx, ny)] += weight * (1 - d / 2.6);
          }
        }
      }
    }
    return map;
  }

  function findPath(startGx, startGy, goalGx, goalGy, opts = {}) {
    if (!inBounds(startGx, startGy) || !inBounds(goalGx, goalGy) || isWall(goalGx, goalGy)) return null;
    const total = COLS * ROWS;
    const gScore = new Float32Array(total);
    const fScore = new Float32Array(total);
    const cameFrom = new Int32Array(total);
    const closed = new Uint8Array(total);
    const inOpen = new Uint8Array(total);
    gScore.fill(1e9); fScore.fill(1e9); cameFrom.fill(-1);

    const startI = idx(startGx, startGy);
    const goalI = idx(goalGx, goalGy);
    if (startI === goalI) return [cellCenter(goalGx, goalGy)];

    gScore[startI] = 0;
    fScore[startI] = Math.hypot(goalGx - startGx, goalGy - startGy);
    const open = [startI];
    inOpen[startI] = 1;

    const trapPenaltyMap = opts.trapPenaltyMap || null;
    const squadPenaltyMap = opts.squadPenaltyMap || null;
    const useDanger = !!opts.useDanger;
    const dangerWeight = opts.dangerWeight ?? 1.0;
    const coverMult = opts.coverMult ?? 1.0;
    const forbidNest = !!opts.forbidNest;

    while (open.length > 0) {
      let bestPos = 0, current = open[0], bestF = fScore[current];
      for (let i = 1; i < open.length; i++) {
        const node = open[i];
        if (fScore[node] < bestF) { bestF = fScore[node]; current = node; bestPos = i; }
      }

      if (current === goalI) {
        const out = [];
        let cur = current;
        while (cur !== -1 && cur !== startI) {
          out.push(cellCenter(cur % COLS, Math.floor(cur / COLS)));
          cur = cameFrom[cur];
        }
        out.reverse();
        return out;
      }

      open.splice(bestPos, 1); inOpen[current] = 0; closed[current] = 1;
      const cx = current % COLS, cy = Math.floor(current / COLS);

      for (let d = 0; d < DIRS_8.length; d++) {
        const dir = DIRS_8[d];
        const nx = cx + dir.dx, ny = cy + dir.dy;
        if (!inBounds(nx, ny) || isWall(nx, ny)) continue;
        if (forbidNest && isNest(nx, ny)) continue;
        if (dir.dx !== 0 && dir.dy !== 0) {
          if (isWall(cx + dir.dx, cy) || isWall(cx, cy + dir.dy)) continue;
          if (forbidNest && (isNest(cx + dir.dx, cy) || isNest(cx, cy + dir.dy))) continue;
        }

        const nI = idx(nx, ny);
        if (closed[nI]) continue;

        let extra = 0;
        if (useDanger) {
          const val = dangerMap[nI];
          extra += val < 0 ? Math.max(-0.36, val * coverMult) : val * dangerWeight;
        }
        if (trapPenaltyMap && trapPenaltyMap[nI] > 0) extra += trapPenaltyMap[nI];
        if (squadPenaltyMap && squadPenaltyMap[nI] > 0) extra += squadPenaltyMap[nI];

        const tentative = gScore[current] + Math.max(0.48, dir.cost + extra);
        if (tentative < gScore[nI]) {
          cameFrom[nI] = current;
          gScore[nI] = tentative;
          fScore[nI] = tentative + Math.hypot(goalGx - nx, goalGy - ny);
          if (!inOpen[nI]) { open.push(nI); inOpen[nI] = 1; }
        }
      }
    }
    return null;
  }

  function getReachableCells(startGx, startGy, forbidNest = false) {
    const visited = new Uint8Array(COLS * ROWS);
    const list = [];
    if (!inBounds(startGx, startGy)) return list;
    const q = [idx(startGx, startGy)];
    visited[q[0]] = 1;
    let head = 0;
    while (head < q.length) {
      const cur = q[head++];
      const cx = cur % COLS, cy = Math.floor(cur / COLS);
      if (!(forbidNest && isNest(cx, cy))) list.push({ gx: cx, gy: cy });
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (!inBounds(nx, ny) || isWall(nx, ny)) continue;
        if (forbidNest && isNest(nx, ny)) continue;
        const ni = idx(nx, ny);
        if (!visited[ni]) { visited[ni] = 1; q.push(ni); }
      }
    }
    return list;
  }

  function buildTrapPenaltyMap(isPanicking) {
    const skills = getMemorySkills();
    const map = new Float32Array(COLS * ROWS);
    for (const tr of traps) {
      if (!tr.armed || !colonyMemory.knownTraps.has(tr.id)) continue;
      map[idx(tr.gx, tr.gy)] = isPanicking ? 24 + skills.trapSense * 95 : 160;
      if (skills.trapNeighborPenalty > 0.5) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = tr.gx + dx, ny = tr.gy + dy;
          if (inBounds(nx, ny) && !isWall(nx, ny)) map[idx(nx, ny)] += skills.trapNeighborPenalty;
        }
      }
    }
    // Terrain-based trap suspicion: tight chokepoints & around cheeses make experienced mice cautious
    if (!isPanicking && (colonyMemory.trapLessons >= 1 || skills.terrainTrapSuspicion > 0)) {
      const chokeCost = skills.terrainTrapSuspicion * 0.85;
      const cheeseRingCost = skills.terrainTrapSuspicion * 0.55;
      for (let gy = 1; gy < ROWS - 1; gy++) {
        for (let gx = 1; gx < COLS - 1; gx++) {
          if (walls[idx(gx, gy)] || isNest(gx, gy)) continue;
          const wN = isWall(gx, gy - 1), wS = isWall(gx, gy + 1);
          const wW = isWall(gx - 1, gy), wE = isWall(gx + 1, gy);
          if ((wN && wS) || (wW && wE)) {
            map[idx(gx, gy)] += chokeCost;
          }
        }
      }
      for (const ch of cheeses) {
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = ch.gx + dx, ny = ch.gy + dy;
          if (inBounds(nx, ny) && !isWall(nx, ny) && !isNest(nx, ny)) {
            map[idx(nx, ny)] += cheeseRingCost;
          }
        }
      }
    }
    return map;
  }

  function measurePathStats(path, trapMap) {
    if (!path || path.length === 0) return { len: 999, danger: 999, trap: 999 };
    let danger = 0, trap = 0;
    for (const p of path) {
      const { gx, gy } = worldToGrid(p.x, p.y);
      const i = idx(gx, gy);
      danger += Math.max(0, dangerMap[i]);
      if (trapMap) trap += trapMap[i];
    }
    return { len: path.length, danger, trap };
  }

  // =========================================================================
  // MOUSE AI (SPLIT-UP SQUAD, ROLES, DECOY & COLONY MEMORY)
  // =========================================================================
  function isMouseSpottedByAnyCat(m) {
    return cats.some((cat) => cat.state === "CHASE" && cat.targetMouseId === m.id);
  }
  function isMouseInAnyCone(m) {
    return cats.some((cat) => pointInCatVision(cat, m.x, m.y));
  }
  function minDistToCat(x, y) {
    let best = Infinity;
    for (const cat of cats) { const d = dist(cat.x, cat.y, x, y); if (d < best) best = d; }
    return best;
  }

  function updateMouseTrapAwareness(m) {
    const skills = getMemorySkills();
    const mastery = getRoleMastery(m.role.id);
    const roleBonus = m.role.trapSenseBonus + mastery.trapBonusPx;
    const mg = worldToGrid(m.x, m.y);
    const inChoke = (isWall(mg.gx, mg.gy - 1) && isWall(mg.gx, mg.gy + 1)) || (isWall(mg.gx - 1, mg.gy) && isWall(mg.gx + 1, mg.gy));
    const nearCheese = cheeses.some((ch) => dist(m.x, m.y, ch.x, ch.y) < 3.0 * TILE);
    const cautiousBoost = (inChoke || nearCheese) && colonyMemory.trapLessons >= 1 ? 1.15 * TILE : 0;
    const detectRange = (m.state === "FLEE" ? skills.fleeTrapDetect : skills.calmTrapDetect) + roleBonus + cautiousBoost;
    const smellRange = (m.state === "FLEE" ? skills.smellTrapRange * 0.65 : skills.smellTrapRange) + roleBonus * 0.45 + cautiousBoost * 0.4;
    for (const tr of traps) {
      if (!tr.armed || colonyMemory.knownTraps.has(tr.id)) continue;
      const d = dist(m.x, m.y, tr.x, tr.y);
      if (d <= smellRange || (d <= detectRange && hasLineOfSight(m.x, m.y, tr.x, tr.y))) {
        colonyMemory.knownTraps.add(tr.id);
        for (const mate of mice) mate.replanTimer = 0;
      }
    }
  }

  function countUnclaimedCheesesFor(m) {
    const claimed = new Set();
    for (const o of mice) {
      if (o !== m && o.state === "SEEK_CHEESE" && o.targetCheeseId !== null) claimed.add(o.targetCheeseId);
    }
    return cheeses.filter((c) => !claimed.has(c.id)).length;
  }

  function tryStartDecoy(m, forceSupport = false) {
    if (mice.length < 2 || m.carrying || m.decoyCooldown > 0 || cats.length === 0) return false;
    if (!forceSupport && m.role.id !== "scout") return false;

    const teammate =
      mice.find((o) => o !== m && o.carrying && o.state !== "CAUGHT" && o.state !== "TRAPPED") ||
      mice.find((o) => o !== m && o.state === "SEEK_CHEESE" && o.targetCheeseId !== null);

    const busyCatIds = new Set();
    for (const o of mice) if (o !== m && o.state === "DECOY" && o.decoySpot) busyCatIds.add(o.decoySpot.catId);

    const refPos = teammate ? { x: teammate.x, y: teammate.y } : NEST_POS;
    let threatCat = null, bestScore = Infinity;
    for (const cat of cats) {
      if (!forceSupport && cat.state === "CHASE") continue;
      const d = dist(cat.x, cat.y, refPos.x, refPos.y);
      if (!forceSupport && d >= 5.2 * TILE) continue;
      const score = d + (busyCatIds.has(cat.id) ? 6 * TILE : 0);
      if (score < bestScore) { bestScore = score; threatCat = cat; }
    }
    if (!threatCat) return false;

    const pullOrigin = teammate ? { x: teammate.x, y: teammate.y } : (nests[0] || NEST_POS);
    const awayFromMateAng = Math.atan2(threatCat.y - pullOrigin.y, threatCat.x - pullOrigin.x);
    const awayFromNestAng = Math.atan2(threatCat.y - NEST_POS.y, threatCat.x - NEST_POS.x);
    const nearCheese = cheeses.reduce((best, ch) => {
      const d = dist(threatCat.x, threatCat.y, ch.x, ch.y);
      return !best || d < best.d ? { ch, d } : best;
    }, null);
    const awayFromCheeseAng = nearCheese ? Math.atan2(threatCat.y - nearCheese.ch.y, threatCat.x - nearCheese.ch.x) : awayFromMateAng;

    let chosen = null;
    let bestCandScore = -1e9;
    const radii = [2.6, 3.35];
    for (const rTiles of radii) {
      for (let k = 0; k < 12; k++) {
        const a = awayFromMateAng + (k * Math.PI * 2) / 12;
        const gx = clamp(Math.round((threatCat.x + Math.cos(a) * rTiles * TILE) / TILE), 1, COLS - 2);
        const gy = clamp(Math.round((threatCat.y + Math.sin(a) * rTiles * TILE) / TILE), 1, ROWS - 2);
        if (isWall(gx, gy) || isNest(gx, gy)) continue;
        if (traps.some((t) => t.armed && t.gx === gx && t.gy === gy && colonyMemory.knownTraps.has(t.id))) continue;
        const px = (gx + 0.5) * TILE, py = (gy + 0.5) * TILE;
        const dMouse = dist(m.x, m.y, px, py);
        if (!forceSupport && dMouse > 7.8 * TILE) continue;
        if (!hasLineOfSight(px, py, threatCat.x, threatCat.y)) continue;

        // Check escape neighbors (avoid dead ends!) and nearby corner wall cover
        const nN = !isWall(gx, gy - 1), nS = !isWall(gx, gy + 1), nW = !isWall(gx - 1, gy), nE = !isWall(gx + 1, gy);
        const freeN = (nN ? 1 : 0) + (nS ? 1 : 0) + (nW ? 1 : 0) + (nE ? 1 : 0);
        if (freeN <= 1) continue; // never lure from a dead-end pocket!
        const hasCornerCover = (nN && nW) || (nN && nE) || (nS && nW) || (nS && nE)
          ? ((!nN || !nS || !nW || !nE) ? 1 : 0)
          : 0;
        let adjWallCorner = 0;
        for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
          if (isWall(gx + dx, gy + dy)) adjWallCorner = 1;
        }

        // Pull cat AWAY from teammates, nest, AND cheese!
        const pullMate = Math.cos(a - awayFromMateAng);
        const pullNest = Math.cos(a - awayFromNestAng);
        const pullCheese = Math.cos(a - awayFromCheeseAng);

        let otherCatPenalty = 0;
        for (const oc of cats) {
          if (oc === threatCat) continue;
          const dOther = dist(px, py, oc.x, oc.y);
          if (dOther < 3.4 * TILE) otherCatPenalty += (3.4 * TILE - dOther) * 0.45;
        }
        const inThreatConePenalty = pointInCatVision(threatCat, px, py) && !forceSupport ? 22 : 0;

        let candScore =
          pullMate * 26 +
          pullNest * 14 +
          pullCheese * 16 +
          freeN * 8.5 +
          (hasCornerCover || adjWallCorner ? 14 : 0) -
          (dMouse / TILE) * 3.0 -
          otherCatPenalty -
          inThreatConePenalty;

        if (candScore > bestCandScore) {
          bestCandScore = candScore;
          chosen = { x: px, y: py, gx, gy, catId: threatCat.id };
        }
      }
    }
    if (!chosen) return false;

    const mastery = getRoleMastery(m.role.id);
    m.state = "DECOY";
    m.targetCheeseId = null;
    m.decoySpot = chosen;
    m.decoyTimer = forceSupport ? 3.8 : 2.6;
    const baseCd = autoPlay ? (forceSupport ? 2.2 : 5.0) : (forceSupport ? 3.2 : 7.5);
    m.decoyCooldown = baseCd * mastery.decoyCdMult;
    m.replanTimer = 0;
    return true;
  }

  function pickBestCoverTile(m, escapeOnly = false) {
    const mGrid = worldToGrid(m.x, m.y);
    const reachable = getReachableCells(mGrid.gx, mGrid.gy, false);
    if (reachable.length === 0) return NEST_TILE;

    let bestTile = NEST_TILE, bestScore = -1e9;
    const skills = getMemorySkills();

    for (const cell of reachable) {
      const pos = cellCenter(cell.gx, cell.gy);
      const dMouse = dist(m.x, m.y, pos.x, pos.y);
      if (dMouse > 11 * TILE && !isNest(cell.gx, cell.gy)) continue;
      const dCat = minDistToCat(pos.x, pos.y);
      const danger = dangerMap[idx(cell.gx, cell.gy)];
      const seen = cats.some((cat) => pointInCatVision(cat, pos.x, pos.y));

      let adjWalls = 0;
      if (isWall(cell.gx - 1, cell.gy)) adjWalls++;
      if (isWall(cell.gx + 1, cell.gy)) adjWalls++;
      if (isWall(cell.gx, cell.gy - 1)) adjWalls++;
      if (isWall(cell.gx, cell.gy + 1)) adjWalls++;

      // Encourage hiding in different cover spots from teammates!
      let crowdPenalty = 0;
      for (const o of mice) {
        if (o !== m && !isNest(cell.gx, cell.gy) && dist(o.x, o.y, pos.x, pos.y) < 2.2 * TILE) crowdPenalty += 12;
      }

      let score = seen ? -68 : 42;
      score += Math.min(dCat, 8 * TILE) * 0.14;
      score -= danger * (1.2 + skills.caution * 0.8);
      score += adjWalls * (5 + skills.caution * 4);
      score -= dMouse * 0.08 + crowdPenalty;
      if (isNest(cell.gx, cell.gy)) score += escapeOnly ? 52 : 18;
      if (traps.some((tr) => tr.armed && tr.gx === cell.gx && tr.gy === cell.gy && colonyMemory.knownTraps.has(tr.id))) score -= 140;

      if (score > bestScore) { bestScore = score; bestTile = cell; }
    }
    return bestTile;
  }

  function pickBestNestFor(m, trapMap, squadMap, dangerWeight, coverMult) {
    const mGrid = worldToGrid(m.x, m.y);
    let bestNest = nests[0];
    let bestPath = null;
    let bestScore = Infinity;

    for (const n of nests) {
      const p = findPath(mGrid.gx, mGrid.gy, n.gx, n.gy, {
        useDanger: true,
        dangerWeight,
        coverMult,
        trapPenaltyMap: trapMap,
        squadPenaltyMap: squadMap,
      });
      if (!p) continue;
      const st = measurePathStats(p, trapMap);
      const blockedPenalty = isCatBlockingNest(n) ? 45 : 0;
      const catClosePenalty = cats.length > 0 && minDistToCat(n.x, n.y) < 3.2 * TILE ? 16 : 0;
      const score = st.len * 1.0 + st.danger * 1.25 + st.trap + blockedPenalty + catClosePenalty;
      if (score < bestScore) {
        bestScore = score;
        bestNest = n;
        bestPath = p;
      }
    }
    return { nest: bestNest, path: bestPath || [] };
  }

  function replanMousePath(m) {
    if (dangerDirty) rebuildDangerMap();
    const skills = getMemorySkills();
    const mGrid = worldToGrid(m.x, m.y);
    const isPanicking = m.state === "FLEE";
    const trapMap = buildTrapPenaltyMap(isPanicking);
    const squadMap = buildSquadPenaltyMap(m);
    const mastery = getRoleMastery(m.role.id);
    const roleDW = skills.dangerWeight * (m.role.dangerMult + mastery.dangerBonus);
    const roleCover = m.role.coverMult + mastery.coverBonus;

    if (m.state === "DECOY" && m.decoySpot) {
      m.targetNestId = null;
      m.path = findPath(mGrid.gx, mGrid.gy, m.decoySpot.gx, m.decoySpot.gy, {
        useDanger: true, dangerWeight: roleDW * 0.55, trapPenaltyMap: trapMap,
      }) || [];
      m.pathTarget = { gx: m.decoySpot.gx, gy: m.decoySpot.gy };
      return;
    }

    if (m.state === "RETURN_HOME") {
      // Flexibly choose whichever nest (main or added!) offers the safest & fastest escape!
      const chosen = pickBestNestFor(m, trapMap, squadMap, roleDW * 1.2, roleCover);
      m.targetNestId = chosen.nest ? chosen.nest.id : null;
      m.path = chosen.path;
      m.pathTarget = chosen.nest ? { gx: chosen.nest.gx, gy: chosen.nest.gy } : NEST_TILE;
      return;
    }

    if (m.state === "FLEE") {
      // Only duck into a nest while fleeing if a safe nest is RIGHT NEARBY (<= 3 tiles)!
      const closeNest = nearestNestTo(m.x, m.y);
      if (closeNest.dist <= 2.9 * TILE) {
        const bestNestChoice = pickBestNestFor(m, trapMap, squadMap, roleDW * 1.45, roleCover);
        if (bestNestChoice.nest && bestNestChoice.path.length > 0 && bestNestChoice.path.length <= 3 && !isCatBlockingNest(bestNestChoice.nest)) {
          m.targetNestId = bestNestChoice.nest.id;
          m.path = bestNestChoice.path;
          m.pathTarget = { gx: bestNestChoice.nest.gx, gy: bestNestChoice.nest.gy };
          return;
        }
      }
      const cover = pickBestCoverTile(m, true);
      m.targetNestId = null;
      m.path = findPath(mGrid.gx, mGrid.gy, cover.gx, cover.gy, {
        useDanger: true, dangerWeight: roleDW * 1.4, coverMult: roleCover,
        trapPenaltyMap: trapMap, squadPenaltyMap: squadMap,
      }) || [];
      m.pathTarget = cover;
      return;
    }

    if (m.state === "HIDE_COVER") {
      // Only hide inside a nest if already close to it (<= 2.7 tiles); otherwise take normal wall cover!
      const closeNest = nearestNestTo(m.x, m.y);
      if (closeNest.dist <= 2.7 * TILE) {
        const nestHide = pickBestNestFor(m, trapMap, squadMap, roleDW * 1.25, roleCover);
        if (nestHide.nest && nestHide.path.length > 0 && nestHide.path.length <= 3 && !isCatBlockingNest(nestHide.nest)) {
          m.targetNestId = nestHide.nest.id;
          m.path = nestHide.path;
          m.pathTarget = { gx: nestHide.nest.gx, gy: nestHide.nest.gy };
          return;
        }
      }
      m.targetNestId = null;
      const cover = pickBestCoverTile(m, false);
      m.path = findPath(mGrid.gx, mGrid.gy, cover.gx, cover.gy, {
        useDanger: true, dangerWeight: roleDW * 1.12, coverMult: roleCover,
        trapPenaltyMap: trapMap, squadPenaltyMap: squadMap,
      }) || [];
      m.pathTarget = cover;
      return;
    }

    if (m.state === "SEEK_CHEESE") {
      // Strictly separate targets across teammates whenever unclaimed cheese exists!
      const claimedIds = new Set();
      const otherTargets = [];
      for (const o of mice) {
        if (o === m || o.state !== "SEEK_CHEESE" || o.targetCheeseId === null) continue;
        claimedIds.add(o.targetCheeseId);
        const ch = cheeses.find((c) => c.id === o.targetCheeseId);
        if (ch) otherTargets.push(ch);
      }

      const unclaimed = cheeses.filter((c) => !claimedIds.has(c.id));
      if (cheeses.length < mice.length && unclaimed.length === 0 && !m.carrying && cats.length > 0 && mice.length >= 2) {
        if (tryStartDecoy(m, true)) return;
      }

      const pool = unclaimed.length > 0 ? unclaimed : cheeses;

      let bestCheese = null, bestPath = null, bestScore = Infinity;

      for (const ch of pool) {
        const p = findPath(mGrid.gx, mGrid.gy, ch.gx, ch.gy, {
          useDanger: true, dangerWeight: roleDW, coverMult: m.role.coverMult,
          trapPenaltyMap: trapMap, squadPenaltyMap: squadMap,
        });
        if (!p) continue;
        const st = measurePathStats(p, trapMap);

        // Role-specific strategic scoring!
        let score = 0;
        if (m.role.id === "sprinter") {
          score = st.len * 1.3 + st.danger * 0.45 + st.trap;
        } else if (m.role.id === "ghost") {
          score = st.len * 0.78 + st.danger * 1.8 + st.trap;
        } else if (m.role.id === "flanker") {
          // Strongly favor cheeses FAR away from teammates' targets & opposite Y side!
          let spreadBonus = 0;
          for (const ot of otherTargets) {
            spreadBonus += Math.hypot(ch.gx - ot.gx, ch.gy - ot.gy) * 0.9;
            if ((ch.gy < ROWS / 2) !== (ot.gy < ROWS / 2)) spreadBonus += 5.5;
          }
          score = st.len * 0.95 + st.danger * 0.95 + st.trap - spreadBonus;
        } else {
          // Scout favors farther/unexplored cheeses to expose traps early
          score = st.len * 0.85 + st.danger * 0.65 + st.trap - Math.hypot(ch.gx - NEST_TILE.x, ch.gy - NEST_TILE.y) * 0.35;
        }

        // Small sticky bonus to stop flip-flopping targets every tick
        if (m.targetCheeseId === ch.id) score -= 5.0;

        if (score < bestScore) { bestScore = score; bestCheese = ch; bestPath = p; }
      }

      if (bestCheese && bestPath) {
        m.targetCheeseId = bestCheese.id;
        m.path = bestPath;
        m.pathTarget = { gx: bestCheese.gx, gy: bestCheese.gy };
      } else {
        m.targetCheeseId = null;
        m.path = [];
        m.pathTarget = null;
        if (nearestNestTo(m.x, m.y).dist > TILE * 0.9) {
          const chosen = pickBestNestFor(m, trapMap, squadMap, roleDW, m.role.coverMult);
          m.path = chosen.path;
          m.targetNestId = chosen.nest ? chosen.nest.id : null;
          m.pathTarget = chosen.nest ? { gx: chosen.nest.gx, gy: chosen.nest.gy } : NEST_TILE;
        }
      }
    }
  }

  function respawnMouse(m) {
    const safeNest = pickRespawnNest();
    m.x = safeNest.x + (Math.random() - 0.5) * 12;
    m.y = safeNest.y + (Math.random() - 0.5) * 14;
    m.vx = 0; m.vy = 0; m.angle = 0;
    m.state = "IDLE_NEST"; m.carrying = false; m.stolenFrom = null; m.wasDecoyTimer = 0; m.sneaking = false;
    m.invulnTimer = 1.6; m.stateTimer = 0.75; m.stamina = 1.0;
    m.path = []; m.pathTarget = null; m.targetCheeseId = null; m.targetNestId = null;
    m.decoySpot = null; m.deathMode = null; m.popScale = 0.35;
    for (let i = 0; i < m.tail.length; i++) { m.tail[i].x = m.x - i * 4; m.tail[i].y = m.y; }
    spawnParticles(m.x, m.y, 8, "#fff5e0", 45, 0.45, 3);
  }

  function dropCarriedCheese(m) {
    if (!m.carrying) return;
    m.carrying = false;
    m.stolenFrom = null;
    const { gx, gy } = worldToGrid(m.x, m.y);
    let dropX = clamp(gx, 1, COLS - 2), dropY = clamp(gy, 1, ROWS - 2);
    if (isWall(dropX, dropY) || isNest(dropX, dropY)) {
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [-1, 1], [1, -1]]) {
        if (!isWall(dropX + ox, dropY + oy) && !isNest(dropX + ox, dropY + oy)) { dropX += ox; dropY += oy; break; }
      }
    }
    if (!cheeses.some((c) => c.gx === dropX && c.gy === dropY) && !isWall(dropX, dropY) && !isNest(dropX, dropY)) {
      cheeses.push(createCheese(dropX, dropY));
      syncHud();
    }
  }

  function triggerMouseCaught(m, mode, trapObj = null) {
    if (m.state === "CAUGHT" || m.state === "TRAPPED" || m.invulnTimer > 0) return;
    const wasCarrier = m.carrying;
    const wasDecoy = !wasCarrier && (m.state === "DECOY" || m.wasDecoyTimer > 0);
    dropCarriedCheese(m);
    m.deathMode = mode;
    m.state = mode === "trap" ? "TRAPPED" : "CAUGHT";
    m.stateTimer = 1.15;
    m.wasDecoyTimer = 0;
    m.path = []; m.targetCheeseId = null; m.targetNestId = null; m.vx = 0; m.vy = 0;
    stats.caught++;
    if (mode === "trap") stats.trapCaught++; else stats.catCaught++;
    if (wasCarrier) stats.carrierCaught++;
    else if (wasDecoy) stats.decoySacrifices++;
    shakeMag = mode === "trap" ? 7 : 5;

    const lessonMsg = recordLesson(mode, m.x, m.y, trapObj, m.role.id);
    const titleText = wasCarrier
      ? (mode === "trap" ? "Sập bẫy mất phô mai!" : "Bắt trượt phô mai!")
      : wasDecoy
        ? "Hy sinh dụ mèo! (không trừ sao)"
        : (mode === "trap" ? "TÁCH! Dính bẫy!" : "Bị mèo tóm!");
    const titleColor = wasCarrier ? "#b92f27" : wasDecoy ? "#6f3a96" : "#b92f27";

    if (mode === "trap") {
      Sound.snap();
      spawnPopup(m.x, m.y - 22, titleText, titleColor, wasDecoy ? 12.2 : 14, 1.15);
      spawnPopup(m.x, m.y - 44, lessonMsg, "#165570", 12.5, 1.65, -24);
      spawnParticles(m.x, m.y, 16, "#d99e63", 120, 0.6, 3.6, 120);
      spawnParticles(m.x, m.y, 8, "#fce16a", 90, 0.45, 3);
      for (const cat of cats) {
        if (dist(cat.x, cat.y, m.x, m.y) < 7.5 * TILE) {
          cat.lastKnown = { x: m.x, y: m.y };
          if (cat.state === "PATROL") {
            cat.state = "SUSPICIOUS"; cat.alert = Math.max(cat.alert, 0.45);
            cat.investigateTimer = 2.6; cat.pathTimer = 0;
            spawnPopup(cat.x, cat.y - 28, "?", "#d97706", 18, 0.9);
          }
        }
      }
    } else {
      Sound.caught();
      spawnPopup(m.x, m.y - 22, titleText, titleColor, wasDecoy ? 12.2 : 14, 1.15);
      spawnPopup(m.x, m.y - 44, lessonMsg, "#165570", 12.5, 1.65, -24);
      spawnParticles(m.x, m.y, 14, "#f5ead6", 110, 0.55, 4.5);
    }
    syncHud();
  }

  function updateAutoPlayDirector(dt) {
    autoPlayThinkTimer -= dt;
    if (autoPlayThinkTimer > 0) return;
    autoPlayThinkTimer = 1.45;

    // 1. Ensure squad exists
    if (mice.length === 0) {
      const safe = pickRespawnNest();
      for (let i = 0; i < DEFAULT_MICE; i++) {
        const m = createMouse(safe.x + (Math.random() - 0.5) * 14, safe.y + (Math.random() - 0.5) * 14, true);
        m.stateTimer = 0.12 + i * 0.12;
        mice.push(m);
      }
      spawnPopup(safe.x + 12, safe.y - 26, "Máy thả 5 chuột!", "#1a7a56", 12.5, 1.0);
      syncHud();
      return;
    }

    // 2. Rescue threatened cheese carrier (or fleeing mouse) by creating a nearby hiding nest!
    if (nests.length < MAX_NESTS && aiNestsPlacedThisRound < 2) {
      const victim =
        mice.find((m) => m.carrying && (m.state === "FLEE" || m.state === "HIDE_COVER") && minDistToCat(m.x, m.y) < 3.8 * TILE && nearestNestTo(m.x, m.y).dist > 5.5 * TILE) ||
        mice.find((m) => m.state === "FLEE" && minDistToCat(m.x, m.y) < 3.6 * TILE && nearestNestTo(m.x, m.y).dist > 6.2 * TILE);
      if (victim) {
        const vg = worldToGrid(victim.x, victim.y);
        const candidates = [
          [0, 0], [1, 0], [-1, 0], [0, 1], [0, -1],
          [1, 1], [-1, 1], [1, -1], [-1, -1],
          [2, 0], [-2, 0], [0, 2], [0, -2],
        ];
        for (const [dx, dy] of candidates) {
          const nx = vg.gx + dx, ny = vg.gy + dy;
          if (!canPlaceToolAt("nest", nx, ny)) continue;
          const nc = cellCenter(nx, ny);
          if (cats.some((c) => dist(c.x, c.y, nc.x, nc.y) < 1.6 * TILE)) continue;
          nests.push(createNest(nx, ny, false));
          aiNestsPlacedThisRound++;
          spawnParticles(nc.x, nc.y, 12, "#259a6c", 70, 0.45, 3.5);
          spawnPopup(nc.x, nc.y - 26, "Máy đặt ổ núp cứu chuột!", "#1a7a56", 12, 1.15);
          Sound.placeNest();
          markWorldChanged();
          syncHud();
          return;
        }
      }
    }

    // 3. Send a spare reinforcement mouse if carriers took heavy losses
    if (stats.carrierCaught >= 2 && mice.length < 7 && cheeses.length > 0) {
      const safe = pickRespawnNest();
      const backup = createMouse(safe.x, safe.y, true);
      backup.stateTimer = 0.2;
      mice.push(backup);
      spawnPopup(safe.x + 12, safe.y - 26, `Máy tiếp viện: ${backup.role.label}!`, "#1a7a56", 12, 1.0);
      Sound.placeMouse();
      syncHud();
    }
  }

  function setAutoPlay(val) {
    autoPlay = !!val;
    btnAutoPlay.classList.toggle("active", autoPlay);
    btnAutoPlay.setAttribute("aria-pressed", String(autoPlay));
    autoPlayLabel.textContent = autoPlay ? "Máy đang chơi" : "Máy chơi";
    autoPlayThinkTimer = 0.4;
    if (autoPlay) {
      if (roundFinished) {
        autoAdvanceTimer = 0;
        const keepMem = optKeepMemoryOnLevel.checked;
        roundNumber++;
        if (presetIndex === PRESETS.length - 1) extraCatsBonus = Math.min(MAX_CATS, extraCatsBonus + 1);
        loadPreset(presetIndex + 1, !keepMem, false);
      } else if (paused) {
        setPaused(false);
      }
      if (mice.length === 0) updateAutoPlayDirector(2.0);
      spawnPopup(WORLD_W * 0.5, TILE * 2.1, "Chế độ máy tính tự chơi: BẬT", "#1a7a56", 14, 1.1);
    } else {
      autoAdvanceTimer = 0;
      spawnPopup(WORLD_W * 0.5, TILE * 2.1, "Chế độ máy tính tự chơi: TẮT", "#6b4f3a", 13, 0.9);
    }
    markWorldChanged();
    syncHud();
  }

  function toggleAutoPlay() {
    setAutoPlay(!autoPlay);
  }

  function finishRoundVictory() {
    roundFinished = true;
    autoAdvanceTimer = autoPlay ? 3.0 : 0;
    setPaused(true);
    Sound.victory();

    // Confetti burst near nest!
    const confettiColors = ["#f9c938", "#e58326", "#2b9c64", "#2e7eb8", "#fff5db"];
    for (let i = 0; i < 4; i++) {
      spawnParticles(NEST_POS.x + 28, NEST_POS.y, 12, confettiColors[i % confettiColors.length], 160, 1.2, 4.5, 90);
    }

    const p = PRESETS[presetIndex];
    const skills = getMemorySkills();
    const cSkills = getCatSkills();
    const mouseDelta = skills.total - roundStartMouseLessons;
    const catDelta = cSkills.total - roundStartCatLessons;

    // Star rating strictly evaluates cheese-carrying mice (decoy sacrifices never penalize stars!)
    let stars = 1;
    if (stats.carrierCaught === 0 && roundTime <= p.parTime) stars = 3;
    else if (stats.carrierCaught <= 1) stars = 2;

    const { isNew, best } = saveLevelRecord(p.level, roundTime, stars);

    summaryStarsEl.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    summarySubtitleEl.textContent = `Vòng ${roundNumber} · Lv.${p.level} · ${p.fullName} (${cats.length} mèo)`;
    summaryTimeEl.textContent = formatTime(roundTime);
    summaryBestEl.textContent = isNew
      ? `🏆 Kỷ lục mới cho Lv.${p.level}!`
      : `Kỷ lục tốt nhất: ${formatTime(best)}`;
    const nextIdx = (presetIndex + 1) % PRESETS.length;
    const nextLevel = PRESETS[nextIdx];
    const nextExtra = presetIndex === PRESETS.length - 1 ? Math.min(MAX_CATS, extraCatsBonus + 1) : extraCatsBonus;
    const nextCatCount = Math.min(MAX_CATS, nextLevel.cats.length + nextExtra);
    const keepCatCount = Math.min(MAX_CATS, cats.length + 1);
    btnReplayKeep.textContent = cats.length < MAX_CATS
      ? `Chơi lại Lv.${p.level} (+1 mèo → ${keepCatCount}/${MAX_CATS})`
      : `Chơi lại Lv.${p.level} (giữ 7/7 mèo & bài học)`;
    btnNextPreset.textContent = p.level < PRESETS.length
      ? `Lên Lv.${nextLevel.level} · ${nextLevel.name} (${nextCatCount}/${MAX_CATS} mèo)`
      : `Lặp lại Lv.1 (giữ bài học)`;
    sumDeliveredEl.textContent = stats.delivered;
    sumCaughtEl.textContent = `${stats.carrierCaught} (${stats.decoySacrifices} mồi hy sinh)`;
    sumLessonsEl.textContent = `${skills.total}${mouseDelta > 0 ? ` (+${mouseDelta})` : ""}`;
    sumCatLessonsEl.textContent = `${cSkills.total}${catDelta > 0 ? ` (+${catDelta})` : ""}`;
    sumSquadNoteEl.textContent = `${nests.length} ổ chuột · ${mice.length} chuột · ${cats.length} mèo · Tổng bị bắt: ${stats.caught}`;

    roleSumListEl.innerHTML = "";
    for (const r of MOUSE_ROLES) {
      const cnt = roleDelivered[r.id] || 0;
      if (cnt === 0 && !mice.some((m) => m.role.id === r.id)) continue;
      const chip = document.createElement("span");
      chip.className = "role-chip";
      chip.style.background = r.color;
      chip.textContent = `${r.label}: ${cnt}`;
      roleSumListEl.appendChild(chip);
    }

    summaryBackdrop.classList.remove("hidden");
    syncHud();
    updateStatusUI();
  }

  function getNestHolePos(nest) {
    return nest.isMain ? { x: TILE - 3, y: nest.y } : { x: nest.x, y: nest.y };
  }

  function deliverCheeseAtNest(m, nest) {
    const stolenPos = m.stolenFrom;
    m.stolenFrom = null;
    m.carrying = false;
    stats.delivered++;
    stats.nestPile = Math.min(9, stats.nestPile + 1);
    nest.pile = Math.min(8, (nest.pile || 0) + 1);
    roleDelivered[m.role.id] = (roleDelivered[m.role.id] || 0) + 1;
    awardRoleXP(m.role.id, 1);
    Sound.deliver();
    spawnParticles(nest.x + 6, nest.y, 16, "#ffd147", 95, 0.65, 3.6);
    spawnPopup(nest.x + 6, nest.y - 26, "+1 Phô mai!", "#2c7a4b", 16, 1.15);
    if (cats.length > 0 && stolenPos) {
      let nearestCat = cats[0], bestD = Infinity;
      for (const c of cats) { const d = dist(c.x, c.y, stolenPos.x, stolenPos.y); if (d < bestD) { bestD = d; nearestCat = c; } }
      recordCatLesson("stolen", stolenPos.x, stolenPos.y, nearestCat);
    }
    syncHud();
    if (!options.autoCheese && !roundFinished && roundHadCheese && cheeses.length === 0 && !mice.some((o) => o.carrying)) {
      finishRoundVictory();
    }
  }

  function tuckMouseIntoNest(m, nest, asHide = true) {
    const hole = getNestHolePos(nest);
    m.x = hole.x;
    m.y = hole.y;
    m.vx = 0;
    m.vy = 0;
    m.path = [];
    m.targetNestId = nest.id;
    m.state = asHide ? "HIDE_IN_NEST" : "IDLE_NEST";
    m.stateTimer = asHide ? 0.7 : 0.45;
    for (let i = 0; i < m.tail.length; i++) {
      m.tail[i].x = hole.x;
      m.tail[i].y = hole.y;
    }
    if (m.carrying) {
      deliverCheeseAtNest(m, nest);
    } else if (asHide) {
      Sound.hideInNest();
      spawnPopup(nest.x + 6, nest.y - 24, "Núp trong ổ!", "#2b8f64", 11.2, 0.8);
    }
  }

  function isCatBlockingNest(nest = nests[0]) {
    if (!nest) return false;
    return cats.some((cat) =>
      dist(cat.x, cat.y, nest.x, nest.y) < 2.1 * TILE &&
      pointInCatVision(cat, nest.x + (nest.isMain ? TILE * 0.4 : 0), nest.y)
    );
  }

  function isAnyNearCatFacingMouse(m, maxDist = 4.0 * TILE) {
    for (const cat of cats) {
      const dx = m.x - cat.x, dy = m.y - cat.y;
      const d = Math.hypot(dx, dy);
      if (d > maxDist || d < 1) continue;
      // dot < -0.15 means cat has turned its back toward the mouse
      const dot = (Math.cos(cat.angle) * dx + Math.sin(cat.angle) * dy) / d;
      if (dot > -0.15) return true;
    }
    return false;
  }

  function evaluateCatDecoyResist(cat, decoyMouse, cSkills) {
    // 1. Strongly ignore decoy if actively chasing or seeing a cheese-carrying mouse nearby
    const carrierThreat = mice.some((o) =>
      o !== decoyMouse &&
      o.carrying &&
      o.state !== "CAUGHT" &&
      o.state !== "TRAPPED" &&
      (dist(cat.x, cat.y, o.x, o.y) < 5.5 * TILE || (cat.state === "CHASE" && cat.targetMouseId === o.id))
    );
    if (carrierThreat) return { resist: true, reason: "Đuổi chuột cầm đồ!" };

    // 2. Recently fell for a decoy -> strongly resist consecutive tricks
    const cd = 12 + cSkills.counter * 8;
    if (simTime - (cat.lastDecoyTime ?? -999) < cd) {
      return { resist: true, reason: "Vừa bị dụ rồi!" };
    }

    // 3. Few cheeses left & experienced cat -> refuse to abandon remaining cheeses
    if (cheeses.length > 0 && cheeses.length <= 2 && catMemory.decoyLessons >= 1 && cSkills.counter >= 0.35) {
      const nearCh = cheeses.some((ch) => dist(cat.x, cat.y, ch.x, ch.y) < 5.2 * TILE);
      if (nearCh) return { resist: true, reason: "Không bỏ phô mai!" };
    }

    // 4. Bait is much farther from cheese than the cat & cat has learned decoy patterns
    if (cheeses.length > 0 && cSkills.counter >= 0.45) {
      let minCatCh = Infinity, minDecoyCh = Infinity;
      for (const ch of cheeses) {
        minCatCh = Math.min(minCatCh, dist(cat.x, cat.y, ch.x, ch.y));
        minDecoyCh = Math.min(minDecoyCh, dist(decoyMouse.x, decoyMouse.y, ch.x, ch.y));
      }
      if (minDecoyCh > minCatCh + 2.5 * TILE) {
        return { resist: true, reason: "Bắt bài hướng dụ!" };
      }
    }

    return { resist: false, reason: "" };
  }

  function assignPackInterceptor(chaserCat, targetMouse) {
    if (!targetMouse || cats.length < 2) return;
    if (getNestContaining(targetMouse.x, targetMouse.y, TILE * 1.1)) return;
    const goalNest = nearestNestTo(targetMouse.x, targetMouse.y).nest;
    if (!goalNest) return;

    // Pick intercept point BETWEEN mouse and its escape nest, staying strictly >= 2.6 tiles outside nest!
    const dx = targetMouse.x - goalNest.x, dy = targetMouse.y - goalNest.y;
    const dMouseNest = Math.hypot(dx, dy);
    if (dMouseNest < 2.2 * TILE) return;
    const ux = dx / dMouseNest, uy = dy / dMouseNest;
    const offset = Math.max(2.65 * TILE, Math.min(dMouseNest * 0.52, dMouseNest - 1.2 * TILE));
    const rawX = goalNest.x + ux * offset;
    const rawY = goalNest.y + uy * offset;
    const ig = nearestWalkableNonNestTile(worldToGrid(rawX, rawY).gx, worldToGrid(rawX, rawY).gy);
    if (minDistToNest((ig.gx + 0.5) * TILE, (ig.gy + 0.5) * TILE) < 2.5 * TILE) return;

    let bestMate = null, bestD = 12 * TILE;
    for (const o of cats) {
      if (o === chaserCat || o.state !== "PATROL" || o.avoidNestTimer > 0) continue;
      const d = dist(o.x, o.y, (ig.gx + 0.5) * TILE, (ig.gy + 0.5) * TILE);
      if (d < bestD) { bestD = d; bestMate = o; }
    }
    if (!bestMate) return;
    bestMate.interceptTarget = { gx: ig.gx, gy: ig.gy, x: (ig.gx + 0.5) * TILE, y: (ig.gy + 0.5) * TILE };
    bestMate.interceptTimer = 2.6;
    bestMate.pauseTimer = 0;
    bestMate.pathTimer = 0;
    const bg = nearestWalkableNonNestTile(worldToGrid(bestMate.x, bestMate.y).gx, worldToGrid(bestMate.x, bestMate.y).gy);
    bestMate.path = findPath(bg.gx, bg.gy, ig.gx, ig.gy, { forbidNest: true }) || [];
    Sound.intercept();
  }

  function updateMouse(m, dt) {
    const skills = getMemorySkills();
    m.popScale += (1 - m.popScale) * Math.min(1, dt * 10);
    if (m.invulnTimer > 0) m.invulnTimer = Math.max(0, m.invulnTimer - dt);
    if (m.decoyCooldown > 0) m.decoyCooldown = Math.max(0, m.decoyCooldown - dt);
    if (m.wasDecoyTimer > 0) m.wasDecoyTimer = Math.max(0, m.wasDecoyTimer - dt);

    if (m.state === "CAUGHT" || m.state === "TRAPPED") {
      m.stateTimer -= dt;
      if (m.stateTimer <= 0) respawnMouse(m);
      return;
    }

    const inNestObj = getNestContaining(m.x, m.y, TILE * 0.85);
    const inNest = !!inNestObj;
    updateMouseTrapAwareness(m);

    if (m.invulnTimer <= 0 && !inNest) {
      for (const tr of traps) {
        if (!tr.armed) continue;
        if (dist(m.x, m.y, tr.x, tr.y) < 0.4 * TILE) {
          tr.armed = false; tr.snapAnim = 1.0;
          m.x = tr.x; m.y = tr.y;
          triggerMouseCaught(m, "trap", tr);
          return;
        }
      }
    }

    const mastery = getRoleMastery(m.role.id);
    if (m.state === "FLEE") m.stamina = Math.max(0, m.stamina - dt * Math.max(0.12, 0.24 - skills.stealth * 0.1));
    else m.stamina = Math.min(1, m.stamina + dt * (skills.staminaRegen + mastery.regenBonus));

    const spotted = isMouseSpottedByAnyCat(m);
    const inCone = isMouseInAnyCone(m);
    const nearestCatD = minDistToCat(m.x, m.y);

    if (spotted && !inNest) {
      if (m.state !== "FLEE") { m.state = "FLEE"; m.replanTimer = 0; }
    } else if (m.state === "HIDE_IN_NEST") {
      // Stay physically tucked RIGHT INSIDE the dark burrow hole until safe!
      const nestRef = nests.find((n) => n.id === m.targetNestId) || inNestObj;
      if (nestRef) {
        const hole = getNestHolePos(nestRef);
        m.x = hole.x; m.y = hole.y; m.vx = 0; m.vy = 0;
        for (let i = 0; i < m.tail.length; i++) { m.tail[i].x = hole.x; m.tail[i].y = hole.y; }
      }
      m.stateTimer -= dt;
      m.angle = 0;
      const nestStillWatched = nestRef ? isCatBlockingNest(nestRef) : false;
      const catClose = nestRef ? minDistToCat(nestRef.x, nestRef.y) < 2.9 * TILE : nearestCatD < 2.9 * TILE;
      if (!nestRef || (!catClose && !nestStillWatched && m.stateTimer <= 0)) {
        if (nestRef) { m.x = nestRef.x; m.y = nestRef.y; Sound.popOutNest(); }
        m.targetNestId = null;
        if (cheeses.length > 0) {
          m.state = "SEEK_CHEESE";
          if (cheeses.length < mice.length && countUnclaimedCheesesFor(m) === 0) tryStartDecoy(m, true);
        } else if (mice.some((o) => o !== m && o.carrying) && cats.length > 0) {
          if (!tryStartDecoy(m, true)) m.state = "IDLE_NEST";
        } else {
          m.state = "IDLE_NEST";
        }
        m.replanTimer = 0;
      }
      return;
    } else if (m.state === "DECOY") {
      m.wasDecoyTimer = 3.2;
      m.decoyTimer -= dt;
      const decoyCat = m.decoySpot ? cats.find((c) => c.id === m.decoySpot.catId) : null;
      const reached = m.decoySpot && (dist(m.x, m.y, m.decoySpot.x, m.decoySpot.y) < 30 || (decoyCat && dist(m.x, m.y, decoyCat.x, decoyCat.y) < 3.4 * TILE && hasLineOfSight(m.x, m.y, decoyCat.x, decoyCat.y)));
      if (reached) {
        Sound.decoy();
        spawnRing(m.x, m.y, m.role.color, 96, 0.72);
        const call = m.role.id === "scout" ? "Chít! Qua đây!" : "Dụ mèo nè!";
        spawnPopup(m.x, m.y - 24, call, m.role.color, 12.2, 0.95);
        if (decoyCat && decoyCat.state !== "CHASE") {
          const cSkills = getCatSkills();
          const check = evaluateCatDecoyResist(decoyCat, m, cSkills);
          if (check.resist) {
            Sound.catCounter();
            spawnPopup(decoyCat.x, decoyCat.y - 30, check.reason || "Bắt bài! Không mắc lừa!", "#7c241d", 11.8, 1.15);
            recordCatLesson("decoy", m.x, m.y, null);
          } else {
            decoyCat.lastKnown = { x: m.x, y: m.y };
            decoyCat.lastKnownDir = Math.hypot(m.vx, m.vy) > 12 ? { x: m.vx / Math.hypot(m.vx, m.vy), y: m.vy / Math.hypot(m.vx, m.vy) } : null;
            decoyCat.sweepAdvanceDone = false;
            decoyCat.sweepTarget = null;
            decoyCat.state = "SUSPICIOUS";
            decoyCat.fellForDecoy = true;
            decoyCat.lastDecoyTime = simTime;
            catMemory.lastDecoyTime = simTime;
            decoyCat.alert = Math.max(decoyCat.alert, 0.56);
            decoyCat.investigateTimer = 2.9;
            decoyCat.pathTimer = 0;
            awardRoleXP(m.role.id, 0.5);
            spawnPopup(decoyCat.x, decoyCat.y - 30, "?", "#d97706", 18, 0.85);
          }
        }
        m.state = "HIDE_COVER";
        m.decoySpot = null;
        m.replanTimer = 0;
      } else if (m.decoyTimer <= 0) {
        m.state = cheeses.length > 0 ? "SEEK_CHEESE" : "HIDE_COVER";
        m.decoySpot = null;
        m.replanTimer = 0;
      }
    } else if (m.state === "FLEE") {
      if (inNestObj) {
        // Dive all the way INSIDE the burrow hole and stay tucked until the cat leaves!
        tuckMouseIntoNest(m, inNestObj, true);
        return;
      }
      if (!spotted && !inCone && nearestCatD > 3.2 * TILE) {
        m.state = m.carrying ? "RETURN_HOME" : cheeses.length > 0 ? "SEEK_CHEESE" : "IDLE_NEST";
        m.replanTimer = 0;
      }
    } else if (m.state === "IDLE_NEST") {
      m.stateTimer -= dt;
      m.angle = Math.sin(simTime * 2.4 + m.id) * 0.45;
      if (m.stateTimer <= 0) {
        const anyCarryingNow = mice.some((o) => o !== m && o.carrying);
        const curNestBlocked = inNestObj ? isCatBlockingNest(inNestObj) : false;
        const catCampingClose = nearestCatD < 2.2 * TILE && cats.some((c) => dist(c.x, c.y, m.x, m.y) < 2.2 * TILE && hasLineOfSight(c.x, c.y, m.x, m.y));
        if (cheeses.length > 0 && !curNestBlocked && !catCampingClose) {
          if (cheeses.length < mice.length && countUnclaimedCheesesFor(m) === 0 && tryStartDecoy(m, true)) {
            m.replanTimer = 0;
          } else {
            m.state = "SEEK_CHEESE";
            m.replanTimer = 0;
          }
        } else if (anyCarryingNow && cats.length > 0 && !curNestBlocked && !catCampingClose) {
          if (!tryStartDecoy(m, true)) m.stateTimer = 0.35;
        } else if (inNestObj && (curNestBlocked || catCampingClose)) {
          tuckMouseIntoNest(m, inNestObj, true);
          return;
        } else {
          m.stateTimer = 0.35;
        }
      }
      return;
    } else if (m.carrying) {
      const closeNest = nearestNestTo(m.x, m.y);
      const nestHideTrigger = closeNest.dist <= 2.6 * TILE && nearestCatD < 2.7 * TILE && !isCatBlockingNest(closeNest.nest);
      if ((nestHideTrigger || inCone || nearestCatD < 1.85 * TILE) && !inNest) {
        if (m.state !== "HIDE_COVER") { m.state = "HIDE_COVER"; m.replanTimer = 0; }
      } else if (m.state === "HIDE_COVER") {
        if (inNestObj) {
          tuckMouseIntoNest(m, inNestObj, true);
          return;
        }
        m.coverWaitTimer = (m.coverWaitTimer || 0) + dt;
        const catFacing = isAnyNearCatFacingMouse(m, 4.0 * TILE);
        const canSlipOut = !m.targetNestId && !inCone && nearestCatD > 2.2 * TILE && (!catFacing || m.coverWaitTimer >= 2.2);
        if (canSlipOut) { m.coverWaitTimer = 0; m.state = "RETURN_HOME"; m.replanTimer = 0; }
      } else {
        m.coverWaitTimer = 0;
        m.state = "RETURN_HOME";
      }
    } else {
      const closeNest = nearestNestTo(m.x, m.y);
      const nearSafeNest = closeNest.dist <= 2.6 * TILE && !isCatBlockingNest(closeNest.nest);
      const shouldHideNearNest = nearSafeNest && nearestCatD < 2.7 * TILE && !inNest;
      const shouldHideNormal = (inCone || nearestCatD < 1.85 * TILE) && !inNest && m.role.id !== "sprinter";
      if (shouldHideNearNest || shouldHideNormal) {
        if (m.state !== "HIDE_COVER") {
          m.state = "HIDE_COVER";
          m.replanTimer = 0;
          if (shouldHideNearNest) {
            spawnPopup(m.x, m.y - 20, "Núp tổ gần!", "#2b8f64", 10.8, 0.75);
          }
        }
      } else if (m.state === "HIDE_COVER") {
        if (inNestObj) {
          tuckMouseIntoNest(m, inNestObj, true);
          return;
        }
        m.coverWaitTimer = (m.coverWaitTimer || 0) + dt;
        const catFacing = isAnyNearCatFacingMouse(m, 4.0 * TILE);
        const canSlipOut = !m.targetNestId && !inCone && nearestCatD > 2.15 * TILE && (!catFacing || m.coverWaitTimer >= 2.2);
        if (canSlipOut) {
          m.coverWaitTimer = 0;
          if (cheeses.length > 0) {
            m.state = "SEEK_CHEESE";
            if (cheeses.length < mice.length && countUnclaimedCheesesFor(m) === 0) tryStartDecoy(m, true);
          } else if (mice.some((o) => o !== m && o.carrying) && cats.length > 0) {
            if (!tryStartDecoy(m, true)) m.state = "IDLE_NEST";
          } else {
            m.state = "IDLE_NEST";
          }
          m.replanTimer = 0;
        }
      } else if (cheeses.length > 0) {
        m.state = "SEEK_CHEESE";
        const shortage = cheeses.length < mice.length && countUnclaimedCheesesFor(m) === 0 && m.targetCheeseId === null;
        if (shortage) tryStartDecoy(m, true);
        else tryStartDecoy(m, false);
      } else if (mice.some((o) => o !== m && o.carrying) && cats.length > 0) {
        if (!tryStartDecoy(m, true)) m.state = "HIDE_COVER";
      } else if (!inNest) {
        m.state = "RETURN_HOME";
      } else {
        m.state = "IDLE_NEST";
        m.stateTimer = 0.5;
      }
    }

    m.replanTimer -= dt;
    if (m.replanTimer <= 0) {
      replanMousePath(m);
      m.replanTimer = m.state === "FLEE" || m.state === "DECOY" ? 0.16 : 0.32;
    }

    m.sneaking = m.state !== "FLEE" && m.state !== "DECOY" && (inCone || nearestCatD < skills.stealthRange) && !inNest;

    let moveSpeed = 108;
    if (m.state === "FLEE") moveSpeed = 114 + skills.fleeBoost + 28 * m.stamina;
    else if (m.state === "DECOY") moveSpeed = 128;
    else if (m.sneaking) moveSpeed = (m.carrying ? 68 : 74) + skills.stealth * 10;
    else if (m.carrying) moveSpeed = 96 + skills.stealth * 10;
    else moveSpeed = 108 + skills.stealth * 8;
    moveSpeed *= m.role.speedMult * (1 + mastery.speedBonus);

    let targetX = m.x, targetY = m.y, moving = false;
    if (m.path && m.path.length > 0) {
      while (m.path.length > 0 && dist(m.x, m.y, m.path[0].x, m.path[0].y) < 16) m.path.shift();
      if (m.path.length > 0) {
        let wp = m.path[0];
        if (m.path.length > 1) {
          const wp2 = m.path[1];
          const midCheck = hasLineOfSight(m.x, m.y, wp2.x, wp2.y);
          const { gx, gy } = worldToGrid(wp.x, wp.y);
          const nearTrap = traps.some((t) => t.armed && dist(t.x, t.y, wp.x, wp.y) < TILE * 1.25);
          if (midCheck && !nearTrap && dist(m.x, m.y, wp2.x, wp2.y) < TILE * 1.65 && !isWall(gx, gy)) wp = wp2;
        }
        targetX = wp.x; targetY = wp.y; moving = true;
      }
    }

    if (moving) {
      const ang = Math.atan2(targetY - m.y, targetX - m.x);
      m.angle = lerpAngle(m.angle, ang, dt * (m.state === "FLEE" ? 16 : 11));
      let vx = Math.cos(ang) * moveSpeed, vy = Math.sin(ang) * moveSpeed;

      // Don't push teammates back OUT of a nest doorway they're diving into!
      const divingIntoNest = m.targetNestId !== null && (m.state === "HIDE_COVER" || m.state === "FLEE" || m.state === "RETURN_HOME") && nearestNestTo(m.x, m.y).dist < 1.85 * TILE;
      if (!divingIntoNest) {
        for (const other of mice) {
          if (other === m || other.state === "IDLE_NEST" || other.state === "HIDE_IN_NEST") continue;
          const dx = m.x - other.x, dy = m.y - other.y, d = Math.hypot(dx, dy);
          if (d > 0.1 && d < MOUSE_RADIUS * 2.7) {
            const push = ((MOUSE_RADIUS * 2.7 - d) / (MOUSE_RADIUS * 2.7)) * 70;
            vx += (dx / d) * push; vy += (dy / d) * push;
          }
        }
      }

      m.vx = vx; m.vy = vy;
      m.x += vx * dt; m.y += vy * dt;
      resolveWallCollision(m, MOUSE_RADIUS);

      m.walkPhase += dt * (moveSpeed * 0.14);
      m.pawTimer -= dt;
      if (m.pawTimer <= 0) { spawnPawprint(m.x, m.y, m.angle, false); m.pawTimer = m.state === "FLEE" ? 0.14 : 0.26; }
      if (m.state === "FLEE" || m.state === "DECOY") {
        m.dustTimer -= dt;
        if (m.dustTimer <= 0) {
          spawnParticles(m.x - Math.cos(m.angle) * 10, m.y - Math.sin(m.angle) * 10, 1, "rgba(235, 218, 190, 0.85)", 28, 0.35, 3.5);
          m.dustTimer = 0.09;
        }
      }

      m.stuckTimer += dt;
      if (m.stuckTimer > 0.75) {
        if (dist(m.x, m.y, m.lastCheckX, m.lastCheckY) < 4) {
          m.replanTimer = 0;
          const g = worldToGrid(m.x, m.y), cc = cellCenter(g.gx, g.gy);
          m.x += (cc.x - m.x) * 0.35; m.y += (cc.y - m.y) * 0.35;
        }
        m.lastCheckX = m.x; m.lastCheckY = m.y; m.stuckTimer = 0;
      }
    } else {
      if (m.state === "HIDE_COVER" || m.state === "FLEE") {
        const destNest = m.targetNestId ? nests.find((n) => n.id === m.targetNestId) : null;
        if (destNest && dist(m.x, m.y, destNest.x, destNest.y) < 1.05 * TILE) {
          tuckMouseIntoNest(m, destNest, true);
          return;
        }
      }
      m.vx = 0; m.vy = 0;
      if (m.state === "HIDE_COVER" || m.state === "SEEK_CHEESE") m.angle += Math.sin(simTime * 3.1 + m.id) * dt * 0.9;
    }

    m.tail[0].x = m.x - Math.cos(m.angle) * 11;
    m.tail[0].y = m.y - Math.sin(m.angle) * 11;
    const segLen = 4.6;
    for (let i = 1; i < m.tail.length; i++) {
      const prev = m.tail[i - 1], cur = m.tail[i];
      const dx = cur.x - prev.x, dy = cur.y - prev.y, d = Math.hypot(dx, dy) || 1;
      const wag = Math.sin(simTime * (m.state === "FLEE" ? 18 : 8) - i * 0.9 + m.id) * (moving ? 0.55 : 0.25);
      const baseAng = Math.atan2(dy, dx) + wag * 0.08;
      cur.x = prev.x + Math.cos(baseAng) * segLen; cur.y = prev.y + Math.sin(baseAng) * segLen;
      if (d > segLen * 2.2) { cur.x = prev.x + (dx / d) * segLen; cur.y = prev.y + (dy / d) * segLen; }
    }

    if (!m.carrying) {
      for (let i = 0; i < cheeses.length; i++) {
        const ch = cheeses[i];
        if (dist(m.x, m.y, ch.x, ch.y) < 0.58 * TILE) {
          cheeses.splice(i, 1);
          m.carrying = true; m.targetCheeseId = null;
          m.stolenFrom = { x: ch.x, y: ch.y };
          m.state = "RETURN_HOME"; m.replanTimer = 0;
          Sound.pickup();
          spawnParticles(ch.x, ch.y, 10, "#f9c938", 85, 0.45, 3.2);
          spawnPopup(ch.x, ch.y - 18, "Lấy được rồi!", "#9b6200", 13, 0.85);
          // Immediately free teammates to re-evaluate remaining cheeses!
          for (const mate of mice) if (mate !== m && mate.targetCheeseId === ch.id) { mate.targetCheeseId = null; mate.replanTimer = 0; }
          syncHud();
          break;
        }
      }
    }

    const deliveryNest = m.carrying ? getNestContaining(m.x, m.y, 0.62 * TILE) : null;
    if (deliveryNest) {
      const stolenPos = m.stolenFrom;
      m.stolenFrom = null;
      m.carrying = false;
      m.targetNestId = null;
      stats.delivered++;
      stats.nestPile = Math.min(9, stats.nestPile + 1);
      deliveryNest.pile = Math.min(8, (deliveryNest.pile || 0) + 1);
      roleDelivered[m.role.id] = (roleDelivered[m.role.id] || 0) + 1;
      awardRoleXP(m.role.id, 1);
      m.state = "IDLE_NEST"; m.stateTimer = 0.5; m.path = [];
      Sound.deliver();
      spawnParticles(deliveryNest.x + 6, deliveryNest.y, 16, "#ffd147", 95, 0.65, 3.6);
      spawnPopup(deliveryNest.x + 6, deliveryNest.y - 26, "+1 Phô mai!", "#2c7a4b", 16, 1.15);

      // Cats learn from stolen cheese and remember the exact robbed spot!
      if (cats.length > 0 && stolenPos) {
        let nearestCat = cats[0], bestD = Infinity;
        for (const c of cats) { const d = dist(c.x, c.y, stolenPos.x, stolenPos.y); if (d < bestD) { bestD = d; nearestCat = c; } }
        recordCatLesson("stolen", stolenPos.x, stolenPos.y, nearestCat);
      }
      syncHud();

      // STOP GAME & SHOW SUMMARY WHEN ALL CHEESE IS DELIVERED!
      if (!options.autoCheese && !roundFinished && roundHadCheese && cheeses.length === 0 && !mice.some((o) => o.carrying)) {
        finishRoundVictory();
      }
    }
  }

  // =========================================================================
  // CAT AI
  // =========================================================================
  function minDistToNest(x, y) {
    let best = Infinity;
    for (const n of nests) {
      const d = dist(x, y, n.x, n.y);
      if (d < best) best = d;
    }
    return best;
  }

  function pickCatWaypoint(cat) {
    const cg = worldToGrid(cat.x, cat.y);
    const reachable = getReachableCells(cg.gx, cg.gy, true);
    if (reachable.length === 0) return null;

    const minNestPx = (cat.avoidNestTimer > 0 ? 7.5 : 4.2) * TILE;
    const awayFromNests = reachable.filter((c) => minDistToNest((c.gx + 0.5) * TILE, (c.gy + 0.5) * TILE) >= minNestPx);
    const pool = awayFromNests.length > 0 ? awayFromNests : reachable;

    // Avoid picking overlapping patrol zones with sibling cats!
    const siblingWps = cats.filter((o) => o !== cat && o.waypoint).map((o) => o.waypoint);
    const spreadPool = pool.filter((c) => !siblingWps.some((sw) => Math.hypot(sw.gx - c.gx, sw.gy - c.gy) < 4.5));
    const zonePool = spreadPool.length >= 4 ? spreadPool : pool;

    const minSelfPx = (cat.avoidNestTimer > 0 ? 5.6 : 4.0) * TILE;
    let candidates = zonePool.filter((c) => dist(cat.x, cat.y, (c.gx + 0.5) * TILE, (c.gy + 0.5) * TILE) >= minSelfPx);
    if (candidates.length === 0) candidates = zonePool;

    // 1. Prioritize patrolling around remaining cheeses (tighter focus when <= 2 cheeses left, never camping nests!)
    const roll = Math.random();
    const cheeseChance = cheeses.length > 0 ? (cheeses.length <= 2 ? 0.78 : 0.55) : 0;
    if (cheeses.length > 0 && roll < cheeseChance) {
      const validCheeses = cheeses.filter((ch) => minDistToNest(ch.x, ch.y) >= 3.2 * TILE);
      const chList = validCheeses.length > 0 ? validCheeses : cheeses;
      // Prefer cheeses not already guarded by another cat's waypoint
      const freeCheeses = chList.filter((ch) => !siblingWps.some((sw) => Math.hypot(sw.gx - ch.gx, sw.gy - ch.gy) <= 3.8));
      const chPickPool = freeCheeses.length > 0 ? freeCheeses : chList;
      const ch = chPickPool[Math.floor(Math.random() * chPickPool.length)];
      const nearCheese = zonePool.filter((c) => {
        const dCh = Math.hypot(c.gx - ch.gx, c.gy - ch.gy);
        return dCh >= 1.2 && dCh <= 3.8;
      });
      if (nearCheese.length > 0) return nearCheese[Math.floor(Math.random() * nearCheese.length)];
    }

    // 2. Experienced cats also patrol memory hotspots (skip hotspots beside nests!)
    if (catMemory.hotspots.length > 0 && roll < cheeseChance + 0.30) {
      const validSpots = catMemory.hotspots.filter((h) => minDistToNest(h.x, h.y) >= 3.6 * TILE);
      if (validSpots.length > 0) {
        const hs = validSpots[Math.floor(Math.random() * validSpots.length)];
        const nearHot = zonePool.filter((c) => Math.hypot(c.gx - hs.gx, c.gy - hs.gy) <= 2.5);
        if (nearHot.length > 0) return nearHot[Math.floor(Math.random() * nearHot.length)];
      }
    }

    // 3. Fallback wide patrol across unassigned zone
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function sendCatPatrolAwayFromNest(cat, showPopup = false) {
    cat.state = "PATROL";
    cat.guardNestPos = null;
    cat.lastKnown = null;
    cat.lastKnownDir = null;
    cat.sweepTarget = null;
    cat.sweepAdvanceDone = false;
    cat.interceptTarget = null;
    cat.interceptTimer = 0;
    cat.targetMouseId = null;
    cat.alert = 0;
    cat.pauseTimer = 0;
    cat.avoidNestTimer = 7.0;
    cat.nestCampTimer = 0;
    cat.waypoint = pickCatWaypoint(cat);
    if (cat.waypoint) {
      const cg = nearestWalkableNonNestTile(worldToGrid(cat.x, cat.y).gx, worldToGrid(cat.x, cat.y).gy);
      cat.path = findPath(cg.gx, cg.gy, cat.waypoint.gx, cat.waypoint.gy, { forbidNest: true }) || [];
    } else {
      cat.path = [];
    }
    if (showPopup && catPopupCooldown <= 0) {
      Sound.catPatrolAway();
      spawnPopup(cat.x, cat.y - 30, "Đi chỗ khác tuần!", "#9a5a18", 11.5, 1.0, -24);
      catPopupCooldown = 1.6;
    }
  }

  function updateCat(cat, dt) {
    const cSkills = getCatSkills();
    cat.popScale += (1 - cat.popScale) * Math.min(1, dt * 10);
    cat.breathPhase += dt * 2.2;
    if (cat.avoidNestTimer > 0) cat.avoidNestTimer = Math.max(0, cat.avoidNestTimer - dt);
    if (cat.interceptTimer > 0) {
      cat.interceptTimer = Math.max(0, cat.interceptTimer - dt);
      if (cat.interceptTimer <= 0) cat.interceptTarget = null;
    }
    const prevX = cat.x, prevY = cat.y, prevAngle = cat.angle;

    let bestSeen = null, bestSeenDist = Infinity;
    let bestHeard = null, bestHeardDist = Infinity;

    for (const m of mice) {
      if (m.state === "CAUGHT" || m.state === "TRAPPED" || m.invulnTimer > 0) continue;
      // Full nest welcome mat (1.05 tiles) is safe sanctuary — cats cannot stare/lock mice on the doormat!
      if (getNestContaining(m.x, m.y, TILE * 1.05)) continue;
      // While leaving a nest (avoidNestTimer > 0), ignore mice lingering within 3.5 tiles of any nest!
      if (cat.avoidNestTimer > 0 && minDistToNest(m.x, m.y) < 3.5 * TILE) continue;
      const d = dist(cat.x, cat.y, m.x, m.y);
      if (pointInCatVision(cat, m.x, m.y) && d < bestSeenDist) { bestSeen = m; bestSeenDist = d; }
      const hearRadius = (m.state === "FLEE" || m.state === "DECOY" ? 2.4 * TILE : m.sneaking ? 0.85 * TILE : 1.35 * TILE) * m.role.hearMult * getRoleMastery(m.role.id).hearMult;
      if (d <= hearRadius && hasLineOfSight(cat.x, cat.y, m.x, m.y) && d < bestHeardDist) { bestHeard = m; bestHeardDist = d; }
    }

    // UNCONDITIONAL ANTI-CAMP: even if seeing/hearing a mouse near a nest, never stand outside waiting > 1.2s!
    const nearAnyNest = minDistToNest(cat.x, cat.y) < 3.4 * TILE;
    if (nearAnyNest) {
      cat.nestCampTimer = (cat.nestCampTimer || 0) + dt;
      if (cat.nestCampTimer >= 1.2 && cat.state !== "GUARD_NEST") {
        sendCatPatrolAwayFromNest(cat, true);
        bestSeen = null;
        bestHeard = null;
      }
    } else {
      cat.nestCampTimer = Math.max(0, (cat.nestCampTimer || 0) - dt * 0.7);
    }

    if (bestSeen) {
      const proximity = clamp(1.4 - bestSeenDist / cat.visionRange, 0.45, 1.5);
      const stealthFactor = bestSeen.sneaking ? 0.62 : bestSeen.state === "FLEE" ? 2.2 : 1.05;
      const oldState = cat.state;
      cat.alert = Math.min(1, cat.alert + dt * 2.15 * proximity * stealthFactor * (cat.alertMult || 1) * cSkills.alertBonusMult);
      cat.lastKnown = { x: bestSeen.x, y: bestSeen.y };
      const spd = Math.hypot(bestSeen.vx, bestSeen.vy);
      if (spd > 12) cat.lastKnownDir = { x: bestSeen.vx / spd, y: bestSeen.vy / spd };
      cat.sweepAdvanceDone = false;
      cat.sweepTarget = null;
      cat.interceptTarget = null;
      cat.interceptTimer = 0;
      cat.targetMouseId = bestSeen.id;
      cat.loseSightTimer = 1.65 + cSkills.loseSightBonusSec;
      cat.fellForDecoy = false;
      if (cat.alert >= 1 && cat.state !== "CHASE") {
        cat.state = "CHASE"; cat.pathTimer = 0; Sound.alert(); Sound.alarm();
        spawnPopup(cat.x, cat.y - 30, "!", "#c93f37", 20, 0.85);
        colonyMemory.lastAlarmPos = { x: cat.x, y: cat.y };
        colonyMemory.lastAlarmTimer = 1.8;
        for (const mate of mice) mate.replanTimer = 0;
        assignPackInterceptor(cat, bestSeen);
      } else if (cat.alert > 0.25 && cat.state === "PATROL") {
        cat.state = "SUSPICIOUS"; cat.pathTimer = 0; cat.investigateTimer = 2.6;
        if (oldState === "PATROL") spawnPopup(cat.x, cat.y - 30, "?", "#d97706", 18, 0.85);
      }
    } else if (bestHeard) {
      cat.lastKnown = { x: bestHeard.x, y: bestHeard.y };
      const spd = Math.hypot(bestHeard.vx, bestHeard.vy);
      if (spd > 12) cat.lastKnownDir = { x: bestHeard.vx / spd, y: bestHeard.vy / spd };
      cat.sweepAdvanceDone = false;
      cat.sweepTarget = null;
      cat.targetMouseId = bestHeard.id;
      cat.alert = Math.min(1, cat.alert + dt * (bestHeard.state === "FLEE" ? 2.2 : 1.1));
      if (cat.state === "PATROL") {
        cat.state = "SUSPICIOUS"; cat.investigateTimer = 2.4; cat.pathTimer = 0;
        spawnPopup(cat.x, cat.y - 30, "?", "#d97706", 18, 0.85);
      }
      if (cat.alert >= 0.85 && cat.state !== "CHASE") {
        cat.state = "CHASE"; cat.pathTimer = 0; Sound.alert(); Sound.alarm();
        spawnPopup(cat.x, cat.y - 30, "!", "#c93f37", 20, 0.85);
        colonyMemory.lastAlarmPos = { x: cat.x, y: cat.y };
        colonyMemory.lastAlarmTimer = 1.8;
        for (const mate of mice) mate.replanTimer = 0;
        assignPackInterceptor(cat, bestHeard);
      }
    } else {
      cat.alert = Math.max(0, cat.alert - dt * 0.42);
      if (cat.state === "CHASE") {
        const chased = mice.find((m) => m.id === cat.targetMouseId);
        const chasedNest = chased ? getNestContaining(chased.x, chased.y, TILE * 1.05) : null;
        if (chasedNest && dist(cat.x, cat.y, chasedNest.x, chasedNest.y) < 2.6 * TILE) {
          const anotherGuarding = cats.some((o) => o !== cat && o.state === "GUARD_NEST" && dist(o.x, o.y, chasedNest.x, chasedNest.y) < 2.8 * TILE);
          if (anotherGuarding) {
            sendCatPatrolAwayFromNest(cat, false);
          } else {
            cat.state = "GUARD_NEST"; cat.guardNestPos = { x: chasedNest.x, y: chasedNest.y }; cat.swipeTimer = 0.48; cat.swipeCount = 0; cat.path = [];
            recordCatLesson("escape", cat.x, cat.y, cat);
          }
        } else {
          cat.loseSightTimer -= dt;
          if (cat.loseSightTimer <= 0) {
            const escPos = cat.lastKnown || { x: cat.x, y: cat.y };
            cat.state = "SUSPICIOUS"; cat.investigateTimer = 2.6; cat.pathTimer = 0; cat.targetMouseId = null;
            spawnPopup(cat.x, cat.y - 30, "?", "#d97706", 18, 0.85);
            recordCatLesson("escape", escPos.x, escPos.y, cat);
          }
        }
      }
    }

    for (const m of mice) {
      if (m.state === "CAUGHT" || m.state === "TRAPPED" || m.invulnTimer > 0) continue;
      if (getNestContaining(m.x, m.y, TILE * 1.05)) continue;
      if (dist(cat.x, cat.y, m.x, m.y) < CAT_RADIUS + MOUSE_RADIUS - 3 && hasLineOfSight(cat.x, cat.y, m.x, m.y)) {
        triggerMouseCaught(m, "cat");
        if (minDistToNest(cat.x, cat.y) < 3.8 * TILE) {
          sendCatPatrolAwayFromNest(cat, false);
        } else {
          cat.state = "PATROL"; cat.alert = 0; cat.targetMouseId = null; cat.pauseTimer = 0.7; cat.path = [];
        }
        return;
      }
    }

    const spMult = cat.speedMult || 1.0;
    let moveSpeed = 66 * spMult, moving = false, targetX = cat.x, targetY = cat.y;
    if (cat.state === "GUARD_NEST") {
      const gp = cat.guardNestPos || NEST_POS;
      cat.angle = lerpAngle(cat.angle, Math.atan2(gp.y - cat.y, gp.x - cat.x), dt * 8);
      cat.swipeTimer -= dt; cat.swipeCount += dt * 6;
      if (cat.swipeTimer <= 0) {
        // Mouse won't come out -> leave immediately and patrol far away!
        sendCatPatrolAwayFromNest(cat, true);
      }
    } else if (cat.state === "CHASE") {
      moveSpeed = 126 * spMult * cSkills.chaseSpeedBonusMult;
      let goalPos = cat.lastKnown || { x: cat.x, y: cat.y };
      if (bestSeen) {
        // Predictive intercept (lead target 0.18-0.42s ahead using mouse velocity!)
        const leadSec = clamp((bestSeenDist / Math.max(1, moveSpeed)) * 0.55, 0.18, cSkills.leadMaxSec);
        let lx = clamp(bestSeen.x + bestSeen.vx * leadSec, TILE, WORLD_W - TILE);
        let ly = clamp(bestSeen.y + bestSeen.vy * leadSec, TILE, WORLD_H - TILE);
        const lg = worldToGrid(lx, ly);
        if (isWall(lg.gx, lg.gy) || isNest(lg.gx, lg.gy) || !hasLineOfSight(bestSeen.x, bestSeen.y, lx, ly)) {
          lx = clamp(bestSeen.x + bestSeen.vx * leadSec * 0.45, TILE, WORLD_W - TILE);
          ly = clamp(bestSeen.y + bestSeen.vy * leadSec * 0.45, TILE, WORLD_H - TILE);
          const lg2 = worldToGrid(lx, ly);
          if (isWall(lg2.gx, lg2.gy) || isNest(lg2.gx, lg2.gy) || !hasLineOfSight(bestSeen.x, bestSeen.y, lx, ly)) {
            lx = bestSeen.x; ly = bestSeen.y;
          }
        }
        goalPos = { x: lx, y: ly };
      }
      const goalTile = worldToGrid(goalPos.x, goalPos.y);
      const directClear =
        hasLineOfSight(cat.x, cat.y, goalPos.x, goalPos.y) &&
        !segmentHitsAnyNest(cat.x, cat.y, goalPos.x, goalPos.y, TILE * 0.78) &&
        !isNest(goalTile.gx, goalTile.gy);
      if (directClear) {
        targetX = goalPos.x; targetY = goalPos.y; moving = true;
      } else {
        cat.pathTimer -= dt;
        if (cat.pathTimer <= 0 || !cat.path || cat.path.length === 0) {
          const cg = nearestWalkableNonNestTile(worldToGrid(cat.x, cat.y).gx, worldToGrid(cat.x, cat.y).gy);
          const gg = nearestWalkableNonNestTile(goalTile.gx, goalTile.gy);
          cat.path = findPath(cg.gx, cg.gy, gg.gx, gg.gy, { forbidNest: true }) || [];
          cat.pathTimer = 0.2;
        }
        while (cat.path.length > 0 && dist(cat.x, cat.y, cat.path[0].x, cat.path[0].y) < 18) cat.path.shift();
        if (cat.path.length > 0) { targetX = cat.path[0].x; targetY = cat.path[0].y; moving = true; }
        else { cat.state = "SUSPICIOUS"; cat.investigateTimer = 2.0; cat.targetMouseId = null; }
      }
    } else if (cat.state === "SUSPICIOUS") {
      moveSpeed = 88 * spMult * cSkills.investigateSpeedBonusMult;
      if (cat.lastKnown && dist(cat.x, cat.y, cat.lastKnown.x, cat.lastKnown.y) > 26) {
        cat.pathTimer -= dt;
        if (cat.pathTimer <= 0 || !cat.path || cat.path.length === 0) {
          const cg = nearestWalkableNonNestTile(worldToGrid(cat.x, cat.y).gx, worldToGrid(cat.x, cat.y).gy);
          const rawG = worldToGrid(cat.lastKnown.x, cat.lastKnown.y);
          const gg = nearestWalkableNonNestTile(rawG.gx, rawG.gy);
          cat.path = findPath(cg.gx, cg.gy, gg.gx, gg.gy, { forbidNest: true }) || [];
          cat.pathTimer = 0.35;
        }
        while (cat.path.length > 0 && dist(cat.x, cat.y, cat.path[0].x, cat.path[0].y) < 18) cat.path.shift();
        if (cat.path.length > 0) { targetX = cat.path[0].x; targetY = cat.path[0].y; moving = true; }
        else cat.lastKnown = null;
      } else if (!cat.sweepAdvanceDone && cat.lastKnownDir) {
        // Follow last known heading 1-2 tiles further around corners instead of just shaking head!
        if (!cat.sweepTarget) {
          let chosenSweep = null;
          for (const mult of [1.85, 1.15]) {
            const sx = clamp((cat.lastKnown ? cat.lastKnown.x : cat.x) + cat.lastKnownDir.x * mult * TILE, TILE, WORLD_W - TILE);
            const sy = clamp((cat.lastKnown ? cat.lastKnown.y : cat.y) + cat.lastKnownDir.y * mult * TILE, TILE, WORLD_H - TILE);
            const sg = worldToGrid(sx, sy);
            if (!isWall(sg.gx, sg.gy) && !isNest(sg.gx, sg.gy) && minDistToNest(sx, sy) >= 2.2 * TILE) {
              chosenSweep = { x: (sg.gx + 0.5) * TILE, y: (sg.gy + 0.5) * TILE, gx: sg.gx, gy: sg.gy };
              break;
            }
          }
          if (chosenSweep) {
            cat.sweepTarget = chosenSweep;
            const cg = nearestWalkableNonNestTile(worldToGrid(cat.x, cat.y).gx, worldToGrid(cat.x, cat.y).gy);
            cat.path = findPath(cg.gx, cg.gy, chosenSweep.gx, chosenSweep.gy, { forbidNest: true }) || [];
          } else {
            cat.sweepAdvanceDone = true;
          }
        }
        if (cat.sweepTarget) {
          while (cat.path && cat.path.length > 0 && dist(cat.x, cat.y, cat.path[0].x, cat.path[0].y) < 18) cat.path.shift();
          if (dist(cat.x, cat.y, cat.sweepTarget.x, cat.sweepTarget.y) <= 24 || !cat.path || cat.path.length === 0) {
            cat.sweepAdvanceDone = true;
            cat.sweepTarget = null;
          } else {
            targetX = cat.path[0].x; targetY = cat.path[0].y; moving = true;
          }
        }
      } else {
        cat.investigateTimer -= dt; cat.sweepPhase += dt * 2.8; cat.angle += Math.sin(cat.sweepPhase) * dt * 1.9;
        if (cat.investigateTimer <= 0) {
          if (cat.fellForDecoy) {
            cat.fellForDecoy = false;
            recordCatLesson("decoy", cat.x, cat.y, cat);
          }
          cat.state = "PATROL"; cat.lastKnown = null; cat.lastKnownDir = null; cat.sweepTarget = null; cat.sweepAdvanceDone = false;
          cat.targetMouseId = null; cat.waypoint = null; cat.path = [];
        }
      }
    } else if (cat.interceptTarget && cat.avoidNestTimer <= 0) {
      // Pack coordination: briskly cut off the chased mouse's lane back to its nest!
      moveSpeed = 92 * spMult * cSkills.investigateSpeedBonusMult;
      while (cat.path && cat.path.length > 0 && dist(cat.x, cat.y, cat.path[0].x, cat.path[0].y) < 18) cat.path.shift();
      if (dist(cat.x, cat.y, cat.interceptTarget.x, cat.interceptTarget.y) <= 26 || !cat.path || cat.path.length === 0) {
        cat.interceptTarget = null;
        cat.interceptTimer = 0;
        cat.pauseTimer = 0.25;
        cat.sweepBase = cat.angle;
      } else {
        targetX = cat.path[0].x; targetY = cat.path[0].y; moving = true;
      }
    } else {
      // Briskly trot away while leaving a nest so cats clear doorways immediately!
      moveSpeed = 66 * spMult * (cat.avoidNestTimer > 0 && minDistToNest(cat.x, cat.y) < 5.5 * TILE ? 1.42 : 1.0);
      if (cat.pauseTimer > 0) {
        // Never pause right in front of a nest doorway!
        if (minDistToNest(cat.x, cat.y) < 3.4 * TILE) {
          cat.pauseTimer = 0;
        } else {
          cat.pauseTimer -= dt; cat.sweepPhase += dt * 1.45;
          cat.angle = lerpAngle(cat.angle, cat.sweepBase + Math.sin(cat.sweepPhase) * 0.65, dt * 3.5);
        }
      } else {
        if (!cat.waypoint || !cat.path || cat.path.length === 0) {
          const wp = pickCatWaypoint(cat);
          if (wp) { const cg = worldToGrid(cat.x, cat.y); cat.waypoint = wp; cat.path = findPath(cg.gx, cg.gy, wp.gx, wp.gy, { forbidNest: true }) || []; }
        }
        while (cat.path && cat.path.length > 0 && dist(cat.x, cat.y, cat.path[0].x, cat.path[0].y) < 18) cat.path.shift();
        if (cat.path && cat.path.length > 0) { targetX = cat.path[0].x; targetY = cat.path[0].y; moving = true; }
        else { cat.waypoint = null; cat.pauseTimer = 0.7 + Math.random() * 1.0; cat.sweepBase = cat.angle; }
      }
    }

    if (moving) {
      const ang = Math.atan2(targetY - cat.y, targetX - cat.x);
      cat.angle = lerpAngle(cat.angle, ang, dt * (cat.state === "CHASE" ? 10 : 6));
      let vx = Math.cos(ang) * moveSpeed, vy = Math.sin(ang) * moveSpeed;
      for (const other of cats) {
        if (other === cat) continue;
        const dx = cat.x - other.x, dy = cat.y - other.y, d = Math.hypot(dx, dy);
        if (d > 0.1 && d < CAT_RADIUS * 2.95) {
          const push = ((CAT_RADIUS * 2.95 - d) / (CAT_RADIUS * 2.95)) * 135;
          vx += (dx / d) * push; vy += (dy / d) * push;
        }
      }
      // Smoothly steer around every nest tangentially so cats NEVER pin against burrows!
      for (const n of nests) {
        const dx = cat.x - n.x, dy = cat.y - n.y;
        const dNest = Math.hypot(dx, dy);
        const avoidR = TILE * 1.25;
        if (dNest > 0.1 && dNest < avoidR) {
          const nx = dx / dNest, ny = dy / dNest;
          const strength = (avoidR - dNest) / avoidR;
          // Push smoothly outward AND tangentially toward the side aligned with goal direction
          const tx1 = -ny, ty1 = nx;
          const goalDx = targetX - cat.x, goalDy = targetY - cat.y;
          const sign = tx1 * goalDx + ty1 * goalDy >= 0 ? 1 : -1;
          vx += (nx * 0.7 + tx1 * sign * 1.25) * moveSpeed * strength;
          vy += (ny * 0.7 + ty1 * sign * 1.25) * moveSpeed * strength;
        }
      }

      cat.x += vx * dt; cat.y += vy * dt;
      resolveWallCollision(cat, CAT_RADIUS);
      for (const n of nests) {
        const dNest = dist(cat.x, cat.y, n.x, n.y);
        const minD = cat.avoidNestTimer > 0 ? TILE * 1.12 : TILE * 0.96;
        if (dNest < minD && dNest > 0.1) {
          const nx = (cat.x - n.x) / dNest, ny = (cat.y - n.y) / dNest;
          cat.x = n.x + nx * minD;
          cat.y = n.y + ny * minD;
        }
      }

      // Anti-stuck recovery if wedged between a wall and a player-placed nest
      cat.stuckTimer = (cat.stuckTimer || 0) + dt;
      if (cat.stuckTimer > 0.6) {
        if (dist(cat.x, cat.y, cat.lastCheckX ?? cat.x, cat.lastCheckY ?? cat.y) < 6) {
          cat.path = [];
          cat.waypoint = null;
          cat.pathTimer = 0;
          if (cat.state === "CHASE") {
            const wp = pickCatWaypoint(cat);
            if (wp) {
              const cg = nearestWalkableNonNestTile(worldToGrid(cat.x, cat.y).gx, worldToGrid(cat.x, cat.y).gy);
              cat.path = findPath(cg.gx, cg.gy, wp.gx, wp.gy, { forbidNest: true }) || [];
            }
          }
        }
        cat.lastCheckX = cat.x;
        cat.lastCheckY = cat.y;
        cat.stuckTimer = 0;
      }

      cat.walkPhase += dt * (moveSpeed * 0.085);
      cat.pawTimer -= dt;
      if (cat.pawTimer <= 0) { spawnPawprint(cat.x, cat.y, cat.angle, true); cat.pawTimer = cat.state === "CHASE" ? 0.22 : 0.4; }
    }

    if (cat.coneDirty || Math.hypot(cat.x - prevX, cat.y - prevY) > 0.5 || Math.abs(normalizeAngle(cat.angle - prevAngle)) > 0.006) {
      updateCatVisionPolygon(cat);
    }
  }

  // =========================================================================
  // SIMULATION TICK
  // =========================================================================
  function stepSim(dt) {
    simTime += dt;
    if (shakeMag > 0) shakeMag = Math.max(0, shakeMag - dt * 22);
    if (catPopupCooldown > 0) catPopupCooldown = Math.max(0, catPopupCooldown - dt);
    if (colonyMemory.lastAlarmTimer > 0) {
      colonyMemory.lastAlarmTimer = Math.max(0, colonyMemory.lastAlarmTimer - dt);
      if (colonyMemory.lastAlarmTimer <= 0) colonyMemory.lastAlarmPos = null;
    }

    // Count active round timer whenever there is cheese (or carrying) to chase!
    const hasActiveCheese = cheeses.length > 0 || mice.some((m) => m.carrying);
    if (!roundFinished && (hasActiveCheese || (roundHadCheese && options.autoCheese))) {
      roundTime += dt;
      timerValueEl.textContent = formatTime(roundTime);
    }

    for (const ch of cheeses) {
      ch.popScale += (1 - ch.popScale) * Math.min(1, dt * 10);
      ch.bobPhase += dt * 3;
      ch.scentTimer -= dt;
      if (ch.scentTimer <= 0) {
        ch.scentTimer = 0.65 + Math.random() * 0.45;
        particles.push({
          x: ch.x + (Math.random() - 0.5) * 14, y: ch.y - 6,
          vx: (Math.random() - 0.5) * 10, vy: -16 - Math.random() * 12,
          color: "rgba(249, 205, 68, 0.55)", life: 0.9, maxLife: 0.9, size: 2.3, gravity: 0,
        });
      }
    }

    for (const n of nests) n.popScale += (1 - n.popScale) * Math.min(1, dt * 10);
    for (const tr of traps) {
      tr.popScale += (1 - tr.popScale) * Math.min(1, dt * 12);
      if (tr.snapAnim > 0) tr.snapAnim = Math.max(0, tr.snapAnim - dt * 3.5);
    }

    if (options.autoCheese && !hasActiveCheese) {
      autoCheeseTimer += dt;
      if (autoCheeseTimer >= 1.4) { autoCheeseTimer = 0; spawnRandomCheese(); }
    } else {
      autoCheeseTimer = 0;
    }

    for (const cat of cats) updateCat(cat, dt);

    dangerTimer -= dt;
    if (dangerDirty || dangerTimer <= 0) { rebuildDangerMap(); dangerTimer = 0.1; }

    for (const m of mice) {
      updateMouse(m, dt);
      if (roundFinished) break; // stop immediately on final cheese delivery!
    }

    if (autoPlay && !roundFinished) {
      updateAutoPlayDirector(dt);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      p.vy += p.gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.95; p.vy *= 0.95;
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      rings[i].life -= dt; if (rings[i].life <= 0) rings.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i]; pop.life -= dt;
      if (pop.life <= 0) { popups.splice(i, 1); continue; }
      pop.y += pop.vy * dt; pop.vy *= 0.93;
    }
    for (let i = pawprints.length - 1; i >= 0; i--) {
      pawprints[i].life -= dt; if (pawprints[i].life <= 0) pawprints.splice(i, 1);
    }

    updateStatusUI();
  }

  function spawnRandomCheese() {
    const reachable = getReachableCells(NEST_TILE.x, NEST_TILE.y, false).filter((c) => {
      if (isNest(c.gx, c.gy) || Math.hypot(c.gx - NEST_TILE.x, c.gy - NEST_TILE.y) < 3) return false;
      return !cheeses.some((ch) => ch.gx === c.gx && ch.gy === c.gy) && !traps.some((tr) => tr.gx === c.gx && tr.gy === c.gy);
    });
    if (reachable.length === 0) return;
    const pick = reachable[Math.floor(Math.random() * reachable.length)];
    cheeses.push(createCheese(pick.gx, pick.gy));
    roundHadCheese = true;
    Sound.placeCheese();
    markWorldChanged();
    syncHud();
  }

  // =========================================================================
  // RENDERING
  // =========================================================================
  function buildFloorCache() {
    floorCanvas = document.createElement("canvas");
    floorCanvas.width = WORLD_W; floorCanvas.height = WORLD_H;
    const f = floorCanvas.getContext("2d");
    f.fillStyle = "#e6cfa8"; f.fillRect(0, 0, WORLD_W, WORLD_H);

    const plankH = TILE / 2;
    let seed = 1337;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    for (let row = 0; row < WORLD_H / plankH; row++) {
      const y = row * plankH, offset = (row % 2) * (TILE * 1.5);
      for (let x = -TILE * 2; x < WORLD_W + TILE * 2; x += TILE * 3) {
        const px = x + offset, tone = (rand() - 0.5) * 14;
        f.fillStyle = `rgb(${228 + tone}, ${201 + tone * 0.85}, ${160 + tone * 0.7})`;
        f.fillRect(px, y, TILE * 3, plankH);
        f.strokeStyle = `rgba(145, 102, 58, ${0.07 + rand() * 0.05})`; f.lineWidth = 1;
        for (let g = 0; g < 2; g++) {
          const gy = y + 6 + rand() * (plankH - 12);
          f.beginPath(); f.moveTo(px + 2, gy);
          f.bezierCurveTo(px + TILE, gy + (rand() - 0.5) * 3, px + TILE * 2, gy + (rand() - 0.5) * 3, px + TILE * 3 - 2, gy);
          f.stroke();
        }
        f.strokeStyle = "rgba(122, 85, 50, 0.16)";
        f.beginPath(); f.moveTo(px, y); f.lineTo(px, y + plankH); f.stroke();
      }
      f.strokeStyle = "rgba(116, 79, 44, 0.18)";
      f.beginPath(); f.moveTo(0, y); f.lineTo(WORLD_W, y); f.stroke();
    }

    const grad = f.createLinearGradient(0, 0, WORLD_W * 0.72, WORLD_H * 0.8);
    grad.addColorStop(0, "rgba(255, 250, 224, 0.28)");
    grad.addColorStop(0.55, "rgba(255, 245, 210, 0.08)");
    grad.addColorStop(1, "rgba(80, 48, 22, 0.09)");
    f.fillStyle = grad; f.fillRect(0, 0, WORLD_W, WORLD_H);

    const rx = WORLD_W * 0.42, ry = WORLD_H * 0.28, rw = TILE * 4.5, rh = TILE * 3.1;
    f.save();
    f.fillStyle = "rgba(182, 92, 68, 0.11)"; roundRect(f, rx, ry, rw, rh, 12); f.fill();
    f.strokeStyle = "rgba(182, 92, 68, 0.16)"; f.lineWidth = 3; roundRect(f, rx + 7, ry + 7, rw - 14, rh - 14, 8); f.stroke();
    f.restore();

    const vig = f.createRadialGradient(WORLD_W * 0.5, WORLD_H * 0.5, WORLD_H * 0.35, WORLD_W * 0.5, WORLD_H * 0.5, WORLD_W * 0.62);
    vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(52, 32, 16, 0.18)");
    f.fillStyle = vig; f.fillRect(0, 0, WORLD_W, WORLD_H);
  }

  function roundRect(c, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + rr, y);
    c.arcTo(x + w, y, x + w, y + h, rr); c.arcTo(x + w, y + h, x, y + h, rr);
    c.arcTo(x, y + h, x, y, rr); c.arcTo(x, y, x + w, y, rr); c.closePath();
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const padTop = w < 680 ? 86 : 66, padBottom = w < 680 ? 104 : 106, padX = w < 680 ? 10 : 20;
    const availW = Math.max(200, w - padX * 2), availH = Math.max(160, h - padTop - padBottom);
    viewScale = Math.min(availW / WORLD_W, availH / WORLD_H);
    viewOffsetX = (w - WORLD_W * viewScale) * 0.5;
    viewOffsetY = padTop + (availH - WORLD_H * viewScale) * 0.5;
  }

  function screenToWorld(sx, sy) { return { x: (sx - viewOffsetX) / viewScale, y: (sy - viewOffsetY) / viewScale }; }

  function render() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.save();
    let sx = 0, sy = 0;
    if (shakeMag > 0.1) { sx = (Math.random() - 0.5) * shakeMag * 2; sy = (Math.random() - 0.5) * shakeMag * 2; }
    ctx.translate(viewOffsetX + sx, viewOffsetY + sy);
    ctx.scale(viewScale, viewScale);

    ctx.save();
    ctx.shadowColor = "rgba(10, 5, 2, 0.55)"; ctx.shadowBlur = 32; ctx.shadowOffsetY = 12;
    ctx.fillStyle = "#5c4230"; roundRect(ctx, -6, -6, WORLD_W + 12, WORLD_H + 12, 16); ctx.fill();
    ctx.restore();

    ctx.save(); roundRect(ctx, 0, 0, WORLD_W, WORLD_H, 10); ctx.clip();
    if (!floorCanvas) buildFloorCache();
    ctx.drawImage(floorCanvas, 0, 0);

    if (options.grid) drawGridOverlay();
    if (options.danger) drawDangerOverlay();
    if (options.memory) drawMemorySpots();
    if (options.vision) for (const cat of cats) drawCatVisionCone(cat);

    drawPawprints();
    if (options.path) for (const m of mice) drawMousePath(m);

    drawWallShadows();
    drawNestFloor();
    for (const tr of traps) drawTrap(tr);
    for (const ch of cheeses) drawCheese(ch);
    drawWalls();
    drawNestArch();
    drawRings();

    const skills = getMemorySkills();
    const cSkills = getCatSkills();
    for (const m of mice) drawMouse(m, skills.badgeLevel);
    for (const cat of cats) drawCat(cat, cSkills.badgeLevel);

    drawHoverPreview();
    drawParticles();
    drawPopups();

    ctx.restore();
    ctx.restore();
  }

  function drawGridOverlay() {
    ctx.save(); ctx.strokeStyle = "rgba(88, 56, 30, 0.16)"; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = 1; x < COLS; x++) { ctx.moveTo(x * TILE, TILE); ctx.lineTo(x * TILE, WORLD_H - TILE); }
    for (let y = 1; y < ROWS; y++) { ctx.moveTo(TILE, y * TILE); ctx.lineTo(WORLD_W - TILE, y * TILE); }
    ctx.stroke(); ctx.restore();
  }

  function drawDangerOverlay() {
    ctx.save();
    for (let gy = 1; gy < ROWS - 1; gy++) {
      for (let gx = 1; gx < COLS - 1; gx++) {
        const d = dangerMap[idx(gx, gy)];
        if (d > 0.25 && d < 500) { ctx.fillStyle = `rgba(218, 58, 42, ${clamp(d / 20, 0.05, 0.45)})`; ctx.fillRect(gx * TILE, gy * TILE, TILE, TILE); }
        else if (d < -0.05) { ctx.fillStyle = "rgba(44, 146, 86, 0.12)"; ctx.fillRect(gx * TILE, gy * TILE, TILE, TILE); }
      }
    }
    ctx.restore();
  }

  function drawMemorySpots() {
    if (colonyMemory.memorySpots.length === 0 && catMemory.hotspots.length === 0) return;
    ctx.save();
    // Cat patrol hotspots (crimson paw ring)
    for (const h of catMemory.hotspots) {
      const pulse = 0.5 + 0.5 * Math.sin(simTime * 2.1 + h.gx * 1.3 + h.gy);
      ctx.beginPath(); ctx.arc(h.x, h.y, 15 + pulse * 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(186, 48, 42, ${0.09 + Math.min(0.14, h.hits * 0.03)})`; ctx.fill();
      ctx.strokeStyle = "rgba(166, 36, 32, 0.44)"; ctx.lineWidth = 1.4; ctx.setLineDash([2, 3]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "rgba(156, 32, 28, 0.65)";
      ctx.beginPath(); ctx.arc(h.x, h.y + 1, 3.2, 0, Math.PI * 2);
      ctx.arc(h.x - 4, h.y - 3, 1.4, 0, Math.PI * 2);
      ctx.arc(h.x, h.y - 4.5, 1.4, 0, Math.PI * 2);
      ctx.arc(h.x + 4, h.y - 3, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const s of colonyMemory.memorySpots) {
      const pulse = 0.5 + 0.5 * Math.sin(simTime * 2.5 + s.gx + s.gy);
      if (s.type === "cat") {
        ctx.beginPath(); ctx.arc(s.x, s.y, 17 + pulse * 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(28, 108, 146, ${0.10 + Math.min(0.14, s.hits * 0.03)})`; ctx.fill();
        ctx.strokeStyle = "rgba(22, 92, 128, 0.45)"; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = "rgba(22, 85, 118, 0.72)"; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(s.x - 5, s.y - 5); ctx.lineTo(s.x + 5, s.y + 5);
        ctx.moveTo(s.x + 5, s.y - 5); ctx.lineTo(s.x - 5, s.y + 5); ctx.stroke();
      } else {
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(Math.PI / 4);
        const sz = 11 + pulse * 1.5;
        ctx.fillStyle = "rgba(180, 95, 22, 0.14)"; ctx.strokeStyle = "rgba(150, 74, 14, 0.55)"; ctx.lineWidth = 1.5;
        ctx.fillRect(-sz, -sz, sz * 2, sz * 2); ctx.strokeRect(-sz, -sz, sz * 2, sz * 2); ctx.restore();
        ctx.font = "800 10px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "rgba(128, 56, 8, 0.85)";
        ctx.fillText("!", s.x, s.y - 16);
      }
    }
    ctx.restore();
  }

  function drawRings() {
    ctx.save();
    for (const r of rings) {
      const t = 1 - r.life / r.maxLife;
      ctx.globalAlpha = clamp((1 - t) * 0.8, 0, 1);
      ctx.strokeStyle = r.color; ctx.lineWidth = 3 * (1 - t * 0.5);
      ctx.beginPath(); ctx.arc(r.x, r.y, 12 + t * r.maxRadius, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function drawCatVisionCone(cat) {
    if (!cat.conePoly || cat.conePoly.length < 3) return;
    ctx.save(); ctx.beginPath(); ctx.moveTo(cat.conePoly[0].x, cat.conePoly[0].y);
    for (let i = 1; i < cat.conePoly.length; i++) ctx.lineTo(cat.conePoly[i].x, cat.conePoly[i].y);
    ctx.closePath();
    const grad = ctx.createRadialGradient(cat.x, cat.y, 10, cat.x, cat.y, cat.visionRange);
    if (cat.state === "CHASE") {
      grad.addColorStop(0, "rgba(225, 58, 48, 0.44)"); grad.addColorStop(0.7, "rgba(225, 58, 48, 0.22)"); grad.addColorStop(1, "rgba(225, 58, 48, 0.05)");
    } else if (cat.state === "SUSPICIOUS" || cat.alert > 0.18) {
      grad.addColorStop(0, "rgba(240, 146, 26, 0.38)"); grad.addColorStop(0.7, "rgba(240, 146, 26, 0.18)"); grad.addColorStop(1, "rgba(240, 146, 26, 0.04)");
    } else {
      grad.addColorStop(0, "rgba(255, 224, 118, 0.32)"); grad.addColorStop(0.7, "rgba(255, 212, 92, 0.14)"); grad.addColorStop(1, "rgba(255, 212, 92, 0.02)");
    }
    ctx.fillStyle = grad; ctx.fill();
    ctx.strokeStyle = cat.state === "CHASE" ? "rgba(205, 42, 34, 0.45)" : cat.state === "SUSPICIOUS" ? "rgba(218, 120, 14, 0.36)" : "rgba(206, 152, 24, 0.26)";
    ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(cat.x, cat.y, 1.3 * TILE, 0, Math.PI * 2);
    ctx.setLineDash([4, 5]); ctx.strokeStyle = cat.state === "CHASE" ? "rgba(215, 55, 45, 0.22)" : "rgba(130, 86, 40, 0.14)";
    ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }

  function drawMousePath(m) {
    if (!m.path || m.path.length === 0) return;
    ctx.save(); ctx.beginPath(); ctx.moveTo(m.x, m.y);
    for (const p of m.path) ctx.lineTo(p.x, p.y);
    ctx.setLineDash([6, 6]); ctx.lineDashOffset = -simTime * 22;
    ctx.lineWidth = 2.3; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = m.state === "FLEE" ? "#d6382e" : m.carrying ? "#d6880a" : m.role.color;
    ctx.globalAlpha = 0.62;
    ctx.stroke(); ctx.setLineDash([]);
    const last = m.path[m.path.length - 1];
    ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.arc(last.x, last.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = m.state === "FLEE" ? "#d6382e" : m.carrying ? "#e39a19" : m.role.color;
    ctx.fill(); ctx.restore();
  }

  function drawPawprints() {
    ctx.save();
    for (const p of pawprints) {
      const a = clamp(p.life / p.maxLife, 0, 1) * (p.isCat ? 0.24 : 0.18);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
      ctx.fillStyle = `rgba(92, 58, 30, ${a})`;
      const s = p.isCat ? 3.2 : 1.7;
      ctx.beginPath(); ctx.arc(0, -s * 1.1, s * 0.72, 0, Math.PI * 2); ctx.arc(s * 0.7, s * 1.1, s * 0.72, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawWallShadows() {
    ctx.save(); ctx.fillStyle = "rgba(62, 38, 18, 0.22)";
    for (let gy = 0; gy < ROWS; gy++) {
      for (let gx = 0; gx < COLS; gx++) {
        if (walls[idx(gx, gy)] && (!isWall(gx + 1, gy) || !isWall(gx, gy + 1) || !isWall(gx + 1, gy + 1))) {
          ctx.fillRect(gx * TILE + 8, gy * TILE + 10, TILE, TILE);
        }
      }
    }
    ctx.restore();
  }

  function drawWalls() {
    ctx.save();
    for (let gy = 0; gy < ROWS; gy++) {
      for (let gx = 0; gx < COLS; gx++) {
        if (!walls[idx(gx, gy)]) continue;
        const x = gx * TILE, y = gy * TILE;
        const n = isWall(gx, gy - 1), s = isWall(gx, gy + 1), w = isWall(gx - 1, gy), e = isWall(gx + 1, gy), outer = isBorder(gx, gy);
        ctx.fillStyle = outer ? "#6b4f3a" : "#9c7e62"; ctx.fillRect(x, y, TILE + 0.5, TILE + 0.5);
        const capH = s ? TILE + 0.5 : TILE - 9;
        ctx.fillStyle = outer ? "#8a684d" : "#d9c6ad"; ctx.fillRect(x, y, TILE + 0.5, capH);
        ctx.fillStyle = outer ? "rgba(255, 232, 200, 0.2)" : "rgba(255, 248, 235, 0.45)";
        if (!n) ctx.fillRect(x, y, TILE, 3); if (!w) ctx.fillRect(x, y, 3, capH);
        if (!outer) {
          ctx.strokeStyle = "rgba(118, 86, 56, 0.22)"; ctx.lineWidth = 1;
          ctx.strokeRect(x + 2.5, y + 2.5, TILE - 5, Math.max(8, capH - 5));
          ctx.beginPath(); ctx.moveTo(x + 6, y + capH * 0.5); ctx.lineTo(x + TILE - 6, y + capH * 0.5); ctx.stroke();
        } else {
          ctx.strokeStyle = "rgba(62, 42, 26, 0.22)"; ctx.lineWidth = 1;
          if (!e) { ctx.beginPath(); ctx.moveTo(x + TILE - 1, y); ctx.lineTo(x + TILE - 1, y + TILE); ctx.stroke(); }
          if (!w) { ctx.beginPath(); ctx.moveTo(x + 1, y); ctx.lineTo(x + 1, y + TILE); ctx.stroke(); }
        }
        if (!s) {
          ctx.fillStyle = outer ? "#583f2d" : "#886b50"; ctx.fillRect(x, y + TILE - 9, TILE + 0.5, 9);
          ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.fillRect(x, y + TILE - 9, TILE + 0.5, 2);
        }
        ctx.strokeStyle = outer ? "#4b3424" : "#6c523b"; ctx.lineWidth = 1.6; ctx.beginPath();
        if (!n) { ctx.moveTo(x, y + 0.5); ctx.lineTo(x + TILE, y + 0.5); }
        if (!s) { ctx.moveTo(x, y + TILE - 0.5); ctx.lineTo(x + TILE, y + TILE - 0.5); }
        if (!w) { ctx.moveTo(x + 0.5, y); ctx.lineTo(x + 0.5, y + TILE); }
        if (!e) { ctx.moveTo(x + TILE - 0.5, y); ctx.lineTo(x + TILE - 0.5, y + TILE); }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawNestFloor() {
    ctx.save();
    for (const n of nests) {
      const mouseHidingHere = mice.some((m) => m.state === "HIDE_IN_NEST" && (m.targetNestId === n.id || dist(m.x, m.y, n.x, n.y) < TILE * 0.85));
      const targeted = mice.some((m) => (m.carrying || m.state === "HIDE_COVER" || m.state === "FLEE") && (m.targetNestId === n.id || (m.targetNestId === null && n.isMain && m.carrying)));
      const pulse = (targeted || mouseHidingHere) ? 0.5 + 0.5 * Math.sin(simTime * (mouseHidingHere ? 3.8 : 5.2) + n.id) : 0;
      ctx.save();
      ctx.translate(n.x, n.y);
      ctx.scale(n.popScale || 1, n.popScale || 1);
      if (mouseHidingHere) {
        ctx.beginPath(); ctx.arc(0, 0, 24 + pulse * 6, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(38, 128, 178, ${0.58 - pulse * 0.22})`; ctx.lineWidth = 2.8; ctx.stroke();
      } else if (targeted) {
        ctx.beginPath(); ctx.arc(0, 0, 26 + pulse * 10, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(44, 150, 86, ${0.45 - pulse * 0.2})`; ctx.lineWidth = 3; ctx.stroke();
      }
      ctx.beginPath();
      if (n.isMain) ctx.ellipse(-4, 1, 24, 21, 0, 0, Math.PI * 2);
      else ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fillStyle = n.isMain ? "rgba(184, 146, 82, 0.34)" : "rgba(166, 122, 68, 0.32)";
      ctx.fill();
      ctx.strokeStyle = "rgba(128, 92, 42, 0.42)"; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.stroke(); ctx.setLineDash([]);

      const count = Math.min(8, n.pile || 0);
      for (let i = 0; i < count; i++) {
        const a = -1.1 + (i % 4) * 0.65, r = i >= 4 ? 10 : 18;
        ctx.save(); ctx.translate((n.isMain ? -8 : 0) + Math.cos(a) * r, Math.sin(a) * (r * 0.9)); ctx.rotate(a * 0.6);
        drawMiniCheese(ctx, 0.42); ctx.restore();
      }

      ctx.font = "700 9.5px 'Be Vietnam Pro', 'Segoe UI', sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = "rgba(86, 54, 24, 0.78)";
      ctx.fillText(n.isMain ? "TỔ CHÍNH" : "TỔ PHỤ", n.isMain ? 2 : 0, 31);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawNestArch() {
    ctx.save();
    for (const n of nests) {
      if (n.isMain) {
        const hx = TILE, hy = n.y;
        ctx.fillStyle = "#5b3b24"; ctx.beginPath(); ctx.arc(hx, hy, 18, Math.PI * 0.5, Math.PI * 1.5);
        ctx.lineTo(hx + 3, hy - 18); ctx.lineTo(hx + 3, hy + 18); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#20130c"; ctx.beginPath(); ctx.arc(hx, hy, 14, Math.PI * 0.5, Math.PI * 1.5);
        ctx.lineTo(hx + 2, hy - 14); ctx.lineTo(hx + 2, hy + 14); ctx.closePath(); ctx.fill();
        if (mice.some((m) => dist(m.x, m.y, n.x, n.y) < TILE * 0.7)) {
          const g = ctx.createRadialGradient(hx - 4, hy, 2, hx - 4, hy, 16);
          g.addColorStop(0, "rgba(255, 224, 150, 0.28)"); g.addColorStop(1, "rgba(255, 224, 150, 0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx - 2, hy, 14, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        // Cozy floor burrow hatch for player-created safe nests!
        ctx.save();
        ctx.translate(n.x, n.y);
        ctx.scale(n.popScale || 1, n.popScale || 1);
        ctx.fillStyle = "#6c4829";
        ctx.strokeStyle = "#3f2715";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#1e120a";
        ctx.beginPath(); ctx.arc(0, 0, 12.2, 0, Math.PI * 2); ctx.fill();
        // Warm glow when a mouse hides inside
        if (mice.some((m) => dist(m.x, m.y, n.x, n.y) < TILE * 0.65)) {
          const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 12);
          g.addColorStop(0, "rgba(255, 224, 150, 0.28)"); g.addColorStop(1, "rgba(255, 224, 150, 0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawMiniCheese(c, scale = 1) {
    c.save(); c.scale(scale, scale);
    c.beginPath(); c.moveTo(-14, 8); c.lineTo(14, 8); c.lineTo(14, 12); c.lineTo(-14, 12); c.closePath(); c.fillStyle = "#d9920e"; c.fill();
    c.beginPath(); c.moveTo(-14, 8); c.lineTo(-2, -11); c.lineTo(14, 1); c.lineTo(14, 8); c.closePath();
    c.fillStyle = "#fbd043"; c.fill(); c.strokeStyle = "#9c6200"; c.lineWidth = 2; c.lineJoin = "round"; c.stroke();
    c.fillStyle = "#d98f0d"; c.beginPath(); c.arc(-3, 2.5, 2.8, 0, Math.PI * 2); c.arc(6.5, 1.5, 2.2, 0, Math.PI * 2); c.arc(2, -4.5, 1.7, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgba(255, 255, 232, 0.55)"; c.beginPath(); c.moveTo(-9, 3); c.lineTo(-2, -7.5); c.lineTo(1, -6.5); c.lineTo(-5.5, 3.5); c.closePath(); c.fill();
    c.restore();
  }

  function drawCheese(ch) {
    ctx.save(); const bob = Math.sin(ch.bobPhase) * 1.6; ctx.translate(ch.x, ch.y);
    ctx.fillStyle = "rgba(62, 38, 18, 0.24)"; ctx.beginPath(); ctx.ellipse(0, 7, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255, 214, 72, 0.16)"; ctx.beginPath(); ctx.arc(0, bob, 19 + Math.sin(ch.bobPhase * 1.2) * 2, 0, Math.PI * 2); ctx.fill();
    ctx.translate(0, bob); ctx.rotate(ch.angle); ctx.scale(ch.popScale, ch.popScale); drawMiniCheese(ctx, 1.0);
    ctx.restore();
  }

  function drawTrap(tr) {
    ctx.save(); ctx.translate(tr.x, tr.y);
    if (tr.armed) {
      ctx.beginPath(); ctx.arc(0, 0, 0.43 * TILE, 0, Math.PI * 2); ctx.setLineDash([4, 4]);
      ctx.strokeStyle = colonyMemory.knownTraps.has(tr.id) ? "rgba(22, 108, 146, 0.48)" : "rgba(205, 58, 48, 0.34)";
      ctx.lineWidth = 1.5; ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.rotate(tr.angle); ctx.scale(tr.popScale, tr.popScale);
    ctx.fillStyle = "rgba(42, 24, 12, 0.26)"; roundRect(ctx, -17, -10, 36, 25, 4); ctx.fill();
    ctx.fillStyle = tr.armed ? "#c88d52" : "#9c7b59"; roundRect(ctx, -18, -12, 36, 24, 4); ctx.fill();
    ctx.strokeStyle = "#613a18"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = "rgba(97, 58, 24, 0.22)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-15, -4); ctx.lineTo(15, -4); ctx.moveTo(-15, 4); ctx.lineTo(15, 4); ctx.stroke();
    ctx.strokeStyle = "#5c431f"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-1, -10); ctx.lineTo(-1, 10); ctx.stroke();
    ctx.fillStyle = tr.armed ? "#dc483f" : "#80504d"; roundRect(ctx, 4, -7, 10, 14, 2); ctx.fill(); ctx.strokeStyle = "#6e1b17"; ctx.lineWidth = 1.2; ctx.stroke();
    if (tr.armed) { ctx.fillStyle = "#fbd447"; ctx.beginPath(); ctx.arc(9, 0, 3.1, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#a16600"; ctx.lineWidth = 0.9; ctx.stroke(); }
    const wobble = tr.snapAnim > 0 ? Math.sin(tr.snapAnim * 28) * 3 : 0;
    ctx.strokeStyle = "#3f4650"; ctx.lineWidth = 2.8; ctx.lineJoin = "round"; ctx.beginPath();
    if (tr.armed) { ctx.moveTo(-2, -9); ctx.lineTo(-14, -9); ctx.lineTo(-14, 9); ctx.lineTo(-2, 9); }
    else { ctx.moveTo(-2, -9); ctx.lineTo(13 + wobble, -9); ctx.lineTo(13 + wobble, 9); ctx.lineTo(-2, 9); }
    ctx.stroke(); ctx.restore();
    if (!tr.armed) {
      ctx.save(); ctx.font = "700 9px 'Be Vietnam Pro', 'Segoe UI', sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = "rgba(130, 34, 28, 0.85)"; ctx.fillText("ĐÃ SẬP", tr.x, tr.y + 22); ctx.restore();
    }
  }

  function drawMouse(m, badgeLevel) {
    const isDown = m.state === "CAUGHT" || m.state === "TRAPPED";
    const isHiddenInNest = m.state === "HIDE_IN_NEST";
    const blink = m.invulnTimer > 0 && Math.floor(simTime * 14) % 2 === 0;
    const coat = m.coat;

    if (isHiddenInNest) {
      // Mouse is tucked completely INSIDE the burrow hole — render tiny subtle eyes/nose peek only!
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.translate(m.x, m.y);
      ctx.fillStyle = coat.body;
      ctx.beginPath(); ctx.arc(0, 0, 5.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffe9a8";
      ctx.beginPath(); ctx.arc(2.2, -2, 1.3, 0, Math.PI * 2); ctx.arc(2.2, 2, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      return;
    }

    ctx.save(); ctx.globalAlpha = blink ? 0.45 : isDown ? 0.65 : 1;
    ctx.beginPath(); ctx.moveTo(m.tail[0].x, m.tail[0].y);
    for (let i = 1; i < m.tail.length; i++) ctx.lineTo(m.tail[i].x, m.tail[i].y);
    ctx.strokeStyle = coat.tail; ctx.lineWidth = 3.2; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke();
    ctx.strokeStyle = "rgba(155, 86, 92, 0.45)"; ctx.lineWidth = 0.8; ctx.stroke(); ctx.restore();

    ctx.save(); ctx.translate(m.x, m.y);
    // Subtle colored role aura ring under each mouse
    if (!isDown) {
      ctx.beginPath(); ctx.arc(0, 0, 15.5, 0, Math.PI * 2);
      ctx.strokeStyle = m.role.color; ctx.globalAlpha = 0.34; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.globalAlpha = 1;
    }

    ctx.rotate(m.angle);
    const sc = m.popScale * (m.sneaking ? 0.94 : 1.0);
    ctx.scale(sc, sc);
    ctx.globalAlpha = blink ? 0.5 : 1;

    ctx.fillStyle = "rgba(42, 24, 12, 0.28)"; ctx.beginPath(); ctx.ellipse(0, 2, 14, 9.5, 0, 0, Math.PI * 2); ctx.fill();
    if (m.sneaking && !isDown) {
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.strokeStyle = "rgba(46, 134, 88, 0.35)";
      ctx.setLineDash([3, 3]); ctx.lineWidth = 1.4; ctx.stroke(); ctx.setLineDash([]);
    }

    const footSwing = Math.sin(m.walkPhase) * 3.5;
    ctx.fillStyle = "#e4a4a8"; ctx.beginPath();
    ctx.ellipse(5 + footSwing, -7.5, 3.2, 2, 0, 0, Math.PI * 2); ctx.ellipse(5 - footSwing, 7.5, 3.2, 2, 0, 0, Math.PI * 2);
    ctx.ellipse(-6 - footSwing, -7, 3.2, 2.2, 0, 0, Math.PI * 2); ctx.ellipse(-6 + footSwing, 7, 3.2, 2.2, 0, 0, Math.PI * 2); ctx.fill();

    ctx.beginPath(); ctx.moveTo(14, 0);
    ctx.bezierCurveTo(11, -7.5, 1, -10.5, -8, -8.5); ctx.bezierCurveTo(-14.5, -6.5, -15, 6.5, -8, 8.5); ctx.bezierCurveTo(1, 10.5, 11, 7.5, 14, 0);
    ctx.closePath(); ctx.fillStyle = isDown ? "#9d9390" : coat.body; ctx.fill(); ctx.strokeStyle = coat.stroke; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = "rgba(255, 248, 240, 0.24)"; ctx.beginPath(); ctx.ellipse(-2, -1.5, 7, 4, 0, 0, Math.PI * 2); ctx.fill();

    if (badgeLevel >= 1 && !isDown) {
      const scarfColor = badgeLevel === 3 ? "#d63c32" : badgeLevel === 2 ? "#2b9c64" : "#2e8bc0";
      ctx.strokeStyle = scarfColor; ctx.lineWidth = badgeLevel === 3 ? 3.2 : 2.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0.8, -8.3); ctx.quadraticCurveTo(2.4, 0, 0.8, 8.3); ctx.stroke();
      if (badgeLevel === 3) {
        const flutter = Math.sin(simTime * 12 + m.id) * 3;
        ctx.strokeStyle = "#f2c12e"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(-10, -10 + flutter); ctx.moveTo(0, 6); ctx.lineTo(-10, 10 - flutter); ctx.stroke();
      }
    }

    const earTilt = m.state === "FLEE" ? -3.5 : 0;
    for (const side of [-1, 1]) {
      ctx.save(); ctx.translate(3 + earTilt, side * 7.8);
      ctx.fillStyle = coat.body; ctx.strokeStyle = coat.stroke; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = coat.ear; ctx.beginPath(); ctx.arc(0.4, -side * 0.4, 3.0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }

    ctx.strokeStyle = "rgba(58, 48, 44, 0.65)"; ctx.lineWidth = 1;
    const whisk = Math.sin(simTime * 11 + m.id) * 0.8;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(11, side * 2.5); ctx.lineTo(18, side * (6.5 + whisk)); ctx.moveTo(11.5, side * 1.4); ctx.lineTo(19, side * (3 + whisk)); ctx.stroke();
    }

    if (isDown) {
      ctx.strokeStyle = "#2b1d18"; ctx.lineWidth = 1.4;
      for (const side of [-1, 1]) {
        const ex = 8, ey = side * 3.4;
        ctx.beginPath(); ctx.moveTo(ex - 1.5, ey - 1.5); ctx.lineTo(ex + 1.5, ey + 1.5); ctx.moveTo(ex + 1.5, ey - 1.5); ctx.lineTo(ex - 1.5, ey + 1.5); ctx.stroke();
      }
    } else {
      ctx.fillStyle = "#1c1715"; ctx.beginPath(); ctx.arc(8.2, -3.4, 1.85, 0, Math.PI * 2); ctx.arc(8.2, 3.4, 1.85, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(8.8, -3.9, 0.65, 0, Math.PI * 2); ctx.arc(8.8, 2.9, 0.65, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#ee8592"; ctx.beginPath(); ctx.arc(14.1, 0, 2.1, 0, Math.PI * 2); ctx.fill();
    if (m.carrying) { ctx.save(); ctx.translate(18, 0); ctx.rotate(Math.sin(m.walkPhase) * 0.12); drawMiniCheese(ctx, 0.52); ctx.restore(); }
    ctx.restore();

    // Crisp compact role tag above each mouse!
    if (options.roles && !isDown) {
      ctx.save();
      const tagY = m.y - 22;
      ctx.font = "700 9.5px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
      const tw = ctx.measureText(m.role.label).width + 8;
      ctx.fillStyle = "rgba(255, 250, 240, 0.88)";
      roundRect(ctx, m.x - tw * 0.5, tagY - 7, tw, 13.5, 6);
      ctx.fill();
      ctx.strokeStyle = m.role.color;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = m.role.color;
      ctx.fillText(m.role.label, m.x, tagY);
      ctx.restore();
    }

    if (isDown) {
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const a = simTime * 6 + (i * Math.PI * 2) / 3;
        ctx.fillStyle = "#ffd647"; ctx.beginPath(); ctx.arc(m.x + Math.cos(a) * 14, m.y - 16 + Math.sin(a) * 5, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    if (m.state === "FLEE" && !isDown) {
      ctx.save(); ctx.fillStyle = "#6cc4ff"; ctx.strokeStyle = "#1d6fa3"; ctx.lineWidth = 1;
      const sx = m.x + 12, sy = m.y - 16 + Math.sin(simTime * 16) * 2;
      ctx.beginPath(); ctx.moveTo(sx, sy - 5); ctx.quadraticCurveTo(sx + 4, sy + 1, sx, sy + 4); ctx.quadraticCurveTo(sx - 4, sy + 1, sx, sy - 5);
      ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }

  function drawCat(cat, badgeLevel = 0) {
    const coat = cat.coat, breath = 1 + Math.sin(cat.breathPhase) * 0.028;
    ctx.save(); ctx.translate(cat.x, cat.y);
    ctx.fillStyle = "rgba(42, 24, 12, 0.28)"; ctx.beginPath(); ctx.ellipse(2, 4, 21, 16, cat.angle, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(cat.angle); ctx.scale(cat.popScale * breath, cat.popScale * (2 - breath));

    const tailSpeed = cat.state === "CHASE" ? 12 : cat.state === "SUSPICIOUS" ? 6 : 2.8;
    const tailWag = Math.sin(simTime * tailSpeed + cat.id) * (cat.state === "CHASE" ? 12 : 8);
    ctx.save(); ctx.beginPath(); ctx.moveTo(-15, 0); ctx.bezierCurveTo(-24, tailWag * 0.6, -30, -tailWag * 0.5, -35, tailWag);
    ctx.strokeStyle = "#4d3221"; ctx.lineWidth = 9.5; ctx.lineCap = "round"; ctx.stroke();
    ctx.strokeStyle = coat.pattern === "calico" ? coat.accent : coat.body; ctx.lineWidth = 6.5; ctx.stroke();
    ctx.fillStyle = coat.tailTip; ctx.beginPath(); ctx.arc(-35, tailWag, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    const swing = cat.state === "GUARD_NEST" ? Math.sin(cat.swipeCount * 3) * 8 : Math.sin(cat.walkPhase) * 4.5;
    ctx.fillStyle = coat.pattern === "tuxedo" ? coat.light : coat.body; ctx.strokeStyle = "#4b3222"; ctx.lineWidth = 1.4;
    for (const [px, py] of [[11 + swing, -12], [11 - swing, 12], [-9 - swing, -12.5], [-9 + swing, 12.5]]) {
      ctx.beginPath(); ctx.ellipse(px, py, 5.2, 3.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.beginPath(); ctx.ellipse(-2, 0, 18.5, 14.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = coat.body; ctx.fill(); ctx.strokeStyle = "#4a3020"; ctx.lineWidth = 1.8; ctx.stroke();

    // Evolving hunter collar & bell showing cat experience!
    if (badgeLevel >= 1) {
      const colColor = badgeLevel === 3 ? "#b71c1c" : badgeLevel === 2 ? "#c78b14" : "#2563a6";
      ctx.strokeStyle = colColor;
      ctx.lineWidth = badgeLevel === 3 ? 3.8 : 3.0;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(4.2, -11.5);
      ctx.quadraticCurveTo(8.5, 0, 4.2, 11.5);
      ctx.stroke();
      if (badgeLevel >= 2) {
        ctx.fillStyle = "#ffd94a";
        ctx.strokeStyle = "#7a4f00";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(9.2, 0, badgeLevel === 3 ? 3.4 : 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    if (coat.pattern === "tabby") {
      ctx.strokeStyle = coat.dark; ctx.lineWidth = 2.6; ctx.lineCap = "round";
      for (const sx of [-11, -5, 1]) { ctx.beginPath(); ctx.moveTo(sx, -10.5); ctx.quadraticCurveTo(sx - 1.5, 0, sx, 10.5); ctx.stroke(); }
    } else if (coat.pattern === "calico") {
      ctx.fillStyle = coat.dark; ctx.beginPath(); ctx.ellipse(-9, -6, 6.5, 4.8, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = coat.accent; ctx.beginPath(); ctx.ellipse(-1, 6, 7.2, 5.2, -0.4, 0, Math.PI * 2); ctx.fill();
    } else if (coat.pattern === "tuxedo") {
      ctx.fillStyle = coat.light; ctx.beginPath(); ctx.ellipse(6, 0, 7, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    }

    ctx.save(); ctx.translate(10.5, 0);
    ctx.beginPath(); ctx.ellipse(0, 0, 10.5, 11.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = coat.body; ctx.fill(); ctx.strokeStyle = "#4a3020"; ctx.lineWidth = 1.7; ctx.stroke();
    if (coat.pattern === "calico") { ctx.fillStyle = coat.accent; ctx.beginPath(); ctx.arc(-2, -6.5, 5, 0, Math.PI * 2); ctx.fill(); }
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(2, side * 5); ctx.lineTo(-4.5, side * 13.5); ctx.lineTo(-6, side * 4.5); ctx.closePath();
      ctx.fillStyle = coat.body; ctx.fill(); ctx.strokeStyle = "#4a3020"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.2, side * 6.2); ctx.lineTo(-3.2, side * 10.8); ctx.lineTo(-4.2, side * 6); ctx.closePath();
      ctx.fillStyle = coat.ear; ctx.fill();
    }
    ctx.strokeStyle = "rgba(48, 30, 20, 0.55)"; ctx.lineWidth = 1.1;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(7.5, side * 4.2); ctx.lineTo(13, side * 9.5); ctx.moveTo(8, side * 2.5); ctx.lineTo(14.5, side * 5.2); ctx.stroke();
    }
    const angry = cat.state === "CHASE" || cat.state === "GUARD_NEST";
    for (const side of [-1, 1]) {
      const ey = side * 4.6;
      ctx.fillStyle = angry ? "#ffdf47" : coat.eye;
      ctx.beginPath(); ctx.ellipse(5.5, ey, angry ? 2.6 : 2.3, angry ? 1.8 : 2.2, side * (angry ? 0.25 : 0), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#181310"; ctx.beginPath(); ctx.ellipse(6.1, ey, angry ? 1.0 : 1.2, angry ? 1.5 : 1.2, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = coat.ear; ctx.beginPath(); ctx.arc(9.8, 0, 2.0, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); ctx.restore();

    if (cat.alert > 0.08 && cat.state !== "PATROL") {
      ctx.save(); const bx = cat.x, by = cat.y - 29;
      ctx.beginPath(); ctx.arc(bx, by, 10, 0, Math.PI * 2); ctx.fillStyle = "rgba(255, 250, 240, 0.92)"; ctx.fill();
      ctx.strokeStyle = "rgba(80, 48, 22, 0.25)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(bx, by, 10, -Math.PI * 0.5, -Math.PI * 0.5 + cat.alert * Math.PI * 2);
      ctx.strokeStyle = cat.state === "CHASE" ? "#d93c34" : "#e08716"; ctx.lineWidth = 3; ctx.stroke();
      ctx.font = "800 12px 'Be Vietnam Pro', 'Segoe UI', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = cat.state === "CHASE" ? "#c93f37" : "#b96600"; ctx.fillText(cat.state === "CHASE" ? "!" : "?", bx, by + 0.5);
      ctx.restore();
    }
  }

  function drawHoverPreview() {
    if (!pointer.inside) return;
    const { gx, gy } = pointer;
    if (!inBounds(gx, gy)) return;
    const cc = cellCenter(gx, gy);
    ctx.save();

    if (activeTool === "erase") {
      const target = findErasableAt(pointer.worldX, pointer.worldY, gx, gy);
      if (target) {
        ctx.strokeStyle = "rgba(210, 52, 44, 0.9)"; ctx.fillStyle = "rgba(210, 52, 44, 0.16)"; ctx.lineWidth = 2.4;
        if (target.kind === "wall") { roundRect(ctx, gx * TILE + 2, gy * TILE + 2, TILE - 4, TILE - 4, 6); ctx.fill(); ctx.stroke(); }
        else { ctx.beginPath(); ctx.arc(target.obj.x, target.obj.y, target.kind === "cat" ? 24 : 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      } else {
        ctx.strokeStyle = "rgba(180, 72, 64, 0.35)"; ctx.lineWidth = 1.6;
        roundRect(ctx, gx * TILE + 4, gy * TILE + 4, TILE - 8, TILE - 8, 6); ctx.stroke();
      }
      ctx.restore(); return;
    }

    const valid = canPlaceToolAt(activeTool, gx, gy);
    roundRect(ctx, gx * TILE + 2, gy * TILE + 2, TILE - 4, TILE - 4, 7);
    ctx.fillStyle = valid ? "rgba(44, 150, 86, 0.16)" : "rgba(212, 56, 46, 0.24)"; ctx.fill();
    ctx.strokeStyle = valid ? "rgba(44, 150, 86, 0.72)" : "rgba(212, 56, 46, 0.8)";
    ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);

    if (valid) {
      ctx.globalAlpha = 0.68;
      if (activeTool === "mouse") {
        const nextRole = MOUSE_ROLES[roleSpawnCursor % MOUSE_ROLES.length];
        const coat = MOUSE_COATS[(nextId - 1) % MOUSE_COATS.length];
        ctx.translate(cc.x, cc.y);
        ctx.strokeStyle = nextRole.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = coat.body; ctx.beginPath(); ctx.ellipse(0, 0, 12, 8.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = coat.ear; ctx.beginPath(); ctx.arc(3, -6.8, 3.2, 0, Math.PI * 2); ctx.arc(3, 6.8, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.95; ctx.font = "700 10px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
        ctx.textAlign = "center"; ctx.fillStyle = nextRole.color; ctx.fillText(nextRole.label, 0, -21);
      } else if (activeTool === "cheese") {
        ctx.translate(cc.x, cc.y); drawMiniCheese(ctx, 0.95);
      } else if (activeTool === "trap") {
        ctx.translate(cc.x, cc.y);
        ctx.fillStyle = "#c88d52"; roundRect(ctx, -18, -12, 36, 24, 4); ctx.fill();
        ctx.fillStyle = "#dc483f"; roundRect(ctx, 4, -7, 10, 14, 2); ctx.fill();
      } else if (activeTool === "cat") {
        const ref = mice[0] || NEST_POS;
        const p = PRESETS[presetIndex];
        const cSkills = getCatSkills();
        const previewRange = ((p.catVisionTiles || 5.5) + cSkills.visionBonusTiles) * TILE;
        const previewHalfFov = ((((p.catFovDeg || 82) * Math.PI) / 180) + cSkills.fovBonusRad) * 0.5;
        const ang = Number.isFinite(Math.atan2(ref.y - cc.y, ref.x - cc.x)) ? Math.atan2(ref.y - cc.y, ref.x - cc.x) : 0;
        ctx.beginPath(); ctx.moveTo(cc.x, cc.y); ctx.arc(cc.x, cc.y, previewRange, ang - previewHalfFov, ang + previewHalfFov); ctx.closePath();
        ctx.fillStyle = "rgba(245, 196, 72, 0.2)"; ctx.fill();
        const coat = CAT_COATS[cats.length % CAT_COATS.length];
        ctx.translate(cc.x, cc.y); ctx.rotate(ang);
        ctx.fillStyle = coat.body; ctx.beginPath(); ctx.ellipse(-2, 0, 18, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(10, 0, 10, 0, Math.PI * 2); ctx.fill();
      } else if (activeTool === "nest") {
        ctx.translate(cc.x, cc.y);
        ctx.fillStyle = "#6c4829"; ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#1e120a"; ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
      } else if (activeTool === "wall") {
        ctx.fillStyle = "#d9c6ad"; ctx.fillRect(gx * TILE + 4, gy * TILE + 4, TILE - 8, TILE - 8);
      }
    } else if (activeTool === "cat" && cats.length >= MAX_CATS) {
      ctx.globalAlpha = 0.96;
      ctx.font = "800 10px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineWidth = 3.5; ctx.strokeStyle = "rgba(255, 250, 240, 0.94)";
      ctx.strokeText(`Tối đa ${MAX_CATS} mèo`, cc.x, cc.y);
      ctx.fillStyle = "#b92f27";
      ctx.fillText(`Tối đa ${MAX_CATS} mèo`, cc.x, cc.y);
    } else if (activeTool === "nest" && nests.length >= MAX_NESTS) {
      ctx.globalAlpha = 0.96;
      ctx.font = "800 10px 'Be Vietnam Pro', 'Segoe UI', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.lineWidth = 3.5; ctx.strokeStyle = "rgba(255, 250, 240, 0.94)";
      ctx.strokeText(`Tối đa ${MAX_NESTS} ổ`, cc.x, cc.y);
      ctx.fillStyle = "#b92f27";
      ctx.fillText(`Tối đa ${MAX_NESTS} ổ`, cc.x, cc.y);
    }
    ctx.restore();
  }

  function drawParticles() {
    ctx.save();
    for (const p of particles) { ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }

  function drawPopups() {
    ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const pop of popups) {
      ctx.globalAlpha = Math.min(1, clamp(pop.life / pop.maxLife, 0, 1) * 1.45);
      ctx.font = `800 ${pop.size}px 'Be Vietnam Pro', 'Segoe UI', sans-serif`;
      ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255, 251, 240, 0.94)"; ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.restore();
  }

  // =========================================================================
  // PLACEMENT & ERASING
  // =========================================================================
  function canPlaceToolAt(tool, gx, gy) {
    if (!inBounds(gx, gy) || isBorder(gx, gy)) return false;
    if (tool === "mouse") {
      if (isWall(gx, gy)) return false;
      const cc = cellCenter(gx, gy);
      return !cats.some((c) => dist(c.x, c.y, cc.x, cc.y) < 0.72 * TILE);
    }
    if (tool === "nest") {
      if (nests.length >= MAX_NESTS || isWall(gx, gy) || isNest(gx, gy)) return false;
      if (cheeses.some((c) => c.gx === gx && c.gy === gy) || traps.some((t) => t.gx === gx && t.gy === gy)) return false;
      const cc = cellCenter(gx, gy);
      return !cats.some((c) => dist(c.x, c.y, cc.x, cc.y) < 0.85 * TILE);
    }
    if (isNest(gx, gy)) return false;
    if (tool === "wall") {
      if (isWall(gx, gy)) return false;
      if (mice.some((m) => circleIntersectsTile(m.x, m.y, MOUSE_RADIUS + 2, gx, gy))) return false;
      if (cats.some((c) => circleIntersectsTile(c.x, c.y, CAT_RADIUS + 2, gx, gy))) return false;
      return !cheeses.some((c) => c.gx === gx && c.gy === gy) && !traps.some((t) => t.gx === gx && t.gy === gy);
    }
    if (isWall(gx, gy)) return false;
    if (tool === "cheese") return !cheeses.some((c) => c.gx === gx && c.gy === gy);
    if (tool === "trap") { const ex = traps.find((t) => t.gx === gx && t.gy === gy); return !(ex && ex.armed); }
    if (tool === "cat") {
      if (cats.length >= MAX_CATS) return false;
      return !cats.some((c) => dist(c.x, c.y, (gx + 0.5) * TILE, (gy + 0.5) * TILE) < 0.72 * TILE);
    }
    return false;
  }

  function findErasableAt(wx, wy, gx, gy) {
    for (let i = mice.length - 1; i >= 0; i--) if (dist(wx, wy, mice[i].x, mice[i].y) < MOUSE_RADIUS + 11) return { kind: "mouse", index: i, obj: mice[i] };
    for (let i = cats.length - 1; i >= 0; i--) if (dist(wx, wy, cats[i].x, cats[i].y) < CAT_RADIUS + 10) return { kind: "cat", index: i, obj: cats[i] };
    for (let i = cheeses.length - 1; i >= 0; i--) if (dist(wx, wy, cheeses[i].x, cheeses[i].y) < 22) return { kind: "cheese", index: i, obj: cheeses[i] };
    for (let i = traps.length - 1; i >= 0; i--) if (dist(wx, wy, traps[i].x, traps[i].y) < 22) return { kind: "trap", index: i, obj: traps[i] };
    for (let i = nests.length - 1; i >= 0; i--) if (!nests[i].isMain && dist(wx, wy, nests[i].x, nests[i].y) < 22) return { kind: "nest", index: i, obj: nests[i] };
    if (inBounds(gx, gy) && !isBorder(gx, gy) && isWall(gx, gy)) return { kind: "wall", gx, gy };
    return null;
  }

  function applyToolAt(tool, wx, wy, gx, gy) {
    if (tool === "erase") {
      const target = findErasableAt(wx, wy, gx, gy);
      if (!target) return false;
      if (target.kind === "mouse") {
        dropCarriedCheese(target.obj);
        spawnParticles(target.obj.x, target.obj.y, 9, "#e6ddd2", 65, 0.35, 3);
        mice.splice(target.index, 1);
      } else if (target.kind === "cat") {
        spawnParticles(target.obj.x, target.obj.y, 10, "#e5d4be", 70, 0.35, 3.5);
        cats.splice(target.index, 1);
      } else if (target.kind === "cheese") {
        spawnParticles(target.obj.x, target.obj.y, 8, "#f9c938", 65, 0.32, 3);
        cheeses.splice(target.index, 1);
      } else if (target.kind === "trap") {
        spawnParticles(target.obj.x, target.obj.y, 8, "#c88d52", 65, 0.32, 3);
        colonyMemory.knownTraps.delete(target.obj.id);
        traps.splice(target.index, 1);
      } else if (target.kind === "nest") {
        spawnParticles(target.obj.x, target.obj.y, 10, "#855830", 65, 0.35, 3.5);
        for (const m of mice) if (m.targetNestId === target.obj.id) { m.targetNestId = null; m.replanTimer = 0; }
        nests.splice(target.index, 1);
      } else if (target.kind === "wall") {
        walls[idx(target.gx, target.gy)] = 0;
        const cc = cellCenter(target.gx, target.gy);
        spawnParticles(cc.x, cc.y, 8, "#d9c6ad", 60, 0.3, 3.5);
      }
      Sound.erase(); markWorldChanged(); syncHud(); return true;
    }

    if (!canPlaceToolAt(tool, gx, gy)) {
      if (tool === "cat" && cats.length >= MAX_CATS) {
        spawnPopup((gx + 0.5) * TILE, (gy + 0.5) * TILE - 18, `Tối đa ${MAX_CATS} mèo!`, "#9a2a23", 13, 0.9);
      } else if (tool === "nest" && nests.length >= MAX_NESTS) {
        spawnPopup((gx + 0.5) * TILE, (gy + 0.5) * TILE - 18, `Tối đa ${MAX_NESTS} ổ chuột!`, "#7a4920", 13, 0.9);
      }
      return false;
    }
    const cc = cellCenter(gx, gy);
    if (tool === "mouse") {
      const m = createMouse(cc.x, cc.y, isNest(gx, gy));
      mice.push(m);
      spawnParticles(cc.x, cc.y, 8, "#fff2db", 55, 0.32, 3);
      spawnPopup(cc.x, cc.y - 22, m.role.label, m.role.color, 12, 0.85);
      Sound.placeMouse();
    } else if (tool === "wall") {
      walls[idx(gx, gy)] = 1; spawnParticles(cc.x, cc.y, 6, "#d9c6ad", 50, 0.28, 3); Sound.placeWall();
    } else if (tool === "nest") {
      nests.push(createNest(gx, gy, false));
      spawnParticles(cc.x, cc.y, 10, "#b88b57", 65, 0.38, 3.5);
      spawnPopup(cc.x, cc.y - 24, "Ổ chuột mới!", "#5e3c1e", 12.5, 0.9);
      Sound.placeNest();
    } else if (tool === "cheese") {
      cheeses.push(createCheese(gx, gy));
      roundHadCheese = true;
      if (roundFinished) { roundFinished = false; closeSummaryModal(); }
      spawnParticles(cc.x, cc.y, 7, "#fbd043", 55, 0.32, 2.8); Sound.placeCheese();
    } else if (tool === "trap") {
      const ex = traps.find((t) => t.gx === gx && t.gy === gy);
      if (ex && !ex.armed) { ex.armed = true; ex.snapAnim = 0; ex.popScale = 1.25; colonyMemory.knownTraps.delete(ex.id); }
      else traps.push(createTrap(gx, gy));
      spawnParticles(cc.x, cc.y, 6, "#c88d52", 50, 0.28, 2.8); Sound.placeTrap();
    } else if (tool === "cat") {
      const ref = mice[0] || NEST_POS;
      const dir = Math.atan2(ref.y - cc.y, ref.x - cc.x);
      cats.push(createCat(gx, gy, Number.isFinite(dir) ? dir : 0));
      spawnParticles(cc.x, cc.y, 9, "#f7e6ce", 65, 0.35, 3.5); Sound.placeCat();
    }
    markWorldChanged(); syncHud(); return true;
  }

  // =========================================================================
  // UI SYNCHRONIZATION
  // =========================================================================
  function syncMemoryUI() {
    const s = getMemorySkills();
    const cs = getCatSkills();
    const cPct = Math.round(s.caution * 100), tPct = Math.round(s.trapSense * 100), stPct = Math.round(s.stealth * 100);
    lessonCountEl.textContent = s.total;
    catLessonCountEl.textContent = cs.total;
    lessonTierEl.textContent = s.tier;
    skillCautionPctEl.textContent = cPct + "%"; skillCautionBarEl.style.width = cPct + "%";
    skillTrapPctEl.textContent = tPct + "%"; skillTrapBarEl.style.width = tPct + "%";
    skillStealthPctEl.textContent = stPct + "%"; skillStealthBarEl.style.width = stPct + "%";
    const roleTxt = MOUSE_ROLES.map((r) => `${r.label} ${Math.round(getRoleMastery(r.id).pct * 100)}%`).join(" · ");
    lessonSummaryEl.textContent = `${s.c} lần mèo tóm · ${s.t} lần sập bẫy · ${colonyMemory.memorySpots.length} điểm nhớ | ${roleTxt}`;

    const cvPct = Math.round(cs.vision * 100), chPct = Math.round(cs.chase * 100), ctPct = Math.round(cs.counter * 100);
    catLessonTierEl.textContent = cs.tier;
    catSkillVisionPctEl.textContent = cvPct + "%"; catSkillVisionBarEl.style.width = cvPct + "%";
    catSkillChasePctEl.textContent = chPct + "%"; catSkillChaseBarEl.style.width = chPct + "%";
    catSkillCounterPctEl.textContent = ctPct + "%"; catSkillCounterBarEl.style.width = ctPct + "%";
    catLessonSummaryEl.textContent = `${cs.e} chuột thoát · ${cs.s} mất phô mai · ${cs.d} bị dụ · ${catMemory.hotspots.length} điểm canh`;
  }

  function syncHud() {
    scoreDeliveredEl.textContent = stats.delivered;
    scoreCaughtEl.textContent = stats.caught;
    countMiceEl.textContent = mice.length;
    countCatsEl.textContent = cats.length;
    countCheeseEl.textContent = cheeses.length + mice.filter((m) => m.carrying).length;
    countTrapsEl.textContent = traps.filter((t) => t.armed).length;

    if (roundFinished) {
      hintBanner.textContent = autoPlay
        ? `Hoàn thành trong ${formatTime(roundTime)}! Máy tự chuyển màn sau ${Math.ceil(Math.max(0, autoAdvanceTimer))}s...`
        : `Hoàn thành trong ${formatTime(roundTime)}! Nhấn "Chơi lại" để phá kỷ lục`;
      hintBanner.classList.remove("alert-cheese");
    } else if (autoPlay) {
      hintBanner.textContent = "Máy đang tự điều khiển • Chuột tự núp tổ gần & dụ mèo • Bấm [Máy chơi] (A) để tắt";
      hintBanner.classList.remove("alert-cheese");
    } else if (mice.length === 0) {
      hintBanner.textContent = "Chưa có chuột! Chọn [Chuột] (phím 1) rồi click lên sàn để thả chuột";
      hintBanner.classList.add("alert-cheese");
    } else if (cheeses.length === 0 && !mice.some((m) => m.carrying) && !options.autoCheese) {
      hintBanner.textContent = "Chưa có phô mai! Chọn [Phô mai] (phím 3) rồi click lên sàn để bắt đầu";
      hintBanner.classList.add("alert-cheese");
    } else {
      hintBanner.textContent = "Đàn chuột tự tách hướng & phối hợp chiến thuật • Lấy hết phô mai sẽ dừng & tổng kết";
      hintBanner.classList.remove("alert-cheese");
    }
  }

  let lastBadgeKey = "";
  function updateStatusUI() {
    let label = "Đang tìm phô mai", cls = "state-calm";
    if (roundFinished) { label = "Hoàn thành!"; cls = "state-carry"; }
    else if (mice.length === 0) { label = "Chưa có chuột"; cls = "state-idle"; }
    else {
      const trapped = mice.filter((m) => m.state === "TRAPPED").length;
      const caught = mice.filter((m) => m.state === "CAUGHT").length;
      const fleeing = mice.filter((m) => m.state === "FLEE").length;
      const decoying = mice.filter((m) => m.state === "DECOY").length;
      const carrying = mice.filter((m) => m.carrying).length;
      const hidingInNest = mice.filter((m) => m.state === "HIDE_IN_NEST").length;
      const hiding = mice.filter((m) => m.state === "HIDE_COVER").length;
      const sneaking = mice.filter((m) => m.state === "SEEK_CHEESE" && m.sneaking).length;
      const idle = mice.filter((m) => m.state === "IDLE_NEST").length;
      if (trapped > 0) { label = trapped > 1 ? `${trapped} chuột dính bẫy!` : "Dính bẫy chuột!"; cls = "state-danger"; }
      else if (caught > 0) { label = caught > 1 ? `${caught} chuột bị tóm!` : "Bị mèo tóm!"; cls = "state-danger"; }
      else if (fleeing > 0) { label = fleeing > 1 ? `${fleeing} chuột bị đuổi!` : "Bị phát hiện! Chạy!"; cls = "state-danger"; }
      else if (decoying > 0) { label = decoying > 1 ? `${decoying} chuột dụ mèo!` : "Đang dụ mèo!"; cls = "state-carry"; }
      else if (carrying > 0) { label = carrying > 1 ? `${carrying} chuột mang phô mai!` : "Đang mang phô mai!"; cls = "state-carry"; }
      else if (hidingInNest > 0) { label = hidingInNest > 1 ? `${hidingInNest} chuột núp trong tổ` : "Đang núp trong tổ"; cls = "state-calm"; }
      else if (hiding > 0) { label = hiding > 1 ? `${hiding} chuột lẩn trốn` : "Đang lẩn trốn"; cls = "state-carry"; }
      else if (sneaking > 0) { label = sneaking > 1 ? `${sneaking} chuột rón rén` : "Đang rón rén"; cls = "state-calm"; }
      else if (idle === mice.length) { label = cheeses.length === 0 ? "Đợi phô mai..." : "Nghỉ trong tổ"; cls = "state-idle"; }
      else if (mice.length > 1) { label = `${mice.length} chuột tách hướng`; cls = "state-calm"; }
    }
    const key = label + "|" + cls;
    if (key !== lastBadgeKey) { lastBadgeKey = key; stateBadge.textContent = label; stateBadge.className = "state-badge " + cls; }
  }

  function selectTool(tool) {
    activeTool = tool;
    for (const btn of toolBtns) btn.classList.toggle("active", btn.dataset.tool === tool);
    canvas.classList.toggle("cursor-erase", tool === "erase");
  }
  function togglePause() { setPaused(!paused); }
  function cycleSpeed() { speedIndex = (speedIndex + 1) % SPEEDS.length; speedLabel.textContent = SPEEDS[speedIndex] + "×"; }

  // =========================================================================
  // EVENT LISTENERS
  // =========================================================================
  function openHelpModal() {
    helpBackdrop.classList.remove("hidden");
  }
  function closeHelpModal() {
    helpBackdrop.classList.add("hidden");
  }
  function syncAudioUI() {
    const on = Sound.isEnabled();
    iconAudioOn.classList.toggle("hidden", !on);
    iconAudioOff.classList.toggle("hidden", on);
    optMusic.checked = Sound.isMusicOn();
    optSfx.checked = Sound.isSfxOn();
    const vPct = Math.round(Sound.getVolume() * 100);
    optVolume.value = String(vPct);
    optVolumeVal.textContent = vPct + "%";
  }

  for (const btn of toolBtns) btn.addEventListener("click", () => { Sound.unlock(); Sound.uiClick(); selectTool(btn.dataset.tool); });
  btnPlayPause.addEventListener("click", () => { Sound.unlock(); Sound.uiClick(); togglePause(); });
  btnAutoPlay.addEventListener("click", () => { Sound.unlock(); Sound.uiClick(); toggleAutoPlay(); });
  btnSpeed.addEventListener("click", () => { Sound.unlock(); Sound.uiClick(); cycleSpeed(); });

  btnViewMenu.addEventListener("click", (e) => {
    e.stopPropagation(); lessonPopover.classList.add("hidden"); btnLessonMenu.setAttribute("aria-expanded", "false");
    btnViewMenu.setAttribute("aria-expanded", String(viewPopover.classList.toggle("hidden") === false));
  });
  btnLessonMenu.addEventListener("click", (e) => {
    e.stopPropagation(); viewPopover.classList.add("hidden"); btnViewMenu.setAttribute("aria-expanded", "false");
    syncMemoryUI();
    btnLessonMenu.setAttribute("aria-expanded", String(lessonPopover.classList.toggle("hidden") === false));
  });
  btnClearMemory.addEventListener("click", () => {
    Sound.unlock(); clearMemory(false); Sound.erase();
    spawnPopup(NEST_POS.x + 12, NEST_POS.y - 26, "Đã xóa trí nhớ chuột", "#165570", 13, 1.15);
  });
  btnClearCatMemory.addEventListener("click", () => {
    Sound.unlock(); clearCatMemory(false); Sound.erase();
    spawnPopup(WORLD_W * 0.5, TILE * 2.2, "Đã xóa kinh nghiệm mèo", "#9a2a23", 13, 1.15);
  });
  btnClearAllMemory.addEventListener("click", () => {
    Sound.unlock(); clearMemory(false); clearCatMemory(false); Sound.erase();
    spawnPopup(WORLD_W * 0.5, TILE * 2.2, "Đã xóa bài học cả hai phe", "#6b4f3a", 13, 1.15);
  });

  btnReplayKeep.addEventListener("click", () => {
    Sound.unlock();
    roundNumber++;
    extraCatsBonus = Math.min(MAX_CATS, extraCatsBonus + 1);
    loadPreset(presetIndex, false, true);
  });
  btnNextPreset.addEventListener("click", () => {
    Sound.unlock();
    const keepMem = optKeepMemoryOnLevel.checked;
    roundNumber++;
    if (presetIndex === PRESETS.length - 1) {
      extraCatsBonus = Math.min(MAX_CATS, extraCatsBonus + 1);
    }
    loadPreset(presetIndex + 1, !keepMem, false);
  });
  btnReplayFresh.addEventListener("click", () => {
    Sound.unlock();
    roundNumber = 1;
    extraCatsBonus = 0;
    loadPreset(presetIndex, true, false);
  });
  btnCloseSummary.addEventListener("click", () => closeSummaryModal());

  viewPopover.addEventListener("click", (e) => e.stopPropagation());
  lessonPopover.addEventListener("click", (e) => e.stopPropagation());
  document.addEventListener("click", () => {
    viewPopover.classList.add("hidden"); btnViewMenu.setAttribute("aria-expanded", "false");
    lessonPopover.classList.add("hidden"); btnLessonMenu.setAttribute("aria-expanded", "false");
  });

  optVision.addEventListener("change", () => (options.vision = optVision.checked));
  optPath.addEventListener("change", () => (options.path = optPath.checked));
  optRoles.addEventListener("change", () => (options.roles = optRoles.checked));
  optMemory.addEventListener("change", () => (options.memory = optMemory.checked));
  optDanger.addEventListener("change", () => (options.danger = optDanger.checked));
  optGrid.addEventListener("change", () => (options.grid = optGrid.checked));
  optAutoCheese.addEventListener("change", () => { options.autoCheese = optAutoCheese.checked; syncHud(); });
  optMusic.addEventListener("change", () => { Sound.setMusic(optMusic.checked); syncAudioUI(); });
  optSfx.addEventListener("change", () => { Sound.setSfx(optSfx.checked); if (optSfx.checked) Sound.uiClick(); syncAudioUI(); });
  optVolume.addEventListener("input", () => { Sound.setVolume(Number(optVolume.value) / 100); syncAudioUI(); });

  btnHelp.addEventListener("click", () => { Sound.unlock(); Sound.uiClick(); openHelpModal(); });
  btnCloseHelp.addEventListener("click", () => { Sound.uiClick(); closeHelpModal(); });
  btnGotItHelp.addEventListener("click", () => { Sound.unlock(); Sound.uiClick(); closeHelpModal(); });
  btnTestSound.addEventListener("click", () => { Sound.unlock(); if (!Sound.isEnabled()) Sound.toggle(); Sound.testCombo(); syncAudioUI(); });
  helpBackdrop.addEventListener("click", (e) => { if (e.target === helpBackdrop) closeHelpModal(); });

  btnPreset.addEventListener("click", () => { Sound.unlock(); Sound.uiClick(); openLevelModal(); });
  btnCloseLevels.addEventListener("click", () => closeLevelModal());
  levelBackdrop.addEventListener("click", (e) => { if (e.target === levelBackdrop) closeLevelModal(); });
  btnOpenLevelsFromSummary.addEventListener("click", () => { Sound.unlock(); Sound.uiClick(); closeSummaryModal(); openLevelModal(); });
  btnClearExtras.addEventListener("click", () => { Sound.unlock(); clearInterior(); });
  btnReset.addEventListener("click", () => { Sound.unlock(); Sound.uiClick(); loadPreset(presetIndex, false, false); });
  btnAudio.addEventListener("click", () => {
    Sound.toggle();
    syncAudioUI();
  });

  function updatePointerCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const w = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
    pointer.worldX = w.x; pointer.worldY = w.y;
    const g = worldToGrid(w.x, w.y); pointer.gx = g.gx; pointer.gy = g.gy;
    pointer.inside = w.x >= 0 && w.x < WORLD_W && w.y >= 0 && w.y < WORLD_H;
  }

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  canvas.addEventListener("pointerdown", (e) => {
    Sound.unlock(); updatePointerCoords(e); if (!pointer.inside) return;
    canvas.setPointerCapture(e.pointerId);
    const toolToUse = e.button === 2 ? "erase" : activeTool;
    applyToolAt(toolToUse, pointer.worldX, pointer.worldY, pointer.gx, pointer.gy);
    if (toolToUse === "wall" || toolToUse === "erase") { pointer.dragging = true; pointer.dragMode = toolToUse; pointer.lastDragKey = `${pointer.gx},${pointer.gy}`; }
  });
  canvas.addEventListener("pointermove", (e) => {
    updatePointerCoords(e); if (!pointer.dragging || !pointer.inside) return;
    const key = `${pointer.gx},${pointer.gy}`;
    if (pointer.dragMode === "wall" && key !== pointer.lastDragKey) { applyToolAt("wall", pointer.worldX, pointer.worldY, pointer.gx, pointer.gy); pointer.lastDragKey = key; }
    else if (pointer.dragMode === "erase") { applyToolAt("erase", pointer.worldX, pointer.worldY, pointer.gx, pointer.gy); pointer.lastDragKey = key; }
  });
  function stopDrag(e) {
    if (pointer.dragging) { pointer.dragging = false; pointer.dragMode = null; pointer.lastDragKey = ""; }
    if (e && e.pointerId !== undefined && canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
  }
  canvas.addEventListener("pointerup", stopDrag);
  canvas.addEventListener("pointercancel", stopDrag);
  canvas.addEventListener("pointerleave", () => { pointer.inside = false; });

  window.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.key === "1") selectTool("mouse");
    else if (e.key === "2") selectTool("cat");
    else if (e.key === "3") selectTool("cheese");
    else if (e.key === "4") selectTool("trap");
    else if (e.key === "5") selectTool("wall");
    else if (e.key === "6") selectTool("nest");
    else if (e.key === "7") selectTool("erase");
    else if (e.key === " ") { e.preventDefault(); togglePause(); }
    else if (e.key === "a" || e.key === "A") toggleAutoPlay();
    else if (e.key === "l" || e.key === "L") { if (levelBackdrop.classList.contains("hidden")) openLevelModal(); else closeLevelModal(); }
    else if (e.key === "h" || e.key === "H" || e.key === "?") { if (helpBackdrop.classList.contains("hidden")) openHelpModal(); else closeHelpModal(); }
    else if (e.key === "b" || e.key === "B") { Sound.setMusic(!Sound.isMusicOn()); syncAudioUI(); }
    else if (e.key === "Escape") { closeHelpModal(); closeLevelModal(); closeSummaryModal(); }
    else if (e.key === "r" || e.key === "R") loadPreset(presetIndex, false, false);
    else if (e.key === "t" || e.key === "T") cycleSpeed();
    else if (e.key === "m" || e.key === "M") { Sound.toggle(); syncAudioUI(); }
  });
  window.addEventListener("resize", resizeCanvas);

  // =========================================================================
  // MAIN LOOP
  // =========================================================================
  let lastTs = performance.now();
  function frame(ts) {
    const rawDt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    if (!paused) {
      const scaledDt = rawDt * SPEEDS[speedIndex];
      const subSteps = scaledDt > 0.03 ? 2 : 1;
      for (let i = 0; i < subSteps; i++) stepSim(scaledDt / subSteps);
    } else if (autoPlay && roundFinished) {
      autoAdvanceTimer -= rawDt;
      syncHud();
      if (autoAdvanceTimer <= 0) {
        const keepMem = optKeepMemoryOnLevel.checked;
        roundNumber++;
        if (presetIndex === PRESETS.length - 1) extraCatsBonus = Math.min(MAX_CATS, extraCatsBonus + 1);
        loadPreset(presetIndex + 1, !keepMem, false);
      }
    }
    render();
    requestAnimationFrame(frame);
  }

  window.__SIM__ = {
    getState: () => {
      const s = getMemorySkills();
      const cs = getCatSkills();
      return {
        preset: PRESETS[presetIndex].name,
        level: PRESETS[presetIndex].level,
        roundNumber,
        extraCatsBonus,
        roundTime: Math.round(roundTime * 10) / 10,
        roundFinished,
        mice: mice.map((m) => ({ id: m.id, role: m.role.id, state: m.state, target: m.targetCheeseId, carrying: m.carrying })),
        cats: cats.length, cheeses: cheeses.length, nests: nests.length,
        trapsArmed: traps.filter((t) => t.armed).length,
        delivered: stats.delivered, caught: stats.caught,
        carrierCaught: stats.carrierCaught, decoySacrifices: stats.decoySacrifices,
        roleDelivered: { ...roleDelivered },
        paused, autoPlay, activeTool,
        memory: { totalLessons: s.total, catLessons: s.c, trapLessons: s.t, spots: colonyMemory.memorySpots.length },
        catMemory: { totalLessons: cs.total, escapes: cs.e, stolen: cs.s, decoys: cs.d, hotspots: catMemory.hotspots.length },
      };
    },
    gridInfo: () => ({ COLS, ROWS, TILE, viewScale, viewOffsetX, viewOffsetY }),
  };

  loadPersistedMemory();
  syncAudioUI();
  resizeCanvas();
  buildFloorCache();
  loadPreset(0, false, false);
  requestAnimationFrame(frame);
})();
