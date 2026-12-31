'use strict';

// Single-engine calc.js backed directly by calculator-kit (calc-kit.js + calc-descriptor.js).
// Source of truth: tools/calculator-kit/descriptor.json.
// Preserves 100% of legacy globals and CommonJS exports for app.js & tools/verify.mjs.
(function (root) {
  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('nl-huurprijs: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    region: DESC.LAW_META.region,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: '2025-01-01',
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: 'https://www.huurcommissie.nl/'
  });

  const STORAGE_KEYS = Object.freeze({
    legacyV1: 'nl-huurprijs.state.v1',
    stateV2: 'nl-huurprijs.state.v2',
    lang: 'nl-huurprijs.language'
  });

  const DEFAULT_STATE = Object.freeze({
    schemaVersion: 1,
    year: '2026',
    dwellingType: 'apartment',
    areaM2: 58,
    wozValue: 340000,
    energyLabel: 'B',
    kitchenTier: 'standard',
    bathTier: 'standard',
    outdoorTier: 'balcony',
    askedRent: 1450
  });

  function mapPointTable(table) {
    const out = {};
    for (const [k, v] of Object.entries(table)) {
      out[k] = Number(v.pts);
    }
    return Object.freeze(out);
  }

  const ENERGY_LABELS = Object.freeze([
    'A++++', 'A+++', 'A++', 'A+', 'A', 'B', 'C', 'D', 'E', 'F', 'G'
  ]);

  const p2026 = DESC.params.nl2026;
  const ENERGY_POINTS = Object.freeze({
    apartment: mapPointTable(p2026.energyPointsApartment),
    house: mapPointTable(p2026.energyPointsHouse)
  });

  const KITCHEN_TIERS = mapPointTable(p2026.kitchenTiers);
  const BATH_TIERS = mapPointTable(p2026.bathTiers);
  const OUTDOOR_TIERS = mapPointTable(p2026.outdoorTiers);

  function buildYearRule(params) {
    const anchors = [[0, 0]];
    for (const seg of params.rentSegments) {
      anchors.push([Number(seg.max), (Number(seg.r0) + Number(seg.dr)) / 100]);
    }
    return Object.freeze({
      label: params.year,
      socialMaxPts: Number(params.socialMaxPts),
      socialMaxRent: Number(params.socialMaxRentCents) / 100,
      midMaxPts: Number(params.midMaxPts),
      midMaxRent: Number(params.midMaxRentCents) / 100,
      wozDivisor: Number(params.wozDivisor),
      wozPerM2Divisor: Number(params.wozPerM2Divisor),
      minWoz: Number(params.minWoz),
      rentSegments: Object.freeze(params.rentSegments.map(s => Object.freeze({ ...s }))),
      anchors: Object.freeze(anchors.map(pair => Object.freeze(pair)))
    });
  }

  const YEAR_RULES = Object.freeze({
    '2026': buildYearRule(DESC.params.nl2026),
    '2025': buildYearRule(DESC.params.nl2025)
  });

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function normalizeInput(raw = {}) {
    const input = raw && typeof raw === 'object' ? raw : {};
    const year = Object.hasOwn(YEAR_RULES, input.year) ? input.year : '2026';
    const dwellingType = input.dwellingType === 'house' ? 'house' : 'apartment';
    const areaM2 = Number.isFinite(Number(input.areaM2)) ? clamp(Math.round(Number(input.areaM2)), 12, 300) : 58;
    const wozValue = Number.isFinite(Number(input.wozValue)) ? clamp(Math.round(Number(input.wozValue)), 50000, 2500000) : 340000;
    const energyLabel = ENERGY_LABELS.includes(input.energyLabel) ? input.energyLabel : 'B';
    const kitchenTier = Object.hasOwn(KITCHEN_TIERS, input.kitchenTier) ? input.kitchenTier : 'standard';
    const bathTier = Object.hasOwn(BATH_TIERS, input.bathTier) ? input.bathTier : 'standard';
    const outdoorTier = Object.hasOwn(OUTDOOR_TIERS, input.outdoorTier) ? input.outdoorTier : 'balcony';
    const askedRent = Number.isFinite(Number(input.askedRent)) ? clamp(Math.round(Number(input.askedRent)), 0, 10000) : 1450;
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
    const ptsNum = clamp(Math.round(Number(points)), 0, rule.midMaxPts);
    const pts = BigInt(ptsNum);
    const anchors = rule.anchors;
    for (let i = 1; i < anchors.length; i++) {
      const [p0, r0] = anchors[i - 1];
      const [p1, r1] = anchors[i];
      if (ptsNum <= p1) {
        const r0Cents = BigInt(Math.round(r0 * 100));
        const r1Cents = BigInt(Math.round(r1 * 100));
        const dp = BigInt(p1 - p0);
        const cents = r0Cents + CK.divRoundBigInt((pts - BigInt(p0)) * (r1Cents - r0Cents), dp, 'HALF_UP');
        return Number(cents) / 100;
      }
    }
    return rule.midMaxRent;
  }

  function evaluateWWS(rawInput = {}) {
    const config = normalizeInput(rawInput);
    const rule = YEAR_RULES[config.year];
    const evaluationDate = config.year === '2025' ? '2025-06-01' : '2026-06-01';

    const res = engine.evaluate({
      dwellingType: config.dwellingType,
      areaM2: String(config.areaM2),
      wozValue: String(config.wozValue),
      energyLabel: config.energyLabel,
      kitchenTier: config.kitchenTier,
      bathTier: config.bathTier,
      outdoorTier: config.outdoorTier,
      askedRent: String(config.askedRent)
    }, { evaluationDate });

    if (!res.actionsAllowed || !res.snapshot) {
      throw new Error('WWS evaluation failed: ' + (res.reason || 'invalid-state'));
    }

    const o = res.snapshot.outputs;
    const isRegulated = Boolean(o.isRegulated);
    const maxRent = isRegulated ? Number(o.maxRentCents) / 100 : null;
    const rentDiff = isRegulated ? Number(o.rentDiffCents) / 100 : 0;

    return {
      config,
      rule,
      breakdown: {
        areaPts: Number(o.areaPts),
        energyPts: Number(o.energyPts),
        kitchenPts: Number(o.kitchenPts),
        bathPts: Number(o.bathPts),
        outdoorPts: Number(o.outdoorPts),
        amenitiesPts: Number(o.amenitiesPts),
        nonWozPts: Number(o.nonWozPts),
        wozRawPts: Number(o.wozRawPtsTenths) / 10,
        wozPts: Number(o.wozPtsTenths) / 10,
        wozCapApplied: Boolean(o.wozCapApplied)
      },
      totalRaw: Number(o.totalRawTenths) / 10,
      totalPoints: Number(o.totalPoints),
      sector: o.sector,
      isRegulated,
      maxRent,
      rentStatus: o.rentStatus,
      rentDiff,
      isToleranceBand: Boolean(o.isToleranceBand),
      ruleSetId: res.snapshot.ruleSetId
    };
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    if (raw.schemaVersion !== undefined && raw.schemaVersion !== 2) return false;
    if (!Object.hasOwn(YEAR_RULES, raw.year)) return false;
    if (raw.dwellingType !== 'apartment' && raw.dwellingType !== 'house') return false;
    if (!ENERGY_LABELS.includes(raw.energyLabel)) return false;
    if (!Object.hasOwn(KITCHEN_TIERS, raw.kitchenTier)) return false;
    if (!Object.hasOwn(BATH_TIERS, raw.bathTier)) return false;
    if (!Object.hasOwn(OUTDOOR_TIERS, raw.outdoorTier)) return false;
    const area = Number(raw.areaM2);
    const woz = Number(raw.wozValue);
    const rent = Number(raw.askedRent);
    if (!Number.isInteger(area) || area < 12 || area > 300) return false;
    if (!Number.isInteger(woz) || woz < 50000 || woz > 2500000) return false;
    if (!Number.isInteger(rent) || rent < 0 || rent > 10000) return false;
    return true;
  }

  function transformV1ToV2(v1) {
    const clean = normalizeInput(v1);
    return { ...clean, schemaVersion: 2 };
  }

  function projectV2ToV1(v2) {
    if (!isValidStateV2(v2)) return { lossless: false, v1State: null };
    return {
      lossless: true,
      v1State: {
        schemaVersion: 1,
        year: v2.year,
        dwellingType: v2.dwellingType,
        areaM2: v2.areaM2,
        wozValue: v2.wozValue,
        energyLabel: v2.energyLabel,
        kitchenTier: v2.kitchenTier,
        bathTier: v2.bathTier,
        outdoorTier: v2.outdoorTier,
        askedRent: v2.askedRent
      }
    };
  }

  const api = {
    LAW_META,
    STORAGE_KEYS,
    DEFAULT_STATE,
    ENERGY_LABELS,
    ENERGY_POINTS,
    KITCHEN_TIERS,
    BATH_TIERS,
    OUTDOOR_TIERS,
    YEAR_RULES,
    normalizeInput,
    interpolateMaxRent,
    evaluateWWS,
    isValidStateV2,
    transformV1ToV2,
    projectV2ToV1,
    engine
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    Object.assign(root, api);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
