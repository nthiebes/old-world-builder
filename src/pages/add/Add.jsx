import { useState, useEffect, Fragment } from "react";
import { useParams, useLocation, Redirect } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FormattedMessage, useIntl } from "react-intl";
import { Helmet } from "react-helmet-async";
import classNames from "classnames";
import PropTypes from "prop-types";

import { Icon } from "../../components/icon";
import { RulesIndex, RuleWithIcon } from "../../components/rules-index";
import { Header, Main } from "../../components/page";
import { Expandable } from "../../components/expandable";
import { Button } from "../../components/button";
import { addUnit } from "../../state/lists";
import { setArmy } from "../../state/army";
import { updateSetting } from "../../state/settings";
import { getUnitName } from "../../utils/unit";
import { getRandomId } from "../../utils/id";
import { useLanguage } from "../../utils/useLanguage";
import { getArmyData } from "../../utils/army";
import { fetcher } from "../../utils/fetcher";
import { getUnitPoints } from "../../utils/points";
import { getGameSystems, getCustomDatasetData } from "../../utils/game-systems";

import { nameMap } from "../magic";

import "./Add.css";

let allAllies = [];
let allMercenaries = [];

const normalizeSearch = (value = "") =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export const Add = ({ isMobile }) => {
  const MainComponent = isMobile ? Main : Fragment;
  const { listId, type } = useParams();
  const dispatch = useDispatch();
  const [redirect, setRedirect] = useState(null);
  const [alliesLoaded, setAlliesLoaded] = useState(0);
  const [mercenariesLoaded, setMercenariesLoaded] = useState(0);
  const [search, setSearch] = useState("");
  const intl = useIntl();
  const location = useLocation();
  const { language } = useLanguage();
  const list = useSelector((state) =>
    state.lists.find(({ id }) => listId === id),
  );
  const gameSystems = getGameSystems();
  const army = useSelector((state) => state.army);
  const settings = useSelector((state) => state.settings);
  const game = gameSystems.find((game) => game.id === list?.game);
  const armyData = game?.armies.find((army) => army.id === list.army);
  const allies = armyData?.allies;
  const mercenaries = armyData?.mercenaries;
  const validFavorites = settings.favorites.filter(
    (unit) =>
      unit.armyComposition === list?.armyComposition && unit.category === type,
  );
  const normalizedSearch = normalizeSearch(search.trim());
  const matchesSearch = (unit) => {
    if (!normalizedSearch) return true;
    const localizedName = getUnitName({ unit, language }) || "";
    return normalizeSearch(`${localizedName} ${unit.name_en || ""}`).includes(
      normalizedSearch,
    );
  };
  const handleAdd = (unit, ally, unitType, magicItemsArmy) => {
    const newUnit = {
      ...unit,
      army: ally,
      unitType,
      id: `${unit.id}.${getRandomId()}`,
      magicItemsArmy: unit.magicItemsArmy || magicItemsArmy,
    };

    dispatch(addUnit({ listId, type, unit: newUnit }));
    setRedirect(newUnit.id);
  };
  const getUnit = ({
    unit,
    ally,
    unitType,
    magicItemsArmy,
    deleteButton,
    army,
  }) => (
    <li key={unit.id} className="list">
      <button
        className={classNames(
          "list__inner add__list-inner",
          deleteButton && "list__inner--delete",
        )}
        onClick={() => handleAdd(unit, ally, unitType, magicItemsArmy)}
      >
        <span className="add__name">
          {unit.strength
            ? `${unit.strength} `
            : unit.minimum
            ? `${unit.minimum} `
            : null}
          <b>{getUnitName({ unit, language })}</b>
        </span>
        <i className="unit__points">{`${getUnitPoints(unit, {
          ally,
        })} ${intl.formatMessage({
          id: "app.points",
        })}`}</i>
      </button>
      <RuleWithIcon
        name={unit.name_en}
        armyComposition={army || list?.armyComposition}
        isDark
        className={classNames(
          "add__rules-icon",
          deleteButton && "add__rules-icon--delete",
        )}
      />
      {deleteButton && (
        <Button
          icon="delete"
          type="text"
          color="dark"
          className="add__delete"
          label={intl.formatMessage({ id: "misc.delete" })}
          onClick={() => {
            const newSettings = {
              ...settings,
              favorites: settings.favorites.filter((fav) => fav.id !== unit.id),
            };

            localStorage.setItem("owb.settings", JSON.stringify(newSettings));
            dispatch(updateSetting({ favorites: newSettings.favorites }));
          }}
        />
      )}
    </li>
  );

  useEffect(() => {
    window.scrollTo(0, 0);
    allAllies = [];
    allMercenaries = [];
  }, [location.pathname]);

  useEffect(() => {
    if (list && !army && type !== "allies") {
      const isCustom = game.id !== "the-old-world";

      if (isCustom && !list.url) {
        const data = getCustomDatasetData(list.army);

        dispatch(
          setArmy(
            getArmyData({
              data,
              armyComposition: list.armyComposition,
            }),
          ),
        );
      } else {
        const defaultVersion = armyData?.versions?.[list.armyComposition]?.find(
          (v) => v.isDefault,
        )?.version;
        const version =
          !armyData?.versions ||
          !list.version ||
          defaultVersion === list.version
            ? ""
            : list.version;

        fetcher({
          url:
            list.url ||
            `games/${list.game}/${version ? `${version}/` : ""}${list.army}`,
          baseUrl: list.url ? "" : undefined,
          appendJson: Boolean(!list.url),
          version: armyData.version,
          onSuccess: (data) => {
            dispatch(
              setArmy(
                getArmyData({
                  data,
                  armyComposition: list.armyComposition || list.army,
                }),
              ),
            );
          },
        });
      }
    } else if (list && type === "allies" && allAllies.length === 0 && allies) {
      setAlliesLoaded(false);
      allies.forEach(({ army, armyComposition, magicItemsArmy }, index) => {
        const isCustom = game.id !== "the-old-world";
        const customData = isCustom && getCustomDatasetData(army);
        const customUrl =
          isCustom && game.armies.find((a) => a.id === army)?.url;

        if (customData && !customUrl) {
          const armyData = getArmyData({
            data: customData,
            armyComposition: armyComposition || army,
          });

          allAllies = [
            ...allAllies,
            {
              ...armyData,
              ally: army,
              armyComposition: armyComposition || army,
            },
          ];
          setAlliesLoaded(index + 1);
        } else {
          fetcher({
            url: customUrl || `games/the-old-world/${army}`,
            baseUrl: customUrl ? "" : undefined,
            appendJson: Boolean(!customUrl),
            version: armyData.version,
            onSuccess: (data) => {
              const armyData = getArmyData({
                data,
                armyComposition: armyComposition || army,
              });

              allAllies = [
                ...allAllies,
                {
                  ...armyData,
                  ally: army,
                  armyComposition: armyComposition || army,
                  magicItemsArmy: magicItemsArmy,
                },
              ];
              setAlliesLoaded(index + 1);
            },
          });
        }
      });
    } else if (
      list &&
      type === "mercenaries" &&
      allMercenaries.length === 0 &&
      mercenaries
    ) {
      setMercenariesLoaded(false);
      mercenaries[list.armyComposition] &&
        mercenaries[list.armyComposition].forEach((mercenary, index) => {
          const isCustom = game.id !== "the-old-world";
          const customData = isCustom && getCustomDatasetData(mercenary.army);
          const customUrl =
            isCustom &&
            game.armies.find((army) => army.id === mercenary.army)?.url;

          if (customData && !customUrl) {
            const armyData = getArmyData({
              data: customData,
              armyComposition: mercenary.army,
            });
            const allUnits = [
              ...armyData.characters,
              ...armyData.core,
              ...armyData.special,
              ...armyData.rare,
              ...armyData.mercenaries,
            ];
            const mercenaryUnits = allUnits
              .filter((unit) => mercenary.units.includes(unit.id))
              .map((unit) => ({ ...unit, army: mercenary.army }));
            allMercenaries = [...allMercenaries, ...mercenaryUnits];
            setMercenariesLoaded(index + 1);
          } else {
            fetcher({
              url: customUrl || `games/the-old-world/${mercenary.army}`,
              baseUrl: customUrl ? "" : undefined,
              appendJson: Boolean(!customUrl),
              version: armyData.version,
              onSuccess: (data) => {
                const armyData = getArmyData({
                  data,
                  armyComposition: mercenary.army,
                });
                const allUnits = [
                  ...armyData.characters,
                  ...armyData.core,
                  ...armyData.special,
                  ...armyData.rare,
                  ...armyData.mercenaries,
                ];
                const mercenaryUnits = allUnits
                  .filter((unit) => mercenary.units.includes(unit.id))
                  .map((unit) => ({ ...unit, army: mercenary.army }));
                allMercenaries = [...allMercenaries, ...mercenaryUnits];
                setMercenariesLoaded(index + 1);
              },
            });
          }
        });
    }
  }, [list, army, allies, type]);

  if (redirect) {
    return <Redirect to={`/editor/${listId}/${type}/${redirect}`} />;
  }

  if (
    (!army && type !== "allies" && type !== "mercenaries") ||
    (type === "allies" && allAllies.length > 0 && !alliesLoaded) || // switching from custom to official
    (type === "allies" &&
      !allies &&
      alliesLoaded === 0 &&
      allAllies.length !== allies?.length) ||
    (type === "mercenaries" &&
      !mercenaries &&
      mercenariesLoaded === 0 &&
      allMercenaries.length !== mercenaries?.length)
  ) {
    if (isMobile) {
      return (
        <>
          <Header to={`/editor/${listId}`} />
          <Main loading />
        </>
      );
    } else {
      return (
        <>
          <Header to={`/editor/${listId}`} isSection />
          <Main loading />
        </>
      );
    }
  }

  const mainUnits =
    type !== "allies" && type !== "mercenaries" && army
      ? [...army[type]]
          .sort((a, b) => {
            const pointsA = getUnitPoints(a, {
              ally: a.army,
            });
            const pointsB = getUnitPoints(b, {
              ally: b.army,
            });
            return pointsB - pointsA;
          })
          .filter((unit) => !unit.detachment && matchesSearch(unit))
      : [];
  const visibleMercenaries =
    type === "mercenaries" ? allMercenaries.filter(matchesSearch) : [];
  const visibleFavorites = validFavorites.filter(matchesSearch);
  const alliesHasResults =
    type === "allies" &&
    allAllies.some(({ characters, core, special, rare }) =>
      [
        ...characters,
        ...core.filter((unit) => !unit.detachment),
        ...special.filter((unit) => !unit.detachment),
        ...rare.filter((unit) => !unit.detachment),
      ].some(matchesSearch),
    );
  const noResults =
    Boolean(normalizedSearch) &&
    mainUnits.length === 0 &&
    visibleMercenaries.length === 0 &&
    visibleFavorites.length === 0 &&
    !alliesHasResults;

  return (
    <>
      <Helmet>
        <title>{`Old World Builder (by PexegoUva) | ${list?.name}`}</title>
      </Helmet>

      {isMobile && (
        <Header
          to={`/editor/${listId}`}
          headline={intl.formatMessage({
            id: "add.title",
          })}
        />
      )}

      <RulesIndex />

      <MainComponent>
        {!isMobile && (
          <Header
            isSection
            to={`/editor/${listId}`}
            headline={intl.formatMessage({
              id: "add.title",
            })}
          />
        )}
        <div className="add__search">
          <label htmlFor="unit-search" className="add__search-label">
            <FormattedMessage id="add.search" />
          </label>
          <div className="add__search-field">
            <input
              id="unit-search"
              type="search"
              className="input add__search-input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={intl.formatMessage({ id: "add.search" })}
              autoComplete="off"
            />
            {search && (
              <Button
                type="text"
                color="dark"
                icon="close"
                className="add__search-clear"
                label={intl.formatMessage({ id: "add.clearSearch" })}
                onClick={() => setSearch("")}
              />
            )}
          </div>
        </div>
        {noResults && (
          <p className="add__no-results">
            <FormattedMessage id="add.noResults" />
          </p>
        )}
        {type === "allies" && (
          <>
            <p className="unit__notes">
              <Icon symbol="error" className="unit__notes-icon" />
              <FormattedMessage id="add.alliesInfo" />
            </p>
            <ul>
              {allAllies.map(
                (
                  {
                    characters,
                    core,
                    special,
                    rare,
                    ally,
                    armyComposition,
                    magicItemsArmy,
                  },
                  index,
                ) => {
                  // Remove duplicate units
                  const uniqueUnits = [];
                  const tempCharacters = characters.filter((unit) => {
                    if (
                      !uniqueUnits.some((name_en) => name_en === unit.name_en)
                    ) {
                      uniqueUnits.push(unit.name_en);
                      return true;
                    }
                    return false;
                  });
                  const tempCore = core.filter((unit) => {
                    if (
                      !uniqueUnits.some((name_en) => name_en === unit.name_en)
                    ) {
                      uniqueUnits.push(unit.name_en);
                      return true;
                    }
                    return false;
                  });
                  const tempSpecial = special.filter((unit) => {
                    if (
                      !uniqueUnits.some((name_en) => name_en === unit.name_en)
                    ) {
                      uniqueUnits.push(unit.name_en);
                      return true;
                    }
                    return false;
                  });
                  const tempRare = rare.filter((unit) => {
                    if (
                      !uniqueUnits.some((name_en) => name_en === unit.name_en)
                    ) {
                      uniqueUnits.push(unit.name_en);
                      return true;
                    }
                    return false;
                  });
                  const filteredCharacters =
                    tempCharacters.filter(matchesSearch);
                  const filteredCore = tempCore
                    .filter((unit) => !unit.detachment)
                    .filter(matchesSearch);
                  const filteredSpecial = tempSpecial
                    .filter((unit) => !unit.detachment)
                    .filter(matchesSearch);
                  const filteredRare = tempRare
                    .filter((unit) => !unit.detachment)
                    .filter(matchesSearch);
                  const hasAlliedMatches =
                    filteredCharacters.length +
                      filteredCore.length +
                      filteredSpecial.length +
                      filteredRare.length >
                    0;

                  if (!hasAlliedMatches) {
                    return null;
                  }

                  return (
                    <Expandable
                      key={index}
                      open={Boolean(normalizedSearch)}
                      headline={`${
                        game?.armies.find((army) => army.id === ally)[
                          `name_${language}`
                        ] ||
                        game?.armies.find((army) => army.id === ally).name_en
                      } ${
                        armyComposition !== ally
                          ? ` (${
                              nameMap[armyComposition][`name_${language}`] ||
                              nameMap[armyComposition].name_en
                            })`
                          : ""
                      }`}
                    >
                      {filteredCharacters.map((unit) =>
                        getUnit({
                          unit,
                          ally: armyComposition,
                          unitType: "characters",
                          magicItemsArmy,
                        }),
                      )}
                      {filteredCore.map((unit) =>
                        getUnit({
                          unit,
                          ally: armyComposition,
                          unitType: "core",
                          magicItemsArmy,
                        }),
                      )}
                      {filteredSpecial.map((unit) =>
                        getUnit({
                          unit,
                          ally: armyComposition,
                          unitType: "special",
                          magicItemsArmy,
                        }),
                      )}
                      {filteredRare.map((unit) =>
                        getUnit({
                          unit,
                          ally: armyComposition,
                          unitType: "rare",
                          magicItemsArmy,
                        }),
                      )}
                    </Expandable>
                  );
                },
              )}
            </ul>
          </>
        )}
        {type === "mercenaries" && (
          <ul>
            {visibleMercenaries.map((unit) =>
              getUnit({ unit, ally: unit.army }),
            )}
          </ul>
        )}
        {type !== "allies" && type !== "mercenaries" && (
          <ul>{mainUnits.map((unit) => getUnit({ unit }))}</ul>
        )}
        {visibleFavorites.length > 0 && (
          <>
            <h2 className="add__favorites-headline">
              <FormattedMessage id="add.favorites" />
            </h2>
            <ul className="add__favorites-list">
              {visibleFavorites.map((unit) =>
                getUnit({ unit, deleteButton: true }),
              )}
            </ul>
          </>
        )}
      </MainComponent>
    </>
  );
};
