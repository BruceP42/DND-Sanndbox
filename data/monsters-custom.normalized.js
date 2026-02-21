// Auto-generated normalized dataset
export default [
  {
    "id": "mo-pabtso-1697",
    "name": "Goblin Psi Brawler",
    "sources": [
      {
        "source": "pabtso",
        "page": "215"
      }
    ],
    "creature_type": "aberration",
    "size": "Small",
    "alignment": "any",
    "ac": 15,
    "hp": 31,
    "hit_dice": "7d6+7",
    "speed": {
      "walk": "30 ft."
    },
    "stats": {},
    "cr": 2,
    "saving_throws": {
      "Int": "+5",
      "Wis": "+4"
    },
    "skills": {
      "Perception": "+2",
      "Stealth": "+4"
    },
    "damage_resistances": [
      "psychic"
    ],
    "senses": {
      "darkvision": "120 ft.",
      "passive_perception": 12
    },
    "languages": [
      "Common",
      "Goblin",
      "telepathy 30 ft."
    ],
    "traits": [
      {
        "name": "Mental Burst",
        "desc": "When the goblin dies, its pent-up mental energy explodes in a psychic blast. Each creature within 5 feet of it must succeed on a DC 13 Intelligence saving throw or take 5 (2d4) psychic damage."
      },
      {
        "name": "Mental Fortitude",
        "desc": "The goblin has advantage on saving throws against effects that would make it have the charmed or frightened condition."
      }
    ],
    "actions": [
      {
        "name": "Multiattack",
        "desc": "The goblin makes two Unarmed Strike attacks",
        "attack_bonus": ""
      },
      {
        "name": "Unarmed Strike",
        "desc": "Melee Weapon Attack: +5 to hit, reach 5 ft., one target. Hit: 5 (1d4 + 3) psychic damage.",
        "attack_bonus": 4,
        "damage": [
          {
            "damage_type": {
              "index": "psychic",
              "name": "Psychic",
              "url": "/api/2014/damage-types/psychic"
            },
            "damage_dice": "1d4+3"
          }
        ]
      }
    ]
  },
  {
    "id": "mo-TMoKH-2022",
    "name": "Fungal Zombie",
    "sources": [
      {
        "source": "tmokh",
        "page": "43"
      }
    ],
    "creature_type": "undead",
    "size": "Medium",
    "alignment": "neutral evil",
    "ac": 8,
    "hp": 22,
    "hit_dice": "3d8+9",
    "speed": {
      "walk": "25 ft."
    },
    "stats": {},
    "cr": 0.25,
    "languages": [
      "understands Common but can’t speak"
    ],
    "xp": 50,
    "actions": [
      {
        "name": "Slam",
        "desc": "Melee Weapon Attack: +3 to hit, reach 5 ft., one target. Hit: 4 (1d6 +1 ) bludgeoning damage."
      }
    ]
  },
  {
    "id": "mo-TMoKH-2023",
    "name": "Fungal Zombie, Greater",
    "sources": [
      {
        "source": "tmokh",
        "page": "43"
      }
    ],
    "creature_type": "Undead",
    "size": "Medium",
    "alignment": "Neutral Evil",
    "ac": 15,
    "hp": 97,
    "hit_dice": "13d8+39",
    "speed": {
      "walk": "20 ft."
    },
    "stats": {},
    "cr": 5,
    "languages": [
      "understands the languages it knew in life but can’t speak"
    ],
    "xp": 1800,
    "actions": [
      {
        "name": "Slam",
        "desc": "Melee Weapon Attack: +3 to hit, reach 5 ft., one target. Hit: 4 (1d6 +1 ) bludgeoning damage."
      }
    ]
  },
  {
    "id": "mo-TMO-2024",
    "name": "Fungal Zombie, Ogre",
    "sources": [
      {
        "source": "tmokh",
        "page": "44"
      }
    ],
    "creature_type": "Undead",
    "size": "Large",
    "alignment": "Neutral Evil",
    "ac": 8,
    "hp": 85,
    "hit_dice": "9d10+35",
    "speed": {
      "walk": "20 ft."
    },
    "stats": {},
    "cr": 2,
    "damage_immunities": [
      "Poison"
    ],
    "condition_immunities": [
      "Poisoned",
      "Blinded",
      "Charmed",
      "frightened",
      "Paralyzed"
    ],
    "senses": {
      "blindsight": "30 ft.",
      "passive Perception": 8
    },
    "languages": [
      "understands Common but can’t speak"
    ],
    "xp": 450,
    "actions": [
      {
        "name": "Slam",
        "desc": "Melee Weapon Attack: +3 to hit, reach 5 ft., one target. Hit: 4 (1d6 +1 ) bludgeoning damage."
      }
    ]
  }
];
