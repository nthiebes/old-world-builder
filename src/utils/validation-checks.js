import { getGenerals } from "./army";
import { getUnitRulesByCategory } from "./rules";
import { getUnitPoints } from "./points";
import { dynastyRules } from "./dynasties";
import { equalsOrIncludes, joinWithOr, matchesRestriction } from "./string";
import { getUnitName, getUnitLeadership, getUnitRuleData } from "./unit";

const DIVIDED_MARKS = [
  "Mark of Khorne",
  "Mark of Nurgle",
  "Mark of Slaanesh",
  "Mark of Tzeentch",
];

/**
 * An army must include exactly one general.
 */
export const oneGeneral = (list) => {
  const errors = [];
  const generals = getGenerals(list);
  if (generals.length < 1) {
    errors.push({
      message: "misc.error.noGeneral",
      section: "characters",
    });
  } else if (generals.length > 1) {
    errors.push({
      message: "misc.error.multipleGenerals",
      section: "characters",
    });
  }
  return errors;
};

/**
 * An army's general must be chosen from the set of characters with the highest
 * leadership in the army, not including characters ineligible to be the
 * general like Loners.
 */
export const generalLeadership = (list) => {
  const errors = [];
  let highestLeadership = 0;
  const generals = getGenerals(list);

  if (generals.length === 1) {
    if (list?.characters?.length) {
      list.characters.forEach((unit) => {
        if (
          unit.command &&
          unit.command.find(
            (command) =>
              command.name_en === "General" &&
              (!command.armyComposition ||
                equalsOrIncludes(
                  command.armyComposition,
                  list.armyComposition,
                )),
          )
        ) {
          const leadership = getUnitLeadership({ unit, list });

          if (leadership && leadership > highestLeadership) {
            highestLeadership = leadership;
          }
        }
      });
    }
    const unitLeadership = getUnitLeadership({ unit: generals[0], list });

    if (unitLeadership && unitLeadership < highestLeadership) {
      errors.push({
        message: "misc.error.generalLeadership",
        section: "characters",
      });
    }
  }
  return errors;
};

/**
 * An army can have at most one Battle Standard Bearer.
 */
export const maxOneBSB = (list) => {
  const errors = [];
  const BSBs = list.characters?.length
    ? list.characters.filter(
        (unit) =>
          unit.command &&
          unit.command.find(
            (command) =>
              command.active &&
              command.name_en.includes("Battle Standard Bearer"),
          ),
      )
    : [];
  if (BSBs.length > 1) {
    errors.push({
      message: "misc.error.multipleBSBs",
      section: "characters",
    });
  }
  return errors;
};

/**
 * A Tomb Kings list requires a wizard character to be the army's Hierophant.
 * This Hierophant must be chosen from the highest level wizards in the army.
 * If a Tomb King with The Language of the Priests or Settra is included in the
 * army, they must be the Hierophant.
 * In Battle March Hierophants are not required if the army takes the Arch
 * Hierophant rule.
 */
