<p align="center">
  <img src="src/assets/og-cover.png" alt="MyAutoStats — 100% Local Car Telemetry & Hybrid Analytics" width="760" />
</p>

<h1 align="center">MyAutoStats</h1>

<p align="center">
  <strong>100% local, privacy-first car trip &amp; fuel economy analyzer for MyToyota, Lexus Link+, and Volvo Cars CSV exports.</strong><br/>
  Turn your connected-car driving history into fuel analytics, seasonal curves, route insights, and an annual <strong>re:auto</strong> Driving Wrapped card — directly in your browser.
</p>

<p align="center">
  <a href="https://myautostats.com"><img src="https://img.shields.io/badge/Live_App-myautostats.com-C84B28?style=for-the-badge" alt="Live App" /></a>
  <a href="https://myautostats.com/en/re-auto/"><img src="https://img.shields.io/badge/re:auto-Driving_Wrapped-1C1917?style=for-the-badge" alt="re:auto Driving Wrapped" /></a>
  <img src="https://img.shields.io/badge/Privacy-100%25_Local_Browser-5F6E2A?style=for-the-badge" alt="100% Local Browser" />
  <img src="https://img.shields.io/badge/Dependencies-Zero_NPM-44403C?style=for-the-badge" alt="Zero Dependencies" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="MIT License" /></a>
</p>

---

## Quick Links

