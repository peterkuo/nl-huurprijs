# NL WWS Rent Points Check (`nl-huurprijs`)

**Live App**: https://peterkuo.github.io/nl-huurprijs/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable WWS (Woningwaarderingsstelsel) rent points estimator for independent dwellings in the Netherlands (`NL` region only). Classifies **Social rent (≤143 pts)**, **Mid-rent cap (144–186 pts)**, and **Free sector (≥187 pts)** under the Dutch **Wet betaalbare huur** (2025–2026 constants), compares asked basic rent against the statutory cap, and enforces the 33% WOZ-cap rule.

> **Disclaimer**: For local estimation reference only — not formal legal, tax, financial, or Huurcommissie advice. Verify binding assessments using the official Huurcommissie Huurprijscheck.

## Features

- **Instant WWS Score & Statutory Max Basic Rent**: Estimates total points from dwelling type (`Apartment` / `House`), living area (`m²`), municipal `WOZ` value (`€`), Energy Label (`A++++` to `G`), and kitchen / bathroom / outdoor tiers.
- **2025–2026 Indexation Switch in Help (`?`)**: Toggle between **2026** (per 1 Jan 2026: Social max `€932.93`, Mid-rent cap `€1,228.07`; WOZ peildatum 2025 factors `€16,954` & `€268/m²`, min `€85,806`) and **2025** (Social max `€900.07`, Mid-rent cap `€1,184.82`; WOZ peildatum 2024 factors `€15,329` & `€242/m²`, min `€77,584`).
- **33% WOZ-Cap Check**: Automatically caps WOZ points at one-third of the total score when uncapped points reach ≥187 and WOZ contributes over 33%, flagging the cap badge in the breakdown.
- **Asked Rent Comparison & Share**: Compare your current or asked basic rent (`€/mo`) against the statutory WWS limit and share or copy a clean breakdown locally.
- **100% Local & Offline**: All inputs stay in browser `localStorage` on your device. Zero uploads, zero runtime CDN dependencies.
- **Languages**: Supports Dutch (`nl`) and English (`en`) UI per `(A)`-class Netherlands-specific Beta rules (`NL`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/nl-huurprijs/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
