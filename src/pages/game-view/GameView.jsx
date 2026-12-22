import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FormattedMessage, useIntl } from "react-intl";
import { Helmet } from "react-helmet-async";
import classNames from "classnames";

import { Header, Main } from "../../components/page";
import { Stats } from "../../components/stats";
import { Button } from "../../components/button";
import { NumberInput } from "../../components/number-input";
import { Icon } from "../../components/icon";
import { Select } from "../../components/select";
import { Dialog } from "../../components/dialog";
import {
  LocalizedRuleLink,
  RulesIndex,
  RulesLinksText,
  RuleWithIcon,
  RulesWithIcon,
} from "../../components/rules-index";
import { GeneratedSpells } from "../../components/generated-spells/GeneratedSpells";
import {
  getAllOptions,
  getUnitGeneratedSpellCount,
  getUnitLoresWithSpells,
} from "../../utils/unit";
import { getUnitPoints, getPoints, getAllPoints } from "../../utils/points";
import { useLanguage } from "../../utils/useLanguage";
import { getStats, getUnitName } from "../../utils/unit";
import { editUnit } from "../../state/lists";
import { updateSetting } from "../../state/settings";
import { getGameSystems } from "../../utils/game-systems";
import {
  GAME_TYPES,
  OWF_TOURNAMENT_TABLES,
  PHASES,
  UNIT_CATEGORIES,
  advancePhase,
  createGameSession,
  getCasualtyPointsForRound,
  getGameType,
  getListArmyComposition,
  getListUnits,
  getPhaseReminders,
  getSectionStatusCounts,
  getSpellMessageId,
  getTotalTurns,
  getTurnNumber,
  getOwfTournamentResult,
  getUnitRecordPoints,
  getVictoryPointsSummary,
  normalizeGameSession,
  parseImportedList,
  previousPhase,
  restoreHistoryEntry,
  setDetachmentCount,
  setUnitStatus,
  undoLastAction,
  withHistory,
} from "../../utils/game-session";
import { getBattleSummaryData } from "../../utils/game-summary";
import { getGameMapsForType, resolveGameMap } from "../../utils/game-maps";
import { BattlefieldInfo } from "./BattlefieldMap";

import "./GameView.css";

const GAME_SESSIONS_KEY = "owb.gameSessions";

const NEW_GAME_FORMATS = [
  "matched-play",
  "old-world-federation",
  "warhammer-battles",
  "battle-march",
];

const UNIT_STATUS_OPTIONS = [
  { value: "", labelId: "game.status.alive", icon: "check" },
  { value: "25", labelId: "game.status.reduced", icon: "down" },
  { value: "fleeing", labelId: "misc.fleeing", icon: "back" },
  { value: "dead", labelId: "misc.dead", icon: "close" },
];

const SPELL_TYPE_LABEL_IDS = {
  Enchantment: "game.spellType.enchantment",
  Hex: "game.spellType.hex",
  Conveyance: "game.spellType.conveyance",
  "Magic Missile": "game.spellType.magicMissile",
  "Magical Vortex": "game.spellType.magicalVortex",
  Assailment: "game.spellType.assailment",
};

