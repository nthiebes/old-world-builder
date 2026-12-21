import { describe, expect, test } from "vitest";

import { createGameSession } from "./game-session";
import { getBattleSummaryData, getCasualtyLines } from "./game-summary";

const unit = (overrides) => ({
  id: "unit-1",
  name_en: "Test Unit",
  points: 100,
  ...overrides,
});

describe("getBattleSummaryData", () => {
  const ownList = {
    name: "Own",
    army: "empire-of-man",
    characters: [
      unit({
        id: "general",
        name_en: "General",
        points: 200,
        command: [{ name_en: "General", active: true, points: 0 }],
      }),
    ],
    core: [unit({ id: "own-infantry", name_en: "Own Infantry", points: 300 })],
  };
  const opponentList = {
    name: "Rival",
    army: "high-elf-realms",
    core: [
      unit({ id: "enemy-infantry", name_en: "Enemy Infantry", points: 200 }),
    ],
  };

  test("builds per-round casualty points and casualty lines for both sides", () => {
    const session = {
      ...createGameSession({}),
      gameType: "warhammer-battles",
      own: undefined,
      casualties: {
        own: {
          "own-infantry": { status: "fleeing", turn: 2 },
        },
        opponent: {
          "enemy-infantry": { status: "dead", turn: 3 },
        },
      },
      banners: { own: 0, opponent: 0 },
      scenarioPoints: { own: 0, opponent: 0 },
      opponentList,
    };

    const data = getBattleSummaryData({
      list: ownList,
      session,
      language: "en",
    });

    expect(data.own.total).toBe(200);
    expect(data.opponent.total).toBe(150);
    expect(data.difference).toBe(50);
    expect(data.rounds).toHaveLength(6);
    expect(data.rounds[0]).toEqual({ round: 1, own: 0, opponent: 150 });
    expect(data.rounds[1]).toEqual({ round: 2, own: 200, opponent: 0 });
    expect(data.opponentCasualties).toEqual([
      {
        unitId: "enemy-infantry",
        type: "core",
        name: "Enemy Infantry",
        status: "dead",
        points: 200,
      },
    ]);
    expect(data.ownCasualties).toEqual([
      {
        unitId: "own-infantry",
        type: "core",
        name: "Own Infantry",
        status: "fleeing",
        points: 150,
      },
    ]);
  });

  test("returns empty casualty lines without lists or records", () => {
    expect(getCasualtyLines({ list: null, records: {} })).toEqual([]);
    const data = getBattleSummaryData({
      list: ownList,
      session: createGameSession({}),
      language: "en",
    });
    expect(data.own.total).toBe(0);
    expect(data.opponent.total).toBe(0);
    expect(data.opponentCasualties).toEqual([]);
  });
});
