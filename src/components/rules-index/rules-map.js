import { normalizeRuleName } from "../../utils/string";
import rulesIndexExport from "./rules-index-export.json";
import renegadeRulesMap from "./renegade-rules-map.json";
import renegadeRulesExport from "./renegade-rules-export.json";

export const WHFB_RULES_URL = "https://tow.whfb.app";
export const RENEGADE_RULES_URL =
  "https://renegade-rules.old-world-builder.com";

const additionalOWBRules = {
  "throwing spears": { url: "weapons-of-war/throwing-spear" },
  halberds: { url: "weapons-of-war/halberd" },
  "additional hand weapons": {
    url: "weapons-of-war/two-hand-weapons-additional-hand-weapon",
  },
  "cavalry spears": { url: "weapons-of-war/cavalry-spear" },
  "repeater handguns": { url: "weapons-of-war/repeater-handgun" },
  "hand weapons": { url: "weapons-of-war/hand-weapon" },
  flails: { url: "weapons-of-war/flail" },
  "plague censers": { url: "weapons-of-war/plague-censer" },
  "great weapons": { url: "weapons-of-war/great-weapon" },
  whips: { url: "weapons-of-war/whip" },
  spears: { url: "weapons-of-war/spears" },
  "morning stars": { url: "weapons-of-war/morning-star" },
  blowpipes: { url: "weapons-of-war/blowpipe" },
  handguns: { url: "weapons-of-war/handgun" },
  lances: { url: "weapons-of-war/lance" },
  shortbows: { url: "weapons-of-war/shortbow" },
  "thrusting spears": { url: "weapons-of-war/thrusting-spear" },
  javelins: { url: "weapons-of-war/javelin" },
  longbows: { url: "weapons-of-war/longbow" },
  pistols: { url: "weapons-of-war/pistol" },
  "throwing axes": { url: "weapons-of-war/throwing-axe" },
  hellblades: { url: "weapons-of-war/hellblade" },
  "repeater pistols": { url: "weapons-of-war/repeater-pistol" },
  "blackbriar javelins": { url: "weapons-of-war/blackbriar-javelin" },
  drakeguns: { url: "weapons-of-war/drakegun" },
  "great hammers": { url: "weapons-of-war/great-hammer" },
  "brimstone guns": { url: "weapons-of-war/brimstone-gun" },
  clatterguns: { url: "weapons-of-war/clattergun" },
  crossbows: { url: "weapons-of-war/crossbow" },
  "throwing weapons": { url: "weapons-of-war/throwing-weapons" },
  slings: { url: "weapons-of-war/sling" },
  blunderbusses: { url: "weapons-of-war/blunderbuss" },
  "repeater handbows": { url: "weapons-of-war/repeater-handbow" },
  "repeater crossbows": { url: "weapons-of-war/repeater-crossbow" },
  "daemons of khorne": { url: "special-rules/daemon-of-khorne" },
  "daemons of tzeentch": { url: "special-rules/daemon-of-tzeentch" },
  "daemons of nurgle": { url: "special-rules/daemon-of-nurgle" },
  "daemons of slaanesh": { url: "special-rules/daemon-of-slaanesh" },
  "asrai spears": { url: "weapons-of-war/asrai-spear" },
  "asrai longbows": { url: "weapons-of-war/asrai-longbow" },
  general: { url: "characters/the-general-characters" },
  "moonfire shots": { url: "weapons-of-war/moonfire-shot" },
  "battle standard bearer": { url: "characters/the-battle-standard" },
  champions: { url: "command-groups/champions" },
  musician: { url: "command-groups/musicians" },
  "standard bearer": { url: "command-groups/standard-bearers" },
  wizard: { url: "magic/wizards" },
  "level 1 wizard": { url: "magic/levels-of-wizardry" },
  "level 2 wizard": { url: "magic/levels-of-wizardry" },
  "level 3 wizard": { url: "magic/levels-of-wizardry" },
  "level 4 wizard": { url: "magic/levels-of-wizardry" },
  "storm call warriors": {
    url: "special-rules/storm-call",
  },
  "doomseeker dwarfs": {
    url: "special-rules/doomseeker",
  },
  "armour piercing": {
    url: "the-shooting-phase/armour-piercing",
  },
  "nuln state troops empire": {
    url: "special-rules/nuln-state-troops",
  },
  "crown of horns beastmen": {
    url: "magic-item/crown-of-horns-beastmen",
  },
  "crown of horns cathay": {
    url: "weapons-of-war/crown-of-horns-grand-cathay",
  },
  "engine of the gods renegade": {
    url: "special-rules/engine-of-the-gods-renegade",
  },
  "crown of antlers beastmen": {
    url: "special-rules/crown-of-antlers",
  },
  "crown of antlers wood-elf-realms": {
    url: "magic-item/crown-of-antlers",
  },
  "heavy infantry": { url: "troop-types-in-detail/heavy-infantry" },
  "helblaster volley gun weapon": {
    url: "weapons-of-war/helblaster-volley-gun",
  },
  "helstorm rocket battery weapon": {
    url: "weapons-of-war/helstorm-rocket-battery",
  },
  "organ gun weapon": {
    url: "war-machines/organ-guns",
  },
  "screaming skull catapult weapon": {
    url: "weapons-of-war/screaming-skull-catapult",
  },
  "open-war": {
    url: "matched-play/open-war",
  },
  "grand-melee": {
    url: "matched-play/grand-melee",
  },
  "combined-arms": {
    url: "matched-play/combined-arms",
  },
  "grand-melee-combined-arms": {
    url: "warhammer-armies/army-composition-lists",
  },
  "battle-march": {
    url: "warhammer-armies/battle-march",
  },
  "dreadquake mortar weapon": {
    url: "weapons-of-war/dreadquake-mortar",
  },
  "the arch hierophant": {
    url: "battle-march/the-arch-hierophant",
  },
};

