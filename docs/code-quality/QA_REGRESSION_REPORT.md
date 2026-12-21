# QA REGRESSION REPORT — MyAutoStats Cleanup

## 1. Stan wyjściowy (Baseline — przed jakimikolwiek zmianami)

| Kontrola | Wynik | Szczegóły |
|---|---|---|
| **Testy jednostkowe i integracyjne (`jsc tests/test_core.js`)** | `PASS` | **159 passed, 0 failed** (czas < 0.3 s) |
| **Build produkcyjny (`python3 build.py`)** | `PASS` | `dist/myautostats.html` = **397 427 B**, pełny serwis PL/EN w `dist/` |
| **Rozmiary źródeł CSS** | Pomiar bazowy | `theme.css` 5 746 B · `components.css` 62 654 B · `blog.css` 16 222 B · `rebrand.css` 27 267 B (razem 111 889 B raw) |
| **CSP (`dist/myautostats.html`)** | `PASS` | `connect-src 'none'`, `object-src 'none'`, `form-action 'none'` |
| **Kontrola wersji Git** | Brak `.git` | Repozytorium nie jest zainicjowane w Git |

## 2. Stan po refaktoryzacji (Etap 4–5 — branch `maintenance/code-cleanup`)

| Kontrola | Przed | Po | Wynik |
|---|---|---|---|
| **Testy jednostkowe (`jsc tests/test_core.js`)** | 159 passed, 0 failed | **166 passed, 0 failed** (+7 testów `summarizeSubset`) | `PASS` |
| **Weryfikacja ładowania modułów (`app.js`, `trips.js`, `analytics.js` w `jsc`)** | — | Brak błędów składni / `ReferenceError` | `PASS` |
| **Build produkcyjny (`python3 build.py`)** | `dist/myautostats.html`: 397 427 B | `dist/myautostats.html`: **390 517 B** (−6 910 B / −1,74%) | `PASS` |
| **Bundle CSS (`dist/assets/style.css`)** | 88 787 B | **83 007 B** (−5 780 B / −6,51%) | `PASS` |
| **Źródła CSS (raw)** | 111 889 B | **104 712 B** (−7 177 B / −6,41%, −390 linii) | `PASS` |
| **Walidacja nawiasów CSS** | — | 100% zbalansowane (`theme`: 29, `components`: 437, `rebrand`: 168) | `PASS` |
| **CSP (`dist/myautostats.html`)** | `connect-src 'none'` | `connect-src 'none'`, `object-src 'none'`, `form-action 'none'` (bez zmian) | `PASS` |
| **Historia Git (atomowe commity)** | Brak `.git` | `7d8188d` (baseline) → `ea26afb` (Partia 1) → `eaafb94` (Partia 2) → `6c14bea` (Partia 3) | `PASS` |

### Ograniczenia weryfikacji (transparentnie):
- **Przeglądarka (live UI)**: wbudowany subagent przeglądarkowy zgłaszał wcześniej `WEBVIEW_ISOLATED_WORLD_UNAVAILABLE`, dlatego pełne testy logiki, składni JS, CSS, buildu i CSP zostały zweryfikowane przez `jsc` i `python3`, natomiast finalny rzut oka w przeglądarce (konsola, Demo, Light/Dark, PL/EN) zalecamy wykonać bezpośrednio na `https://myautostats.com/`.
