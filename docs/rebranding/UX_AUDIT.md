# UX & TECHNICAL AUDIT — MyAutoStats

Kompleksowy audyt istniejącej aplikacji przeprowadzony na podstawie pełnego kodu źródłowego (`src/`, `build.py`, `content/articles.py`, `tests/test_core.js`, `site_config.json`) oraz zrzutów ekranu (`roadlytics-1.png`, `roadlytics-2.png`, `roadlytics-3.png`).

---

## 1. Architektura i stos technologiczny

- **Stos**: 100% **Vanilla JavaScript** (moduły IIFE pod wspólną przestrzenią nazw `window.Roadlytics`), czysty CSS z CSS Custom Properties (`theme.css`, `components.css`, `blog.css`), zero zależności runtime, brak `package.json` / bundlera JS.
- **System budowania**: `build.py` (Python 3, 1233 linie) generuje w `dist/`:
  1. **Wielostronicowy serwis SEO** (`/`, `/pl/`, `/en/`, `/pl/analizy/*`, `/en/insights/*`, `/pl/prywatnosc/`, `/en/privacy/`) z zewnętrznymi, zminifikowanymi zasobami (`dist/assets/style.css` ~67 KB, `dist/assets/app.js` ~213 KB) oraz `.htaccess`, `sitemap.xml`, `robots.txt`, `ads.txt`, `og-cover.svg`.
  2. **Samodzielną wersję offline (single-file)** `dist/myautostats.html` (~329 KB) ze wszystkimi stylami i skryptami wbudowanymi inline.
- **Przechowywanie danych**: IndexedDB (`roadlytics_v2`, tabele `files` i `settings`) z fallbackiem w pamięci RAM (`src/js/storage/db.js`). Dane nie opuszczają urządzenia.
- **Testy**: `tests/test_core.js` (340 linii) — testy jednostkowe parsera CSV, merge, stitch, filtrów, statystyk i eksportu (wymagają `node` w PATH).
- **Monetyzacja / analityka serwisu**: `site_config.json` konfiguruje Umami, GTM i AdSense (wstrzykiwane wyłącznie na stronach webowych w `build.py`, nie w trybie offline; na widoku Overview dla `lang === 'pl'` znajduje się baner polecający Mubi `#ov-mubi-slot`).

---

## 2. Kompletna mapa istniejących funkcjonalności

### A. Ekran startowy (`#upload`)
- Pasek górny: logo + `myautostats.com`, link do bloga (`BUILD:TOP_BLOG_LINK`), przycisk „Instrukcja i prywatność", przełącznik dymków podpowiedzi, przełącznik motywu Light/Dark, przełącznik języka PL/EN.
- Hero: logotyp, opis, 4 pigułki zaufania (`Zero serwera`, `Sklejanie postojów`, `Eksport PNG/PDF/Excel`, `MyToyota CSV`).
- Baner powrotu do zapisanej bazy (`#upload-saved-banner`) — widoczny tylko gdy w IndexedDB są zapisane pliki CSV.
- Dropzone (`#dropz`) z obsługą drag&drop wielu plików `.csv`, przycisk „Wybierz pliki CSV" oraz „Zobacz Demo" (`buildDemoCSV()` — generuje deterministyczne 8 miesięcy przykładowych tras z celowymi krótkimi postojami).
- Karta instrukcji eksportu z MyToyota (6 kroków).
- Podgląd najnowszych artykułów blogowych (`BUILD:ARTICLES_PREVIEW`).

### B. Nawigacja i globalny pasek (`header.topbar` + `.global-bar`)
- **4 zakładki aplikacji + 1 zewnętrzna**:
  1. `Przegląd` (`#p-ov`)
  2. `Przejazdy i trasy` (`#p-tr`) z licznikiem tras `#badge-trips`
  3. `Analizy` (`#p-an`)
  4. `Pliki i porównanie` (`#p-files`) z licznikiem plików `#badge-files`
  5. `Blog` (`#tab-blog-link`) — link do `/pl/analizy/` lub `/en/insights/`
