import { describe, expect, test } from "vitest";

import dataset from "../../public/games/the-old-world/tomb-kings-of-khemri.json";
import gameSystem from "../assets/the-old-world.json";
import en from "../i18n/en.json";
import listsReducer, { addUnit, updateList } from "../state/lists";

import { getArmyData } from "./army";
import {
  dynastyRules,
  getDynasties,
  deselectDynastyOptions,
} from "./dynasties";
import { getUnitPoints } from "./points";
import { getUnitNotes, getUnitRuleData } from "./unit";
import { validateList } from "./validation";

const GRAND_ARMY = "tomb-kings-of-khemri";
const ROYAL_HOST = "nehekharan-royal-hosts";
const army = gameSystem.armies.find(({ id }) => id === GRAND_ARMY);
const intl = { formatMessage: ({ id }) => en[id] || id };

const getUnit = (
  id,
  { dynasty, composition = GRAND_ARMY, strength, mount, general, upgrade } = {},
) => {
  const data = getArmyData({
    data: dataset,
    armyComposition: composition,
    dynasty,
  });
  const unit = ["characters", "core", "special", "rare"]
    .flatMap((type) => data[type])
    .find((unit) => unit.id === id);

  return {
    ...unit,
    id: `${id}.${Math.random()}`,
    strength: strength || unit.minimum,
    command: unit.command?.map((command) => ({
      ...command,
      active: Boolean(general && command.name_en === "General"),
    })),
    mounts: unit.mounts?.map((item) => ({
      ...item,
      active: item.name_en === mount,
    })),
    options: unit.options?.map((option) =>
      option.id === upgrade ? { ...option, active: true } : option,
    ),
  };
};
const makeList = (list) => ({
  id: "list",
  army: GRAND_ARMY,
  armyComposition: GRAND_ARMY,
  compositionRule: "open-war",
  points: 2000,
  characters: [],
  core: [],
  special: [],
  rare: [],
  mercenaries: [],
  allies: [],
  ...list,
});
const validate = (list) => validateList({ list, language: "en", intl });
const hasError = (list, expected) =>
  validate(list).some((error) =>
    Object.keys(expected).every((key) => error[key] === expected[key]),
  );
const getUnitIds = (dynasty, type, composition = GRAND_ARMY) =>
  getArmyData({ data: dataset, armyComposition: composition, dynasty })[
    type
  ].map(({ id }) => id);

describe("dynasty data", () => {
  test("only the Grand Army and Royal Host can select a dynasty", () => {
    const ids = Object.keys(dynastyRules);

    expect(getDynasties(army, GRAND_ARMY).map(({ id }) => id)).toEqual(ids);
    expect(getDynasties(army, ROYAL_HOST).map(({ id }) => id)).toEqual(ids);
    expect(getDynasties(army, "mortuary-cults")).toEqual([]);
    expect(getDynasties(undefined, GRAND_ARMY)).toEqual([]);
  });

  test("adds units to the categories of the dynasty", () => {
    [GRAND_ARMY, ROYAL_HOST].forEach((composition) => {
      expect(getUnitIds(null, "core", composition)).not.toContain("ushabti");
      expect(getUnitIds("quatar", "core", composition)).toContain("ushabti");
      expect(getUnitIds("quatar", "rare", composition)).toContain(
        "venerable-ushabti",
      );
      expect(getUnitIds("lybaras", "special", composition)).toContain(
        "necroserpents-special",
      );
    });
    expect(getUnitIds("khemri", "special")).not.toContain(
      "tomb-guard-chariots",
    );
    expect(getUnitIds("rasetra", "special")).toContain("tomb-guard-chariots");
    expect(getUnitIds(undefined, "core", "mortuary-cults")).toContain(
      "ushabti",
    );
  });

  test("Royal Honour Guard costs points per unit, others per model", () => {
    const getUpgradePoints = (id, dynasty, upgrade) =>
      getUnitPoints(getUnit(id, { dynasty, strength: 10, upgrade }), {}) -
      getUnitPoints(getUnit(id, { dynasty, strength: 10 }), {});

    expect(
      getUpgradePoints("tomb-guard", "rasetra", "royal-honour-guard"),
    ).toBe(2);
    expect(
      getUpgradePoints("skeleton-warriors", "khemri", "khemrian-spearmen"),
    ).toBe(10);
    expect(
      getUpgradePoints("ushabti-special", "quatar", "alabaster-sentinels"),
    ).toBe(20);
  });
});

