import { getUnitPoints } from "./points";
import { resolveGameMap } from "./game-maps";
import spellTypes from "./spell-types.json";

export const UNIT_CATEGORIES = [
  { id: "characters", labelId: "editor.characters" },
  { id: "core", labelId: "editor.core" },
  { id: "special", labelId: "editor.special" },
  { id: "rare", labelId: "editor.rare" },
  { id: "allies", labelId: "editor.allies" },
  { id: "mercenaries", labelId: "editor.mercenaries" },
];

export const CASUALTY_STATUSES = ["dead", "fleeing", "25"];

export const GAME_TYPES = [
  {
    id: "warhammer-battles",
    labelId: "game.type.warhammerBattles",
    descriptionId: "game.typeDescription.warhammerBattles",
    rounds: 6,
    generalBonus: 100,
    bsbBonus: 50,
    bannerBonus: 50,
  },
  {
    id: "matched-play",
    labelId: "game.type.matchedPlay",
    descriptionId: "game.typeDescription.matchedPlay",
    rounds: 6,
    generalBonus: 100,
    bsbBonus: 50,
    bannerBonus: 50,
  },
  {
    id: "old-world-federation",
    labelId: "game.type.oldWorldFederation",
    descriptionId: "game.typeDescription.oldWorldFederation",
    rounds: 6,
    generalBonus: 100,
    bsbBonus: 50,
    bannerBonus: 50,
  },
  {
    id: "battle-march",
    labelId: "game.type.battleMarch",
    descriptionId: "game.typeDescription.battleMarch",
    rounds: 5,
    generalBonus: 50,
    bsbBonus: 25,
    bannerBonus: 25,
  },
];

export const OWF_TOURNAMENT_TABLES = {
  "old-world-federation": [
    { id: "draw", minDelta: 0, maxDelta: 300, winnerTP: 3, loserTP: 3 },
    { id: "minor", minDelta: 301, maxDelta: 750, winnerTP: 4, loserTP: 2 },
    {
      id: "resounding",
      minDelta: 751,
      maxDelta: 1400,
      winnerTP: 5,
      loserTP: 1,
    },
    {
      id: "crushing",
      minDelta: 1401,
      maxDelta: Infinity,
      winnerTP: 6,
      loserTP: 0,
    },
  ],
  "battle-march": [
    { id: "draw", minDelta: 0, maxDelta: 100, winnerTP: 3, loserTP: 3 },
    { id: "minor", minDelta: 101, maxDelta: 300, winnerTP: 4, loserTP: 2 },
    {
      id: "resounding",
      minDelta: 301,
      maxDelta: 750,
      winnerTP: 5,
      loserTP: 1,
    },
    {
      id: "crushing",
      minDelta: 751,
      maxDelta: Infinity,
      winnerTP: 6,
      loserTP: 0,
    },
  ],
};

export const getOwfTournamentResult = ({ gameType, difference = 0 }) => {
  const table = OWF_TOURNAMENT_TABLES[gameType];
  if (!table) {
    return null;
  }

  const delta = Math.abs(Number(difference) || 0);
  const band =
    table.find(({ maxDelta }) => delta <= maxDelta) || table[table.length - 1];
  const draw = band.id === "draw";
  const ownWon = Number(difference) > 0;

  return {
    id: band.id,
    labelId: `game.owf.result.${band.id}`,
    delta,
    winner: draw ? null : ownWon ? "own" : "opponent",
    ownTP: draw ? band.winnerTP : ownWon ? band.winnerTP : band.loserTP,
    opponentTP: draw ? band.loserTP : ownWon ? band.loserTP : band.winnerTP,
    winnerTP: band.winnerTP,
    loserTP: band.loserTP,
  };
};

export const PHASES = [
  {
    id: "strategy",
    labelId: "game.phase.strategy",
    stepIds: [
      "game.step.startOfTurn",
      "game.step.command",
      "game.step.conjuration",
      "game.step.rallyFleeing",
    ],
  },
  {
    id: "movement",
    labelId: "game.phase.movement",
    stepIds: [
      "game.step.declareCharges",
      "game.step.chargeMoves",
      "game.step.compulsoryMoves",
      "game.step.remainingMoves",
    ],
  },
  {
    id: "shooting",
    labelId: "game.phase.shooting",
    stepIds: [
      "game.step.shootingChoose",
      "game.step.shootingHit",
      "game.step.shootingWound",
      "game.step.shootingCasualties",
    ],
  },
  {
    id: "combat",
    labelId: "game.phase.combat",
    stepIds: [
      "game.step.combatFight",
      "game.step.combatResult",
      "game.step.breakTest",
      "game.step.followUp",
    ],
  },
];

