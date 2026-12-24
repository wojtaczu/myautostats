(function (root) {
  'use strict';

  const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});

  const DICT = {
    pl: {
      appSub: 'MyAutoStats · Telemetria CSV · 100% lokalnie',
      heroTitle: 'Ile naprawdę pali Twoje auto?',
      heroLead: 'MyAutoStats to darmowy kokpit w przeglądarce: zamienia surowy plik CSV z historii przejazdów (MyToyota, Lexus Link+ oraz Volvo Cars; kolejne marki dodajemy ze zgłoszeń) w analizę spalania, energii (kWh), tras, sezonów i nawyków jazdy — w 1 sekundę, bez konta.',
      trust1: 'Zero serwera · 100% lokalnie',
      trust2: 'Sklejanie postojów i deduplikacja',
      trust3: 'Eksport PNG · PDF · Excel',
      trust4: 'MyToyota · Lexus Link+ · Volvo Cars CSV',
      demoBtn: 'Zobacz Demo',
      demoHint: 'Nie masz pliku pod ręką? Kliknij Zobacz Demo, aby przetestować kokpit na przykładowych trasach.',
      otherBrandsTitle: 'Jeździsz inną marką niż Toyota, Lexus czy Volvo?',
      otherBrandsDesc: 'Jeśli aplikacja Twojego auta (np. Skoda, VW, Hyundai, Kia, BMW, Renault, Ford) eksportuje historię przejazdów do CSV lub Excela, prześlij przykładowy (zanonimizowany) plik — dodamy obsługę Twojej marki.',
      otherBrandsBtn: 'Wyślij przykładowy plik →',
      otherBrandsMailto: 'mailto:info@myautostats.com?subject=MyAutoStats%20-%20przyk%C5%82adowy%20plik%20CSV%20innej%20marki',
      uploadTitle: 'Wgraj pliki CSV (MyToyota / Lexus / Volvo)',
      uploadSub: 'Przeciągnij jeden lub kilka plików naraz — duplikaty zostaną automatycznie odfiltrowane',
      uploadBtn: 'Wybierz pliki CSV',
      uploadNote: 'Wszystkie pliki CSV przetwarzane są wyłącznie na Twoim urządzeniu. Wgrane pliki zapisują się tylko lokalnie w przeglądarce (IndexedDB), żeby nie wgrywać ich po każdym odświeżeniu — autor ani żaden serwer nie pobiera i nie zbiera Twoich danych.',
      stepsTitle: 'Jak wyeksportować historię przejazdów z MyToyota / Lexus Link+?',
      steps: [
        { icon: '📱', text: 'Otwórz <strong>MyToyota</strong> lub <strong>Lexus Link+</strong> (w <strong>Volvo Cars</strong>: dziennik podróży → CSV)' },
        { icon: '⬇️', text: 'Przewiń w dół do sekcji <strong>„Przewodnik jazdy hybrydowej”</strong>' },
        { icon: '🔎', text: 'Kliknij <strong>„Szczegóły”</strong>' },
        { icon: '📥', text: 'Kliknij ikonę <strong>pobierania</strong> w prawym górnym rogu' },
        { icon: '📅', text: 'Wybierz <strong>zakres dat</strong> i kliknij <strong>„Eksportuj do Excela”</strong>' },
        { icon: '📂', text: 'Wrzuć tutaj zapisany plik <strong>CSV</strong> (możesz dodać kilka naraz)' }
      ],
      loading: 'Przetwarzam dane jazdy…',
      btnAddFiles: 'Dodaj CSV',
      btnExport: 'Eksportuj',
      btnHelp: 'Instrukcja',
      btnHelpUpload: 'Instrukcja i prywatność',
      btnSupportTop: 'Postaw kawę',
      btnSupportTopTitle: 'Postaw kawę dla My Auto Stats na buycoffee.to',
      btnSupportMob: 'Wesprzyj projekt',
      btnSupportFull: 'Wesprzyj projekt · postaw litr paliwa',
      supportBadge: 'Wsparcie projektu',
      supportTitle: 'Paliwo policzone — wesprzyj darmowy rozwój MyAutoStats',
      supportSub: 'Zero kont, zero paywalla i zero wysyłania plików CSV na serwer. Jeśli narzędzie okazało się pomocne, możesz symbolicznie wesprzeć rozwój projektu.',
      landingSupportTitle: 'MyAutoStats działa w 100% za darmo — wesprzyj rozwój projektu',
      landingSupportSub: 'Zero kont, zero paywalla i zero wysyłania plików CSV na serwer. Jeśli narzędzie lub analizy okazały się pomocne, postaw autorowi kawę na buycoffee.to lub symboliczny litr paliwa na PayPal.',
      buycoffeeAlt: 'Postaw kawę dla My Auto Stats na buycoffee.to',
      btnReset: 'Wyczyść bazę',
      btnResetShort: 'Usuń CSV',
      btnMaskOff: 'Ukryj adresy',
      btnMaskOn: 'Adresy ukryte',
      btnMaskTip: 'Tryb do screenów: ukrywa ulice, numery domów, kody pocztowe i VIN (zostawia tylko miasta)',
      hintsOnToast: 'Dymki podpowiedzi: WŁĄCZONE',
      hintsOffToast: 'Dymki podpowiedzi: WYŁĄCZONE',
      hintsToggleTitle: 'Włącz / wyłącz dymki podpowiedzi',
      hints: {
        dropz: { title: 'Wgraj pliki CSV', desc: 'Przeciągnij jeden lub kilka eksportów MyToyota, Lexus Link+ albo Volvo Cars naraz — duplikaty usuną się automatycznie, wszystko działa w 100% lokalnie.' },
        demo: { title: 'Tryb Demo', desc: 'Załaduje przykładowe przejazdy, aby przetestować wykresy, filtry i porównania bez wgrywania własnego pliku.' },
        helpUpload: { title: 'Instrukcja i prywatność', desc: 'Wyjaśnienie wszystkich metryk, sklejania postojów oraz gwarancja 100% lokalnego przetwarzania danych.' },
        supportBtn: { title: 'Postaw kawę · wesprzyj projekt', desc: 'MyAutoStats działa w 100% za darmo i lokalnie. Symboliczna kawa na buycoffee.to pomaga opłacić domenę, hosting i rozwój nowych marek.' },
        hintsToggle: { title: 'Dymki podpowiedzi', desc: 'Kliknij, aby włączyć lub wyłączyć dymki wyjaśniające funkcje serwisu (ustawienie zapisuje się lokalnie).' },
        brandBack: { title: 'Powrót do wgrywania CSV', desc: 'Przenosi na ekran startowy wgrywania plików. Twoje wgrane dane pozostają bezpiecznie zapisane w przeglądarce.' },
        tabOv: { title: 'Przegląd', desc: 'Główne wskaźniki KPI, ważone spalanie, wykresy miesięczne, sezony oraz najczęstsze trasy.' },
        tabTr: { title: 'Przejazdy i trasy', desc: 'Pełna tabela wszystkich podróży z wyszukiwarką adresów, sortowaniem i szczegółami każdego odcinka.' },
        tabAn: { title: 'Analizy', desc: 'Rozkład dystansów, prędkości, trendów spalania, rekordów i nawyków jazdy.' },
        tabFiles: { title: 'Pliki i porównanie', desc: 'Zarządzanie wgranymi plikami CSV oraz porównywanie dwóch dowolnych okresów (np. zima vs lato).' },
        tabBlog: { title: 'Blog i raporty', desc: 'Raporty telemetryczne oparte na twardych danych oraz poradniki dla kierowców hybryd.' },
        addCsv: { title: 'Dodaj kolejne CSV', desc: 'Dołącz nowe miesiące do obecnej bazy — nakładające się przejazdy zostaną automatycznie zdeduplikowane.' },
        yearCardBtn: { title: 'Roczna karta podsumowania PNG', desc: 'Wygeneruj pionową kartę MyAutoStats (4:5) bez adresów i dat — gotową do udostępnienia w grupach na Facebooku.' },
        exportBtn: { title: 'Eksport raportów', desc: 'Zapisz widok do PDF, wygeneruj kartę statystyk PNG, wyeksportuj czysty CSV do Excela lub skopiuj podsumowanie.' },
        privacyMask: { title: 'Ukryj adresy (tryb do screenów)', desc: 'Maskuje nazwy ulic, numery domów, kody pocztowe i VIN — zostawia wyłącznie nazwy miast.' },
        themeToggle: { title: 'Motyw ciemny / jasny', desc: 'Przełącz wygląd interfejsu między ciemnym kokpitem a jasnym motywem dziennym.' },
        helpApp: { title: 'Instrukcja i metodologia', desc: 'Jak liczymy średnią ważoną dystansem, jak działa sklejanie postojów i gdzie zapisywane są pliki.' },
        resetDb: { title: 'Wyczyść lokalną bazę', desc: 'Usuwa wszystkie zapisane pliki CSV z pamięci przeglądarki (IndexedDB) na tym urządzeniu.' },
        filtersBtn: { title: 'Filtry i sklejanie postojów', desc: 'Filtruj po datach, porze dnia, dystansie, spalaniu lub zmień próg sklejania krótkich postojów.' },
        ovMonthSeg: { title: 'Metryka miesięczna', desc: 'Przełącz wykres słupkowy między przejechanym dystansem (km), ważonym spalaniem (l/100) i liczbą jazd.' },
        ovActSeg: { title: 'Metryka aktywności', desc: 'Zmień podgląd godzin i dni tygodnia między liczbą jazd, dystansem i spalaniem.' }
      },
      pillPrivacy: 'Tryb prywatny: tylko miasta',
      btnFilters: 'Filtry',
      mobExportLbl: 'Eksport i udostępnianie',
      mobYearCard: 'Karta roczna',
      mobPng: 'Karta PNG',
      mobPdf: 'Drukuj / PDF',
      mobCsv: 'Excel CSV',
      mobMonthly: 'Miesięczny CSV',
      mobCopy: 'Kopiuj tekst',
      ycSub: '1080 × 1350 px · 100% lokalnie bez adresów i dat',
      ycPreset12m: 'Ostatnie 12 mies.',
      ycPresetActive: 'Aktywny filtr',
      ycDownload: 'Pobierz PNG',
      ycShare: 'Udostępnij',
      ycCopy: 'Kopiuj obraz',
      ycClose: 'Zamknij',
      ycEmptyTitle: 'Za mało danych w wybranym zakresie',
      ycEmptyDesc: 'Do wygenerowania rocznej karty potrzeba co najmniej 30 tras i 200 km w wybranym zakresie dat.',
      ycSavedToast: 'Zapisano roczną kartę PNG',
      ycCopiedToast: 'Skopiowano obraz karty do schowka',
      mtabOverview: 'Przegląd',
      mtabTrips: 'Przejazdy',
      mtabAnalytics: 'Analizy',
      mtabFiles: 'Pliki',
      expPng: 'Karta statystyk (PNG)',
      expPngSub: 'Offline grafika podsumowania',
      expPrint: 'Drukuj / Zapisz PDF',
      expPrintSub: 'Aktywna zakładka na jasnym tle',
      expCsv: 'Przejazdy do Excela (.csv)',
      expCsvSub: 'Odfiltrowane i z lokalnym czasem',
      expMonthly: 'Raport miesięczny (.csv)',
      expMonthlySub: 'Zestawienie km, litrów i l/100',
      expShare: 'Kopiuj podsumowanie',
      expShareSub: 'Statystyki, sezony i trasy',

      tabOverview: 'Przegląd',
      tabTrips: 'Przejazdy i trasy',
      tabAnalytics: 'Analizy',
      tabFiles: 'Pliki i porównanie',
      tabBlog: 'Blog i raporty',

      stitchLabel: 'Sklejanie postojów:',
      stitchOff: 'Wyłączone (surowe odcinki)',
      stitch5: 'Przerwa ≤ 5 min',
      stitch10: 'Przerwa ≤ 10 min',
      stitch15: 'Przerwa ≤ 15 min',
      stitch30: 'Przerwa ≤ 30 min',
      stitchArea: 'Ten sam rejon postoju',

      filterDateFrom: 'Od',
      filterDateTo: 'Do',
      presetAll: 'Wszystko',
      preset30: '30 dni',
      preset90: '90 dni',
      presetYear: 'Ten rok',
      searchPlaceholder: 'Szukaj ulicy, miasta lub kodu…',
      distAll: 'Każdy dystans',
      distLt5: '< 5 km',
      dist5_20: '5–20 km',
      dist20_50: '20–50 km',
      distGt50: '> 50 km',
      fuelAll: 'Każde spalanie',
      fuelEco: 'Eco (<5.5)',
      fuelMid: 'Średnie (5.5–8)',
      fuelHigh: 'Wysokie (>8)',
      hideShortMoves: 'Ukryj < 0.5 km',
      advFilters: 'Rok / Miesiąc / Dzień',
      clearFilters: 'Wyczyść filtry',
      filterYear: 'Rok',
      filterMonth: 'Miesiąc',
      filterDow: 'Dzień tygodnia',
      all: 'wszystkie',
      none: 'odznacz',

      kpiTotalDist: 'Łączny dystans',
      kpiTrips: 'Przejazdy',
      kpiFuelWeighted: 'Śr. spalanie (ważone)',
      kpiAvgDist: 'Śr. dystans',
      kpiTime: 'Łączny czas jazdy',
      kpiSpan: 'Zakres dni',

      cardMonthly: 'Aktywność miesięczna',
      cardFuel: 'Udział spalania (wg km) i sezony',
      cardHours: 'Godziny wyjazdu (cała doba 0–23)',
      cardDow: 'Aktywność wg dnia tygodnia',
      cardCorridors: 'Najczęstsze korytarze (Tam ↔ Z powrotem)',
      seeAllRoutes: 'Wszystkie przejazdy i trasy →',
      segTrips: 'jazdy',
      seasonWarm: 'Ciepłe (Kwi–Paź)',
      seasonCold: 'Chłodne (Lis–Mar)',

      fuelEcoLbl: 'Eco (<5.5)',
      fuelMidLbl: 'Średnie (5.5–8)',
      fuelHighLbl: 'Wysokie (>8)',

      tblFrom: 'Wyjazd',
      tblTo: 'Cel',
      tblDate: 'Data',
      tblDist: 'Dystans',
      tblFuel: 'l/100',
      tblLiters: 'Litry',
      tblTime: 'Czas jazdy',
      tblSpeed: 'km/h',
      tblType: 'Odcinki',
      mapLink: 'GMaps ↗',

      cardScatter: 'Spalanie według długości trasy',
      scatterLog: 'Log',
      scatterLinear: 'Lin',
      cardHeatmap: 'Mapa aktywności (dzień × pełna doba 0–23h)',
      cardCalHeat: 'Kalendarz aktywności (km dziennie)',
      cardFuelTrend: 'Trend ważonego spalania w czasie',
      cardLenFuel: 'Długość trasy a ważone spalanie',
      cardSpdFuel: 'Średnia prędkość a ważone spalanie',
      cardRecords: 'Rekordy',
      hmLess: 'mniej',
      hmMore: 'więcej',

      recLongest: 'Najdłuższa trasa',
      recBestDay: 'Najlepszy dzień (km)',
      recStreak: 'Najdłuższa passa',
      recBusyDay: 'Najwięcej jazd w 1 dniu',
      recBestEff: 'Najniższe spalanie',
      recWorstEff: 'Najwyższe spalanie',
      recFastest: 'Najwyższa śr. prędkość (≥5 km)',

      months: ['Sty', 'Lut', 'Mar', 'Kwi', 'Maj', 'Cze', 'Lip', 'Sie', 'Wrz', 'Paź', 'Lis', 'Gru'],
      daysShort: ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sb'],
      daysFull: ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'],

      cardFreqRoutes: 'Najczęstsze trasy',
      cardTripsList: 'Wszystkie przejazdy',

      filesTitle: 'Zaimportowane pliki CSV (pamięć przeglądarki)',
      filesAddBtn: '+ Dodaj kolejne pliki CSV',
      compareTitle: 'Porównywarka plików CSV (wykrywanie duplikatów i różnic)',
      compareHint: 'Wybierz dwa zaimportowane pliki lub wrzuć dwa pliki bezpośrednio do porównania, aby sprawdzić, czy jeden zawiera te same przejazdy co drugi.',
      compareRunBtn: 'Porównaj wybrane pliki',
      compareDropBtn: 'Porównaj 2 nowe pliki z dysku',

      helpTitle: 'Instrukcja korzystania i prywatność',
      helpSub: 'Jak działa MyAutoStats, jak chronione są Twoje pliki CSV oraz co oznaczają opcje i wykresy',
      helpSections: [
        {
          highlight: true,
          title: 'Prywatność, bezpieczeństwo i dane lokalne',
          items: [
            {
              lbl: 'Zero serwera dla plików CSV (w wersji offline CSP connect-src \'none\')',
              desc: 'Ani autor, ani żaden serwer nie odbiera, nie zapisuje i nie zbiera Twoich plików CSV, adresów ani statystyk. Analiza i generowanie grafik PNG działają wyłącznie w pamięci Twojej przeglądarki. Wersja jednoplikowa offline (myautostats.html) wymusza dodatkowo connect-src \'none\' (blokuje fetch/XHR/WebSocket/sendBeacon).'
            },
            {
              lbl: 'Pamięć lokalna (IndexedDB + localStorage) i Tryb Demo',
              desc: 'Wgrane pliki CSV, ustawienia sklejania, język i wybrany motyw zapisują się lokalnie na Twoim urządzeniu. Przycisk „Usuń CSV” natychmiast kasuje wszystkie zapisane pliki z IndexedDB. „Zobacz Demo” generuje fikcyjne trasy wyłącznie w pamięci RAM.'
            },
            {
              lbl: 'Tryb „Ukryj adresy” oraz automatyczna prywatność karty rocznej',
              desc: 'Przełącznik „Ukryj adresy” maskuje nazwy ulic, numery domów, kody pocztowe i 17-znakowy VIN w kokpicie i eksportach (zostawiając tylko miasta). Karta [re:auto] wymusza prywatność automatycznie — pokazuje wyłącznie nazwy miast, bez ulic, numerów domów, kodów pocztowych, VIN i dat rekordów.'
            },
            {
              lbl: 'Kontakt w sprawie narzędzia i prywatności',
              desc: 'Masz pytania, uwagi lub propozycje obsługi kolejnej marki samochodu? Napisz bezpośrednio na info@myautostats.com.'
            }
          ]
        },
        {
          title: 'Roczna karta podsumowania MyAutoStats {rok} (Wrapped PNG)',
          items: [
            {
              lbl: 'Karta 1080 × 1350 px (4:5) zoptymalizowana pod telefon i grupy FB',
              desc: 'Przycisk „MyAutoStats {rok}” w pasku głównym otwiera podgląd karty z 6 blokami: nagłówkiem i archetypem kierowcy, wielką trójką (dystans + obwód Ziemi, ważone spalanie, czas za kółkiem), najlepszym vs najgorszym pełnym miesiącem, rekordami (najniższe spalanie ≥15 km i najdłuższa trasa), rytmem pn–pt vs weekend + serią dni (odporną na zmianę czasu DST) oraz stopką zakresu.'
            },
            {
              lbl: 'Zakres dat, minimum danych i udostępnianie',
              desc: 'Wybierzesz rok najnowszej trasy, ostatnie 12 miesięcy lub aktywny filtr dat (filtry dystansu, spalania i dnia tygodnia są celowo ignorowane). Karta wymaga min. 30 tras i 200 km. Pobierzesz ją jako PNG, skopiujesz do schowka (desktop) lub udostępnisz natywnym arkuszem systemu na telefonie (Web Share API).'
            }
          ]
        },
        {
          title: 'Sklejanie postojów, filtry i wyszukiwarka',
          items: [
            {
              lbl: 'Sklejanie postojów i deduplikacja wielu plików CSV',
              desc: 'W szufladzie „Filtry” włączysz sklejanie przerw ≤ 5–30 min (opcjonalnie z warunkiem tego samego rejonu) — kilometry i litry sumują się, a czas postoju nie zaniża średniej prędkości. Wiele nakładających się eksportów CSV scala się automatycznie po znaczniku czasu rozpoczęcia ISO 8601 z zachowaniem wyższej precyzji.'
            },
            {
              lbl: 'Wyszukiwarka adresów i aktywne pigułki filtrów',
              desc: 'Wyszukiwarka ignoruje polskie znaki i prefiks „ul.”, rozdziela całe ulice od dokładnych adresów i nie miesza słów między wyjazdem a celem. Aktywne filtry pojawiają się pod paskiem jako usuwalne pigułki ×.'
            }
          ]
        },
        {
          title: 'Przegląd, Przejazdy, Analizy i Google Maps',
          items: [
            {
              lbl: 'Ważone spalanie, wykres rozrzutu i interaktywny Crosshair',
              desc: 'Spalanie liczone jest zawsze jako suma litrów przez łączny dystans (ΣL / Σkm × 100), z podziałem na trasy ≥ 3 km i < 3 km. W zakładce Analizy wykres rozrzutu (skala logarytmiczna/liniowa) pokazuje krzywą stabilizacji spalania względem dystansu.'
            },
            {
              lbl: 'Przejazdy, karty tras i linki Google Maps',
              desc: 'Kliknięcie karty najczęstszej trasy filtruje tabelę poniżej. Linki „Maps” automatycznie oczyszczają honorowe nazwy ekspresówek z HERE Maps, zostawiając kod pocztowy i miejscowość dla niezawodnego wyznaczenia trasy.'
            }
          ]
        },
        {
          title: 'Pliki, Eksport, Motyw i Widok Mobilny',
          items: [
            {
              lbl: 'Porównywarka plików i 6 formatów eksportu',
              desc: 'Porównasz dowolne 2 pliki CSV, zapiszesz widok do PDF, wygenerujesz kartę statystyk PNG (1200×740) lub kartę roczną (1080×1350), wyeksportujesz przejazdy i raport miesięczny do Excela (.csv z ochroną przed CSV Formula Injection) albo skopiujesz podsumowanie tekstowe.'
            },
            {
              lbl: 'Jasny motyw papierowo-terakotowy i ergonomia na telefonie',
              desc: 'Aplikacja uruchamia się domyślnie w jasnym, kontrastowym motywie papierowo-terakotowym. Na smartfonach działa dolna nawigacja 4 zakładek oraz czytelny kartowy widok przejazdów.'
            }
          ]
        }
      ],

      noMatches: 'Brak przejazdów spełniających wybrane kryteria filtrowania.'
    },
    en: {
      appSub: 'MyAutoStats · Car CSV Telemetry · 100% Local',
      heroTitle: 'How much fuel does your car really burn?',
      heroLead: 'MyAutoStats is a free browser cockpit: turns raw trip-history CSV exports (MyToyota, Lexus Link+, and Volvo Cars; more brands added from user files) into fuel economy, energy (kWh), routes, seasons, and driving habits — in 1 second, no account.',
      trust1: 'Zero server · 100% local',
      trust2: 'Stop stitching & deduplication',
      trust3: 'PNG · PDF · Excel export',
      trust4: 'MyToyota · Lexus Link+ · Volvo Cars CSV',
      demoBtn: 'Try Demo',
      demoHint: 'No CSV file on hand? Click Try Demo to explore the cockpit with sample trips.',
      otherBrandsTitle: 'Drive another brand (outside Toyota, Lexus & Volvo)?',
      otherBrandsDesc: 'If your car app (e.g. Skoda, VW, Hyundai, Kia, BMW, Renault, Ford) exports trip logs to CSV or Excel, send us a sample (anonymized) file — we will add support for your brand.',
      otherBrandsBtn: 'Send sample file →',
      otherBrandsMailto: 'mailto:info@myautostats.com?subject=MyAutoStats%20-%20sample%20CSV%20for%20another%20brand',
      uploadTitle: 'Upload CSV files (MyToyota / Lexus / Volvo)',
      uploadSub: 'Drag & drop one or multiple CSV files — duplicates are automatically merged',
      uploadBtn: 'Choose CSV files',
      uploadNote: 'All CSV files are processed strictly on your device. Imported files are stored only locally in your browser (IndexedDB) so you do not have to re-upload them after refreshing — neither the author nor any server collects or receives your data.',
      stepsTitle: 'How to export your trip history from MyToyota / Lexus Link+?',
      steps: [
        { icon: '📱', text: 'Open <strong>MyToyota</strong> or <strong>Lexus Link+</strong> (<strong>Volvo Cars</strong>: driving journal → CSV)' },
        { icon: '⬇️', text: 'Scroll down to the <strong>“Hybrid Coaching”</strong> section' },
        { icon: '🔎', text: 'Tap <strong>“Details”</strong>' },
        { icon: '📥', text: 'Tap the <strong>download icon</strong> in the top-right corner' },
        { icon: '📅', text: 'Select a <strong>date range</strong> and tap <strong>“Export to Excel”</strong>' },
        { icon: '📂', text: 'Drop the saved <strong>CSV</strong> file here (you can upload several at once)' }
      ],
      loading: 'Processing driving telemetry…',
      btnAddFiles: 'Add CSV',
      btnExport: 'Export',
      btnHelp: 'Guide',
      btnHelpUpload: 'Guide & privacy',
      btnSupportTop: 'Buy a coffee',
      btnSupportTopTitle: 'Buy a coffee for My Auto Stats on buycoffee.to',
      btnSupportMob: 'Support project',
      btnSupportFull: 'Support project · buy a liter of fuel',
      supportBadge: 'Support the project',
      supportTitle: 'Fuel numbers ready — help keep MyAutoStats 100% free & local',
      supportSub: 'Zero ads in the cockpit, zero accounts, zero tracking of your CSV files. If this tool saved you time, you can leave a voluntary tip to support hosting.',
      landingSupportTitle: 'MyAutoStats is 100% free & local — support the project',
      landingSupportSub: 'No accounts, no paywalls, and zero server uploads of your CSV files. If the cockpit or telemetry studies helped you, buy me a coffee on buycoffee.to or leave a tip on PayPal.',
      buycoffeeAlt: 'Buy a coffee for My Auto Stats on buycoffee.to',
      btnReset: 'Clear database',
      btnResetShort: 'Clear CSV',
      btnMaskOff: 'Hide addresses',
      btnMaskOn: 'Addresses hidden',
      btnMaskTip: 'Screenshot mode: hides streets, house numbers, postal codes, and VINs (cities only)',
      hintsOnToast: 'Feature tooltips: ON',
      hintsOffToast: 'Feature tooltips: OFF',
      hintsToggleTitle: 'Toggle feature tooltips on/off',
      hints: {
        dropz: { title: 'Upload CSV files', desc: 'Drop one or multiple MyToyota, Lexus Link+, or Volvo Cars exports at once — duplicates are removed automatically, 100% locally.' },
        demo: { title: 'Demo Mode', desc: 'Loads sample trip data so you can explore charts, filters, and comparisons without uploading a file.' },
        helpUpload: { title: 'Guide & Privacy', desc: 'Explanation of all telemetry metrics, stop stitching, and our 100% local processing guarantee.' },
        supportBtn: { title: 'Buy a coffee · support the project', desc: 'MyAutoStats is 100% free and runs locally in your browser. A coffee on buycoffee.to helps cover domain, hosting, and new car-brand parsers.' },
        hintsToggle: { title: 'Feature Tooltips', desc: 'Click to toggle helpful UI tooltips on or off (preference is saved locally in your browser).' },
        brandBack: { title: 'Back to CSV Upload', desc: 'Returns to the start upload screen. Your imported files remain safely stored in your browser.' },
        tabOv: { title: 'Overview', desc: 'Key KPIs, distance-weighted fuel economy, monthly charts, seasons, and frequent corridors.' },
        tabTr: { title: 'Trips & Routes', desc: 'Full searchable and sortable list of individual journeys with trip-by-trip details.' },
        tabAn: { title: 'Analytics', desc: 'Distance buckets, speed distribution, fuel trends, personal records, and driving habits.' },
        tabFiles: { title: 'Files & Compare', desc: 'Manage uploaded CSV exports and compare any two date ranges side by side (e.g. winter vs summer).' },
        tabBlog: { title: 'Blog & Reports', desc: 'Data-driven telemetry research reports and practical guides for hybrid drivers.' },
        addCsv: { title: 'Add More CSVs', desc: 'Append newer months to your dataset — overlapping trips are deduplicated automatically.' },
        yearCardBtn: { title: 'Annual Summary Card (PNG)', desc: 'Generate a vertical MyAutoStats (4:5) card without addresses or dates — ready to share on social media.' },
        exportBtn: { title: 'Export Reports', desc: 'Save to PDF, generate a shareable PNG summary card, export clean Excel CSV, or copy text summary.' },
        privacyMask: { title: 'Hide Addresses (Screenshot Mode)', desc: 'Masks street names, house numbers, postal codes, and VINs — showing city names only.' },
        themeToggle: { title: 'Dark / Light Theme', desc: 'Switch between the dark cockpit HUD and the bright daylight theme.' },
        helpApp: { title: 'Guide & Methodology', desc: 'Learn how distance-weighted fuel economy and stop stitching work, plus local storage details.' },
        resetDb: { title: 'Clear Local Database', desc: 'Permanently removes all saved CSV files from your browser storage (IndexedDB) on this device.' },
        filtersBtn: { title: 'Filters & Stop Stitching', desc: 'Filter by date range, time of day, distance, fuel consumption, or adjust stop-stitching rules.' },
        ovMonthSeg: { title: 'Monthly Metric', desc: 'Switch the monthly chart between distance (km), weighted fuel economy (l/100), and trip count.' },
        ovActSeg: { title: 'Activity Metric', desc: 'Switch hourly and weekday breakdowns between trip count, distance, and fuel economy.' }
      },
      pillPrivacy: 'Privacy mode: cities only',
      btnFilters: 'Filters',
      mobExportLbl: 'Export & share',
      mobYearCard: 'Year Card',
      mobPng: 'PNG Card',
      mobPdf: 'Print / PDF',
      mobCsv: 'Excel CSV',
      mobMonthly: 'Monthly CSV',
      mobCopy: 'Copy text',
      ycSub: '1080 × 1350 px · 100% local, no addresses or dates',
      ycPreset12m: 'Last 12 months',
      ycPresetActive: 'Active filter',
      ycDownload: 'Download PNG',
      ycShare: 'Share',
      ycCopy: 'Copy image',
      ycClose: 'Close',
      ycEmptyTitle: 'Not enough data in this range',
      ycEmptyDesc: 'Generating the annual card requires at least 30 trips and 200 km in the selected date range.',
      ycSavedToast: 'Saved annual PNG card',
      ycCopiedToast: 'Copied card image to clipboard',
      mtabOverview: 'Overview',
      mtabTrips: 'Trips',
      mtabAnalytics: 'Analytics',
      mtabFiles: 'Files',
      expPng: 'Stats summary card (PNG)',
      expPngSub: 'Offline summary graphic card',
      expPrint: 'Print / Save PDF',
      expPrintSub: 'Active tab in crisp print layout',
      expCsv: 'Trips to Excel (.csv)',
      expCsvSub: 'Filtered rows & local time',
      expMonthly: 'Monthly summary (.csv)',
      expMonthlySub: 'Monthly km, liters & l/100',
      expShare: 'Copy summary',
      expShareSub: 'Stats, seasons & top corridors',

      tabOverview: 'Overview',
      tabTrips: 'Trips & Routes',
      tabAnalytics: 'Analytics',
      tabFiles: 'Files & Compare',
      tabBlog: 'Blog & Reports',

      stitchLabel: 'Stitch stops:',
      stitchOff: 'Off (raw segments)',
      stitch5: 'Gap ≤ 5 min',
      stitch10: 'Gap ≤ 10 min',
      stitch15: 'Gap ≤ 15 min',
      stitch30: 'Gap ≤ 30 min',
      stitchArea: 'Same stop area',

      filterDateFrom: 'From',
      filterDateTo: 'To',
      presetAll: 'All',
      preset30: '30 days',
      preset90: '90 days',
      presetYear: 'This year',
      searchPlaceholder: 'Search street, city or zip…',
      distAll: 'Any distance',
      distLt5: '< 5 km',
      dist5_20: '5–20 km',
      dist20_50: '20–50 km',
      distGt50: '> 50 km',
      fuelAll: 'Any fuel',
      fuelEco: 'Eco (<5.5)',
      fuelMid: 'Moderate (5.5–8)',
      fuelHigh: 'High (>8)',
      hideShortMoves: 'Hide < 0.5 km',
      advFilters: 'Year / Month / Day',
      clearFilters: 'Clear filters',
      filterYear: 'Year',
      filterMonth: 'Month',
      filterDow: 'Day of week',
      all: 'all',
      none: 'none',

      kpiTotalDist: 'Total distance',
      kpiTrips: 'Trips',
      kpiFuelWeighted: 'Weighted avg fuel',
      kpiAvgDist: 'Avg. distance',
      kpiTime: 'Total drive time',
      kpiSpan: 'Day span',

      cardMonthly: 'Monthly activity',
      cardFuel: 'Fuel split (by km) & seasons',
      cardHours: 'Departure hours (full 24h)',
      cardDow: 'Activity by day of week',
      cardCorridors: 'Frequent corridors (Outbound ↔ Return)',
      seeAllRoutes: 'All trips & routes →',
      segTrips: 'trips',
      seasonWarm: 'Warm (Apr–Oct)',
      seasonCold: 'Cold (Nov–Mar)',

      fuelEcoLbl: 'Eco (<5.5)',
      fuelMidLbl: 'Moderate (5.5–8)',
      fuelHighLbl: 'High (>8)',

      tblFrom: 'From',
      tblTo: 'To',
      tblDate: 'Date',
      tblDist: 'Distance',
      tblFuel: 'l/100',
      tblLiters: 'Liters',
      tblTime: 'Drive time',
      tblSpeed: 'km/h',
      tblType: 'Segments',
      mapLink: 'GMaps ↗',

      cardScatter: 'Fuel consumption by trip distance',
      scatterLog: 'Log',
      scatterLinear: 'Lin',
      cardHeatmap: 'Activity heatmap (day × full 24h)',
      cardCalHeat: 'Activity calendar (km/day)',
      cardFuelTrend: 'Weighted fuel trend over time',
      cardLenFuel: 'Trip distance vs weighted fuel',
      cardSpdFuel: 'Average speed vs weighted fuel',
      cardRecords: 'Records',
      hmLess: 'less',
      hmMore: 'more',

      recLongest: 'Longest trip',
      recBestDay: 'Best day (km)',
      recStreak: 'Longest streak',
      recBusyDay: 'Most trips in 1 day',
      recBestEff: 'Best efficiency',
      recWorstEff: 'Highest fuel',
      recFastest: 'Fastest avg speed (≥5 km)',

      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      daysShort: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
      daysFull: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],

      cardFreqRoutes: 'Frequent routes',
      cardTripsList: 'All trips',

      filesTitle: 'Imported CSV files (browser storage)',
      filesAddBtn: '+ Add more CSV files',
      compareTitle: 'CSV File Comparator (duplicates & diff inspector)',
      compareHint: 'Select two imported files or pick two files from disk to verify whether one contains the same trips as the other.',
      compareRunBtn: 'Compare selected files',
      compareDropBtn: 'Compare 2 local CSV files',

      helpTitle: 'User Guide & Privacy',
      helpSub: 'How MyAutoStats protects your CSV files, and how metrics, filters, and charts work',
      helpSections: [
        {
          highlight: true,
          title: 'Privacy, Security & Local Storage',
          items: [
            {
              lbl: 'Zero server for CSV data (offline bundle enforces connect-src \'none\')',
              desc: 'Neither the author nor any backend server receives, reads, or collects your CSV files, addresses, or driving stats. Analysis and PNG rendering run 100% locally in your browser. The standalone offline file (myautostats.html) additionally enforces connect-src \'none\' (blocking fetch/XHR/WebSocket/sendBeacon).'
            },
            {
              lbl: 'Local storage (IndexedDB + localStorage) & Demo Mode',
              desc: 'Uploaded CSV files, stitching preferences, language, and theme stay strictly on your device. “Clear CSV” erases all stored files immediately. “Try Demo” generates fictional sample trips in RAM only.'
            },
            {
              lbl: '“Hide addresses” & forced privacy on Annual Wrapped Card',
              desc: '“Hide addresses” masks street names, house numbers, postal codes, and 17-character VINs across tabs and exports (cities only). The [re:auto] card enforces privacy automatically — showing city names only, never street addresses, house numbers, postal codes, VINs, or record/streak dates.'
            },
            {
              lbl: 'Contact',
              desc: 'Questions, feedback, or CSV format requests for other car brands? Email info@myautostats.com.'
            }
          ]
        },
        {
          title: 'Annual Summary Card — [re:auto] (Wrapped PNG)',
          items: [
            {
              lbl: '1080 × 1350 px (4:5) card optimized for mobile & social sharing',
              desc: 'Click “[re:auto]” in the top bar to preview a 6-block card: header & driver archetype, big three (distance + Earth circumference, weighted fuel, driving time), best vs worst full month, records (lowest fuel ≥15 km & longest trip), Mon–Fri vs weekend rhythm + DST-safe day streak, and range footer.'
            },
            {
              lbl: 'Date range, minimum data & sharing',
              desc: 'Choose the latest year, last 12 months, or active date filter (distance, fuel, and weekday filters are ignored). Requires ≥30 trips and ≥200 km. Download PNG, copy image to clipboard (desktop), or share natively on mobile via Web Share API.'
            }
          ]
        },
        {
          title: 'Stop Stitching, Filters & Smart Search',
          items: [
            {
              lbl: 'Stop stitching & multi-file deduplication',
              desc: 'Inside “Filters”, merge short stops (≤ 5–30 min, optionally same stop area) so distance and fuel sum up without parked time distorting average speed. Overlapping CSV files merge automatically by ISO 8601 start timestamp, keeping higher decimal precision.'
            },
            {
              lbl: 'Smart address search & removable pills',
              desc: 'Autocomplete separates entire streets from exact addresses, ignores diacritics and street prefixes, and never mixes departure + arrival tokens. Active filters appear below as one-click removable pills.'
            }
          ]
        },
        {
          title: 'Overview, Trips, Analytics & Google Maps',
          items: [
            {
              lbl: 'Weighted fuel economy, scatter plot & interactive charts',
              desc: 'Fuel is always distance-weighted (ΣL / Σkm × 100) with a ≥ 3 km vs < 3 km cold-engine breakdown. The Analytics scatter plot (log/linear scale) charts the fuel stabilization curve across trip lengths.'
            },
            {
              lbl: 'Trips, Route cards & clean Google Maps links',
              desc: 'Click any frequent-route card to filter the trips table. “Maps” links automatically clean unindexed highway names from HERE Maps so Google Maps resolves stops reliably.'
            }
          ]
        },
        {
          title: 'Files, Exports, Theme & Mobile UX',
          items: [
            {
              lbl: 'CSV Comparator & 6 export formats',
              desc: 'Compare any two CSV files, print/save PDF, generate a 1200×740 PNG summary card or 1080×1350 annual card, export trips or monthly reports to Excel CSV (with formula-injection protection), or copy a text summary.'
            },
            {
              lbl: 'Paper-terracotta light theme & mobile-first navigation',
              desc: 'Defaults to the high-contrast warm paper-terracotta light theme. Mobile devices use a 4-tab bottom navigation bar and stacked trip cards.'
            }
          ]
        }
      ],

      noMatches: 'No trips match the active filters.'
    }
  };

  let currentLang = 'pl';

  function setLang(lang) {
    currentLang = DICT[lang] ? lang : 'pl';
  }

  function getLang() {
    return currentLang;
  }

  function t(key) {
    return DICT[currentLang][key] ?? DICT.pl[key] ?? key;
  }

  NS.i18n = { DICT, setLang, getLang, t };
})(typeof window !== 'undefined' ? window : globalThis);
