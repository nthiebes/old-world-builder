import classNames from "classnames";

import { nameMap } from "../pages/magic";
import { rulesMap, synonyms } from "../components/rules-index";
import loresOfMagicWithSpells from "../assets/lores-of-magic-with-spells.json";
import { matchesRestriction, normalizeRuleName } from "./string";

export const getUnitRuleData = (unitName) => {
  const normalizedRuleName = normalizeRuleName(unitName);
  const synonym = synonyms[normalizedRuleName];
  return rulesMap[synonym || normalizedRuleName];
};

export const getUnitLeadership = ({ unit, list }) => {
  const unitName =
    unit.name_en.includes("renegade") &&
    list.armyComposition?.includes("renegade")
      ? unit.name_en
      : unit.name_en.replace(" {renegade}", "");
  const ruleData = getUnitRuleData(unitName);
  const includesCommandOptionIncreasingLeadership = unit.command.find(
    (command) =>
      (command.name_en === "The Might of Miragliano" && command.active) ||
      (command.name_en === "The Noble Outlaw" && command.active),
  );
  let leadership = 0;

  if (!ruleData) {
    return false;
  }

  leadership = ruleData.stats?.length
    ? ruleData.stats.reduce(
        (previousValue, statLine) =>
          (parseInt(statLine.Ld) || 0) > previousValue
            ? parseInt(statLine.Ld)
            : previousValue,
        0,
      )
    : 0;

  if (leadership && includesCommandOptionIncreasingLeadership) {
    leadership += 1;
  }

  return leadership;
};