const SPELL_TYPES_BY_PHASE = {
  strategy: ["Enchantment", "Hex"],
  movement: ["Conveyance"],
  shooting: ["Magic Missile", "Magical Vortex"],
  combat: ["Assailment"],
};

const MISSILE_WEAPON_RE =
  /\b(bow|crossbow|handgun|pistol|javelin|sling|throwing|blunderbuss|drakegun|clattergun|repeater|bolt thrower|stone thrower|cannon|mortar|volley gun|rocket battery|warpfire|ratling|jezzail|flame|crane gun|steam gun|leadbelcher gun|brimstone gun|shortbow|longbow|handbow|arbalest|long rifle|blowpipe|screaming skull|doom diver|rock lobber|harpoon|balefire|torrent)\b/i;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const getGameType = (id) =>
  GAME_TYPES.find((gameType) => gameType.id === id) || GAME_TYPES[0];

export const getListArmyComposition = (list) =>
  list?.armyComposition || list?.army;

export const getListUnits = (list) =>
  UNIT_CATEGORIES.flatMap(({ id: type }) =>
    (list?.[type] || []).map((unit) => ({ type, unit })),
  );

export const createGameSession = (list, options = {}) => {
  const gameType = getGameType(
    options.gameType ||
      (list?.compositionRule === "battle-march"
        ? "battle-march"
        : "warhammer-battles"),
  ).id;

  return {
    gameType,
    mapId: resolveGameMap(options.mapId, gameType).id,
    round: 1,
    activeSide: "own",
    firstSide: "own",
    phase: "strategy",
    finished: false,
    casualties: { own: {}, opponent: {} },
    banners: { own: 0, opponent: 0 },
    scenarioPoints: { own: 0, opponent: 0 },
    opponentList: null,
    history: [],
  };
};

export const MAX_HISTORY_ENTRIES = 50;

export const normalizeGameSession = (session, list) => {
  const defaults = createGameSession(list);

  if (!session || typeof session !== "object") {
    return defaults;
  }

  const gameType = getGameType(session.gameType).id;
  const rounds = getGameType(gameType).rounds;

  return {
    ...defaults,
    ...session,
    gameType,
    mapId: resolveGameMap(session.mapId, gameType).id,
    round: clamp(Number(session.round) || 1, 1, rounds),
    activeSide: session.activeSide === "opponent" ? "opponent" : "own",
    firstSide: session.firstSide === "opponent" ? "opponent" : "own",
    phase: PHASES.some(({ id }) => id === session.phase)
      ? session.phase
      : "strategy",
    finished: Boolean(session.finished),
    casualties: {
      own: session.casualties?.own || {},
      opponent: session.casualties?.opponent || {},
    },
    banners: {
      own: Number(session.banners?.own) || 0,
      opponent: Number(session.banners?.opponent) || 0,
    },
    scenarioPoints: {
      own: Number(session.scenarioPoints?.own) || 0,
      opponent: Number(session.scenarioPoints?.opponent) || 0,
    },
    opponentList:
      session.opponentList && typeof session.opponentList === "object"
        ? session.opponentList
        : null,
    history: Array.isArray(session.history)
      ? session.history
          .filter(
            (entry) =>
              entry &&
              typeof entry === "object" &&
              entry.snapshot &&
              typeof entry.snapshot === "object",
          )
          .slice(-MAX_HISTORY_ENTRIES)
      : [],
  };
};

const cloneGameSnapshot = (session) => ({
  gameType: session.gameType,
  mapId: session.mapId,
  round: session.round,
  activeSide: session.activeSide,
  firstSide: session.firstSide,
  phase: session.phase,
  finished: session.finished,
  casualties: {
    own: { ...(session.casualties?.own || {}) },
    opponent: { ...(session.casualties?.opponent || {}) },
  },
  banners: { ...(session.banners || {}) },
  scenarioPoints: { ...(session.scenarioPoints || {}) },
});

export const createHistoryEntry = ({
  session,
  context = session,
  labelId,
  labelValues = {},
  timestamp = new Date().toISOString(),
  includeOpponentList = false,
}) => {
  const entry = {
    timestamp,
    labelId,
    labelValues,
    round: context.round,
    activeSide: context.activeSide,
    phase: context.phase,
    snapshot: cloneGameSnapshot(session),
  };

  if (includeOpponentList) {
    entry.opponentList = session.opponentList ?? null;
  }

  return entry;
};

