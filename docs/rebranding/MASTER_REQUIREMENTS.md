# MASTER REQUIREMENTS — MyAutoStats Rebranding

Dokument referencyjny zawierający **100% punktów, wymagań, pomysłów i linków** z pliku źródłowego `notatki.txt` oraz wymagań nadrzędnych projektu. Żaden punkt nie został usunięty ani uproszczony.

Każdy punkt ma unikalny identyfikator (`REQ-*`) oraz status realizacji.

---

## 1. MUST HAVE (oznaczone `##` w `notatki.txt`)

Główna nowa funkcjonalność obowiązkowa: **Generowanie rocznej karty podsumowania PNG „MyAutoStats {rok}"** w stylu Wrapped, zoptymalizowanej pod udostępnianie w grupach na Facebooku (głównie z telefonu).

### Sekcja `## 0` — Kontekst i sposób pracy
| ID | Wymaganie | Status | Dokument docelowy |
|---|---|---|---|
| `REQ-M01` | Analiza istniejącego kodu przed zmianami: model danych tras, sklejanie postojów (`stitch.js`), ważone spalanie (`stats.js`), filtry (`filters.js`), eksport PNG (`export.js`), PL/EN (`i18n.js`), motyw, konwersja czasu lokalnego (`utils.js`). Używać istniejących helperów zamiast dublować logikę. | Zrealizowane (audyt) | `UX_AUDIT.md`, `IMPLEMENTATION_PLAN.md` |
| `REQ-M02` | Zmiany punktowe; nie przepisywać pliku od nowa, nie psuć zakładek, filtrów, eksportów ani istniejących metryk. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M03` | Wspólny prefiks `yearCard` dla nowych funkcji; wszystkie progi w jednym obiekcie `YEAR_CARD_CONFIG` na górze nowego kodu. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M04` | Na końcu implementacji podać: listę zmienionych miejsc, przyjęte założenia (w tym definicję „zakresu dat"), wyniki weryfikacji wg sekcji 8 oraz listę rzeczy niemożliwych do sprawdzenia. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |

### Sekcja `## 1` — Wejście, zakres, modal
| ID | Wymaganie | Status | Dokument docelowy |
|---|---|---|---|
| `REQ-M05` | Przycisk `MyAutoStats {rok}` w głównym pasku obok Eksportu (również w trybie Demo), gdzie `{rok}` = rok najnowszej trasy w bazie (dynamicznie, nie na stałe). | Zaplanowane | `COMPONENT_INVENTORY.md`, `IMPLEMENTATION_PLAN.md` |
| `REQ-M06` | Modal z: podglądem karty rysowanym na `<canvas>` i skalowanym CSS-em (bez `<img>` z `blob:`), wyborem zakresu oraz przyciskami `Pobierz PNG`, `Udostępnij`, `Zamknij`. | Zaplanowane | `COMPONENT_INVENTORY.md` |
| `REQ-M07` | Presety zakresu: `{rok}`, `Ostatnie 12 mies.`, `Aktywny filtr` (widoczny tylko gdy aktywny filtr dat). Domyślny wybór: aktywny filtr dat → `{rok}` (jeśli istnieje w bazie) → cały zakres bazy. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M08` | Definicja „zakresu dat": presety (`Wszystko` / `30 dni` / `90 dni` / `Ten rok`), pola `Od–Do`, wybór `Rok/Miesiąc`. Ignorować filtry dystansu, spalania i dnia tygodnia (oraz wyszukiwanie tekstowe — do potwierdzenia w `DECISION_LOG.md`). Ustawienia `Ukryj < 0,5 km` i sklejania postojów obowiązują wg bieżącego stanu aplikacji. | Zaplanowane | `DECISION_LOG.md`, `IMPLEMENTATION_PLAN.md` |
| `REQ-M09` | Minimum danych: `< 30` tras LUB `< 200 km` w zakresie → w modalu komunikat (PL/EN) zamiast karty. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M10` | 100% lokalnie zgodnie z `CSP: connect-src 'none'`. Zakaz luzowania CSP, zakaz zewnętrznych fontów, bibliotek i zapytań sieciowych. Wykorzystać przydatne helpery z istniejącego eksportu PNG, nie zmieniając jego działania. | Zaplanowane | `DESIGN_SYSTEM.md`, `IMPLEMENTATION_PLAN.md` |
| `REQ-M11` | Pełna obsługa PL/EN wg języka aplikacji oraz motywu ciemnego/jasnego wg motywu aplikacji. | Zaplanowane | `DESIGN_SYSTEM.md` |
| `REQ-M12` | Pobieranie: `canvas.toBlob` + tymczasowy Object URL + `<a download>`, natychmiastowe zwolnienie URL (`URL.revokeObjectURL`). Nazwa pliku: `myautostats-{rok lub zakres}.png`, bez danych osobowych. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M13` | Przycisk `Udostępnij`: Web Share API z plikiem PNG (`navigator.canShare({ files })`). Jeśli niedostępne — ukryć przycisk. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |

### Sekcja `## 2` — Definicje obliczeniowe
| ID | Wymaganie | Status | Dokument docelowy |
|---|---|---|---|
| `REQ-M14` | **Trasa** = trasa po sklejaniu postojów wg bieżącego ustawienia aplikacji. Na trasach liczone są: mediany, progi dystansu (`<10 km`, `≥15 km`, `≥50 km`), rekordy i godziny startu. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M15` | **Czas jazdy** = suma rzeczywistego czasu jazdy z surowych odcinków (bez przerw w sklejonych trasach). Uwaga z audytu: `trip.dms` w `stitch.js` już sumuje `seg.dms` (rzeczywisty czas jazdy bez przerw!). | Zweryfikowane w kodzie | `UX_AUDIT.md`, `IMPLEMENTATION_PLAN.md` |
| `REQ-M16` | **Czas lokalny**: ta sama konwersja co reszta aplikacji; godzina startu, dzień tygodnia i data z lokalnego czasu startu trasy (`fromTime`); trasa należy do dnia, w którym się zaczęła. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M17` | **Dzień z jazdą** = lokalna data (`RRRR-MM-DD`) z co najmniej jedną trasą `≥ 0,5 km`. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M18` | **Ważone spalanie** = `Σ litrów / Σ km × 100` (nigdy średnia arytmetyczna z tras). | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M19` | **Ważona prędkość** = `Σ km / Σ czasu jazdy` (km/h). | Zaplanowane | `IMPLEMENTATION_PLAN.md` |

### Sekcja `## 3` — Prywatność (wymuszona, bez przełącznika)
| ID | Wymaganie | Status | Dokument docelowy |
|---|---|---|---|
| `REQ-M20` | Brak adresów, ulic, kodów pocztowych, numerów VIN oraz nazw miast na karcie. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M21` | Brak dat przy seriach, rekordach i ekstremach; brak „najdłuższego postoju / dni w garażu"; brak ekstremów godzinowych (najwcześniejszy wyjazd / najpóźniejszy powrót). | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M22` | Zakres w stopce wyłącznie jako miesiące i rok (nigdy dokładne dni). | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M23` | Brak danych osobowych w PNG i nazwie pliku; nie zmieniać istniejącego przełącznika „Ukryj adresy". | Zaplanowane | `IMPLEMENTATION_PLAN.md` |

### Sekcja `## 4` — Układ karty PNG (dokładnie 6 bloków, 1080 × 1350 px, 4:5)
| ID | Wymaganie | Status | Dokument docelowy |
|---|---|---|---|
| `REQ-M24` | Płótno `1080 × 1350 px` (4:5), jawne `canvas.width/height` (niezależnie od `devicePixelRatio`), marginesy `≥ 60 px`, orientacyjne wysokości bloków: nagłówek ~180, wielka trójka ~310, miesiące ~190, rekordy ~190, rytm ~120, stopka ~110, odstępy ~24. | Zaplanowane | `DESIGN_SYSTEM.md`, `IMPLEMENTATION_PLAN.md` |
| `REQ-M25` | **Blok 1 — Nagłówek + archetyp**: dynamiczny tytuł (`MyAutoStats {rok}` / `MyAutoStats · ostatnie 12 mies.` / `MyAutoStats` + podtytuł z zakresem) + 1 wyróżniona plakietka z archetypem. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M26` | **Blok 2 — Wielka trójka**: Łączny dystans (liczba całkowita + obwód Ziemi = 40 075 km: `<1%` brak, `1–99%` `= X% obwodu Ziemi`, `≥100%` `= X,X× dookoła Ziemi`), Ważone spalanie (1 miejsce po przecinku), Czas za kółkiem (`≥24h`: `312 h · 13 dób` zaokrąglane w dół z odmianą, `<24h`: `18 h`). | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M27` | **Blok 3 — Najlepszy vs najgorszy miesiąc** (2 kafelki): kwalifikacja `≥ 200 km` ORAZ `≥ 10 tras`; pomijanie niepełnych miesięcy brzegowych (pierwszy jeśli pierwsza trasa po 3. dniu, ostatni jeśli ostatnia trasa wcześniej niż 3 dni przed końcem); remisy: wygrywa wcześniejszy; `< 2` miesiące lub najlepszy = najgorszy → ukryć blok; nazwy z `Intl.DateTimeFormat` (PL wielką literą); dla zakresu `> 12 mies.` dodać rok. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M28` | **Blok 4 — Rekordy** (2 kafelki): Najniższe spalanie (tylko trasy `≥ 15 km`, zawsze z dystansem, brak tras → ukryć kafel); Najdłuższa trasa (dystans + spalanie, bez miejsc i dat). | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M29` | **Blok 5 — Rytm jazdy**: pasek `pn–pt` vs `weekend (sob–nd)` wg udziału km + najdłuższa seria dni z jazdą (bez dat, liczone na numerach dni `Date.UTC(r, m, d) / 86400000` dla odporności na DST). | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M30` | **Blok 6 — Stopka** (`≥ 22–24 px`, wysoki kontrast): 2 linie PL/EN wg dokładnego brzmienia z notatek + format zakresu ze skrótami `Intl` + liczbą miesięcy kalendarzowych włącznie (np. `maj–gru 2026 (8 mies.)`, `paź 2025–gru 2026 (15 mies.)`, `gru 2026 (1 mies.)`; EN `(8 mos)` / `(1 mo)`). | Zaplanowane | `IMPLEMENTATION_PLAN.md` |

### Sekcja `## 5` — Archetypy kierowcy (100% behawioralne, 1 etykieta, kolejność priorytetowa)
| ID | Wymaganie | Status | Dokument docelowy |
|---|---|---|---|
| `REQ-M31` | 6 archetypów w `YEAR_CARD_CONFIG` (nie zmieniać progów startowych): 1) Nocny marek / Night Owl (`≥20%` tras start 22:00–04:59), 2) Weekendowy podróżnik / Weekend Explorer (`≥45%` km sob–nd), 3) Ranny ptaszek / Early Bird (`≥25%` tras start 05:00–07:59), 4) Miejski sprinter / Urban Sprinter (mediana `<5 km` ORAZ `≥15%` km w trasach `<10 km`), 5) Pożeracz tras / Highway Cruiser (`≥75%` km w trasach `≥50 km` LUB ważona prędkość `≥60 km/h`), 6) Codzienny rytm / Daily Rhythm (fallback). | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M32` | Tryb debug `?cardDebug=1`: `console.table` ze wskaźnikami archetypu, wybraną etykietą, listą miesięcy i zakresem. Bez parametru brak logów i zmian w UI. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |

### Sekcje `## 6`, `## 7`, `## 8` — Formatowanie, Canvas, Kryteria akceptacji
| ID | Wymaganie | Status | Dokument docelowy |
|---|---|---|---|
| `REQ-M33` | Formatowanie liczb przez `Intl.NumberFormat`, polska odmiana `doba/doby/dób` (1, 2–4 poza 12–14, reszta) i `dzień/dni`, EN `1 day / N days`, zakaz `NaN`/`Infinity`/`undefined`/zbędnych zer. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |
| `REQ-M34` | Canvas: czekać na `document.fonts.ready`, krój z aplikacji, `measureText` (zmniejszanie fontu lub skracanie `…`), wszystkie teksty `≥ 22 px`, etykiety `≥ 28 px`, liczby `96–120 px`, pełne kolory tła bez subtelnych gradientów i linii `< 2 px` (odporność na kompresję FB), przeliczanie układu przy ukrytych blokach (brak dziur). | Zaplanowane | `DESIGN_SYSTEM.md`, `IMPLEMENTATION_PLAN.md` |
| `REQ-M35` | Wszystkie 12 przypadków testowych z sekcji `## 8` (1a, 1b, 2–12) muszą przejść weryfikację przed odbiorem. | Zaplanowane | `IMPLEMENTATION_PLAN.md` |

