import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FormattedMessage, useIntl } from "react-intl";
import { Helmet } from "react-helmet-async";
import classNames from "classnames";

import { Header, Main } from "../../components/page";
import { getGameSystems } from "../../utils/game-systems";
import { useLanguage } from "../../utils/useLanguage";
import { FACTION_ICON_STYLES, getFactionIcon } from "../../utils/faction-icons";

import "./Icons.css";

const styleLabelIds = {
  fantasy: "settings.factionIconsFantasy",
  owb: "settings.factionIconsOwb",
  community: "settings.factionIconsCommunity",
};

export const Icons = () => {
  const location = useLocation();
  const intl = useIntl();
  const { language } = useLanguage();
  const [style, setStyle] = useState("fantasy");
  const game = getGameSystems().find(({ id }) => id === "the-old-world");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <>
      <Helmet>
        <title>
          {`Old World Builder (by PexegoUva) | ${intl.formatMessage({
            id: "footer.icons",
          })}`}
        </title>
        <link
          rel="canonical"
          href="https://pexegouva.github.io/old-world-builder-pexegouva/icons"
        />
      </Helmet>

      <Header headline="Old World Builder" hasMainNavigation hasHomeButton />

      <Main compact className="icons">
        <h2 className="page-headline">
          <FormattedMessage id="footer.icons" />
        </h2>
        <p>
          <FormattedMessage id="icons.description" />
        </p>
        <div className="icons__styles">
          {FACTION_ICON_STYLES.map(({ id }) => (
            <div className="radio" key={id}>
              <input
                type="radio"
                id={`icon-style-${id}`}
                name="icon-style"
                value={id}
                onChange={() => setStyle(id)}
                checked={style === id}
                className="radio__input"
              />
              <label htmlFor={`icon-style-${id}`} className="radio__label">
                <FormattedMessage id={styleLabelIds[id]} />
              </label>
            </div>
          ))}
        </div>
        <p>
          <FormattedMessage
            id="icons.chooseInSettings"
            values={{
              settings: (
                <Link to="/settings">
                  <FormattedMessage id="footer.settings" />
                </Link>
              ),
            }}
          />
        </p>
        {game.armyGroups.map((group) => (
          <section key={group.id} className="icons__group">
            <h3>{group[`name_${language}`] || group.name_en}</h3>
            <ul className="icons__grid">
              {game.armies
                .filter(({ group: groupId }) => groupId === group.id)
                .map((army) => (
                  <li
                    key={army.id}
                    className={classNames(
                      "icons__item",
                      style === "owb" && "icons__item--owb",
                    )}
                  >
                    <img
                      src={getFactionIcon(army.id, style)}
                      alt=""
                      width="96"
                      height="96"
                      loading="lazy"
                    />
                    <span>{army[`name_${language}`] || army.name_en}</span>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </Main>
    </>
  );
};