- **Akcje w topbarze**: `Dodaj CSV`, dropdown `Eksportuj` (PDF/Druk, Karta PNG `1200×740`, Excel CSV tras, Raport miesięczny CSV, Kopiuj podsumowanie tekstowe), `Ukryj adresy` (tryb maskowania ulic/numerów/VIN do zrzutów ekranu), `Dymki podpowiedzi`, `Motyw Light/Dark`, `PL/EN`, `Instrukcja` (modal `#help-modal`), `Usuń CSV`.
- **Globalny pasek filtrów (`.global-bar`)**:
  - Wyszukiwarka adresów/ulic/miast/kodów pocztowych z autouzupełnianiem (`buildSearchSuggestions`), normalizacją polskich znaków i obsługą klawiatury.
  - Presety dat: `Wszystko`, `30 dni`, `90 dni`, `Ten rok`.
  - Rozwijana szuflada filtrów (`#f-drawer`): sklejanie postojów (`Wyłączone` / `5` / `10` / `15` / `30 min` + checkbox `Ten sam rejon postoju`), daty `Od–Do`, przedział dystansu (`<5`, `5–20`, `20–50`, `>50 km`), próg spalania (`Eco <5.5`, `Śr 5.5–8`, `Wys >8`), przycisk `Ukryj < 0.5 km`, panel zaawansowany `Rok / Miesiąc / Dzień tygodnia`.
  - Pasek aktywnych pigułek filtrów (`#active-filter-pills`) z indywidualnym usuwaniem i przyciskiem `Wyczyść`.

### C. Widoki szczegółowe
1. **Przegląd (`overview.js`)**:
   - Licznik kilometrów (`.odo-hero` z kafelkami cyfr `.odo-tile`).
   - 5 kart KPI (`#kgrid`): Przejazdy, Ważone spalanie (z pierścieniem `.gring`), Średnia trasa, Czas jazdy, Okres (dni + aktywne dni).
   - Baner Mubi (`#ov-mubi-slot`, tylko PL).
   - Aktywność miesięczna (słupki pionowe `#mbars` na desktop / poziome `#mbars-h` na mobile; przełącznik `km` / `l/100` / `jazdy`).
   - Udział spalania (pasek proporcji Eco/Śr/Wys wg dystansu) + porównanie sezonów (Ciepłe Kwi–Paź vs Chłodne Lis–Mar).
   - Godziny wyjazdu 0–23 (`#hbars`, scroll poziomy) i Dni tygodnia (`#dbars`), przełącznik `jazdy` / `km`.
   - Najczęstsze korytarze dwukierunkowe (`Tam ↔ Z powrotem`, top 6).
2. **Przejazdy i trasy (`trips.js`)**:
   - Karty najczęstszych tras (`#mgrid`) z inline SVG półkolistego wskaźnika spalania, filtrem miasta startowego, zwijaniem sekcji, kliknięciem filtrującym tabelę poniżej i linkiem do Google Maps.
   - Tabela wszystkich przejazdów (`#trips-tbody`): sortowanie po 6 kolumnach, paginacja po 50 wierszy, filtr `Tylko sklejone`, rozwijanie sklejonych tras do surowych odcinków (`.seg-row`), linki do Google Maps.
3. **Analizy (`analytics.js`)**:
   - 2 wykresy słupkowe koszyków: `Długość trasy a ważone spalanie` i `Średnia prędkość a ważone spalanie` (klikalny drill-down!).
   - Wykres liniowy SVG `Trend ważonego spalania w czasie` (`#fueltrend-svg`) z linią średniej ważonej.
   - Heatmapa `dzień tygodnia × 24h` (`#heatmap`, klikalny drill-down).
   - Kalendarz aktywności w stylu GitHub (`#calheat`, klikalny drill-down).
   - 7 kart rekordów (`#recgrid`): najdłuższa trasa, najlepszy dzień, seria dni, najbardziej intensywny dzień, rekord eko, najwyższe spalanie, najszybsza trasa.
   - Panel drill-down (`#triplist-card`) wyświetlający pasujące trasy pod spodem.
