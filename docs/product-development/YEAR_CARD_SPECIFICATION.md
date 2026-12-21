# YEAR CARD SPECIFICATION — MyAutoStats Wrapped (`MyAutoStats {rok}`)

Kompletna specyfikacja techniczna i audyt zgodności modułu `src/js/core/year-card.js` z wymaganiami sekcji 5–11 `MASTER PROMPT 02`.

---

## 1. Architektura i przestrzeń nazw

- **Plik źródłowy**: `src/js/core/year-card.js` (automatycznie dołączany do `dist/assets/app.js` i `dist/myautostats.html` przez `build.py`).
- **Namespace**: `window.Roadlytics.yearCard`.
- **Konwencja nazewnicza**: wszystkie funkcje posiadają wspólny prefiks `yearCard*`.
- **Centralna konfiguracja**: wszystkie progi i wymiary znajdują się wyłącznie w jednym obiekcie `YEAR_CARD_CONFIG` na górze pliku:

```js
const YEAR_CARD_CONFIG = {
  canvasWidth: 1080,
  canvasHeight: 1350,
  margin: 64,
  blockGap: 24,
  minTrips: 30,
  minDistKm: 200,
  drivingDayMinKm: 0.5,
  earthCircumferenceKm: 40075,
  monthMinKm: 200,
  monthMinTrips: 10,
  edgeIncompleteDays: 3,
  bestFuelMinDistKm: 15,
  archetypes: {
    nightOwlPct: 20,          // 22:00–04:59 (% tras)
    nightStartHour: 22,
    nightEndHour: 4,
    weekendKmPct: 45,         // sob–nd (% km)
    earlyBirdPct: 25,         // 05:00–07:59 (% tras)
    earlyStartHour: 5,
    earlyEndHour: 7,
    urbanMedianKm: 5,         // mediana < 5 km
    urbanShortDistKm: 10,     // trasy < 10 km
    urbanShortKmPct: 15,      // >= 15% km
    highwayLongDistKm: 50,    // trasy >= 50 km
    highwayLongKmPct: 75,     // >= 75% km
    highwayWeightedSpeed: 60  // LUB ważona prędkość >= 60 km/h
  }
};
```

---

## 2. Przepływ danych i integracja z istniejącymi helperami

1. **Źródłowe obiekty tras**: `appState.stitchedTrips` — te same obiekty, których używają wszystkie zakładki (po deduplikacji `NS.merge.mergeFileRecords` i sklejaniu postojów `NS.stitch.stitchTrips`).
2. **Czas jazdy**: używamy `trip.dms`, które w `src/js/core/stitch.js:88` jest już dokładną sumą rzeczywistego czasu jazdy surowych odcinków (bez przerw `stopMs`).
3. **Czas lokalny**: `trip.fromTime` (parsowany przez `NS.utils.parseDate`). Godzina, dzień tygodnia i data kalendarzowa pochodzą zawsze z lokalnego czasu startu.
4. **Filtrowanie zakresu dat (`yearCardFilterByRange`)**:
   - Aktywny filtr dat = `Boolean(f.dateFrom || f.dateTo || f.years !== null || f.months !== null)`.
   - Ignoruje `distBucket`, `fuelTier`, `dows` oraz `search`.
   - Respektuje `hideShortMoves` (`Ukryj < 0,5 km`) oraz bieżący stan sklejania postojów.
   - Presety:
     - `'year'`: rok najnowszej trasy w bazie (`yearCardGetLatestYear`).
     - `'12m'`: 12 pełnych miesięcy kalendarzowych kończących się na dacie najnowszej trasy.
     - `'active'`: widoczny wyłącznie przy aktywnym filtrze dat.
   - Domyślny wybór: `'active'` (jeśli istnieje filtr dat) → `'year'` → cała baza.

---

## 3. Układ 6 bloków na Canvasie (`1080 × 1350 px`, 4:5)

| Blok | Wysokość bazowa | Zawartość | Zachowanie w stanie pustym |
|---|---|---|---|
| **1. Nagłówek + archetyp** | ~176 px | Dynamiczny tytuł (`MyAutoStats {rok}` / `MyAutoStats · ostatnie 12 mies.` / `MyAutoStats` + podtytuł) + 1 plakietka archetypu | Zawsze widoczny |
| **2. Wielka trójka** | ~326 px | Dystans (liczba całkowita + obwód Ziemi 40 075 km), Ważone spalanie (`0,0 l/100 km`), Czas za kółkiem (`h` + `doby/days`) | Podtytuł Ziemi ukryty dla `< 1%`; brak `dób` dla `< 24 h` |
| **3. Najlepszy vs najgorszy miesiąc** | ~192 px | 2 kafelki (`≥200 km` i `≥10 tras`, pominięte niepełne brzegi `>3` / `<end-3`, remisy: wcześniejszy, rok dodany dla `>12 mies.`) | Ukryty cały blok gdy `< 2` miesiące lub najlepszy = najgorszy; przestrzeń rozdzielana na pozostałe bloki |
| **4. Rekordy** | ~192 px | Najniższe spalanie (`≥15 km` + dystans) i Najdłuższa trasa (dystans + spalanie) | Brak tras `≥15 km` → ukryty kafel spalania, kafel najdłuższej trasy zajmuje pełną szerokość |
| **5. Rytm jazdy** | ~136 px | Pasek `pn–pt` vs `weekend` wg km + najdłuższa seria dni z jazdą (`Date.UTC` — odporność na DST) | Zawsze widoczny |
| **6. Stopka** | ~106 px | 2 linie PL/EN (`≥ 22–24 px`, wysoki kontrast) z zakresem wyłącznie jako miesiące + rok + liczba miesięcy | Zawsze widoczny |

---

## 4. Wyniki audytu zgodności (drobne punkty do doprecyzowania po akceptacji)

Podczas szczegółowego audytu `src/js/core/year-card.js` wobec `MASTER PROMPT 02` wykryto **2 drobne rozbieżności** (do punktowej poprawki po akceptacji):

1. **Grupowanie cyfr w `pl-PL` dla liczb 4-cyfrowych (Sekcja 10)**:
   - Specyfikacja podaje przykład PL: `1 420`.
   - Domyślny `Intl.NumberFormat('pl-PL')` w V8/JavaScriptCore stosuje `useGrouping: 'min2'`, przez co `1420` i `9029` wyświetlają się bez spacji (`9029 km`), a spacja pojawia się dopiero od `10 000`.
   - **Poprawka**: dodać `useGrouping: 'always'` w `yearCardFormatNumber` (dla `pl-PL` daje spójne `1 420` i `9 029`).
2. **Kompletność `console.table` w trybie `?cardDebug=1` (Sekcja 9)**:
   - Specyfikacja wymaga wypisania przez `console.table` również wybranego archetypu i użytego zakresu danych (obecnie są w `console.log` nad tabelą).
   - **Poprawka**: dodać `archetype` i `range` bezpośrednio jako wiersze w `console.table`.