export const getAllOptions = (
  {
    mounts,
    equipment,
    armor,
    options,
    command,
    items,
    detachments,
    activeLore,
    lores: unitLores,
    armyComposition: unitArmyComposition,
  },
  {
    removeFactionName = true,
    noMagic,
    language: overrideLanguage,
    pageNumbers,
    armyComposition,
    compositionRule,
    dynasty,
  } = {},
) => {
  const language = overrideLanguage || localStorage.getItem("lang");
  const detachmentActive =
    options?.length > 0 &&
    Boolean(
      options.find(
        (option) => option.name_en === "Detachment" && option.active,
      ),
    );
  const lores = unitArmyComposition?.[armyComposition]?.lores || unitLores;
  const allCommand = [];
  const allMounts = [];
  const allOptions = [];

  if (command && !detachmentActive) {
    command.forEach(({ active, magic, name_en, options, ...entry }) => {
      if (active) {
        let commandEntry = entry[`name_${language}`] || name_en;
        const selectedOptions = [];

        if (options && options.length > 0) {
          options.forEach((option) => {
            if (
              (option.active || option.alwaysActive) &&
              optionIsAvailable(option, armyComposition, compositionRule, dynasty)
            ) {
              selectedOptions.push(option.name_en);
            }
          });
        }

        if (magic && magic?.selected?.length && !noMagic) {
          magic.selected.forEach((selectedItem) => {
            selectedOptions.push(
              selectedItem.amount > 1
                ? `${selectedItem.amount}x ` +
                    selectedItem[`name_${language}`] || selectedItem.name_en
                : selectedItem[`name_${language}`] || selectedItem.name_en,
            );
          });
        }

        if (selectedOptions.length) {
          commandEntry += ` [${selectedOptions.join(" + ")}]`;
        }

        allCommand.push(commandEntry);
      }
    });
  }
  const allEquipment = equipment
    ? equipment
        .filter(
          ({
            active,
            equippedDefault,
            requiredMagicItem,
            armyComposition: optionArmyComposition,
          }) =>
            (active &&
              !requiredMagicItem &&
              (optionArmyComposition === armyComposition ||
                !optionArmyComposition)) ||
            (equippedDefault &&
              !requiredMagicItem &&
              (optionArmyComposition === armyComposition ||
                !optionArmyComposition)) ||
            (active &&
              requiredMagicItem &&
              (optionArmyComposition === armyComposition ||
                !optionArmyComposition) &&
              unitHasItem({ items }, requiredMagicItem)),
        )
        .map(({ name_en, ...item }) => item[`name_${language}`] || name_en)
    : [];

  const allArmor = armor
    ? armor
        .filter(
          ({
            active,
            equippedDefault,
            requiredMagicItem,
            armyComposition: optionArmyComposition,
          }) =>
            (active &&
              !requiredMagicItem &&
              (optionArmyComposition === armyComposition ||
                !optionArmyComposition)) ||
            (equippedDefault &&
              !requiredMagicItem &&
              (optionArmyComposition === armyComposition ||
                !optionArmyComposition)) ||
            (active &&
              requiredMagicItem &&
              (optionArmyComposition === armyComposition ||
                !optionArmyComposition) &&
              unitHasItem({ items }, requiredMagicItem)),
        )
        .map(({ name_en, ...item }) => item[`name_${language}`] || name_en)
    : [];

  if (options) {
    options.forEach(
      ({
        active,
        alwaysActive,
        armyComposition: optionArmyComposition,
        name_en,
        options: subOptions,
        stackableCount,
        requiredMagicItem,
        ...entry
      }) => {
        if (
          (
            alwaysActive ||
            (active && !requiredMagicItem) ||
            (active && requiredMagicItem && unitHasItem({ items }, requiredMagicItem))
          ) && (
            optionIsAvailable({armyComposition: optionArmyComposition, ...entry}, armyComposition, compositionRule, dynasty)
          )
        ) {
          let optionEntry = entry[`name_${language}`] || name_en;
          const selectedOptions = [];

          if (subOptions && subOptions.length > 0) {
            subOptions.forEach((option) => {
              if (option.active) {
                selectedOptions.push(option.name_en);
              }
            });
          }

          if (selectedOptions.length) {
            optionEntry += ` [${selectedOptions.join(" + ")}]`;
          }

          allOptions.push(optionEntry);
        } else if (stackableCount > 0) {
          allOptions.push(
            `${stackableCount}x ${entry[`name_${language}`] || name_en}`,
          );
        }
      },
    );
  }

  if (mounts) {
    mounts
      .filter(
        ({ active, equippedDefault, requiredMagicItem }) =>
          (active && !requiredMagicItem) ||
          (equippedDefault && !requiredMagicItem) ||
          (active &&
            requiredMagicItem &&
            unitHasItem({ items }, requiredMagicItem)),
      )
      .forEach(({ active, name_en, options, ...entry }) => {
        if (active) {
          let mountEntry = entry[`name_${language}`] || name_en;
          const selectedOptions = [];

          if (options && options.length > 0) {
            options.forEach((option) => {
              if (option.active) {
                selectedOptions.push(option.name_en);
              }
            });
          }

          if (selectedOptions.length) {
            mountEntry += ` [${selectedOptions.join(" + ")}]`;
          }

          allMounts.push(mountEntry);
        }
      });
  }

  const allItems = [];
  if (items?.length) {
    items.forEach((item) => {
      (item.selected || []).forEach((selectedItem) => {
        allItems.push(
          selectedItem.amount > 1
            ? `${selectedItem.amount}x ` +
                (selectedItem[`name_${language}`] || selectedItem.name_en)
            : selectedItem[`name_${language}`] || selectedItem.name_en,
        );
      });
    });
  }

  const allDetachments = detachments
    ? detachments
        .filter(({ strength }) => strength > 0)
        .map(({ name_en, strength, equipment, armor, options, ...item }) => {
          let equipmentSelection = [];

          if (equipment && equipment.length) {
            equipment.forEach((option) => {
              if (option.stackable && option.stackableCount > 0) {
                equipmentSelection.push(
                  `${option.stackableCount}x ${option[`name_${language}`]}` ||
                    option.name_en,
                );
              } else {
                (option.active || option.equippedDefault) &&
                  equipmentSelection.push(
                    `${option[`name_${language}`]}` || option.name_en,
                  );
              }
            });
          }
          if (armor && armor.length) {
            armor.forEach((option) => {
              option.active &&
                equipmentSelection.push(
                  `${option[`name_${language}`]}` || option.name_en,
                );
            });
          }
          if (options && options.length) {
            options.forEach((option) => {
              option.active &&
                equipmentSelection.push(
                  `${option[`name_${language}`]}` || option.name_en,
                );
            });
          }

          return `${strength}x ${item[`name_${language}`] || name_en}${
            equipmentSelection.length
              ? ` [${equipmentSelection
                  .map((option) => option.replace(", ", " + "))
                  .join(" + ")}]`
              : ""
          }`;
        })
    : [];
  const lore = [];
  if (isWizard({ options, command, mounts })) {
    if (activeLore && nameMap[activeLore].name_en !== "None") {
      lore.push(
        nameMap[activeLore][`name_${language}`] || nameMap[activeLore].name_en,
      );
    } else if (lores?.length && nameMap[lores[0]].name_en !== "None") {
      lore.push(
        nameMap[lores[0]][`name_${language}`] || nameMap[lores[0]].name_en,
      );
    }
  }

  let allOptionsArray = [
    ...allEquipment,
    ...allArmor,
    ...allOptions,
    ...allCommand,
    ...allMounts,
    ...(!noMagic ? allItems : []),
    ...allDetachments,
    ...lore,
  ];

  if (pageNumbers) {
    allOptionsArray = allOptionsArray.map((option) => {
      const page = getPage(option);

      if (page) {
        return `${option} [${page}]`;
      }
      return option;
    });
  }

  let allOptionsString = allOptionsArray.join(", ").replace(/\*/g, "");

  if (removeFactionName) {
    allOptionsString = allOptionsString.replace(/ *\{[^}]*\}/g, "");
  }

  if (allOptionsString) {
    return allOptionsString;
  }
  return null;
};

