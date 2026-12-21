import { getPoints } from "./points";
import { getMaxPercentData, getMinPercentData } from "./rules";
import { validateList } from "./validation";

const getPointIssue = ({ section, kind, points, data, armyPoints, intl }) => {
  const sectionName = intl.formatMessage({ id: `editor.${section}` });
  const { diff, points: limit, percent } = data;
  const base = {
    section,
    sectionName,
    points,
    limit,
    diff,
    armyPoints,
    percent,
  };

  if (kind === "missing") {
    return {
      ...base,
      message: "editor.validationPointsMissing",
      rule: "editor.validationPointsMissingRule",
      fix: "editor.validationPointsMissingFix",
    };
  }

  return {
    ...base,
    message: "editor.validationPointsTooMany",
    rule: "editor.validationPointsTooManyRule",
    fix: "editor.validationPointsTooManyFix",
    neededPoints:
      percent > 0 ? Math.ceil((points * 100) / percent) : armyPoints,
  };
};

export const getListPointIssues = ({ list, intl }) => {
  const armyComposition = list.armyComposition || list.army;
  const armyPoints = list.points;
  const pointIssues = [];

  if (list.lords) {
    const lordsPoints = getPoints({ list, type: "lords" });
    const lordsData = getMaxPercentData({
      type: "lords",
      armyPoints,
      points: lordsPoints,
      armyComposition,
    });
    if (lordsData?.diff > 0) {
      pointIssues.push(
        getPointIssue({
          section: "lords",
          kind: "tooMany",
          points: lordsPoints,
          data: lordsData,
          armyPoints,
          intl,
        }),
      );
    }

    const heroesPoints = getPoints({ list, type: "heroes" });
    const heroesData = getMaxPercentData({
      type: "heroes",
      armyPoints,
      points: heroesPoints,
      armyComposition,
    });
    if (heroesData?.diff > 0) {
      pointIssues.push(
        getPointIssue({
          section: "heroes",
          kind: "tooMany",
          points: heroesPoints,
          data: heroesData,
          armyPoints,
          intl,
        }),
      );
    }
  }

  if (list.characters) {
    const charactersPoints = getPoints({ list, type: "characters" });
    const charactersData = getMaxPercentData({
      type: "characters",
      armyPoints,
      points: charactersPoints,
      armyComposition,
    });
    if (charactersData?.diff > 0) {
      pointIssues.push(
        getPointIssue({
          section: "characters",
          kind: "tooMany",
          points: charactersPoints,
          data: charactersData,
          armyPoints,
          intl,
        }),
      );
    }
  }

  const corePoints = getPoints({ list, type: "core" });
  const coreData = getMinPercentData({
    type: "core",
    armyPoints,
    points: corePoints,
    armyComposition,
  });
  if (coreData?.diff > 0) {
    pointIssues.push(
      getPointIssue({
        section: "core",
        kind: "missing",
        points: corePoints,
        data: coreData,
        armyPoints,
        intl,
      }),
    );
  }

  const specialPoints = getPoints({ list, type: "special" });
  const specialData = getMaxPercentData({
    type: "special",
    armyPoints,
    points: specialPoints,
    armyComposition,
  });
  if (specialData?.diff > 0) {
    pointIssues.push(
      getPointIssue({
        section: "special",
        kind: "tooMany",
        points: specialPoints,
        data: specialData,
        armyPoints,
        intl,
      }),
    );
  }

  const rarePoints = getPoints({ list, type: "rare" });
  const rareData = getMaxPercentData({
    type: "rare",
    armyPoints,
    points: rarePoints,
    armyComposition,
  });
  if (rareData?.diff > 0) {
    pointIssues.push(
      getPointIssue({
        section: "rare",
        kind: "tooMany",
        points: rarePoints,
        data: rareData,
        armyPoints,
        intl,
      }),
    );
  }

  if (list.mercenaries) {
    const mercenariesPoints = getPoints({ list, type: "mercenaries" });
    const mercenariesData = getMaxPercentData({
      type: "mercenaries",
      armyPoints,
      points: mercenariesPoints,
      armyComposition,
    });
    if (mercenariesData?.diff > 0) {
      pointIssues.push(
        getPointIssue({
          section: "mercenaries",
          kind: "tooMany",
          points: mercenariesPoints,
          data: mercenariesData,
          armyPoints,
          intl,
        }),
      );
    }
  }

  if (list.allies) {
    const alliesPoints = getPoints({ list, type: "allies" });
    const alliesData = getMaxPercentData({
      type: "allies",
      armyPoints,
      points: alliesPoints,
      armyComposition,
    });
    if (alliesData?.diff > 0) {
      pointIssues.push(
        getPointIssue({
          section: "allies",
          kind: "tooMany",
          points: alliesPoints,
          data: alliesData,
          armyPoints,
          intl,
        }),
      );
    }
  }

  return pointIssues;
};

export const getListValidationIssues = ({ list, language, intl }) => {
  const validationIssues = validateList({ list, language, intl }).filter(
    ({ section }) => section !== "home",
  );

  return [...validationIssues, ...getListPointIssues({ list, intl })];
};