export const hierophantChecks = (list) => {
  let hasArchHierophant = false
  if (list.compositionRule && list.compositionRule === "battle-march") {
    hasArchHierophant = list?.characters?.length
      ? list.characters.find(
        (unit) =>
          unit.command &&
        unit.command.find(
          (command) => 
            command.active && 
            command.name_en === "General" &&
            command.options?.find(
              (commandSubOption) => 
                commandSubOption.active && commandSubOption.name_en === "The Arch Hierophant"
            )
        )
      )
      : false;
  }

  const hierophants = list?.characters?.length
    ? list.characters.filter( 
        (unit) =>
          unit.command &&
          unit.command.find(
            (command) => command.active && command.name_en === "The Hierophant",
          ),
      )
    : [];

  if (hasArchHierophant) {
    if (hierophants.length > 0) {
      return [
        {
          message: "misc.error.multipleHierophants",
          section: "characters",
        }
      ]
    } else {
      return [];
    }
  } else if (hierophants.length < 1) {
    return [
      {
        message: "misc.error.noHierophant",
        section: "characters",
      },
    ];
  } else if (hierophants.length > 1) {
    return [
      {
        message: "misc.error.multipleHierophants",
        section: "characters",
      },
    ];
  } else {
    let highestLichePriestLevel = 0;
    if (list?.characters?.length) {
      list.characters.forEach((unit) => {
        if (
          unit.command &&
          unit.command?.find(
            (command) =>
              command.name_en === "The Hierophant" &&
              (!command.armyComposition ||
                equalsOrIncludes(
                  command.armyComposition,
                  list.armyComposition,
                )),
          )
        ) {
          // Settra and characters with the "Language of the Priests" option are always the Hierophant
          const hasLanguageOfThePriests =
            (unit.name_en === "Tomb King" || unit.name_en === "Tomb Prince") &&
            unit.command[0].options?.find(
              (option) =>
                option.name_en === "Arise!, Level 1 Wizard" && option.active,
            ) !== undefined;
          const wizardLevel =
            unit.name_en === "Settra the Imperishable" ||
            hasLanguageOfThePriests
              ? 6
              : getWizardLevels(unit).lastIndexOf(1);
          if (wizardLevel && wizardLevel > highestLichePriestLevel) {
            highestLichePriestLevel = wizardLevel;
          }
        }
      });
    }

    const hasLanguageOfThePriests =
      (hierophants[0].name_en === "Tomb King" ||
        hierophants[0].name_en === "Tomb Prince") &&
      hierophants[0].command[0].options?.find(
        (option) =>
          option.name_en === "Arise!, Level 1 Wizard" && option.active,
      ) !== undefined;
    const hierophantLevel =
      hierophants[0].name_en === "Settra the Imperishable" ||
      hasLanguageOfThePriests
        ? 6
        : getWizardLevels(hierophants[0]).lastIndexOf(1);

    if (hierophantLevel < highestLichePriestLevel) {
      return [
        {
          message: "misc.error.hierophantLevel",
          section: "characters",
        },
      ];
    } else {
      return [];
    }
  }
};

export const generalIsHierophant = (list) => {
  const errors = [];
  const generals = getGenerals(list);
  if (generals.length === 1) {
    const isHierophant = generals[0].command.find(
      (command) => command.active && command.name_en === "The Hierophant",
    );
    if (!isHierophant) {
      errors.push({
        message: "misc.error.hierophantGeneral",
        section: "characters",
      });
    }
  }
  return errors;
};

const MASTER_OF_THE_DEAD = "Master of the Dead {renegade}";

/**
 * Magic items and vampiric powers that change a character's Level of Wizardry.
 * "becomes" makes the bearer a Wizard of at least that level, "adds" raises
 * the level of a character that is already a Wizard.
 */
const WIZARD_LEVEL_ITEMS = {
  "wizarding hat": { becomes: 1 },
  "master of the black arts": { adds: 1 },
};

const getHighestWizardLevel = (unit) =>
  getWizardLevels(unit).reduce(
    (highest, count, level) => (count > 0 ? level : highest),
    0,
  );

/**
 * Level of Wizardry of a character, including the magic items and vampiric
 * powers listed in WIZARD_LEVEL_ITEMS.
 */
export const getWizardLevelWithItems = (unit) => {
  const selectedItems = (unit.items || []).flatMap((itemGroup) =>
    (itemGroup.selected || [])
      .map(
        (item) =>
          WIZARD_LEVEL_ITEMS[
            (item.name_en || "")
              .replace(/\s*\{renegade\}/g, "")
              .toLowerCase()
              .trim()
          ],
      )
      .filter(Boolean),
  );
  let level = getHighestWizardLevel(unit);

  selectedItems.forEach(({ becomes }) => {
    if (becomes) {
      level = Math.max(level, becomes);
    }
  });
  selectedItems.forEach(({ adds }) => {
    if (adds && level > 0) {
      level += adds;
    }
  });

  return level;
};

/**
 * Vampire Counts (Renegade): the army must include a Wizard as its Master of
 * the Dead, chosen from the Wizards with the highest Level of Wizardry.
 * Lists saved before the option existed are not checked until one of their
 * characters offers it.
 */
