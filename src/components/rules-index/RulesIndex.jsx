import React, { useState, useEffect } from "react";
import { FormattedMessage } from "react-intl";
import { useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import classNames from "classnames";

import { Dialog } from "../../components/dialog";
import { Spinner } from "../../components/spinner";
import { closeRulesIndex } from "../../state/rules-index";
import { fetchRuleContent } from "../../utils/rule-content";

import { getRuleData } from "./rules-map";
import "./RulesIndex.css";

export const RulesIndex = () => {
  const { open, activeRule, activeRuleLabel } = useSelector(
    (state) => state.rulesIndex,
  );
  const [content, setContent] = useState(null);
  const [useIframe, setUseIframe] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { listId } = useParams();
  const list = useSelector((state) =>
    state.lists.find(({ id }) => listId === id),
  );
  const listArmyComposition = list?.armyComposition || list?.army;
  const dispatch = useDispatch();
  const ruleData = getRuleData(activeRule, listArmyComposition);
  const ruleUrl = ruleData?.url;
  const ruleTitle = activeRuleLabel || activeRule;

  const handleClose = () => {
    setIsLoading(true);
    dispatch(closeRulesIndex());
  };

  useEffect(() => {
    if (!open || !ruleUrl) return;
    let cancelled = false;
    setContent(null);
    setUseIframe(false);
    setIsLoading(true);

    fetchRuleContent(ruleUrl).then((html) => {
      if (cancelled) return;
      if (html) {
        setContent(html);
        setIsLoading(false);
      } else {
        setUseIframe(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [open, ruleUrl]);

  return (
    <Dialog open={open} onClose={handleClose}>
      {ruleUrl ? (
        <div className="rules-index">
          <div className="rules-index__header">
            <div className="rules-index__heading">
              <strong className="rules-index__title">{ruleTitle}</strong>
              {ruleData?.page && (
                <span className="rules-index__page">{ruleData.page}</span>
              )}
            </div>
            <a
              className="rules-index__external"
              href={ruleUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FormattedMessage id="rules.openExternal" />
            </a>
          </div>
          {content ? (
            <div
              className="rules-index__content"
              dangerouslySetInnerHTML={{ __html: content }}
            />
          ) : useIframe ? (
            <>
              <iframe
                onLoad={() => setIsLoading(false)}
                className={classNames(
                  "rules-index__iframe",
                  !isLoading && "rules-index__iframe--show",
                )}
                src={ruleUrl}
                title={`Warhammer: The Old World rules — ${ruleTitle}`}
              />
              {isLoading && <Spinner className="rules-index__spinner" />}
            </>
          ) : (
            <Spinner className="rules-index__spinner" />
          )}
        </div>
      ) : (
        <p>
          <FormattedMessage id="editor.noRuleFound" />
        </p>
      )}
    </Dialog>
  );
};
