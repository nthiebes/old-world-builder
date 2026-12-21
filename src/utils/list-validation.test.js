import { describe, expect, test } from "vitest";
import { getListPointIssues, getListValidationIssues } from "./list-validation";

const intl = {
  formatMessage: ({ id }) => id,
};

const makeUnit = ({ id, name_en, points = 0, strength = 1 }) => ({
  id,
  name_en,
  points,
  strength,
  command: [],
  options: [],
  mounts: [],
  items: [],
  equipment: [],
  armor: [],
});

const makeCharacter = ({ id, name_en, points = 0 }) => ({
  ...makeUnit({ id, name_en, points }),
  command: [{ name_en: "General", active: true, points: 0 }],
});

const baseList = {
  army: "empire-of-man",
  armyComposition: "empire-of-man",
  points: 2000,
  characters: [],
  core: [
    makeUnit({ id: "unit-a.1", name_en: "Unit A", points: 500 }),
    makeUnit({ id: "unit-b.1", name_en: "Unit B" }),
    makeUnit({ id: "unit-c.1", name_en: "Unit C" }),
  ],
  special: [],
  rare: [],
  mercenaries: [],
  allies: [],
};

describe("getListPointIssues", () => {
  test("returns no point issues for a balanced list", () => {
    const list = {
      ...baseList,
      characters: [
        makeCharacter({ id: "baron.1", name_en: "Baron", points: 500 }),
      ],
    };

    expect(getListPointIssues({ list, intl })).toEqual([]);
  });

  test("includes the section, limit and needed list size when characters exceed 50%", () => {
    const list = {
      ...baseList,
      characters: [
        makeCharacter({ id: "baron.1", name_en: "Baron", points: 1200 }),
      ],
    };

    const issues = getListPointIssues({ list, intl });

    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({
      section: "characters",
      sectionName: "editor.characters",
      message: "editor.validationPointsTooMany",
      rule: "editor.validationPointsTooManyRule",
      fix: "editor.validationPointsTooManyFix",
      points: 1200,
      limit: 1000,
      diff: 200,
      percent: 50,
      neededPoints: 2400,
    });
  });

  test("reports missing core points", () => {
    const list = {
      ...baseList,
      characters: [
        makeCharacter({ id: "baron.1", name_en: "Baron", points: 500 }),
      ],
      core: [
        makeUnit({ id: "unit-a.1", name_en: "Unit A" }),
        makeUnit({ id: "unit-b.1", name_en: "Unit B" }),
        makeUnit({ id: "unit-c.1", name_en: "Unit C" }),
      ],
    };

    const issues = getListPointIssues({ list, intl });

    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({
      section: "core",
      message: "editor.validationPointsMissing",
      fix: "editor.validationPointsMissingFix",
      diff: 500,
      limit: 500,
      percent: 25,
    });
  });
});

describe("getListValidationIssues", () => {
  test("combines rule errors and point issues", () => {
    const list = {
      ...baseList,
      characters: [],
      core: [
        makeUnit({ id: "unit-a.1", name_en: "Unit A" }),
        makeUnit({ id: "unit-b.1", name_en: "Unit B" }),
        makeUnit({ id: "unit-c.1", name_en: "Unit C" }),
      ],
    };

    const issues = getListValidationIssues({ list, language: "en", intl });
    const messages = issues.map(({ message }) => message);

    expect(messages).toContain("misc.error.noGeneral");
    expect(messages).toContain("editor.validationPointsMissing");
  });

  test("returns no issues for a valid list", () => {
    const list = {
      ...baseList,
      characters: [
        makeCharacter({ id: "baron.1", name_en: "Baron", points: 500 }),
      ],
    };

    expect(getListValidationIssues({ list, language: "en", intl })).toEqual([]);
  });
});