---

## 2. REQUIREMENTS (wymagania nadrzędne produktu i rebrandingu)

| ID | Wymaganie | Status | Dokument docelowy |
|---|---|---|---|
| `REQ-R01` | Zachowanie 100% istniejących zakładek (Przegląd, Przejazdy i trasy, Analizy, Pliki i porównanie, Blog), funkcjonalności, filtrów, importu CSV, sklejania, algorytmów statystyk, eksportów (PDF, PNG, Excel CSV, Raport miesięczny CSV, Kopiuj tekst), PL/EN, motywów Light/Dark oraz prywatności. | Obowiązkowe | `UX_AUDIT.md`, `IMPLEMENTATION_PLAN.md` |
| `REQ-R02` | Brak przepisywania aplikacji od nowa — ewolucyjna przebudowa na istniejącej architekturze Vanilla JS + `build.py`. | Obowiązkowe | `IMPLEMENTATION_PLAN.md` |
| `REQ-R03` | Pełna spójność wizualna między aplikacją (`src/index.html`) a podstronami SEO/Blog (`/pl/analizy/`, `/en/insights/`, `/pl/prywatnosc/`, `/en/privacy/`). | Zaplanowane | `DESIGN_SYSTEM.md` |
| `REQ-R04` | Świadomie zaprojektowany widok mobilny (nawigacja, karty, wykresy, tabele, formularze, dotyk), a nie pomniejszony desktop. | Zaplanowane | `DESIGN_DIRECTION.md`, `DESIGN_SYSTEM.md` |
| `REQ-R05` | Unikanie AI slop (przypadkowych gradientów, nadmiernej liczby kart, przesadnych cieni, nieuzasadnionych animacji, nieczytelnych mikro-tekstów). | Obowiązkowe | `DESIGN_DIRECTION.md`, `DESIGN_SYSTEM.md` |
| `REQ-R06` | Brak nieuzasadnionego wzrostu zależności i brak pogorszenia wydajności / bezpieczeństwa / CSP. | Obowiązkowe | `DECISION_LOG.md`, `VISUALIZATION_PLAN.md` |
| `REQ-R07` | Kompleksowa dokumentacja w `/docs/rebranding/` (8 plików). | Zrealizowane (Etap 1–6) | `/docs/rebranding/` |

