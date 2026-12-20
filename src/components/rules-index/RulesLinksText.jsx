import { Fragment } from "react";
import { useDispatch } from "react-redux";
import { useIntl } from "react-intl";

import { useLanguage } from "../../utils/useLanguage";
import { openRulesIndex } from "../../state/rules-index";

import { getRuleData } from "./rules-map";

export const RulesLinksText = ({
  textObject,
  showPageNumbers,
  armyComposition,
}) => {
  const dispatch = useDispatch();
  const intl = useIntl();
  const { language } = useLanguage();

  if (!textObject?.name_en) {
    return [];
  }

  const textEn = textObject.name_en.split(", ");
  const ruleString = textObject[`name_${language}`] || textObject.name_en;
  let ruleButtons = ruleString.split(", ");

  return ruleButtons.map((rule, index) => {
    const ruleData = getRuleData(textEn[index], armyComposition);
    const displayRule = rule.replace(/ *\{[^)]*\}/g, "");

    return (
      <Fragment key={rule}>
        {ruleData ? (
          <>
            <button
              className="unit__rule"
              aria-label={`${intl.formatMessage({
                id: "misc.showRules",
              })}: ${displayRule}`}
              onClick={() =>
                dispatch(
                  openRulesIndex({
                    activeRule: textEn[index],
                    ruleLabel: displayRule,
                  }),
                )
              }
            >
              {displayRule}
            </button>
            {showPageNumbers && ` [${ruleData.page}]`}
            {index !== ruleButtons.length - 1 && ", "}
          </>
        ) : (
          <>
            {rule.replace(" {renegade}", "")}
            {index !== ruleButtons.length - 1 && ", "}
          </>
        )}
      </Fragment>
    );
  });
};