describe("changing the dynasty", () => {
  const upgradedUnit = getUnit("skeleton-warriors", {
    dynasty: "khemri",
    upgrade: "khemrian-spearmen",
  });
  const isActive = (list) =>
    list.core[0].options.find(({ id }) => id === "khemrian-spearmen").active;

  test("deselects upgrades of the previous dynasty only", () => {
    const state = [makeList({ dynasty: "khemri", core: [upgradedUnit] })];
    const update = (payload) =>
      listsReducer(state, updateList({ listId: "list", ...payload }))[0];

    expect(isActive(update({ name: "New name" }))).toBe(true);
    expect(isActive(update({ dynasty: "khemri" }))).toBe(true);
    expect(isActive(update({ dynasty: "zandri" }))).toBe(false);
    expect(isActive(update({ dynasty: null }))).toBe(false);
    expect(update({ dynasty: null }).dynasty).toBe(null);
  });

  test("deselects upgrades of favorites from another dynasty", () => {
    const state = listsReducer(
      [makeList({ dynasty: "zandri" })],
      addUnit({ listId: "list", type: "core", unit: upgradedUnit }),
    );

    expect(isActive(state[0])).toBe(false);
  });

  test("keeps units without dynasty options untouched", () => {
    const unit = getUnit("carrion");

    expect(deselectDynastyOptions(unit, "khemri")).toBe(unit);
  });

  test("reports units of another dynasty", () => {
    const special = [getUnit("tomb-guard-chariots", { dynasty: "rasetra" })];
    const error = {
      message: "misc.error.dynastyUnit",
      name: "Tomb Guard Chariots",
    };

    expect(hasError(makeList({ dynasty: "rasetra", special }), error)).toBe(
      false,
    );
    expect(hasError(makeList({ dynasty: "khemri", special }), error)).toBe(
      true,
    );
    expect(hasError(makeList({ special }), error)).toBe(true);
  });
});

