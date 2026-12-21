# TECHNICAL DECISIONS & PRODUCT ROADMAP — MyAutoStats

## 1. Decyzje techniczne (Wrapped & Architektura)

| ID | Decyzja | Uzasadnienie | Status |
|---|---|---|---|
| `TD-01` | Wydzielenie logiki karty rocznej do `src/js/core/year-card.js` z prefiksem `yearCard*` i obiektem `YEAR_CARD_CONFIG`. | Utrzymuje modularność `Roadlytics`, nie dotyka istniejącego `export.js` (`drawSummaryCard`), pozwala łatwo kalibrować progi w jednym miejscu i pisać czyste testy jednostkowe w `tests/test_core.js`. | `IMPLEMENTED` |
| `TD-02` | Wykorzystanie `trip.dms` ze sklejonych tras (`stitch.js`) jako rzeczywistego czasu jazdy. | Audyt `src/js/core/stitch.js:88` potwierdził, że `dms` już sumuje wyłącznie czas jazdy surowych odcinków (przerwy są osobno w `stopMs`). Zero duplikacji logiki. | `TESTED` |
| `TD-03` | Własny helper `yearCardRoundedRect` (z `lineWidth >= 2`) zamiast modyfikacji `export.js`. | `export.js` nie eksportuje swoich wewnętrznych helperów Canvas na `NS.exp` i używa `lineWidth = 1` (za cienkie dla kompresji FB). Pozostawienie `export.js` bez zmian eliminuje ryzyko regresji dotychczasowego eksportu PNG. | `IMPLEMENTED` |
| `TD-04` | Wymuszenie `useGrouping: 'always'` w `yearCardFormatNumber` dla `pl-PL`. | Domyślny `Intl.NumberFormat('pl-PL')` pomija spację w liczbach 4-cyfrowych (`9029`), podczas gdy specyfikacja (Sekcja 10) wskazuje `1 420`. Punktowa poprawka do wdrożenia po akceptacji. | `ANALYZED` |
| `TD-05` | Przeniesienie `archetype` i `range` bezpośrednio do `console.table` w trybie `?cardDebug=1`. | Pełna, literalna zgodność z Sekcją 9 specyfikacji. Punktowa poprawka do wdrożenia po akceptacji. | `ANALYZED` |
| `TD-06` | Przycisk `Kopiuj obraz` (`ClipboardItem`) w modalu karty rocznej obok `Pobierz PNG` i `Udostępnij`. | Na desktopie (gdzie Web Share API z plikami jest niedostępne) umożliwia wklejenie karty `Ctrl+V` w grupie FB, na X lub w mailu. Ukrywany automatycznie, gdy przeglądarka nie wspiera `ClipboardItem`. Do potwierdzenia przez właściciela produktu (czy zostawić w MVP, czy ograniczyć modal wyłącznie do `Pobierz PNG` + `Udostępnij` + `Zamknij`). | `IMPLEMENTED` (do akceptacji) |

---

## 2. Propozycje dalszego rozwoju produktu (Sekcja 14 — IDEAS TO EVALUATE)

Poniższe propozycje zostały ocenione pod kątem wartości dla kierowcy, zgodności z lokalną architekturą (`connect-src 'none'`) oraz pracochłonności. **Żadna z nich nie zostanie zaimplementowana bez Twojej akceptacji.**

| Priorytet | Obszar | Konkretna propozycja | Wartość dla użytkownika | Zgodność z lokalnym CSP / nakład |
|---|---|---|---|---|
| **Wysoki** | **Porównywanie lat** (`PD-F02`) | **YoY Ghost Overlay** na wykresie miesięcznym (przerywany kontur poprzedniego roku pod słupkami bieżącego) + szybki widok „2025 vs 2026". | Kierowcy z >12 mies. danych natychmiast widzą, czy zima/lato były bardziej ekonomiczne niż rok wcześniej. | 100% lokalnie · Niski/średni nakład |
| **Wysoki** | **Rozszerzenie Wrapped** (`PD-F01`) | Przełącznik proporcji w modalu karty rocznej: **`4:5 Post (1080×1350)`** vs **`9:16 Relacja / Rolka (1080×1920)`**. | Jedno kliknięcie daje gotową kartę pionową na Instagram/Facebook Stories i tło Rolki bez backendu. | 100% lokalnie · Niski nakład |
| **Średni** | **Kalkulator kosztu paliwa** (`PD-F05`) | Opcjonalne pole „Średnia cena litra paliwa (PLN/EUR)" (zapisywane lokalnie w IndexedDB) pokazujące szacowany koszt roczny/miesięczny oraz koszt 100 km obok litrów. | Przekłada abstrakcyjne litry i `l/100 km` na konkretne pieniądze w portfelu. | 100% lokalnie · Niski nakład |
| **Średni** | **Wizualizacje analityczne** (`PD-F04`) | **Scatter + Trendline** (Dystans vs Spalanie na `<canvas>`) w zakładce Analizy + **Spotlight Multi-Line** w Porównywarce plików. | Wizualnie dowodzi wpływu krótkich tras na zimnym silniku na spalanie hybrydy. | 100% lokalnie · Średni nakład |
| **Średni** | **Porównywanie miesięcy** (`PD-F03`) | Szybki selektor w zakładce Analizy lub Pliki: „Porównaj 2 dowolne miesiące" (np. Styczeń 2025 vs Styczeń 2026 — dystans, spalanie, udział tras `<5 km`). | Rozwiązuje najczęstsze pytanie kierowców hybryd („dlaczego w tym miesiącu spalił więcej?"). | 100% lokalnie · Niski nakład |
| **Niski** | **Personalizowane karty** (`PD-F06`) | Dodatkowe warianty kart PNG (np. *Karta Sezonu: Zima vs Lato* lub *Karta Miesiąca*). | Dobre na okresy przejściowe (marzec/październik), gdy użytkownik nie ma jeszcze pełnego roku danych. | 100% lokalnie · Średni nakład |
| **Niski** | **Obsługa innych marek CSV** | Adaptery parsera dla eksportów z innych aplikacji (np. Volvo — w repozytorium znajduje się już próbka `volvo-rejestr_przejazdow_2024.csv`!). | Poszerza rynek MyAutoStats daleko poza właścicieli Toyoty/Lexusa. | 100% lokalnie · Średni nakład |
