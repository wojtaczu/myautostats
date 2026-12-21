# IMPLEMENTATION LOG — MyAutoStats Product Development

Dziennik prac z dokładnym statusem zmian w kodzie i wyników testów.

---

## Wpis 1 — 2026-12-02: Pierwsza implementacja `MyAutoStats {rok}` (w ramach rebrandingu v2)

- **Utworzone pliki**:
  - `src/js/core/year-card.js` — kompletny moduł obliczeniowy i renderer Canvas `1080 × 1350 px` z `YEAR_CARD_CONFIG` i funkcjami `yearCard*`.
- **Zmodyfikowane pliki**:
  - `src/index.html` — przycisk `#year-card-btn` obok Eksportu (desktop + mobile sheet), modal `#year-card-modal`, rejestracja `js/core/year-card.js`.
  - `src/css/rebrand.css` — responsywne style modala karty rocznej (`<canvas>` skalowany CSS-em, bez `<img>` z `blob:`).
  - `src/js/app.js` — kontroler modala (`syncYearCardButton`, `openYearCardModal`, `closeYearCardModal`, `setYearCardPreset`, `renderYearCardModal`, `downloadYearCardPNG`, `shareYearCardPNG`, `copyYearCardPNG`), obsługa `Escape`, odświeżanie przy zmianie języka/motywu.
  - `src/js/i18n.js` — tłumaczenia PL/EN dla karty rocznej i stanów pustych.
  - `tests/test_core.js` — 28 nowych testów jednostkowych dla `yearCard`.
- **Wynik weryfikacji**:
  - `jsc tests/test_core.js`: **143 passed, 0 failed**.
  - `python3 build.py`: zbudowano `dist/myautostats.html` (395 553 B) oraz serwis PL/EN w `dist/`; zweryfikowano `CSP: connect-src 'none'`.
  - Asynchroniczny test Canvas (`yearCardDrawCanvas`) na prawdziwym CSV (`MyToyota export`) dla PL/EN × Dark/Light: **PASS** (zero `NaN`/`Infinity`/`undefined`, zero wycieków prywatności).
  - **Ograniczenie środowiska**: subagent przeglądarkowy zwrócił `WEBVIEW_ISOLATED_WORLD_UNAVAILABLE`, przez co nie wykonano automatycznych zrzutów ekranu ani ręcznego testu DOM/Web Share na urządzeniu mobilnym.

---

## Wpis 2 — 2026-12-02: Zastosowanie poprawek zgodności i wdrożenie produkcyjne na `/myautostats`

- **Zastosowane poprawki (po akceptacji)**:
  1. `src/js/core/year-card.js`: `yearCardFormatNumber` wymusza `useGrouping: 'always'` (PL format `1 420` / `9 029`).
  2. `src/js/core/year-card.js`: `yearCardMaybeDebugLog` (`?cardDebug=1`) zawiera `archetype`, `range` i `preset` bezpośrednio w `console.table`.
  3. `tests/test_core.js`: dopisano 7 nowych asercji dla kryterium `2` (~7 miesięcy + pominięcie niepełnego pierwszego miesiąca) oraz kryteriów `8` i `10` (formatowanie 4- i 5-cyfrowe PL/EN, długie nazwy miesięcy).
- **Weryfikacja końcowa**:
  - `jsc tests/test_core.js`: **150 passed, 0 failed**.
  - `python3 build.py`: zbudowano kompletny `dist/` (`dist/myautostats.html` 395 695 B + serwis PL/EN + `.htaccess`).
  - Wdrożenie przez FTPS (TLS) na `serwer2619583.hosting-home.pl` do katalogu `/myautostats` (47 plików).
  - Weryfikacja produkcyjna `https://myautostats.com/`: serwer zwraca nową wersję (`year-card-modal` w HTML oraz `#E07A3B` w `assets/style.css`).
  - Usunięto tymczasowy skrypt wdrożeniowy zawierający dane logowania FTP.