export const synonyms = {
  "khemrian spearmen": "armies of khemri",
  "royal honour guard": "armies of rasetra",
  "zandrian charioteers": "armies of zandri",
  "royal archers": "armies of lybaras",
  "alabaster sentinels": "armies of quatar",
  "bhagaran cavalry": "armies of bhagar",
  "bhagaran horse archers": "armies of bhagar",
  "the witch": "suffer not...",
  "the revenant": "suffer not...",
  "the mutant": "suffer not...",
  "the daemon": "suffer not...",
  "spear of kurnous": "the spear of kurnous",
  warbows: "warbow",
  "ritual blades": "ritual blade",
  greatbows: "greatbow",
  "chracian great blades": "chracian great blade",
  "swords of hoeth": "sword of hoeth",
  "gromril great axes": "gromril great axe",
  "bows of avelorn": "bow of avelorn",
  "ceremonial halberds": "ceremonial halberd",
  "wolf hammers": "wolf hammer",
  shields: "shield",
  bellower: "bellowers & musicians",
  "revered guardian": "champions",
  "patrol leader": "champions",
  "sky leader": "champions",
  "great cannon": "cannon",
  "repeater bolt thrower": "bolt thrower",
  "bolt thrower": "bolt throwers",
  plagueswords: "plaguesword",
  "steam guns dwarfs": "steam gun dwarfs",
  "har ganeth greatswords": "har ganeth greatsword",
  "dread halberds": "dread halberd",
  fanatics: "fanatic",
  "nasty skulkers": "nasty skulker",
  "leadbelcher guns": "leadbelcher gun",
  "leadbelcher guns renegade": "leadbelcher gun renegade",
  "grimfrost weapons": "grimfrost weapon",
  "tiranoc chariots": "tiranoc chariot",
  "steam tank": "empire steam tank",
  halberds: "halberd",
  polearms: "polearm",
  "crane guns": "crane gun",
  gyrocopters: "gyrocopter",
  "scout gyrocopters": "scout gyrocopter",
  ironfists: "ironfist",
  "ironfists renegade": "ironfist renegade",
  "great throwing spear": "great throwing spears",
  "huge gobs": "huge gob",
  "marauder chieftain": "champions",
  "marauder horsemaster": "champions",
  "lion guard captain": "champions",
  "chracian captain": "champions",
  "jade officer": "champions",
  "jade lancer officer": "champions",
  boss: "champions",
  marksman: "champions",
  preceptor: "champions",
  seneschal: "champions",
  "skeleton champion": "champions",
  "inner circle preceptor": "champions",
  "doom wolf": "champions",
  "crypt haunter": "champions",
  "crypt ghast": "champions",
  "glade knight": "champions",
  kastellan: "champions",
  sharpshooter: "champions",
  hellwraith: "champions",
  crusher: "champions",
  "demigryph preceptor": "champions",
  "count's champion": "champions",
  vargoyle: "champions",
  lordling: "champions",
  reaver: "champions",
  hag: "champions",
  master: "champions",
  bloodshade: "champions",
  "tower master": "champions",
  "draich master": "champions",
  "wildwood warden": "champions",
  "first knight": "champions",
  "dread knight": "champions",
  bladesinger: "champions",
  "handmaiden of the thorn": "champions",
  "hell knight": "champions",
  plagueridden: "champions",
  "spawn leader": "champions",
  "iridescent horror": "champions",
  "ectoplasmic horror": "champions",
  heartseeker: "champions",
  alluress: "champions",
  "master moulder": "champions",
  sergeant: "champions",
  "veteran sergeant": "champions",
  bloodreaper: "champions",
  nymph: "champions",
  guardian: "champions",
  harbinger: "champions",
  "high sister": "champions",
  groinbiter: "champions",
  snarefinger: "champions",
  "high helm": "champions",
  bloodkine: "champions",
  "gouge-horn": "champions",
  "true-horn": "champions",
  "half-horn": "champions",
  gorehoof: "champions",
  shartak: "champions",
  "maneater captain": "champions",
  thunderfist: "champions",
  "keeper of the flame": "champions",
  nightleader: "champions",
  assassin: "champions",
  greyback: "champions",
  "sea master": "champions",
  "pack leader": "champions",
  "grail guardian": "champions",
  champion: "champions",
  gutlord: "champions",
  desperado: "champions",
  "wild hunter": "champions",
  "wind rider": "champions",
  esquire: "champions",
  elder: "champions",
  "lord's bowmen": "champions",
  "ol' deadeye": "champions",
  "royal champion": "champions",
  sentinel: "champions",
  yeoman: "champions",
  gallant: "champions",
  pyroclaster: "champions",
  villein: "champions",
  paragon: "champions",
  warden: "champions",
  "militia leader": "champions",
  ironbeard: "champions",
  "ripperdactyl champion": "champions",
  prospector: "champions",
  "eternal warden": "champions",
  ironwarden: "champions",
  "prophet of doom": "champions",
  overseer: "champions",
  deathmask: "champions",
  "plague deacon": "champions",
  fangleader: "champions",
  watchmaster: "champions",
  "foe-render": "champions",
  "splice-horn": "champions",
  clawleader: "champions",
  "master of arms": "champions",
  "master of arrows": "champions",
  "tomb captain": "champions",
  "master charioteer": "champions",
  "master of horse": "champions",
  kroxigors: "kroxigor",
  ancient: "champions",
  "venerable ancient": "champions",
  "necropolis captain": "champions",
  "royal clan veteran": "champions",
  "borri forkbeard": "champions",
  headtaker: "champions",
  "skin wolf jarl": "champions",
  "first sword": "champions",
  captain: "champions",
  officer: "champions",
  "veteran officer": "champions",
  commander: "champions",
  "shrine keeper": "champions",
  "veteran commander": "champions",
  "peasant elder": "champions",
  "skink brave": "champions",
  "veteran warrior": "champions",
  "ba'hal": "champions",
  "boar chariot": "orc boar chariot",
  "wolf chariot": "goblin wolf chariot",
  fireglaives: "fireglaive",
  "warplock jezzails": "warplock jezzails",
  "warplock jezzails skaven": "warplock jezzail",
  "scourgerunner chariots": "scourgerunner chariot",
  "bloodwrack shrines": "bloodwrack shrine",
  "bloodwrack medusas": "bloodwrack medusa",
  "snotling pump wagons": "snotling pump wagon",
  "goblin wolf chariots": "goblin wolf chariot",
  "expeditionary marksman": "expeditionary marksmen",
  "braces of pistols": "brace of pistols",
  "troll magic": "lore of troll magic",
  "empire knights panther": "empire knights",
  "empire knights of the white wolf": "empire knights",
  "empire knights of the fiery heart": "empire knights",
  "empire knights of the blazing sun": "empire knights",
  "empire knights of morr": "empire knights",
  "inner circle knights panther": "inner circle knights",
  "inner circle knights of the white wolf": "inner circle knights",
  "inner circle knights of the fiery heart": "inner circle knights",
  "inner circle knights of the blazing sun": "inner circle knights",
  "inner circle knights of morr": "inner circle knights",
  "demigryph knights panther": "demigryph knights",
  "demigryph knights of the white wolf": "demigryph knights",
  "demigryph knights of the fiery heart": "demigryph knights",
  "demigryph knights of the blazing sun": "demigryph knights",
  "demigryph knights of morr": "demigryph knights",
  "ogre pistols": "ogre pistol",
  "light cannons": "light cannon",
  "bigger choppier axe": "bigger, choppier axe",
  orion: "orion, the king in the woods",
  araloth: "araloth, lord of talsyn",
  kralmaw: "kralmaw, the prophet of ruin",
  ghorros: "ghorros warhoof",
  "primal magic": "lore of primal magic",
  "a tingle in the air": "herdstones",
  "dark sorcery": "herdstones",
  "fearsome edifice": "herdstones",
  "bestial fury beastmen": "herdstones",
  "cathayan lances": "cathayan lance",
  "sky lantern crane guns": "sky lantern crane gun",
  "iron hail guns": "iron hail gun",
  warhorses: "warhorse",
  "barded warhorses": "barded warhorse",
  "chaos furies of tzeentch": "chaos furies",
  "chaos furies of nurgle": "chaos furies",
  "chaos furies of slaanesh": "chaos furies",
  "chaos furies of khorne": "chaos furies",
  shadowlands: "lore of the shadowlands",
  "celestial dragon guard": "supreme matriarch of nan-gau",
  "long spears": "long spear",
};

