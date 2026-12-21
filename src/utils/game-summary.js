import {
  getGameType,
  getListArmyComposition,
  getListUnits,
  getUnitRecordPoints,
  getVictoryPointsSummary,
} from "./game-session";
import { getUnitName } from "./unit";

export const getCasualtyLines = ({ list, records = {}, language = "en" }) => {
  if (!list) {
    return [];
  }

  const armyComposition = getListArmyComposition(list);
  const lines = [];

  for (const { type, unit } of getListUnits(list)) {
    const record = records[unit.id];

    if (!record) {
      continue;
    }

    const points = getUnitRecordPoints({
      unit,
      type,
      armyComposition,
      record,
    });

    if (!points) {
      continue;
    }

    lines.push({
      unitId: unit.id,
      type,
      name: getUnitName({ unit, language }),
      status: record.status || null,
      points,
    });
  }

  return lines;
};

export const getBattleSummaryData = ({ list, session, language = "en" }) => {
  const gameType = getGameType(session.gameType);
  const own = getVictoryPointsSummary({
    enemyList: session.opponentList,
    enemyRecords: session.casualties.opponent,
    gameType: session.gameType,
    banners: session.banners.own,
    scenarioPoints: session.scenarioPoints.own,
  });
  const opponent = getVictoryPointsSummary({
    enemyList: list,
    enemyRecords: session.casualties.own,
    gameType: session.gameType,
    banners: session.banners.opponent,
    scenarioPoints: session.scenarioPoints.opponent,
  });
  const rounds = Array.from({ length: gameType.rounds }, (_, index) => ({
    round: index + 1,
    own: 0,
    opponent: 0,
  }));

  const addToRounds = (byTurn, key) => {
    for (const [turn, points] of Object.entries(byTurn || {})) {
      const round = Math.min(
        gameType.rounds,
        Math.max(1, Math.ceil(Number(turn) / 2)),
      );
      rounds[round - 1][key] += points;
    }
  };

  addToRounds(own.casualtyByTurn, "own");
  addToRounds(opponent.casualtyByTurn, "opponent");

  return {
    gameType,
    own,
    opponent,
    difference: own.total - opponent.total,
    rounds,
    // Our units lost, which score for the opponent.
    ownCasualties: getCasualtyLines({
      list,
      records: session.casualties.own,
      language,
    }),
    // Enemy units lost, which score for us.
    opponentCasualties: getCasualtyLines({
      list: session.opponentList,
      records: session.casualties.opponent,
      language,
    }),
  };
};