export const masterOfTheDeadChecks = (list) => {
  const characters = list?.characters || [];
  const canBeMaster = characters.some((unit) =>
    unit.command?.some((command) => command.name_en === MASTER_OF_THE_DEAD),
  );

  if (!canBeMaster) {
    return [];
  }

  const masters = characters.filter((unit) =>
    unit.command?.some(
      (command) => command.active && command.name_en === MASTER_OF_THE_DEAD,
    ),
  );

  if (masters.length < 1) {
    return [{ message: "misc.error.noMasterOfTheDead", section: "characters" }];
  }
  if (masters.length > 1) {
    return [
      {
        message: "misc.error.multipleMastersOfTheDead",
        section: "characters",
      },
    ];
  }

  const masterLevel = getWizardLevelWithItems(masters[0]);

  if (masterLevel < 1) {
    return [
      { message: "misc.error.masterOfTheDeadWizard", section: "characters" },
    ];
  }

  const highestLevel = Math.max(
    ...characters.map((unit) => getWizardLevelWithItems(unit)),
  );

  if (masterLevel < highestLevel) {
    return [
      { message: "misc.error.masterOfTheDeadLevel", section: "characters" },
    ];
  }

  return [];
};

export const generalIsWizard = (list) => {
  const errors = [];
  const generals = getGenerals(list);
  if (generals.length === 1) {
    if (getWizardLevels(generals[0]).lastIndexOf(1) < 0) {
      errors.push({
        message: "misc.error.wizardGeneral",
        section: "characters",
      });
    }
  }
  return errors;
};

/**
 * Factory function for creating validation for whether the army list has a minimum number
 * of non-character units who aren't war machines, swarms, or war beasts.
 */
export function createMinNonCharacters(minNum, notCountedTypes, errorMsg) {
  return (list) => {
    const allUnits = [
      ...(list.core || []),
      ...(list.special || []),
      ...(list.rare || []),
      ...(list.mercenaries || []),
      ...(list.allies || []),
    ];
    const count = allUnits
      .filter((unit) => unit.unitType !== "characters")
      .filter((unit) => {
        const ruleData = getUnitRuleData(unit.name_en);
        return !notCountedTypes.includes(ruleData?.troopType);
      }).length;

    if (count < minNum) {
      return [
        {
          message: errorMsg,
          section: "global",
        },
      ];
    } else {
      return [];
    }
  };
}

/**
 * Factory function for creating checks for if a single unit in the
 * target category exceeds a given point value.
 * skipNamed is for Grand Melee, where named characters are ignored
 * for these checks.
 */
export function createMaxPointsSingleUnit(
  maxPoints,
  unitCategory,
  errorMsg,
  skipNamed,
) {
  return (list) => {
    const errors = [];
    list[unitCategory] &&
      list[unitCategory].forEach((unit) => {
        if (!(!!skipNamed && unit.named)) {
          const unitPoints = getUnitPoints(
            { ...unit, type: unitCategory },
            {
              armyComposition: list.armyComposition || list.army,
            },
          );
          if (unitPoints > maxPoints) {
            errors.push({
              message: errorMsg,
              section: unitCategory,
            });
          }
        }
      });
    return errors;
  };
}

/**
 * In Grand Melee, an army can only have 1 level 3 wizard per 1000 points,
 * and 1 level 4 wizard per 2000 points. Named characters are ignored.
 */