| Resource | English | Polski |
| --- | --- | --- |
| **Live Web App** | [myautostats.com/en/](https://myautostats.com/en/) | [myautostats.com/pl/](https://myautostats.com/pl/) |
| **re:auto (Driving Wrapped Card)** | [myautostats.com/en/re-auto/](https://myautostats.com/en/re-auto/) | [myautostats.com/pl/re-auto/](https://myautostats.com/pl/re-auto/) |
| **Fuel & TCO Calculators (6)** | [myautostats.com/en/calculators/](https://myautostats.com/en/calculators/) | [myautostats.com/pl/kalkulatory/](https://myautostats.com/pl/kalkulatory/) |
| **EU Data Act Car-Data Guides** | [EU Data Act Hub (EN)](https://myautostats.com/en/insights/eu-data-act-how-to-download-your-car-data-free/) | [Przewodnik EU Data Act (PL)](https://myautostats.com/pl/analizy/eu-data-act-jak-bezplatnie-pobrac-dane-z-auta-csv/) |
| **How to Export MyToyota CSV** | [CSV Export Guide](https://myautostats.com/en/insights/how-to-export-mytoyota-trips-csv/) | [Poradnik eksportu CSV](https://myautostats.com/pl/analizy/jak-wyeksportowac-przejazdy-mytoyota-csv/) |
| **Offline Single-File App** | [`dist/myautostats.html`](dist/myautostats.html) | [`dist/myautostats.html`](dist/myautostats.html) |
| **Support the Project** | [buycoffee.to/autostats](https://buycoffee.to/autostats) | [buycoffee.to/autostats](https://buycoffee.to/autostats) |

---

## Key Features

- **100% Client-Side CSV Processing** — Your CSV files never leave your device. Parsing, storage (`IndexedDB`), analytics, and PNG rendering run entirely in the browser. The standalone offline bundle (`dist/myautostats.html`) enforces `Content-Security-Policy: connect-src 'none'` to block outbound `fetch`/`XHR`/`WebSocket`/`sendBeacon` calls.
- **Multi-File CSV Import, Universal CSV Mapper & Smart Merge** — Native parsers for MyToyota, Lexus Link+, and Volvo Cars trip exports (overlapping date ranges are automatically deduplicated while preserving precision, with dual-fuel `L/100km` + `kWh/100km` metrics for PHEV/EV logs), plus a built-in **Universal CSV Mapper** for mapping columns from any other car brand's CSV.
- **Refuel Log & Dashboard Calibration** — Track tank-to-tank fill-ups locally, compare on-board computer estimates vs. pump reality, apply global fuel-consumption calibration, and compute real CO₂ emissions.
- **Full Local JSON Backup & Restore** — Export and restore your entire local state (imported CSVs, refuel entries, profiles, and settings) as a single `.json` file directly on your disk — zero cloud sync required.
- **6 Standalone Fuel & TCO Calculators** — Bilingual calculators for hybrid vs. petrol break-even, 120 vs. 140 km/h time vs. cost, `l/100km ↔ MPG (UK/US) ↔ km/l` + trip cost, 5-year TCO across 5 powertrains, pump vs. dashboard error, and winter/short-trip fuel cost.
- **EU Data Act Content Pillar** — Bilingual guides covering how to request connected-car data free of charge under the EU Data Act (general overview, VW Group, BMW CarData, and Toyota/Lexus/Volvo comparisons).
- **Trip Stitching** — Optionally stitch short stops into continuous journeys for realistic route averages.
- **Deep Fuel & Route Analytics** — Distance-weighted fuel consumption (`L/100 km`), monthly & seasonal breakdowns, weekday vs. weekend split, top corridors, distance/consumption distributions, and side-by-side period comparison.
- **Unit & Currency Switcher** — Switch seamlessly between `l/100km`, `MPG (UK/US)`, `km/mi`, and `PLN/EUR/GBP/USD`.
- **re:auto — Annual Driving Wrapped** — Generates a high-resolution, share-ready summary card (`PNG`) with radial monthly gauges, fuel burned, seasonal min/max, longest trip, top corridor, and eco record (`≥15 km`).
- **Built-In Privacy Masking** — One-click redaction of street addresses, house numbers, postal codes, and 17-character VIN numbers before taking screenshots or exporting cards.
- **PWA, Self-Hosted Fonts, Bilingual & Theme-Ready** — Installable PWA (`manifest.webmanifest` + app-shell `sw.js`), self-hosted variable `woff2` fonts (`IBM Plex Sans` & `JetBrains Mono`), full **English** and **Polish** UI, plus **Light** and **Dark** themes.
- **Zero Frontend Dependencies** — Pure vanilla JavaScript, CSS, and Canvas API; built with standard library Python (`build.py`).

---

## Running Locally

### Option 1: Open the Offline Single-File App (No Server Required)
Download or clone the repo and open [`dist/myautostats.html`](dist/myautostats.html) directly in any modern browser. It works completely offline (`file://`).

### Option 2: Run the Full Site & Rebuild from Source
Requires **Python 3.10+** (standard library only, no `pip install` or `npm install` needed).

```bash
# 1. Clone the repository
git clone https://github.com/wojtaczu/myautostats.git
cd myautostats

# 2. Run unit & regression tests (Node.js 18+ or macOS jsc; zero private CSVs required)
node tests/test_core.js

# 3. Rebuild both dist/myautostats.html and the bilingual site into dist/
python3 build.py

# 4. Serve locally
python3 -m http.server 8000 -d dist
```

Then open:
- `http://localhost:8000/en/` — English app & insights
- `http://localhost:8000/pl/` — Polish app & insights
- `http://localhost:8000/en/re-auto/` — **re:auto** Driving Wrapped generator
- `http://localhost:8000/myautostats.html` — Standalone offline bundle

---

## Supported Formats & How to Export Your Data

### MyToyota & Lexus Link+
1. Open the **MyToyota** or **Lexus Link+** mobile app and go to **Hybrid Coaching / EV Coaching / Driving Analytics** (*Przewodnik jazdy hybrydowej*). Menu labels vary by model year, multimedia generation, and region.
2. Tap **Details**, then the **Export / Download** icon in the top-right corner.
3. Select your date range, **All trips**, and export as **Excel** (generates a `.csv` file).
4. Drag and drop the `.csv` file into [myautostats.com](https://myautostats.com) (or your local `dist/myautostats.html`).

### Volvo Cars (PHEV / EV / ICE)
1. Export your driving journal to CSV (`Started`, `Stopped`, `Duration`, `Distance`, `Fuel consumption (litres)`, optional `Battery consumption (kWh)` and odometer).
2. Drop the `.csv` file directly into the cockpit — format detection and dual-fuel `kWh/100km` metrics turn on automatically.

Detailed step-by-step screenshots for MyToyota / Lexus Link+ are available in the [EN Guide](https://myautostats.com/en/insights/how-to-export-mytoyota-trips-csv/) and [PL Guide](https://myautostats.com/pl/analizy/jak-wyeksportowac-przejazdy-mytoyota-csv/).

---

## Project Structure

```text
myautostats/
├── build.py                # Static site & single-file offline bundle builder (Python stdlib)
├── site_config.json        # Site metadata and base URL configuration
├── content/
│   ├── articles.py           # Bilingual (PL/EN) landing copy, guides, info pages, and CSV studies
│   ├── articles_data_act.py  # EU Data Act bilingual guides
│   ├── articles_expansion.py # Additional fuel-economy methodology & cost reports
│   ├── calculators.py        # Bilingual calculator hub & 6 standalone calculators
│   └── charts.py             # Data-driven SVG chart generators
├── src/
│   ├── index.html            # Main SPA template
│   ├── manifest.webmanifest  # PWA manifest
│   ├── sw.js                 # App-shell Service Worker (zero user CSV caching)
│   ├── assets/               # Logos, self-hosted woff2 fonts, icons, OG covers, CSV guide screenshots
│   ├── css/                  # Theme tokens, layout, components, and blog styles
│   └── js/
│       ├── app.js            # Main application controller
│       ├── wrapped-page.js   # Standalone re:auto Driving Wrapped controller
│       ├── i18n.js           # EN / PL translations
│       ├── calc/             # Client-side logic for the 6 standalone calculators
│       ├── storage/db.js     # Local IndexedDB persistence (files, refuels, settings)
│       ├── core/             # CSV parser, Universal CSV Mapper, merge, stitching, filters, stats, benchmarks, Canvas exporter
│       └── views/            # Overview, analytics, fuel log, trips table, and comparison views
├── dist/                   # Built static site + standalone dist/myautostats.html
├── tests/
│   └── test_core.js        # Unit tests for parsing, merging, privacy masking, and year card
└── docs/                   # Architecture, design system, and QA documentation
```

---

## Privacy & Data Guarantee

- **No backend for trip data:** CSV files are parsed locally via the browser File API (`FileReader`).
- **No VIN or address uploads:** Everything stays in your browser's memory / `IndexedDB` and can be cleared at any time.
- **Offline bundle CSP (`dist/myautostats.html`):** Ships with `connect-src 'none'` so the browser blocks `fetch`, `XMLHttpRequest`, `WebSocket`, and `sendBeacon`. Note that the offline HTML file can still load SRI-verified ECharts 5.5.1 from `cdn.jsdelivr.net` when online (with built-in SVG fallback when offline); typography (`IBM Plex Sans` and `JetBrains Mono`) is self-hosted locally with no Google Fonts requests.
- **Live website (`myautostats.com`):** Uses Google Tag Manager / Google Analytics 4 and self-hosted variable fonts; optional creator support links go to `buycoffee.to/autostats` and selected localized pages include a clearly labeled referral link, as documented in the [Privacy Policy](https://myautostats.com/en/privacy/). None of these scripts receive or access CSV trip data.

---

## License

Released under the [MIT License](LICENSE).