export const withHistory = (previousSession, nextSession, historyMeta) => ({
  ...nextSession,
  history: [
    ...(previousSession.history || []),
    createHistoryEntry({
      session: previousSession,
      context: nextSession,
      ...historyMeta,
    }),
  ].slice(-MAX_HISTORY_ENTRIES),
});

const restoreSnapshot = (session, entry) => {
  const restored = {
    ...session,
    ...entry.snapshot,
    history: [],
  };

  if (Object.prototype.hasOwnProperty.call(entry, "opponentList")) {
    restored.opponentList = entry.opponentList;
  }

  return restored;
};

export const undoLastAction = (session) => {
  const history = session.history || [];
  if (!history.length) {
    return session;
  }

  const entry = history[history.length - 1];
  return {
    ...restoreSnapshot(session, entry),
    history: history.slice(0, -1),
  };
};

export const restoreHistoryEntry = (session, index) => {
  const history = session.history || [];
  const entry = history[index];
  if (!entry) {
    return session;
  }

  return {
    ...restoreSnapshot(session, entry),
    history: history.slice(0, index),
  };
};

export const parseImportedList = (text) => {
  try {
    const list = JSON.parse(text);

    if (!list || typeof list !== "object" || Array.isArray(list)) {
      return null;
    }
    if (!list.army && !list.armyComposition) {
      return null;
    }
    if (
      !UNIT_CATEGORIES.some(
        ({ id }) => Array.isArray(list[id]) && list[id].length > 0,
      )
    ) {
      return null;
    }

    return list;
  } catch {
    return null;
  }
};

export const getTurnNumber = ({ round, activeSide, firstSide = "own" }) =>
  (round - 1) * 2 + (activeSide === firstSide ? 1 : 2);

export const getTotalTurns = (gameType) => getGameType(gameType).rounds * 2;

export const advancePhase = (state) => {
  const gameType = getGameType(state.gameType);
  const phaseIndex = PHASES.findIndex(({ id }) => id === state.phase);

  if (state.finished) {
    return state;
  }

  if (phaseIndex < PHASES.length - 1) {
    return {
      ...state,
      phase: PHASES[phaseIndex + 1].id,
      finished: false,
    };
  }

  const firstSide = state.firstSide === "opponent" ? "opponent" : "own";
  const nextSide = state.activeSide === "own" ? "opponent" : "own";
  const nextRound = nextSide === firstSide ? state.round + 1 : state.round;

  if (nextRound > gameType.rounds) {
    return {
      ...state,
      round: state.round,
      activeSide: state.activeSide,
      phase: "combat",
      finished: true,
    };
  }

  return {
    ...state,
    round: nextRound,
    activeSide: nextSide,
    phase: "strategy",
    finished: false,
  };
};

export const previousPhase = (state) => {
  if (state.finished) {
    return { ...state, finished: false };
  }

  const phaseIndex = PHASES.findIndex(({ id }) => id === state.phase);

  if (phaseIndex > 0) {
    return { ...state, phase: PHASES[phaseIndex - 1].id };
  }

  const firstSide = state.firstSide === "opponent" ? "opponent" : "own";
  const previousSide = state.activeSide === "own" ? "opponent" : "own";

  if (state.activeSide === firstSide) {
    if (state.round === 1) {
      return state;
    }

    return {
      ...state,
      round: state.round - 1,
      activeSide: previousSide,
      phase: "combat",
    };
  }

  return {
    ...state,
    activeSide: previousSide,
    phase: "combat",
  };
};

export const setUnitStatus = ({ record, status, turn }) => {
  const next = { ...(record || {}) };

  if (!status || next.status === status) {
    delete next.status;
  } else {
    next.status = status;
    next.turn = turn;
  }

  if (
    !next.status &&
    (!next.detachments || Object.keys(next.detachments).length === 0)
  ) {
    return null;
  }

  return next;
};

export const getSectionStatusCounts = ({ list, type, records = {} }) => {
  const counts = { total: 0, alive: 0, reduced: 0, fleeing: 0, dead: 0 };

  for (const unit of list?.[type] || []) {
    counts.total += 1;
    const status = records?.[unit.id]?.status;

    if (status === "dead") {
      counts.dead += 1;
    } else if (status === "fleeing") {
      counts.fleeing += 1;
    } else if (status === "25") {
      counts.reduced += 1;
    } else {
      counts.alive += 1;
    }
  }

  return counts;
};

