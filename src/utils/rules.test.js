import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

import { getArmyData } from "./army";
import { validateList } from "./validation";

const intl = { formatMessage: ({ id }) => id };

const getMaxUnitsErrors = ({
  army,
  armyComposition,
  type,
  id,
  savedId = id,
  savedType = type,
  count,
}) => {
  const data = JSON.parse(
    readFileSync(`public/games/the-old-world/${army}.json`, "utf8"),
  );
  const unit = getArmyData({ data, armyComposition })[type].find(
    (unit) => unit.id === id,
  );
  const list = {
    army,
    armyComposition,
    points: 2000,
    characters: [],
    core: [],
    special: [],
    rare: [],
    mercenaries: [],
    allies: [],
    [savedType]: Array.from({ length: count }, (_, index) => ({
      ...unit,
      id: `${savedId}.${index}`,
    })),
  };

  return validateList({ list, language: "en", intl }).filter(
    ({ message, section }) =>
      message === "misc.error.maxUnits" && section === type,
  );
};

// Rules only apply if their IDs and category match the dataset
describe("unit limits match the datasets", () => {
  test.each([
    [
      "kingdom-of-bretonnia",
      "kingdom-of-bretonnia",
      "special",
      "battle-pilgrims-special",
      4,
    ],
    [
      "kingdom-of-bretonnia",
      "questing-host",
      "special",
      "battle-pilgrims-special",
      4,
    ],
    ["dwarfen-mountain-holds", "slayer-host", "rare", "dwarf-cart-bugman", 2],
    ["beastmen-brayherds", "wild-herd", "core", "tuskgor-chariots", 2],
    ["beastmen-brayherds", "beastmen-brayherds", "special", "cygor-special", 1],
    [
      "empire-of-man",
      "knightly-order-fiery-heart",
      "core",
      "inner-circle-knights-fiery-heart-core",
      1,
    ],
    ["wood-elf-realms", "orions-wild-hunt", "rare", "sisters-of-the-thorn", 2],
  ])("%s, %s: %s %s", (army, armyComposition, type, id, max) => {
    const unit = { army, armyComposition, type, id };

    expect(getMaxUnitsErrors({ ...unit, count: max })).toHaveLength(0);
    expect(getMaxUnitsErrors({ ...unit, count: max + 1 })).toHaveLength(1);
  });
});

describe("unit limits apply to lists saved before a dataset change", () => {
  test.each([
    [
      "kingdom-of-bretonnia",
      "kingdom-of-bretonnia",
      "special",
      "battle-pilgrims-special",
      4,
      { savedId: "battle-pilgrims" },
    ],
    [
      "kingdom-of-bretonnia",
      "questing-host",
      "special",
      "battle-pilgrims-special",
      4,
      { savedId: "battle-pilgrims" },
    ],
    [
      "beastmen-brayherds",
      "wild-herd",
      "core",
      "tuskgor-chariots",
      2,
      { savedId: "tuskgor-chariots-" },
    ],
    [
      "beastmen-brayherds",
      "beastmen-brayherds",
      "special",
      "cygor-special",
      1,
      { savedId: "cygor" },
    ],
    [
      "wood-elf-realms",
      "orions-wild-hunt",
      "rare",
      "sisters-of-the-thorn",
      2,
      { savedType: "special" },
    ],
  ])("%s, %s: %s %s", (army, armyComposition, type, id, max, saved) => {
    const unit = { army, armyComposition, type, id, ...saved };

    expect(getMaxUnitsErrors({ ...unit, count: max })).toHaveLength(0);
    expect(getMaxUnitsErrors({ ...unit, count: max + 1 })).toHaveLength(1);
  });
});