export const grandMeleeWizardLimits = (list) => {
  const errors = [];
  const level3Max = Math.floor(list.points / 1000);
  const level4Max = Math.floor(list.points / 2000);
  let characterWizards = [0, 0, 0, 0, 0];
  let specialWizards = [0, 0, 0, 0, 0];
  let rareWizards = [0, 0, 0, 0, 0];
  let totalWizards = [0, 0, 0, 0, 0];

  list?.characters &&
    list.characters.forEach((unit) => {
      if (!unit.named) {
        getWizardLevels(unit).forEach((numberAtThisLevel, level) => {
          characterWizards[level] += numberAtThisLevel;
          totalWizards[level] += numberAtThisLevel;
        });
      }
    });
  list?.special &&
    list.special.forEach((unit) => {
      if (!unit.named) {
        getWizardLevels(unit).forEach((numberAtThisLevel, level) => {
          specialWizards[level] += numberAtThisLevel;
          totalWizards[level] += numberAtThisLevel;
        });
      }
    });
  list?.rare &&
    list.rare.forEach((unit) => {
      if (!unit.named) {
        getWizardLevels(unit).forEach((numberAtThisLevel, level) => {
          rareWizards[level] += numberAtThisLevel;
          totalWizards[level] += numberAtThisLevel;
        });
      }
    });
  if (totalWizards[4] > level4Max) {
    if (characterWizards[4] > 0) {
      errors.push({
        message: "misc.error.grandMeleeLevel4",
        section: "characters",
      });
    }
    if (specialWizards[4] > 0) {
      errors.push({
        message: "misc.error.grandMeleeLevel4",
        section: "special",
      });
    }
    if (rareWizards[4] > 0) {
      errors.push({
        message: "misc.error.grandMeleeLevel4",
        section: "rare",
      });
    }
  }
  if (totalWizards[3] > level3Max) {
    if (characterWizards[3] > 0) {
      errors.push({
        message: "misc.error.grandMeleeLevel3",
        section: "characters",
      });
    }
    if (specialWizards[3] > 0) {
      errors.push({
        message: "misc.error.grandMeleeLevel3",
        section: "special",
      });
    }
    if (rareWizards[3] > 0) {
      errors.push({
        message: "misc.error.grandMeleeLevel3",
        section: "rare",
      });
    }
  }
  return errors;
};

/**
 * In Grand Melee, no single unit can contain more than half the models in the army.
 */
export const grandMeleeMaxModelsSingleUnit = (list) => {
  const unitEntries = getArmyModelEntries(list);
  const totalModels = unitEntries.reduce(
    (total, { models }) => total + models,
    0,
  );

  if (totalModels <= 0) {
    return [];
  }

  return unitEntries
    .filter(({ models }) => models > totalModels / 2)
    .map(({ section }) => ({
      message: "misc.error.grandMelee50Models",
      section,
    }));
};

/**
 * Factory function for creating checks for duplicate units up to a given number
 * in a target category
 */
export function createLimitUnitRepeats(max, unitCategory, errorMsg) {
  return (list, language) => {
    const errors = [];
    const restrictedUnits = [];

    list[unitCategory] &&
      list[unitCategory].forEach((unit) => {
        const unitRules = getUnitRulesByCategory(
          list.armyComposition,
          unitCategory,
          list.version,
          list.dynasty,
        );
        const restrictions = Boolean(
          unitRules &&
            (unitRules.find((ruleUnit) =>
              ruleUnit.ids.includes(unit.id.split(".")[0]),
            )?.max ||
              unitRules.find((ruleUnit) =>
                ruleUnit.ids.includes(unit.id.split(".")[0]),
              )?.min),
        );
        const count = list[unitCategory].filter(
          (targetUnit) =>
            targetUnit.id.split(".")[0] === unit.id.split(".")[0] ||
            hasSharedCombinedArmsLimit(targetUnit, unit),
        ).length;

        if (
          !restrictions &&
          count > max &&
          !restrictedUnits.find(
            (restrictedUnit) => restrictedUnit.id === unit.id.split(".")[0],
          )
        ) {
          restrictedUnits.push({
            id: unit.id.split(".")[0],
            name: getUnitName({ unit, language }),
            section: unitCategory,
            diff: count - max,
          });
        }
      });

    restrictedUnits.forEach((restrictedUnit) => {
      errors.push({
        message: errorMsg,
        section: restrictedUnit.section,
        diff: restrictedUnit.diff,
        name: restrictedUnit.name,
      });
    });
    return errors;
  };
}

/**
 * Some Chaos armies of Infamy have "the Shadow Grows",
 * which requires the count of each divided mark of chaos amongst characters to match the count for units
 */
