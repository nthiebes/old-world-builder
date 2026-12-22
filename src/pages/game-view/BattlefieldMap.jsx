import { FormattedMessage, useIntl } from "react-intl";

import {
  OWF_TERRAIN_RULES,
  TERRAIN_TYPES,
  getCenterClearance,
} from "../../utils/game-maps";

const MATCHED_PLAY_GUIDE_URL =
  "https://www.warhammer-community.com/en-gb/articles/azlyvdkm/the-old-world-matched-play-guide-new-ways-to-play-in-the-world-of-legend/";
const GRAND_TOURNAMENT_URL =
  "https://warhammerworld.warhammer-community.com/wp-content/uploads/sites/15/2026/01/0vIuMFdoWKRFY5GF.pdf";
const OWF_INFOPACK_URL =
  "https://oldworldfederation.com/assets/infopacks/Old%20World%20Federation%20-%20Infopack%202026.11.0.pdf";
const OWF_MAPS_URL =
  "https://oldworldfederation.com/assets/infopacks/OWFMapsPackCollection.pdf";
const OWF_BATTLEMARCH_MAPS_URL =
  "https://oldworldfederation.com/assets/infopacks/OWFBattlemarchMapsPackCollection.pdf";

const isOwfGameType = (gameType) =>
  gameType === "old-world-federation" || gameType === "battle-march";

export const BattlefieldMap = ({ map, gameType }) => {
  const intl = useIntl();
  const mapName = intl.formatMessage({ id: map.nameId });
  const { width, depth } = map.table;
  const showCenterZone = isOwfGameType(gameType);
  const centerClearance = getCenterClearance(gameType);

  return (
    <div className="battlefield-map">
      <svg
        viewBox={`0 0 ${width} ${depth}`}
        role="img"
        aria-label={intl.formatMessage(
          { id: "game.battlefield.mapLabel" },
          { map: mapName },
        )}
      >
        <title>{mapName}</title>
        <rect
          className="battlefield-map__table"
          x="0"
          y="0"
          width={width}
          height={depth}
          rx="1"
        />
        {showCenterZone && (
          <circle
            className="battlefield-map__center-zone"
            cx={width / 2}
            cy={depth / 2}
            r={centerClearance}
          />
        )}
        {map.elements.map((element) => {
          const { id, type, x, y } = element;
          const elementWidth = element.width;
          const elementDepth = element.depth;
          const elementLabel = intl.formatMessage({
            id: TERRAIN_TYPES[type].labelId,
          });

          if (type === "hill") {
            return (
              <ellipse
                key={id}
                className={`battlefield-map__terrain battlefield-map__terrain--${type}`}
                cx={x + elementWidth / 2}
                cy={y + elementDepth / 2}
                rx={elementWidth / 2}
                ry={elementDepth / 2}
              >
                <title>{elementLabel}</title>
              </ellipse>
            );
          }

          return (
            <rect
              key={id}
              className={`battlefield-map__terrain battlefield-map__terrain--${type}`}
              x={x}
              y={y}
              width={elementWidth}
              height={elementDepth}
              rx={type === "forest" || type === "water" ? 2 : 0.5}
            >
              <title>{elementLabel}</title>
            </rect>
          );
        })}
      </svg>
    </div>
  );
};

export const BattlefieldInfo = ({ map, gameType }) => {
  const intl = useIntl();
  const owf = isOwfGameType(gameType);
  const presentTerrainTypes = Object.keys(TERRAIN_TYPES).filter((type) =>
    map.elements.some((element) => element.type === type),
  );
  const centerClearance = getCenterClearance(gameType);
  const references = owf
    ? [
        {
          id: "owfInfopack",
          href: OWF_INFOPACK_URL,
        },
        {
          id: "owfMaps",
          href: OWF_MAPS_URL,
        },
        {
          id: "owfBattleMarchMaps",
          href: OWF_BATTLEMARCH_MAPS_URL,
        },
      ]
    : [
        {
          id: "matchedPlay",
          href: MATCHED_PLAY_GUIDE_URL,
        },
        {
          id: "grandTournament",
          href: GRAND_TOURNAMENT_URL,
        },
      ];

  return (
    <div className="battlefield-info">
      <BattlefieldMap map={map} gameType={gameType} />
      <div className="battlefield-info__meta">
        <p className="battlefield-info__table">
          <strong>
            <FormattedMessage id={map.nameId} />
          </strong>
          {" · "}
          <FormattedMessage
            id="game.battlefield.tableSize"
            values={{ width: map.table.width, depth: map.table.depth }}
          />
        </p>
        <h4>
          <FormattedMessage id="game.battlefield.legend" />
        </h4>
        <ul className="battlefield-info__legend">
          {presentTerrainTypes.map((type) => {
            const count = map.elements.filter(
              (element) => element.type === type,
            ).length;
            const terrain = TERRAIN_TYPES[type];

            return (
              <li key={type}>
                <span
                  className={`battlefield-info__swatch battlefield-info__swatch--${type}`}
                  aria-hidden="true"
                />
                <FormattedMessage
                  id="game.battlefield.terrainLine"
                  values={{
                    count,
                    terrain: intl.formatMessage({ id: terrain.labelId }),
                    width: terrain.width,
                    depth: terrain.depth,
                  }}
                />
              </li>
            );
          })}
        </ul>
        {owf && (
          <>
            <h4>
              <FormattedMessage id="game.battlefield.owfRules" />
            </h4>
            <ul className="battlefield-info__rules">
              <li>
                <FormattedMessage
                  id="game.battlefield.rule.maxWidth"
                  values={{ value: OWF_TERRAIN_RULES.maxWidth }}
                />
              </li>
              <li>
                <FormattedMessage
                  id="game.battlefield.rule.minWidth"
                  values={{ value: OWF_TERRAIN_RULES.minWidth }}
                />
              </li>
              <li>
                <FormattedMessage
                  id="game.battlefield.rule.center"
                  values={{ value: centerClearance }}
                />
              </li>
              <li>
                <FormattedMessage
                  id="game.battlefield.rule.separation"
                  values={{ value: OWF_TERRAIN_RULES.elementSeparation }}
                />
              </li>
              <li>
                <FormattedMessage
                  id="game.battlefield.rule.edge"
                  values={{ value: OWF_TERRAIN_RULES.edgeClearance }}
                />
              </li>
            </ul>
          </>
        )}
        <p className="battlefield-info__note">
          <FormattedMessage
            id={
              gameType === "battle-march"
                ? "game.battlefield.owfBattleMarchNote"
                : owf
                ? "game.battlefield.owfNote"
                : "game.battlefield.matchedPlayNote"
            }
          />
        </p>
        <h4>
          <FormattedMessage id="game.battlefield.references" />
        </h4>
        <ul className="battlefield-info__references">
          {references.map(({ id, href }) => (
            <li key={id}>
              <a href={href} target="_blank" rel="noreferrer">
                <FormattedMessage id={`game.battlefield.reference.${id}`} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
