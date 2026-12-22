export const TABLE_SIZES = {
  standard: { width: 48, depth: 72 },
  battleMarch: { width: 36, depth: 48 },
};

export const OWF_TERRAIN_RULES = {
  maxWidth: 12,
  minWidth: 2,
  centerClearance: 9,
  battleMarchCenterClearance: 6,
  elementSeparation: 3,
  edgeClearance: 4,
};

export const TERRAIN_TYPES = {
  hill: { labelId: "game.terrain.hill", width: 6, depth: 8 },
  forest: { labelId: "game.terrain.forest", width: 6, depth: 10 },
  ruins: { labelId: "game.terrain.ruins", width: 8, depth: 8 },
  impassableLarge: {
    labelId: "game.terrain.impassableLarge",
    width: 6,
    depth: 8,
  },
  impassableSmall: {
    labelId: "game.terrain.impassableSmall",
    width: 6,
    depth: 6,
  },
  water: { labelId: "game.terrain.water", width: 6, depth: 10 },
  field: { labelId: "game.terrain.field", width: 6, depth: 8 },
};

const STANDARD_TYPES = [
  "warhammer-battles",
  "matched-play",
  "old-world-federation",
];

export const GAME_MAPS = [
  {
    id: "standard-open-field",
    nameId: "game.map.openField",
    gameTypes: STANDARD_TYPES,
    table: TABLE_SIZES.standard,
    elements: [
      { id: "forest", type: "forest", x: 6, y: 8, width: 6, depth: 10 },
      { id: "hill", type: "hill", x: 34, y: 12, width: 6, depth: 8 },
      { id: "water", type: "water", x: 4, y: 30, width: 10, depth: 6 },
      { id: "ruins", type: "ruins", x: 8, y: 50, width: 8, depth: 8 },
      { id: "field", type: "field", x: 32, y: 48, width: 6, depth: 8 },
    ],
  },
  {
    id: "standard-river-crossing",
    nameId: "game.map.riverCrossing",
    gameTypes: STANDARD_TYPES,
    table: TABLE_SIZES.standard,
    elements: [
      { id: "forest", type: "forest", x: 6, y: 10, width: 6, depth: 10 },
      { id: "water-north", type: "water", x: 28, y: 10, width: 10, depth: 6 },
      { id: "water-west", type: "water", x: 5, y: 30, width: 10, depth: 6 },
      { id: "field", type: "field", x: 34, y: 30, width: 6, depth: 8 },
      { id: "ruins", type: "ruins", x: 8, y: 48, width: 8, depth: 8 },
      { id: "hill", type: "hill", x: 30, y: 44, width: 8, depth: 6 },
      { id: "forest-south", type: "forest", x: 21, y: 50, width: 6, depth: 10 },
    ],
  },
  {
    id: "standard-hills-and-woods",
    nameId: "game.map.hillsAndWoods",
    gameTypes: STANDARD_TYPES,
    table: TABLE_SIZES.standard,
    elements: [
      { id: "hill-north", type: "hill", x: 6, y: 6, width: 8, depth: 6 },
      { id: "water", type: "water", x: 20, y: 6, width: 6, depth: 10 },
      { id: "forest-north", type: "forest", x: 36, y: 6, width: 6, depth: 10 },
      { id: "forest-south", type: "forest", x: 6, y: 50, width: 10, depth: 6 },
      { id: "ruins", type: "ruins", x: 20, y: 54, width: 8, depth: 8 },
      { id: "hill-south", type: "hill", x: 38, y: 50, width: 6, depth: 8 },
    ],
  },
  {
    id: "standard-ruined-village",
    nameId: "game.map.ruinedVillage",
    gameTypes: STANDARD_TYPES,
    table: TABLE_SIZES.standard,
    elements: [
      {
        id: "ruins-north-west",
        type: "ruins",
        x: 6,
        y: 10,
        width: 8,
        depth: 8,
      },
      {
        id: "ruins-north-east",
        type: "ruins",
        x: 32,
        y: 8,
        width: 8,
        depth: 8,
      },
      { id: "field", type: "field", x: 10, y: 21, width: 6, depth: 8 },
      { id: "water", type: "water", x: 6, y: 46, width: 10, depth: 6 },
      { id: "forest", type: "forest", x: 34, y: 44, width: 6, depth: 10 },
      { id: "ruins-south", type: "ruins", x: 20, y: 52, width: 8, depth: 8 },
    ],
  },
  {
    id: "battle-march-field",
    nameId: "game.map.marchField",
    gameTypes: ["battle-march"],
    table: TABLE_SIZES.battleMarch,
    elements: [
      { id: "forest", type: "forest", x: 4, y: 4, width: 6, depth: 10 },
      { id: "hill", type: "hill", x: 26, y: 6, width: 6, depth: 8 },
      { id: "ruins", type: "ruins", x: 4, y: 36, width: 8, depth: 8 },
      {
        id: "impassable",
        type: "impassableSmall",
        x: 15,
        y: 36,
        width: 6,
        depth: 6,
      },
      { id: "field", type: "field", x: 24, y: 34, width: 6, depth: 8 },
    ],
  },
  {
    id: "battle-march-broken-ridge",
    nameId: "game.map.brokenRidge",
    gameTypes: ["battle-march"],
    table: TABLE_SIZES.battleMarch,
    elements: [
      { id: "water", type: "water", x: 4, y: 4, width: 10, depth: 6 },
      { id: "hill", type: "hill", x: 26, y: 4, width: 6, depth: 8 },
      { id: "ruins", type: "ruins", x: 24, y: 36, width: 8, depth: 8 },
      { id: "forest", type: "forest", x: 4, y: 32, width: 6, depth: 10 },
      { id: "field", type: "field", x: 14, y: 36, width: 6, depth: 8 },
    ],
  },
];