// Profiles of {renegade} units come from the renegade rules index,
// other fields like the page reference from tow.whfb.app if it has one
const renegadeRules = Object.fromEntries(
  Object.entries(renegadeRulesExport).map(([name, rule]) => [
    name,
    { ...rulesIndexExport[name], ...rule },
  ]),
);

export const rulesMap = {
  ...rulesIndexExport,
  ...additionalOWBRules,
  ...renegadeRules,
};

// Always light: in dark mode, RulesIndex.css inverts the iframe like tow.whfb.app
const getRenegadeRuleData = (path, exportData) => ({
  ...exportData,
  url: `${RENEGADE_RULES_URL}/${path}?minimal=true&theme=light`,
});

/**
 * Pages of the army composition lists, by army composition ID
 */
const armyCompositionPages = {
  "renegade-crowns": `${WHFB_RULES_URL}/warhammer-armies/renegade-crowns`,
  "empire-of-man": `${WHFB_RULES_URL}/warhammer-armies/empire-of-man-army-list`,
  "city-state-of-nuln": `${WHFB_RULES_URL}/warhammer-armies/city-state-of-nuln`,
  "knightly-order-panther": `${WHFB_RULES_URL}/warhammer-armies/knightly-order`,
  "knightly-order-white-wolf": `${WHFB_RULES_URL}/warhammer-armies/knightly-order`,
  "knightly-order-blazing-sun": `${WHFB_RULES_URL}/warhammer-armies/knightly-order`,
  "knightly-order-morr": `${WHFB_RULES_URL}/warhammer-armies/knightly-order`,
  "knightly-order-fiery-heart": `${WHFB_RULES_URL}/warhammer-armies/knightly-order`,
  "witchfinders-crusade-bm": `${WHFB_RULES_URL}/warhammer-armies/witchfinders-crusade`,
  "orc-and-goblin-tribes": `${WHFB_RULES_URL}/warhammer-armies/orc-and-goblin-tribes-army-list`,
  "nomadic-waaagh": `${WHFB_RULES_URL}/warhammer-armies/nomadic-waaagh`,
  "troll-horde": `${WHFB_RULES_URL}/warhammer-armies/troll-horde`,
  "black-orc-brawlerz-bm": `${WHFB_RULES_URL}/warhammer-armies/black-orc-brawlerz`,
  "dwarfen-mountain-holds": `${WHFB_RULES_URL}/warhammer-armies/dwarfen-mountain-holds-army-list`,
  "royal-clan": `${WHFB_RULES_URL}/warhammer-armies/royal-clans`,
  "expeditionary-force": `${WHFB_RULES_URL}/warhammer-armies/expeditionary-force`,
  "slayer-host": `${WHFB_RULES_URL}/warhammer-armies/slayer-host`,
  "guardians-of-the-underway-bm": `${WHFB_RULES_URL}/warhammer-armies/guardians-of-the-underway`,
  "warriors-of-chaos": `${WHFB_RULES_URL}/warhammer-armies/warriors-of-chaos-army-list`,
  "wolves-of-the-sea": `${WHFB_RULES_URL}/warhammer-armies/wolves-of-the-sea`,
  "heralds-of-darkness": `${WHFB_RULES_URL}/warhammer-armies/heralds-of-darkness`,
  "hordes-of-chaos": `${WHFB_RULES_URL}/warhammer-armies/hordes-of-chaos`,
  "ruinous-cults-bm": `${WHFB_RULES_URL}/warhammer-armies/ruinous-cults`,
  "kingdom-of-bretonnia": `${WHFB_RULES_URL}/warhammer-armies/kingdom-of-bretonnia-army-list`,
  "errantry-crusades": `${WHFB_RULES_URL}/warhammer-armies/errantry-crusade`,
  "bretonnian-exiles": `${WHFB_RULES_URL}/warhammer-armies/bretonnian-exiles`,
  "questing-host": `${WHFB_RULES_URL}/warhammer-armies/questing-host`,
  "beastmen-brayherds": `${WHFB_RULES_URL}/warhammer-armies/beastmen-brayherds-army-list`,
  "minotaur-blood-herd": `${WHFB_RULES_URL}/warhammer-armies/minotaur-blood-herd`,
  "wild-herd": `${WHFB_RULES_URL}/warhammer-armies/wild-herd`,
  "centigor-warherds-bm": `${WHFB_RULES_URL}/warhammer-armies/centigor-warherds`,
  "wood-elf-realms": `${WHFB_RULES_URL}/warhammer-armies/wood-elf-realms-army-list`,
  "orions-wild-hunt": `${WHFB_RULES_URL}/warhammer-armies/orions-wild-hunt`,
  "host-of-talsyn": `${WHFB_RULES_URL}/warhammer-armies/host-of-talsyn`,
  "spirits-of-the-forest": `${WHFB_RULES_URL}/warhammer-armies/spirits-of-the-forest`,
  "kinbands-of-fyr-darric-bm": `${WHFB_RULES_URL}/warhammer-armies/kinbands-of-fyr-darric`,
  "tomb-kings-of-khemri": `${WHFB_RULES_URL}/warhammer-armies/tomb-kings-of-khemri-army-list`,
  "nehekharan-royal-hosts": `${WHFB_RULES_URL}/warhammer-armies/nehekharan-royal-host`,
  "mortuary-cults": `${WHFB_RULES_URL}/warhammer-armies/mortuary-cult`,
  "barrow-kingdoms": `${WHFB_RULES_URL}/warhammer-armies/barrow-kingdoms`,
  "high-elf-realms": `${WHFB_RULES_URL}/warhammer-armies/high-elf-realms-army-list`,
  "the-chracian-warhost": `${WHFB_RULES_URL}/warhammer-armies/the-chracian-warhost`,
  "sea-guard-garrison": `${WHFB_RULES_URL}/warhammer-armies/sea-guard-garrison`,
  "dark-elves": `${WHFB_RULES_URL}/warhammer-armies/dark-elves-legacy-army-list`,
  "de-renegade": `${RENEGADE_RULES_URL}/army/dark-elves-renegade`,
  skaven: `${WHFB_RULES_URL}/warhammer-armies/skaven-legacy-army-list`,
  "sk-renegade": `${RENEGADE_RULES_URL}/army/skaven-renegade`,
  "vampire-counts": `${WHFB_RULES_URL}/warhammer-armies/vampire-counts-legacy-army-list`,
  "vc-renegade": `${RENEGADE_RULES_URL}/army/vampire-counts-renegade`,
  "daemons-of-chaos": `${WHFB_RULES_URL}/warhammer-armies/daemons-of-chaos-legacy-army-list`,
  "doc-renegade": `${RENEGADE_RULES_URL}/army/daemons-of-chaos-renegade`,
  "ogre-kingdoms": `${WHFB_RULES_URL}/warhammer-armies/ogre-kingdoms-legacy-army-list`,
  "ok-renegade": `${RENEGADE_RULES_URL}/army/ogre-kingdoms-renegade`,
  lizardmen: `${WHFB_RULES_URL}/warhammer-armies/lizardmen-legacy-army-list`,
  "lm-renegade": `${RENEGADE_RULES_URL}/army/lizardmen-renegade`,
  "chaos-dwarfs": `${WHFB_RULES_URL}/warhammer-armies/chaos-dwarfs-legacy-army-list`,
  "cd-renegade": `${RENEGADE_RULES_URL}/army/chaos-dwarfs-renegade`,
  "grand-cathay": `${WHFB_RULES_URL}/warhammer-armies/grand-cathay-army-list`,
  "jade-fleet": `${WHFB_RULES_URL}/warhammer-armies/jade-fleet`,
  "warriors-of-wind-and-field": `${WHFB_RULES_URL}/warhammer-armies/warriors-of-wind-and-field`,
};
const ARMY_COMPOSITION_PREFIX = "army-composition:";