describe("dynasty validation", () => {
  test("Khemri limits Tomb Kings and monstrous units", () => {
    const kings = [getUnit("tomb-king"), getUnit("tomb-king")];
    const special = [
      getUnit("carrion"),
      getUnit("tomb-scorpion"),
      getUnit("necropolis-knights"),
    ];
    const monsters = { message: "misc.error.dynastyMonsters", diff: 1 };
    const maxKings = { message: "misc.error.maxUnits", name: "Tomb King" };

    expect(
      hasError(makeList({ dynasty: "khemri", characters: kings }), maxKings),
    ).toBe(true);
    expect(hasError(makeList({ characters: kings }), maxKings)).toBe(false);
    expect(hasError(makeList({ dynasty: "khemri", special }), monsters)).toBe(
      true,
    );
    expect(hasError(makeList({ special }), monsters)).toBe(false);
    expect(
      hasError(makeList({ dynasty: "khemri", special, points: 3000 }), {
        message: "misc.error.dynastyMonsters",
      }),
    ).toBe(false);
  });

  test("Khemri allows one monstrous unit in Battle March", () => {
    const makeBattleMarch = (special) =>
      makeList({
        dynasty: "khemri",
        points: 600,
        compositionRule: "battle-march",
        special,
      });
    const error = { message: "misc.error.dynastyMonsters" };

    expect(hasError(makeBattleMarch([getUnit("carrion")]), error)).toBe(false);
    expect(
      hasError(
        makeBattleMarch([getUnit("carrion"), getUnit("carrion")]),
        error,
      ),
    ).toBe(true);
  });

  test("Rasetra requires a Royal Herald and Mortuary Priests", () => {
    const herald = { message: "misc.error.minUnits", name: "Royal Herald" };
    const priests = { message: "misc.error.minUnits", name: "Mortuary Priest" };
    const list = makeList({
      dynasty: "rasetra",
      characters: [getUnit("mortuary-priest")],
    });

    expect(hasError(list, herald)).toBe(true);
    expect(hasError(list, { ...priests, min: 2 })).toBe(true);

    list.characters.push(getUnit("royal-herald"), getUnit("mortuary-priest"));
    expect(hasError(list, herald)).toBe(false);
    expect(hasError(list, priests)).toBe(false);
  });

  test("Rasetra limits Tomb Guard Chariots in the Grand Army only", () => {
    const getSpecial = (composition) =>
      [1, 2].map(() =>
        getUnit("tomb-guard-chariots", { dynasty: "rasetra", composition }),
      );
    const error = {
      message: "misc.error.maxUnits",
      name: "Tomb Guard Chariots",
    };

    expect(
      hasError(
        makeList({ dynasty: "rasetra", special: getSpecial(GRAND_ARMY) }),
        error,
      ),
    ).toBe(true);
    expect(
      hasError(
        makeList({
          dynasty: "rasetra",
          armyComposition: ROYAL_HOST,
          special: getSpecial(ROYAL_HOST),
        }),
        error,
      ),
    ).toBe(false);
  });

  test("Zandri requires the general and other characters on chariots", () => {
    const mount = "Skeleton Chariot";
    const makeZandri = (generalMount, others) =>
      makeList({
        dynasty: "zandri",
        characters: [
          getUnit("tomb-king", { general: true, mount: generalMount }),
          ...others.map((mount) => getUnit("royal-herald", { mount })),
        ],
      });
    const general = { message: "misc.error.dynastyGeneralMount", name: mount };
    const others = { message: "misc.error.dynastyCharacterMounts", min: 2 };

    expect(hasError(makeZandri("On foot", [mount, mount]), general)).toBe(true);
    expect(hasError(makeZandri("On foot", [mount, mount]), others)).toBe(false);
    expect(hasError(makeZandri(mount, [mount, "On foot"]), general)).toBe(
      false,
    );
    expect(hasError(makeZandri(mount, [mount, "On foot"]), others)).toBe(true);
  });

  test("Lybaras limits Royal Archers and requires constructs", () => {
    const makeLybaras = (units, special = []) =>
      makeList({
        dynasty: "lybaras",
        special,
        core: units.map(([strength, upgrade]) =>
          getUnit("skeleton-archers", {
            dynasty: "lybaras",
            strength,
            upgrade,
          }),
        ),
      });
    const largest = { message: "misc.error.dynastyLargestUnit" };
    const tooMany = { message: "misc.error.maxUnits", name: "Royal Archers" };
    const royal = "royal-archers";
    const constructs = {
      message: "misc.error.minUnits",
      name: "Sepulchral Stalkers or Necropolis Knights",
    };

    expect(hasError(makeLybaras([[10, royal], [20]]), largest)).toBe(false);
    // The size input stores strings
    expect(hasError(makeLybaras([["100", royal], ["20"]]), largest)).toBe(true);
    expect(hasError(makeLybaras([[10, royal]]), largest)).toBe(true);
    expect(hasError(makeLybaras([[10, royal], [20]]), tooMany)).toBe(false);
    expect(
      hasError(makeLybaras([[10, royal], [10, royal], [20]]), tooMany),
    ).toBe(true);
    expect(hasError(makeLybaras([]), constructs)).toBe(true);
    expect(
      hasError(makeLybaras([], [getUnit("necropolis-knights")]), constructs),
    ).toBe(false);
  });

  test("Quatar limits its additional units", () => {
    const getUnits = (id, count) =>
      Array.from({ length: count }, () => getUnit(id, { dynasty: "quatar" }));
    const error = { message: "misc.error.maxUnits" };

    expect(
      hasError(
        makeList({
          dynasty: "quatar",
          core: getUnits("ushabti", 1),
          rare: getUnits("venerable-ushabti", 2),
        }),
        error,
      ),
    ).toBe(false);
    expect(
      hasError(
        makeList({ dynasty: "quatar", core: getUnits("ushabti", 2) }),
        error,
      ),
    ).toBe(true);
    expect(
      hasError(
        makeList({ dynasty: "quatar", rare: getUnits("venerable-ushabti", 3) }),
        error,
      ),
    ).toBe(true);
  });

  test("Bhagar requires steeds and cavalry, cohorts count", () => {
    const mount = "Barded Skeletal Steed";
    const riders = { message: "misc.error.dynastyCharacterMounts", min: 1 };
    const cavalry = { message: "misc.error.minUnits", section: "core" };
    const list = makeList({
      dynasty: "bhagar",
      points: 1000,
      armyComposition: ROYAL_HOST,
      characters: [getUnit("tomb-prince", { general: true, mount })],
      core: [getUnit("skeleton-chariots")],
    });

    expect(hasError(list, riders)).toBe(true);
    expect(hasError(list, { message: "misc.error.dynastyGeneralMount" })).toBe(
      false,
    );
    expect(hasError(list, cavalry)).toBe(true);

    list.characters.push(getUnit("royal-herald", { mount }));
    list.core.push(
      getUnit("skeleton-cavalry-cohort", { composition: ROYAL_HOST }),
    );
    expect(hasError(list, riders)).toBe(false);
    expect(hasError(list, cavalry)).toBe(false);
  });

  test("Bhagar limits upgrades per 1000 points", () => {
    const makeBhagar = (points) =>
      makeList({
        dynasty: "bhagar",
        points,
        core: [1, 2].map(() =>
          getUnit("skeleton-horsemen", {
            dynasty: "bhagar",
            upgrade: "bhagaran-cavalry",
          }),
        ),
      });
    const error = { message: "misc.error.maxUnits", name: "Bhagaran Cavalry" };

    expect(hasError(makeBhagar(1999), error)).toBe(true);
    expect(hasError(makeBhagar(2000), error)).toBe(false);
  });
});