export const getRoundFromTurn = (turn) =>
  Math.max(1, Math.ceil(Number(turn) / 2));

export const getCasualtyPointsForRound = (byTurn = {}, round) =>
  Object.entries(byTurn).reduce(
    (total, [turn, points]) =>
      getRoundFromTurn(turn) === round ? total + points : total,
    0,
  );

export const setDetachmentCount = ({ record, detachmentId, count, turn }) => {
  const next = {
    ...(record || {}),
    detachments: { ...(record?.detachments || {}) },
  };
  const numericCount = Number(count) || 0;

  if (numericCount > 0) {
    next.detachments[detachmentId] = numericCount;
    next.turn = turn;
  } else {
    delete next.detachments[detachmentId];
  }

  if (Object.keys(next.detachments).length === 0) {
    delete next.detachments;
  }
  if (!next.status && !next.detachments) {
    return null;
  }

  return next;
};

export const getUnitCasualtyPoints = ({
  unit,
  type,
  armyComposition,
  record,
}) => {
  if (!unit || !record?.status) {
    return 0;
  }

  const fullPoints = getUnitPoints(
    { ...unit, type },
    { noDetachments: true, armyComposition },
  );

  if (record.status === "dead") {
    return fullPoints;
  }
  if (record.status === "fleeing" || record.status === "25") {
    return Math.ceil(fullPoints / 2);
  }

  return 0;
};

const getDetachmentPoints = ({ detachment, count, type, armyComposition }) => {
  if (!count) {
    return 0;
  }

  return (
    count *
    getUnitPoints({ ...detachment, strength: 1, type }, { armyComposition })
  );
};

export const getUnitRecordPoints = ({
  unit,
  type,
  armyComposition,
  record,
}) => {
  if (!unit || !record) {
    return 0;
  }

  let points = getUnitCasualtyPoints({
    unit,
    type,
    armyComposition,
    record,
  });

  for (const detachment of unit.detachments || []) {
    points += getDetachmentPoints({
      detachment,
      count: record.detachments?.[detachment.id],
      type,
      armyComposition,
    });
  }

  return points;
};

export const getArmyCasualtySummary = ({ list, records = {} }) => {
  const armyComposition = getListArmyComposition(list);
  const summary = { total: 0, byTurn: {}, units: {} };

  for (const { type, unit } of getListUnits(list)) {
    const record = records[unit.id];

    if (!record) {
      continue;
    }

    const points = getUnitRecordPoints({
      unit,
      type,
      armyComposition,
      record,
    });

    if (!points) {
      continue;
    }

    summary.units[unit.id] = points;
    summary.total += points;
    if (record.turn) {
      summary.byTurn[record.turn] = (summary.byTurn[record.turn] || 0) + points;
    }
  }

  return summary;
};

export const isGeneralUnit = (unit) =>
  Boolean(
    unit?.command?.some(
      ({ active, name_en }) => active && name_en === "General",
    ),
  );

export const isBSBUnit = (unit) =>
  Boolean(
    unit?.command?.some(
      ({ active, name_en }) => active && name_en === "Battle Standard Bearer",
    ),
  );

const unitFell = (unit, records) => {
  const status = records?.[unit.id]?.status;
  return status === "dead" || status === "fleeing";
};

export const getVictoryPointsSummary = ({
  enemyList,
  enemyRecords = {},
  gameType,
  banners = 0,
  scenarioPoints = 0,
}) => {
  const gameTypeData = getGameType(gameType);
  const casualties = enemyList
    ? getArmyCasualtySummary({ list: enemyList, records: enemyRecords })
    : { total: 0, byTurn: {} };
  let generalBonus = 0;
  let bsbBonus = 0;

  if (enemyList) {
    const units = getListUnits(enemyList);
    if (
      units.some(
        ({ unit }) => isGeneralUnit(unit) && unitFell(unit, enemyRecords),
      )
    ) {
      generalBonus = gameTypeData.generalBonus;
    }
    if (
      units.some(({ unit }) => isBSBUnit(unit) && unitFell(unit, enemyRecords))
    ) {
      bsbBonus = gameTypeData.bsbBonus;
    }
  }

  const bannerPoints = (Number(banners) || 0) * gameTypeData.bannerBonus;
  const scenario = Number(scenarioPoints) || 0;

  return {
    total: casualties.total + generalBonus + bsbBonus + bannerPoints + scenario,
    casualtyPoints: casualties.total,
    casualtyByTurn: casualties.byTurn,
    generalBonus,
    bsbBonus,
    bannerPoints,
    scenarioPoints: scenario,
  };
};