const readGameSessions = () => {
  try {
    const stored = localStorage.getItem(GAME_SESSIONS_KEY);
    const parsed = stored ? JSON.parse(stored) : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
};

const loadGameSession = (listId, list) =>
  normalizeGameSession(readGameSessions()[listId], list);

const saveGameSession = (listId, session) => {
  try {
    const sessions = readGameSessions();
    sessions[listId] = session;
    localStorage.setItem(GAME_SESSIONS_KEY, JSON.stringify(sessions));
  } catch {}
};

export const GameView = () => {
  const { listId } = useParams();
  const { language } = useLanguage();
  const intl = useIntl();
  const dispatch = useDispatch();
  const list = useSelector((state) =>
    state.lists.find(({ id }) => listId === id),
  );
  const settings = useSelector((state) => state.settings);
  const {
    showPoints,
    showSpecialRules,
    showStats,
    showPageNumbers,
    showVictoryPoints,
    showCustomNotes,
    showGeneratedSpells,
    gameWakeLock,
    gameVibration,
  } = settings;
  const [sessionState, setSessionState] = useState(() => ({
    listId,
    hydrated: Boolean(list),
    session: loadGameSession(listId, list),
  }));
  const [collapsedSections, setCollapsedSections] = useState({});
  const [importError, setImportError] = useState(false);
  const [pendingImport, setPendingImport] = useState(null);
  const [setupOpen, setSetupOpen] = useState(false);
  const [newGameOpen, setNewGameOpen] = useState(false);
  const [newGameDraft, setNewGameDraft] = useState(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [scoreDetailsOpen, setScoreDetailsOpen] = useState(false);
  const [historyFilterRound, setHistoryFilterRound] = useState("all");
  const [historyFilterPhase, setHistoryFilterPhase] = useState("all");
  const [summaryCopied, setSummaryCopied] = useState(false);
  const [summaryCopyError, setSummaryCopyError] = useState(false);

  const session =
    sessionState.hydrated && sessionState.listId === listId
      ? sessionState.session
      : loadGameSession(listId, list);

  useEffect(() => {
    if (list && (!sessionState.hydrated || sessionState.listId !== listId)) {
      setSessionState({
        listId,
        hydrated: true,
        session: loadGameSession(listId, list),
      });
    }
  }, [list, listId, sessionState.hydrated, sessionState.listId]);

  useEffect(() => {
    if (list && sessionState.hydrated && sessionState.listId === listId) {
      saveGameSession(listId, sessionState.session);
    }
  }, [list, listId, sessionState]);

  useEffect(() => {
    if (
      !list ||
      !gameWakeLock ||
      session.finished ||
      typeof navigator === "undefined" ||
      !("wakeLock" in navigator)
    ) {
      return undefined;
    }

    let sentinel = null;
    let cancelled = false;

    const requestWakeLock = async () => {
      if (document.visibilityState !== "visible" || sentinel) {
        return;
      }
      try {
        const lock = await navigator.wakeLock.request("screen");
        if (cancelled) {
          await lock.release();
          return;
        }
        sentinel = lock;
      } catch {}
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        requestWakeLock();
      }
    };

    requestWakeLock();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (sentinel) {
        sentinel.release().catch(() => {});
        sentinel = null;
      }
    };
  }, [list, gameWakeLock, session.finished]);

  const updateSession = (updater) => {
    setSessionState((current) => ({
      listId,
      hydrated: true,
      session: updater(
        current.hydrated && current.listId === listId
          ? current.session
          : loadGameSession(listId, list),
      ),
    }));
  };

  const commitSession = (updater, historyMeta) => {
    setSessionState((currentState) => {
      const current =
        currentState.hydrated && currentState.listId === listId
          ? currentState.session
          : loadGameSession(listId, list);
      const next = updater(current);

      if (!next || next === current) {
        return currentState;
      }

      return {
        listId,
        hydrated: true,
        session: historyMeta ? withHistory(current, next, historyMeta) : next,
      };
    });
  };

  const handleCustomNoteChange = ({ value, type: unitType, unitId }) => {
    dispatch(
      editUnit({
        listId,
        type: unitType,
        unitId,
        customNote: value,
      }),
    );
  };

  const updateLocalSettings = (newSettings) => {
    localStorage.setItem("owb.settings", JSON.stringify(newSettings));
  };

  if (!list) {
    return (
      <>
        <Header
          to={`/editor/${listId}`}
          headline={intl.formatMessage({
            id: "duplicate.title",
          })}
        />
        <Main />
      </>
    );
  }

  const armyComposition = list.armyComposition || list.army;
  const compositionRule = list.compositionRule;
  const allPoints = getAllPoints(list);
  const gameSystems = getGameSystems();

  const getArmyDisplayName = (armyList) => {
    if (!armyList) {
      return "";
    }
    const gameData =
      gameSystems.find(({ id }) => id === armyList.game) ||
      gameSystems.find(({ id }) => id === "the-old-world");
    const army = gameData?.armies?.find(({ id }) => id === armyList.army);
    return army?.[`name_${language}`] || army?.name_en || armyList.army;
  };

  const game = gameSystems.find((game) => game.id === list.game);
  const army = game?.armies.find((army) => army.id === list.army);
  const armyName =
    army?.[`name_${language}`] || army?.name_en || getArmyDisplayName(list);

  const opponentList = session.opponentList;
  const opponentArmyComposition = opponentList
    ? getListArmyComposition(opponentList)
    : null;
  const opponentArmyName = getArmyDisplayName(opponentList);

  const gameType = getGameType(session.gameType);
  const selectedMap = resolveGameMap(session.mapId, session.gameType);
  const draftGameType = newGameDraft
    ? getGameType(newGameDraft.gameType)
    : null;
  const draftMap = newGameDraft
    ? resolveGameMap(newGameDraft.mapId, newGameDraft.gameType)
    : null;
  const totalTurns = getTotalTurns(session.gameType);
  const turnNumber = getTurnNumber({
    round: session.round,
    activeSide: session.activeSide,
    firstSide: session.firstSide,
  });
  const activeList = session.activeSide === "own" ? list : opponentList;
  const reminders = getPhaseReminders({
    list: activeList,
    phase: session.phase,
    casualties: session.casualties[session.activeSide],
  });
  const phaseData = PHASES.find(({ id }) => id === session.phase) || PHASES[0];
  const ownVictoryPoints = getVictoryPointsSummary({
    enemyList: opponentList,
    enemyRecords: session.casualties.opponent,
    gameType: session.gameType,
    banners: session.banners.own,
    scenarioPoints: session.scenarioPoints.own,
  });
  const opponentVictoryPoints = getVictoryPointsSummary({
    enemyList: list,
    enemyRecords: session.casualties.own,
    gameType: session.gameType,
    banners: session.banners.opponent,
    scenarioPoints: session.scenarioPoints.opponent,
  });
  const difference = ownVictoryPoints.total - opponentVictoryPoints.total;
  const owfResult = getOwfTournamentResult({
    gameType: session.gameType,
    difference,
  });
  const owfScale = OWF_TOURNAMENT_TABLES[session.gameType] || null;
  const ownRoundCasualties = getCasualtyPointsForRound(
    ownVictoryPoints.casualtyByTurn,
    session.round,
  );
  const opponentRoundCasualties = getCasualtyPointsForRound(
    opponentVictoryPoints.casualtyByTurn,
    session.round,
  );
  const battleSummary = session.finished
    ? getBattleSummaryData({ list, session, language })
    : null;
  const nextState = advancePhase(session);
  const previousState = previousPhase(session);
  const canGoPrevious = previousState !== session;
  const selectedGameType = GAME_TYPES.find(({ id }) => id === gameType.id);
  const historyEntries = session.history || [];
  const lastHistoryEntry = historyEntries[historyEntries.length - 1];

  const spellsByType = reminders.spells.reduce((groups, spell) => {
    groups[spell.type] = groups[spell.type] || [];
    groups[spell.type].push(spell);
    return groups;
  }, {});

  const getPhaseLabel = (phaseId) => {
    const phase = PHASES.find(({ id }) => id === phaseId) || PHASES[0];
    return intl.formatMessage({ id: phase.labelId });
  };

  const getSideLabel = (side) =>
    intl.formatMessage({
      id: side === "own" ? "game.you" : "game.opponent",
    });

  const getStatusLabel = (status) => {
    if (status === "dead") {
      return intl.formatMessage({ id: "misc.dead" });
    }
    if (status === "fleeing") {
      return intl.formatMessage({ id: "misc.fleeing" });
    }
    if (status === "25") {
      return intl.formatMessage({ id: "game.status.reduced" });
    }
    if (!status) {
      return intl.formatMessage({ id: "game.status.detachments" });
    }
    return intl.formatMessage({ id: "game.status.alive" });
  };

  const getDifferenceText = (diff) => {
    if (diff === 0) {
      return intl.formatMessage({ id: "game.score.level" });
    }
    return intl.formatMessage(
      { id: diff > 0 ? "game.score.ahead" : "game.score.behind" },
      { diff: Math.abs(diff) },
    );
  };

  const getOwfResultText = (result) => {
    if (!result) {
      return "";
    }
    if (result.winner === null) {
      return intl.formatMessage({ id: "game.owf.resultLine.draw" });
    }
    return intl.formatMessage(
      {
        id:
          result.winner === "own"
            ? "game.owf.resultLine.own"
            : "game.owf.resultLine.opponent",
      },
      { result: intl.formatMessage({ id: result.labelId }) },
    );
  };

  const vibrate = (pattern = 15) => {
    if (
      !gameVibration ||
      typeof navigator === "undefined" ||
      typeof navigator.vibrate !== "function"
    ) {
      return;
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    try {
      navigator.vibrate(pattern);
    } catch {}
  };

  const toggleSetting = (key) => {
    const value = !settings[key];
    const newSettings = { ...settings, [key]: value };
    updateLocalSettings(newSettings);
    dispatch(updateSetting({ [key]: value }));
  };

  const settingsFilters = [
    {
      id: "specialRules",
      settingKey: "showSpecialRules",
      labelId: "export.specialRules",
      checked: showSpecialRules,
    },
    {
      id: "stats",
      settingKey: "showStats",
      labelId: "export.showStats",
      checked: showStats,
    },
    {
      id: "points",
      settingKey: "showPoints",
      labelId: "export.showPoints",
      checked: showPoints,
    },
    {
      id: "pages",
      settingKey: "showPageNumbers",
      labelId: "export.showPageNumbers",
      checked: showPageNumbers,
    },
    {
      id: "customNotes",
      settingKey: "showCustomNotes",
      labelId: "export.showCustomNotes",
      checked: showCustomNotes,
    },
    {
      id: "generatedSpells",
      settingKey: "showGeneratedSpells",
      labelId: "export.showGeneratedSpells",
      checked: showGeneratedSpells,
    },
    {
      id: "victory",
      settingKey: "showVictoryPoints",
      labelId: "export.showVictoryPoints",
      checked: showVictoryPoints,
    },
  ];

  const toggleSection = (key) => {
    setCollapsedSections((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const updateUnitCasualty = ({ side, unit, status }) => {
    const currentStatus = session.casualties[side]?.[unit.id]?.status || "";
    const nextStatus = status && status !== currentStatus ? status : "";

    if (nextStatus === currentStatus) {
      return;
    }

    const turn = getTurnNumber({
      round: session.round,
      activeSide: session.activeSide,
      firstSide: session.firstSide,
    });
    const unitName = getUnitName({ unit, language });
    const nextStatusLabel = nextStatus
      ? getStatusLabel(nextStatus)
      : intl.formatMessage({ id: "game.status.alive" });

    commitSession(
      (current) => {
        const sideRecords = { ...current.casualties[side] };
        const nextRecord = setUnitStatus({
          record: sideRecords[unit.id],
          status: nextStatus,
          turn,
        });

        if (nextRecord) {
          sideRecords[unit.id] = nextRecord;
        } else {
          delete sideRecords[unit.id];
        }

        return {
          ...current,
          casualties: {
            ...current.casualties,
            [side]: sideRecords,
          },
        };
      },
      {
        labelId: "game.action.markCasualty",
        labelValues: { unit: unitName, status: nextStatusLabel },
      },
    );
    vibrate();
  };

  const updateDetachmentCasualty = ({ side, unit, detachmentId, value }) => {
    const currentValue =
      session.casualties[side]?.[unit.id]?.detachments?.[detachmentId] || 0;

    if (Number(currentValue) === Number(value)) {
      return;
    }

    const turn = getTurnNumber({
      round: session.round,
      activeSide: session.activeSide,
      firstSide: session.firstSide,
    });

    commitSession(
      (current) => {
        const sideRecords = { ...current.casualties[side] };
        const nextRecord = setDetachmentCount({
          record: sideRecords[unit.id],
          detachmentId,
          count: value,
          turn,
        });

        if (nextRecord) {
          sideRecords[unit.id] = nextRecord;
        } else {
          delete sideRecords[unit.id];
        }

        return {
          ...current,
          casualties: {
            ...current.casualties,
            [side]: sideRecords,
          },
        };
      },
      {
        labelId: "game.action.detachment",
        labelValues: {
          unit: getUnitName({ unit, language }),
          count: value,
        },
      },
    );
    vibrate();
  };

  const updateScoreValue = ({ side, field, value }) => {
    if (Number(session[field][side]) === Number(value)) {
      return;
    }

    const fieldLabelId =
      field === "banners" ? "misc.banners" : "misc.scenarioPoints";

    commitSession(
      (current) => ({
        ...current,
        [field]: {
          ...current[field],
          [side]: value,
        },
      }),
      {
        labelId: "game.action.score",
        labelValues: {
          side: getSideLabel(side),
          field: intl.formatMessage({ id: fieldLabelId }),
          value,
        },
      },
    );
  };

  const handleOpponentImport = (event) => {
    const input = event.target;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();

    reader.onload = (loadEvent) => {
      const importedList = parseImportedList(loadEvent.target.result);

      if (!importedList) {
        setImportError(true);
        setPendingImport(null);
        input.value = "";
        return;
      }

      setImportError(false);
      setPendingImport(importedList);
      input.value = "";
    };
    reader.onerror = () => {
      setImportError(true);
      setPendingImport(null);
    };
    reader.readAsText(file, "UTF-8");
  };

  const confirmOpponentImport = () => {
    if (!pendingImport) {
      return;
    }

    const importedList = pendingImport;
    const importedName = importedList.name || getArmyDisplayName(importedList);

    commitSession(
      (current) => ({
        ...current,
        opponentList: importedList,
        casualties: {
          ...current.casualties,
          opponent: {},
        },
      }),
      {
        labelId: "game.action.importOpponent",
        labelValues: { name: importedName },
        includeOpponentList: true,
      },
    );
    setPendingImport(null);
    setImportError(false);
    setSetupOpen(false);
    vibrate();
  };

  const removeOpponentList = () => {
    setImportError(false);
    setPendingImport(null);
    commitSession(
      (current) => ({
        ...current,
        opponentList: null,
        casualties: {
          ...current.casualties,
          opponent: {},
        },
      }),
      {
        labelId: "game.action.removeOpponent",
        includeOpponentList: true,
      },
    );
    vibrate();
  };

  const handleGameTypeChange = (gameTypeId) => {
    const nextGameType = getGameType(gameTypeId).id;
    if (nextGameType === session.gameType) {
      return;
    }
    commitSession(
      (current) => ({
        ...current,
        gameType: nextGameType,
        mapId: resolveGameMap(current.mapId, nextGameType).id,
        round: Math.min(current.round, getGameType(nextGameType).rounds),
        finished: false,
      }),
      {
        labelId: "game.action.gameType",
        labelValues: {
          type: intl.formatMessage({
            id: getGameType(nextGameType).labelId,
          }),
        },
      },
    );
    vibrate();
  };

  const handleMapChange = (mapId) => {
    const nextMap = resolveGameMap(mapId, session.gameType);
    if (nextMap.id === session.mapId) {
      return;
    }
    commitSession(
      (current) => ({
        ...current,
        mapId: resolveGameMap(nextMap.id, current.gameType).id,
      }),
      {
        labelId: "game.action.map",
        labelValues: {
          map: intl.formatMessage({ id: nextMap.nameId }),
        },
      },
    );
    vibrate();
  };

  const openNewGame = () => {
    setNewGameDraft({
      gameType: session.gameType,
      mapId: session.mapId,
      firstSide: session.firstSide,
    });
    setSetupOpen(false);
    setNewGameOpen(true);
  };

  const closeNewGame = () => {
    setNewGameOpen(false);
    setNewGameDraft(null);
  };

  const handleNewGameFormatChange = (gameTypeId) => {
    setNewGameDraft((current) =>
      current
        ? {
            ...current,
            gameType: gameTypeId,
            mapId: resolveGameMap(current.mapId, gameTypeId).id,
          }
        : current,
    );
  };

  const handleNewGameMapChange = (mapId) => {
    setNewGameDraft((current) => (current ? { ...current, mapId } : current));
  };

  const handleNewGameFirstSideChange = (firstSide) => {
    setNewGameDraft((current) =>
      current ? { ...current, firstSide } : current,
    );
  };

  const handlePhaseChange = (phase) => {
    if (phase === session.phase && !session.finished) {
      return;
    }
    commitSession(
      (current) => ({
        ...current,
        phase,
        finished: false,
      }),
      {
        labelId: "game.action.goToPhase",
        labelValues: { phase: getPhaseLabel(phase) },
      },
    );
    vibrate();
  };

  const handleNextPhase = () => {
    if (session.finished) {
      return;
    }
    const next = advancePhase(session);
    commitSession((current) => advancePhase(current), {
      labelId: "game.action.nextPhase",
      labelValues: { phase: getPhaseLabel(next.phase) },
    });
    vibrate();
  };

  const handlePreviousPhase = () => {
    if (!canGoPrevious) {
      return;
    }
    const previous = previousPhase(session);
    commitSession((current) => previousPhase(current), {
      labelId: "game.action.previousPhase",
      labelValues: { phase: getPhaseLabel(previous.phase) },
    });
    vibrate();
  };

  const handleFirstSideChange = (firstSide) => {
    if (firstSide === session.firstSide) {
      return;
    }
    commitSession(
      (current) => ({
        ...current,
        firstSide,
        round: 1,
        activeSide: firstSide,
        phase: "strategy",
        finished: false,
      }),
      {
        labelId: "game.action.firstSide",
        labelValues: { side: getSideLabel(firstSide) },
      },
    );
    vibrate();
  };

  const handleUndo = () => {
    if (!lastHistoryEntry) {
      return;
    }
    setSessionState((currentState) => {
      const current =
        currentState.hydrated && currentState.listId === listId
          ? currentState.session
          : loadGameSession(listId, list);
      const next = undoLastAction(current);
      if (next === current) {
        return currentState;
      }
      return { listId, hydrated: true, session: next };
    });
    vibrate();
  };

  const handleRestoreHistory = (index) => {
    setSessionState((currentState) => {
      const current =
        currentState.hydrated && currentState.listId === listId
          ? currentState.session
          : loadGameSession(listId, list);
      const next = restoreHistoryEntry(current, index);
      if (next === current) {
        return currentState;
      }
      return { listId, hydrated: true, session: next };
    });
    setHistoryOpen(false);
    vibrate();
  };

  const startNewGame = () => {
    if (!newGameDraft) {
      return;
    }
    const { gameType: nextGameType, mapId, firstSide } = newGameDraft;
    updateSession((current) => ({
      ...createGameSession(list, { gameType: nextGameType, mapId }),
      firstSide,
      activeSide: firstSide,
      opponentList: current.opponentList,
    }));
    closeNewGame();
    setSetupOpen(false);
    setPendingImport(null);
    setHistoryOpen(false);
    setScoreDetailsOpen(false);
    vibrate();
  };

  const getNextLabel = () => {
    if (session.finished) {
      return intl.formatMessage({ id: "game.finishedShort" });
    }
    if (nextState.finished) {
      return intl.formatMessage({ id: "game.finishBattle" });
    }
    const nextPhaseLabel = getPhaseLabel(nextState.phase);

    if (nextState.activeSide !== session.activeSide) {
      return intl.formatMessage(
        { id: "game.nextTurnLabel" },
        {
          side: intl.formatMessage({
            id:
              nextState.activeSide === "own"
                ? "game.yourTurn"
                : "game.opponentTurn",
          }),
          phase: nextPhaseLabel,
        },
      );
    }

    return intl.formatMessage(
      { id: "game.nextPhaseLabel" },
      { phase: nextPhaseLabel },
    );
  };

  const getSummaryText = () => {
    if (!battleSummary) {
      return "";
    }

    const lines = [
      `${intl.formatMessage({ id: "game.summary.title" })} — ${list.name}${
        opponentList ? ` vs ${opponentList.name || opponentArmyName}` : ""
      }`,
      `${intl.formatMessage({ id: "game.type" })}: ${intl.formatMessage({
        id: selectedGameType.labelId,
      })}`,
      `${intl.formatMessage({ id: "game.map" })}: ${intl.formatMessage({
        id: selectedMap.nameId,
      })} (${selectedMap.table.width} × ${selectedMap.table.depth}″)`,
      `${intl.formatMessage({ id: "game.summary.yourScore" })}: ${
        battleSummary.own.total
      } ${intl.formatMessage({ id: "app.points" })}`,
      `${intl.formatMessage({ id: "game.summary.opponentScore" })}: ${
        battleSummary.opponent.total
      } ${intl.formatMessage({ id: "app.points" })}`,
      getDifferenceText(battleSummary.difference),
      ...(owfResult
        ? [
            intl.formatMessage(
              { id: "game.summary.owfResult" },
              {
                result: getOwfResultText(owfResult),
                own: owfResult.ownTP,
                opponent: owfResult.opponentTP,
              },
            ),
          ]
        : []),
      "",
      intl.formatMessage({ id: "game.summary.byRound" }),
      ...battleSummary.rounds.map(({ round, own, opponent }) =>
        intl.formatMessage(
          { id: "game.summary.roundLine" },
          { round, own, opponent },
        ),
      ),
      "",
      intl.formatMessage({ id: "game.summary.opponentCasualties" }),
      ...(battleSummary.opponentCasualties.length
        ? battleSummary.opponentCasualties.map((line) =>
            intl.formatMessage(
              { id: "game.summary.casualtyLine" },
              {
                name: line.name,
                status: getStatusLabel(line.status),
                points: line.points,
              },
            ),
          )
        : [intl.formatMessage({ id: "game.summary.noCasualties" })]),
      "",
      intl.formatMessage({ id: "game.summary.ownCasualties" }),
      ...(battleSummary.ownCasualties.length
        ? battleSummary.ownCasualties.map((line) =>
            intl.formatMessage(
              { id: "game.summary.casualtyLine" },
              {
                name: line.name,
                status: getStatusLabel(line.status),
                points: line.points,
              },
            ),
          )
        : [intl.formatMessage({ id: "game.summary.noCasualties" })]),
    ];

    return lines.join("\n");
  };

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(getSummaryText());
      setSummaryCopied(true);
      setSummaryCopyError(false);
    } catch {
      setSummaryCopied(false);
      setSummaryCopyError(true);
    }
  };

  const shareSummary = async () => {
    if (typeof navigator === "undefined" || !navigator.share) {
      return;
    }
    try {
      await navigator.share({
        title: intl.formatMessage({ id: "game.summary.title" }),
        text: getSummaryText(),
      });
      setSummaryCopyError(false);
    } catch (error) {
      if (error?.name !== "AbortError") {
        setSummaryCopyError(true);
      }
    }
  };

  const filteredHistory = historyEntries
    .map((entry, index) => ({ ...entry, historyIndex: index }))
    .filter(
      (entry) =>
        (historyFilterRound === "all" ||
          String(entry.round) === historyFilterRound) &&
        (historyFilterPhase === "all" || entry.phase === historyFilterPhase),
    )
    .reverse();

  const renderSection = ({
    sourceList,
    armyComposition: listComposition,
    side,
    type,
  }) => {
    const units = sourceList[type] || [];

    return (
      <ul>
        {units.map((unit, index) => {
          const stats = unit.profile?.stats || getStats(unit, listComposition);
          const unitGeneratedSpellCount = getUnitGeneratedSpellCount(unit);
          const specialRules =
            unit.armyComposition?.[listComposition]?.specialRules ||
            unit.specialRules;
          const record = session.casualties[side]?.[unit.id];
          const unitPoints = getUnitRecordPoints({
            unit,
            type,
            armyComposition: listComposition,
            record,
          });
          const generatedSpellIds =
            side === "opponent" && unit.generatedSpells
              ? Object.values(unit.generatedSpells).flat()
              : [];
          const unitKey = `${side}-${type}-${unit.id}-${index}`;

          return (
            <li key={unitKey} className="list">
              <div className="list__inner game-view__list-inner">
                <div className="game-view__unit-heading">
                  <h3>
                    {unit.strength || unit.minimum ? (
                      <span className="game-view__strength">
                        {`${unit.strength || unit.minimum} `}
                      </span>
                    ) : null}
                    <span className="game-view__name">
                      <span>{getUnitName({ unit, language })}</span>
                      <RuleWithIcon
                        name={unit.name_en}
                        armyComposition={listComposition}
                        isDark
                        className="game-view__rule-icon"
                      />
                      {showPoints && (
                        <span className="game-view__points">
                          [
                          {getUnitPoints(
                            { ...unit, type },
                            {
                              armyComposition: listComposition,
                            },
                          )}{" "}
                          <FormattedMessage id="app.points" />]
                        </span>
                      )}
                    </span>
                  </h3>
                  {showVictoryPoints && (
                    <div
                      className="game-view__status-group"
                      role="group"
                      aria-label={getUnitName({ unit, language })}
                    >
                      {UNIT_STATUS_OPTIONS.map(({ value, labelId, icon }) => {
                        const active = (record?.status || "") === value;

                        return (
                          <button
                            key={value || "alive"}
                            type="button"
                            aria-pressed={active}
                            className={classNames(
                              "game-view__status-chip",
                              `game-view__status-chip--${value || "alive"}`,
                              active && "game-view__status-chip--active",
                            )}
                            onClick={() =>
                              updateUnitCasualty({
                                side,
                                unit,
                                status: value,
                              })
                            }
                          >
                            <Icon symbol={icon} />
                            <FormattedMessage id={labelId} />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                <div className="game-view__details">
                  <RulesWithIcon
                    textObject={{
                      name_en: getAllOptions(unit, {
                        language: "en",
                        removeFactionName: false,
                        armyComposition: listComposition,
                        compositionRule:
                          side === "own"
                            ? compositionRule
                            : sourceList.compositionRule,
                      }),
                      [`name_${language}`]: getAllOptions(unit, {
                        removeFactionName: false,
                        armyComposition: listComposition,
                        compositionRule:
                          side === "own"
                            ? compositionRule
                            : sourceList.compositionRule,
                      }),
                    }}
                  />
                  {showSpecialRules && specialRules ? (
                    <>
                      <p className="game-view__special-rules">
                        <b>
                          <i>
                            <FormattedMessage id="unit.specialRules" />:
                          </i>
                        </b>{" "}
                        <RulesLinksText
                          textObject={specialRules}
                          showPageNumbers={showPageNumbers}
                          armyComposition={listComposition}
                        />
                      </p>
                      {unit.detachments &&
                        unit.detachments.map((detachment) => {
                          const specialRulesDetachment =
                            detachment.armyComposition?.[listComposition]
                              ?.specialRules || detachment.specialRules;

                          if (!specialRulesDetachment) {
                            return null;
                          }

                          return (
                            <p
                              className="game-view__special-rules"
                              key={detachment.id}
                            >
                              <b>
                                <i>
                                  <FormattedMessage id="unit.specialRules" /> (
                                  {detachment[`name_${language}`] ||
                                    detachment.name_en}
                                  ):
                                </i>
                              </b>{" "}
                              <RulesLinksText
                                textObject={specialRulesDetachment}
                                showPageNumbers={showPageNumbers}
                                armyComposition={listComposition}
                              />
                            </p>
                          );
                        })}
                    </>
                  ) : null}
                  {showStats &&
                    (stats?.length > 0 ? (
                      <Stats values={stats} className="game-view__stats" />
                    ) : (
                      <Stats
                        className="game-view__stats"
                        values={[
                          {
                            name: "",
                            M: "",
                            WS: "",
                            BS: "",
                            S: "",
                            T: "",
                            W: "",
                            I: "",
                            A: "",
                            LD: "",
                          },
                        ]}
                      />
                    ))}
                  {showGeneratedSpells &&
                    side === "own" &&
                    unitGeneratedSpellCount > 0 && (
                      <GeneratedSpells
                        availableLoresWithSpells={getUnitLoresWithSpells(
                          unit,
                          listComposition,
                        )}
                        maxGeneratedSpellCount={unitGeneratedSpellCount}
                        showPageNumbers={showPageNumbers}
                        maxSignatureSpells={unit.maxSignatureSpells}
                        unitId={unit.id}
                        type={type}
                        generatedSpells={unit.generatedSpells}
                      />
                    )}
                  {showGeneratedSpells &&
                    side === "opponent" &&
                    generatedSpellIds.length > 0 && (
                      <p className="game-view__special-rules">
                        <b>
                          <i>
                            <FormattedMessage id="misc.generatedSpells" />:
                          </i>
                        </b>{" "}
                        {generatedSpellIds.map((spellId, spellIndex) => (
                          <span key={`${spellId}-${spellIndex}`}>
                            <LocalizedRuleLink
                              ruleName={spellId}
                              formattedMessageId={getSpellMessageId(spellId)}
                            />
                            {spellIndex < generatedSpellIds.length - 1 && ", "}
                          </span>
                        ))}
                      </p>
                    )}
                  {showCustomNotes && side === "own" && (
                    <div>
                      <label
                        className="game-view__custom-note-label"
                        htmlFor={`customNote-${unit.id}`}
                      >
                        <i>
                          <FormattedMessage id="unit.customNote" />
                        </i>
                      </label>
                      <textarea
                        id={`customNote-${unit.id}`}
                        className="input textarea game-view__custom-note-input"
                        rows="2"
                        value={unit.customNote || ""}
                        onChange={(event) =>
                          handleCustomNoteChange({
                            value: event.target.value,
                            type,
                            unitId: unit.id,
                          })
                        }
                        autoComplete="off"
                        maxLength="200"
                      />
                    </div>
                  )}
                  {showCustomNotes &&
                    side === "opponent" &&
                    unit.customNote && (
                      <p className="game-view__special-rules">
                        <b>
                          <i>
                            <FormattedMessage id="unit.customNote" />:
                          </i>
                        </b>{" "}
                        {unit.customNote}
                      </p>
                    )}
                  {showVictoryPoints && (
                    <div>
                      <p className="game-view__special-rules">
                        <b>
                          <i>
                            <FormattedMessage id="misc.victoryPoints" />
                            {": "}
                          </i>
                        </b>
                        {unitPoints}
                      </p>
                      {unit.detachments &&
                        !unit.ignoreNoDetachment &&
                        unit.detachments.map((detachment) => (
                          <span
                            key={detachment.id}
                            className="game-view__detachment"
                          >
                            <label
                              htmlFor={`${side}-${unit.id}-dead-${detachment.id}`}
                              className="game-view__detachment-label"
                            >
                              <FormattedMessage id="misc.dead" />{" "}
                              {detachment[`name_${language}`] ||
                                detachment.name_en}
                            </label>
                            <NumberInput
                              id={`${side}-${unit.id}-dead-${detachment.id}`}
                              min={0}
                              max={detachment.strength}
                              value={record?.detachments?.[detachment.id] || 0}
                              onChange={(event) =>
                                updateDetachmentCasualty({
                                  side,
                                  unit,
                                  detachmentId: detachment.id,
                                  value: event.target.value,
                                })
                              }
                            />
                          </span>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    );
  };

  const renderArmySections = ({ sourceList, listComposition, side }) =>
    UNIT_CATEGORIES.map(({ id: sectionType, labelId }) => {
      const units = sourceList[sectionType] || [];

      if (units.length === 0) {
        return null;
      }

      const sectionKey = `${side}-${sectionType}`;
      const isCollapsed = Boolean(collapsedSections[sectionKey]);
      const sectionPoints = getPoints({ list: sourceList, type: sectionType });
      const counts = getSectionStatusCounts({
        list: sourceList,
        type: sectionType,
        records: session.casualties[side],
      });

      return (
        <section key={sectionKey} className="game-view__section">
          <header className="game-view__section-header">
            <h2>
              <button
                type="button"
                className="game-view__section-toggle"
                aria-expanded={!isCollapsed}
                aria-controls={`game-view-section-${sectionKey}`}
                onClick={() => toggleSection(sectionKey)}
              >
                <span className="game-view__section-heading">
                  <span>
                    <FormattedMessage id={labelId} />{" "}
                    {showPoints && (
                      <span className="game-view__points">
                        [{sectionPoints} <FormattedMessage id="app.points" />]
                      </span>
                    )}
                  </span>
                  <span className="game-view__section-statuses">
                    <FormattedMessage
                      id="game.section.statusAlive"
                      values={{ count: counts.alive }}
                    />
                    {counts.reduced > 0 && (
                      <>
                        {" · "}
                        <FormattedMessage
                          id="game.section.statusReduced"
                          values={{ count: counts.reduced }}
                        />
                      </>
                    )}
                    {counts.fleeing > 0 && (
                      <>
                        {" · "}
                        <FormattedMessage
                          id="game.section.statusFleeing"
                          values={{ count: counts.fleeing }}
                        />
                      </>
                    )}
                    {counts.dead > 0 && (
                      <>
                        {" · "}
                        <FormattedMessage
                          id="game.section.statusDead"
                          values={{ count: counts.dead }}
                        />
                      </>
                    )}
                  </span>
                </span>
                <Icon symbol={isCollapsed ? "down" : "up"} />
              </button>
            </h2>
          </header>
          {!isCollapsed && (
            <div id={`game-view-section-${sectionKey}`}>
              {renderSection({
                sourceList,
                armyComposition: listComposition,
                side,
                type: sectionType,
              })}
            </div>
          )}
        </section>
      );
    });

  const renderReminderNames = (items) =>
    items.map(({ unit }) => getUnitName({ unit, language })).join(", ");

  const renderVictoryPointsCard = ({ side, titleId, summary }) => (
    <div className="game-view__score-card">
      <h3>
        <FormattedMessage id={titleId} />
      </h3>
      <strong className="game-view__score-total">
        {summary.total} <FormattedMessage id="app.points" />
      </strong>
      <p className="game-view__score-line">
        <span>
          <FormattedMessage id="game.casualtyPoints" />
        </span>
        <span>{summary.casualtyPoints}</span>
      </p>
      {summary.generalBonus > 0 && (
        <p className="game-view__score-line">
          <span>
            <FormattedMessage id="misc.generalDead" />
          </span>
          <span>{summary.generalBonus}</span>
        </p>
      )}
      {summary.bsbBonus > 0 && (
        <p className="game-view__score-line">
          <span>
            <FormattedMessage id="misc.bsbDead" />
          </span>
          <span>{summary.bsbBonus}</span>
        </p>
      )}
      <div className="game-view__score-field">
        <label htmlFor={`banners-${side}`}>
          <FormattedMessage id="misc.banners" />
        </label>
        <NumberInput
          id={`banners-${side}`}
          min={0}
          value={session.banners[side]}
          onChange={(event) =>
            updateScoreValue({
              side,
              field: "banners",
              value: event.target.value,
            })
          }
        />
      </div>
      <div className="game-view__score-field">
        <label htmlFor={`scenario-points-${side}`}>
          <FormattedMessage id="misc.scenarioPoints" />
        </label>
        <NumberInput
          id={`scenario-points-${side}`}
          min={0}
          value={session.scenarioPoints[side]}
          onChange={(event) =>
            updateScoreValue({
              side,
              field: "scenarioPoints",
              value: event.target.value,
            })
          }
        />
      </div>
      {Object.keys(summary.casualtyByTurn).length > 0 && (
        <details className="game-view__by-turn">
          <summary>
            <FormattedMessage id="game.byTurn" />
          </summary>
          <p>
            {Object.entries(summary.casualtyByTurn)
              .map(([turn, points]) => `${turn}: ${points}`)
              .join(" · ")}
          </p>
        </details>
      )}
    </div>
  );

  const renderCasualtyLines = (lines) =>
    lines.length === 0 ? (
      <p className="game-view__hint">
        <FormattedMessage id="game.summary.noCasualties" />
      </p>
    ) : (
      <ul className="game-view__summary-casualty-list">
        {lines.map((line) => (
          <li key={`${line.unitId}-${line.status}`}>
            {intl.formatMessage(
              { id: "game.summary.casualtyLine" },
              {
                name: line.name,
                status: getStatusLabel(line.status),
                points: line.points,
              },
            )}
          </li>
        ))}
      </ul>
    );

  const titleStatus = session.finished
    ? intl.formatMessage({ id: "game.finishedShort" })
    : `${intl.formatMessage(
        { id: "game.roundOf" },
        { round: session.round, rounds: gameType.rounds },
      )} · ${intl.formatMessage({
        id:
          session.activeSide === "own" ? "game.yourTurn" : "game.opponentTurn",
      })} · ${intl.formatMessage({ id: phaseData.labelId })}`;

  return (
    <>
      <Helmet>
        <title>{`Old World Builder (by PexegoUva) | ${list.name} — ${titleStatus}`}</title>
      </Helmet>

      <RulesIndex />

      <Header
        to={`/editor/${listId}`}
        headline={intl.formatMessage({
          id: "misc.gameView",
        })}
        subheadline={`${armyName} [${allPoints} ${intl.formatMessage({
          id: "app.points",
        })}]`}
      />

      <Main className="game-view">
        <div className="game-view__sticky">
          <section className="game-view__turn-header">
            <div className="game-view__turn-top">
              <span className="game-view__round-badge">
                <FormattedMessage
                  id="game.roundOf"
                  values={{
                    round: session.finished ? gameType.rounds : session.round,
                    rounds: gameType.rounds,
                  }}
                />
              </span>
              <span
                className={classNames(
                  "game-view__active-player",
                  session.activeSide === "own"
                    ? "game-view__active-player--own"
                    : "game-view__active-player--opponent",
                )}
                aria-live="polite"
              >
                <FormattedMessage
                  id={
                    session.finished
                      ? "game.finishedShort"
                      : session.activeSide === "own"
                      ? "game.yourTurn"
                      : "game.opponentTurn"
                  }
                />
              </span>
              <button
                type="button"
                className="game-view__partida-button"
                onClick={() => setSetupOpen(true)}
              >
                <Icon symbol="menu" />
                <FormattedMessage id="game.partida" />
              </button>
            </div>
            <div className="game-view__turn-context">
              <span>
                {session.finished ? (
                  <FormattedMessage id="game.finished" />
                ) : (
                  <FormattedMessage
                    id="game.turnOf"
                    values={{ turn: turnNumber, turns: totalTurns }}
                  />
                )}
              </span>
              <span>
                <FormattedMessage
                  id={
                    opponentList
                      ? "game.opponentListImported"
                      : "game.opponentListMissing"
                  }
                />
              </span>
              <span className="game-view__battlefield-meta">
                <FormattedMessage id={selectedGameType.labelId} />
                {" · "}
                <FormattedMessage id={selectedMap.nameId} />
                {" · "}
                <FormattedMessage
                  id="game.battlefield.tableSize"
                  values={{
                    width: selectedMap.table.width,
                    depth: selectedMap.table.depth,
                  }}
                />
              </span>
            </div>
            <ol
              className="game-view__stepper"
              aria-label={intl.formatMessage({ id: "game.phases" })}
            >
              {PHASES.map(({ id, labelId }, index) => {
                const active = session.phase === id && !session.finished;

                return (
                  <li key={id}>
                    <button
                      type="button"
                      className={classNames(
                        "game-view__stepper-btn",
                        active && "game-view__stepper-btn--active",
                      )}
                      aria-current={active ? "step" : undefined}
                      aria-label={intl.formatMessage(
                        { id: "game.phaseStepLabel" },
                        {
                          phase: intl.formatMessage({ id: labelId }),
                          step: index + 1,
                          total: PHASES.length,
                        },
                      )}
                      onClick={() => handlePhaseChange(id)}
                    >
                      <span className="game-view__stepper-number">
                        {index + 1}
                      </span>
                      <span>
                        <FormattedMessage id={labelId} />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            {showVictoryPoints && (
              <>
                <button
                  type="button"
                  className="game-view__scorebar"
                  aria-expanded={scoreDetailsOpen}
                  aria-label={intl.formatMessage({
                    id: "game.score.details",
                  })}
                  onClick={() => setScoreDetailsOpen((current) => !current)}
                >
                  <span className="game-view__scorebar-team">
                    <FormattedMessage id="game.you" /> {ownVictoryPoints.total}
                  </span>
                  <span
                    className="game-view__scorebar-diff"
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    {getDifferenceText(difference)}
                    <span className="game-view__scorebar-round">
                      <FormattedMessage
                        id="game.score.thisRound"
                        values={{
                          own: ownRoundCasualties,
                          opponent: opponentRoundCasualties,
                        }}
                      />
                    </span>
                    {owfResult && (
                      <span className="game-view__scorebar-owf">
                        {getOwfResultText(owfResult)}
                        {" · "}
                        <FormattedMessage
                          id="game.owf.pointsLine"
                          values={{
                            own: owfResult.ownTP,
                            opponent: owfResult.opponentTP,
                          }}
                        />
                      </span>
                    )}
                  </span>
                  <span className="game-view__scorebar-team">
                    <FormattedMessage id="game.opponent" />{" "}
                    {opponentVictoryPoints.total}
                  </span>
                </button>
                {scoreDetailsOpen && (
                  <div className="game-view__score-details">
                    {owfResult && (
                      <div className="game-view__owf-result">
                        <span className="game-view__owf-result-label">
                          <FormattedMessage id="game.owf.tournamentResult" />
                        </span>
                        <strong>{getOwfResultText(owfResult)}</strong>
                        <span>
                          <FormattedMessage
                            id="game.owf.pointsLine"
                            values={{
                              own: owfResult.ownTP,
                              opponent: owfResult.opponentTP,
                            }}
                          />
                        </span>
                      </div>
                    )}
                    <div className="game-view__score-grid">
                      {renderVictoryPointsCard({
                        side: "own",
                        titleId: "game.yourVictoryPoints",
                        summary: ownVictoryPoints,
                      })}
                      {renderVictoryPointsCard({
                        side: "opponent",
                        titleId: "game.opponentVictoryPoints",
                        summary: opponentVictoryPoints,
                      })}
                    </div>
                    {owfScale && (
                      <details className="game-view__owf-scale">
                        <summary>
                          <FormattedMessage id="game.owf.scale" />
                        </summary>
                        <ul>
                          {owfScale.map(
                            ({ id, minDelta, maxDelta, winnerTP, loserTP }) => (
                              <li key={id}>
                                <FormattedMessage
                                  id={
                                    Number.isFinite(maxDelta)
                                      ? "game.owf.band"
                                      : "game.owf.bandOpen"
                                  }
                                  values={{
                                    result: intl.formatMessage({
                                      id: `game.owf.result.${id}`,
                                    }),
                                    min: minDelta,
                                    max: maxDelta,
                                    winner: winnerTP,
                                    loser: loserTP,
                                  }}
                                />
                              </li>
                            ),
                          )}
                        </ul>
                      </details>
                    )}
                  </div>
                )}
              </>
            )}
          </section>
          <div className="game-view__action-bar">
            <Button
              type="secondary"
              icon="back"
              className="game-view__previous-button"
              label={intl.formatMessage({ id: "game.previousPhase" })}
              disabled={!canGoPrevious}
              onClick={handlePreviousPhase}
            >
              <span className="game-view__action-label">
                <FormattedMessage id="game.previousPhase" />
              </span>
            </Button>
            <Button
              type="primary"
              className="game-view__next-button"
              disabled={session.finished}
              onClick={handleNextPhase}
            >
              {getNextLabel()}
            </Button>
            <Button
              type="secondary"
              className="game-view__undo-button"
              disabled={!lastHistoryEntry}
              label={
                lastHistoryEntry
                  ? intl.formatMessage(
                      { id: "game.undoAction" },
                      {
                        action: intl.formatMessage(
                          { id: lastHistoryEntry.labelId },
                          lastHistoryEntry.labelValues,
                        ),
                      },
                    )
                  : undefined
              }
              onClick={handleUndo}
            >
              <FormattedMessage id="game.undo" />
            </Button>
            <Button
              type="secondary"
              icon="more"
              className="game-view__history-button"
              label={intl.formatMessage({ id: "game.history" })}
              onClick={() => setHistoryOpen(true)}
            >
              <span className="game-view__action-label">
                <FormattedMessage id="game.history" />
              </span>
            </Button>
          </div>
        </div>

        <section className="game-view__panel game-view__battlefield-panel">
          <details className="game-view__map-details">
            <summary>
              <span className="game-view__map-summary-title">
                <FormattedMessage id="game.battlefield" />
              </span>
              <span className="game-view__map-summary-meta">
                <FormattedMessage id={selectedMap.nameId} />
                {" · "}
                <FormattedMessage
                  id="game.battlefield.tableSize"
                  values={{
                    width: selectedMap.table.width,
                    depth: selectedMap.table.depth,
                  }}
                />
              </span>
            </summary>
            <BattlefieldInfo map={selectedMap} gameType={session.gameType} />
          </details>
        </section>

        <section className="game-view__panel game-view__phase-panel">
          <h2 className="game-view__phase-title">
            <span>
              <FormattedMessage id="game.phasePanelLabel" />
            </span>{" "}
            <span>
              <FormattedMessage id={phaseData.labelId} />
            </span>
          </h2>
          <ol className="game-view__phase-steps">
            {phaseData.stepIds.map((stepId) => (
              <li key={stepId}>
                <FormattedMessage id={stepId} />
              </li>
            ))}
          </ol>
          {!activeList && (
            <p className="game-view__hint">
              <FormattedMessage id="game.reminder.noOpponentList" />
            </p>
          )}
          {activeList && (
            <div className="game-view__phase-notes">
              <h3>
                <FormattedMessage id="game.phaseReminders" />
              </h3>
              {Object.entries(spellsByType).map(([spellType, spells]) => (
                <div className="game-view__reminder" key={spellType}>
                  <p className="game-view__reminder-title">
                    <FormattedMessage id={SPELL_TYPE_LABEL_IDS[spellType]} />
                  </p>
                  <p className="game-view__reminder-list">
                    {spells.map((spell, index) => (
                      <span key={`${spell.id}-${index}`}>
                        <LocalizedRuleLink
                          ruleName={spell.id}
                          formattedMessageId={spell.messageId}
                        />
                        {index < spells.length - 1 && ", "}
                      </span>
                    ))}
                  </p>
                </div>
              ))}
              {reminders.impetuous.length > 0 && (
                <div className="game-view__reminder">
                  <p className="game-view__reminder-title">
                    <FormattedMessage id="game.reminder.impetuous" />{" "}
                    <RuleWithIcon
                      name="impetuous"
                      isDark
                      className="game-view__rule-icon"
                    />
                  </p>
                  <p className="game-view__reminder-list">
                    {renderReminderNames(reminders.impetuous)}
                  </p>
                </div>
              )}
              {reminders.fleeing.length > 0 && (
                <div className="game-view__reminder">
                  <p className="game-view__reminder-title">
                    <FormattedMessage
                      id={
                        session.phase === "strategy"
                          ? "game.reminder.rallyFleeing"
                          : "game.reminder.fleeingCompulsory"
                      }
                    />
                  </p>
                  <p className="game-view__reminder-list">
                    {renderReminderNames(reminders.fleeing)}
                  </p>
                </div>
              )}
              {reminders.missile.length > 0 && (
                <div className="game-view__reminder">
                  <p className="game-view__reminder-title">
                    <FormattedMessage id="game.reminder.shootingUnits" />
                  </p>
                  <p className="game-view__reminder-list">
                    {renderReminderNames(reminders.missile)}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>

        {battleSummary && (
          <section className="game-view__panel game-view__summary">
            <h2>
              <FormattedMessage id="game.summary.title" />
            </h2>
            <p className="game-view__summary-result">
              <strong>{getDifferenceText(battleSummary.difference)}</strong>
            </p>
            <p className="game-view__hint">
              <FormattedMessage id={selectedGameType.labelId} />
              {" · "}
              <FormattedMessage id={selectedMap.nameId} />
              {" · "}
              <FormattedMessage
                id="game.battlefield.tableSize"
                values={{
                  width: selectedMap.table.width,
                  depth: selectedMap.table.depth,
                }}
              />
            </p>
            {owfResult && (
              <p className="game-view__owf-summary">
                <strong>
                  <FormattedMessage id="game.owf.tournamentResult" />:
                </strong>{" "}
                {getOwfResultText(owfResult)}
                {" · "}
                <FormattedMessage
                  id="game.owf.pointsLine"
                  values={{
                    own: owfResult.ownTP,
                    opponent: owfResult.opponentTP,
                  }}
                />
              </p>
            )}
            <div className="game-view__score-grid">
              <div className="game-view__score-card">
                <h3>
                  <FormattedMessage id="game.summary.yourScore" />
                </h3>
                <strong className="game-view__score-total">
                  {battleSummary.own.total} <FormattedMessage id="app.points" />
                </strong>
              </div>
              <div className="game-view__score-card">
                <h3>
                  <FormattedMessage id="game.summary.opponentScore" />
                </h3>
                <strong className="game-view__score-total">
                  {battleSummary.opponent.total}{" "}
                  <FormattedMessage id="app.points" />
                </strong>
              </div>
            </div>
            <h3>
              <FormattedMessage id="game.summary.byRound" />
            </h3>
            <table className="game-view__summary-table">
              <thead>
                <tr>
                  <th scope="col">
                    <FormattedMessage id="game.history.filterRound" />
                  </th>
                  <th scope="col">
                    <FormattedMessage id="game.summary.yourScore" />
                  </th>
                  <th scope="col">
                    <FormattedMessage id="game.summary.opponentScore" />
                  </th>
                </tr>
              </thead>
              <tbody>
                {battleSummary.rounds.map(({ round, own, opponent }) => (
                  <tr key={round}>
                    <th scope="row">
                      <FormattedMessage id="game.round" values={{ round }} />
                    </th>
                    <td>{own}</td>
                    <td>{opponent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="game-view__summary-casualties">
              <div>
                <h3>
                  <FormattedMessage id="game.summary.opponentCasualties" />
                </h3>
                {renderCasualtyLines(battleSummary.opponentCasualties)}
              </div>
              <div>
                <h3>
                  <FormattedMessage id="game.summary.ownCasualties" />
                </h3>
                {renderCasualtyLines(battleSummary.ownCasualties)}
              </div>
            </div>
            <div className="game-view__dialog-actions">
              <Button type="primary" icon="copy" onClick={copySummary}>
                <FormattedMessage
                  id={
                    summaryCopied ? "game.summary.copied" : "game.summary.copy"
                  }
                />
              </Button>
              {typeof navigator !== "undefined" && navigator.share && (
                <Button type="secondary" icon="share" onClick={shareSummary}>
                  <FormattedMessage id="game.summary.share" />
                </Button>
              )}
            </div>
            {summaryCopyError && (
              <p className="export__error">
                <FormattedMessage id="game.summary.copyError" />
              </p>
            )}
          </section>
        )}

        <section className="game-view__panel game-view__armies">
          <div className="game-view__army-group">
            <h2>
              <FormattedMessage id="game.yourArmy" />
            </h2>
            {renderArmySections({
              sourceList: list,
              listComposition: armyComposition,
              side: "own",
            })}
          </div>
          <div className="game-view__army-group">
            <div className="game-view__army-group-header">
              <h2>
                <FormattedMessage id="game.opponentList" />
              </h2>
              <Button
                type="secondary"
                icon="menu"
                onClick={() => setSetupOpen(true)}
              >
                <FormattedMessage id="game.partida" />
              </Button>
            </div>
            {opponentList ? (
              <>
                <p className="game-view__opponent-summary">
                  <strong>{opponentList.name || opponentArmyName}</strong>
                  {" · "}
                  {opponentArmyName}
                  {showPoints && (
                    <>
                      {" · "}
                      {getAllPoints(opponentList)}{" "}
                      <FormattedMessage id="app.points" />
                    </>
                  )}
                </p>
                {renderArmySections({
                  sourceList: opponentList,
                  listComposition: opponentArmyComposition,
                  side: "opponent",
                })}
              </>
            ) : (
              <p className="game-view__hint">
                <FormattedMessage id="game.importOpponentHelp" />
              </p>
            )}
          </div>
        </section>
      </Main>

      <Dialog
        open={setupOpen}
        onClose={() => {
          setSetupOpen(false);
          setPendingImport(null);
          setImportError(false);
        }}
      >
        <div className="game-view__dialog game-view__setup">
          <h2>
            <FormattedMessage id="game.partida" />
          </h2>
          <section className="game-view__dialog-section">
            <h3>
              <FormattedMessage id="game.setup.general" />
            </h3>
            <label htmlFor="game-type">
              <FormattedMessage id="game.type" />
            </label>
            <Select
              id="game-type"
              value={session.gameType}
              options={GAME_TYPES.map(({ id, labelId }) => ({
                id,
                name_en: intl.formatMessage({ id: labelId }),
              }))}
              onChange={handleGameTypeChange}
            />
            <p className="game-view__hint">
              <FormattedMessage id={selectedGameType.descriptionId} />
            </p>
            <label htmlFor="first-turn">
              <FormattedMessage id="game.firstTurn" />
            </label>
            <Select
              id="first-turn"
              value={session.firstSide}
              options={[
                {
                  id: "own",
                  name_en: intl.formatMessage({ id: "game.you" }),
                },
                {
                  id: "opponent",
                  name_en: intl.formatMessage({ id: "game.opponent" }),
                },
              ]}
              onChange={handleFirstSideChange}
            />
            <div className="game-view__dialog-actions">
              <Button type="secondary" icon="new-list" onClick={openNewGame}>
                <FormattedMessage id="game.newGame" />
              </Button>
            </div>
          </section>

          <section className="game-view__dialog-section">
            <h3>
              <FormattedMessage id="game.setup.battlefield" />
            </h3>
            <label htmlFor="game-map">
              <FormattedMessage id="game.map" />
            </label>
            <Select
              id="game-map"
              value={selectedMap.id}
              options={getGameMapsForType(session.gameType).map(
                ({ id, nameId }) => ({
                  id,
                  name_en: intl.formatMessage({ id: nameId }),
                }),
              )}
              onChange={handleMapChange}
            />
            <details className="game-view__map-details" open>
              <summary>
                <FormattedMessage id="game.battlefield.details" />
              </summary>
              <BattlefieldInfo map={selectedMap} gameType={session.gameType} />
            </details>
          </section>

          <section className="game-view__dialog-section">
            <h3>
              <FormattedMessage id="game.setup.opponent" />
            </h3>
            {opponentList && (
              <p className="game-view__opponent-summary">
                <strong>{opponentList.name || opponentArmyName}</strong>
                {" · "}
                {opponentArmyName}
                {showPoints && (
                  <>
                    {" · "}
                    {getAllPoints(opponentList)}{" "}
                    <FormattedMessage id="app.points" />
                  </>
                )}
              </p>
            )}
            <label htmlFor="opponent-list" className="game-view__file-label">
              <FormattedMessage
                id={
                  opponentList ? "game.replaceOpponent" : "game.importOpponent"
                }
              />
            </label>
            <input
              id="opponent-list"
              type="file"
              accept=".json, application/json"
              className="input"
              onChange={handleOpponentImport}
            />
            <p className="game-view__hint">
              <FormattedMessage id="game.importOpponentHelp" />
            </p>
            {importError && (
              <p className="export__error">
                <FormattedMessage id="game.importError" />
              </p>
            )}
            {pendingImport && (
              <div className="game-view__import-review">
                <p>
                  <strong>
                    <FormattedMessage id="game.importReviewTitle" />:
                  </strong>{" "}
                  {pendingImport.name || getArmyDisplayName(pendingImport)}
                </p>
                <p>
                  {getArmyDisplayName(pendingImport)}
                  {" · "}
                  {getAllPoints(pendingImport)}{" "}
                  <FormattedMessage id="app.points" />
                  {" · "}
                  <FormattedMessage
                    id="game.importUnitCount"
                    values={{ count: getListUnits(pendingImport).length }}
                  />
                </p>
                <p className="game-view__import-review-actions">
                  <FormattedMessage id="game.importReviewQuestion" />
                  {opponentList && (
                    <>
                      {" "}
                      <FormattedMessage id="game.importReplaces" />
                    </>
                  )}
                </p>
                <div className="game-view__dialog-actions">
                  <Button type="primary" onClick={confirmOpponentImport}>
                    <FormattedMessage id="game.importConfirm" />
                  </Button>
                  <Button
                    type="text"
                    color="dark"
                    onClick={() => setPendingImport(null)}
                  >
                    <FormattedMessage id="misc.cancel" />
                  </Button>
                </div>
              </div>
            )}
            {opponentList && (
              <Button
                type="text"
                color="dark"
                icon="delete"
                onClick={removeOpponentList}
              >
                <FormattedMessage id="game.removeOpponent" />
              </Button>
            )}
          </section>

          <section className="game-view__dialog-section">
            <h3>
              <FormattedMessage id="game.setup.display" />
            </h3>
            <div className="game-view__checkboxes">
              {settingsFilters.map(({ id, settingKey, labelId, checked }) => (
                <div className="checkbox" key={id}>
                  <input
                    type="checkbox"
                    id={`setup-${id}`}
                    className="checkbox__input"
                    checked={checked}
                    onChange={() => toggleSetting(settingKey)}
                  />
                  <label htmlFor={`setup-${id}`} className="checkbox__label">
                    <FormattedMessage id={labelId} />
                  </label>
                </div>
              ))}
            </div>
            {!showVictoryPoints && (
              <p className="game-view__hint">
                <FormattedMessage id="game.enableVictoryPoints" />
              </p>
            )}
          </section>

          <section className="game-view__dialog-section">
            <h3>
              <FormattedMessage id="game.setup.table" />
            </h3>
            <div className="game-view__checkboxes">
              <div className="checkbox">
                <input
                  type="checkbox"
                  id="setup-wake-lock"
                  className="checkbox__input"
                  checked={gameWakeLock}
                  onChange={() => toggleSetting("gameWakeLock")}
                />
                <label htmlFor="setup-wake-lock" className="checkbox__label">
                  <FormattedMessage id="settings.gameWakeLock" />
                </label>
              </div>
              <div className="checkbox">
                <input
                  type="checkbox"
                  id="setup-vibration"
                  className="checkbox__input"
                  checked={gameVibration}
                  onChange={() => toggleSetting("gameVibration")}
                />
                <label htmlFor="setup-vibration" className="checkbox__label">
                  <FormattedMessage id="settings.gameVibration" />
                </label>
              </div>
            </div>
          </section>
        </div>
      </Dialog>

      <Dialog open={newGameOpen} onClose={closeNewGame}>
        {newGameDraft && (
          <div className="game-view__dialog game-view__new-game">
            <h2>
              <FormattedMessage id="game.newGame" />
            </h2>
            <p className="game-view__hint">
              <FormattedMessage id="game.newGameConfirm" />
            </p>
            <section className="game-view__dialog-section">
              <h3>
                <FormattedMessage id="game.type" />
              </h3>
              <div
                className="game-view__format-options"
                role="radiogroup"
                aria-label={intl.formatMessage({ id: "game.type" })}
              >
                {NEW_GAME_FORMATS.map((id) => {
                  const option = getGameType(id);
                  const selected = newGameDraft.gameType === option.id;

                  return (
                    <label
                      key={option.id}
                      className={classNames(
                        "game-view__format-option",
                        selected && "game-view__format-option--selected",
                      )}
                    >
                      <input
                        type="radio"
                        name="new-game-format"
                        value={option.id}
                        checked={selected}
                        onChange={() => handleNewGameFormatChange(option.id)}
                      />
                      <span>
                        <strong>
                          <FormattedMessage id={option.labelId} />
                        </strong>
                        <span className="game-view__format-option-description">
                          <FormattedMessage id={option.descriptionId} />
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>
            <section className="game-view__dialog-section">
              <h3>
                <FormattedMessage id="game.setup.battlefield" />
              </h3>
              <label htmlFor="new-game-map">
                <FormattedMessage id="game.map" />
              </label>
              <Select
                id="new-game-map"
                value={draftMap.id}
                options={getGameMapsForType(draftGameType.id).map(
                  ({ id, nameId }) => ({
                    id,
                    name_en: intl.formatMessage({ id: nameId }),
                  }),
                )}
                onChange={handleNewGameMapChange}
              />
              <details className="game-view__map-details" open>
                <summary>
                  <FormattedMessage id="game.battlefield.details" />
                </summary>
                <BattlefieldInfo map={draftMap} gameType={draftGameType.id} />
              </details>
            </section>
            <section className="game-view__dialog-section">
              <h3>
                <FormattedMessage id="game.firstTurn" />
              </h3>
              <Select
                id="new-game-first-turn"
                value={newGameDraft.firstSide}
                options={[
                  {
                    id: "own",
                    name_en: intl.formatMessage({ id: "game.you" }),
                  },
                  {
                    id: "opponent",
                    name_en: intl.formatMessage({ id: "game.opponent" }),
                  },
                ]}
                onChange={handleNewGameFirstSideChange}
              />
            </section>
            {opponentList && (
              <p className="game-view__hint">
                <FormattedMessage id="game.newGameKeepsOpponent" />
              </p>
            )}
            <div className="game-view__dialog-actions">
              <Button type="primary" icon="new-list" onClick={startNewGame}>
                <FormattedMessage id="game.newGameStart" />
              </Button>
              <Button type="text" color="dark" onClick={closeNewGame}>
                <FormattedMessage id="misc.cancel" />
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <Dialog open={historyOpen} onClose={() => setHistoryOpen(false)}>
        <div className="game-view__dialog game-view__history">
          <h2>
            <FormattedMessage id="game.history" />
          </h2>
          {historyEntries.length === 0 ? (
            <p className="game-view__hint">
              <FormattedMessage id="game.noHistory" />
            </p>
          ) : (
            <>
              <div className="game-view__history-filters">
                <div>
                  <label htmlFor="history-round-filter">
                    <FormattedMessage id="game.history.filterRound" />
                  </label>
                  <Select
                    id="history-round-filter"
                    value={historyFilterRound}
                    options={[
                      {
                        id: "all",
                        name_en: intl.formatMessage({
                          id: "game.history.allRounds",
                        }),
                      },
                      ...Array.from(
                        { length: gameType.rounds },
                        (_, index) => ({
                          id: String(index + 1),
                          name_en: intl.formatMessage(
                            { id: "game.round" },
                            { round: index + 1 },
                          ),
                        }),
                      ),
                    ]}
                    onChange={setHistoryFilterRound}
                  />
                </div>
                <div>
                  <label htmlFor="history-phase-filter">
                    <FormattedMessage id="game.history.filterPhase" />
                  </label>
                  <Select
                    id="history-phase-filter"
                    value={historyFilterPhase}
                    options={[
                      {
                        id: "all",
                        name_en: intl.formatMessage({
                          id: "game.history.allPhases",
                        }),
                      },
                      ...PHASES.map(({ id, labelId }) => ({
                        id,
                        name_en: intl.formatMessage({ id: labelId }),
                      })),
                    ]}
                    onChange={setHistoryFilterPhase}
                  />
                </div>
              </div>
              <ul className="game-view__history-list">
                {filteredHistory.map((entry) => (
                  <li
                    key={`${entry.timestamp}-${entry.historyIndex}`}
                    className="game-view__history-entry"
                  >
                    <div className="game-view__history-meta">
                      <span>
                        {new Date(entry.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <span>
                        <FormattedMessage
                          id="game.round"
                          values={{ round: entry.round }}
                        />
                      </span>
                      <span>
                        <FormattedMessage
                          id={
                            entry.activeSide === "own"
                              ? "game.you"
                              : "game.opponent"
                          }
                        />
                      </span>
                      <span>{getPhaseLabel(entry.phase)}</span>
                    </div>
                    <p className="game-view__history-label">
                      <FormattedMessage
                        id={entry.labelId}
                        values={entry.labelValues}
                      />
                    </p>
                    <Button
                      type="secondary"
                      size="small"
                      onClick={() => handleRestoreHistory(entry.historyIndex)}
                    >
                      <FormattedMessage id="game.history.restore" />
                    </Button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </Dialog>
    </>
  );
};
