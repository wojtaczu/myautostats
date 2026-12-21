# MASTER REQUIREMENTS — MyAutoStats Product Development (Prompt 02)

Kompletny rejestr wymagań z `notatki.txt` oraz `MASTER PROMPT 02`. Żadne wymaganie nie zostało usunięte ani uproszczone.

**Dozwolone statusy**: `NOT ANALYZED` · `ANALYZED` · `APPROVED` · `IN PROGRESS` · `IMPLEMENTED` · `TESTED` · `BLOCKED` · `DEFERRED`

---

## 1. MUST HAVE — MyAutoStats Wrapped (`MyAutoStats {rok}`)

| ID | Sekcja | Wymaganie | Status | Uwagi z audytu |
|---|---|---|---|---|
| `PD-001` | 5.1 | Przycisk `MyAutoStats {rok}` w głównym pasku obok Eksportu, działający także w trybie Demo, z dynamicznym rokiem najnowszej trasy w bazie. | `IMPLEMENTED` | Zaimplementowane w `src/index.html` i `src/js/app.js`; wymaga wizualnej weryfikacji w przeglądarce. |
| `PD-002` | 5.1 | Modal z podglądem `<canvas>` skalowanym CSS-em (bez `<img>` z `blob:`), wyborem zakresu oraz przyciskami `Pobierz PNG`, `Udostępnij`, `Zamknij`. | `IMPLEMENTED` | W `src/index.html` + `src/css/rebrand.css` (dodano opcjonalny `Kopiuj obraz` do decyzji w `TECHNICAL_DECISIONS.md`). |
| `PD-003` | 5.1 | Presety zakresu: `{rok}`, `Ostatnie 12 mies.`, `Aktywny filtr` (tylko gdy aktywny filtr dat). Domyślny wybór: aktywny filtr dat → `{rok}` → cały zakres bazy. | `TESTED` | Pokryte testami w `tests/test_core.js`. |
| `PD-004` | 5.1 | Filtry dat: presety (`Wszystko`/`30d`/`90d`/`Ten rok`), `Od–Do`, `Rok/Miesiąc`. Ignorowanie filtrów dystansu, spalania i dnia tygodnia; zachowanie `Ukryj < 0,5 km` i sklejania postojów. | `TESTED` | Pokryte testami w `tests/test_core.js` (pkt 12.8). |
| `PD-005` | 5.2 | Minimum danych: `< 30` tras LUB `< 200 km` → komunikat PL/EN w modalu zamiast karty. | `TESTED` | Pokryte testami (pkt 12.6) oraz i18n PL/EN. |
| `PD-006` | 5.3 | 100% lokalnie, zgodność z `CSP: connect-src 'none'`, brak zewnętrznych bibliotek, fontów i zapytań, nienaruszony dotychczasowy eksport PNG. | `TESTED` | Zweryfikowano w `dist/myautostats.html` i `tests/test_core.js`. |
| `PD-007` | 5.3 | Pobieranie przez `canvas.toBlob` + tymczasowy URL + `<a download>` + `URL.revokeObjectURL`; nazwa `myautostats-{rok lub zakres}.png` bez danych osobowych. | `IMPLEMENTED` | Zaimplementowane w `app.js:downloadYearCardPNG`. |
| `PD-008` | 5.3 | Udostępnianie przez Web Share API `navigator.canShare({ files })`; ukrycie przycisku, gdy niedostępne. | `IMPLEMENTED` | Zaimplementowane w `app.js:canUseWebSharePng` / `shareYearCardPNG`; wymaga testu na fizycznym smartfonie. |
| `PD-009` | 6 | Definicje: Trasa (po sklejaniu), Czas jazdy (suma surowych odcinków bez przerw — `trip.dms`), Czas lokalny (`fromTime`), Dzień z jazdą (`≥0,5 km`), Ważone spalanie (`ΣL/Σkm×100`), Ważona prędkość (`Σkm/Σh`). | `TESTED` | Zweryfikowane w `year-card.js` i `tests/test_core.js`. |
| `PD-010` | 7 | Prywatność (wymuszona, bez przełącznika): brak adresów, ulic, kodów, VIN, miast, dat przy seriach/rekordach, ekstremów godzinowych, postojów/dni w garażu; stopka wyłącznie miesiące i rok; brak zmian w „Ukryj adresy". | `TESTED` | Zweryfikowane testem Canvas na prawdziwym CSV w PL/EN × Dark/Light. |
| `PD-011` | 8 | Canvas `1080 × 1350 px` (4:5), jawne `width/height` niezależnie od `devicePixelRatio`, marginesy `≥ 60 px`, dokładnie 6 bloków. | `TESTED` | `1080 × 1350`, margines `64 px`, 6 bloków. |
| `PD-012` | 8 (Blok 1) | Nagłówek z dynamicznym tytułem (`MyAutoStats {rok}` / `ostatnie 12 mies.` / `MyAutoStats` + podtytuł) + 1 plakietka archetypu. | `TESTED` | Pokryte testami `12.2` i `12.3`. |
| `PD-013` | 8 (Blok 2) | Wielka trójka: dystans całkowity + obwód Ziemi (`40 075 km`, `<1%` brak, `1–99%`, `≥100%`), ważone spalanie (1 miejsce po przecinku), czas za kółkiem (`≥24h` z odmianą `doba`, `<24h` tylko `h`). | `TESTED` | **Uwaga z audytu**: dla 4-cyfrowych liczb w PL (`9029`) `Intl.NumberFormat('pl-PL')` domyślnie pomija spację; zaplanowana poprawka `useGrouping: 'always'` dla formatu `1 420`. |
| `PD-014` | 8 (Blok 3) | Najlepszy vs najgorszy miesiąc (`≥200 km` i `≥10 tras`, pomijanie niepełnych miesięcy brzegowych `>3` / `<end-3`, remisy: wcześniejszy, ukrycie przy `<2` lub równym, `Intl.DateTimeFormat`, wielka litera w PL, rok przy zakresie `>12 mies.`). | `TESTED` | Pokryte testami `12.2`, `12.3`, `12.4`. |
| `PD-015` | 8 (Blok 4) | Rekordy: Najniższe spalanie (`≥15 km`, z dystansem, ukryty gdy brak) + Najdłuższa trasa (dystans + spalanie, bez miejsc i dat). | `TESTED` | Pokryte testami `12.5` i testem prawdziwego CSV. |
| `PD-016` | 8 (Blok 5) | Rytm jazdy: pasek `pn–pt` vs `weekend` wg km + najdłuższa seria dni z jazdą liczona przez `Date.UTC(r,m,d)/86400000` (odporność na DST, bez dat). | `TESTED` | Pokryte testem DST (`12.7`). |
| `PD-017` | 8 (Blok 6) | Stopka `≥22–24 px`, wysoki kontrast, 2 dokładne linie PL/EN + format zakresu ze skrótami `Intl` i liczbą miesięcy włącznie. | `TESTED` | Zweryfikowane na prawdziwym CSV w PL/EN. |
| `PD-018` | 9 | 6 archetypów w `YEAR_CARD_CONFIG` w dokładnej kolejności i bez zmiany progów startowych. | `TESTED` | Pokryte testem `12.9`. |
| `PD-019` | 9 | Tryb debug `?cardDebug=1` wypisujący wszystkie 10 pól przez `console.table` (bez parametru cisza). | `IN PROGRESS` | **Uwaga z audytu**: dodać `wybranyArchetyp` i `uzytyZakres` bezpośrednio do tabeli `console.table` (obecnie są w `console.log`). |
| `PD-020` | 10 | Formatowanie `Intl.NumberFormat` (PL `4,4` / `1 420`, EN `4.4` / `1,420`), odmiana `doba/doby/dób`, `dzień/dni`, `day/days`, zero `NaN`/`Infinity`/`undefined`. | `IN PROGRESS` | Odmiana i `NaN`-guard zaliczone; drobna poprawka `useGrouping: 'always'` dla 4-cyfrowych liczb w PL (`1 420`). |
| `PD-021` | 11 | Canvas: `document.fonts.ready`, krój z aplikacji, `measureText` (zmniejszanie/skracanie `…`), min. `22 px` / etykiety `≥28 px` / liczby `96–120 px`, pełne kolory bez subtelnych gradientów i linii `<2 px`, dynamiczny reflow przy ukrytych blokach. | `IMPLEMENTED` | Zaimplementowane; do wizualnego potwierdzenia w przeglądarce po naprawie/otwarciu lokalnym. |
| `PD-022` | 12 | Wszystkie 12 kryteriów akceptacji (`1a`, `1b`, `2`–`12`). | `IN PROGRESS` | 10/12 potwierdzonych automatycznie w `jsc`; przypadki wizualne (rendering fontów, Demo UI, Web Share na telefonie) oznaczone w `YEAR_CARD_TEST_PLAN.md`. |

