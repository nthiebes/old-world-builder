import { matchesRestriction } from "./string";

/**
 * List building rules of the Tomb Kings dynasties. They apply on top of the
 * rules of the army composition, see `getUnitRulesByCategory`.
 *
 * characters/core/special/rare: same format as the unit rules in `rules.js`,
 *   plus `armyComposition` if the rule is limited to certain compositions
 * maxTroopTypes: maximum number of units with one of the troop types
 * mountedCharacters: mounts required for the general and/or other characters
 * upgrades: maximum number of units that can have the unit option with this ID
 */
export const dynastyRules = {
  khemri: {
    characters: [{ ids: ["tomb-king"], min: 0, max: 1 }],
    maxTroopTypes: {
      types: ["MI", "MCa", "MCr", "Be"],
      max: 1,
      points: 1000,
    },
  },
  rasetra: {
    characters: [
      { ids: ["royal-herald"], min: 1 },
      { ids: ["mortuary-priest"], min: 1, points: 1000 },
    ],
    special: [
      {
        // The Royal Host can already include any number of them
        armyComposition: ["tomb-kings-of-khemri"],
        ids: ["tomb-guard-chariots"],
        min: 0,
        max: 1,
      },
    ],
  },
  zandri: {
    core: [{ ids: ["skeleton-chariots"], min: 1, points: 1000 }],
    mountedCharacters: {
      mounts: ["Skeleton Chariot"],
      general: true,
      min: 1,
      points: 1000,
    },
  },
  lybaras: {
    core: [{ ids: ["skeleton-archers"], min: 1, points: 1000 }],
    special: [
      {
        ids: [
          "sepulchral-stalkers",
          "sepulchral-stalkers-core",
          "necropolis-knights",
        ],
        requiredByType: "all",
        min: 1,
      },
      { ids: ["necroserpents-special"], min: 0, max: 1 },
    ],
    upgrades: [{ id: "royal-archers", max: 1, notLargestUnit: true }],
  },
  quatar: {
    core: [{ ids: ["ushabti"], min: 0, max: 1 }],
    special: [{ ids: ["necroserpents-special"], min: 0, max: 1, points: 1000 }],
    rare: [{ ids: ["venerable-ushabti"], min: 0, max: 1, points: 1000 }],
  },
  bhagar: {
    core: [
      {
        // The cavalry cohort takes the place of Skeleton Horsemen in the Royal Host
        ids: ["skeleton-horsemen", "skeleton-cavalry-cohort"],
        min: 1,
        points: 1000,
      },
    ],
    mountedCharacters: {
      mounts: ["Skeletal Steed {tomb kings}", "Barded Skeletal Steed"],
      min: 1,
      points: 1000,
    },
    upgrades: [
      { id: "bhagaran-cavalry", max: 1, points: 1000 },
      { id: "bhagaran-horse-archers", max: 1, points: 1000 },
    ],
  },
};

/**
 * Gets the additional unit rules of a dynasty for an army composition and category
 */
export const getDynastyUnitRules = (dynasty, armyComposition, category) =>
  (dynastyRules[dynasty]?.[category] || []).filter((ruleUnit) =>
    matchesRestriction(ruleUnit.armyComposition, armyComposition),
  );

/**
 * Gets the dynasties that can be selected for an army composition
 */
export const getDynasties = (army, armyComposition) =>
  (army?.dynasties || []).filter((dynasty) =>
    matchesRestriction(dynasty.armyComposition, armyComposition),
  );

export const getDynastyName = ({ army, dynasty, language }) => {
  const dynastyData = army?.dynasties?.find(({ id }) => id === dynasty);

  return dynastyData?.[`name_${language}`] || dynastyData?.name_en || "";
};

/**
 * Gets the name of the dynasty in the rules index
 */
export const getDynastyRuleName = (army, dynasty) =>
  army?.dynasties?.find(({ id }) => id === dynasty)?.name_en;

/**
 * Deselects unit options that belong to another dynasty, because active
 * options cost points even if they are not shown.
 */
export const deselectDynastyOptions = (unit, dynasty) => {
  if (
    !unit.options?.some(
      (option) => option.active && !matchesRestriction(option.dynasty, dynasty),
    )
  ) {
    return unit;
  }

  return {
    ...unit,
    options: unit.options.map((option) =>
      matchesRestriction(option.dynasty, dynasty)
        ? option
        : { ...option, active: false },
    ),
  };
};
