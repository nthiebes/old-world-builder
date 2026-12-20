import { describe, expect, test } from "vitest";
import { collectUniqueRules } from "./list-rules";

describe("collectUniqueRules", () => {
  test("collects, deduplicates and sorts special rules across units and detachments", () => {
    const list = {
      characters: [
        {
          specialRules: {
            name_en: "Stubborn, Hatred (Warriors of Chaos), Unknown Rule",
          },
        },
      ],
      core: [
        {
          specialRules: { name_en: "Stubborn, Drilled" },
        },
      ],
      special: [
        {
          detachments: [
            {
              specialRules: { name_en: "Hatred (Beastmen Brayherds)" },
            },
          ],
        },
      ],
      rare: [],
      allies: [],
      mercenaries: [],
    };

    const rules = collectUniqueRules(list, "empire-of-man");

    expect(rules.map(({ displayName }) => displayName)).toEqual([
      "Drilled",
      "Hatred (Warriors of Chaos)",
      "Stubborn",
    ]);
    expect(rules.find(({ displayName }) => displayName === "Stubborn")).toEqual(
      {
        displayName: "Stubborn",
        rulePath: "special-rules/stubborn",
        pageRef: "RB, p. 178",
      },
    );
  });

  test("uses army-composition specific special rules and returns empty for no rules", () => {
    const list = {
      characters: [
        {
          armyComposition: {
            "empire-of-man": {
              specialRules: { name_en: "Stubborn" },
            },
          },
          specialRules: { name_en: "Drilled" },
        },
      ],
      core: [],
      special: [],
      rare: [],
      allies: [],
      mercenaries: [],
    };

    expect(
      collectUniqueRules(list, "empire-of-man").map(
        ({ displayName }) => displayName,
      ),
    ).toEqual(["Stubborn"]);
    expect(collectUniqueRules({}, "empire-of-man")).toEqual([]);
  });
});