/**
 * Rule name of an army composition list. It is prefixed, because IDs like
 * "skaven" could also be the name of a rule.
 */
export const getArmyCompositionRuleName = (armyComposition) =>
  `${ARMY_COMPOSITION_PREFIX}${armyComposition}`;

/**
 * Resolves a rule name to its rules index entry.
 * In renegade lists, {renegade} rules link to the renegade rules index
 * and never fall back to tow.whfb.app. Untagged names link there too
 * if the army has a renegade page for them, e.g. "Bloodthirster".
 *
 * @param {string} name - Rule name, e.g. "Daemonic Instability {renegade}"
 * @param {string} armyComposition - Army composition of the list
 * @returns {{url: string, page?: string, stats?: array}|undefined}
 */
export const getRuleData = (name = "", armyComposition) => {
  if (name.startsWith(ARMY_COMPOSITION_PREFIX)) {
    const url =
      armyCompositionPages[name.slice(ARMY_COMPOSITION_PREFIX.length)];

    if (!url) {
      return undefined;
    }

    return {
      url: url.startsWith(RENEGADE_RULES_URL)
        ? `${url}?minimal=true&theme=light`
        : `${url}?minimal=true&utm_source=owb&utm_medium=referral`,
    };
  }

  const isRenegadeList = armyComposition?.endsWith("-renegade");

  if (isRenegadeList && name.toLowerCase().includes("renegade")) {
    const normalizedName = normalizeRuleName(name);
    const renegadePath = renegadeRulesMap.rules[normalizedName];

    return renegadePath
      ? getRenegadeRuleData(
          renegadePath,
          rulesMap[normalizedName] || rulesMap[synonyms[normalizedName]],
        )
      : undefined;
  }

  if (isRenegadeList) {
    const baseName = normalizeRuleName(name.replace(/ *\{[^}]*\}/g, ""));
    const armyRules = renegadeRulesMap.armies[armyComposition] || {};
    const renegadePath = armyRules[baseName] || armyRules[synonyms[baseName]];

    if (renegadePath) {
      return getRenegadeRuleData(
        renegadePath,
        rulesMap[baseName] || rulesMap[synonyms[baseName]],
      );
    }
  }

  const normalizedName = normalizeRuleName(name.replace(/ *\{renegade\}/g, ""));
  const ruleData =
    rulesMap[normalizedName] || rulesMap[synonyms[normalizedName]];

  return ruleData?.url
    ? {
        ...ruleData,
        url: `${WHFB_RULES_URL}/${ruleData.url}?minimal=true&utm_source=owb&utm_medium=referral`,
      }
    : undefined;
};
