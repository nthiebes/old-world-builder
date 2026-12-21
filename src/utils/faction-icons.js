export const FACTION_ICON_STYLES = [
  { id: "fantasy", directory: "fantasy-icons", extension: "webp" },
  { id: "owb", directory: "army-icons", extension: "svg" },
  { id: "community", directory: "community-icons", extension: "png" },
];

export const getFactionIcon = (army, style) => {
  const { directory, extension } =
    FACTION_ICON_STYLES.find(({ id }) => id === style) ||
    FACTION_ICON_STYLES[0];

  return `${import.meta.env.BASE_URL}${directory}/${army}.${extension}`;
};
