import { getGenerals } from "./army";
import { getUnitRulesByCategory } from "./rules";
import { getUnitPoints } from "./points";
import { equalsOrIncludes, joinWithOr } from "./string";
import { getUnitName, getUnitLeadership, getUnitRuleData } from "./unit";
import { uniq } from "./collection";

const DIVIDED_MARKS = [
  "Mark of Khorne",
  "Mark of Nurgle",
  "Mark of Slaanesh",
  "Mark of Tzeentch",
];

/**
 * An army must include exactly one general.
 */
export const oneGeneral = (list, language) => {
  const errors = [];
  const generals = getGenerals(list);
  if (generals.length < 1) {
    errors.push({
      message: "misc.error.noGeneral",
      rule: "misc.error.noGeneralRule",
      fix: "misc.error.noGeneralFix",
      section: "characters",
    });
  } else if (generals.length > 1) {
    errors.push({
      message: "misc.error.multipleGenerals",
      rule: "misc.error.multipleGeneralsRule",
      fix: "misc.error.multipleGeneralsFix",
      section: "characters",
      count: generals.length,
      names: joinWithOr(
        generals.map((unit) => getUnitName({ unit, language })),
      ),
    });
  }
  return errors;
};

/**
 * An army's general must be chosen from the set of characters with the highest
 * leadership in the army, not including characters ineligible to be the
 * general like Loners.
 */
export const generalLeadership = (list, language) => {
  const errors = [];
  let highestLeadership = 0;
  let highestUnits = [];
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
            highestUnits = [unit];
          } else if (leadership && leadership === highestLeadership) {
            highestUnits = [...highestUnits, unit];
          }
        }
      });
    }
    const unitLeadership = getUnitLeadership({ unit: generals[0], list });

    if (unitLeadership && unitLeadership < highestLeadership) {
      errors.push({
        message: "misc.error.generalLeadership",
        rule: "misc.error.generalLeadershipRule",
        fix: "misc.error.generalLeadershipFix",
        section: "characters",
        general: getUnitName({ unit: generals[0], language }),
        generalLd: unitLeadership,
        highest: joinWithOr(
          uniq(highestUnits.map((unit) => getUnitName({ unit, language }))),
        ),
        highestLd: highestLeadership,
      });
    }
  }
  return errors;
};

/**
 * An army can have at most one Battle Standard Bearer.
 */
export const maxOneBSB = (list, language) => {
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
      rule: "misc.error.multipleBSBsRule",
      fix: "misc.error.multipleBSBsFix",
      section: "characters",
      count: BSBs.length,
      names: joinWithOr(BSBs.map((unit) => getUnitName({ unit, language }))),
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
export const hierophantChecks = (list, language) => {
  let hasArchHierophant = false;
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
                    commandSubOption.active &&
                    commandSubOption.name_en === "The Arch Hierophant",
                ),
            ),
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
  const hierophantNames = joinWithOr(
    hierophants.map((unit) => getUnitName({ unit, language })),
  );

  if (hasArchHierophant) {
    if (hierophants.length > 0) {
      return [
        {
          message: "misc.error.multipleHierophants",
          rule: "misc.error.multipleHierophantsArchRule",
          fix: "misc.error.multipleHierophantsArchFix",
          section: "characters",
          count: hierophants.length,
          names: hierophantNames,
        },
      ];
    } else {
      return [];
    }
  } else if (hierophants.length < 1) {
    return [
      {
        message: "misc.error.noHierophant",
        rule: "misc.error.noHierophantRule",
        fix: "misc.error.noHierophantFix",
        section: "characters",
      },
    ];
  } else if (hierophants.length > 1) {
    return [
      {
        message: "misc.error.multipleHierophants",
        rule: "misc.error.multipleHierophantsRule",
        fix: "misc.error.multipleHierophantsFix",
        section: "characters",
        count: hierophants.length,
        names: hierophantNames,
      },
    ];
  } else {
    let highestLichePriestLevel = 0;
    let highestUnit = null;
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
            highestUnit = unit;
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
      const hierophant = getUnitName({ unit: hierophants[0], language });
      return [
        {
          message: "misc.error.hierophantLevel",
          rule: "misc.error.hierophantLevelRule",
          fix: "misc.error.hierophantLevelFix",
          section: "characters",
          hierophant,
          highest: highestUnit
            ? getUnitName({ unit: highestUnit, language })
            : hierophant,
        },
      ];
    } else {
      return [];
    }
  }
};

export const generalIsHierophant = (list, language) => {
  const errors = [];
  const generals = getGenerals(list);
  if (generals.length === 1) {
    const isHierophant = generals[0].command.find(
      (command) => command.active && command.name_en === "The Hierophant",
    );
    if (!isHierophant) {
      errors.push({
        message: "misc.error.hierophantGeneral",
        rule: "misc.error.hierophantGeneralRule",
        fix: "misc.error.hierophantGeneralFix",
        section: "characters",
        general: getUnitName({ unit: generals[0], language }),
      });
    }
  }
  return errors;
};

