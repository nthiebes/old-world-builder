import { describe, expect, test } from "vitest";

import loresOfMagicWithSpells from "../assets/lores-of-magic-with-spells.json";
import spellTypes from "./spell-types.json";
import {
  advancePhase,
  createGameSession,
  getArmyCasualtySummary,
  getPhaseReminders,
  getTurnNumber,
  getUnitCasualtyPoints,
  getUnitRecordPoints,
  getVictoryPointsSummary,
  normalizeGameSession,
  parseImportedList,
  previousPhase,
  setDetachmentCount,
  setUnitStatus,
} from "./game-session";

const unit = (overrides) => ({
  id: "unit-1",
  name_en: "Test Unit",
  points: 100,
  ...overrides,
});

const gameState = (overrides) => ({
  gameType: "warhammer-battles",
  round: 1,
  activeSide: "own",
  phase: "strategy",
  finished: false,
  ...overrides,
});

describe("game types and turn flow", () => {
  test("creates a battle-march session for battle-march composition lists", () => {
    expect(
      createGameSession({ compositionRule: "battle-march" }).gameType,
    ).toBe("battle-march");
    expect(createGameSession({ compositionRule: "open-war" }).gameType).toBe(
      "warhammer-battles",
    );
  });

  test("normalizes partial or invalid sessions", () => {
    const session = normalizeGameSession(
      {
        gameType: "battle-march",
        round: 99,
        phase: "unknown",
        casualties: { own: { a: { status: "dead" } } },
      },
      {},
    );

    expect(session.round).toBe(5);
    expect(session.activeSide).toBe("own");
    expect(session.phase).toBe("strategy");
    expect(session.casualties.own.a.status).toBe("dead");
    expect(session.casualties.opponent).toEqual({});
  });

  test("numbers both players' turns through the rounds", () => {
    expect(getTurnNumber({ round: 1, activeSide: "own" })).toBe(1);
    expect(getTurnNumber({ round: 1, activeSide: "opponent" })).toBe(2);
    expect(getTurnNumber({ round: 6, activeSide: "opponent" })).toBe(12);
    expect(
      getTurnNumber({
        round: 1,
        activeSide: "opponent",
        firstSide: "opponent",
      }),
    ).toBe(1);
    expect(
      getTurnNumber({ round: 1, activeSide: "own", firstSide: "opponent" }),
    ).toBe(2);
  });

  test("advances turns in order when the opponent takes the first turn", () => {
    let state = gameState({
      firstSide: "opponent",
      activeSide: "opponent",
      phase: "strategy",
    });

    for (let i = 0; i < 4; i++) {
      state = advancePhase(state);
    }
    expect(state).toMatchObject({
      round: 1,
      activeSide: "own",
      phase: "strategy",
    });
    for (let i = 0; i < 4; i++) {
      state = advancePhase(state);
    }
    expect(state).toMatchObject({
      round: 2,
      activeSide: "opponent",
      phase: "strategy",
    });
  });

  test("advances phases and rotates turns through the rounds", () => {
    let state = gameState();

    state = advancePhase(state);
    expect(state.phase).toBe("movement");
    state = advancePhase(state);
    expect(state.phase).toBe("shooting");
    state = advancePhase(state);
    expect(state.phase).toBe("combat");
    state = advancePhase(state);
    expect(state).toMatchObject({
      round: 1,
      activeSide: "opponent",
      phase: "strategy",
      finished: false,
    });

    for (let i = 0; i < 4; i++) {
      state = advancePhase(state);
    }
    expect(state).toMatchObject({
      round: 2,
      activeSide: "own",
      phase: "strategy",
    });
  });

  test("finishes after the last opponent turn of the game", () => {
    let state = gameState({
      gameType: "battle-march",
      round: 5,
      activeSide: "opponent",
      phase: "combat",
    });

    state = advancePhase(state);
    expect(state.finished).toBe(true);
    expect(state.round).toBe(5);
    expect(state.activeSide).toBe("opponent");
    expect(previousPhase(state)).toMatchObject({
      finished: false,
      phase: "combat",
    });
  });

  test("rewinds to the previous phase and turn", () => {
    expect(previousPhase(gameState({ phase: "movement" })).phase).toBe(
      "strategy",
    );
    expect(
      previousPhase(
        gameState({ round: 2, activeSide: "own", phase: "strategy" }),
      ),
    ).toMatchObject({
      round: 1,
      activeSide: "opponent",
      phase: "combat",
    });
    expect(
      previousPhase(
        gameState({ round: 1, activeSide: "opponent", phase: "strategy" }),
      ),
    ).toMatchObject({
      round: 1,
      activeSide: "own",
      phase: "combat",
    });
    expect(previousPhase(gameState())).toMatchObject({
      round: 1,
      activeSide: "own",
      phase: "strategy",
    });
  });
});

