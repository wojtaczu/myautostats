# IMPLEMENTATION PLAN — MyAutoStats Rebranding & Year Card

Plan wdrożenia podzielony na bezpieczne, niezależnie testowalne etapy. **Implementacja rozpocznie się dopiero po akceptacji koncepcji, Design Systemu i decyzji z `DECISION_LOG.md`.**

---

## 1. Zasady bezpieczeństwa i zerowych regresji

1. **Nie zmieniamy logiki obliczeniowej** w `csv-parser.js`, `merge.js`, `stitch.js`, `stats.js`, `filters.js` (istniejące metryki i testy `tests/test_core.js` muszą przejść w 100%).
2. **Nie luzujemy CSP** w `src/index.html` ani w `build.py` (wersja offline zachowuje `connect-src 'none'`).
3. **Zachowujemy istniejący eksport PNG (`drawSummaryCard`)** bez zmian jego działania; nowa karta roczna powstaje w osobnym, czystym module `src/js/core/year-card.js` z prefiksem `yearCard` i obiektem `YEAR_CARD_CONFIG`.
4. **Naprawiamy wykryte usterki bazowe**:
   - `app.js:1206`: poprawa `NS.db.saveSettings({ hintsEnabled: next })` → `NS.db.saveSetting('hintsEnabled', next)`.
   - `app.js:216`: trwałe zapamiętywanie motywu Light/Dark w IndexedDB (`NS.db.saveSetting('theme', next)`) z poszanowaniem domyślnego trybu.

---

## 2. Etapy wdrożenia (Etap 7 i Etap 8 z Master Prompt)

### Krok 7.1 — Fundament Design Systemu i tokeny (`theme.css`, `components.css`, `blog.css`)
- Aktualizacja zmiennych w `src/css/theme.css` (paleta *Carbon Instrument* Dark + *Alabaster Paper* Light, kolory semantyczne, 5-stopniowa skala heatmapy).
- Usunięcie fontu `Bebas Neue` z `src/index.html` i `build.py` (zostają `DM Sans` + `JetBrains Mono` z pełnymi polskimi znakami).
- Refaktoryzacja `src/css/components.css`: usunięcie gradientów tła/tytułów, płaskie powierzchnie z `1px solid/dashed`, nowa hierarchia przycisków, `:focus-visible`, `@media (prefers-reduced-motion: reduce)`.
- Synchronizacja `src/css/blog.css` oraz `OG_COVER_SVG` / `FAVICON_DATA_URI` w `build.py` z nową identyfikacją wizualną.

### Krok 7.2 — Nawigacja, Topbar i Mobile-First UX (`index.html`, `app.js`, `components.css`)
- Przebudowa desktopowego topbara do czystego, jednorzędowego paska: Logo + 4 zakładki (`<button role="tab">`) + `MyAutoStats {rok}` + `+ CSV` + `Eksport` + kompaktowe menu ustawień (Motyw, PL/EN, Ukryj adresy, Dymki, Pomoc, Usuń CSV).
- Przywrócenie i dopracowanie `.mobile-bottom-nav` (4 zakładki kciukowe na dole ekranu, `safe-area-inset-bottom`, odchudzony topbar mobilny do 52px).
- Dodanie obsługi `Escape` i fokusu w modalach (`#help-modal`, `#year-card-modal`).
- Dodanie responsywnego widoku kartowego dla tabeli przejazdów na ekranach `≤ 600px`.

### Krok 7.3 — System ikon SVG i odświeżenie widoków (`ui-helpers.js`, `overview.js`, `trips.js`, `analytics.js`, `compare.js`)
- Wprowadzenie lekkiego rejestru ikon SVG `NS.ui.ICONS` i zastąpienie wszystkich emoji w widokach (sezony, rekordy, karty tras, toasty).
- Modernizacja wizualizacji (Faza 1 z `VISUALIZATION_PLAN.md`):
  - Czysty SVG Arc Gauge dla ważonego spalania + mini-sparkline w KPI.
  - Threshold Target Bar (linia średniej ważonej) i wyróżnienie szczytu w `#mbars`.
  - Crosshair Tooltip (mysz + dotyk) i subtelne rysowanie linii w `#fueltrend-svg`.
  - 5-stopniowa dyskretna skala w `#heatmap` i `#calheat` + dotykowe tooltipy w `ui-helpers.js`.
  - Podniesienie rozmiarów fontów w `makeRouteCardSvg` (`≥ 10px`).

