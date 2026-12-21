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
  CASUALTY_STATUSES,
  GAME_TYPES,
  PHASES,
  UNIT_CATEGORIES,
  advancePhase,
  createGameSession,
  getGameType,
  getListArmyComposition,
  getPhaseReminders,
  getTotalTurns,
  getTurnNumber,
  getSpellMessageId,
  getUnitRecordPoints,
  getVictoryPointsSummary,
  normalizeGameSession,
  parseImportedList,
  previousPhase,
  setDetachmentCount,
  setUnitStatus,
} from "../../utils/game-session";

import "./GameView.css";

const GAME_SESSIONS_KEY = "owb.gameSessions";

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

const SPELL_TYPE_LABEL_IDS = {
  Enchantment: "game.spellType.enchantment",
  Hex: "game.spellType.hex",
  Conveyance: "game.spellType.conveyance",
  "Magic Missile": "game.spellType.magicMissile",
  "Magical Vortex": "game.spellType.magicalVortex",
  Assailment: "game.spellType.assailment",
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
  } = settings;
  const [sessionState, setSessionState] = useState(() => ({
    listId,
    hydrated: Boolean(list),
    session: loadGameSession(listId, list),
  }));
  const [collapsedSections, setCollapsedSections] = useState({});
  const [importError, setImportError] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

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

  const session =
    sessionState.hydrated && sessionState.listId === listId
      ? sessionState.session
      : loadGameSession(listId, list);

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

  const spellsByType = reminders.spells.reduce((groups, spell) => {
    groups[spell.type] = groups[spell.type] || [];
    groups[spell.type].push(spell);
    return groups;
  }, {});

  const filters = [
    {
      name: intl.formatMessage({
        id: "export.specialRules",
      }),
      id: "specialRules",
      checked: showSpecialRules,
      callback: () => {
        updateLocalSettings({
          ...settings,
          showSpecialRules: !showSpecialRules,
        });
        dispatch(updateSetting({ showSpecialRules: !showSpecialRules }));
      },
    },
    {
      name: intl.formatMessage({
        id: "export.showStats",
      }),
      id: "stats",
      checked: showStats,
      callback: () => {
        updateLocalSettings({
          ...settings,
          showStats: !showStats,
        });
        dispatch(updateSetting({ showStats: !showStats }));
      },
    },
    {
      name: intl.formatMessage({
        id: "export.showPoints",
      }),
      id: "points",
      checked: showPoints,
      callback: () => {
        updateLocalSettings({
          ...settings,
          showPoints: !showPoints,
        });
        dispatch(updateSetting({ showPoints: !showPoints }));
      },
    },
    {
      name: intl.formatMessage({
        id: "export.showPageNumbers",
      }),
      id: "pages",
      checked: showPageNumbers,
      callback: () => {
        updateLocalSettings({
          ...settings,
          showPageNumbers: !showPageNumbers,
        });
        dispatch(updateSetting({ showPageNumbers: !showPageNumbers }));
      },
    },
    {
      name: intl.formatMessage({
        id: "export.showCustomNotes",
      }),
      id: "customNotes",
      checked: showCustomNotes,
      callback: () => {
        updateLocalSettings({
          ...settings,
          showCustomNotes: !showCustomNotes,
        });
        dispatch(updateSetting({ showCustomNotes: !showCustomNotes }));
      },
    },
    {
      name: intl.formatMessage({
        id: "export.showGeneratedSpells",
      }),
      id: "generatedSpells",
      checked: showGeneratedSpells,
      callback: () => {
        updateLocalSettings({
          ...settings,
          showGeneratedSpells: !showGeneratedSpells,
        });
        dispatch(
          updateSetting({
            showGeneratedSpells: !showGeneratedSpells,
          }),
        );
      },
    },
    {
      name: intl.formatMessage({
        id: "export.showVictoryPoints",
      }),
      id: "victory",
      checked: showVictoryPoints,
      callback: () => {
        updateLocalSettings({
          ...settings,
          showVictoryPoints: !showVictoryPoints,
        });
        dispatch(
          updateSetting({
            showVictoryPoints: !showVictoryPoints,
          }),
        );
      },
    },
  ];

  const toggleSection = (key) => {
    setCollapsedSections((current) => ({
      ...current,
      [key]: !current[key],
    }));
  };

  const updateUnitCasualty = ({ side, unitId, status }) => {
    const turn = getTurnNumber({
      round: session.round,
      activeSide: session.activeSide,
      firstSide: session.firstSide,
    });

    updateSession((current) => {
      const sideRecords = { ...current.casualties[side] };
      const nextRecord = setUnitStatus({
        record: sideRecords[unitId],
        status,
        turn,
      });

      if (nextRecord) {
        sideRecords[unitId] = nextRecord;
      } else {
        delete sideRecords[unitId];
      }

      return {
        ...current,
        casualties: {
          ...current.casualties,
          [side]: sideRecords,
        },
      };
    });
  };

  const updateDetachmentCasualty = ({ side, unitId, detachmentId, value }) => {
    const turn = getTurnNumber({
      round: session.round,
      activeSide: session.activeSide,
      firstSide: session.firstSide,
    });

    updateSession((current) => {
      const sideRecords = { ...current.casualties[side] };
      const nextRecord = setDetachmentCount({
        record: sideRecords[unitId],
        detachmentId,
        count: value,
        turn,
      });

      if (nextRecord) {
        sideRecords[unitId] = nextRecord;
      } else {
        delete sideRecords[unitId];
      }

      return {
        ...current,
        casualties: {
          ...current.casualties,
          [side]: sideRecords,
        },
      };
    });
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
        input.value = "";
        return;
      }

      setImportError(false);
      updateSession((current) => ({
        ...current,
        opponentList: importedList,
        casualties: {
          ...current.casualties,
          opponent: {},
        },
      }));
      input.value = "";
    };
    reader.onerror = () => setImportError(true);
    reader.readAsText(file, "UTF-8");
  };

  const removeOpponentList = () => {
    setImportError(false);
    updateSession((current) => ({
      ...current,
      opponentList: null,
      casualties: {
        ...current.casualties,
        opponent: {},
      },
    }));
  };

  const handleGameTypeChange = (gameTypeId) => {
    updateSession((current) => ({
      ...current,
      gameType: gameTypeId,
      round: Math.min(current.round, getGameType(gameTypeId).rounds),
      finished: false,
    }));
  };

  const handlePhaseChange = (phase) => {
    updateSession((current) => ({
      ...current,
      phase,
      finished: false,
    }));
  };

  const handleFirstSideChange = (firstSide) => {
    updateSession((current) => ({
      ...current,
      firstSide,
      round: 1,
      activeSide: firstSide,
      phase: "strategy",
      finished: false,
    }));
  };

  const startNewGame = () => {
    updateSession((current) => ({
      ...createGameSession(list),
      gameType: current.gameType,
      opponentList: current.opponentList,
    }));
    setResetConfirm(false);
  };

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
                      {CASUALTY_STATUSES.map((status) => (
                        <Button
                          key={status}
                          className="game-view__victory-button"
                          type={
                            record?.status === status ? "secondary" : "tertiary"
                          }
                          spaceTop
                          onClick={() =>
                            updateUnitCasualty({
                              side,
                              unitId: unit.id,
                              status,
                            })
                          }
                        >
                          {status === "dead" ? (
                            <FormattedMessage id="misc.dead" />
                          ) : status === "fleeing" ? (
                            <FormattedMessage id="misc.fleeing" />
                          ) : (
                            "≤25%"
                          )}
                        </Button>
                      ))}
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
                                  unitId: unit.id,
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
                <span>
                  <FormattedMessage id={labelId} />{" "}
                  {showPoints && (
                    <span className="game-view__points">
                      [{sectionPoints} <FormattedMessage id="app.points" />]
                    </span>
                  )}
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
            updateSession((current) => ({
              ...current,
              banners: {
                ...current.banners,
                [side]: event.target.value,
              },
            }))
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
            updateSession((current) => ({
              ...current,
              scenarioPoints: {
                ...current.scenarioPoints,
                [side]: event.target.value,
              },
            }))
          }
        />
      </div>
      {Object.keys(summary.casualtyByTurn).length > 0 && (
        <p className="game-view__turn-log">
          <FormattedMessage id="game.byTurn" />:{" "}
          {Object.entries(summary.casualtyByTurn)
            .map(([turn, points]) => `${turn}: ${points}`)
            .join(" · ")}
        </p>
      )}
    </div>
  );

  const selectedGameType = GAME_TYPES.find(({ id }) => id === gameType.id);

  return (
    <>
      <Helmet>
        <title>{`Old World Builder (by PexegoUva) | ${list.name}`}</title>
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
        filters={filters}
      />

      <Main className="game-view">
        <section className="game-view__panel game-view__session">
          <div className="game-view__session-controls">
            <div className="game-view__field">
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
            </div>
            {session.round === 1 &&
              session.phase === "strategy" &&
              session.activeSide === session.firstSide &&
              !session.finished && (
                <div className="game-view__field game-view__field--small">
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
                </div>
              )}
          </div>
          <p className="game-view__status">
            {session.finished ? (
              <FormattedMessage id="game.finished" />
            ) : (
              <>
                <FormattedMessage
                  id="game.roundOf"
                  values={{
                    round: session.round,
                    rounds: gameType.rounds,
                  }}
                />{" "}
                ·{" "}
                <FormattedMessage
                  id={
                    session.activeSide === "own"
                      ? "game.yourTurn"
                      : "game.opponentTurn"
                  }
                />{" "}
                ·{" "}
                <FormattedMessage
                  id="game.turnOf"
                  values={{ turn: turnNumber, turns: totalTurns }}
                />
              </>
            )}
          </p>
          <div
            className="game-view__phases"
            role="tablist"
            aria-label={intl.formatMessage({ id: "game.phases" })}
          >
            {PHASES.map(({ id, labelId }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={session.phase === id}
                className={classNames(
                  "game-view__phase-button",
                  session.phase === id && "game-view__phase-button--active",
                )}
                onClick={() => handlePhaseChange(id)}
              >
                <FormattedMessage id={labelId} />
              </button>
            ))}
          </div>
          <div className="game-view__turn-controls">
            <Button
              type="secondary"
              icon="back"
              disabled={
                session.finished ||
                (session.round === 1 &&
                  session.activeSide === "own" &&
                  session.phase === "strategy")
              }
              onClick={() => updateSession((current) => previousPhase(current))}
            >
              <FormattedMessage id="game.previousPhase" />
            </Button>
            <Button
              type="secondary"
              disabled={session.finished}
              onClick={() => updateSession((current) => advancePhase(current))}
            >
              <FormattedMessage id="game.nextPhase" />
            </Button>
            {resetConfirm ? (
              <span className="game-view__reset-confirm">
                <FormattedMessage id="game.newGameConfirm" />
                <Button type="secondary" size="small" onClick={startNewGame}>
                  <FormattedMessage id="misc.confirm" />
                </Button>
                <Button
                  type="text"
                  color="dark"
                  size="small"
                  onClick={() => setResetConfirm(false)}
                >
                  <FormattedMessage id="misc.cancel" />
                </Button>
              </span>
            ) : (
              <Button
                type="text"
                color="dark"
                icon="new-list"
                className="game-view__reset"
                onClick={() => setResetConfirm(true)}
              >
                <FormattedMessage id="game.newGame" />
              </Button>
            )}
          </div>
          <div className="game-view__reminders">
            <h3>
              <FormattedMessage id="game.phaseReminders" />
            </h3>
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
          </div>
        </section>

        {showVictoryPoints && (
          <section className="game-view__panel game-view__score">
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
          </section>
        )}

        <section className="game-view__panel game-view__opponent">
          <h3>
            <FormattedMessage id="game.opponentList" />
          </h3>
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
              <div className="game-view__opponent-actions">
                <label
                  htmlFor="opponent-list"
                  className="game-view__file-label"
                >
                  <FormattedMessage id="game.replaceOpponent" />
                </label>
                <input
                  id="opponent-list"
                  type="file"
                  accept=".json, application/json"
                  className="input"
                  onChange={handleOpponentImport}
                />
                <Button
                  type="text"
                  color="dark"
                  icon="delete"
                  onClick={removeOpponentList}
                >
                  <FormattedMessage id="game.removeOpponent" />
                </Button>
              </div>
            </>
          ) : (
            <>
              <label htmlFor="opponent-list" className="game-view__file-label">
                <FormattedMessage id="game.importOpponent" />
              </label>
              <p className="game-view__hint">
                <FormattedMessage id="game.importOpponentHelp" />
              </p>
              <input
                id="opponent-list"
                type="file"
                accept=".json, application/json"
                className="input"
                onChange={handleOpponentImport}
              />
            </>
          )}
          {importError && (
            <p className="export__error">
              <FormattedMessage id="game.importError" />
            </p>
          )}
          {!showVictoryPoints && (
            <p className="game-view__hint">
              <FormattedMessage id="game.enableVictoryPoints" />
            </p>
          )}
          {opponentList && (
            <div className="game-view__opponent-sections">
              {renderArmySections({
                sourceList: opponentList,
                listComposition: opponentArmyComposition,
                side: "opponent",
              })}
            </div>
          )}
        </section>

        <section className="game-view__panel game-view__own">
          <h3>
            <FormattedMessage id="game.yourArmy" />
          </h3>
          {renderArmySections({
            sourceList: list,
            listComposition: armyComposition,
            side: "own",
          })}
        </section>
      </Main>
    </>
  );
};