---

## 3. IDEAS TO EVALUATE (pomysły z `notatki.txt` do krytycznej oceny)

### Sekcja B — Przyciski udostępniania na social media
| ID | Pomysł | Ocena wstępna / Rekomendacja | Status | Dokument docelowy |
|---|---|---|---|---|
| `REQ-I01` | Przyciski udostępniania na socjale: FB post, FB rolka, IG rolka, IG post, post na X, wysyłka print screena e-mailem. | **Krytyczna ocena**: Webowe linki FB/IG/Reels NIE potrafią załączyć lokalnie wygenerowanego pliku PNG z przeglądarki (ograniczenie platform Meta i `mailto:`). Natywny **Web Share API (`navigator.share({ files })`)** na telefonie otwiera systemowy arkusz udostępniania obsługujący FB, IG, Stories/Reels, X i Mail jednym kliknięciem. Na desktopie lepsze: `Pobierz PNG` (w formacie 4:5 Feed lub opcjonalnie 9:16 Stories/Reels) + `Kopiuj obraz do schowka` (`ClipboardItem`) + `Kopiuj tekst`. | Do decyzji użytkownika | `DECISION_LOG.md`, `COMPONENT_INVENTORY.md` |

### Sekcja D — 20 propozycji wykresów i animacji
| ID | Propozycja z notatek | Ocena wstępna | Status | Dokument docelowy |
|---|---|---|---|---|
| `REQ-V01` | 01 KPI Count-Up | **Warunkowo TAK** (krótki 400–600 ms tylko przy pierwszym załadowaniu danych, z poszanowaniem `prefers-reduced-motion`, bez migotania przy filtrowaniu). | Do decyzji | `VISUALIZATION_PLAN.md` |
| `REQ-V02` | 02 Split-Flap Odometer | **ADAPTOWAĆ** — aplikacja już ma `.odo-tiles`! Zamiast ciężkiego 3D split-flap na każdą zmianę, subtelny mechaniczny licznik kilometrów (tabular mono, wyraźny podział cyfr, lekka animacja wejścia). | Do decyzji | `VISUALIZATION_PLAN.md` |
| `REQ-V03` | 03 KPI + Sparkline | **ZDECYDOWANIE TAK** — wysoka wartość dla KPI „Ważone spalanie" i „Dystans" (mini-trend miesięczny pod liczbą, bez pulsowania). | Rekomendowane | `VISUALIZATION_PLAN.md` |
| `REQ-V04` | 04 Arc Gauge Sweep | **ADAPTOWAĆ** — już istnieje jako `.gring` i SVG w kartach tras (`makeRouteCardSvg`). Warto zastąpić CSS `conic-gradient` czystym SVG półkolistym wskaźnikiem z wyraźną skalą hybrydową (3–9 l/100). | Rekomendowane | `VISUALIZATION_PLAN.md` |
| `REQ-V05` | 05 Segmented Ratio Bar | **TAK (ulepszenie istniejącego)** — już istnieje jako `.fsplit-bar` (Eco/Śr/Wys) i będzie w karcie rocznej (`pn–pt` vs `weekend`). Ulepszyć o etykiety i płynne przejście szerokości. | Rekomendowane | `VISUALIZATION_PLAN.md` |
| `REQ-V06` | 06 Staggered Bar Rise | **ADAPTOWAĆ** — wykres miesięczny (`#mbars`) i godzin/dni (`#hbars`, `#dbars`): subtelne wyróżnienie szczytu + etykieta, ale bez wolnego, męczącego kaskadowego opóźnienia (max 15–20 ms lub brak staggera przy zmianie filtrów). | Do decyzji | `VISUALIZATION_PLAN.md` |
| `REQ-V07` | 07 Threshold Target Bar | **ZDECYDOWANIE TAK** — idealne dla miesięcznego spalania (`l/100`): przerywana linia średniej ważonej (lub celu np. 5,5 l/100) + zmiana koloru słupków przekraczających próg. | Rekomendowane | `VISUALIZATION_PLAN.md` |
| `REQ-V08` | 08 Bar Chart Race | **NIE REKOMENDOWANE** — efektowne w mediach, ale słabe poznawczo w narzędziu analitycznym (utrudnia porównanie, obciąża CPU na mobile). | Odrzucone (propozycja) | `VISUALIZATION_PLAN.md` |
| `REQ-V09` | 09 YoY Ghost Overlay | **ZDECYDOWANIE TAK** (gdy baza obejmuje >1 rok) — genialne do porównania spalania/km rok do roku (np. styczeń 2025 jako przerywany kontur pod styczniem 2026). | Rekomendowane (faza 2) | `VISUALIZATION_PLAN.md` |
| `REQ-V10` | 10 Stacked Bar Build | **WARUNKOWO TAK** — przydatne np. jako opcja podziału miesięcznych km na przedziały spalania (Eco/Śr/Wys) lub trasy krótkie vs długie. | Do decyzji | `VISUALIZATION_PLAN.md` |
| `REQ-V11` | 11 Path Draw Line | **TAK (subtelnie)** — wykres „Trend ważonego spalania w czasie" (`#fueltrend-svg`): łagodne rysowanie linii (stroke-dashoffset) tylko przy otwarciu zakładki. | Rekomendowane | `VISUALIZATION_PLAN.md` |
| `REQ-V12` | 12 Spotlight Multi-Line | **WARUNKOWO TAK** — świetne dla porównywarki plików / sezonów (np. krzywa 2025 vs 2026 z podświetleniem aktywnej serii). | Do decyzji | `VISUALIZATION_PLAN.md` |
| `REQ-V13` | 13 Crosshair Tooltip | **ZDECYDOWANIE TAK** — ogromna poprawa UX na wykresie `#fueltrend-svg` (pionowa linia naprowadzająca + snap do punktu + działające na dotyku na mobile!). | Rekomendowane | `VISUALIZATION_PLAN.md` |
| `REQ-V14` | 14 Waterfall Bridge | **NISKI PRIORYTET / OPCJONALNIE** — w danych samochodowych ma sens tylko przy dekompozycji różnicy spalania (np. zima vs lato: efekt krótkich tras + temperatury), co wymagałoby modelu statystycznego spoza obecnych algorytmów. | Nie rekomendowane teraz | `VISUALIZATION_PLAN.md` |
| `REQ-V15` | 15 Live Pulse Stream | **NIE PASUJE** — MyAutoStats analizuje statyczne eksporty CSV offline, nie telemetrię live z OBD-II. Sztuczny „oscyloskop" byłby czystym AI slopem. | Odrzucone | `VISUALIZATION_PLAN.md` |
| `REQ-V16` | 16 Donut Arc Fill | **WARUNKOWO / NISKI PRIORYTET** — Segmented Ratio Bar jest czytelniejszy i bardziej kompaktowy na mobile niż Donut dla 3 progów spalania. | Alternatywa: Ratio Bar | `VISUALIZATION_PLAN.md` |
| `REQ-V17` | 17 Activity Heatmap | **TAK (ulepszenie istniejących)** — aplikacja ma już 2 heatmapy (24h×7dni oraz kalendarz GitHub-style). Zastąpić ciągły gradient 5 dyskretnymi stopniami skali kolorystycznej (czytelniejsze!) i poprawić dotyk na mobile. | Rekomendowane | `VISUALIZATION_PLAN.md` |
| `REQ-V18` | 18 Scatter + Trendline | **TAK (wysoka wartość analityczna)** — wykres punktowy *Dystans vs Spalanie* lub *Prędkość vs Spalanie* z linią trendu świetnie uzupełnia istniejące koszyki słupkowe w zakładce Analizy (z limitem/samplingiem dla wydajności przy >2000 tras). | Do decyzji (faza 2) | `VISUALIZATION_PLAN.md` |
| `REQ-V19` | 19 Conversion Funnel | **NIE PASUJE** — typowy wykres marketingowo-sprzedażowy, brak lejka konwersji w telemetrii samochodowej. | Odrzucone | `VISUALIZATION_PLAN.md` |
| `REQ-V20` | 20 Radar Polygon Morph | **NIE REKOMENDOWANE** — radary słabo pokazują metryki o różnych jednostkach (km, l/100, km/h); ewentualnie w przyszłości jako profil kierowcy, ale zniekształca odczyt wartości. | Odrzucone | `VISUALIZATION_PLAN.md` |

