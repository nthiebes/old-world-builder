import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FormattedMessage, useIntl } from "react-intl";
import { Helmet } from "react-helmet-async";

import { Header, Main } from "../../components/page";
import { updateSetting } from "../../state/settings";

import "./Settings.css";

export const Settings = () => {
  const location = useLocation();
  const intl = useIntl();
  const dispatch = useDispatch();
  const settings = useSelector((state) => state.settings);
  const updateLocalSettings = (newSettings) => {
    localStorage.setItem("owb.settings", JSON.stringify(newSettings));
  };
  const handleSettingChange = (settingKey, value) => () => {
    const newSettings = { ...settings, [settingKey]: value };

    dispatch(updateSetting(newSettings));
    updateLocalSettings(newSettings);

    if (settingKey === "colorScheme") {
      const defaultColorScheme = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      const resolvedColorScheme =
        newSettings.colorScheme === "dark"
          ? "dark"
          : newSettings.colorScheme === "light"
          ? "light"
          : newSettings.colorScheme === "solarized"
          ? "solarized"
          : defaultColorScheme
          ? "dark"
          : "light";

      document.documentElement.className = resolvedColorScheme;
      const themeColorMeta = document.querySelector('meta[name="theme-color"]');
      if (themeColorMeta) {
        themeColorMeta.setAttribute(
          "content",
          resolvedColorScheme === "light"
            ? "#ffffff"
            : getComputedStyle(document.documentElement)
                .getPropertyValue("--color-header")
                .trim(),
        );
      }
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <>
      <Helmet>
        <title>
          {`Old World Builder (by PexegoUva) | ${intl.formatMessage({
            id: "footer.settings",
          })}`}
        </title>
        <link
          rel="canonical"
          href="https://pexegouva.github.io/old-world-builder-pexegouva/settings"
        />
      </Helmet>

      <Header headline="Old World Builder" hasMainNavigation hasHomeButton />

      <Main compact>
        <h2 className="page-headline">
          <FormattedMessage id="footer.settings" />
        </h2>

        <h3>
          <FormattedMessage id="settings.synchronization" />
        </h3>
        <div className="checkbox settings__checkbox">
          <input
            type="checkbox"
            id="auto-sync"
            value="auto-sync"
            onChange={handleSettingChange("autoSync", !settings.autoSync)}
            checked={settings.autoSync}
            className="checkbox__input"
          />
          <label htmlFor="auto-sync" className="checkbox__label">
            <FormattedMessage id="settings.autoSync" />
          </label>
        </div>
        <p className="settings__radio-description">
          <i>
            <FormattedMessage id="settings.autoSyncDescription" />
          </i>
        </p>

        <h3>
          <FormattedMessage id="settings.colorScheme" />
        </h3>
        <div className="radio settings__radio">
          <input
            type="radio"
            id="color-scheme-auto"
            value="auto"
            onChange={handleSettingChange("colorScheme", "auto")}
            checked={settings.colorScheme === "auto"}
            className="radio__input"
          />
          <label htmlFor="color-scheme-auto" className="radio__label">
            <FormattedMessage id="settings.colorSchemeAuto" />
          </label>
        </div>
        <p className="settings__radio-description">
          <i>
            <FormattedMessage id="settings.colorSchemeAutoDescription" />
          </i>
        </p>
        <div className="radio">
          <input
            type="radio"
            id="color-scheme-light"
            value="light"
            onChange={handleSettingChange("colorScheme", "light")}
            checked={settings.colorScheme === "light"}
            className="radio__input"
          />
          <label htmlFor="color-scheme-light" className="radio__label">
            <FormattedMessage id="settings.colorSchemeLight" />
          </label>
        </div>
        <div className="radio">
          <input
            type="radio"
            id="color-scheme-dark"
            value="dark"
            onChange={handleSettingChange("colorScheme", "dark")}
            checked={settings.colorScheme === "dark"}
            className="radio__input"
          />
          <label htmlFor="color-scheme-dark" className="radio__label">
            <FormattedMessage id="settings.colorSchemeDark" />
          </label>
        </div>
        <div className="radio">
          <input
            type="radio"
            id="color-scheme-solarized"
            value="solarized"
            onChange={handleSettingChange("colorScheme", "solarized")}
            checked={settings.colorScheme === "solarized"}
            className="radio__input"
          />
          <label htmlFor="color-scheme-solarized" className="radio__label">
            <FormattedMessage id="settings.colorSchemeSolarized" />
          </label>
        </div>

        <h3>
          <FormattedMessage id="settings.factionIcons" />
        </h3>
        <div className="radio">
          <input
            type="radio"
            id="icons-fantasy"
            value="fantasy"
            onChange={handleSettingChange("factionIcons", "fantasy")}
            checked={settings.factionIcons === "fantasy"}
            className="radio__input"
          />
          <label htmlFor="icons-fantasy" className="radio__label">
            <FormattedMessage id="settings.factionIconsFantasy" />
          </label>
        </div>
        <div className="radio">
          <input
            type="radio"
            id="icons-owb"
            value="owb"
            onChange={handleSettingChange("factionIcons", "owb")}
            checked={settings.factionIcons === "owb"}
            className="radio__input"
          />
          <label htmlFor="icons-owb" className="radio__label">
            <FormattedMessage id="settings.factionIconsOwb" />
          </label>
        </div>
        <div className="radio">
          <input
            type="radio"
            id="icons-community"
            value="community"
            onChange={handleSettingChange("factionIcons", "community")}
            checked={settings.factionIcons === "community"}
            className="radio__input"
          />
          <label htmlFor="icons-community" className="radio__label">
            <FormattedMessage id="settings.factionIconsCommunity" />
          </label>
        </div>
      </Main>
    </>
  );
};