export const getPage = (name) => {
  const page = getUnitRuleData(name)?.page || "";

  return page.replace(/,/g, "");
};

export const getStats = (unit, armyComposition) => {
  const normalizedName =
    unit.name_en.includes("renegade") && armyComposition?.includes("renegade")
      ? normalizeRuleName(unit.name_en)
      : normalizeRuleName(unit.name_en.replace(" {renegade}", ""));
  const synonym = synonyms[normalizedName];
  const stats = rulesMap[synonym || normalizedName]?.stats || [];
  const activeMount = unit.mounts
    ? unit.mounts.find((mount) => mount.active)
    : null;
  const mountStats = getUnitRuleData(activeMount?.name_en || "")?.stats || [];
  const detachments = unit.detachments || [];
  const detachmentStats = [];

  detachments.forEach((detachment) => {
    const normalizedDetachment = normalizeRuleName(detachment?.name_en || "");
    const detachmentSynonym = synonyms[normalizedDetachment];

    detachmentStats.push(
      ...(rulesMap[detachmentSynonym || normalizedDetachment]?.stats || []),
    );
  });

  return [...stats, ...mountStats, ...detachmentStats];
};

export const getUnitName = ({ unit, language }) => {
  return (unit.name || unit[`name_${language}`] || unit.name_en).replace(
    / *\{[^)]*\}/g,
    "",
  );
};

/**
 * Gets the special rules of a unit, including those it gains from its dynasty
 * (if it has the required mount) and from selected options.
 */
export const getUnitSpecialRules = ({ unit, armyComposition, dynasty }) => {
  const specialRules =
    unit.armyComposition?.[armyComposition]?.specialRules || unit.specialRules;
  // Allies and mercenaries don't belong to the dynasty
  const dynastyRules = unit.army
    ? undefined
    : unit.dynasty?.[dynasty]?.specialRules;
  const hasRequiredMount =
    !dynastyRules?.requiresMount ||
    unit.mounts?.some(
      (mount) =>
        mount.active && dynastyRules.requiresMount.includes(mount.name_en),
    );
  const additionalRules = [
    ...(dynastyRules && hasRequiredMount ? [dynastyRules] : []),
    ...(unit.options || [])
      .filter((option) => option.active && option.specialRules)
      .map((option) => option.specialRules),
  ];

  if (!specialRules?.name_en || additionalRules.length === 0) {
    return specialRules;
  }

  return additionalRules.reduce((result, { replaces, ...rules }) => {
    // The rules have the same order in every language
    const replacedIndex = result.name_en.split(", ").indexOf(replaces);

    return Object.fromEntries(
      Object.entries(result).map(([key, value]) => {
        const names = (value || result.name_en).split(", ");
        const newNames = rules[key] || rules.name_en;

        if (replacedIndex >= 0) {
          names[replacedIndex] = newNames;
        } else {
          names.push(newNames);
        }

        return [key, names.join(", ")];
      }),
    );
  }, specialRules);
};

/**
 * Gets the limitations of a unit. Those of the dynasty are added to the ones of
 * the army composition, because both apply.
 */
export const getUnitNotes = ({
  unit,
  armyComposition,
  compositionRule,
  dynasty,
  language,
}) => {
  const composition = unit.armyComposition?.[armyComposition];
  const compositionRuleNotes =
    composition?.compositionRule?.[compositionRule]?.notes;
  const notes = compositionRuleNotes
    ? [compositionRuleNotes]
    : [composition?.notes || unit.notes, unit.dynasty?.[dynasty]?.notes];

  return notes
    .map((note) => note?.[`name_${language}`] || note?.name_en)
    .filter(Boolean)
    .join(", ");
};

