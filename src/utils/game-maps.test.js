import { describe, expect, test } from "vitest";

import { GAME_TYPES } from "./game-session";
import {
  GAME_MAPS,
  TERRAIN_TYPES,
  getDefaultMapId,
  getGameMapsForType,
  getTerrainLayoutIssues,
  resolveGameMap,
} from "./game-maps";

describe("battlefield maps", () => {
  test("gives every game type a compatible default map with a matching table", () => {
    GAME_TYPES.forEach(({ id: gameType }) => {
      const maps = getGameMapsForType(gameType);
      expect(maps.length).toBeGreaterThan(0);
      expect(getDefaultMapId(gameType)).toBe(maps[0].id);

      maps.forEach((map) => {
        expect(map.gameTypes).toContain(gameType);
        expect(map.table).toEqual(
          gameType === "battle-march"
            ? { width: 36, depth: 48 }
            : { width: 48, depth: 72 },
        );
      });
    });
  });

  test("uses unique ids and recommended terrain sizes", () => {
    const ids = GAME_MAPS.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);

    GAME_MAPS.forEach((map) => {
      const elementIds = map.elements.map(({ id }) => id);
      expect(new Set(elementIds).size).toBe(elementIds.length);

      map.elements.forEach((element) => {
        const terrain = TERRAIN_TYPES[element.type];
        expect(terrain).toBeTruthy();
        expect([element.width, element.depth].sort()).toEqual(
          [terrain.width, terrain.depth].sort(),
        );
      });
    });
  });

  test("keeps every map within the OWF terrain limits", () => {
    GAME_MAPS.forEach((map) => {
      map.gameTypes.forEach((gameType) => {
        expect(getTerrainLayoutIssues(map, gameType)).toEqual([]);
      });
    });
  });

  test("resolves missing or incompatible maps to the game type default", () => {
    expect(
      resolveGameMap("standard-open-field", "old-world-federation").id,
    ).toBe("standard-open-field");
    expect(resolveGameMap("battle-march-field", "matched-play").id).toBe(
      "standard-open-field",
    );
    expect(resolveGameMap("missing-map", "battle-march").id).toBe(
      "battle-march-field",
    );
  });

  test("reports terrain elements outside the OWF limits", () => {
    const map = {
      table: { width: 48, depth: 72 },
      elements: [
        { id: "wide", type: "hill", x: 6, y: 6, width: 13, depth: 6 },
        { id: "edge", type: "field", x: 2, y: 50, width: 6, depth: 8 },
        { id: "center", type: "ruins", x: 22, y: 34, width: 8, depth: 8 },
        { id: "near-a", type: "forest", x: 30, y: 8, width: 6, depth: 10 },
        { id: "near-b", type: "hill", x: 34, y: 20, width: 6, depth: 8 },
      ],
    };

    const codes = getTerrainLayoutIssues(map, "old-world-federation").map(
      ({ code }) => code,
    );

    expect(codes).toContain("tooWide");
    expect(codes).toContain("tooCloseToEdge");
    expect(codes).toContain("tooCloseToCenter");
    expect(codes).toContain("elementsTooClose");
  });
});