---

## 2. IDEAS TO EVALUATE — Rozwój udostępniania w mediach społecznościowych (Sekcja 13)

| ID | Opcja | Status | Dokument docelowy |
|---|---|---|---|
| `PD-S01` | Facebook Post | `ANALYZED` | `SOCIAL_SHARING_ANALYSIS.md` |
| `PD-S02` | Facebook Reel | `ANALYZED` | `SOCIAL_SHARING_ANALYSIS.md` |
| `PD-S03` | Instagram Post | `ANALYZED` | `SOCIAL_SHARING_ANALYSIS.md` |
| `PD-S04` | Instagram Reel | `ANALYZED` | `SOCIAL_SHARING_ANALYSIS.md` |
| `PD-S05` | Post na X | `ANALYZED` | `SOCIAL_SHARING_ANALYSIS.md` |
| `PD-S06` | Wysyłka zrzutu ekranu przez e-mail | `ANALYZED` | `SOCIAL_SHARING_ANALYSIS.md` |

---

## 3. IDEAS TO EVALUATE — Dalszy rozwój produktu (Sekcja 14)

| ID | Obszar rozwoju | Status | Dokument docelowy |
|---|---|---|---|
| `PD-F01` | Rozszerzenia rocznych podsumowań (format `9:16` Stories/Reels, wybór motywu karty niezależnie od UI) | `ANALYZED` | `SOCIAL_SHARING_ANALYSIS.md`, `TECHNICAL_DECISIONS.md` |
| `PD-F02` | Porównywanie lat (`YoY Ghost Overlay` na wykresie miesięcznym + karta porównawcza Rok A vs Rok B) | `ANALYZED` | `TECHNICAL_DECISIONS.md` |
| `PD-F03` | Porównywanie miesięcy (np. Styczeń 2025 vs Styczeń 2026) | `ANALYZED` | `TECHNICAL_DECISIONS.md` |
| `PD-F04` | Dodatkowe wizualizacje (`Scatter + Trendline` dystans vs spalanie, `Spotlight Multi-Line`) | `ANALYZED` | `TECHNICAL_DECISIONS.md` |
| `PD-F05` | Historia użytkowania samochodu i profil sezonowy (np. raport kosztu paliwa z własną ceną za litr) | `ANALYZED` | `TECHNICAL_DECISIONS.md` |
| `PD-F06` | Personalizowane karty statystyk (np. Karta Sezonu Zima vs Lato, Karta Miesiąca) | `ANALYZED` | `TECHNICAL_DECISIONS.md` |