---

## 4. DESIGN REFERENCES (inspiracje wizualne z `notatki.txt`)

| ID | Źródło | URL | Dostępność analizy | Rola w rebrandingu |
|---|---|---|---|---|
| `REQ-D01` | Refero — wybrany styl (**Antimetal**) | `https://refero.design/styles/448e303d-7d89-4c38-ab62-bfe5bac45d92` | Przeanalizowane (metadane i specyfikacja systemu Antimetal) | **Główna inspiracja estetyczna**: edytorsko-techniczny instrument, powściągliwa paleta, hairline/dashed dividers, mono uppercase metadata, mocna hierarchia typograficzna. |
| `REQ-D02` | Refero — katalog stylów | `https://refero.design/styles` | Przeanalizowane ogólnie | Punkt odniesienia dla wzorców UI. |
| `REQ-D03` | Impeccable Gallery — Observability | `https://impeccable.style/gallery/?model=claude-opus-5-5&niche=01-observability` | Przeanalizowane (koncepcja i prompt benchmarku *Tortuga*) | Wzorzec technicznego, konkretnego interfejsu telemetrycznego bez marketingowego szumu. |
| `REQ-D04` | Impeccable — anty-slop & audyt | `https://impeccable.style/#slop` + `https://github.com/pbakaus/impeccable` | Przeanalizowane | Lista kontrolna jakości UI (eliminacja gradientów AI, zagnieżdżonych kart, słabego kontrastu). |
| `REQ-D05` | Hallmark — Studio & Anti-AI-slop | `https://www.usehallmark.com/themes/studio/` + `https://github.com/Nutlope/hallmark` | Przeanalizowane | Dyscyplina art direction: „built from the job", brak kolorowego wyróżniania pojedynczego słowa w tytule, brak eyebrow nad każdym nagłówkiem. |
| `REQ-D06` | Taste Skill | `https://www.tasteskill.dev/` + `https://github.com/Leonxlnx/taste-skill` | Przeanalizowane | Proces weryfikacji wizualnej na wielu szerokościach ekranu (desktop/tablet/mobile) przed oddaniem zmian. |
| `REQ-D07` | Archify | `https://archify.si/` + `https://github.com/tt-a1i/archify` | Przeanalizowane | Wzorzec bez-zależnościowych, interaktywnych diagramów inline SVG (np. wizualne wyjaśnienie sklejania postojów / eksportu CSV). |
| `REQ-D08` | getdesign.md — Manufacturing template | `https://getdesign.md/website-templates/manufacturing-company-website-template` | **Brak bezpośredniego podglądu wizualnego** (zgłoszone w `DESIGN_DIRECTION.md`) | Notatka użytkownika: „spoko czcionki" — wymaga wklejenia zrzutu ekranu przez użytkownika, jeśli ma być konkretnym wzorcem kroju. |
| `REQ-D09` | getdesign.md — Coffee Shop template | `https://getdesign.md/website-templates/coffee-shop-website-template` | **Brak bezpośredniego podglądu wizualnego** (zgłoszone w `DESIGN_DIRECTION.md`) | Notatka użytkownika: „spoko design - fajne techniczne pokazanie" — wymaga zrzutu ekranu od użytkownika, jeśli chce przenieść konkretny element. |

---

## 5. TECHNICAL REFERENCES (inspiracje techniczne z `notatki.txt`)

| ID | Technologia / Link | Ocena i decyzja | Status | Dokument docelowy |
|---|---|---|---|---|
| `REQ-T01` | Recharts (`https://github.com/recharts/recharts`) | **NIE REKOMENDOWANE** dla obecnej architektury. Recharts wymaga React + ReactDOM + D3 (~180–250 KB), a MyAutoStats to aplikacja Vanilla JS bez npm/bundlera z jednoplikowym wyjściem offline (`dist/myautostats.html`). Alternatywa: własne lekkie komponenty SVG + CSS + Canvas 2D (zero zależności, 100% CSP). | Do zatwierdzenia przez użytkownika | `VISUALIZATION_PLAN.md`, `DECISION_LOG.md` |