export const theShadowGrows = (list) => {
  const characterMarkCounts = countActiveMarks(list?.characters);
  const coreMarks = countActiveMarks(list?.core);
  const specialMarks = countActiveMarks(list?.special);
  const rareMarks = countActiveMarks(list?.rare);
  const errors = [];
  const allKeys = new Set([
    ...Object.keys(characterMarkCounts ?? {}),
    ...Object.keys(coreMarks ?? {}),
    ...Object.keys(specialMarks ?? {}),
    ...Object.keys(rareMarks ?? {}),
  ]);

  for (const mark of allKeys) {
    const charCount = characterMarkCounts?.[mark] ?? 0;
    const coreCount = coreMarks?.[mark] ?? 0;
    const specialCount = specialMarks?.[mark] ?? 0;
    const rareCount = rareMarks?.[mark] ?? 0;
    const armyCount = coreCount + specialCount + rareCount;

    if (charCount !== armyCount) {
      const involvedSections = [
        "characters",
        ...(coreCount > 0 ? ["core"] : []),
        ...(specialCount > 0 ? ["special"] : []),
        ...(rareCount > 0 ? ["rare"] : []),
      ];
      involvedSections.forEach((section) =>
        errors.push({
          message: "misc.error.shadowGrows",
          section: section,
          name: mark,
          min: charCount,
          max: armyCount,
        }),
      );
    }
  }

  return errors;
};

// Helper functions for these checks
const countActiveMarks = (items) => {
  const flattenOptions = (optionList) => {
    if (!Array.isArray(optionList)) return [];

    return optionList.flatMap((opt) => {
      if (!opt) return [];

      return [
        opt,
        ...flattenOptions(opt.options), // Recursively unpack deeper levels
      ];
    });
  };

  const allRootOptions = (items ?? []).flatMap((item) => item?.options ?? []);

  const completelyFlatOptions = flattenOptions(allRootOptions);

  return completelyFlatOptions
    .filter(
      (subOption) =>
        subOption?.active && DIVIDED_MARKS.includes(subOption?.name_en),
    )
    .reduce((acc, subOption) => {
      const name = subOption.name_en;
      acc[name] = (acc[name] ?? 0) + 1;
      return acc;
    }, {});
};

const hasSharedCombinedArmsLimit = (otherUnit, unitToValidate) => {
  return (
    otherUnit.sharedCombinedArmsUnits &&
    otherUnit.sharedCombinedArmsUnits.includes(unitToValidate.id.split(".")[0])
  );
};

const unitCategories = [
  "lords",
  "heroes",
  "characters",
  "core",
  "special",
  "rare",
  "mercenaries",
  "allies",
];

const getModelCount = (unit) => {
  const modelCount = Number(unit?.strength || unit?.minimum || 1);

  return Number.isFinite(modelCount) ? modelCount : 1;
};

const getArmyModelEntries = (list) => {
  return unitCategories.flatMap((section) =>
    (list[section] || []).flatMap((unit) => [
      {
        section,
        models: getModelCount(unit),
      },
      ...(unit.detachments || []).map((detachment) => ({
        section,
        models: getModelCount(detachment),
      })),
    ]),
  );
};

/**
 * Iterate the target Character or Units Options stored in the target itself, it's Command Group and mounts
 * This is because in some armies (Mainly Daemons), Unit Champions and Mounts can also be high level wizards
 * which can breach validation rules
 */
const getWizardLevels = (unitToCheck) => {
  // Quantity of wizards of each level from 0-4 (though we're only going to be validating 3 & 4)
  let wizardLevels = [0, 0, 0, 0, 0];

  // Check the unit itself
  incrementLevels([unitToCheck], wizardLevels);
  // Check the units champion and mounts
  incrementLevels(unitToCheck.command, wizardLevels);
  incrementLevels(unitToCheck.mounts, wizardLevels);

  return wizardLevels;
};

/**
 * In a single pass recursively find all wizard levels
 */
function incrementLevels(listOfOptionHolders, wizardLevels) {
  if (listOfOptionHolders && listOfOptionHolders.length) {
    listOfOptionHolders
      .filter((optionHolder) => optionHolder.options)
      .flatMap((optionHolder) => optionHolder.options)
      .filter((option) => option.active)
      .forEach((activeOption) => {
        const match = activeOption.name_en
          .toLowerCase()
          .match(/level\s*(\d+)\s*wizard/);
        if (match && match[1]) {
          wizardLevels[parseInt(match[1], 10)]++;
        }
        // Sometimes the options are nested, check them recursively
        activeOption.options && incrementLevels([activeOption], wizardLevels);
      });
  }
}