export const getUnitOptionNotes = ({
  notes,
  key,
  className,
  language,
  disabled,
}) => {
  return (Array.isArray(notes) ? [...notes] : notes ? [notes] : []).map(
    (note, index) => (
      <p
        className={classNames(
          className,
          disabled && "unit__option-note--disabled",
        )}
        key={`${key}-${index}`}
      >
        {note[`name_${language}`] || note.name_en}
      </p>
    ),
  );
};

/**
 * Recursive lookup of a unit option satisfying the test function argument.
 * By default, when onlyFollowActiveOptions is true, the function will only
 * look deeper in sub options if the parent option is active.
 * Return the first matching option or undefined.
 */
export const findOption = (
  options,
  testFunc,
  onlyFollowActiveOptions = true,
) => {
  if (Array.isArray(options)) {
    for (const option of options) {
      const foundOption = findOption(option, testFunc, onlyFollowActiveOptions);
      if (foundOption) {
        return foundOption;
      }
    }
  } else if (testFunc(options)) {
    return options;
  } else if ((!onlyFollowActiveOptions || options.active) && options.options) {
    return findOption(options.options, testFunc, onlyFollowActiveOptions);
  }
  return undefined;
};

/**
 * Recursive lookup of all unit options satisfying the test function argument.
 * By default, when onlyFollowActiveOptions is true, the function will only
 * look deeper in sub options if the parent option is active.
 * Return an array of options (empty if nothing found).
 */
export const findAllOptions = (
  options,
  testFunc,
  onlyFollowActiveOptions = true,
) => {
  const foundOptions = [];

  if (Array.isArray(options)) {
    for (const option of options) {
      foundOptions.push(
        ...findAllOptions(option, testFunc, onlyFollowActiveOptions),
      );
    }
  } else if (options) {
    if (testFunc(options)) {
      foundOptions.push(options);
    }
    if ((!onlyFollowActiveOptions || options.active) && options.options) {
      foundOptions.push(
        ...findAllOptions(options.options, testFunc, onlyFollowActiveOptions),
      );
    }
  }
  return foundOptions;
};

/**
 * Returns true if a unit is equipped with given itemName (not case sensitive),
 * false otherwise.
 */
export const unitHasItem = (unit, itemName) => {
  if (unit.items) {
    for (const itemCategory of unit.items) {
      if (
        itemCategory.selected &&
        itemCategory.selected.find(
          ({ name_en }) => name_en.toLowerCase() === itemName.toLowerCase(),
        )
      ) {
        return true;
      }
    }
  }
  if (unit.command) {
    for (const commandOption of unit.command) {
      if (
        commandOption.magic?.selected?.find(
          ({ name_en }) => name_en.toLowerCase() === itemName.toLowerCase(),
        )
      ) {
        return true;
      }
    }
  }
  return false;
};

export const isWizard = (unitToCheck) => {
  const unit = {
    ...unitToCheck,
    options: unitToCheck.options || [],
  };
  return (
    optionsHaveActiveWizard(unit) ||
    hasActiveWizardOption(unitToCheck.command) ||
    hasActiveWizardOption(unitToCheck.mounts)
  );
};

export const optionsHaveActiveWizard = (optionHolder) => {
  return Boolean(
    findOption(
      optionHolder.options,
      ({ name_en, active }) =>
        active && name_en.toLowerCase().includes("wizard"),
    ),
  );
};

export const hasActiveWizardOption = (optionHoldersList) => {
  const allOptionsForActiveHolders = {
    ...optionHoldersList,
    options:
      optionHoldersList && optionHoldersList.length
        ? optionHoldersList
            .filter((optionHolder) => optionHolder.active)
            .filter((activeOptionHolder) => activeOptionHolder.options)
            .flatMap(
              (activeOptionHolderWithOptions) =>
                activeOptionHolderWithOptions.options,
            )
        : [],
  };
  return optionsHaveActiveWizard(allOptionsForActiveHolders);
};

/**
 * Returns the lores of magic and their spells the unit can use based on its
 * special rules and its selected lore.
 */
