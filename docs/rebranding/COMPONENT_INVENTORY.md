# COMPONENT INVENTORY — MyAutoStats

Pełna inwentaryzacja istniejących komponentów aplikacji (z powiązaniem do plików źródłowych) oraz lista komponentów modyfikowanych i nowych w ramach rebrandingu.

---

## 1. Komponenty istniejące (zachowane funkcjonalnie, odświeżone wizualnie/UX)

| Komponent | Lokalizacja w kodzie | Rola | Planowana zmiana w rebrandingu |
|---|---|---|---|
| **Landing Header** (`.landing-top`) | `src/index.html:24–53` | Nawigacja ekranu startowego (logo, blog, pomoc, dymki, motyw, PL/EN) | Uproszczenie układu, jednolite przyciski ghost/outlined, spójny wordmark bez gradientu. |
| **Landing Hero & Dropzone** (`#upload`, `#dropz`) | `src/index.html:55–156` | Wgrywanie CSV (drag&drop + wybór plików), przycisk Demo, instrukcja 6 kroków | Usunięcie tła radial-mesh i kolorowania słowa `AUTO`, wyraźniejsza hierarchia Dropzone vs Instrukcja, czystsze kroki 01–06 z przerywanymi liniami. |
| **Saved DB Banner** (`#upload-saved-banner`) | `src/index.html:94–103` | Powrót do zapisanej bazy IndexedDB | Płaski styl z wyraźną kropką statusu i czytelnym kontrastem w obu motywach. |
| **App Topbar** (`header.topbar`) | `src/index.html:166–296` | Główny pasek nawigacji i akcji w kokpicie | **Redesign**: jednorzędowy układ na desktopie; dodanie przycisku `MyAutoStats {rok}` obok Eksportu; przeniesienie rzadkich akcji (`Usuń CSV`, `Dymki`, `Pomoc`) do czystego menu/popovera ustawień; zmiana `.tab` z `<div>` na `<button role="tab">`. |
| **Mobile Bottom Nav** (`.mobile-bottom-nav`) | `src/index.html:648–671` | Dolna nawigacja 4 zakładek na smartfonie | **Przywrócenie** (usunięcie `display: none !important` z `components.css:3215`), dodanie bezpiecznego marginesu `env(safe-area-inset-bottom)` i obszaru dotyku `≥ 48px`. |
| **Mobile Action Sheet** (`#mob-menu`) | `src/index.html:298–338` | Menu eksportu i ustawień na mobile | Dodanie przycisku `MyAutoStats {rok}` oraz brakującego `Raport miesięczny CSV`, przejrzysty układ siatki dotykowej. |
| **Global Filter Bar & Drawer** (`.global-bar`, `#f-drawer`) | `src/index.html:343–452` | Wyszukiwarka z autouzupełnianiem, presety dat, sklejanie postojów, filtry zaawansowane, pigułki aktywnych filtrów | Czystsza forma kontrolek, brak wizualnego przeładowania, zachowanie 100% logiki `filters.js` i `stitch.js`. |
| **Odometer Hero** (`.odo-hero`, `#odo-tiles`) | `src/index.html:456–460`, `overview.js:45–50` | Główny licznik łącznego dystansu (km) | Przeprojektowanie na precyzyjny mechaniczny odometr (cyfry `JetBrains Mono`, subtelne separatory, spójne z Carbon/Alabaster). |
| **KPI Grid** (`#kgrid`) | `overview.js:60–113` | 5 kart kluczowych statystyk (Przejazdy, Ważone spalanie z wskaźnikiem, Śr. trasa, Czas jazdy, Okres) | Zastąpienie CSS `conic-gradient` (`.gring`) czystym SVG Arc Gauge + dodanie mini-sparkline pod głównymi metrykami (Spalanie / Dystans). |
| **Mubi Referral Banner** (`#ov-mubi-slot`) | `src/index.html:464–471` | Baner wsparcia projektu (wyłącznie PL) | Zachowany bez zmian funkcjonalnych; dopasowany wizualnie do nowej palety. |
| **Monthly Activity Chart** (`#mbars`, `#mbars-h`) | `overview.js:115–202` | Wykres miesięczny (`km` / `l/100` / `jazdy`) | Dodanie linii średniej/progu (`Threshold Target Bar`) w trybie `l/100`, wyróżnienie szczytu, lepsza czytelność osi. |
| **Fuel Tiers & Seasons Card** (`#fgrid`) | `overview.js:204–264` | Pasek proporcji Eco/Śr/Wys + Ciepłe vs Chłodne | Zamiana emoji `☀️`/`❄️` na czyste ikony SVG, dopracowany Segmented Ratio Bar z etykietami i deltą sezonową. |
| **Hours & DOW Charts** (`#hbars`, `#dbars`) | `overview.js:266–323` | Aktywność wg godziny (0–23) i dnia tygodnia (`jazdy`/`km`) | Ujednolicona paleta słupków, lepsze etykiety szczytów, obsługa dotyku na mobile. |
| **Top Corridors List** (`#corridors-box`) | `overview.js:325–360` | Najczęstsze korytarze dwukierunkowe (Tam ↔ Z powrotem) | Przerywane separatory `1px dashed`, wyraźniejsze rozdzielenie kierunków `→` i `←`. |
| **Frequent Route Cards** (`#mgrid`) | `trips.js:89–257` | Karty najczęstszych tras z półkolistym wskaźnikiem SVG i filtrem miasta | Podniesienie rozmiaru etykiet SVG (koniec z `7px`!), zamiana emoji `📍`/`🗓`/`🗺️` na ikony SVG, czytelniejszy stan aktywnego filtra trasy. |
| **Trips Data Table** (`#trips-tbody`) | `trips.js:275–453` | Sortowana, paginowana tabela wszystkich przejazdów z rozwijaniem sklejonych odcinków | Zachowanie pełnej tabeli na desktopie + **responsywny widok kartowy na ekranach `≤ 600px`** (bez konieczności przewijania 11 kolumn w bok). |
| **Bucket Fuel Charts** (`#lenfuelbars`, `#spdfuelbars`) | `analytics.js:12–48` | Długość trasy i prędkość a ważone spalanie (z drill-down) | Spójny styl poziomych słupków z wyraźną affordancją kliknięcia (ikona lupki/strzałki). |
| **Fuel Trend Line SVG** (`#fueltrend-svg`) | `analytics.js:50–146` | Wykres liniowy ważonego spalania w czasie | **Duże ulepszenie**: interaktywny Crosshair Tooltip (mysz + dotyk na mobile), subtelne rysowanie ścieżki, czystsze etykiety osi. |
| **Activity Heatmaps** (`#heatmap`, `#calheat`) | `analytics.js:148–260` | Heatmapa 24h×7dni oraz Kalendarz aktywności (z drill-down) | 5 dyskretnych stopni skali kolorystycznej zamiast ciągłego gradientu + obsługa podglądu na dotyku. |
| **Records Grid** (`#recgrid`) | `analytics.js:262–329` | 7 kart rekordów (najdłuższa, najlepszy dzień, seria itd.) | Zamiana emoji (`🚀📅🔥⚡🌿⛽💨`) na spójne ikony SVG, lepsza typografia wartości. |
| **Analytics Drill-Down Card** (`#triplist-card`) | `analytics.js:365–433` | Lista tras po kliknięciu w wykres/heatmapę | Spójny styl z tabelą przejazdów + obsługa mobile. |
| **Files & Comparator** (`#p-files`) | `compare.js:9–229` | Podsumowanie deduplikacji, lista plików CSV, porównywarka 2 plików | Czystsza prezentacja werdyktu i tabel różnic, zachowanie 100% logiki `merge.js`. |
| **Help Modal** (`#help-modal`) | `src/index.html:689–700` | Instrukcja i prywatność | Zamknięcie klawiszem `Escape`, focus management, opcjonalny prosty schemat inline SVG wyjaśniający sklejanie postojów (inspiracja Archify). |
| **Tooltip & Toast** (`#chart-tooltip`, `#toast`) | `ui-helpers.js:62–140` | Dymki wykresów/podpowiedzi i powiadomienia | Naprawa buga `saveSettings` w `app.js`, dodanie obsługi dotyku (`pointerdown`/`click`) dla tooltipów wykresów na mobile, usunięcie emoji z toastów na rzecz ikon SVG. |
| **Blog & SEO Pages** (`blog.css`, `build.py`) | `src/css/blog.css`, `build.py` | Artykuły `/pl/analizy/`, `/en/insights/` oraz `/prywatnosc/` | Przeniesienie nowych tokenów z `theme.css` dla pełnej spójności całego serwisu. |

