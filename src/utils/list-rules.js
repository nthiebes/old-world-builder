import { normalizeRuleName } from "./string";
import { rulesMap, synonyms } from "../components/rules-index/rules-map";

export const collectUniqueRules = (list, armyComposition) => {
  const allUnits = [
    ...(list.characters || []),
    ...(list.core || []),
    ...(list.special || []),
    ...(list.rare || []),
    ...(list.allies || []),
    ...(list.mercenaries || []),
  ];
  const seen = new Map();

  for (const unit of allUnits) {
    const processRules = (sr) => {
      if (!sr?.name_en) return;
      for (const rawName of sr.name_en.split(", ")) {
        const displayName = rawName.replace(/\s\{.*?\}/g, "").trim();
        if (!displayName) continue;
        const normalized = normalizeRuleName(displayName);
        if (seen.has(normalized)) continue;
        const synonym = synonyms[normalized];
        const ruleData = rulesMap[normalized] || rulesMap[synonym];
        if (ruleData?.url) {
          seen.set(normalized, {
            displayName,
            rulePath: ruleData.url,
            pageRef: ruleData.page || null,
          });
        }
      }
    };

    processRules(
      unit.armyComposition?.[armyComposition]?.specialRules ||
        unit.specialRules,
    );
    for (const det of unit.detachments || []) {
      processRules(
        det.armyComposition?.[armyComposition]?.specialRules ||
          det.specialRules,
      );
    }
  }

  return Array.from(seen.values()).sort((a, b) =>
    a.displayName.localeCompare(b.displayName),
  );
};