export const getUnitLoresWithSpells = (unit, armyComposition) => {
  const specialRuleLores = (unit?.specialRules?.name_en || "")
    .split(", ")
    .filter((rule) => /^Lore of/.test(rule))
    .reduce((result, rule) => {
      const loreId = rule
        .toLowerCase()
        .replace(/ /g, "-")
        .replace("-{renegade}", "");

      // If the unit has the Lore of Chaos, only the spell matching its Mark of Chaos must be available
      if (loreId === "lore-of-chaos") {
        const markOfChaosOption = findOption(
          unit.options,
          ({ active, name_en }) =>
            active &&
            /^Mark of (Chaos Undivided|Nurgle|Khorne|Slaanesh|Tzeentch)/.test(
              name_en,
            ),
        );
        const markOfChaos = markOfChaosOption
          ? markOfChaosOption.name_en.slice(8).toLowerCase().replace(/ /g, "-")
          : "chaos-undivided";

        // No spell if Mark of Khorne
        if (markOfChaos === "khorne") {
          return result;
        }

        const loreOfChaosSpell = Object.entries(
          loresOfMagicWithSpells[loreId],
        ).find(
          ([spellId, spellData]) => spellData["mark-of-chaos"] === markOfChaos,
        );
        return {
          ...result,
          [loreId]: {
            [loreOfChaosSpell[0]]: loreOfChaosSpell[1],
          },
        };
      }

      // Renegade lores with their own spells, e.g. "lore-of-naggaroth-renegade"
      const renegadeLore =
        rule.includes("{renegade}") &&
        loresOfMagicWithSpells[`${loreId}-renegade`];

      return {
        ...result,
        [loreId]: renegadeLore || loresOfMagicWithSpells[loreId],
      };
    }, {});

  if (unit.id.includes("miao-ying")) {
    specialRuleLores["miao-ying"] = loresOfMagicWithSpells["miao-ying"];
  }

  // Lores added via unit option
  let optionsLore = findOption(
    unit.options,
    ({ active, name_en }) => active && /Lore of Yang|Lore of Yin/.test(name_en),
  );

  if (optionsLore) {
    const loreId = optionsLore.name_en.toLowerCase().replace(/ /g, "-");

    specialRuleLores[loreId] = loresOfMagicWithSpells[loreId];
  }

  const unitLores = unit.armyComposition
    ? unit.armyComposition[armyComposition]?.lores
      ? unit.armyComposition[armyComposition].lores
      : unit.lores || []
    : unit.lores || [];

  const selectedLores = unitHasItem(unit, "Wizarding Hat")
    ? {
        "battle-magic": loresOfMagicWithSpells["battle-magic"],
        daemonology: loresOfMagicWithSpells["daemonology"],
        "dark-magic": loresOfMagicWithSpells["dark-magic"],
        elementalism: loresOfMagicWithSpells["elementalism"],
        "high-magic": loresOfMagicWithSpells["high-magic"],
        illusion: loresOfMagicWithSpells["illusion"],
        necromancy: loresOfMagicWithSpells["necromancy"],
        "waaagh-magic": loresOfMagicWithSpells["waaagh-magic"],
        shadowlands: loresOfMagicWithSpells["shadowlands"],
      }
    : unitHasItem(unit, "Loremaster")
    ? {
        "lore-of-saphery": loresOfMagicWithSpells["lore-of-saphery"],
        "battle-magic": loresOfMagicWithSpells["battle-magic"],
        elementalism: loresOfMagicWithSpells["elementalism"],
        "high-magic": loresOfMagicWithSpells["high-magic"],
        illusion: loresOfMagicWithSpells["illusion"],
      }
    : findOption(
        unit.options || [],
        ({ active, name_en }) =>
          active && /^Arise!, Level 1 Wizard/.test(name_en),
      )
    ? { necromancy: loresOfMagicWithSpells["necromancy"] }
    : unitLores.length > 0
    ? {
        [unit.activeLore ?? unitLores[0]]:
          loresOfMagicWithSpells[unit.activeLore ?? unitLores[0]],
      }
    : {};

  if (
    unit.arcaneFamiliar ||
    unitHasItem(unit, "Arcane Familiar") ||
    unit.spellCount
  ) {
    unitLores.forEach((lore) => {
      selectedLores[lore] = loresOfMagicWithSpells[lore];
    });
  }

  return { ...specialRuleLores, ...selectedLores };
};

/**
 * Search for "Level x Wizard" in the unit options and deduct the unit level of
 * wizardry.
 */