describe("casualty points", () => {
  test("awards full points for dead or fled and half rounding up for fleeing or reduced units", () => {
    const oddUnit = unit({ id: "odd", points: 351, strength: 1 });

    expect(
      getUnitCasualtyPoints({
        unit: oddUnit,
        type: "core",
        armyComposition: "empire-of-man",
        record: { status: "dead" },
      }),
    ).toBe(351);
    expect(
      getUnitCasualtyPoints({
        unit: oddUnit,
        type: "core",
        armyComposition: "empire-of-man",
        record: { status: "fleeing" },
      }),
    ).toBe(176);
    expect(
      getUnitCasualtyPoints({
        unit: oddUnit,
        type: "core",
        armyComposition: "empire-of-man",
        record: { status: "25" },
      }),
    ).toBe(176);
    expect(
      getUnitCasualtyPoints({
        unit: oddUnit,
        type: "core",
        armyComposition: "empire-of-man",
        record: {},
      }),
    ).toBe(0);
  });

  test("includes dead detachment models in the record points", () => {
    const parent = unit({
      id: "parent",
      strength: 10,
      points: 10,
      detachments: [
        {
          id: "detachment-1",
          name_en: "Detachment",
          points: 5,
        },
      ],
    });

    expect(
      getUnitRecordPoints({
        unit: parent,
        type: "core",
        armyComposition: "empire-of-man",
        record: { detachments: { "detachment-1": 2 } },
      }),
    ).toBe(10);
  });

  test("toggles statuses and detachment counts, dropping empty records", () => {
    const record = setUnitStatus({
      record: null,
      status: "dead",
      turn: 3,
    });
    expect(record).toEqual({ status: "dead", turn: 3 });

    const withDetachment = setDetachmentCount({
      record,
      detachmentId: "det-1",
      count: 2,
      turn: 4,
    });
    expect(withDetachment).toEqual({
      status: "dead",
      turn: 4,
      detachments: { "det-1": 2 },
    });

    expect(
      setUnitStatus({ record: withDetachment, status: "dead", turn: 5 }),
    ).toEqual({ turn: 4, detachments: { "det-1": 2 } });

    expect(
      setDetachmentCount({
        record: { status: "dead", turn: 3, detachments: { "det-1": 2 } },
        detachmentId: "det-1",
        count: 0,
        turn: 4,
      }),
    ).toEqual({ status: "dead", turn: 3 });
    expect(
      setUnitStatus({
        record: { status: "dead", turn: 3 },
        status: "dead",
        turn: 4,
      }),
    ).toBeNull();
  });

  test("summarizes army casualties and groups them by turn", () => {
    const list = {
      army: "empire-of-man",
      characters: [unit({ id: "general", points: 200 })],
      core: [unit({ id: "infantry", points: 351 })],
    };
    const records = {
      general: { status: "dead", turn: 1 },
      infantry: { status: "fleeing", turn: 3 },
    };

    const summary = getArmyCasualtySummary({ list, records });
    expect(summary.total).toBe(376);
    expect(summary.byTurn).toEqual({ 1: 200, 3: 176 });
    expect(summary.units).toEqual({ general: 200, infantry: 176 });
  });
});

