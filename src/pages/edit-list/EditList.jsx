import { Fragment, useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { FormattedMessage, useIntl } from "react-intl";
import { Helmet } from "react-helmet-async";

import { Header, Main } from "../../components/page";
import { NumberInput } from "../../components/number-input";
import { SelectWithRule } from "../../components/select";
import {
  RulesIndex,
  RuleWithIcon,
  getArmyCompositionRuleName,
} from "../../components/rules-index";
import { Icon } from "../../components/icon";
import { updateList } from "../../state/lists";
import { setArmy } from "../../state/army";
import { getGameSystems } from "../../utils/game-systems";
import { getDynasties, getDynastyRuleName } from "../../utils/dynasties";
import { useLanguage } from "../../utils/useLanguage";

import { nameMap } from "../magic";

import "./EditList.css";

export const EditList = ({ isMobile }) => {
  const location = useLocation();
  const intl = useIntl();
  const MainComponent = isMobile ? Main : Fragment;
  const { listId } = useParams();
  const { language } = useLanguage();
  const dispatch = useDispatch();
  const compositionRules = [
    {
      id: "open-war",
      name_en: intl.formatMessage({ id: "misc.open-war" }),
    },
    {
      id: "grand-melee",
      name_en: intl.formatMessage({ id: "misc.grand-melee" }),
    },
    {
      id: "combined-arms",
      name_en: intl.formatMessage({ id: "misc.combined-arms" }),
    },
    {
      id: "grand-melee-combined-arms",
      name_en: intl.formatMessage({ id: "misc.grand-melee-combined-arms" }),
    },
    {
      id: "battle-march",
      name_en: intl.formatMessage({ id: "misc.battle-march" }),
    },
  ];
  const list = useSelector((state) =>
    state.lists.find(({ id }) => listId === id),
  );

  const army = getGameSystems()
    .find(({ id }) => id === list?.game)
    ?.armies.find(({ id }) => id === list.army);
  const dynasties = getDynasties(army, list?.armyComposition || list?.army);

  const handlePointsChange = (event) => {
    dispatch(
      updateList({
        listId,
        points: Number(event.target.value),
      }),
    );
  };
  const handleNameChange = (event) => {
    dispatch(
      updateList({
        listId,
        name: event.target.value,
      }),
    );
  };
  const handleDescriptionChange = (event) => {
    dispatch(
      updateList({
        listId,
        description: event.target.value,
      }),
    );
  };
  const handleCompositionRuleChange = (value) => {
    dispatch(
      updateList({
        listId,
        compositionRule: value,
      }),
    );
  };
  const handleDynastyChange = (value) => {
    dispatch(
      updateList({
        listId,
        dynasty: value || null,
      }),
    );
    // The available units depend on the dynasty
    dispatch(setArmy(null));
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  if (!list) {
    return (
      <>
        <Header
          to={`/editor/${listId}`}
          headline={intl.formatMessage({
            id: "edit.title",
          })}
        />
        <Main />
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>{`Old World Builder | ${list?.name}`}</title>
      </Helmet>

      {isMobile && (
        <Header
          to={`/editor/${listId}`}
          headline={intl.formatMessage({
            id: "edit.title",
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
              id: "edit.title",
            })}
          />
        )}
        <p className="unit__notes">
          <Icon symbol="error" className="unit__notes-icon" />
          {`${
            nameMap[list.armyComposition]?.[`name_${language}`] ||
            nameMap[list.armyComposition]?.name_en ||
            nameMap[list.army]?.[`name_${language}`] ||
            nameMap[list.army]?.name_en
          }${list.version ? ` (v${list.version})` : ``}`}{" "}
          <RuleWithIcon
            name={getArmyCompositionRuleName(
              list.armyComposition || list.army,
            )}
            isDark
            className="edit__rule-icon"
          />
        </p>
        <label htmlFor="name" className="edit__label">
          <FormattedMessage id="misc.name" />
        </label>
        <input
          type="text"
          id="name"
          className="input"
          value={list.name}
          onChange={handleNameChange}
          autoComplete="off"
          required
          maxLength="100"
        />
        <label htmlFor="description" className="edit__label">
          <FormattedMessage id="misc.description" />
        </label>
        <input
          type="text"
          id="description"
          className="input"
          value={list.description}
          onChange={handleDescriptionChange}
          autoComplete="off"
          maxLength="255"
        />
        <label htmlFor="points">
          <FormattedMessage id="misc.points" />
        </label>
        <NumberInput
          id="points"
          min={0}
          value={list.points}
          onChange={handlePointsChange}
          required
          interval={50}
        />
        {dynasties.length > 0 && (
          <>
            <label htmlFor="dynasty">
              <FormattedMessage id="new.dynasty" />
            </label>
            <SelectWithRule
              id="dynasty"
              ruleName={getDynastyRuleName(army, list.dynasty)}
              options={[
                {
                  id: "",
                  name_en: intl.formatMessage({ id: "new.noDynasty" }),
                },
                ...dynasties,
              ]}
              onChange={handleDynastyChange}
              value={list.dynasty || ""}
              spaceBottom
            />
          </>
        )}
        <label htmlFor="composition-rule">
          <FormattedMessage id="new.armyCompositionRule" />
        </label>
        <SelectWithRule
          id="composition-rule"
          ruleName={list.compositionRule || "open-war"}
          options={compositionRules}
          onChange={handleCompositionRuleChange}
          selected={list.compositionRule || "open-war"}
          spaceBottom
        />
        {
          list.armyComposition && list.compositionRule !== "battle-march" && list.armyComposition.endsWith("-bm") &&
          <p className="unit__notes army-composition__comp-mismatch">
            <Icon symbol="error" className="unit__notes-icon" />
            <FormattedMessage id="misc.error.battleMarchAoI" />
          </p>
        }
      </MainComponent>
    </>
  );
};
