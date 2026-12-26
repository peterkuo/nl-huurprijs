'use strict';

// Dutch Wet betaalbare huur / WWS (Woningwaarderingsstelsel) constants for independent dwellings.
const ENERGY_LABELS = Object.freeze([
  'A++++', 'A+++', 'A++', 'A+', 'A', 'B', 'C', 'D', 'E', 'F', 'G'
]);

const ENERGY_POINTS = Object.freeze({
  apartment: Object.freeze({
    'A++++': 58, 'A+++': 53, 'A++': 48, 'A+': 43, 'A': 37,
    'B': 30, 'C': 15, 'D': 11, 'E': -4, 'F': -9, 'G': -15
  }),
  house: Object.freeze({
    'A++++': 62, 'A+++': 57, 'A++': 52, 'A+': 47, 'A': 41,
    'B': 34, 'C': 22, 'D': 14, 'E': -4, 'F': -9, 'G': -15
  })
});

const KITCHEN_TIERS = Object.freeze({
  basic: 4,
  standard: 7,
  modern: 11,
  luxury: 14
});

const BATH_TIERS = Object.freeze({
  basic: 7,
  standard: 11,
  luxury: 15
});

const OUTDOOR_TIERS = Object.freeze({
  none: 0,
  balcony: 2,
  terrace: 4,
  garden: 7
});

const YEAR_RULES = Object.freeze({
  '2026': Object.freeze({
    label: '2026',
    socialMaxPts: 143,
    socialMaxRent: 932.93,
    midMaxPts: 186,
    midMaxRent: 1228.07,
    wozDivisor: 16954,
    wozPerM2Divisor: 268,
    minWoz: 85806,
    anchors: Object.freeze([
      [0, 0],
      [40, 228.20],
      [80, 496.50],
      [110, 706.50],
      [143, 932.93],
      [186, 1228.07]
    ])
  }),
  '2025': Object.freeze({
    label: '2025',
    socialMaxPts: 143,
    socialMaxRent: 900.07,
    midMaxPts: 186,
    midMaxRent: 1184.82,
    wozDivisor: 15329,
    wozPerM2Divisor: 242,
    minWoz: 77584,
    anchors: Object.freeze([
      [0, 0],
      [40, 220.16],
      [80, 479.02],
      [110, 681.62],
      [143, 900.07],
      [186, 1184.82]
    ])
  })
});

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function normalizeInput(raw = {}) {
  const year = Object.hasOwn(YEAR_RULES, raw.year) ? raw.year : '2026';
  const dwellingType = raw.dwellingType === 'house' ? 'house' : 'apartment';
  const areaM2 = Number.isFinite(Number(raw.areaM2)) ? clamp(Math.round(Number(raw.areaM2)), 12, 300) : 58;
  const wozValue = Number.isFinite(Number(raw.wozValue)) ? clamp(Math.round(Number(raw.wozValue)), 50000, 2500000) : 340000;
  const energyLabel = ENERGY_LABELS.includes(raw.energyLabel) ? raw.energyLabel : 'B';
  const kitchenTier = Object.hasOwn(KITCHEN_TIERS, raw.kitchenTier) ? raw.kitchenTier : 'standard';
  const bathTier = Object.hasOwn(BATH_TIERS, raw.bathTier) ? raw.bathTier : 'standard';
  const outdoorTier = Object.hasOwn(OUTDOOR_TIERS, raw.outdoorTier) ? raw.outdoorTier : 'balcony';
  const askedRent = Number.isFinite(Number(raw.askedRent)) ? clamp(Math.round(Number(raw.askedRent)), 0, 10000) : 1450;
  return {
    schemaVersion: 1,
    year,
    dwellingType,
    areaM2,
    wozValue,
    energyLabel,
    kitchenTier,
    bathTier,
    outdoorTier,
    askedRent
  };
}

function interpolateMaxRent(points, rule) {
  const pts = clamp(points, 0, rule.midMaxPts);
  const anchors = rule.anchors;
  for (let i = 1; i < anchors.length; i++) {
    const [p0, r0] = anchors[i - 1];
    const [p1, r1] = anchors[i];
    if (pts <= p1) {
      const ratio = (pts - p0) / (p1 - p0);
      return Math.round((r0 + ratio * (r1 - r0)) * 100) / 100;
    }
  }
  return rule.midMaxRent;
}

function evaluateWWS(rawInput = {}) {
  const config = normalizeInput(rawInput);
  const rule = YEAR_RULES[config.year];

  const areaPts = config.areaM2;
  const energyPts = ENERGY_POINTS[config.dwellingType][config.energyLabel];
  const kitchenPts = KITCHEN_TIERS[config.kitchenTier];
  const bathPts = BATH_TIERS[config.bathTier];
  const outdoorPts = OUTDOOR_TIERS[config.outdoorTier];
  const amenitiesPts = kitchenPts + bathPts + outdoorPts;

  const nonWozPts = Math.max(0, areaPts + energyPts + amenitiesPts);
  const effectiveWoz = Math.max(config.wozValue, rule.minWoz);
  const wozRawPts = (effectiveWoz / rule.wozDivisor) + ((effectiveWoz / config.areaM2) / rule.wozPerM2Divisor);
  const uncappedTotal = nonWozPts + wozRawPts;

  let wozCapApplied = false;
  let wozPts = wozRawPts;
  if (Math.round(uncappedTotal) >= rule.midMaxPts + 1 && wozRawPts > uncappedTotal / 3) {
    wozCapApplied = true;
    wozPts = nonWozPts / 2;
  }

  const totalRaw = nonWozPts + wozPts;
  const totalPoints = Math.max(0, Math.round(totalRaw));

  let sector = 'free';
  if (totalPoints <= rule.socialMaxPts) sector = 'social';
  else if (totalPoints <= rule.midMaxPts) sector = 'mid';

  const isRegulated = sector !== 'free';
  const maxRent = isRegulated ? interpolateMaxRent(totalPoints, rule) : null;

  let rentStatus = 'free';
  let rentDiff = 0;
  if (isRegulated) {
    rentDiff = Math.round((config.askedRent - maxRent) * 100) / 100;
    rentStatus = rentDiff > 0.5 ? 'over' : 'within';
  }

  return {
    config,
    rule,
    breakdown: {
      areaPts,
      energyPts,
      kitchenPts,
      bathPts,
      outdoorPts,
      amenitiesPts,
      nonWozPts,
      wozRawPts: Math.round(wozRawPts * 10) / 10,
      wozPts: Math.round(wozPts * 10) / 10,
      wozCapApplied
    },
    totalRaw: Math.round(totalRaw * 10) / 10,
    totalPoints,
    sector,
    isRegulated,
    maxRent,
    rentStatus,
    rentDiff
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    ENERGY_LABELS,
    ENERGY_POINTS,
    KITCHEN_TIERS,
    BATH_TIERS,
    OUTDOOR_TIERS,
    YEAR_RULES,
    normalizeInput,
    interpolateMaxRent,
    evaluateWWS
  };
}