describe("victory points summary", () => {
  const enemyList = {
    army: "empire-of-man",
    characters: [
      unit({
        id: "general",
        points: 200,
        command: [{ name_en: "General", active: true, points: 0 }],
      }),
      unit({
        id: "bsb",
        points: 100,
        command: [
          { name_en: "Battle Standard Bearer", active: true, points: 0 },
        ],
      }),
    ],
    core: [unit({ id: "infantry", points: 351 })],
  };

  test("adds casualties, general/BSB bonuses, banners and scenario points", () => {
    const summary = getVictoryPointsSummary({
      enemyList,
      enemyRecords: {
        general: { status: "dead" },
        infantry: { status: "fleeing" },
      },
      gameType: "warhammer-battles",
      banners: 1,
      scenarioPoints: 25,
    });

    expect(summary).toMatchObject({
      total: 551,
      casualtyPoints: 376,
      generalBonus: 100,
      bsbBonus: 0,
      bannerPoints: 50,
      scenarioPoints: 25,
    });
  });

  test("uses Battle March bonuses and ignores reduced generals", () => {
    const summary = getVictoryPointsSummary({
      enemyList,
      enemyRecords: {
        general: { status: "25" },
        bsb: { status: "dead" },
        infantry: { status: "dead" },
      },
      gameType: "battle-march",
      banners: 1,
      scenarioPoints: 25,
    });

    expect(summary).toMatchObject({
      total: 626,
      casualtyPoints: 551,
      generalBonus: 0,
      bsbBonus: 25,
      bannerPoints: 25,
      scenarioPoints: 25,
    });
  });
});

describe("phase reminders", () => {
  const wizard = unit({
    id: "wizard",
    specialRules: { name_en: "Impetuous" },
    generatedSpells: {
      "battle-magic": ["oaken shield", "fireball"],
    },
    equipment: [
      { name_en: "Hand weapon", active: true },
      { name_en: "Longbow", active: true },
    ],
  });
  const secondWizard = unit({
    id: "fleeing-wizard",
    specialRules: { name_en: "Impetuous" },
    generatedSpells: {
      "battle-magic": ["oaken shield", "fireball"],
    },
    equipment: [{ name_en: "Longbow", active: true }],
  });
  const deadWizard = unit({
    id: "dead-wizard",
    specialRules: { name_en: "Impetuous" },
    generatedSpells: { "battle-magic": ["oaken shield"] },
  });
  const list = {
    army: "empire-of-man",
    characters: [wizard, secondWizard, deadWizard],
  };

  test("lists spells by the phase in which they are cast", () => {
    const strategy = getPhaseReminders({ list, phase: "strategy" });
    expect(strategy.spells.map(({ id }) => id)).toEqual(["oaken shield"]);

    const shooting = getPhaseReminders({ list, phase: "shooting" });
    expect(shooting.spells.map(({ id }) => id)).toEqual(["fireball"]);
    expect(shooting.missile.map(({ unit: u }) => u.id)).toEqual([
      "wizard",
      "fleeing-wizard",
    ]);
  });

  test("reminds about Impetuous units and fleeing units", () => {
    const casualties = {
      "fleeing-wizard": { status: "fleeing" },
      "dead-wizard": { status: "dead" },
    };
    const movement = getPhaseReminders({
      list,
      phase: "movement",
      casualties,
    });

    expect(movement.impetuous.map(({ unit: u }) => u.id)).toEqual(["wizard"]);
    expect(movement.fleeing.map(({ unit: u }) => u.id)).toEqual([
      "fleeing-wizard",
    ]);
    expect(
      getPhaseReminders({ list, phase: "strategy", casualties }).fleeing.map(
        ({ unit: u }) => u.id,
      ),
    ).toEqual(["fleeing-wizard"]);
    expect(
      getPhaseReminders({ list, phase: "shooting", casualties }).spells.map(
        ({ id }) => id,
      ),
    ).toEqual(["fireball"]);
  });
});

describe("spell types", () => {
  test("covers every selectable spell in the lores of magic data", () => {
    const missing = [];
    for (const spells of Object.values(loresOfMagicWithSpells)) {
      for (const spellId of Object.keys(spells)) {
        if (!spellTypes[spellId]) {
          missing.push(spellId);
        }
      }
    }
    expect(missing).toEqual([]);
  });
});

describe("parseImportedList", () => {
  test("accepts an exported list and rejects invalid files", () => {
    expect(
      parseImportedList(
        JSON.stringify({
          name: "Opponent",
          army: "empire-of-man",
          characters: [{ id: "a" }],
        }),
      ),
    ).toMatchObject({ name: "Opponent" });
    expect(parseImportedList("not json")).toBeNull();
    expect(parseImportedList("[]")).toBeNull();
    expect(parseImportedList(JSON.stringify({ name: "No army" }))).toBeNull();
    expect(
      parseImportedList(JSON.stringify({ army: "empire-of-man" })),
    ).toBeNull();
  });
});
