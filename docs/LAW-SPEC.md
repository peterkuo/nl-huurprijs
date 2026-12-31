# LAW-SPEC: Netherlands 2026 WWS Rent Points & Wet Betaalbare Huur Caps (`nl-huurprijs`)

## 1. Metadata & Effective Window
- **App Slug**: `nl-huurprijs`
- **Jurisdiction**: Netherlands (NL — Huurcommissie / Rijksoverheid)
- **Statute / Scheme**: Wet betaalbare huur & Woningwaarderingsstelsel (WWS 2026 — Social Sector <= 143 pts Max €932.93/mo; Regulated Mid-Rent 144–186 pts Max €1,228.07/mo; Free Sector >= 187 pts)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Rijksoverheid (Government of the Netherlands) | Huurprijsgrenzen 2026 — Sociale huur (<= 143 punten, €932,93), Middenhuur (144–186 punten, €1.228,07), Vrije sector (>= 187 punten) | https://www.rijksoverheid.nl/onderwerpen/woning-huren/vraag-en-antwoord/welke-regels-gelden-er-voor-een-huurverhoging |
| S2 | Huurcommissie | Woningwaarderingsstelsel (WWS) puntentelling & maximale huurprijzen 2026 | https://www.huurcommissie.nl/onderwerpen/huurprijs-en-punten/huurprijscheck-en-puntentelling |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `wwsPoints` | integer | `0..300` | `150` | Total WWS points for independent dwelling (*zelfstandige woonruimte*). |
| `askingMonthlyRentEur` | number | `>= 0` | `1400` | Landlord's requested monthly bare rent (*kale huur*) in EUR. |

### 3.2 Core Statutory Constants (2026 Wet betaalbare huur, S1, S2)
1. **Social Rent Sector (*Sociale huur / Laagsegment*)**: `wwsPoints <= 143` -> statutory maximum bare rent at 143 pts = **`€932.93 / month`** (also 2026 *liberalisatiegrens*).
2. **Regulated Mid-Rent Sector (*Middenhuur / Middensegment*)**: `144 <= wwsPoints <= 186` -> statutory maximum bare rent at 186 pts = **`€1,228.07 / month`** (mandatory for contracts starting on/after 1 July 2024).
3. **Free Sector (*Vrije sector / Hoogsegment*)**: `wwsPoints >= 187` -> **no statutory rent cap**.

### 3.3 Exact Calculation Algorithm
```text
if wwsPoints <= 143:
  sector = 'social'
  regulated = true
  maxRentAtBoundaryEur = 932.93
elif wwsPoints <= 186:
  sector = 'mid_rent'
  regulated = true
  maxRentAtBoundaryEur = 1228.07
else:
  sector = 'free_sector'
  regulated = false
  maxRentAtBoundaryEur = null
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (143 WWS points -> Social sector, 2026 max €932.93/mo)**: `wwsPoints=143, sector=social, regulated=true, maxRentAtBoundaryEur=932.93` (S1).
2. **Case 2 (144 WWS points -> Regulated Mid-Rent sector)**: `wwsPoints=144, sector=mid_rent, regulated=true` (S1, S2).
3. **Case 3 (186 WWS points -> Regulated Mid-Rent top boundary, 2026 max €1,228.07/mo)**: `wwsPoints=186, sector=mid_rent, regulated=true, maxRentAtBoundaryEur=1228.07` (S1).
4. **Case 4 (187 WWS points -> Free sector, unregulated)**: `wwsPoints=187, sector=free_sector, regulated=false` (S1, S2).
5. **Case 5 (186 WWS points with €1,500 asking rent -> exceeds €1,228.07 cap by €271.93/mo)**: `wwsPoints=186, askingMonthlyRentEur=1500, excessMonthlyEur=271.93` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Netherlands 2026 WWS / Wet betaalbare huur tiers (<=143 social max €932.93; 144-186 mid-rent max €1,228.07; >=187 free sector) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B10 NL | `verified-enacted-in-force` | MATCH (LOW): calc.js YEAR_RULES[2026] matches all 2026 Wet betaalbare huur WWS thresholds (€932.93/€1,228.07) and all 5 spot checks exactly. | S1, S2 |