const getSpellType = (spellId) =>
  spellTypes[spellId] || spellTypes[String(spellId).toLowerCase()];

export const getSpellMessageId = (spellId) =>
  `magic.spell.${String(spellId)
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/['’()!]/g, "")
    .replace(/ /g, "-")}`;

export const getUnitSelectedSpells = (unit) => {
  if (!unit?.generatedSpells || typeof unit.generatedSpells !== "object") {
    return [];
  }

  const spells = [];
  const seen = new Set();

  for (const [loreId, spellIds] of Object.entries(unit.generatedSpells)) {
    if (!Array.isArray(spellIds)) {
      continue;
    }

    for (const id of spellIds) {
      const type = getSpellType(id);
      const key = `${loreId}:${id}`;

      if (!type || seen.has(key)) {
        continue;
      }

      seen.add(key);
      spells.push({
        id,
        loreId,
        type,
        messageId: getSpellMessageId(id),
      });
    }
  }

  return spells;
};

const getUnitSpecialRuleNames = (unit, armyComposition) => {
  const names = [];
  const addRules = (specialRules) => {
    if (specialRules?.name_en) {
      names.push(...specialRules.name_en.split(", "));
    }
  };
  const addActiveOptions = (options) => {
    for (const option of options || []) {
      if (option.active) {
        addRules(option.specialRules);
        addActiveOptions(option.options);
      }
    }
  };

  addRules(unit?.specialRules);
  addRules(unit?.armyComposition?.[armyComposition]?.specialRules);
  addActiveOptions(unit?.options);
  for (const command of unit?.command || []) {
    if (command.active) {
      addRules(command.specialRules);
      addActiveOptions(command.options);
    }
  }

  return names;
};

export const isImpetuousUnit = (unit, armyComposition) =>
  getUnitSpecialRuleNames(unit, armyComposition).includes("Impetuous");

const getUnitWeaponNames = (unit) => {
  const names = [];
  const addWeapons = (options, includeInactive = false) => {
    for (const option of options || []) {
      if (includeInactive || option.active || option.equippedDefault) {
        if (option.name_en) {
          names.push(option.name_en);
        }
        addWeapons(option.options, includeInactive);
      }
    }
  };

  addWeapons(unit?.equipment);
  addWeapons(unit?.options);
  for (const command of unit?.command || []) {
    if (command.active) {
      addWeapons(command.options);
    }
  }

  return names;
};

export const hasMissileWeapons = (unit) =>
  getUnitWeaponNames(unit).some((name) => MISSILE_WEAPON_RE.test(name));

export const getPhaseReminders = ({ list, phase, casualties = {} }) => {
  const reminders = { spells: [], impetuous: [], fleeing: [], missile: [] };

  if (!list) {
    return reminders;
  }

  const armyComposition = getListArmyComposition(list);
  const units = getListUnits(list);
  const activeUnits = units.filter(({ unit }) => {
    const status = casualties[unit.id]?.status;
    return status !== "dead" && status !== "fleeing";
  });

  const spellsById = new Map();

  for (const { unit } of activeUnits) {
    for (const spell of getUnitSelectedSpells(unit)) {
      if ((SPELL_TYPES_BY_PHASE[phase] || []).includes(spell.type)) {
        const existing = spellsById.get(spell.id);
        if (existing) {
          existing.unitIds.push(unit.id);
        } else {
          spellsById.set(spell.id, { ...spell, unitIds: [unit.id] });
        }
      }
    }
  }
  reminders.spells = Array.from(spellsById.values());

  if (phase === "movement") {
    reminders.impetuous = activeUnits
      .filter(({ unit }) => isImpetuousUnit(unit, armyComposition))
      .map(({ unit, type }) => ({ unit, type }));
  }

  if (phase === "strategy" || phase === "movement") {
    reminders.fleeing = units
      .filter(({ unit }) => casualties[unit.id]?.status === "fleeing")
      .map(({ unit, type }) => ({ unit, type }));
  }

  if (phase === "shooting") {
    reminders.missile = activeUnits
      .filter(({ unit }) => hasMissileWeapons(unit))
      .map(({ unit, type }) => ({ unit, type }));
  }

  return reminders;
};
