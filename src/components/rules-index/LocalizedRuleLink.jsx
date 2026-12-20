import { FormattedMessage, useIntl } from "react-intl";
import { useDispatch } from "react-redux";

import { normalizeRuleName } from "../../utils/string";
import { openRulesIndex } from "../../state/rules-index";
import { getRuleData } from "./rules-map";

export const LocalizedRuleLink = ({
  ruleName,
  formattedMessageId,
  formattedMessageValues,
  showPageNumber,
}) => {
  const dispatch = useDispatch();
  const intl = useIntl();
  const normalizedRuleName = normalizeRuleName(ruleName);
  const ruleData = getRuleData(normalizedRuleName);

  return ruleData ? (
    <>
      <button
        className="unit__rule"
        aria-label={`${intl.formatMessage({
          id: "misc.showRules",
        })}: ${ruleName}`}
        onClick={() =>
          dispatch(
            openRulesIndex({
              activeRule: normalizedRuleName,
              ruleLabel: ruleName,
            }),
          )
        }
      >
        <FormattedMessage
          id={formattedMessageId}
          values={formattedMessageValues}
        />
      </button>
      {showPageNumber && ` [${ruleData.page}]`}
    </>
  ) : (
    <FormattedMessage id={formattedMessageId} values={formattedMessageValues} />
  );
};
