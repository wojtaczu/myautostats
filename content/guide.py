"""Bilingual cockpit user guide (/pl/instrukcja/ & /en/guide/).

Every tab name, button label, filter option, unit, export format, and storage
detail matches the actual MyAutoStats cockpit (src/index.html & src/js/*).
"""
from __future__ import annotations

GUIDE_PAGES = {
    "pl": {
        "title": "Instrukcja obsługi kokpitu CSV — MyAutoStats",
        "meta_desc": "Kompletna instrukcja MyAutoStats: co zrobić po wgraniu CSV, opis 5 zakładek, sklejania postojów, tankowań, backupu JSON, eksportów i [re:auto].",
        "h1": "Instrukcja obsługi kokpitu MyAutoStats",
        "lead": "Krok po kroku: jak wgrać plik CSV (albo uruchomić Demo), co dokładnie możesz sprawdzić w każdej z 5 zakładek kokpitu, jak skalibrować spalanie z dystrybutorem i jak bezpiecznie zapisać lub udostępnić wyniki — 100% lokalnie w przeglądarce.",
        "updated": "2026-12-29",
        "body_html": """
<div class="method-box">
  <div class="method-box-title">Szybki start (30 sekund)</div>
  <ol style="margin:6px 0 0;padding-left:18px">
    <li>Masz plik? Upuść jeden lub kilka plików <strong>.csv</strong> (MyToyota, Lexus Link+, Volvo Cars albo dowolny inny arkusz przez Universal CSV Mapper) na <a href="/pl/"><strong>stronie głównej kokpitu</strong></a>.</li>
    <li>Nie masz jeszcze pliku? Kliknij <strong>„Zobacz Demo”</strong> — fikcyjne trasy powstaną wyłącznie w pamięci RAM (nie nadpiszą Twoich zapisanych danych).</li>
    <li>Chcesz najpierw pobrać eksport z auta? Zobacz <a href="/pl/analizy/jak-wyeksportowac-przejazdy-mytoyota-csv/">poradnik eksportu MyToyota krok po kroku</a>, <a href="/pl/marki/">listę obsługiwanych marek</a> albo <a href="/pl/analizy/eu-data-act-jak-bezplatnie-pobrac-dane-z-auta-csv/">przewodnik EU Data Act</a>.</li>
  </ol>
</div>

<h2>1. Wgrywanie plików CSV i inne marki (Universal CSV Mapper)</h2>
<ul>
  <li><strong>Wiele plików naraz i brak duplikatów:</strong> możesz wrzucić kilka miesięcznych lub rocznych eksportów jednocześnie albo dogrywać nowe pliki przyciskiem <strong>„Dodaj CSV”</strong> w górnym pasku. Nakładające się przejazdy są automatycznie scalane z zachowaniem wariantu o większej precyzji zapisu (np. 2 miejsca po przecinku zamiast 1).</li>
  <li><strong>Volvo Cars (PHEV / EV / ICE):</strong> po wgraniu dziennika podróży CSV z kolumną energii kokpit automatycznie aktywuje metryki dual-fuel (<code>L/100 km</code> + <code>kWh/100 km</code>).</li>
  <li><strong>Dowolna inna marka (Universal CSV Mapper):</strong> jeśli struktura kolumn nie jest formatem MyToyota, Lexus Link+ ani Volvo Cars, pojawi się przycisk <strong>„Mapuj kolumny ręcznie →”</strong>. Wskaż separator (<code>;</code>, <code>,</code> lub <code>Tab</code>), datę startu, dystans oraz opcjonalnie paliwo, energię (<code>kWh</code>), przebieg i adresy. Zaznacz <em>„Zapamiętaj ten układ kolumn w przeglądarce”</em>, żeby kolejne eksporty z tej samej aplikacji wczytywały się jednym kliknięciem.</li>
  <li><strong>Gdzie trafiają dane?</strong> Wyłącznie do lokalnej bazy <code>IndexedDB</code> w Twojej przeglądarce. Żaden plik CSV, adres ani VIN nie jest wysyłany na serwer.</li>
</ul>

<h2>2. Co możesz zrobić po wgraniu plików? (Przegląd 5 zakładek)</h2>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Zakładka</th><th>Co tam znajdziesz</th><th>Do czego użyć</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Przegląd</strong></td>
        <td>Karty KPI (ważone spalanie, dystans, litry), <em>Aktywność miesięczna</em>, <em>Udział spalania i sezony</em>, <em>Godziny wyjazdu (0–23)</em>, <em>Aktywność wg dnia tygodnia</em>, <em>Najczęstsze korytarze (Tam ↔ Z powrotem)</em>.</td>
        <td>Szybka diagnoza, ile naprawdę palisz w roku, w które miesiące i pory dnia zużywasz najwięcej paliwa oraz jak wypada trasa w obie strony.</td>
      </tr>
      <tr>
        <td><strong>Przejazdy i trasy</strong></td>
        <td>Zgrupowane powtarzalne trasy oraz tabela <em>Wszystkie przejazdy</em> z wyszukiwaniem, sortowaniem i szczegółami każdego odcinka.</td>
        <td>Porównanie spalania na tej samej trasie (np. praca ↔ dom), wyłapanie najdroższych przejazdów i kontrola sklejonych postojów.</td>
      </tr>
      <tr>
        <td><strong>Analizy</strong></td>
        <td><em>Rekordy</em>, wykres rozrzutu (<em>Spalanie według długości trasy</em>), <em>Długość trasy a ważone spalanie</em>, <em>Średnia prędkość a ważone spalanie</em>, <em>Trend ważonego spalania w czasie</em>, <em>Mapa aktywności (dzień × pełna doba)</em> oraz <em>Kalendarz aktywności</em>.</td>
        <td>Sprawdzenie efektu zimnego silnika (&lt; 3–5 km), znalezienie „krzywej U” prędkości i ocena, czy jazda staje się oszczędniejsza w czasie.</td>
      </tr>
      <tr>
        <td><strong>Pliki i porównanie</strong></td>
        <td>Lista zaimportowanych plików CSV, <em>Porównywarka plików CSV</em> (dwa okresy/auta obok siebie), <em>Backup i przenośność lokalnej bazy (.json)</em> oraz <em>Przypomnij za 90 dni (.ics)</em>.</td>
        <td>Porównanie zimy z latem lub dwóch aut, przeniesienie danych między komputerami/przeglądarkami i regularna archiwizacja.</td>
      </tr>
      <tr>
        <td><strong>Tankowania</strong></td>
        <td><em>Dziennik tankowań — komputer vs dystrybutor</em>, przełącznik globalnej korekty spalania na wszystkich wykresach (automatyczna z tankowań lub ręczna %) oraz wybór paliwa dla CO₂ (<code>Pb95/E10: 2,31 kg/L</code>, <code>Diesel: 2,68 kg/L</code>, <code>LPG: 1,61 kg/L</code>).</td>
        <td>Wyznaczenie realnego błędu komputera pokładowego, policzenie faktycznego kosztu z paragonów i przeliczenie emisji CO₂.</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>3. Filtry i sklejanie krótkich postojów</h2>
<p>Kliknij <strong>„Filtry”</strong> w kokpicie, aby rozwinąć pasek ustawień — wszystkie wykresy, KPI i eksporty przeliczą się natychmiast na bieżącym podzbiorze:</p>
<ul>
  <li><strong>Sklejanie postojów:</strong> domyślnie ustawione na <strong>Przerwa ≤ 10 min</strong> (możesz wybrać: <em>Wyłączone</em>, <em>≤ 5 min</em>, <em>≤ 10 min</em>, <em>≤ 15 min</em> lub <em>≤ 30 min</em>). Opcja <strong>„Ten sam rejon postoju”</strong> pilnuje, by łączyć tylko realne krótkie przerwy (np. tankowanie lub kawa), a kilometry i litry zawsze sumują się dokładnie.</li>
  <li><strong>Zakres dat i przedziały:</strong> pola <em>Od / Do</em>, filtr dystansu (<code>&lt; 5 km</code>, <code>5–20 km</code>, <code>20–50 km</code>, <code>&gt; 50 km</code>) oraz filtr spalania (<em>Eco &lt; 5.5</em>, <em>Średnie 5.5–8</em>, <em>Wysokie &gt; 8</em>).</li>
  <li><strong>Szybkie przełączniki:</strong> <strong>„Ukryj &lt; 0.5 km”</strong> (odcina przeparkowania spod bloku i myjni) oraz <strong>„Rok / Miesiąc / Dzień”</strong> do precyzyjnego wyboru konkretnych miesięcy czy dni tygodnia.</li>
</ul>

<h2>4. Jednostki, waluta i cena paliwa</h2>
<p>W górnym pasku kokpitu (przycisk <code>l/100 · km</code>) zmienisz sposób wyświetlania w całym narzędziu:</p>
<ul>
  <li><strong>Spalanie:</strong> <code>l/100</code>, <code>MPG UK</code> lub <code>MPG US</code>.</li>
  <li><strong>Dystans:</strong> <code>km</code> lub <code>mi</code>.</li>
  <li><strong>Waluta:</strong> <code>PLN</code>, <code>EUR</code>, <code>GBP</code> lub <code>USD</code>.</li>
  <li><strong>Cena paliwa (opc. / L):</strong> wpisz średnią cenę litra, aby kokpit pokazał przybliżone koszty tras i okresów także bez wprowadzania pełnych paragonów.</li>
</ul>
<p>Jeśli potrzebujesz też szybkiego przeliczania <code>km/l</code> albo symulacji kosztów zakupu auta bez pliku CSV, sprawdź <a href="/pl/kalkulatory/">6 kalkulatorów spalania i TCO</a> (każdy wynik zapiszesz jako link do udostępnienia).</p>

<h2>5. Menu „Eksportuj”, backup JSON i przypomnienie co kwartał</h2>
<ul>
  <li><strong>Drukuj / Zapisz PDF</strong> — aktywna zakładka przygotowana do druku na jasnym tle.</li>
  <li><strong>Karta statystyk (PNG)</strong> — grafika podsumowania generowana lokalnie (offline) do szybkiego wrzucenia na forum lub czat.</li>
  <li><strong>Przejazdy do Excela (.csv)</strong> — aktualnie odfiltrowane trasy z lokalnym czasem (z ochroną przed CSV Formula Injection).</li>
  <li><strong>Raport miesięczny (.csv)</strong> — zbiorcze zestawienie kilometrów, spalonych litrów i średniej ważonej <code>l/100</code> dla każdego miesiąca.</li>
  <li><strong>Kopiuj podsumowanie</strong> — gotowy tekstowy raport ze statystykami, sezonami i trasami do schowka.</li>
  <li><strong>Backup bazy (.json) i przywracanie:</strong> w zakładce <em>Pliki i porównanie</em> pobierzesz <strong>jeden plik <code>.json</code></strong> zawierający wszystkie Twoje CSV, wpisy z dziennika tankowań, zapamiętane profile CSV Mappera i ustawienia — idealne do przeniesienia na inne urządzenie lub archiwum na dysku.</li>
  <li><strong>Przypomnij za 90 dni (.ics):</strong> pobiera plik kalendarza, który co kwartał przypomni o dograniu świeżego eksportu CSV zanim aplikacja producenta skasuje starszą historię.</li>
</ul>

<h2>6. Prywatność, „Ukryj adresy” i generator [re:auto]</h2>
<ul>
  <li><strong>„Ukryj adresy”</strong> (przycisk w górnym pasku) — jednym kliknięciem maskuje nazwy ulic, numery domów, kody pocztowe i 17-znakowe numery VIN w widokach i eksportach (zostają same nazwy miast).</li>
  <li><strong>Karta roczna <a href="/pl/re-auto/">[re:auto]</a></strong> — tworzy podsumowanie roku z archetypem kierowcy i wykresami w formacie <strong>4:5 (<code>1080×1350</code>)</strong> oraz <strong>Story 9:16 (<code>1080×1920</code>)</strong>, w 3 układach (<em>Chronograf</em>, <em>Licznik</em>, <em>Plakat</em>) i 4 paletach (<em>Neon</em>, <em>Obsidian</em>, <em>Acid</em>, <em>Jasna</em>). Prywatność jest wymuszona automatycznie — zero ulic, VIN i dokładnych dat.</li>
  <li><strong>„Usuń CSV” / „Wyczyść bazę”</strong> — natychmiast kasuje lokalną bazę <code>IndexedDB</code> (pliki CSV i dziennik tankowań).</li>
</ul>

<h2>7. Instalacja PWA i tryb 100% offline</h2>
<p>MyAutoStats działa jako aplikacja <strong>PWA</strong> — w przeglądarce możesz wybrać <em>„Zainstaluj aplikację” / „Dodaj do ekranu głównego”</em>. Service Worker buforuje wyłącznie powłokę aplikacji (HTML, CSS, JS, lokalne czcionki i ikony) i <strong>nigdy nie zapisuje w cache plików CSV ani backupów <code>.json</code></strong>. Dla maksymalnej izolacji dostępna jest też jednoplikowa wersja offline (<code>myautostats.html</code>) z blokadą sieci <code>connect-src 'none'</code>.</p>

<h2>8. Najczęstsze problemy (szybka checklista)</h2>
<ul>
  <li><strong>Plik CSV się nie rozpoznaje:</strong> użyj <strong>Universal CSV Mapper</strong> (wskazując separator i kolumny) albo podeślij zanonimizowany nagłówek + 10–15 wierszy bez VIN przez stronę <a href="/pl/kontakt/">Kontakt</a>.</li>
  <li><strong>Średnia jest inna niż w Excelu:</strong> Excelowa funkcja <code>=ŚREDNIA()</code> traktuje odcinek 1 km tak samo jak trasę 180 km. Kokpit liczy <code>ΣL / Σkm × 100</code> (średnią ważoną dystansem) — szczegóły w <a href="/pl/analizy/srednia-arytmetyczna-vs-wazona-spalanie-blad-excela/">artykule o błędzie średniej arytmetycznej</a>.</li>
  <li><strong>Dwa tankowania dają dziwny błąd komputera:</strong> użyj co najmniej 3–4 tankowań pod korek i upewnij się, że daty wpisów pokrywają ten sam okres co wgrane pliki CSV.</li>
  <li><strong>Chcesz wyczyścić dane po teście:</strong> tryb <em>Zobacz Demo</em> nie zapisuje się do bazy i znika po odświeżeniu; prawdziwe pliki usuniesz przyciskiem <strong>„Usuń CSV”</strong> (zalecamy wcześniej pobrać backup <code>.json</code>).</li>
</ul>

<div class="cta-banner" style="margin-top:26px">
  <div>
    <div class="cta-banner-title">Masz więcej pytań albo chcesz od razu przetestować kokpit?</div>
    <div class="cta-banner-sub">Przejdź do aktualnego FAQ lub uruchom kokpit na własnym pliku CSV albo w Trybie Demo.</div>
  </div>
  <div style="display:flex;gap:8px;flex-wrap:wrap">
    <a class="dbtn" href="/pl/" style="text-decoration:none">Otwórz kokpit CSV →</a>
    <a class="tbtn" href="/pl/faq/" style="text-decoration:none">Zobacz FAQ →</a>
    <a class="tbtn" href="/pl/prywatnosc/" style="text-decoration:none">Prywatność i RODO →</a>
  </div>
</div>
""",
    },
    "en": {
        "title": "CSV Cockpit User Guide — MyAutoStats",
        "meta_desc": "Complete MyAutoStats user guide: what to do after uploading CSV files, all 5 tabs, stop stitching, fuel log calibration, JSON backup, exports & [re:auto].",
        "h1": "MyAutoStats Cockpit User Guide",
        "lead": "Step-by-step walkthrough: how to upload your CSV (or launch Demo mode), what you can explore in each of the 5 cockpit tabs, how to calibrate computer vs. pump fuel burn, and how to back up or share stats safely — 100% locally in your browser.",
        "updated": "2026-12-29",
        "body_html": """
<div class="method-box">
  <div class="method-box-title">Quick start (30 seconds)</div>
  <ol style="margin:6px 0 0;padding-left:18px">
    <li>Already have a file? Drop one or more <strong>.csv</strong> exports (MyToyota, Lexus Link+, Volvo Cars, or any other spreadsheet via Universal CSV Mapper) on the <a href="/en/"><strong>cockpit home page</strong></a>.</li>
    <li>No CSV on hand yet? Click <strong>“Try Demo”</strong> — synthetic trips are generated strictly in RAM and never overwrite your saved files or refuel log.</li>
    <li>Need to export trips from your car app first? Check the <a href="/en/insights/how-to-export-mytoyota-trips-csv/">MyToyota CSV export guide</a>, <a href="/en/brands/">supported brands hub</a>, or <a href="/en/insights/eu-data-act-how-to-download-your-car-data-free/">EU Data Act guide</a>.</li>
  </ol>
</div>

<h2>1. Uploading CSV Files &amp; Other Brands (Universal CSV Mapper)</h2>
<ul>
  <li><strong>Multi-file import &amp; smart deduplication:</strong> drop multiple overlapping monthly or yearly exports at once, or append newer files anytime with <strong>“Add CSV”</strong> in the top bar. Overlapping trips are merged automatically while keeping the higher-precision record (e.g. 2 decimal places over 1).</li>
  <li><strong>Volvo Cars (PHEV / EV / ICE):</strong> when a driving journal CSV includes battery energy, dual-fuel metrics (<code>L/100 km</code> + <code>kWh/100 km</code>) activate automatically.</li>
  <li><strong>Any other brand (Universal CSV Mapper):</strong> if a CSV layout does not match MyToyota, Lexus Link+, or Volvo Cars, click <strong>“Map columns manually →”</strong>. Pick delimiter (<code>;</code>, <code>,</code>, or <code>Tab</code>), start date, distance, and optional fuel, energy (<code>kWh</code>), odometer, and address columns. Tick <em>“Remember this column layout in browser”</em> so future exports load in one click.</li>
  <li><strong>Where does data live?</strong> Strictly inside your browser's local <code>IndexedDB</code>. Zero CSV files, addresses, or VINs are uploaded to any server.</li>
</ul>

<h2>2. What Can You Do After Uploading? (All 5 Tabs)</h2>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Tab</th><th>What is inside</th><th>Best used for</th></tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Overview</strong></td>
        <td>Distance-weighted KPI cards, monthly activity, fuel share &amp; seasons, departure hours (0–23), weekday split, and frequent corridors (Outbound ↔ Return).</td>
        <td>Seeing your true annual fuel economy, winter vs. summer impact, time-of-day habits, and round-trip differences at a glance.</td>
      </tr>
      <tr>
        <td><strong>Trips &amp; routes</strong></td>
        <td>Grouped recurring routes plus the full searchable, sortable <em>All trips</em> table with per-trip breakdown.</td>
        <td>Comparing repeated commutes (e.g. home ↔ office), spotting expensive journeys, and verifying stitched stops.</td>
      </tr>
      <tr>
        <td><strong>Analytics</strong></td>
        <td>Records, scatter plot (consumption vs. trip length), distance bucket vs. weighted fuel burn, average speed vs. fuel burn, fuel trend over time, activity heatmap (weekday × hour), and calendar heatmap.</td>
        <td>Measuring cold-start short-trip penalties (&lt; 3–5 km), finding your speed efficiency curve, and tracking long-term trends.</td>
      </tr>
      <tr>
        <td><strong>Files &amp; compare</strong></td>
        <td>Imported CSV file list, side-by-side <em>CSV File Comparison</em>, full <em>local JSON backup &amp; restore</em>, and <em>Remind in 90 days (.ics)</em>.</td>
        <td>Comparing two periods or cars, migrating data between browsers/devices, and archiving trip logs locally.</td>
      </tr>
      <tr>
        <td><strong>Fuel Log</strong></td>
        <td><em>Tank-to-tank refuel log</em> (dashboard vs. pump), global correction toggle across all charts (auto-calibrated or manual %), and CO₂ fuel factor selector (<code>Petrol/E10: 2.31 kg/L</code>, <code>Diesel: 2.68 kg/L</code>, <code>LPG: 1.61 kg/L</code>).</td>
        <td>Measuring on-board computer optimism, tracking real pump spending, and estimating real CO₂ emissions.</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>3. Filters &amp; Short-Stop Stitching</h2>
<p>Open <strong>“Filters”</strong> inside the cockpit — every KPI, chart, table, and export recalculates instantly:</p>
<ul>
  <li><strong>Stop stitching:</strong> defaults to <strong>Gap ≤ 10 min</strong> (choose <em>Off</em>, <em>≤ 5 min</em>, <em>≤ 10 min</em>, <em>≤ 15 min</em>, or <em>≤ 30 min</em>). Keep <strong>“Same stop area”</strong> enabled to merge only genuine quick stops (fuel or coffee breaks) while preserving exact distance and fuel totals.</li>
  <li><strong>Date &amp; bucket filters:</strong> <em>From / To</em> dates, distance buckets (<code>&lt; 5 km</code>, <code>5–20 km</code>, <code>20–50 km</code>, <code>&gt; 50 km</code>), and consumption bands (<em>Eco &lt; 5.5</em>, <em>Mid 5.5–8</em>, <em>High &gt; 8</em>).</li>
  <li><strong>Quick toggles:</strong> <strong>“Hide &lt; 0.5 km”</strong> (excludes parking shuffles) and <strong>“Year / Month / Day”</strong> selectors for surgical comparisons.</li>
</ul>

<h2>4. Units, Currency &amp; Fuel Price</h2>
<p>Click the unit button (<code>l/100 · km</code>) in the top bar to switch display units across the cockpit:</p>
<ul>
  <li><strong>Fuel economy:</strong> <code>l/100</code>, <code>MPG UK</code>, or <code>MPG US</code>.</li>
  <li><strong>Distance:</strong> <code>km</code> or <code>mi</code>.</li>
  <li><strong>Currency:</strong> <code>PLN</code>, <code>EUR</code>, <code>GBP</code>, or <code>USD</code>.</li>
  <li><strong>Fuel price (opt. / L):</strong> enter an average price per liter to display estimated trip and period costs even before logging full pump receipts.</li>
</ul>
<p>Need <code>km/l</code> conversion or TCO modeling without uploading a CSV? Open the <a href="/en/calculators/">6 fuel &amp; TCO calculators</a> — every scenario can be shared via its URL.</p>

<h2>5. Export Menu, JSON Backup &amp; Quarterly Reminder</h2>
<ul>
  <li><strong>Print / Save PDF</strong> — active tab formatted on a clean light background.</li>
  <li><strong>Stats card (PNG)</strong> — offline summary graphic ready to share in forums or chats.</li>
  <li><strong>Trips to Excel (.csv)</strong> — currently filtered trips in local time (protected against CSV Formula Injection).</li>
  <li><strong>Monthly report (.csv)</strong> — aggregated distance, liters, and distance-weighted fuel economy per month.</li>
  <li><strong>Copy summary</strong> — plain-text recap of stats, seasons, and routes copied to clipboard.</li>
  <li><strong>Full backup (.json) &amp; restore:</strong> in <em>Files &amp; compare</em>, download a single <code>.json</code> file containing imported CSVs, refuel entries, saved CSV Mapper schemas, and preferences — zero cloud sync required.</li>
  <li><strong>Remind in 90 days (.ics):</strong> downloads a calendar event reminding you to export fresh trips before your OEM app trims older history.</li>
</ul>

<h2>6. Privacy Masking, “Hide addresses” &amp; [re:auto]</h2>
<ul>
  <li><strong>“Hide addresses”</strong> (top bar button) — masks street names, house numbers, postal codes, and 17-character VINs across views and exports (leaving only city names).</li>
  <li><strong><a href="/en/re-auto/">[re:auto]</a> annual card</strong> — generates a driving year-in-review with driver archetype in <strong>4:5 (<code>1080×1350</code>)</strong> and <strong>Story 9:16 (<code>1080×1920</code>)</strong>, across 3 layouts (<em>Chronograph</em>, <em>Ticket</em>, <em>Poster</em>) and 4 palettes (<em>Neon</em>, <em>Obsidian</em>, <em>Acid</em>, <em>Light</em>). Privacy is enforced automatically — zero street addresses, VINs, or exact dates.</li>
  <li><strong>“Delete CSV” / “Clear database”</strong> — immediately wipes local <code>IndexedDB</code> storage (CSVs and refuel entries).</li>
</ul>

<h2>7. PWA Install &amp; 100% Offline Bundle</h2>
<p>MyAutoStats installs as a <strong>PWA</strong> via your browser's <em>“Install app” / “Add to Home Screen”</em> prompt. The Service Worker caches only the app shell (HTML, CSS, JS, self-hosted fonts, icons) and <strong>never caches CSV files or <code>.json</code> backups</strong>. For strict network isolation, the standalone offline file (<code>myautostats.html</code>) enforces <code>connect-src 'none'</code>.</p>

<h2>8. Troubleshooting Checklist</h2>
<ul>
  <li><strong>CSV format not recognized:</strong> use <strong>Universal CSV Mapper</strong> to map delimiter and columns manually, or share an anonymized header + 10–15 sample rows (without VIN) via the <a href="/en/contact/">Contact page</a>.</li>
  <li><strong>Different average than Excel:</strong> Excel's <code>AVERAGE()</code> weights a 1 km hop identically to a 180 km road trip. MyAutoStats calculates <code>ΣL / Σkm × 100</code> — read <a href="/en/insights/arithmetic-vs-distance-weighted-fuel-economy-mistake/">why arithmetic averages mislead</a>.</li>
  <li><strong>Odd dashboard-vs-pump error:</strong> log at least 3–4 full brim-to-brim refuels covering the same date span as your imported CSV files.</li>
  <li><strong>Clearing test data:</strong> <em>Try Demo</em> lives strictly in RAM and resets on refresh; real files are removed with <strong>“Delete CSV”</strong> (grab a <code>.json</code> backup first if you want to keep them).</li>
</ul>

<div class="cta-banner" style="margin-top:26px">
  <div>
    <div class="cta-banner-title">Still have questions or ready to test your own logs?</div>
    <div class="cta-banner-sub">Browse the updated FAQ or open the cockpit with your CSV file or Demo Mode.</div>
  </div>
  <div style="display:flex;gap:8px;flex-wrap:wrap">
    <a class="dbtn" href="/en/" style="text-decoration:none">Open CSV Cockpit →</a>
    <a class="tbtn" href="/en/faq/" style="text-decoration:none">Read FAQ →</a>
    <a class="tbtn" href="/en/privacy/" style="text-decoration:none">Privacy &amp; GDPR →</a>
  </div>
</div>
""",
    },
}
