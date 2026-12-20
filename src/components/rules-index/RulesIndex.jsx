import React, { useState, useEffect } from "react";
import { FormattedMessage } from "react-intl";
import { useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import classNames from "classnames";

import { Dialog } from "../../components/dialog";
import { Spinner } from "../../components/spinner";
import { closeRulesIndex } from "../../state/rules-index";

import { getRuleData } from "./rules-map";
import "./RulesIndex.css";

export const RulesIndex = () => {
  const { open, activeRule, activeRuleLabel } = useSelector(
    (state) => state.rulesIndex,
  );
  const [isLoading, setIsLoading] = useState(true);
  const { listId } = useParams();
  const list = useSelector((state) =>
    state.lists.find(({ id }) => listId === id),
  );
  const listArmyComposition = list?.armyComposition || list?.army;
  const dispatch = useDispatch();
  const handleClose = () => {
    setIsLoading(true);
    dispatch(closeRulesIndex());
  };
  const ruleUrl = getRuleData(activeRule, listArmyComposition)?.url;

  useEffect(() => {
    if (open) {
      setIsLoading(true);
    }
  }, [activeRule, open]);

  return (
    <Dialog open={open} onClose={handleClose}>
      {ruleUrl ? (
        <div className="rules-index">
          <div className="rules-index__header">
            <strong className="rules-index__title">
              {activeRuleLabel || activeRule}
            </strong>
            <a
              className="rules-index__external"
              href={ruleUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FormattedMessage id="rules.openExternal" />
            </a>
          </div>
          <iframe
            onLoad={() => setIsLoading(false)}
            className={classNames(
              "rules-index__iframe",
              !isLoading && "rules-index__iframe--show",
            )}
            src={ruleUrl}
            title={`Warhammer: The Old World rules — ${
              activeRuleLabel || activeRule
            }`}
          />
          {isLoading && <Spinner className="rules-index__spinner" />}
        </div>
      ) : (
        <p>
          <FormattedMessage id="editor.noRuleFound" />
        </p>
      )}
    </Dialog>
  );
};