export const generalIsWizard = (list, language) => {
  const errors = [];
  const generals = getGenerals(list);
  if (generals.length === 1) {
    if (getWizardLevels(generals[0]).lastIndexOf(1) < 0) {
      errors.push({
        message: "misc.error.wizardGeneral",
        rule: "misc.error.wizardGeneralRule",
        fix: "misc.error.wizardGeneralFix",
        section: "characters",
        general: getUnitName({ unit: generals[0], language }),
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
          rule: `${errorMsg}Rule`,
          fix: `${errorMsg}Fix`,
          section: "global",
          count,
          min: minNum,
          diff: minNum - count,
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
  return (list, language) => {
    const errors = [];
    const listPoints = list.points || 0;
    const maxPercent = listPoints
      ? Math.round((maxPoints / listPoints) * 100)
      : 0;
    const limit = Math.floor(maxPoints);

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
              rule: `${errorMsg}Rule`,
              fix: "misc.error.maxPointsPerUnitFix",
              section: unitCategory,
              name: getUnitName({ unit, language }),
              points: unitPoints,
              limit,
              listPoints,
              unitPercent: listPoints
                ? Math.round((unitPoints / listPoints) * 100)
                : 0,
              maxPercent,
              excess: unitPoints - limit,
              neededPoints: maxPercent
                ? Math.ceil((unitPoints * 100) / maxPercent)
                : listPoints,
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
export const grandMeleeWizardLimits = (list, language) => {
  const errors = [];
  const level3Max = Math.floor(list.points / 1000);
  const level4Max = Math.floor(list.points / 2000);
  const sections = ["characters", "special", "rare"];
  const wizardCounts = {
    characters: [0, 0, 0, 0, 0],
    special: [0, 0, 0, 0, 0],
    rare: [0, 0, 0, 0, 0],
  };
  const wizardNames = {
    characters: { 3: [], 4: [] },
    special: { 3: [], 4: [] },
    rare: { 3: [], 4: [] },
  };
  const totalWizards = [0, 0, 0, 0, 0];

  sections.forEach((section) => {
    (list?.[section] || []).forEach((unit) => {
      if (unit.named) return;
      getWizardLevels(unit).forEach((numberAtThisLevel, level) => {
        wizardCounts[section][level] += numberAtThisLevel;
        totalWizards[level] += numberAtThisLevel;
        if ((level === 3 || level === 4) && numberAtThisLevel > 0) {
          wizardNames[section][level].push(getUnitName({ unit, language }));
        }
      });
    });
  });

  const addLevelErrors = (level, max, pointsPerWizard) => {
    if (totalWizards[level] <= max) return;
    sections.forEach((section) => {
      if (wizardCounts[section][level] > 0) {
        errors.push({
          message: `misc.error.grandMeleeLevel${level}`,
          rule: `misc.error.grandMeleeLevel${level}Rule`,
          fix: `misc.error.grandMeleeLevel${level}Fix`,
          section,
          count: totalWizards[level],
          max,
          listPoints: list.points,
          diff: totalWizards[level] - max,
          neededPoints: totalWizards[level] * pointsPerWizard,
          names: joinWithOr(uniq(wizardNames[section][level])),
        });
      }
    });
  };
  addLevelErrors(4, level4Max, 2000);
  addLevelErrors(3, level3Max, 1000);
  return errors;
};

/**
 * In Grand Melee, no single unit can contain more than half the models in the army.
 */
export const grandMeleeMaxModelsSingleUnit = (list, language) => {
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
    .map(({ section, unit, models }) => {
      const otherModels = totalModels - models;
      return {
        message: "misc.error.grandMelee50Models",
        rule: "misc.error.grandMelee50ModelsRule",
        fix: "misc.error.grandMelee50ModelsFix",
        section,
        name: getUnitName({ unit, language }),
        models,
        totalModels,
        modelPercent: Math.round((models / totalModels) * 100),
        maxModels: otherModels,
        excess: models - otherModels,
      };
    });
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
            count,
            max,
          });
        }
      });

    restrictedUnits.forEach((restrictedUnit) => {
      errors.push({
        message: errorMsg,
        rule: `${errorMsg}Rule`,
        fix: `${errorMsg}Fix`,
        section: restrictedUnit.section,
        diff: restrictedUnit.diff,
        name: restrictedUnit.name,
        count: restrictedUnit.count,
        max: restrictedUnit.max,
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
          rule: "misc.error.shadowGrowsRule",
          fix: "misc.error.shadowGrowsFix",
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
        unit,
        models: getModelCount(unit),
      },
      ...(unit.detachments || []).map((detachment) => ({
        section,
        unit: detachment,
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
