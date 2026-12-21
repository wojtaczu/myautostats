# YEAR CARD TEST PLAN — MyAutoStats Wrapped

Plan testów obejmujący wszystkie **12 kryteriów akceptacji** z sekcji 12 `MASTER PROMPT 02`, z uczciwym rozróżnieniem na testy już zweryfikowane automatycznie oraz przypadki wymagające ręcznej weryfikacji w przeglądarce / na smartfonie.

---

## Macierz weryfikacji 12 kryteriów akceptacji

| Kryterium | Opis przypadku testowego | Status | Jak zweryfikowano / Co pozostało |
|---|---|---|---|
| **1a** | Zakres w jednym roku kalendarzowym (`1.01–2.12.2026`): tytuł `MyAutoStats 2026`, stopka `sty–gru 2026 (12 mies.)`, przycisk z rokiem `2026`, grudzień pominięty w sekcji miesięcy jako niepełny brzeg. | `TESTED` (logika) | Zweryfikowane w `tests/test_core.js` (pkt `12.2`): `title`, `monthCount === 12`, grudzień (3,1 l/100) pominięty, czerwiec (4,2) wygrywa. |
| **1b** | Zakres dwuletni (`sty 2026 – sty 2027`): preset `{rok}` = rok najnowszej trasy (`2027`), dostępny `Ostatnie 12 mies.`, prawidłowy tytuł, nazwy miesięcy z rokiem, brak podwójnego liczenia z nakładających się plików. | `TESTED` (logika) | Zweryfikowane w `tests/test_core.js` (pkt `12.3`) + testy deduplikacji `mergeFileRecords` na nakładających się plikach CSV. |
| **2** | Dane z ~7 miesięcy (np. start po 3. dniu pierwszego miesiąca): stopka `(7 mies.)`, pierwszy niepełny miesiąc pominięty w sekcji miesięcy. | `IN PROGRESS` | Logika `skipFirstMonth = minTime.getDate() > 3` zaimplementowana; **dodać dedykowany test jednostkowy w `tests/test_core.js`** dla danych ~7-miesięcznych z niepełnym pierwszym miesiącem. |
| **3** | Jeden miesiąc danych: sekcja miesięcy ukryta, brak pustej dziury w układzie (reflow). | `TESTED` (logika) / `BLOCKED` (wizualnie) | `bestMonth === null && worstMonth === null` zaliczone w `tests/test_core.js` (`12.4`); reflow wizualny do potwierdzenia w przeglądarce. |
| **4** | Brak tras `≥ 15 km`: kafel najniższego spalania ukryty, kafel najdłuższej trasy zostaje (na pełnej szerokości). | `TESTED` (logika) | Zweryfikowane w `tests/test_core.js` (`12.5`). |
| **5** | `< 30` tras LUB `< 200 km`: komunikat PL/EN zamiast karty. | `TESTED` (logika) | Zweryfikowane w `tests/test_core.js` (`12.6`) dla obu warunków niezależnie. |
| **6** | Seria dni przez zmianę czasu DST (ostatnia niedziela marca i października): brak przerwania i brak dublowania dni. | `TESTED` | Zweryfikowane w `tests/test_core.js` (`12.7`) przez `Date.UTC(y, m, d) / 86400000`. |
| **7** | Sklejanie ON/OFF + aktywne filtry dystansu, spalania i dnia tygodnia: karta nie zmienia się od tych filtrów; sklejanie może zmieniać liczbę tras. | `TESTED` | Zweryfikowane w `tests/test_core.js` (`12.8`). |
| **8** | `PL/EN × jasny/ciemny`: teksty mieszczą się w marginesach, dystans pięciocyfrowy (np. `24 850 km`), długie nazwy miesięcy (`Październik 2026`, `September 2026`). | `IN PROGRESS` | Przetestowano bezbłędny render na mock Canvasie dla 4 kombinacji PL/EN × Dark/Light; dodać test dla dystansu 5-cyfrowego oraz zweryfikować optycznie w prawdziwej przeglądarce. |
| **9** | Tryb Demo: przycisk działa, karta się generuje, brak ujawnienia jakichkolwiek danych użytkownika. | `IMPLEMENTED` | `loadDemoData()` nadpisuje `appState.files` wyłącznie syntetycznym CSV i wywołuje `recomputeAll(true)` → `syncYearCardButton()`; do kliknięcia w przeglądarce. |
| **10** | Odmiana: `1, 2, 5, 12, 22, 25 dób`, `1 dzień / 2 dni`; `Aktywny filtr` ukryty bez filtra dat. | `TESTED` | Wszystkie 8 przypadków odmiany oraz `yearCardHasActiveDateFilter === false` zaliczone w `tests/test_core.js` (`12.1`, `12.8`). |
| **11** | Prywatność: brak adresów, miast, dat serii/rekordów, ekstremów godzinowych i VIN na karcie oraz w nazwie pliku. | `TESTED` | Zweryfikowano asercją regex na wszystkich wyrenderowanych stringach Canvasu dla prawdziwego eksportu MyToyota CSV. |
| **12** | Brak regresji: istniejące zakładki, filtry, statystyki i 5 dotychczasowych eksportów działają bez zmian. | `TESTED` (logika) | Wszystkie 115 pierwotnych testów w `tests/test_core.js` przechodzi bez modyfikacji (razem 143/143). |

---

## Testy manualne do wykonania w przeglądarce / na telefonie

1. Otworzyć `dist/myautostats.html` (tryb offline, `file://`) oraz `http://127.0.0.1:8765/` w Chrome/Safari.
2. Sprawdzić brak błędów w DevTools Console (w tym kliknięcie przycisku Dymków i Motywu).
3. Sprawdzić `?cardDebug=1` w URL i obecność `console.table` w konsoli, a bez parametru — brak logów.
4. Na iPhone (iOS Safari) / Android (Chrome) w kontekście HTTPS sprawdzić działanie natywnego przycisku `Udostępnij` (`navigator.share({ files })`) — w szczególności udostępnienie PNG do aplikacji Facebook.
