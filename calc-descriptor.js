'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "nl-huurprijs",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "NL",
    "jurisdiction": "NL-National",
    "taxYear": "2025 / 2026",
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Huurcommissie",
    "officialUrl": "https://www.huurcommissie.nl/onderwerpen/huurprijs-en-punten/huurprijscheck-en-puntentelling",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Amsterdam",
    "sources": [
      "Rijksoverheid — Huurprijsgrenzen 2026 (Sociale huur <= 143 ptn €932,93; Middenhuur 144–186 ptn €1.228,07; Vrije sector >= 187 ptn)",
      "Huurcommissie — Woningwaarderingsstelsel (WWS) puntentelling & maximale huurprijzen 2025/2026"
    ],
    "exclusions": [
      "Local indicative estimate only; does not model all 50+ granular Huurcommissie items (e.g., exact counter lengths, monuments, service costs)."
    ],
    "assumptions": [
      "Independent dwelling (zelfstandige woonruimte) in the Netherlands under Wet betaalbare huur.",
      "Preserves existing 2025/2026 model anchors for same-year migration parity; intermediate anchor table pending separate statutory verification."
    ]
  },
  "ruleSets": [
    {
      "id": "nl-wws-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "nl2025"
    },
    {
      "id": "nl-wws-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "nl2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "dwellingType",
      "type": "enum",
      "options": [
        "apartment",
        "house"
      ],
      "default": "apartment",
      "privacy": "private",
      "required": true
    },
    {
      "id": "areaM2",
      "type": "integer",
      "min": "12",
      "max": "300",
      "default": "58",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "wozValue",
      "type": "integer",
      "min": "50000",
      "max": "2500000",
      "default": "340000",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "energyLabel",
      "type": "enum",
      "options": [
        "A++++",
        "A+++",
        "A++",
        "A+",
        "A",
        "B",
        "C",
        "D",
        "E",
        "F",
        "G"
      ],
      "default": "B",
      "privacy": "private",
      "required": true
    },
    {
      "id": "kitchenTier",
      "type": "enum",
      "options": [
        "basic",
        "standard",
        "modern",
        "luxury"
      ],
      "default": "standard",
      "privacy": "private",
      "required": true
    },
    {
      "id": "bathTier",
      "type": "enum",
      "options": [
        "basic",
        "standard",
        "luxury"
      ],
      "default": "standard",
      "privacy": "private",
      "required": true
    },
    {
      "id": "outdoorTier",
      "type": "enum",
      "options": [
        "none",
        "balcony",
        "terrace",
        "garden"
      ],
      "default": "balcony",
      "privacy": "private",
      "required": true
    },
    {
      "id": "askedRent",
      "type": "integer",
      "min": "0",
      "max": "10000",
      "default": "1450",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "default-mid-rent-58m2",
      "kind": "synthetic",
      "values": {
        "dwellingType": "apartment",
        "areaM2": "58",
        "wozValue": "340000",
        "energyLabel": "B",
        "kitchenTier": "standard",
        "bathTier": "standard",
        "outdoorTier": "balcony",
        "askedRent": "1450"
      }
    },
    {
      "id": "social-45m2-label-c",
      "kind": "synthetic",
      "values": {
        "dwellingType": "apartment",
        "areaM2": "45",
        "wozValue": "210000",
        "energyLabel": "C",
        "kitchenTier": "basic",
        "bathTier": "basic",
        "outdoorTier": "none",
        "askedRent": "1100"
      }
    },
    {
      "id": "woz-cap-70m2-850k",
      "kind": "synthetic",
      "values": {
        "dwellingType": "apartment",
        "areaM2": "70",
        "wozValue": "850000",
        "energyLabel": "B",
        "kitchenTier": "standard",
        "bathTier": "standard",
        "outdoorTier": "balcony",
        "askedRent": "1600"
      }
    }
  ],
  "params": {
    "nl2025": {
      "year": "2025",
      "socialMaxPts": "143",
      "midMaxPts": "186",
      "uncappedCapThreshold2x": "373",
      "socialMaxRentCents": "90007",
      "midMaxRentCents": "118482",
      "wozDivisor": "15329",
      "wozPerM2Divisor": "242",
      "minWoz": "77584",
      "toleranceCents": "50",
      "energyPointsApartment": {
        "A++++": {
          "pts": "58"
        },
        "A+++": {
          "pts": "53"
        },
        "A++": {
          "pts": "48"
        },
        "A+": {
          "pts": "43"
        },
        "A": {
          "pts": "37"
        },
        "B": {
          "pts": "30"
        },
        "C": {
          "pts": "15"
        },
        "D": {
          "pts": "11"
        },
        "E": {
          "pts": "-4"
        },
        "F": {
          "pts": "-9"
        },
        "G": {
          "pts": "-15"
        }
      },
      "energyPointsHouse": {
        "A++++": {
          "pts": "62"
        },
        "A+++": {
          "pts": "57"
        },
        "A++": {
          "pts": "52"
        },
        "A+": {
          "pts": "47"
        },
        "A": {
          "pts": "41"
        },
        "B": {
          "pts": "34"
        },
        "C": {
          "pts": "22"
        },
        "D": {
          "pts": "14"
        },
        "E": {
          "pts": "-4"
        },
        "F": {
          "pts": "-9"
        },
        "G": {
          "pts": "-15"
        }
      },
      "kitchenTiers": {
        "basic": {
          "pts": "4"
        },
        "standard": {
          "pts": "7"
        },
        "modern": {
          "pts": "11"
        },
        "luxury": {
          "pts": "14"
        }
      },
      "bathTiers": {
        "basic": {
          "pts": "7"
        },
        "standard": {
          "pts": "11"
        },
        "luxury": {
          "pts": "15"
        }
      },
      "outdoorTiers": {
        "none": {
          "pts": "0"
        },
        "balcony": {
          "pts": "2"
        },
        "terrace": {
          "pts": "4"
        },
        "garden": {
          "pts": "7"
        }
      },
      "rentSegments": [
        {
          "min": "0",
          "max": "40",
          "p0": "0",
          "r0": "0",
          "dp": "40",
          "dr": "22016"
        },
        {
          "min": "41",
          "max": "80",
          "p0": "40",
          "r0": "22016",
          "dp": "40",
          "dr": "25886"
        },
        {
          "min": "81",
          "max": "110",
          "p0": "80",
          "r0": "47902",
          "dp": "30",
          "dr": "20260"
        },
        {
          "min": "111",
          "max": "143",
          "p0": "110",
          "r0": "68162",
          "dp": "33",
          "dr": "21845"
        },
        {
          "min": "144",
          "max": "186",
          "p0": "143",
          "r0": "90007",
          "dp": "43",
          "dr": "28475"
        }
      ]
    },
    "nl2026": {
      "year": "2026",
      "socialMaxPts": "143",
      "midMaxPts": "186",
      "uncappedCapThreshold2x": "373",
      "socialMaxRentCents": "93293",
      "midMaxRentCents": "122807",
      "wozDivisor": "16954",
      "wozPerM2Divisor": "268",
      "minWoz": "85806",
      "toleranceCents": "50",
      "energyPointsApartment": {
        "A++++": {
          "pts": "58"
        },
        "A+++": {
          "pts": "53"
        },
        "A++": {
          "pts": "48"
        },
        "A+": {
          "pts": "43"
        },
        "A": {
          "pts": "37"
        },
        "B": {
          "pts": "30"
        },
        "C": {
          "pts": "15"
        },
        "D": {
          "pts": "11"
        },
        "E": {
          "pts": "-4"
        },
        "F": {
          "pts": "-9"
        },
        "G": {
          "pts": "-15"
        }
      },
      "energyPointsHouse": {
        "A++++": {
          "pts": "62"
        },
        "A+++": {
          "pts": "57"
        },
        "A++": {
          "pts": "52"
        },
        "A+": {
          "pts": "47"
        },
        "A": {
          "pts": "41"
        },
        "B": {
          "pts": "34"
        },
        "C": {
          "pts": "22"
        },
        "D": {
          "pts": "14"
        },
        "E": {
          "pts": "-4"
        },
        "F": {
          "pts": "-9"
        },
        "G": {
          "pts": "-15"
        }
      },
      "kitchenTiers": {
        "basic": {
          "pts": "4"
        },
        "standard": {
          "pts": "7"
        },
        "modern": {
          "pts": "11"
        },
        "luxury": {
          "pts": "14"
        }
      },
      "bathTiers": {
        "basic": {
          "pts": "7"
        },
        "standard": {
          "pts": "11"
        },
        "luxury": {
          "pts": "15"
        }
      },
      "outdoorTiers": {
        "none": {
          "pts": "0"
        },
        "balcony": {
          "pts": "2"
        },
        "terrace": {
          "pts": "4"
        },
        "garden": {
          "pts": "7"
        }
      },
      "rentSegments": [
        {
          "min": "0",
          "max": "40",
          "p0": "0",
          "r0": "0",
          "dp": "40",
          "dr": "22820"
        },
        {
          "min": "41",
          "max": "80",
          "p0": "40",
          "r0": "22820",
          "dp": "40",
          "dr": "26830"
        },
        {
          "min": "81",
          "max": "110",
          "p0": "80",
          "r0": "49650",
          "dp": "30",
          "dr": "21000"
        },
        {
          "min": "111",
          "max": "143",
          "p0": "110",
          "r0": "70650",
          "dp": "33",
          "dr": "22643"
        },
        {
          "min": "144",
          "max": "186",
          "p0": "143",
          "r0": "93293",
          "dp": "43",
          "dr": "29514"
        }
      ]
    }
  },
  "nodes": [
    {
      "id": "areaPts",
      "op": "round.clamp",
      "args": [
        "$in.areaM2"
      ],
      "hardMin": {
        "int": "12"
      },
      "hardMax": {
        "int": "300"
      }
    },
    {
      "id": "checkedWoz",
      "op": "round.clamp",
      "args": [
        "$in.wozValue"
      ],
      "hardMin": {
        "int": "50000"
      },
      "hardMax": {
        "int": "2500000"
      }
    },
    {
      "id": "checkedAskedRent",
      "op": "round.clamp",
      "args": [
        "$in.askedRent"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "10000"
      }
    },
    {
      "id": "isHouse",
      "op": "logic.eq",
      "args": [
        "$in.dwellingType",
        {
          "literal": "house"
        }
      ]
    },
    {
      "id": "energyAptRaw",
      "op": "lookup.exact",
      "args": [
        "$p.energyPointsApartment",
        "$in.energyLabel"
      ],
      "field": "pts"
    },
    {
      "id": "energyHouseRaw",
      "op": "lookup.exact",
      "args": [
        "$p.energyPointsHouse",
        "$in.energyLabel"
      ],
      "field": "pts"
    },
    {
      "id": "energyPtsStr",
      "op": "logic.if",
      "args": [
        "$n.isHouse",
        "$n.energyHouseRaw",
        "$n.energyAptRaw"
      ]
    },
    {
      "id": "energyPts",
      "op": "math.add",
      "args": [
        "$n.energyPtsStr",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "kitchenPtsStr",
      "op": "lookup.exact",
      "args": [
        "$p.kitchenTiers",
        "$in.kitchenTier"
      ],
      "field": "pts"
    },
    {
      "id": "kitchenPts",
      "op": "math.add",
      "args": [
        "$n.kitchenPtsStr",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bathPtsStr",
      "op": "lookup.exact",
      "args": [
        "$p.bathTiers",
        "$in.bathTier"
      ],
      "field": "pts"
    },
    {
      "id": "bathPts",
      "op": "math.add",
      "args": [
        "$n.bathPtsStr",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "outdoorPtsStr",
      "op": "lookup.exact",
      "args": [
        "$p.outdoorTiers",
        "$in.outdoorTier"
      ],
      "field": "pts"
    },
    {
      "id": "outdoorPts",
      "op": "math.add",
      "args": [
        "$n.outdoorPtsStr",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "kitBathPts",
      "op": "math.add",
      "args": [
        "$n.kitchenPts",
        "$n.bathPts"
      ]
    },
    {
      "id": "amenitiesPts",
      "op": "math.add",
      "args": [
        "$n.kitBathPts",
        "$n.outdoorPts"
      ]
    },
    {
      "id": "areaPlusEnergy",
      "op": "math.add",
      "args": [
        "$n.areaPts",
        "$n.energyPts"
      ]
    },
    {
      "id": "nonWozRaw",
      "op": "math.add",
      "args": [
        "$n.areaPlusEnergy",
        "$n.amenitiesPts"
      ]
    },
    {
      "id": "nonWozPts",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.nonWozRaw"
      ]
    },
    {
      "id": "effectiveWoz",
      "op": "math.max",
      "args": [
        "$n.checkedWoz",
        "$p.minWoz"
      ]
    },
    {
      "id": "areaTimesPerM2Div",
      "op": "math.mul",
      "args": [
        "$n.areaPts",
        "$p.wozPerM2Divisor"
      ]
    },
    {
      "id": "wozNumFactor",
      "op": "math.add",
      "args": [
        "$n.areaTimesPerM2Div",
        "$p.wozDivisor"
      ]
    },
    {
      "id": "wozNum",
      "op": "math.mul",
      "args": [
        "$n.effectiveWoz",
        "$n.wozNumFactor"
      ]
    },
    {
      "id": "wozDen",
      "op": "math.mul",
      "args": [
        "$p.wozDivisor",
        "$n.areaTimesPerM2Div"
      ]
    },
    {
      "id": "nonWozTimesDen",
      "op": "math.mul",
      "args": [
        "$n.nonWozPts",
        "$n.wozDen"
      ]
    },
    {
      "id": "uncappedNum",
      "op": "math.add",
      "args": [
        "$n.nonWozTimesDen",
        "$n.wozNum"
      ]
    },
    {
      "id": "twoUncappedNum",
      "op": "math.mul",
      "args": [
        "$n.uncappedNum",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "capThresholdNum",
      "op": "math.mul",
      "args": [
        "$p.uncappedCapThreshold2x",
        "$n.wozDen"
      ]
    },
    {
      "id": "uncappedReachesFree",
      "op": "logic.gte",
      "args": [
        "$n.twoUncappedNum",
        "$n.capThresholdNum"
      ]
    },
    {
      "id": "threeWozNum",
      "op": "math.mul",
      "args": [
        "$n.wozNum",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "wozExceedsOneThird",
      "op": "logic.gt",
      "args": [
        "$n.threeWozNum",
        "$n.uncappedNum"
      ]
    },
    {
      "id": "wozCapApplied",
      "op": "logic.and",
      "args": [
        "$n.uncappedReachesFree",
        "$n.wozExceedsOneThird"
      ]
    },
    {
      "id": "wozRawPtsTenths",
      "op": "math.mulDivRound",
      "args": [
        "$n.wozNum",
        {
          "int": "10"
        },
        "$n.wozDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "wozCappedPtsTenths",
      "op": "math.mul",
      "args": [
        "$n.nonWozPts",
        {
          "int": "5"
        }
      ]
    },
    {
      "id": "wozPtsTenths",
      "op": "logic.if",
      "args": [
        "$n.wozCapApplied",
        "$n.wozCappedPtsTenths",
        "$n.wozRawPtsTenths"
      ]
    },
    {
      "id": "nonWozTenths",
      "op": "math.mul",
      "args": [
        "$n.nonWozPts",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "totalRawTenths",
      "op": "math.add",
      "args": [
        "$n.nonWozTenths",
        "$n.wozPtsTenths"
      ]
    },
    {
      "id": "wozUncappedRounded",
      "op": "math.divRound",
      "args": [
        "$n.wozNum",
        "$n.wozDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalPtsUncapped",
      "op": "math.add",
      "args": [
        "$n.nonWozPts",
        "$n.wozUncappedRounded"
      ]
    },
    {
      "id": "totalPtsCapped",
      "op": "math.mulDivRound",
      "args": [
        "$n.nonWozPts",
        {
          "int": "3"
        },
        {
          "int": "2"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalPtsRaw",
      "op": "logic.if",
      "args": [
        "$n.wozCapApplied",
        "$n.totalPtsCapped",
        "$n.totalPtsUncapped"
      ]
    },
    {
      "id": "totalPoints",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.totalPtsRaw"
      ]
    },
    {
      "id": "isSocial",
      "op": "logic.lte",
      "args": [
        "$n.totalPoints",
        "$p.socialMaxPts"
      ]
    },
    {
      "id": "isRegulated",
      "op": "logic.lte",
      "args": [
        "$n.totalPoints",
        "$p.midMaxPts"
      ]
    },
    {
      "id": "sectorMidOrFree",
      "op": "logic.if",
      "args": [
        "$n.isRegulated",
        {
          "literal": "mid"
        },
        {
          "literal": "free"
        }
      ]
    },
    {
      "id": "sector",
      "op": "logic.if",
      "args": [
        "$n.isSocial",
        {
          "literal": "social"
        },
        "$n.sectorMidOrFree"
      ]
    },
    {
      "id": "clampedPts",
      "op": "math.min",
      "args": [
        "$n.totalPoints",
        "$p.midMaxPts"
      ]
    },
    {
      "id": "segP0Raw",
      "op": "lookup.range",
      "args": [
        "$p.rentSegments",
        "$n.clampedPts"
      ],
      "field": "p0"
    },
    {
      "id": "segR0Raw",
      "op": "lookup.range",
      "args": [
        "$p.rentSegments",
        "$n.clampedPts"
      ],
      "field": "r0"
    },
    {
      "id": "segDpRaw",
      "op": "lookup.range",
      "args": [
        "$p.rentSegments",
        "$n.clampedPts"
      ],
      "field": "dp"
    },
    {
      "id": "segDrRaw",
      "op": "lookup.range",
      "args": [
        "$p.rentSegments",
        "$n.clampedPts"
      ],
      "field": "dr"
    },
    {
      "id": "segDeltaPts",
      "op": "math.sub",
      "args": [
        "$n.clampedPts",
        "$n.segP0Raw"
      ]
    },
    {
      "id": "segRentAddCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.segDeltaPts",
        "$n.segDrRaw",
        "$n.segDpRaw"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "interpMaxRentCents",
      "op": "math.add",
      "args": [
        "$n.segR0Raw",
        "$n.segRentAddCents"
      ]
    },
    {
      "id": "maxRentCents",
      "op": "logic.if",
      "args": [
        "$n.isRegulated",
        "$n.interpMaxRentCents",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "askedRentCents",
      "op": "math.mul",
      "args": [
        "$n.checkedAskedRent",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "rawRentDiffCents",
      "op": "math.sub",
      "args": [
        "$n.askedRentCents",
        "$n.interpMaxRentCents"
      ]
    },
    {
      "id": "rentDiffCents",
      "op": "logic.if",
      "args": [
        "$n.isRegulated",
        "$n.rawRentDiffCents",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "diffOverTol",
      "op": "logic.gt",
      "args": [
        "$n.rentDiffCents",
        "$p.toleranceCents"
      ]
    },
    {
      "id": "diffAboveZero",
      "op": "logic.gt",
      "args": [
        "$n.rentDiffCents",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "diffWithinTol",
      "op": "logic.lte",
      "args": [
        "$n.rentDiffCents",
        "$p.toleranceCents"
      ]
    },
    {
      "id": "isOver",
      "op": "logic.and",
      "args": [
        "$n.isRegulated",
        "$n.diffOverTol"
      ]
    },
    {
      "id": "isToleranceBand",
      "op": "logic.and",
      "args": [
        "$n.isRegulated",
        "$n.diffAboveZero",
        "$n.diffWithinTol"
      ]
    },
    {
      "id": "regulatedStatus",
      "op": "logic.if",
      "args": [
        "$n.isOver",
        {
          "literal": "over"
        },
        {
          "literal": "within"
        }
      ]
    },
    {
      "id": "rentStatus",
      "op": "logic.if",
      "args": [
        "$n.isRegulated",
        "$n.regulatedStatus",
        {
          "literal": "free"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "areaPts",
      "ref": "$n.areaPts",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "energyPts",
      "ref": "$n.energyPts",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "kitchenPts",
      "ref": "$n.kitchenPts",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "bathPts",
      "ref": "$n.bathPts",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "outdoorPts",
      "ref": "$n.outdoorPts",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "amenitiesPts",
      "ref": "$n.amenitiesPts",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "nonWozPts",
      "ref": "$n.nonWozPts",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "wozRawPtsTenths",
      "ref": "$n.wozRawPtsTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "pts"
    },
    {
      "id": "wozPtsTenths",
      "ref": "$n.wozPtsTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "pts"
    },
    {
      "id": "wozCapApplied",
      "ref": "$n.wozCapApplied",
      "type": "boolean"
    },
    {
      "id": "totalRawTenths",
      "ref": "$n.totalRawTenths",
      "type": "decimal",
      "scale": 1,
      "unit": "pts"
    },
    {
      "id": "totalPoints",
      "ref": "$n.totalPoints",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "sector",
      "ref": "$n.sector",
      "type": "text"
    },
    {
      "id": "isRegulated",
      "ref": "$n.isRegulated",
      "type": "boolean"
    },
    {
      "id": "maxRentCents",
      "ref": "$n.maxRentCents",
      "type": "money"
    },
    {
      "id": "rentDiffCents",
      "ref": "$n.rentDiffCents",
      "type": "money"
    },
    {
      "id": "isToleranceBand",
      "ref": "$n.isToleranceBand",
      "type": "boolean"
    },
    {
      "id": "rentStatus",
      "ref": "$n.rentStatus",
      "type": "text"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "totalPoints",
          "maxRentCents",
          "rentDiffCents"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "NL-WWS-2026-DEFAULT-MID-150",
      "NL-WWS-2026-BOUNDARY-143-SOCIAL",
      "NL-WWS-2026-BOUNDARY-144-MID",
      "NL-WWS-2026-BOUNDARY-186-EXCESS-1500",
      "NL-WWS-2026-BOUNDARY-187-FREE",
      "NL-WWS-2026-WOZ-CAP-APPLIED",
      "NL-WWS-2026-TOLERANCE-BAND",
      "NL-WWS-2026-OVER-TOLERANCE",
      "NL-WWS-2026-MIN-WOZ-FLOOR",
      "NL-WWS-2026-HOUSE-FREE",
      "NL-WWS-2025-BOUNDARY-143-SOCIAL",
      "NL-WWS-2025-BOUNDARY-186-MID",
      "NL-WWS-2026-HALF-CENT-42PTS",
      "NL-WWS-2026-HALF-CENT-50PTS"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
