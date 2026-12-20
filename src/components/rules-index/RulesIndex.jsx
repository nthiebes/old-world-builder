import React, { useState, useEffect } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import { useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import classNames from "classnames";

import { Button } from "../../components/button";
import { Dialog } from "../../components/dialog";
import { Spinner } from "../../components/spinner";
import { closeRulesIndex } from "../../state/rules-index";
import { fetchRuleContent } from "../../utils/rule-content";

import { getRuleData } from "./rules-map";
import "./RulesIndex.css";

const TEXT_SIZES = [0.9, 1, 1.15, 1.3];

const getInitialTextSize = () => {
  try {
    const storedValue = localStorage.getItem("owb.ruleTextSize");
    if (storedValue === null) return 1;
    const stored = Number(storedValue);
    return Number.isInteger(stored) && stored >= 0 && stored < TEXT_SIZES.length
      ? stored
      : 1;
  } catch {
    return 1;
  }
};

export const RulesIndex = () => {
  const { open, activeRule, activeRuleLabel } = useSelector(
    (state) => state.rulesIndex,
  );
  const intl = useIntl();
  const [content, setContent] = useState(null);
  const [useIframe, setUseIframe] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [viewedUrl, setViewedUrl] = useState(null);
  const [viewedLabel, setViewedLabel] = useState("");
  const [viewedPageRef, setViewedPageRef] = useState(null);
  const [history, setHistory] = useState([]);
  const [textSize, setTextSize] = useState(getInitialTextSize);
  const { listId } = useParams();
  const list = useSelector((state) =>
    state.lists.find(({ id }) => listId === id),
  );
  const listArmyComposition = list?.armyComposition || list?.army;
  const dispatch = useDispatch();
  const ruleData = getRuleData(activeRule, listArmyComposition);
  const ruleUrl = ruleData?.url;

  const handleClose = () => {
    setIsLoading(true);
    dispatch(closeRulesIndex());
  };

  useEffect(() => {
    if (!open || !ruleUrl) return;
    setHistory([]);
    setViewedUrl(ruleUrl);
    setViewedLabel(activeRuleLabel || activeRule);
    setViewedPageRef(ruleData?.page || null);
  }, [open, ruleUrl, activeRule, activeRuleLabel, ruleData?.page]);

  useEffect(() => {
    if (!open || !viewedUrl) return;
    let cancelled = false;
    setContent(null);
    setUseIframe(false);
    setIsLoading(true);

    fetchRuleContent(viewedUrl).then((result) => {
      if (cancelled) return;
      if (result) {
        setContent(result.html);
        if (result.title) {
          setViewedLabel(result.title);
        }
        if (result.pageRef) {
          setViewedPageRef(result.pageRef);
        }
        setIsLoading(false);
      } else {
        setUseIframe(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [open, viewedUrl]);

  const navigateToRuleUrl = (rawUrl, label) => {
    try {
      const url = new URL(rawUrl);
      if (url.hostname !== "tow.whfb.app") return false;
      const nextUrl = `${url.origin}${url.pathname}?minimal=true`;
      setHistory((previous) => [
        ...previous,
        { url: viewedUrl, label: viewedLabel, pageRef: viewedPageRef },
      ]);
      setViewedUrl(nextUrl);
      setViewedLabel(label || url.pathname);
      setViewedPageRef(null);
      return true;
    } catch {
      return false;
    }
  };

  const handleContentClick = (event) => {
    const anchor = event.target.closest && event.target.closest("a");
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (!href) return;
    if (navigateToRuleUrl(href, anchor.textContent.trim())) {
      event.preventDefault();
    }
  };

  const handleBack = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((items) => items.slice(0, -1));
    setViewedUrl(previous.url);
    setViewedLabel(previous.label);
    setViewedPageRef(previous.pageRef);
  };

  const changeTextSize = (delta) => {
    setTextSize((current) => {
      const next = Math.min(
        TEXT_SIZES.length - 1,
        Math.max(0, current + delta),
      );
      try {
        localStorage.setItem("owb.ruleTextSize", String(next));
      } catch {}
      return next;
    });
  };

  const currentUrl = viewedUrl || ruleUrl;
  const currentTitle = viewedLabel || activeRuleLabel || activeRule;
  const currentPageRef = viewedPageRef || ruleData?.page;

  return (
    <Dialog open={open} onClose={handleClose}>
      {ruleUrl ? (
        <div className="rules-index">
          <div className="rules-index__header">
            <div className="rules-index__heading">
              <strong className="rules-index__title">{currentTitle}</strong>
              {currentPageRef && (
                <span className="rules-index__page">{currentPageRef}</span>
              )}
            </div>
            <div className="rules-index__tools">
              {history.length > 0 && (
                <Button
                  type="text"
                  color="dark"
                  icon="back"
                  className="rules-index__tool"
                  label={intl.formatMessage({ id: "header.back" })}
                  showLabelRight
                  onClick={handleBack}
                />
              )}
              <Button
                type="text"
                color="dark"
                className="rules-index__tool rules-index__text-size"
                label={intl.formatMessage({ id: "rules.decreaseTextSize" })}
                disabled={textSize === 0}
                onClick={() => changeTextSize(-1)}
              >
                A-
              </Button>
              <Button
                type="text"
                color="dark"
                className="rules-index__tool rules-index__text-size"
                label={intl.formatMessage({ id: "rules.increaseTextSize" })}
                disabled={textSize === TEXT_SIZES.length - 1}
                onClick={() => changeTextSize(1)}
              >
                A+
              </Button>
              {currentUrl && (
                <a
                  className="rules-index__external"
                  href={currentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FormattedMessage id="rules.openExternal" />
                </a>
              )}
            </div>
          </div>
          {content ? (
            <div
              className="rules-index__content"
              style={{ fontSize: `${TEXT_SIZES[textSize]}rem` }}
              onClick={handleContentClick}
              dangerouslySetInnerHTML={{ __html: content }}
            />
          ) : useIframe && currentUrl ? (
            <>
              <iframe
                onLoad={() => setIsLoading(false)}
                className={classNames(
                  "rules-index__iframe",
                  !isLoading && "rules-index__iframe--show",
                )}
                src={currentUrl}
                title={`Warhammer: The Old World rules — ${currentTitle}`}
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