describe("dynasty notes", () => {
  const getNotes = (id, dynasty, options) =>
    getUnitNotes({
      unit: getUnit(id, { dynasty, ...options }),
      armyComposition: options?.composition || GRAND_ARMY,
      compositionRule: options?.compositionRule || "open-war",
      dynasty,
      language: options?.language || "en",
    });

  test("adds the limitations of the dynasty to the existing ones", () => {
    const grandArmyNote =
      "1+ Tomb King or Tomb Prince, 0-1 Tomb King or High Priest per 1000 points";

    expect(getNotes("tomb-king")).toBe(grandArmyNote);
    expect(getNotes("tomb-king", "khemri")).toBe(
      `${grandArmyNote}, 0-1 Tomb King`,
    );
    expect(getNotes("royal-herald")).toBe("");
    expect(getNotes("royal-herald", "rasetra")).toBe("1+ Royal Herald");
    expect(getNotes("royal-herald", "rasetra", { language: "de" })).toBe(
      "1+ Königlicher Herold",
    );
    expect(getNotes("royal-herald", "rasetra", { language: "fr" })).toBe(
      "1+ Royal Herald",
    );
    expect(getNotes("necroserpents-special", "lybaras")).toBe(
      "0-1 unit of Necroserpents",
    );
    expect(getNotes("necroserpents-special", "quatar")).toBe(
      "0-1 unit of Necroserpents per 1000 points",
    );
  });

  test("keeps the notes of the composition rule", () => {
    expect(
      getNotes("tomb-king", "khemri", { compositionRule: "battle-march" }),
    ).toBe("No Tomb Kings or High Priests may be taken in Battle March");
  });

  test("every unit limited by a dynasty has a note", () => {
    [GRAND_ARMY, ROYAL_HOST].forEach((composition) => {
      Object.entries(dynastyRules).forEach(([dynasty, rules]) => {
        const data = getArmyData({
          data: dataset,
          armyComposition: composition,
          dynasty,
        });
        const units = ["characters", "core", "special", "rare"].flatMap(
          (type) => data[type],
        );
        const limitedIds = ["characters", "core", "special", "rare"]
          .flatMap((type) => rules[type] || [])
          .filter(
            ({ armyComposition }) =>
              !armyComposition || armyComposition.includes(composition),
          )
          .flatMap(({ ids }) => ids);
        const limitedUnits = units.filter(
          ({ id, name_en, mounts }) =>
            limitedIds.includes(id) ||
            rules.maxTroopTypes?.types.includes(
              getUnitRuleData(name_en)?.troopType,
            ) ||
            mounts?.some((mount) =>
              rules.mountedCharacters?.mounts.includes(mount.name_en),
            ),
        );

        expect(limitedUnits.length).toBeGreaterThan(0);
        limitedUnits.forEach((unit) => {
          expect(
            unit.dynastyNotes?.[dynasty] ||
              unit.armyComposition[composition].notes,
            `${unit.id} (${dynasty}, ${composition})`,
          ).toBeTruthy();
          if (!unit.armyComposition[composition].dynasty) {
            expect(
              unit.dynastyNotes?.[dynasty],
              `${unit.id} (${dynasty}, ${composition})`,
            ).toBeTruthy();
          }
        });
      });
    });
  });
});