### Krok 7.4 — Nowa funkcja MUST HAVE: Roczna karta PNG `MyAutoStats {rok}` (`src/js/core/year-card.js`, `index.html`, `app.js`, `i18n.js`, `build.py`)
- Utworzenie `src/js/core/year-card.js` (dodanego do `BUILD:JS` w `src/index.html` i listy skryptów w `build.py`):
  - `YEAR_CARD_CONFIG` na górze pliku ze wszystkimi progami z sekcji `## 5` i `## 4` (bez modyfikacji progów startowych).
  - `yearCardGetDefaultRange`, `yearCardFilterByDateRange` (z ignorowaniem filtrów dystansu/spalania/dnia tygodnia, z poszanowaniem `hideShortMoves` i sklejania postojów).
  - `yearCardComputeData` (wszystkie definicje z `## 2`, prywatność z `## 3`, brak dat/adresów/miast, seria dni przez `Date.UTC(y, m, d) / 86400000`, kwalifikacja miesięcy z pomijaniem niepełnych brzegów, archetypy wg kolejności z `## 5`, `?cardDebug=1` z `console.table`).
  - `yearCardFormat*` (`Intl.NumberFormat`, `Intl.DateTimeFormat`, odmiana `doba/doby/dób`, `dzień/dni`, EN `day/days`, ochrona przed `NaN`/`Infinity`/`undefined`).
  - `yearCardDrawCanvas` (`1080 × 1350 px`, oczekiwanie na `document.fonts.ready`, `measureText` auto-fit/truncation, płaskie kolory bez subtelnych gradientów i linii `<2px`, dynamiczny reflow przy ukrytym bloku miesięcy lub rekordu spalania).
- Integracja UI w `app.js` i `index.html`:
  - Przycisk `MyAutoStats {rok}` obok Eksportu (desktop + mobile, także w Demo).
  - Modal `#year-card-modal` z `<canvas>` skalowanym CSS-em, przełącznikiem presetów (`{rok}` / `Ostatnie 12 mies.` / `Aktywny filtr`), komunikatem `<30` tras / `<200 km`, przyciskami `Pobierz PNG` (`canvas.toBlob` + `revokeObjectURL`), `Udostępnij` (Web Share API, ukrywany gdy niedostępne) oraz `Zamknij`.
- Dodanie testów jednostkowych `yearCard*` w `tests/test_core.js` (odmiana, DST seria dni, brzegowe miesiące, archetypy, prywatność).

### Krok 7.5 — Build i weryfikacja końcowa (Etap 8 — QA)
- Przebudowanie `dist/` przez `python3 build.py`.
- Uruchomienie testów jednostkowych (`tests/test_core.js`) na lokalnych plikach CSV (wykluczonych z repozytorium).
- Audyt w przeglądarce (desktop `1440px`, tablet `768px`, mobile `375px`) w obu motywach (Dark/Light) i obu językach (PL/EN):
  - Zero błędów w konsoli.
  - Weryfikacja wszystkich 12 kryteriów akceptacji z sekcji `## 8` (`1a`, `1b`, `2`–`12`).
  - Weryfikacja braku regresji we wszystkich 4 zakładkach, filtrach, sklejaniu, porównywarce i 5 dotychczasowych eksportach.

---

## 3. Lista ryzyk technicznych i mitygacja

| Ryzyko | Prawdopodobieństwo | Wpływ | Mitygacja |
|---|---|---|---|
| **Nakładające się pliki CSV a podwójne liczenie w karcie rocznej** | Średnie | Wysoki | Karta roczna operuje wyłącznie na `appState.stitchedTrips` (już po `mergeFileRecords` deduplikującym po `fromMs_toMs` i po `stitchTrips`), nigdy na surowych wierszach z osobnych plików. |
| **Brak fontów Google w trybie 100% offline na Canvasie** | Średnie | Średni | Oczekiwanie na `document.fonts.ready` z bezpiecznym timeoutem + systemowy fallback (`system-ui`, `ui-monospace`) + obowiązkowe `measureText` dopasowujące szerokość każdego napisu. |
| **Kompresja Facebooka psująca kartę PNG** | Wysokie | Średni | Płaskie, pełne kolory tła, kontrast `≥ 7:1` dla głównych liczb, obramowania `≥ 2px`, brak subtelnych gradientów, teksty `≥ 22px`. |
| **Zmiana czasu (DST) przerywająca lub dublująca serię dni** | Średnie | Wysoki | Liczenie numeru dnia kalendarzowego wyłącznie przez `Math.floor(Date.UTC(y, m, d) / 86400000)` z lokalnych składowych daty `fromTime` — 100% odporne na 23- i 25-godzinne doby. |
| **Niespójność między `src/index.html` a `build.py` (tryb multipage vs single-file)** | Średnie | Wysoki | Wszystkie nowe skrypty (`year-card.js`) dopisywane synchronicznie w `src/index.html` i w `build.py`; po każdej zmianie test obu wyjść (`dist/index.html` i `dist/myautostats.html`). |
| **Niedostępność `node` w środowisku sandboxowym** | Niskie (lokalne) | Niski | Podczas audytu `node` nie był w domyślnym PATH sandboxa — do uruchamiania `tests/test_core.js` sprawdzimy ścieżkę do Node/NVM lub zweryfikujemy logikę w przeglądarce / Pythonie. |