4. **Pliki i porównanie (`compare.js`)**:
   - Podsumowanie scalania i deduplikacji (`mergeFileRecords`: wybór wyższej precyzji po liczbie miejsc po przecinku).
   - Lista wgranych plików CSV z zakresem dat, wkładem unikalnym/duplikatami i usuwaniem pojedynczego pliku.
   - Porównywarka 2 plików (z bazy lub bezpośrednio z dysku): werdykt relacji zbiorów (`identical_set`, `subset`, `disjoint`, `partial_overlap`), różnice zaokrągleń, aktualizacje adresów, konflikty wartości.

---

## 3. Krytyczny audyt UX/UI (co wymaga poprawy)

### 3.1. Zidentyfikowane cechy „AI slop" w obecnym UI
Na podstawie kodu i zrzutów ekranu (`roadlytics-1.png`, `roadlytics-3.png`):
1. **Klasyczna paleta „AI Cyber-Cyan + Amber Glow"**: cyjan `#06B6D4` + bursztyn `#F59E0B`, świecące przyciski (`--accent-glow`), promieniste plamy gradientowe w tle (`radial-gradient` na `body` i `#upload::before`).
2. **Gradientowe wyróżnienie środkowego słowa w tytule**: `MY <span class="btitle-accent">AUTO</span> STATS` z gradientem cyan→amber — podręcznikowy wzorzec krytykowany przez Hallmark `sloplint`.
3. **Płaska hierarchia wizualna kart**: wszystkie karty mają identyczne tło `--card-grad`, identyczne obramowanie `--brd`, identyczny promień zaokrąglenia i cienie. Oko nie dostaje wyraźnego punktu wejścia — karta z rekordami ma tę samą wagę co drugorzędny wykres.
4. **Przeładowany topbar**: na desktopie 2-rzędowy (logo + 8 przycisków akcji w 1. rzędzie, 5 zakładek w 2. rzędzie — widoczne na `roadlytics-3.png`). Zbyt wiele przycisków konkuruje o uwagę (niebieski `Dodaj CSV`, złoty `Ukryj adresy`, złoty `Blog & Insights`, czerwony `Usuń CSV`, przełączniki ikonowe).
5. **Niespójny system ikon**: mieszanka czystych ikon SVG (Lucide-style) z natywnymi emoji (`☀️`, `❄️`, `🚀`, `📅`, `🔥`, `⚡`, `🌿`, `⛽`, `💨`, `📍`, `🗓`, `🗺️`, `🏆`) w rekordach, kartach tras i toastach. Emoji wyglądają różnie na macOS, Windows i Androidzie i obniżają wrażenie profesjonalnego narzędzia telemetrycznego.

### 3.2. Krytyczne problemy na urządzeniach mobilnych
1. **Zablokowana dolna nawigacja mobilna**: w `src/index.html` istnieje gotowy komponent `<nav class="mobile-bottom-nav">`, ale w `components.css:3215` został wyłączony przez `.mobile-bottom-nav { display: none !important; }`. W zamian na mobile w sticky topbarze wyświetla się 2-kolumnowa siatka zakładek + pełny rząd Blog — **nagłówek zajmuje ~160–190 px wysokości ekranu telefonu**, pozostawiając mało miejsca na dane.
2. **Brak interakcji dotykowych na wykresach**: tooltipy (`ui-helpers.js`) nasłuchują wyłącznie `mouseover`/`mousemove`/`mouseout`. Na smartfonie użytkownik nie może wygodnie sprawdzić dokładnych wartości punktów na wykresie trendu, słupków ani komórek heatmapy.
3. **Scrollowanie poziome heatmapy i tabel**: heatmapa 24h i tabela przejazdów (11 kolumn) wymagają poziomego przewijania bez wyraźnego wskaźnika przewijalności i bez widoku kartowego dla wierszy przejazdów na wąskich ekranach.
4. **Menu mobilne (`.mob-menu`)** nie zawiera linku do „Raport miesięczny CSV" (jest tylko w desktopowym dropdownie Eksportu) ani przyszłego przycisku `MyAutoStats {rok}` (do uwzględnienia).