export const getGameMapsForType = (gameType) =>
  GAME_MAPS.filter((map) => map.gameTypes.includes(gameType));

export const getGameMap = (mapId) =>
  GAME_MAPS.find((map) => map.id === mapId) || null;

export const getDefaultMapId = (gameType) =>
  getGameMapsForType(gameType)[0]?.id;

export const resolveGameMap = (mapId, gameType) => {
  const map = getGameMap(mapId);
  if (map && map.gameTypes.includes(gameType)) {
    return map;
  }
  return getGameMapsForType(gameType)[0] || GAME_MAPS[0];
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const rectGap = (startA, sizeA, startB, sizeB) =>
  Math.max(0, Math.max(startB - (startA + sizeA), startA - (startB + sizeB)));

const distanceBetweenRects = (a, b) =>
  Math.hypot(
    rectGap(a.x, a.width, b.x, b.width),
    rectGap(a.y, a.depth, b.y, b.depth),
  );

const distanceToRect = (pointX, pointY, rect) => {
  const nearestX = clamp(pointX, rect.x, rect.x + rect.width);
  const nearestY = clamp(pointY, rect.y, rect.y + rect.depth);
  return Math.hypot(pointX - nearestX, pointY - nearestY);
};

export const getCenterClearance = (gameType) =>
  gameType === "battle-march"
    ? OWF_TERRAIN_RULES.battleMarchCenterClearance
    : OWF_TERRAIN_RULES.centerClearance;

export const getTerrainLayoutIssues = (map, gameType) => {
  const issues = [];
  const rules = OWF_TERRAIN_RULES;
  const edgeClearance = rules.edgeClearance;
  const centerClearance = getCenterClearance(gameType);
  const { width: tableWidth, depth: tableDepth } = map.table;

  map.elements.forEach((element) => {
    if (Math.max(element.width, element.depth) > rules.maxWidth) {
      issues.push({ code: "tooWide", elementId: element.id });
    }
    if (Math.min(element.width, element.depth) < rules.minWidth) {
      issues.push({ code: "tooSmall", elementId: element.id });
    }
    if (
      element.x < edgeClearance ||
      element.y < edgeClearance ||
      element.x + element.width > tableWidth - edgeClearance ||
      element.y + element.depth > tableDepth - edgeClearance
    ) {
      issues.push({ code: "tooCloseToEdge", elementId: element.id });
    }
    if (
      distanceToRect(tableWidth / 2, tableDepth / 2, element) < centerClearance
    ) {
      issues.push({ code: "tooCloseToCenter", elementId: element.id });
    }
  });

  map.elements.forEach((element, index) => {
    map.elements.slice(index + 1).forEach((other) => {
      if (distanceBetweenRects(element, other) < rules.elementSeparation) {
        issues.push({
          code: "elementsTooClose",
          elementId: element.id,
          otherId: other.id,
        });
      }
    });
  });

  return issues;
};