/**
 * Tomb Kings: rules of the selected dynasty that go beyond the number of units
 * with a certain ID, and units that are only available to another dynasty.
 */
export const dynastyChecks = (list, language) => {
  const errors = [];
  const { maxTroopTypes, mountedCharacters, upgrades } =
    dynastyRules[list.dynasty] || {};
  const isBattleMarch = Boolean(list.compositionRule?.includes("battle-march"));
  const units = ["core", "special", "rare", "mercenaries"].flatMap((section) =>
    (list[section] || []).map((unit) => ({ unit, section })),
  );
  // Battle March allows a single "0-X per 1000 points" unit below 1000 points
  const getMax = ({ max, points }) =>
    points
      ? Math.max(Math.floor(list.points / points) * max, isBattleMarch ? 1 : 0)
      : max;

  units.forEach(({ unit, section }) => {
    const unitDynasty = unit.armyComposition?.[list.armyComposition]?.dynasty;

    if (!unit.army && !matchesRestriction(unitDynasty, list.dynasty)) {
      errors.push({
        message: "misc.error.dynastyUnit",
        section,
        name: getUnitName({ unit, language }),
      });
    }
  });

  if (maxTroopTypes) {
    const matchingUnits = units.filter(({ unit }) =>
      maxTroopTypes.types.includes(getUnitRuleData(unit.name_en)?.troopType),
    );
    const max = getMax(maxTroopTypes);

    if (matchingUnits.length > max) {
      errors.push({
        message: "misc.error.dynastyMonsters",
        section: "global",
        diff: matchingUnits.length - max,
      });
    }
  }

  if (mountedCharacters) {
    const { mounts, general, min, points } = mountedCharacters;
    const generals = getGenerals(list);
    const isMounted = (unit) =>
      Boolean(
        unit.mounts?.find(
          (mount) => mount.active && mounts.includes(mount.name_en),
        ),
      );
    const allMounts = list.characters.flatMap((unit) => unit.mounts || []);
    const mountNames = joinWithOr(
      mounts.map((name_en) =>
        getUnitName({
          unit: allMounts.find((mount) => mount.name_en === name_en) || {
            name_en,
          },
          language,
        }),
      ),
    );
    const minMounted = Math.floor(list.points / points) * min;
    const mounted = list.characters.filter(
      (unit) => !generals.includes(unit) && isMounted(unit),
    );

    if (general && generals.length > 0 && !generals.every(isMounted)) {
      errors.push({
        message: "misc.error.dynastyGeneralMount",
        section: "characters",
        name: mountNames,
      });
    }

    if (mounted.length < minMounted) {
      errors.push({
        message: "misc.error.dynastyCharacterMounts",
        section: "characters",
        name: mountNames,
        min: minMounted,
      });
    }
  }

  (upgrades || []).forEach((upgrade) => {
    const getUpgrade = (unit) =>
      unit.options?.find((option) => option.id === upgrade.id && option.active);
    const upgradedUnits = units.filter(({ unit }) => getUpgrade(unit));

    if (upgradedUnits.length === 0) {
      return;
    }

    const { unit: upgradedUnit, section } = upgradedUnits[0];
    const max = getMax(upgrade);
    const name = getUnitName({ unit: getUpgrade(upgradedUnit), language });

    if (upgradedUnits.length > max) {
      errors.push({
        message: "misc.error.maxUnits",
        section,
        name,
        diff: upgradedUnits.length - max,
      });
    }

    if (upgrade.notLargestUnit) {
      const getSize = (unit) => Number(unit.strength || unit.minimum);
      const unitId = upgradedUnit.id.split(".")[0];
      const otherSizes = units
        .filter(
          ({ unit }) => unit.id.split(".")[0] === unitId && !getUpgrade(unit),
        )
        .map(({ unit }) => getSize(unit));

      if (
        upgradedUnits.some(({ unit }) => getSize(unit) > Math.max(0, ...otherSizes))
      ) {
        errors.push({
          message: "misc.error.dynastyLargestUnit",
          section,
          name,
          option: getUnitName({
            unit: { ...upgradedUnit, name: undefined },
            language,
          }),
        });
      }
    }
  });

  return errors;
};
