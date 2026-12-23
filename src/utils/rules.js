import { getDynastyUnitRules } from "./dynasties";

export const rules = {
  "grand-army": {
    lords: { maxPercent: 25 },
    heroes: { maxPercent: 25 },
    characters: { maxPercent: 50 },
    core: { minPercent: 25 },
    special: {
      maxPercent: 50,
    },
    rare: {
      maxPercent: 25,
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  "kingdom-of-bretonnia": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["duke"],
          min: 0,
          max: 1,
        },
        {
          ids: [
            "baron",
            "prophetess",
            "sir-cecil-gastonne-the-wyrm-slayer",
            "lady-élisse-duachaard",
          ],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["knights-of-the-realm", "mounted-knights-of-the-realm"],
          min: 1,
        },
        {
          ids: ["men-at-arms", "peasant-bowmen"],
          min: 1,
        },
        {
          ids: ["knights-errant"],
          min: 0,
          max: 1,
          requiresType: "core",
          requires: ["knights-of-the-realm", "mounted-knights-of-the-realm"],
          perUnit: true,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          // The second ID is used by lists saved before the unit was renamed
          ids: ["battle-pilgrims-special", "battle-pilgrims"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["field-trebuchet"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    mercenaries: { maxPercent: 20 },
    allies: {
      maxPercent: 25,
    },
  },
  "errantry-crusades": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["duke"],
          min: 0,
          max: 1,
        },
        {
          ids: [
            "baron",
            "prophetess",
            "sir-cecil-gastonne-the-wyrm-slayer",
            "lady-élisse-duachaard",
          ],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["paladin"],
          min: 1,
        },
      ],
    },
    core: {
      minPercent: 33,
      units: [
        {
          ids: ["knights-errant"],
          min: 1,
          points: 1000,
        },
        {
          ids: ["battle-pilgrims"],
          min: 0,
          max: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
    },
    rare: {
      maxPercent: 33,
      units: [
        {
          ids: ["field-trebuchet"],
          min: 0,
          max: 1,
        },
      ],
    },
    mercenaries: {
      maxPercent: 25,
    },
  },
  "bretonnian-exiles": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["baron", "sir-cecil-gastonne-the-wyrm-slayer"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["damsel"],
          min: 0,
          max: 1,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["knights-of-the-realm", "mounted-knights-of-the-realm"],
          min: 1,
        },
        {
          ids: ["yeoman-guard", "peasant-bowmen"],
          min: 1,
        },
        {
          ids: ["knights-errant"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 33,
      units: [
        {
          ids: ["battle-pilgrims-special"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 33,
      units: [
        {
          ids: ["field-trebuchet"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["border-princes-bombard"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    mercenaries: {
      maxPercent: 25,
    },
  },
  "questing-host": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: [
            "baron",
            "prophetess",
            "sir-cecil-gastonne-the-wyrm-slayer",
            "lady-élisse-duachaard",
          ],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["outcast-wizard"],
          min: 0,
          max: 1,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["questing-knights-core"],
          min: 1,
          points: 1000,
        },
        {
          ids: ["knights-of-the-realm", "mounted-knights-of-the-realm"],
          min: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["pegasus-knights"],
          min: 0,
          max: 1,
        },
        {
          ids: ["knights-errant"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          // The second ID is used by lists saved before the unit was renamed
          ids: ["battle-pilgrims-special", "battle-pilgrims"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["border-princes-brigands"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
  },
  "tomb-kings-of-khemri": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: [
            "tomb-king",
            "tomb-prince",
            "settra-the-imperishable-the-great-king-of-nehekhara",
            "prince-apophas-the-cursed-scarab-lord",
          ],
          min: 1,
          compositionRule: [
            "open-war",
            "grand-melee",
            "combined-arms",
            "grand-melee-combined-arms",
          ],
        },
        {
          ids: ["high-priest", "mortuary-priest"],
          min: 1,
          compositionRule: [
            "open-war",
            "grand-melee",
            "combined-arms",
            "grand-melee-combined-arms",
          ],
        },
        {
          ids: [
            "tomb-king",
            "high-priest",
            "settra-the-imperishable-the-great-king-of-nehekhara",
          ],
          min: 0,
          max: 1,
          points: 1000,
          compositionRule: [
            "open-war",
            "grand-melee",
            "combined-arms",
            "grand-melee-combined-arms",
          ],
        },
        {
          ids: [
            "tomb-king",
            "high-priest",
            "settra-the-imperishable-the-great-king-of-nehekhara",
          ],
          max: 0,
          compositionRule: [
            "battle-march",
          ],
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["skeleton-warriors", "skeleton-archers"],
          min: 1,
        },
        {
          ids: ["tomb-guard-core", "sepulchral-stalkers-core"],
          min: 0,
          max: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["tomb-scorpion"],
          min: 0,
          max: 3,
          points: 1000,
        },
        {
          ids: ["khemrian-warsphinx"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["screaming-skull-catapult"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["casket-of-souls"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["winged-warsphinx"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    mercenaries: {
      maxPercent: 20,
    },
    allies: {
      maxPercent: 25,
    },
  },
  "nehekharan-royal-hosts": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: [
            "tomb-king",
            "tomb-prince",
            "settra-the-imperishable-the-great-king-of-nehekhara",
            "prince-apophas-the-cursed-scarab-lord",
          ],
          min: 1,
          requiresGeneral: true,
          requires: [
            "tomb-king",
            "tomb-prince",
            "settra-the-imperishable-the-great-king-of-nehekhara",
          ],
        },
      ],
    },
    core: {
      minPercent: 33,
      units: [
        {
          ids: ["skeleton-chariots"],
          min: 1,
        },
        {
          ids: ["tomb-guard-core", "tomb-guard-chariots-core"],
          min: 0,
          max: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["tomb-scorpion"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["khemrian-warsphinx"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["screaming-skull-catapult"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
  },
  "mortuary-cults": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["high-priest", "mortuary-priest"],
          min: 1,
        },
        {
          ids: [
            "tomb-prince",
            "arch-necrotect",
            "prince-apophas-the-cursed-scarab-lord",
          ],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 33,
      units: [
        {
          ids: ["tomb-swarms"],
          min: 0,
          max: 1,
        },
        {
          ids: ["ushabti"],
          min: 0,
          max: 1,
        },
        {
          ids: ["necroserpents"],
          min: 0,
          max: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["tomb-scorpion"],
          min: 1,
          points: 1000,
        },
        {
          ids: ["necrolith-colossus", "necrosphinx-special"],
          min: 0,
          max: 1,
        },
      ],
    },
    rare: {
      maxPercent: 33,
      units: [
        {
          ids: ["screaming-skull-catapult"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["casket-of-souls"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["winged-warsphinx"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
  },
  "barrow-kingdoms": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: [
            "tomb-prince",
            "prince-apophas-the-cursed-scarab-lord",
            "royal-herald",
          ],
          min: 1,
        },
        {
          ids: ["high-priest", "mortuary-priest"],
          min: 1,
        },
        {
          ids: [
            "tomb-king",
            "high-priest",
            "settra-the-imperishable-the-great-king-of-nehekhara",
          ],
          min: 0,
          max: 1,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["skeleton-warriors", "skeleton-archers"],
          min: 1,
        },
        {
          ids: ["tomb-guard-core"],
          max: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["tomb-scorpion", "khemrian-warsphinx"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["necrolith-colossus", "necrosphinx", "winged-warsphinx"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["screaming-skull-catapult"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
  },
  "orc-and-goblin-tribes": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: [
            "black-orc-warboss",
            "orc-warboss",
            "orc-weirdnob",
            "ogdruz-swampdigga",
          ],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["black-orc-warboss", "black-orc-bigboss"],
          requires: ["black-orc-mob", "black-orc-mob-core"],
          requiresType: "all",
          perUnit: true,
          min: 0,
          max: 1,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["night-goblin-mob"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: [
            "night-goblin-warboss",
            "night-goblin-bigboss",
            "night-goblin-oddnob",
            "night-goblin-oddgit",
          ],
          perUnit: true,
        },
        {
          ids: ["night-goblin-squig-herd"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: [
            "night-goblin-warboss",
            "night-goblin-bigboss",
            "night-goblin-oddnob",
            "night-goblin-oddgit",
          ],
          perUnit: true,
        },
        {
          ids: ["black-orc-mob-core"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["black-orc-warboss", "black-orc-bigboss"],
        },
        {
          ids: ["black-orc-mob-core", "black-orc-mob"],
          requires: ["black-orc-warboss", "black-orc-bigboss"],
          requiresType: "characters",
          requiredByType: "all",
          perUnit: true,
          min: 0,
          max: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["night-goblin-squig-hopper-mob"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: [
            "night-goblin-warboss",
            "night-goblin-bigboss",
            "night-goblin-oddnob",
            "night-goblin-oddgit",
          ],
          perUnit: true,
        },
        {
          ids: ["goblin-bolt-throwa"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["black-orc-mob-core", "black-orc-mob"],
          requires: ["black-orc-warboss", "black-orc-bigboss"],
          requiresType: "characters",
          requiredByType: "all",
          perUnit: true,
          min: 0,
          max: 1,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["mangler-squigs"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: [
            "night-goblin-warboss",
            "night-goblin-bigboss",
            "night-goblin-oddnob",
            "night-goblin-oddgit",
          ],
          perUnit: true,
        },
        {
          ids: ["goblin-rock-lobber"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["doom-diver-catapult"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["troll-hag"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "common-troll-mob-special",
            "river-troll-mob-special",
            "stone-troll-mob-special",
          ],
        },
      ],
    },
    mercenaries: {
      maxPercent: 20,
      units: [
        {
          ids: ["bonegrinder-giant"],
          min: 0,
          max: 1,
        },
      ],
    },
    allies: { maxPercent: 25 },
  },
  "nomadic-waaagh": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["black-orc-warboss", "black-orc-bigboss"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: ["black-orc-boar-chariot", "black-orc-boar-chariot-rare"],
          perUnit: true,
        },
        {
          ids: ["orc-warboss", "orc-weirdnob"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: [
            "black-orc-warboss",
            "black-orc-bigboss",
            "orc-warboss",
            "orc-bigboss",
            "orc-weirdnob",
            "orc-weirdboy",
            "goblin-warboss",
            "goblin-bigboss",
            "goblin-oddnob",
            "goblin-oddgit",
          ],
          requiresMounted: true,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["orc-boar-boy-mob-core"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["orc-warboss", "orc-bigboss"],
        },
        {
          ids: ["black-orc-boar-chariot"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["black-orc-warboss", "black-orc-bigboss"],
        },
      ],
    },
    special: {
      maxPercent: 50,
    },
    rare: {
      maxPercent: 25,
      units: [],
    },
    mercenaries: {
      maxPercent: 25,
      units: [
        {
          ids: ["bonegrinder-giant"],
          min: 0,
          max: 1,
        },
      ],
    },
  },
  "troll-horde": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["orc-warboss", "orc-weirdnob", "ogdruz-swampdigga"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 33,
      units: [
        {
          ids: ["common-troll-mob", "river-troll-mob", "stone-troll-mob"],
          min: 1,
          points: 1000,
          requiresType: "characters",
          requires: ["troll-hag"],
          perUnit: true,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["orc-boar-boy-mob"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["orc-boar-chariots"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
    },
    mercenaries: {
      maxPercent: 25,
      units: [
        {
          ids: ["bonegrinder-giant"],
          min: 0,
          max: 1,
        },
      ],
    },
  },
  "black-orc-brawlerz-bm": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["black-orc-bigboss"],
          min: 1,
          max: 1,
        },
        {
          ids: ["orc-weirdboy"],
          min: 0,
          max: 1,
        },
        {
          ids: ["orc-bigboss"],
          min: 0,
          max: 1,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["black-orc-mob"],
          min: 1,
          max: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
    },
    rare: {
      maxPercent: 25,
    },
    mercenaries: {
      maxPercent: 20,
    },
  },
  "warriors-of-chaos": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["chaos-lord", "daemon-prince"],
          min: 0,
          max: 1,
        },
        {
          ids: ["exalted-champion", "sorcerer-lord", "frydaal-the-chainmaker"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["chosen-chaos-warriors"],
          min: 0,
          max: 1,
        },
        {
          ids: ["chosen-chaos-knights"],
          min: 0,
          max: 1,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["hellcannon"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["dragon-ogre-shaggoth"],
          min: 0,
          max: 1,
          requiresType: "special",
          requires: ["dragon-ogres"],
          perUnit: true,
        },
        {
          ids: ["chaos-giant"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["warpfire-dragon"],
          min: 0,
          max: 1,
        },
        {
          ids: ["gigantic-spawn-of-chaos"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    mercenaries: {
      maxPercent: 20,
      units: [
        {
          ids: ["bonegrinder-giant"],
          min: 0,
          max: 1,
        },
      ],
    },
    allies: { maxPercent: 25 },
  },
  "wolves-of-the-sea": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["chaos-lord", "daemon-prince", "sorcerer-lord"],
          min: 0,
          max: 1,
        },
        {
          ids: [
            "exalted-champion",
            "exalted-sorcerer",
            "frydaal-the-chainmaker",
          ],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
    },
    special: {
      maxPercent: 50,
    },
    rare: {
      maxPercent: 33,
      units: [
        {
          ids: ["gigantic-spawn-of-chaos"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["dragon-ogre-shaggoth"],
          min: 0,
          max: 1,
          requiresType: "rare",
          requires: ["dragon-ogres"],
          perUnit: true,
        },
        {
          ids: ["chaos-giant"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    mercenaries: { maxPercent: 25 },
  },
  "heralds-of-darkness": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["chaos-lord", "daemon-prince"],
          min: 0,
          max: 1,
        },
        {
          ids: ["exalted-champion", "sorcerer-lord"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: [
            "exalted-champion",
            "sorcerer-lord",
            "chaos-lord",
            "exalted-sorcerer",
            "aspiring-champion",
          ],
          requiresMounted: true,
        },
        {
          ids: ["daemon-prince"],
          requiresOption: {
            id: "fly",
            unit: "daemon-prince",
          },
        },
      ],
    },
    core: {
      minPercent: 33,
      units: [
        {
          ids: ["chaos-knights"],
          min: 1,
        },
        {
          ids: ["chaos-chariot-core"],
          min: 0,
          max: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["chosen-chaos-knights"],
          min: 0,
          max: 1,
        },
        {
          ids: ["chosen-chaos-chariot"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["dragon-ogre-shaggoth"],
          min: 0,
          max: 1,
          requiresType: "special",
          requires: ["dragon-ogres"],
          perUnit: true,
        },
        {
          ids: ["gigantic-spawn-of-chaos"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["chaos-giant"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["warpfire-dragon"],
          min: 0,
          max: 1,
        },
      ],
    },
    mercenaries: { maxPercent: 25 },
  },
  "hordes-of-chaos": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["chaos-lord", "daemon-prince", "beastlord"],
          min: 0,
          max: 1,
        },
        {
          ids: ["exalted-champion", "sorcerer-lord", "great-bray-shaman"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 33,
      units: [
        {
          ids: ["chaos-marauders", "chaos-warriors"],
          min: 1,
        },
        {
          ids: ["gor-herds", "ungor-herd"],
          min: 1,
        },
        {
          ids: ["chosen-chaos-warriors"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requiresType: "characters",
          requires: ["chaos-lord", "exalted-champion", "daemon-prince"],
        },
        {
          ids: ["bestigor-herds"],
          min: 0,
          max: 1,
          points: 1000,
          requiresGeneral: true,
          requiresType: "characters",
          requires: ["beastlord", "wargor"],
        },
      ],
    },
    special: {
      maxPercent: 33,
      units: [
        {
          ids: ["chosen-chaos-knights"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requiresType: "characters",
          requires: ["chaos-lord", "exalted-champion", "daemon-prince"],
        },
      ],
    },
    rare: {
      maxPercent: 33,
      units: [
        {
          ids: ["dragon-ogre-shaggoth"],
          min: 0,
          max: 1,
        },
      ],
    },
  },
  "ruinous-cults-bm": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["exalted-sorcerer"],
          min: 1,
          max: 1,
        },
        {
          ids: ["marauder-tribe-chieftain"],
          min: 0,
          max: 2,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["chaos-marauders"],
          min: 1
        }
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["chaos-trolls"],
          min: 0,
          max: 1,
        },
      ],
    },
    rare: {
      maxPercent: 25,
    },
  },
  "beastmen-brayherds": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["beastlord", "great-bray-shaman", "doombull"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["gor-herds"],
          min: 1,
        },
        {
          ids: ["bestigor-herds-core"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["beastlord", "wargor"],
        },
        {
          ids: ["minotaur-herds-core"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["doombull", "gorebull"],
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          // "cygor" is used by lists saved before the unit was renamed
          ids: ["jabberslythe", "cygor-special", "cygor"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["great-bray-shaman", "bray-shaman"],
        },
        {
          ids: ["ghorgon"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["doombull", "gorebull"],
        },
        {
          ids: ["herdstone"],
          min: 0,
          max: 1,
        },
        {
          ids: ["preyton"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["gigantic-spawn-of-chaos"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    mercenaries: {
      maxPercent: 20,
      units: [
        {
          ids: ["bonegrinder-giant"],
          min: 0,
          max: 1,
        },
      ],
    },
    allies: { maxPercent: 25 },
  },
  "minotaur-blood-herd": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["doombull"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["bray-shaman"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 33,
      units: [
        {
          ids: ["minotaur-herds-core"],
          min: 1,
          max: 1,
          points: 1000,
        },
        {
          ids: ["herdstone"],
          min: 0,
          max: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["dragon-ogres"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 33,
      units: [
        {
          ids: ["dragon-ogre-shaggoth-"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
  },
  "wild-herd": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["beastlord", "great-bray-shaman"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 33,
      units: [
        {
          ids: ["primal-warherd"],
          min: 1,
        },
        {
          ids: ["centigor-herd-core"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["warhoof", "ghorros"],
          perUnit: true,
        },
        {
          // The second ID is used by lists saved before the unit was renamed
          ids: ["tuskgor-chariots", "tuskgor-chariots-"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["dragon-ogres"],
          min: 0,
          max: 1,
        },
        {
          ids: ["cockatrice", "preyton"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["herdstone"],
          min: 0,
          max: 1,
        },
      ],
    },
    rare: {
      maxPercent: 33,
      units: [],
    },
  },
  "centigor-warherds-bm": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["warhoof", "ghorros"],
          min: 1,
        },
        {
          ids: ["bray-shaman"],
          min: 0,
          max: 1,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["centigor-herds"],
          min: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["cockatrice", "preyton"],
          min: 0,
          max: 1,
        },
      ],
    },
    rare: {
      maxPercent: 25,
    },
  },
  "dwarfen-mountain-holds": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["king", "anvil-of-doom", "runelord", "ungrim-ironfist"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["rangers-core"],
          min: 0,
          max: 1,
        },
        {
          ids: ["long-beards-core"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["king", "ungrim-ironfist"],
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["hammerers"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["king", "thane", "ungrim-ironfist", "thorgrim-ullekson"],
          perUnit: true,
        },
        {
          ids: ["bolt-thrower", "grudge-thrower", "cannon"],
          min: 0,
          max: 3,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["organ-gun", "flame-cannon"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["dwarf-cart"],
          min: 0,
          max: 4,
        },
        {
          ids: ["goblin-hewer"],
          min: 0,
          max: 1,
          points: 1000,
          requiresType: "characters",
          requires: ["daemon-slayer", "dragon-slayer"],
        },
      ],
    },
    mercenaries: {
      maxPercent: 20,
      units: [
        {
          ids: ["doomseeker-merc"],
          min: 0,
          max: 3,
        },
        {
          ids: ["imperial-dwarf-mercenaries"],
          min: 0,
          max: 1,
        },
        {
          ids: ["imperial-ogres"],
          min: 0,
          max: 1,
        },
      ],
    },
    allies: { maxPercent: 25 },
  },
  "royal-clan": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["king", "thane", "ungrim-ironfist", "thorgrim-ullekson"],
          min: 1,
        },
        {
          ids: ["anvil-of-doom", "runelord"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["daemon-slayer", "dragon-slayer"],
          requiresGeneral: true,
          requires: ["ungrim-ironfist"],
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["slayers"],
          min: 0,
          max: 1,
          points: 1000,
          requiresGeneral: true,
          requires: ["ungrim-ironfist"],
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["doomseeker"],
          min: 0,
          max: 4,
          points: 1000,
          requiresGeneral: true,
          requires: ["ungrim-ironfist"],
        },
        {
          ids: ["bolt-thrower", "grudge-thrower"],
          min: 0,
          max: 3,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
    },
    mercenaries: {
      maxPercent: 25,
      units: [
        {
          ids: ["doomseeker-merc"],
          min: 0,
          max: 4,
        },
        {
          ids: ["goblin-hewer-merc"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
  },
  "expeditionary-force": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["engineer", "engineer-sapper", "burlok-damminson"],
          min: 1,
        },
        {
          ids: ["daemon-slayer", "dragon-slayer"],
          min: 0,
          max: 1,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["rangers-core"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["scout-gyrocopters"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["bolt-thrower", "grudge-thrower", "cannon"],
          min: 0,
          max: 3,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 33,
      units: [
        {
          ids: ["slayers"],
          min: 0,
          max: 1,
        },
        {
          ids: ["organ-gun", "flame-cannon"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    mercenaries: {
      maxPercent: 25,
      units: [
        {
          ids: ["doomseeker-merc"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["goblin-hewer-merc"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
  },
  "slayer-host": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["ungrim-ironfist"],
          min: 0,
          max: 1,
        },
        {
          ids: ["daemon-slayer"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["dragon-slayer"],
          min: 0,
          max: 2,
          requiresType: "core",
          requires: ["slayers"],
          perUnit: true,
        },
      ],
    },
    core: {
      minPercent: 20,
      units: [],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["brotherhood-of-grimnir"],
          min: 0,
          max: 1,
        },
        {
          ids: ["doomseeker"],
          min: 0,
          max: 4,
          requiresType: "characters",
          requires: ["daemon-slayer", "dragon-slayer"],
          perUnit: true,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["goblin-hewer"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["dwarf-cart-bugman"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["hammerers"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["ungrim-ironfist"],
        },
      ],
    },
    mercenaries: {
      maxPercent: 20,
      units: [
        {
          ids: ["rangers"],
          min: 0,
          max: 1,
        },
      ],
    },
  },
  "guardians-of-the-underway-bm": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["thane"],
          min: 1,
        },
        {
          ids: ["runesmith"],
          min: 0,
          max: 1,
        },
        {
          ids: ["dragon-slayer"],
          min: 0,
          max: 1,
        },
      ],
    },
    core: {
      minPercent: 20,
      units: [
        {
          "ids": ["ironbreakers"],
          min: 1,
        }
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["dwarf-cart"],
          min: 0,
          max: 1,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["flame-cannon", "organ-gun"],
          min: 0,
          max: 1,
        },
      ],
    },
    mercenaries: {
      maxPercent: 20,
      units: [
        {
          ids: ["rangers"],
          min: 0,
          max: 1,
        },
      ],
    },
  },
  "empire-of-man": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["general-of-the-empire", "grand-master"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["lector-of-sigmar", "high-priest-of-ulric"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["veteran-state-troops"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: [
            "empire-knights-panther",
            "empire-knights-white-wolf",
            "empire-knights-blazing-sun",
            "empire-knights-morr",
            "empire-knights-fiery-heart",
            "inner-circle-knights-panther",
            "inner-circle-knights-white-wolf",
            "inner-circle-knights-blazing-sun",
            "inner-circle-knights-morr",
            "inner-circle-knights-fiery-heart",
            "demigryph-knights-panther",
            "demigryph-knights-white-wolf",
            "demigryph-knights-blazing-sun",
            "demigryph-knights-morr",
            "demigryph-knights-fiery-heart",
          ],
          min: 0,
          max: 1,
          requiredByType: "all",
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: [
            "inner-circle-knights",
            "inner-circle-knights-panther",
            "inner-circle-knights-white-wolf",
            "inner-circle-knights-blazing-sun",
            "inner-circle-knights-morr",
            "inner-circle-knights-fiery-heart",
          ],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: [
            "empire-knights-panther",
            "empire-knights-white-wolf",
            "empire-knights-blazing-sun",
            "empire-knights-morr",
            "empire-knights-fiery-heart",
            "inner-circle-knights-panther",
            "inner-circle-knights-white-wolf",
            "inner-circle-knights-blazing-sun",
            "inner-circle-knights-morr",
            "inner-circle-knights-fiery-heart",
            "demigryph-knights-panther",
            "demigryph-knights-white-wolf",
            "demigryph-knights-blazing-sun",
            "demigryph-knights-morr",
            "demigryph-knights-fiery-heart",
          ],
          min: 0,
          max: 1,
          requiredByType: "all",
        },
        {
          ids: ["great-cannon", "mortar"],
          min: 0,
          max: 3,
          points: 1000,
        },
        {
          ids: ["empire-road-wardens"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["teutogen-guard"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["priest-of-ulric", "high-priest-of-ulric"],
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["helblaster-volley-gun", "helstrom-rocket-battery"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["steam-tank"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["war-wagon"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    mercenaries: {
      maxPercent: 20,
      units: [
        {
          ids: ["doomseeker-merc"],
          min: 0,
          max: 3,
        },
        {
          ids: ["imperial-dwarf-mercenaries"],
          min: 0,
          max: 1,
        },
        {
          ids: ["imperial-ogres"],
          min: 0,
          max: 1,
        },
      ],
    },
    allies: { maxPercent: 25 },
  },
  "city-state-of-nuln": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["general-of-the-empire", "lector-of-sigmar"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["war-altar-of-sigmar"],
          min: 0,
          max: 1,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["nuln-state-troops", "nuln-veteran-state-troops"],
          min: 1,
        },
        {
          ids: ["outriders-core"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["great-cannon", "mortar"],
          min: 0,
          max: 3,
          points: 1000,
        },
        {
          ids: [
            "empire-knights-panther",
            "empire-knights-white-wolf",
            "empire-knights-blazing-sun",
            "empire-knights-morr",
            "empire-knights-fiery-heart",
          ],
          min: 0,
          max: 1,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: [
            "helblaster-volley-gun",
            "helstrom-rocket-battery",
            "steam-tank",
          ],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["steam-tank"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    mercenaries: {
      maxPercent: 25,
      units: [
        {
          ids: ["doomseeker-merc"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["imperial-dwarf-mercenaries", "imperial-ogres"],
        },
      ],
    },
  },
  "knightly-order-panther": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["grand-master"],
          min: 0,
          max: 1,
        },
        {
          ids: ["chapter-master"],
          min: 1,
        },
        {
          ids: ["lector-of-sigmar", "high-priest-of-ulric"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["inner-circle-knights-panther-core"],
          min: 0,
          max: 1,
        },
        {
          ids: ["empire-knights-panther"],
          min: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["state-troops", "state-missile-troops"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [],
    },
    mercenaries: {
      maxPercent: 25,
      units: [
        {
          ids: ["inner-circle-knights-white-wolf", "empire-knights-white-wolf"],
          min: 0,
          max: 1,
        },
      ],
    },
  },
  "knightly-order-white-wolf": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["grand-master"],
          min: 0,
          max: 1,
        },
        {
          ids: ["chapter-master"],
          min: 1,
        },
        {
          ids: ["lector-of-sigmar", "high-priest-of-ulric"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["inner-circle-knights-white-wolf-core"],
          min: 0,
          max: 1,
        },
        {
          ids: ["empire-knights-white-wolf"],
          min: 1,
          points: 1000,
        },
        {
          ids: ["free-company-militia"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["state-troops", "state-missile-troops"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [],
    },
  },
  "knightly-order-blazing-sun": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["grand-master"],
          min: 0,
          max: 1,
        },
        {
          ids: ["chapter-master"],
          min: 1,
        },
        {
          ids: ["master-mage"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["inner-circle-knights-blazing-sun-core"],
          min: 0,
          max: 1,
        },
        {
          ids: ["empire-knights-blazing-sun"],
          min: 1,
          points: 1000,
        },
        {
          ids: ["free-company-militia"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["state-troops", "state-missile-troops"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["great-cannon", "mortar"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [],
    },
  },
  "knightly-order-morr": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["grand-master"],
          min: 0,
          max: 1,
        },
        {
          ids: ["chapter-master"],
          min: 1,
        },
        {
          ids: ["lector-of-sigmar", "high-priest-of-ulric"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["inner-circle-knights-morr-core"],
          min: 0,
          max: 1,
        },
        {
          ids: ["empire-knights-morr"],
          min: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["state-troops", "state-missile-troops"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [],
    },
  },
  "knightly-order-fiery-heart": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["grand-master"],
          min: 0,
          max: 1,
        },
        {
          ids: ["chapter-master"],
          min: 1,
        },
        {
          ids: ["lector-of-sigmar", "high-priest-of-ulric"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["inner-circle-knights-fiery-heart-core"],
          min: 0,
          max: 1,
        },
        {
          ids: ["empire-knights-fiery-heart"],
          min: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["state-troops", "state-missile-troops"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [],
    },
  },
  "witchfinders-crusade-bm": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["witch-hunter"],
          min: 1,
        },
        {
          ids: ["priest-of-sigmar"],
          min: 1,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["free-company-militia"],
          min: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["flagellants"],
          min: 0,
          max: 1,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["empire-road-wardens"],
          min: 0,
          max: 1,
        },
      ],
    },
    mercenaries: {
      maxPercent: 50,
      units: [
        {
          ids: ["imperial-ogres"],
        },
      ],
    },
  },
  "wood-elf-realms": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["glade-lord", "spellweaver"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["treeman-ancient"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["gargantuan-treeman-ancient"],
          min: 0,
          max: 1,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["glade-guard"],
          min: 1,
        },
        {
          ids: ["deepwood-scouts-core"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["treekin"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["waywatchers"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["waystalker"],
          perUnit: true,
        },
        {
          ids: ["giant-eagle"],
          min: 0,
          max: 3,
          points: 1000,
        },
        {
          ids: ["gargantuan-treeman"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  "orions-wild-hunt": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["glade-lord"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["shadowdancer", "spellsinger", "waystalker"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["wild-riders-core"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 50,
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["sisters-of-the-thorn"],
          // Older lists contain the unit as a special choice
          requiredByType: "all",
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["waywatchers"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["waystalker"],
          perUnit: true,
        },
        {
          ids: ["giant-eagle"],
          min: 0,
          max: 3,
          points: 1000,
        },
      ],
    },
  },
  "host-of-talsyn": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["glade-lord", "spellweaver"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["treeman-ancient"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["warden-of-talsyn"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["shadowdancer"],
          min: 0,
          max: 1,
          requiresType: "rare",
          requires: ["wardancers"],
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["eternal-guard"],
          min: 1,
        },
        {
          ids: ["glade-guard"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["deepwood-scouts-core"],
          min: 0,
          max: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["treekin"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 33,
      units: [
        {
          ids: ["giant-eagle"],
          min: 0,
          max: 3,
          points: 1000,
        },
      ],
    },
  },
  "spirits-of-the-forest": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["treeman-ancient", "gargantuan-treeman-ancient"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["spellweaver"],
          min: 0,
          max: 1,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["dryads"],
          min: 1,
        },
        {
          ids: ["deepwood-scouts-core", "glade-guard"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["treekin-core"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["treeman-ancient", "gargantuan-treeman-ancient"],
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [],
    },
    rare: {
      maxPercent: 33,
      units: [
        {
          ids: ["gargantuan-treeman"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
  },
  "kinbands-of-fyr-darric-bm": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["shadowdancer"],
          min: 1,
        },
        {
          ids: ["spellsinger"],
          min: 0,
          max: 1,
        },
        {
          ids: ["glade-captain"],
          min: 0,
          max: 1,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["wardancers"],
          min: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["giant-eagle"],
          min: 0,
          max: 2,
        },
      ],
    },
  },
  "high-elf-realms": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["prince", "archmage"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["dragon-mage", "handmaiden-of-the-everqueen"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["storm-weaver"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["sister-of-avelorn-core"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["handmaiden-of-the-everqueen"],
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["dragon-princes"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["lion-chariot-of-chrace"],
          min: 0,
          max: 1,
          points: 1000,
          requiresMagicItem: "chracian-hunter",
        },
        {
          ids: ["lothern-skycutters"],
          min: 0,
          max: 1,
          requiresMagicItem: "sea-guard",
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["flamespyre-phoenix", "frostheart-phoenix-"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["great-eagle"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["eagle-claw-bolt-thrower"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["war-lions"],
          min: 0,
          max: 1,
          requiresType: "special",
          requires: ["white-lions"],
        },
        {
          ids: ["merwyrms"],
          min: 0,
          max: 1,
          requiresType: "core",
          requires: ["lothern-sea-guard"],
        },
      ],
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  "the-chracian-warhost": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["prince", "archmage"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["chracian-chieftain", "storm-weaver"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 33,
      units: [
        {
          ids: ["white-lions-core"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["war-lions"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["lothern-skycutters"],
          min: 0,
          max: 1,
          requiresMagicItem: "sea-guard",
        },
      ],
    },
    rare: {
      maxPercent: 33,
      units: [
        {
          ids: ["lion-guard"],
          min: 0,
          max: 1,
        },
        {
          ids: ["shadow-warriors", "sister-of-avelorn"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["great-eagle"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["eagle-claw-bolt-thrower"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
  },
  "sea-guard-garrison": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["prince", "archmage"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["dragon-mage", "noble", "mage"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 33,
      units: [
        {
          ids: ["shadow-warriors"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["great-eagle"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["eagle-claw-bolt-thrower"],
          min: 0,
          max: 3,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 33,
      units: [
        {
          ids: ["flamespyre-phoenix", "frostheart-phoenix-"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
  },
  "chaos-dwarfs": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["sorcerer-prophet", "infernal-castellan"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["bull-centaur-taur'ruk"],
          min: 0,
          max: 1,
          requiresType: "special",
          requires: ["bull-centaur-renders"],
          perUnit: true,
        },
        {
          ids: ["black-orc-bigboss", "black-orc-warboss"],
          min: 0,
          max: 1,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["infernal-guard"],
          min: 1,
        },
        {
          ids: ["black-orc-mob"],
          min: 0,
          max: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["iron-daemon"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["deathshrieker-rocket-launcher", "magma-cannon"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["hobgoblin-bolt-thrower"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["hobgoblin-wolf-raiders"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["hobgoblin-khan"],
          perUnit: true,
        },
        {
          ids: ["dreadquake-mortar", "hellcannon"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  "cd-renegade": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["sorcerer-prophet-renegade", "despot-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["black-orc-bigboss", "black-orc-warboss"],
          min: 0,
          max: 1,
        },
        {
          ids: ["bull-centaur-taur'ruk-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["black-orc-mob"],
          min: 0,
          max: 1,
        },
        {
          ids: ["hobgoblin-wolf-raiders-core-renegade"],
          min: 0,
          max: 1,
        },
        {
          ids: ["infernal-ironsworn-core-renegade"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["castellan-renegade"],
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["iron-daemon-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["deathshrieker-rocket-launcher-renegade"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["hobgoblin-bolt-thrower-renegade"],
          min: 0,
          max: 3,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [],
    },
    mercenaries: {
      maxPercent: 20,
      units: [
        {
          ids: ["bonegrinder-giant"],
          min: 0,
          max: 1,
        },
      ],
    },
    allies: { maxPercent: 25 },
  },
  "daemons-of-chaos": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: [
            "bloodthirster",
            "great-unclean-one",
            "keeper-of-secrets",
            "lord-of-change",
          ],
          min: 0,
          max: 1,
        },
        {
          ids: ["daemonic-herald-of-khorne"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "bloodletters-of-khorne",
            "flesh-hounds-of-khorne",
            "flesh-hounds-of-khorne-core",
            "bloodcrushers-of-khorne",
            "skull-cannon-of-khorne",
            "chaos-furies-of-khorne",
          ],
          perUnit: true,
        },
        {
          ids: ["daemonic-herald-of-nurgle"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "plaguebearers-of-nurgle",
            "nurglings",
            "nurglings-core",
            "beasts-of-nurgle",
            "plague-drones-of-nurgle",
            "chaos-furies-of-nurgle",
          ],
          perUnit: true,
        },
        {
          ids: ["daemonic-herald-of-slaanesh"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "daemonettes-of-slaanesh",
            "seekers-of-slaanesh",
            "seekers-of-slaanesh-core",
            "fiends-of-slaanesh",
            "hellflayer-of-slaanesh",
            "seeker-chariot-of-slaanesh",
            "chaos-furies-of-slaanesh",
          ],
          perUnit: true,
        },
        {
          ids: ["daemonic-herald-of-tzeentch"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "pink-horrors-of-tzeentch",
            "blue-horrors-of-tzeentch",
            "pink-horrors-of-tzeentch-core",
            "blue-horrors-of-tzeentch-core",
            "brimstone-horrors-of-tzeentch",
            "brimstone-horrors-of-tzeentch-core",
            "flamers-of-tzeentch",
            "screamers-of-tzeentch",
            "burning-chariot-of-tzeentch",
            "chaos-furies-of-tzeentch",
          ],
          perUnit: true,
        },
        {
          ids: ["daemon-prince"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["bloodletters-of-khorne", "flesh-hounds-of-khorne-core"],
          requiresGeneral: true,
          requires: [
            "bloodthirster",
            "daemonic-herald-of-khorne",
            "daemon-prince",
          ],
          requiresOption: {
            id: "daemon-of-khorne",
            unit: "daemon-prince",
          },
        },
        {
          ids: ["plaguebearers-of-nurgle", "nurglings-core"],
          requiresGeneral: true,
          requires: [
            "great-unclean-one",
            "daemonic-herald-of-nurgle",
            "daemon-prince",
          ],
          requiresOption: {
            id: "daemon-of-nurgle",
            unit: "daemon-prince",
          },
        },
        {
          ids: ["daemonettes-of-slaanesh", "seekers-of-slaanesh-core"],
          requiresGeneral: true,
          requires: [
            "keeper-of-secrets",
            "daemonic-herald-of-slaanesh",
            "daemon-prince",
          ],
          requiresOption: {
            id: "daemon-of-slaanesh",
            unit: "daemon-prince",
          },
        },
        {
          ids: [
            "pink-horrors-of-tzeentch-core",
            "blue-horrors-of-tzeentch-core",
            "brimstone-horrors-of-tzeentch-core",
          ],
          requiresGeneral: true,
          requires: [
            "lord-of-change",
            "daemonic-herald-of-tzeentch",
            "daemon-prince",
          ],
          requiresOption: {
            id: "daemon-of-tzeentch",
            unit: "daemon-prince",
          },
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["bloodcrushers-of-khorne"],
          requiresGeneral: true,
          requires: [
            "bloodthirster",
            "daemonic-herald-of-khorne",
            "daemon-prince",
          ],
          requiresOption: {
            id: "daemon-of-khorne",
            unit: "daemon-prince",
          },
        },
        {
          ids: ["beasts-of-nurgle", "plague-drones-of-nurgle"],
          requiresGeneral: true,
          requires: [
            "great-unclean-one",
            "daemonic-herald-of-nurgle",
            "daemon-prince",
          ],
          requiresOption: {
            id: "daemon-of-nurgle",
            unit: "daemon-prince",
          },
        },
        {
          ids: [
            "fiends-of-slaanesh",
            "hellflayer-of-slaanesh",
            "seeker-chariot-of-slaanesh",
          ],
          requiresGeneral: true,
          requires: [
            "keeper-of-secrets",
            "daemonic-herald-of-slaanesh",
            "daemon-prince",
          ],
          requiresOption: {
            id: "daemon-of-slaanesh",
            unit: "daemon-prince",
          },
        },
        {
          ids: ["flamers-of-tzeentch", "screamers-of-tzeentch"],
          requiresGeneral: true,
          requires: [
            "lord-of-change",
            "daemonic-herald-of-tzeentch",
            "daemon-prince",
          ],
          requiresOption: {
            id: "daemon-of-tzeentch",
            unit: "daemon-prince",
          },
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["skull-cannon-of-khorne"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
  },
  "doc-renegade": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: [
            "bloodthirster-renegade",
            "great-unclean-one-renegade",
            "keeper-of-secrets-renegade",
            "lord-of-change-renegade",
          ],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["bloodthirster-renegade"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "chaos-furies-of-khorne-renegade",
            "bloodletters-of-khorne-renegade",
            "flesh-hounds-of-khorne-renegade",
            "flesh-hounds-of-khorne-core-renegade",
            "bloodcrushers-of-khorne-renegade",
            "skull-cannon-of-khorne-renegade",
            "soul-grinder-khorne-renegade",
          ],
          perUnit: true,
        },
        {
          ids: ["great-unclean-one-renegade"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "chaos-furies-of-nurgle-renegade",
            "plaguebearers-of-nurgle-renegade",
            "nurglings-renegade",
            "nurglings-core-renegade",
            "beasts-of-nurgle-renegade",
            "plague-drones-of-nurgle-renegade",
          ],
          perUnit: true,
        },
        {
          ids: ["keeper-of-secrets-renegade"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "chaos-furies-of-slaanesh-renegade",
            "daemonettes-of-slaanesh-renegade",
            "seekers-of-slaanesh-renegade",
            "seekers-of-slaanesh-core-renegade",
            "fiends-of-slaanesh-renegade",
            "hellflayer-of-slaanesh-renegade",
            "seeker-chariot-of-slaanesh-renegade",
          ],
          perUnit: true,
        },
        {
          ids: ["lord-of-change-renegade"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "chaos-furies-of-tzeentch-renegade",
            "blue-horrors-of-tzeentch-renegade",
            "pink-horrors-of-tzeentch-core-renegade",
            "blue-horrors-of-tzeentch-core-renegade",
            "brimstone-horrors-of-tzeentch-renegade",
            "brimstone-horrors-of-tzeentch-core-renegade",
            "flamers-of-tzeentch-renegade",
            "screamers-of-tzeentch-renegade",
            "burning-chariot-of-tzeentch-renegade",
          ],
          perUnit: true,
        },
        {
          ids: ["daemonic-herald-of-khorne-renegade"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "chaos-furies-of-khorne-renegade",
            "bloodletters-of-khorne-renegade",
            "flesh-hounds-of-khorne-renegade",
            "flesh-hounds-of-khorne-core-renegade",
            "bloodcrushers-of-khorne-renegade",
            "skull-cannon-of-khorne-renegade",
            "soul-grinder-khorne-renegade",
          ],
          perUnit: true,
        },
        {
          ids: ["daemonic-herald-of-nurgle-renegade"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "chaos-furies-of-nurgle-renegade",
            "plaguebearers-of-nurgle-renegade",
            "nurglings-renegade",
            "nurglings-core-renegade",
            "beasts-of-nurgle-renegade",
            "plague-drones-of-nurgle-renegade",
          ],
          perUnit: true,
        },
        {
          ids: ["daemonic-herald-of-slaanesh-renegade"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "chaos-furies-of-slaanesh-renegade",
            "daemonettes-of-slaanesh-renegade",
            "seekers-of-slaanesh-renegade",
            "seekers-of-slaanesh-core-renegade",
            "fiends-of-slaanesh-renegade",
            "hellflayer-of-slaanesh-renegade",
            "seeker-chariot-of-slaanesh-renegade",
          ],
          perUnit: true,
        },
        {
          ids: ["daemonic-herald-of-tzeentch-renegade"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "chaos-furies-of-tzeentch-renegade",
            "blue-horrors-of-tzeentch-renegade",
            "pink-horrors-of-tzeentch-core-renegade",
            "blue-horrors-of-tzeentch-core-renegade",
            "brimstone-horrors-of-tzeentch-renegade",
            "brimstone-horrors-of-tzeentch-core-renegade",
            "flamers-of-tzeentch-renegade",
            "screamers-of-tzeentch-renegade",
            "burning-chariot-of-tzeentch-renegade",
          ],
          perUnit: true,
        },
        {
          ids: ["daemon-prince-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["flesh-hounds-of-khorne-core-renegade"],
          requiresGeneral: true,
          requires: [
            "bloodthirster-renegade",
            "daemonic-herald-of-khorne-renegade",
            "daemon-prince-renegade",
          ],
          requiresOption: {
            id: "daemon-of-khorne",
            unit: "daemon-prince-renegade",
          },
        },
        {
          ids: ["nurglings-core-renegade"],
          requiresGeneral: true,
          requires: [
            "great-unclean-one-renegade",
            "daemonic-herald-of-nurgle-renegade",
            "daemon-prince-renegade",
          ],
          requiresOption: {
            id: "daemon-of-nurgle",
            unit: "daemon-prince-renegade",
          },
        },
        {
          ids: ["seekers-of-slaanesh-core-renegade"],
          requiresGeneral: true,
          requires: [
            "keeper-of-secrets-renegade",
            "daemonic-herald-of-slaanesh-renegade",
            "daemon-prince-renegade",
          ],
          requiresOption: {
            id: "daemon-of-slaanesh",
            unit: "daemon-prince-renegade",
          },
        },
        {
          ids: [
            "blue-horrors-of-tzeentch-core-renegade",
            "brimstone-horrors-of-tzeentch-core-renegade",
          ],
          requiresGeneral: true,
          requires: [
            "lord-of-change-renegade",
            "daemonic-herald-of-tzeentch-renegade",
            "daemon-prince-renegade",
          ],
          requiresOption: {
            id: "daemon-of-tzeentch",
            unit: "daemon-prince-renegade",
          },
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["soul-grinder-khorne-renegade"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: [
            "bloodthirster-renegade",
            "daemonic-herald-of-khorne-renegade",
            "daemon-prince-renegade",
          ],
          requiresOption: {
            id: "daemon-of-khorne",
            unit: "daemon-prince-renegade",
          },
        },
        {
          ids: ["plague-drones-of-nurgle-renegade"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: [
            "great-unclean-one-renegade",
            "daemonic-herald-of-nurgle-renegade",
            "daemon-prince-renegade",
          ],
          requiresOption: {
            id: "daemon-of-nurgle",
            unit: "daemon-prince-renegade",
          },
        },
        {
          ids: ["hellflayer-of-slaanesh-renegade"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: [
            "keeper-of-secrets-renegade",
            "daemonic-herald-of-slaanesh-renegade",
            "daemon-prince-renegade",
          ],
          requiresOption: {
            id: "daemon-of-slaanesh",
            unit: "daemon-prince-renegade",
          },
        },
        {
          ids: ["burning-chariot-of-tzeentch-renegade"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: [
            "lord-of-change-renegade",
            "daemonic-herald-of-tzeentch-renegade",
            "daemon-prince-renegade",
          ],
          requiresOption: {
            id: "daemon-of-tzeentch",
            unit: "daemon-prince-renegade",
          },
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["skull-cannon-of-khorne-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    allies: { maxPercent: 25 },
  },
  "dark-elves": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["dark-elf-dreadlord", "supreme-sorceress"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["witch-elves-core"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["death-hag"],
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["black-guard-of-naggarond"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["dark-elf-dreadlord", "dark-elf-master"],
          perUnit: true,
        },
        {
          ids: ["cold-one-knights"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["scourgerunner-chariots", "cold-one-chariots"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["war-hydra-special", "kharibdyss-special"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["high-beastmaster"],
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["doomfire-warlocks"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["reaper-bolt-throwers"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  "de-renegade": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["dark-elf-dreadlord-renegade", "supreme-sorceress-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["witch-elves-core-renegade"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["death-hag-renegade"],
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["black-guard-of-naggarond-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["cold-one-knights-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: [
            "scourgerunner-chariots-renegade",
            "cold-one-chariots-renegade",
          ],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["war-hydra-special-renegade", "kharibdyss-special-renegade"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["high-beastmaster-renegade"],
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["doomfire-warlocks-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["reaper-bolt-throwers-renegade"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  lizardmen: {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["slann-mage-priest"],
          min: 0,
          max: 1,
        },
        {
          ids: ["slann-mage-priest", "saurus-oldblood", "skink-priest"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["saurus-warrior"],
          min: 1,
        },
        {
          ids: ["temple-guard"],
          min: 0,
          max: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["terradon-riders"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["skink-chief", "skink-priest"],
          perUnit: true,
        },
        {
          ids: ["ripperdactyl-riders"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["skink-chief", "skink-priest"],
          perUnit: true,
        },
        {
          ids: ["bastiladon"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["salamander-packs", "razordon-packs"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["ancient-stegadon", "stegadon", "troglodon"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  "lm-renegade": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["slann-mage-priest-renegade", "saurus-oldblood-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["temple-guard-renegade"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["slann-mage-priest-renegade"],
        },
      ],
    },
    special: {
      maxPercent: 50,
    },
    rare: {
      maxPercent: 25,
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  "ogre-kingdoms": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["tyrant", "slaughtermaster"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["ogre-bulls"],
          min: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["maneaters"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["mournfang-cavalry"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["ironblaster", "gnoblar-scraplauncher"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["thundertusk-riders"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["stonehorn-riders"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["gorgers"],
          min: 0,
          max: 3,
        },
      ],
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  "ok-renegade": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["tyrant-renegade", "slaughtermaster-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["maneaters-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["mournfang-cavalry-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["ironblaster-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["thundertusk-riders-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["stonehorn-riders-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  "vampire-counts": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: [
            "vampire-count",
            "vampire-thrall",
            "master-necromancer",
            "necromantic-acolyte",
            "strigoi-ghoul-king",
          ],
          min: 1,
        },
        {
          ids: ["vampire-count", "master-necromancer", "strigoi-ghoul-king"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["wight-king", "tomb-banshee"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["grave-guard-core", "black-knights-core"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["wight-king", "wight-lord"],
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["grave-guard", "black-knights"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["crypt-horrors", "fell-bats"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["corpse-cart"],
          min: 0,
          max: 3,
        },
        {
          ids: ["spirit-hosts"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["cairn-wraith", "tomb-banshee"],
          perUnit: true,
        },
        {
          ids: ["vargheists", "terrorgheist"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["strigoi-ghoul-king"],
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["vargheists"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["black-coach"],
          min: 0,
          max: 2,
        },
        {
          ids: ["terrorgheist", "varghulf"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["blood-knights"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["hexwraiths"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["cairn-wraith", "tomb-banshee"],
          perUnit: true,
        },
      ],
    },
    allies: { maxPercent: 25 },
  },
  "vc-renegade": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: [
            "vampire-lord-renegade",
            "vampire-thrall-renegade",
            "master-necromancer-renegade",
            "necromantic-acolyte-renegade",
            "strigoi-ghoul-king-renegade",
          ],
          min: 1,
        },
        {
          ids: [
            "vampire-lord-renegade",
            "master-necromancer-renegade",
            "strigoi-ghoul-king-renegade",
          ],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["wight-king-renegade", "tomb-banshee-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["grave-guard-core-renegade", "black-knights-core-renegade"],
          min: 0,
          max: 1,
        },
        {
          ids: ["corpse-cart-core-renegade"],
          min: 0,
          max: 3,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["varghulf-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["blood-knights-special-renegade"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["vampire-lord-renegade"],
        },
        {
          ids: ["vargheists-special-renegade", "terrorgheist-special-renegade"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["strigoi-ghoul-king-renegade"],
        },
        {
          ids: ["spirit-hosts-renegade"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["cairn-wraith-renegade", "tomb-banshee-renegade"],
          perUnit: true,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["black-coach-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["hexwraiths-renegade"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["cairn-wraith-renegade", "tomb-banshee-renegade"],
          perUnit: true,
        },
      ],
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  skaven: {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["skaven-warlord", "grey-seer"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["warlock-engineer", "master-assassin", "plague-priest"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["stormvermin-core"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["clanrats"],
          min: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["rat-ogres"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["plague-monks"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["plague-priest"],
          perUnit: true,
        },
        {
          ids: ["warplock-jezzails"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["warlock-engineer"],
          perUnit: true,
        },
        {
          ids: ["poisoned-wind-globadiers"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["warlock-engineer"],
          perUnit: true,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["hell-pit-abomination"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["doomwheel", "warp-lightning-cannon"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["warlock-engineer"],
          points: 1000,
        },
        {
          ids: ["plagueclaw-catapult", "plague-censer-bearers"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["plague-priest"],
          points: 1000,
        },
      ],
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  "sk-renegade": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["skaven-warlord-renegade", "master-assassin-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["grey-seer-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["stormvermin-core-renegade"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["skaven-warlord-renegade"],
        },
        {
          ids: ["plague-monks-core-renegade"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["plague-priest-renegade"],
        },
        {
          ids: ["plague-monks-core-renegade", "stormvermin-core-renegade"],
          min: 0,
          max: 1,
        },
        {
          ids: ["skaven-dregs-renegade"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: ["clanrats-renegade"],
          perUnit: true,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["warplock-jezzails-renegade"],
          requiresType: "characters",
          requires: ["warlock-engineer-renegade"],
        },
        {
          ids: ["poisoned-wind-globadiers-renegade"],
          requiresType: "characters",
          requires: ["warlock-engineer-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["hell-pit-abomination-renegade"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["doomwheel-renegade"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["warlock-engineer-renegade"],
          points: 1000,
        },
        {
          ids: ["warp-lightning-cannon-renegade"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["warlock-engineer-renegade"],
          points: 1000,
        },
        {
          ids: ["plagueclaw-catapult-renegade"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["plague-priest-renegade"],
          points: 1000,
        },
        {
          ids: ["plague-censer-bearers-renegade"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["plague-priest-renegade"],
          points: 1000,
        },
      ],
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  "grand-cathay": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["miao-ying"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: [
            "shugengan-lord",
            "gate-master",
            "lord-magistrate",
            "supreme-astromancer",
          ],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["jade-lancers-core"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requiresType: "characters",
          requires: ["gate-master", "gate-keeper"],
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["fire-rain-rocket-battery", "cathayan-grand-cannon"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["cathayan-sentinel-special"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requiresType: "characters",
          requires: ["shugengan-lord", "shugengan"],
        },
        {
          ids: ["sky-lantern-special"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requiresType: "characters",
          requires: ["lord-magistrate", "strategist"],
        },
      ],
    },
    rare: {
      maxPercent: 25,
    },
    mercenaries: {
      maxPercent: 20,
    },
    allies: { maxPercent: 25 },
  },
  "warriors-of-wind-and-field": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["gate-master", "lord-magistrate", "supreme-astromancer"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["peasant-levy"],
          min: 1,
        },
        {
          ids: ["jade-warriors"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["fire-rain-rocket-battery", "cathayan-grand-cannon"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["jade-lancers"],
          min: 0,
          max: 1,
        },
      ],
    },
    rare: {
      maxPercent: 25,
    },
    mercenaries: {
      maxPercent: 20,
    },
  },
  "jade-fleet": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["miao-ying"],
        },
        {
          ids: ["shugengan-lord", "lord-magistrate"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["jade-lancers-core"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["fire-rain-rocket-battery", "cathayan-grand-cannon"],
          min: 0,
          max: 3,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
    },
    mercenaries: {
      maxPercent: 33,
      units: [
        {
          ids: [
            "captain-of-the-empire",
            "master-mage",
            "priest-of-sigmar",
            "priest-of-ulric",
          ],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["pistoliers", "outriders"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
  },
  "renegade-crowns": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["renegade-prince"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["veteran-sellswords"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    special: {
      maxPercent: 33,
      units: [
        {
          ids: ["border-princes-mortar"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["border-princes-organ-gun", "border-princes-bombard"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["steam-tank"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["war-wagon"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    mercenaries: {
      maxPercent: 33,
      units: [],
    },
    allies: {
      maxPercent: 25,
    },
  },
};

export const rules15 = {
  "cd-renegade": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["sorcerer-prophet", "infernal-castellan"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["black-orc-bigboss", "black-orc-warboss"],
          min: 0,
          max: 1,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["black-orc-mob"],
          min: 0,
          max: 1,
        },
        {
          ids: ["infernal-ironsworn-core"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["infernal-castellan"],
          perUnit: true,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["iron-daemon"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["deathshrieker-rocket-launcher", "magma-cannon"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["hobgoblin-bolt-thrower"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["hobgoblin-wolf-raiders"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["hobgoblin-khan"],
          perUnit: true,
        },
        {
          ids: ["bull-centaur-taur'ruk"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["dreadquake-mortar", "hellcannon"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["chaos-giant"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    mercenaries: {
      maxPercent: 20,
      units: [
        {
          ids: ["bonegrinder-giant"],
          min: 0,
          max: 1,
        },
      ],
    },
    allies: { maxPercent: 25 },
  },
  "doc-renegade": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: [
            "bloodthirster",
            "great-unclean-one",
            "keeper-of-secrets",
            "lord-of-change",
          ],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["bloodthirster"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "bloodletters-of-khorne",
            "flesh-hounds-of-khorne",
            "flesh-hounds-of-khorne-core",
            "bloodcrushers-of-khorne",
            "skull-cannon-of-khorne",
          ],
          perUnit: true,
        },
        {
          ids: ["great-unclean-one"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "plaguebearers-of-nurgle",
            "nurglings",
            "nurglings-core",
            "beasts-of-nurgle",
            "plague-drones-of-nurgle",
          ],
          perUnit: true,
        },
        {
          ids: ["keeper-of-secrets"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "daemonettes-of-slaanesh",
            "seekers-of-slaanesh",
            "seekers-of-slaanesh-core",
            "fiends-of-slaanesh",
            "hellflayer-of-slaanesh",
            "seeker-chariot-of-slaanesh",
          ],
          perUnit: true,
        },
        {
          ids: ["lord-of-change"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "pink-horrors-of-tzeentch",
            "blue-horrors-of-tzeentch",
            "pink-horrors-of-tzeentch-core",
            "blue-horrors-of-tzeentch-core",
            "brimstone-horrors-of-tzeentch-core",
            "flamers-of-tzeentch",
            "screamers-of-tzeentch",
            "burning-chariot-of-tzeentch",
          ],
          perUnit: true,
        },
        {
          ids: ["daemonic-herald-of-khorne"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "bloodletters-of-khorne",
            "flesh-hounds-of-khorne",
            "flesh-hounds-of-khorne-core",
            "bloodcrushers-of-khorne",
            "skull-cannon-of-khorne",
          ],
          perUnit: true,
        },
        {
          ids: ["daemonic-herald-of-nurgle"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "plaguebearers-of-nurgle",
            "nurglings",
            "nurglings-core",
            "beasts-of-nurgle",
            "plague-drones-of-nurgle",
          ],
          perUnit: true,
        },
        {
          ids: ["daemonic-herald-of-slaanesh"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "daemonettes-of-slaanesh",
            "seekers-of-slaanesh",
            "seekers-of-slaanesh-core",
            "fiends-of-slaanesh",
            "hellflayer-of-slaanesh",
            "seeker-chariot-of-slaanesh",
          ],
          perUnit: true,
        },
        {
          ids: ["daemonic-herald-of-tzeentch"],
          min: 0,
          max: 1,
          requiresType: "all",
          requires: [
            "pink-horrors-of-tzeentch",
            "blue-horrors-of-tzeentch",
            "pink-horrors-of-tzeentch-core",
            "blue-horrors-of-tzeentch-core",
            "brimstone-horrors-of-tzeentch-core",
            "flamers-of-tzeentch",
            "screamers-of-tzeentch",
            "burning-chariot-of-tzeentch",
          ],
          perUnit: true,
        },
        {
          ids: ["daemon-prince"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["flesh-hounds-of-khorne-core"],
          requiresGeneral: true,
          requires: [
            "bloodthirster",
            "daemonic-herald-of-khorne",
            "daemon-prince",
          ],
          requiresOption: {
            id: "daemon-of-khorne",
            unit: "daemon-prince",
          },
        },
        {
          ids: ["nurglings-core"],
          requiresGeneral: true,
          requires: [
            "great-unclean-one",
            "daemonic-herald-of-nurgle",
            "daemon-prince",
          ],
          requiresOption: {
            id: "daemon-of-nurgle",
            unit: "daemon-prince",
          },
        },
        {
          ids: ["seekers-of-slaanesh-core"],
          requiresGeneral: true,
          requires: [
            "keeper-of-secrets",
            "daemonic-herald-of-slaanesh",
            "daemon-prince",
          ],
          requiresOption: {
            id: "daemon-of-slaanesh",
            unit: "daemon-prince",
          },
        },
        {
          ids: [
            "blue-horrors-of-tzeentch-core",
            "brimstone-horrors-of-tzeentch-core",
          ],
          requiresGeneral: true,
          requires: [
            "lord-of-change",
            "daemonic-herald-of-tzeentch",
            "daemon-prince",
          ],
          requiresOption: {
            id: "daemon-of-tzeentch",
            unit: "daemon-prince",
          },
        },
      ],
    },
    special: {
      maxPercent: 50,
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["skull-cannon-of-khorne"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
  },
  "de-renegade": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["dark-elf-dreadlord", "supreme-sorceress"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["witch-elves"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["death-hag"],
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["black-guard-of-naggarond"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["dark-elf-dreadlord", "dark-elf-master"],
          perUnit: true,
        },
        {
          ids: ["cold-one-knights"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["scourgerunner-chariots", "cold-one-chariots"],
          min: 0,
          max: 2,
          points: 1000,
        },
        {
          ids: ["war-hydra", "kharybdiss"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["high-beastmaster"],
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["doomfire-warlocks"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["reaper-bolt-throwers"],
          min: 0,
          max: 2,
          points: 1000,
        },
      ],
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  "lm-renegade": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["slann-mage-priest"],
          min: 0,
          max: 1,
          points: 1500,
        },
        {
          ids: ["saurus-oldblood"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["temple-guard"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["slann-mage-priest"],
        },
      ],
    },
    special: {
      maxPercent: 50,
    },
    rare: {
      maxPercent: 25,
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  "ok-renegade": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["tyrant", "slaughtermaster"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["maneaters"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["mournfang-cavalry"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["ironblaster"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["thundertusk-riders"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["stonehorn-riders"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
  "vc-renegade": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: [
            "vampire-count",
            "vampire-thrall",
            "master-necromancer",
            "necromantic-acolyte",
            "strigoi-ghoul-king",
          ],
          min: 1,
        },
        {
          ids: ["vampire-count", "master-necromancer", "strigoi-ghoul-king"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["wight-king", "tomb-banshee"],
          min: 0,
          max: 1,
          points: 1000,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["grave-guard", "black-knights"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["wight-king", "wight-lord"],
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["grave-guard", "black-knights"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["crypt-horrors", "fell-bats"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["corpse-cart"],
          min: 0,
          max: 3,
        },
        {
          ids: ["spirit-hosts"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["cairn-wraith", "tomb-banshee"],
          perUnit: true,
        },
        {
          ids: ["vargheists", "terrorgheist"],
          min: 0,
          max: 1,
          requiresGeneral: true,
          requires: ["strigoi-ghoul-king"],
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["vargheists"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["black-coach"],
          min: 0,
          max: 2,
        },
        {
          ids: ["terrorgheist", "varghulf"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["blood-knights"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["hexwraiths"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["cairn-wraith", "tomb-banshee"],
          perUnit: true,
        },
      ],
    },
    allies: { maxPercent: 25 },
  },
  "sk-renegade": {
    characters: {
      maxPercent: 50,
      units: [
        {
          ids: ["skaven-warlord"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["grey-seer"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["plague-priest"],
          requiresType: "all",
          requires: ["plague-monks", "plague-monks-core"],
          perUnit: true,
        },
      ],
    },
    core: {
      minPercent: 25,
      units: [
        {
          ids: ["stormvermin"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["skaven-warlord"],
        },
        {
          ids: ["plague-monks-core"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["plague-priest"],
        },
        {
          ids: ["plague-monks-core", "stormvermin"],
          min: 0,
          max: 1,
        },
      ],
    },
    special: {
      maxPercent: 50,
      units: [
        {
          ids: ["warplock-jezzails"],
          requiresType: "characters",
          requires: ["warlock-engineer"],
        },
        {
          ids: ["poisoned-wind-globadiers"],
          requiresType: "characters",
          requires: ["warlock-engineer"],
        },
      ],
    },
    rare: {
      maxPercent: 25,
      units: [
        {
          ids: ["hell-pit-abomination"],
          min: 0,
          max: 1,
          points: 1000,
        },
        {
          ids: ["doomwheel"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["warlock-engineer"],
          points: 1000,
        },
        {
          ids: ["warp-lightning-cannon"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["warlock-engineer"],
          points: 1000,
        },
        {
          ids: ["plagueclaw-catapult"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["plague-priest"],
          points: 1000,
        },
        {
          ids: ["plague-censer-bearers"],
          min: 0,
          max: 1,
          requiresType: "characters",
          requires: ["plague-priest"],
          points: 1000,
        },
      ],
    },
    mercenaries: { maxPercent: 20 },
    allies: { maxPercent: 25 },
  },
};

export const getMaxPercentData = ({
  type,
  armyPoints,
  points,
  armyComposition,
}) => {
  const categoryData = rules[armyComposition]
    ? rules[armyComposition][type]
    : rules["grand-army"][type];

  if (!categoryData) {
    return null;
  }

  const maxPercent = categoryData.maxPercent;
  const maxPoints = Math.floor((armyPoints / 100) * maxPercent);

  return {
    points: maxPoints,
    overLimit: points > maxPoints,
    diff: points > maxPoints ? Math.ceil(points - maxPoints) : 0,
  };
};

export const getMinPercentData = ({
  type,
  armyPoints,
  points,
  armyComposition,
}) => {
  const minPercent = rules[armyComposition]
    ? rules[armyComposition][type].minPercent
    : rules["grand-army"][type].minPercent;
  const minPoints = Math.floor((armyPoints / 100) * minPercent);

  return {
    points: minPoints,
    overLimit: points <= minPoints,
    diff: points <= minPoints ? Math.ceil(minPoints - points) : 0,
  };
};

/**
 * Gets the limitations and requirements for units in a specified army composition and category,
 * including those of the dynasty
 */
export const getUnitRulesByCategory = (
  armyComp,
  category,
  version,
  dynasty,
) => {
  const rulesToUse = version === "1.5" ? rules15 : rules;
  const unitRules = rulesToUse[armyComp]
    ? rulesToUse[armyComp][category]?.units || []
    : rulesToUse["grand-army"][category]?.units || [];

  return [...unitRules, ...getDynastyUnitRules(dynasty, armyComp, category)];
};
