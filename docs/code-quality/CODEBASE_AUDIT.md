# CODEBASE AUDIT — MyAutoStats

Kompleksowy audyt techniczny całego repozytorium przeprowadzony bez modyfikacji kodu (Etap 1).

---

## 1. Stan wyjściowy repozytorium i Git

- **Git**: zainicjowano repozytorium Git (`main` @ `7d8188d`) oraz utworzono branch `maintenance/code-cleanup` (Partia 0 — `FIXED`).
- **Stan testów po refaktoryzacji**: `/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc tests/test_core.js` → **166 passed, 0 failed** (+7 nowych testów dla `NS.stats.summarizeSubset`).
- **Stan buildu po refaktoryzacji**: `python3 build.py` → `dist/myautostats.html` = **390 517 B** (przed: 397 427 B, −6 910 B), `dist/assets/style.css` = **83 007 B** (przed: 88 787 B, −5 780 B).
- **Rozmiary źródeł CSS (przed → po)**:
  - `src/css/theme.css`: 5 746 B → **5 215 B** (−531 B)
  - `src/css/components.css`: 62 654 B → **57 053 B** (−5 601 B)
  - `src/css/blog.css`: 16 222 B → **16 222 B** (bez zmian)
  - `src/css/rebrand.css`: 27 267 B → **26 222 B** (−1 045 B)

---

## 2. Wykryte problemy (ze statusami i priorytetami)

| ID | Obszar | Priorytet | Status | Opis problemu | Lokalizacja |
|---|---|---|---|---|---|
| `AUD-01` | JS / DOM | `HIGH` | `TESTED` | Osierocone funkcje i listenery po usuniętym menu zębatki (`toggleSettingsMenu`, `closeSettingsMenu`, sprawdzenie `#settingsWrap`/`#settingsMenu` w `click` i `Escape`). | `src/js/app.js` |
| `AUD-02` | JS / i18n | `HIGH` | `TESTED` | 4 martwe wywołania `set('i-set-theme-lbl' / 'i-set-lang-lbl' / 'i-set-hints-lbl' / 'i-set-help-lbl')` dla usuniętych ID HTML oraz 3 nieużywane klucze w `i18n.js` (`setThemeLbl`, `setLangLbl`, `setHintsLbl`). | `src/js/app.js`, `src/js/i18n.js` |
| `AUD-03` | CSS | `HIGH` | `TESTED` | Martwe selektory menu zębatki w `rebrand.css` (`.settings-wrap`, `.settings-menu`, `.settings-row`, `.settings-item`, `.settings-divider` — 11 reguł, 0 użyć) oraz zduplikowana reguła `.landing-mail, .help-mail-link` wstawiona powtórnie w `@media (max-width: 768px)`. | `src/css/rebrand.css` |
| `AUD-04` | CSS | `MEDIUM` | `TESTED` | Pozostałości po starym, nieistniejącym podglądzie landing page'a (`.landing-preview`, `.preview-*` + `.pv-*`) oraz starym pierścieniu spalania (`.gring` — 4 reguły, zastąpione przez `.kpi-arc-svg`). | `src/css/components.css` |
| `AUD-05` | JS / i18n | `MEDIUM` | `TESTED` | 7 nieużywanych kluczy po starym podglądzie landing page'a (`pvFuel`, `pvEco`, `pvDist`, `pvTrips`, `pvTripsUnit`, `pvLiters`, `pvMonthly`) oraz 1 zastąpiony klucz `tripsUnit` (wszędzie zastąpiony przez `NS.utils.pluralTrips`). | `src/js/i18n.js` |
| `AUD-06` | CSS | `MEDIUM` | `TESTED` | 14 nieużywanych zmiennych CSS w `theme.css` (`--accent2`, `--cream`, `--cyn`, `--dk`, `--faint`, `--glass-inset`, `--gold-glow`, `--r-island`, `--r-lg`, `--r-md`, `--r-pill`, `--r-sm`, `--r-xs`, `--rdk`). | `src/css/theme.css` |
| `AUD-07` | CSS | `MEDIUM` | `DEFERRED` | Nadmiarowe nadpisania między `components.css` (57 KB) a `rebrand.css` (26 KB) — świadomie odroczone do osobnego etapu konsolidacji CSS. | `src/css/components.css`, `src/css/rebrand.css` |
| `AUD-08` | JS / Logika | `MEDIUM` | `TESTED` | Powielone obliczanie podsumowania podzbioru tras (`sumDist`, `sumLiters`, `wFuel`) w `trips.js` i `analytics.js` — wydzielono wspólny helper `NS.stats.summarizeSubset(trips)` (jednoprzebiegowy) + 7 testów jednostkowych. | `src/js/core/stats.js`, `src/js/views/trips.js`, `src/js/views/analytics.js` |
| `AUD-09` | JS / Spójność | `LOW` | `DEFERRED` | `stats.js:313` liczy serię dni przez `Math.round((sortedDayMs[i] - sortedDayMs[i-1]) / 86400000)` na lokalnych timestampach, podczas gdy `year-card.js` używa `Date.UTC`. Pozostawiono bez zmian zgodnie z zasadą niezmieniania algorytmów statystyk bez osobnej akceptacji. | `src/js/core/stats.js` |
| `AUD-10` | Repozytorium | `LOW` | `DEFERRED` | Pliki robocze/próbki w katalogu głównym (`roadlytics-1.png`, `roadlytics-2.png`, `roadlytics-3.png`, `xxxsample_pełne_2024_2025.csv`). Nie są częścią `dist/`. Pozostawiono nietknięte. | Katalog główny projektu |

---

## 3. Audyt bezpieczeństwa i prywatności

- **CSP**:
  - `src/index.html` / `dist/myautostats.html`: `default-src 'none'; connect-src 'none'; object-src 'none'; form-action 'none'` — **ZWERYFIKOWANE, BEZPIECZNE**.
  - `dist/.htaccess`: restrykcyjne CSP ograniczające skrypty do `'self'` oraz zadeklarowanych domen (Google Fonts, Umami, GTM, AdSense).
- **XSS / DOM**: wszystkie dynamiczne ciągi z plików CSV przechodzą przez `NS.utils.escapeHtml`; delegacja zdarzeń (`data-onclick`, `data-onchange`) działa bez `eval` i bez inline JS.
- **CSV Formula Injection**: `export.js:csvCell` poprawnie prefiksuje znaki `=`, `+`, `-`, `@` apostrofem.
- **Zarządzanie pamięcią (`URL.createObjectURL`)**: zarówno `downloadTextFile`, jak i `downloadYearCardPNG` wywołują `URL.revokeObjectURL`.
- **Brak wycieków danych w karcie rocznej**: `year-card.js` nie wyświetla adresów, miast, VIN ani dat rekordów/serii (potwierdzone testami).

---

## 4. Audyt wydajności

- **Brak ciężkich bibliotek**: 0 KB zewnętrznych frameworków JS; parsowanie CSV, merge, stitch i obliczanie statystyk dla >500 tras zajmuje < 20 ms w `jsc`.
- **Paginacja**: tabela przejazdów renderuje po 50 wierszy, co chroni DOM przy dużych bazach.
- **Jedyny zauważalny narzut**: rozmiar CSS (`style.css` zawiera ~111 KB nieskompresowanego kodu źródłowego przez warstwę nadpisań `rebrand.css` + martwe klasy `.pv-*` / `.gring` / `.settings-*`). Usunięcie potwierdzonego martwego CSS i zbędnych zmiennych odchudzi arkusz bez żadnego ryzyka wizualnego.