export const getUnitWizardryLevel = (unit) => {
  if (unitHasItem(unit, "Loremaster")) {
    return 1;
  }

  const levelOptions = findAllOptions(
    [...(unit?.options || []), ...(unit?.command || [])],
    (option) => /^(Arise!, )?Level [1234] Wizard/.test(option?.name_en),
  );

  if (unit?.command) {
    unit?.command.forEach(({ active, options }) => {
      if (active && options) {
        const activeLevelOptions = findAllOptions(options, (option) =>
          /^Level [1234] Wizard/.test(option?.name_en),
        );
        levelOptions.push(...activeLevelOptions);
      }
    });
  }

  let wizardryLevel = 4;

  for (let i = 0; i < levelOptions.length; i++) {
    const levelOptionValue = Number(levelOptions[i].name_en.match(/[1234]/)[0]);

    if (levelOptions[i].active) {
      return unitHasItem(unit, "Master of The Black Arts")
        ? levelOptionValue + 1
        : levelOptionValue;
    }
    if (levelOptionValue <= wizardryLevel) {
      wizardryLevel = levelOptionValue - 1;
    }
  }

  return wizardryLevel === 4 ? 0 : wizardryLevel;
};

/**
 * Return the number of spells a unit can generate based on its level of
 * wizardry, magic items and special rules.
 */
export const getUnitGeneratedSpellCount = (unit) => {
  let generatedSpellsCount = unit.spellCount || getUnitWizardryLevel(unit);

  if (unitHasItem(unit, "Wizarding Hat")) {
    generatedSpellsCount += 1;
  }
  if (
    unitHasItem(unit, "Spell Familiar*") ||
    unitHasItem(unit, "Twin Heads") ||
    unitHasItem(unit, "Silvery Wand") ||
    unitHasItem(unit, "Tome of Furion") ||
    unitHasItem(unit, "Tome of Midnight") ||
    unitHasItem(unit, "Scrolls of Wei-jin")
  ) {
    generatedSpellsCount += 1;
  }
  if (unitHasItem(unit, "Learned Feng Shi Bo*")) {
    generatedSpellsCount +=
      unit.items
        .find(({ name_en }) => name_en.toLowerCase() === "magic items")
        .selected?.find(
          ({ name_en }) =>
            name_en.toLowerCase() === "Learned Feng Shi Bo*".toLowerCase(),
        )?.amount || 0;
  }

  return Math.min(generatedSpellsCount, 6);
};

const unitStrengthByType = {
  RI: 1,
  HI: 1,
  NChar: 1,
  MI: 3,
  Sw: 3,
  LCa: 2,
  HCa: 2,
  MCa: 3,
  WB: 1,
  LCh: 3,
  HCh: 5,
  MCr: "w",
  Be: "w",
  WM: "w",
};

/**
 * Returns the unit's total unit strength, based on the troop type.
 */
export const getUnitStrength = (unit, includeDetachments) => {
  if (unit) {
    const unitRules = getUnitRuleData(unit.name_en);
    const activeMount = unit.mounts?.find((mount) => mount.active);
    const mountRules = activeMount
      ? getUnitRuleData(activeMount.name_en)
      : undefined;
    const unitType = mountRules?.troopType || unitRules?.troopType || "RI";
    let str = unitStrengthByType[unitType];

    if (str === "w") {
      const stats = (unitRules?.stats || []).concat(mountRules?.stats || []);
      let additionalWounds = 0;

      str = stats.reduce((prev, cur) => {
        if (cur["W"].startsWith("(+")) {
          additionalWounds += parseInt(cur["W"].slice(2));
          return prev;
        } else {
          return Math.max(parseInt(cur["W"]) || 1, prev);
        }
      }, 0);
      str += additionalWounds;
    }

    // Usually a unit with no strength defined has one model in it, but "detachment only"
    // units like Primal Warherds or Skeleton Cohorts have their model counts entirely
    // in the detachments.
    str = str * (unit.strength || (unit.detachmentsInUnitStr ? 0 : 1));

    if ((includeDetachments || unit.detachmentsInUnitStr) && unit.detachments) {
      unit.detachments.forEach((detachment) => {
        const detachmentRules = getUnitRuleData(detachment.name_en);
        const detachmentType = detachmentRules?.troopType || "RI";
        str += unitStrengthByType[detachmentType] * (detachment.strength || 1);
      });
    }

    return str;
  } else {
    return 0;
  }
};

/**
 * Checks an option's restrictions (which may be undefined) against the army's
 * army composition, composition rules and dynasty to see if the option is available.
 */
export const optionIsAvailable = (option, armyComp, compRule, dynasty) => {
  return (
    matchesRestriction(option.armyComposition, armyComp) &&
    matchesRestriction(option.compositionRule, compRule) &&
    matchesRestriction(option.dynasty, dynasty)
  );
};