### 3.3. Dostępność (A11y)
1. **Brak semantyki przycisków w zakładkach**: desktopowe zakładki (`.tab`) oraz pozycje menu eksportu (`.exp-item`) to `<div>` z `data-onclick` zamiast `<button>` lub `role="tab"` + `tabindex="0"`. Nie można po nich nawigować klawiaturą (`Tab` / `Enter` / strzałki).
2. **Brak `prefers-reduced-motion`**: animacje (`@keyframes up`, przejścia hover) nie respektują ustawień systemowych użytkownika.
3. **Kontrast i rozmiar mikro-tekstów**: etykiety osi i podpisy w SVG oraz kartach tras spadają do `7px–9.5px` (np. `font-size="7"` w `makeRouteCardSvg`, `9px` w stopInfo). Na ekranach o niższej gęstości i w świetle dziennym jest to nieczytelne.
4. **Focus ring i pułapka fokusu (focus trap)**: modal `#help-modal` nie zamyka się po naciśnięciu `Escape` i nie zarządza fokusem klawiatury.

### 3.4. Wykryte usterki techniczne w obecnym kodzie (do naprawienia bez regresji)
1. **Błąd w `app.js:1206` (`toggleHints`)**: wywołuje `NS.db.saveSettings({ hintsEnabled: next })`, podczas gdy `db.js` eksportuje wyłącznie `saveSetting(key, value)` (liczba pojedyncza)! Kliknięcie przycisku dymków rzuca `TypeError: NS.db.saveSettings is not a function` w konsoli.
2. **Motyw nie jest zapamiętywany**: `app.js:216` zawsze wywołuje `applyTheme('dark')` przy starcie, a `toggleTheme()` nie zapisuje wyboru do IndexedDB/localStorage (ani nie sprawdza `prefers-color-scheme`).
3. **Duplikacja logiki czasu / sklejania w kontekście karty rocznej**: dobra wiadomość — w `stitch.js:88` pole `dms` w sklejonej trasie **już** oznacza wyłącznie sumę czasu jazdy surowych odcinków (bez przerw `stopMs`), co jest w 100% zgodne z definicją `REQ-M15`.
4. **Niespójność `stats.js` vs `YEAR_CARD` w liczeniu serii**: `stats.js:313` używa `Math.round((sortedDayMs[i] - sortedDayMs[i-1]) / 86400000)` na lokalnym timestampie (ryzyko brzegowe przy zmianie strefy / DST; dla karty rocznej bezwzględnie użyjemy `Date.UTC(y, m, d) / 86400000` zgodnie z `REQ-M29`).

---

## 4. Wydajność i bezpieczeństwo (CSP)

- **Wydajność**: bardzo dobra baza — brak frameworka, szybki start, parsowanie CSV i przeliczanie statystyk trwa ułamek sekundy. Ryzyko wydajnościowe dotyczy jedynie renderingu ogromnych tabel (tu dobrze chroni paginacja 50 wierszy) oraz ewentualnych nowych wykresów punktowych przy >3000 tras (wymaga agregacji lub próbkowania).
- **CSP**:
  - Wersja offline (`src/index.html` / `dist/myautostats.html`): `connect-src 'none'`, `object-src 'none'`, `form-action 'none'`.
  - Wersja webowa (`build.py` `.htaccess`): restrykcyjne CSP dopuszczające wyłącznie zadeklarowane hosty (Google Fonts, Umami, GTM, AdSense).
  - Obsługa zdarzeń działa przez bezpieczną delegację `data-onclick` / `data-onchange` w `app.js` (bez `eval` i bez inline `onclick`, co jest świetną praktyką zgodną z CSP).
  - **Wniosek**: cały rebranding oraz funkcja `yearCard` muszą utrzymać 100% zgodność z obecnym CSP i nie wprowadzać zewnętrznych skryptów ani bibliotek ładowanych z CDN.