---

## 2. Nowe komponenty (do wdrożenia po akceptacji)

| Komponent | Lokalizacja docelowa | Cel i specyfikacja | Powiązane wymagania |
|---|---|---|---|
| **Przycisk `MyAutoStats {rok}`** (`#year-card-btn` + wersja mobilna) | `src/index.html` (topbar obok Eksportu + mobile topbar/sheet) | Dynamiczna etykieta z rokiem najnowszej trasy w bazie; aktywny również w trybie Demo. Wyróżniony subtelnym akcentem marki. | `REQ-M05` |
| **Modal Karty Rocznej** (`#year-card-modal`) | `src/index.html`, nowy moduł `src/js/core/year-card.js` | Zawiera: przełącznik zakresu (`{rok}` / `Ostatnie 12 mies.` / `Aktywny filtr` jeśli filtr dat aktywny), podgląd `<canvas width="1080" height="1350">` skalowany CSS-em (bez `<img>` z `blob:`), stan pusty (`<30` tras lub `<200 km`), przyciski `Pobierz PNG`, `Udostępnij` (ukrywany gdy brak `navigator.canShare({ files })`), `Zamknij` (+ opcjonalnie `Kopiuj obraz` po zatwierdzeniu). | `REQ-M06`–`REQ-M34` |
| **Silnik obliczeniowy `yearCard`** (`YEAR_CARD_CONFIG` + funkcje `yearCard*`) | `src/js/core/year-card.js` | Oblicza: zakres dat, filtrację datową z ignorowaniem filtrów dystansu/spalania/dnia tyg., archetyp kierowcy (6 progów w `YEAR_CARD_CONFIG`), najlepszy/najgorszy pełny miesiąc, rekordy (`≥15 km`), rytm `pn–pt` vs `weekend`, serię dni odporną na DST (`Date.UTC`), tryb `?cardDebug=1`, odmianę PL/EN oraz renderer Canvas 1080×1350 z dynamicznym reflow i `measureText`. | `REQ-M03`, `REQ-M14`–`REQ-M34` |
| **Centralny rejestr ikon SVG** (`NS.ui.ICONS`) | `src/js/views/ui-helpers.js` | Lekki obiekt z czystymi ikonami SVG (ok. 18–20 ikon, < 3 KB) zastępujący wszystkie systemowe emoji w widokach. | `REQ-R05` |
| **Menu Ustawień Topbara** (`#settings-menu`) | `src/index.html`, `src/js/app.js` | Kompaktowy popover na desktopie grupujący: Motyw Light/Dark, Język PL/EN, Ukryj adresy, Dymki podpowiedzi, Instrukcja, Wyczyść bazę — odciąża główny pasek nawigacji. | `REQ-R04`, `REQ-R05` |
| **Komponent Crosshair SVG** | `src/js/views/analytics.js` | Wspólna nakładka interaktywna dla `#fueltrend-svg`: pionowa linia przerywana, podświetlenie najbliższego punktu, obsługa myszy i dotyku (`pointermove`/`touchstart`). | `REQ-V13` |
