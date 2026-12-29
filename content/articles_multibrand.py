"""Bilingual multi-brand expansion: supported brands hub (/pl/marki/, /en/brands/) + 2 guides.

Every technical detail matches the actual MyAutoStats parser (src/js/core/csv-parser.js)
and Universal CSV Mapper (src/js/core/csv-mapper.js).
"""
from __future__ import annotations

BRANDS_PAGES = {
    "pl": {
        "title": "Obsługiwane marki i formaty CSV — MyAutoStats",
        "meta_desc": "Sprawdź, które marki i aplikacje samochodowe (MyToyota, Lexus, Volvo, VW/Škoda, BMW, Spritmonitor, Fuelio) przeanalizujesz lokalnie w MyAutoStats.",
        "h1": "Obsługiwane marki i formaty CSV",
        "lead": "MyAutoStats nie jest narzędziem wyłącznie dla Toyoty. Natywne parsery obsługują już MyToyota, Lexus Link+ i Volvo Cars (w tym dual-fuel kWh dla PHEV/EV), a wbudowany Universal CSV Mapper pozwala wczytać niemal dowolny arkusz przejazdów lub tankowań.",
        "body_html": """
<h2>1. Tabela kompatybilności marek i aplikacji</h2>
<p>Poniższa lista pokazuje aktualny stan obsługi w kokpicie <strong>MyAutoStats</strong> (stan na grudzień 2026 r.). Niezależnie od marki wszystkie pliki <code>.csv</code> przetwarzane są wyłącznie w pamięci Twojej przeglądarki — zero konta i zero wysyłki danych na serwer.</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Marka / aplikacja</th>
        <th>Status w MyAutoStats</th>
        <th>Paliwo + kWh</th>
        <th>Jak pobrać dane?</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>MyToyota</strong> (HEV / PHEV / ICE)</td>
        <td><strong>Natywny parser</strong></td>
        <td>L/100 km</td>
        <td><a href="/pl/analizy/jak-wyeksportowac-przejazdy-mytoyota-csv/">Poradnik eksportu CSV krok po kroku →</a></td>
      </tr>
      <tr>
        <td><strong>Lexus Link+</strong> (HEV / PHEV / EV)</td>
        <td><strong>Natywny parser</strong></td>
        <td>L/100 km</td>
        <td>Ta sama struktura eksportu co MyToyota; patrz <a href="/pl/analizy/eu-data-act-toyota-lexus-volvo-dane-auta-csv/">Toyota / Lexus / Volvo: CSV vs portal →</a></td>
      </tr>
      <tr>
        <td><strong>Volvo Cars</strong> (PHEV / EV / ICE)</td>
        <td><strong>Natywny parser (dual-fuel)</strong></td>
        <td><strong>L + kWh/100 km</strong></td>
        <td>Dziennik podróży → CSV. <a href="/pl/analizy/volvo-cars-csv-spalanie-kwh-phev-ev-poradnik/">Pełny poradnik Volvo Cars CSV →</a></td>
      </tr>
      <tr>
        <td><strong>VW, Škoda, Audi, SEAT, Cupra</strong></td>
        <td><strong>CSV Mapper</strong> (natywny w kolejce)</td>
        <td>Tak (jeśli w pliku)</td>
        <td><a href="/pl/analizy/eu-data-act-vw-group-skoda-audi-seat-cupra-dane-auta/">Przewodnik VW Group EU Data Act Portal →</a></td>
      </tr>
      <tr>
        <td><strong>BMW / MINI</strong> (CarData)</td>
        <td><strong>CSV Mapper</strong> (natywny w kolejce)</td>
        <td>Tak (jeśli w pliku)</td>
        <td><a href="/pl/analizy/eu-data-act-bmw-cardata-jak-pobrac-dane-telematyczne/">Przewodnik BMW CarData i EU Data Act →</a></td>
      </tr>
      <tr>
        <td><strong>Spritmonitor / Fuelio</strong></td>
        <td><strong>CSV Mapper</strong></td>
        <td>Tak (jeśli w pliku)</td>
        <td><a href="/pl/analizy/spritmonitor-fuelio-vs-excel-vs-lokalny-kokpit/">Spritmonitor / Fuelio vs lokalny kokpit →</a></td>
      </tr>
      <tr>
        <td><strong>Hyundai Bluelink / Kia Connect</strong></td>
        <td>CSV Mapper / czekamy na próbki</td>
        <td>Zależy od eksportu</td>
        <td><a href="/pl/kontakt/">Wyślij zanonimizowany nagłówek CSV →</a></td>
      </tr>
      <tr>
        <td><strong>Renault / Dacia / Ford / Stellantis</strong></td>
        <td>CSV Mapper / czekamy na próbki</td>
        <td>Zależy od eksportu</td>
        <td><a href="/pl/analizy/eu-data-act-jak-bezplatnie-pobrac-dane-z-auta-csv/">Sprawdź ścieżkę EU Data Act →</a></td>
      </tr>
      <tr>
        <td><strong>Tesla / TeslaMate</strong></td>
        <td>CSV Mapper</td>
        <td>kWh/100 km</td>
        <td>Ręczne wskazanie kolumny dystansu, daty i energii w mapperze</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>2. Kiedy użyć natywnego parsera, a kiedy Universal CSV Mapper?</h2>
<p>Po upuszczeniu pliku <code>.csv</code> na stronie głównej aplikacja automatycznie rozpoznaje nagłówki <strong>MyToyota / Lexus Link+</strong> oraz <strong>Volvo Cars</strong> (obsługuje separatory <code>;</code>, <code>,</code> i tabulator oraz kodowanie UTF-8 z BOM). Jeśli plik pochodzi z innej marki albo z własnego arkusza Excela/CSV:</p>
<ol>
  <li>Kliknij przycisk <strong>„Mapuj kolumny ręcznie →”</strong>, który pojawi się pod komunikatem o nierozpoznanym formacie.</li>
  <li>Wskaż separator, kolumnę <strong>daty startu</strong>, <strong>dystansu</strong> (km lub mile) oraz opcjonalnie <strong>paliwa</strong> (<code>l/100 km</code>, litry, <code>MPG UK/US</code>, galony), <strong>energii (kWh)</strong>, licznika i adresów.</li>
  <li>Sprawdź podgląd pierwszych 5 wierszy i zaznacz <strong>„Zapamiętaj ten układ kolumn w przeglądarce”</strong> — kolejny eksport z tej samej aplikacji wczyta się już jednym kliknięciem.</li>
</ol>
<p>W mapperze możesz też opcjonalnie zaznaczyć markę/aplikację (wyłącznie ogólny identyfikator do anonimowych statystyk popytu — bez pliku, nazw kolumn, adresów ani VIN). Dzięki temu widzimy, który natywny parser dopisać jako następny.</p>

<h2>3. Jak pomóc dodać natywną obsługę Twojej marki? (3 kroki)</h2>
<p>Jeśli aplikacja Twojego auta pozwala pobrać plik <code>.csv</code> lub <code>.xlsx</code>, możesz przyspieszyć dodanie jej natywnego parsera — bez dzielenia się prywatnymi danymi:</p>
<ol>
  <li>Otwórz eksport w arkuszu kalkulacyjnym lub edytorze tekstu i zostaw <strong>wiersz nagłówków + 10–15 przykładowych wierszy</strong>.</li>
  <li><strong>Usuń numer VIN</strong> oraz zamień nazwy ulic/adresów na fikcyjne (np. <code>ul. Przykładowa 1, Warszawa</code>). Zachowaj jedynie oryginalny format dat, liczb i separatorów.</li>
  <li>Wyślij tak zanonimizowany plik na <a href="mailto:info@myautostats.com?subject=Pr%C3%B3bka%20CSV%20innej%20marki">info@myautostats.com</a> z dopiskiem marki, modelu i nazwy aplikacji.</li>
</ol>

<h2>4. Przydatne narzędzia obok kokpitu</h2>
<ul>
  <li>Chcesz sprawdzić samo spalanie i koszty bez wgrywania pliku? Otwórz <a href="/pl/kalkulatory/">6 darmowych kalkulatorów spalania i TCO →</a></li>
  <li>Interesuje Cię, jak wymóc darmowy eksport danych ze starszego lub leasingowanego auta? Zobacz dział <a href="/pl/analizy/eu-data-act-jak-bezplatnie-pobrac-dane-z-auta-csv/">EU Data Act dla kierowców →</a></li>
  <li>Chcesz stworzyć roczną grafikę do wrzucenia na FB / IG Stories? Sprawdź generator <a href="/pl/re-auto/">[re:auto] →</a></li>
</ul>

<div class="method-box">
  <div class="method-box-title">Oficjalne portale danych i dokumentacja</div>
  <p style="margin:6px 0 4px">Bezpośrednie linki do oficjalnych portali dostępu do danych (EU Data Act) oraz narzędzi wymienionych w tabeli:</p>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><a href="https://eur-lex.europa.eu/legal-content/PL/TXT/?uri=CELEX:32023R2854" target="_blank" rel="noopener noreferrer">EUR-Lex — Rozporządzenie (UE) 2023/2854 (EU Data Act)</a></li>
    <li><a href="https://eda.toyota-europe.com/" target="_blank" rel="noopener noreferrer">Toyota Motor Europe — EDA / My Data Act (Toyota i Lexus)</a></li>
    <li><a href="https://data.volvocars.com/" target="_blank" rel="noopener noreferrer">Volvo Data Portal (Volvo ID)</a></li>
    <li><a href="https://eu-data-act.vwgroup-datahub.com/" target="_blank" rel="noopener noreferrer">Volkswagen Group EU Data Act Portal</a></li>
    <li><a href="https://bmw-cardata.bmwgroup.com/customer/public/home" target="_blank" rel="noopener noreferrer">BMW CarData — oficjalny portal BMW Group</a></li>
    <li><a href="https://www.spritmonitor.de/en/" target="_blank" rel="noopener noreferrer">Spritmonitor.de</a> · <a href="https://fuel.io/" target="_blank" rel="noopener noreferrer">Fuelio</a> · <a href="https://docs.teslamate.org/" target="_blank" rel="noopener noreferrer">Dokumentacja TeslaMate</a></li>
  </ul>
</div>
""",
        "faq": [
            {
                "q": "Czy MyAutoStats wymaga konta w aplikacji producenta auta?",
                "a": "Nie. MyAutoStats nie łączy się z API Toyoty, Volvo, VW ani BMW i nigdy nie prosi o hasło do aplikacji producenta. Pracujesz wyłącznie na pliku CSV wyeksportowanym ręcznie przez Ciebie na własne urządzenie.",
            },
            {
                "q": "Czy mój plik z CSV Mappera zostaje zapamiętany między wizytami?",
                "a": "Tak, o ile zaznaczysz opcję zapamiętania układu kolumn. Schemat zapisuje się lokalnie w Twojej przeglądarce razem z danymi w IndexedDB — możesz go też włączyć do pełnego backupu JSON.",
            },
            {
                "q": "Czy natywne parsery obsługują zarówno polskie, jak i angielskie nagłówki CSV?",
                "a": "Tak. Parser Volvo Cars rozpoznaje m.in. Started/Początek, Stopped/Koniec, Duration/Czas trwania, Distance/Dystans, Fuel consumption/Zużycie paliwa oraz Battery consumption/Energia, a także separatory średnik, przecinek i tabulator.",
            },
            {
                "q": "Skąd wziąć dane, jeśli moje starsze auto nie ma aplikacji producenta?",
                "a": "Możesz zapisywać tankowania w Spritmonitorze albo Fuelio (i zaimportować CSV przez mapper), albo korzystać z wbudowanego dziennika tankowań (Fuel Log) bezpośrednio w kokpicie MyAutoStats — z pełnym lokalnym backupem JSON.",
            },
        ],
    },
    "en": {
        "title": "Supported Car Brands & CSV Formats — MyAutoStats",
        "meta_desc": "See which connected-car apps and CSV formats work in MyAutoStats: MyToyota, Lexus Link+, Volvo Cars (kWh), VW/Škoda, BMW CarData, Spritmonitor & Fuelio.",
        "h1": "Supported Brands & CSV Formats",
        "lead": "MyAutoStats is built to stay brand-neutral. Native parsers already handle MyToyota, Lexus Link+, and Volvo Cars (including dual-fuel kWh for PHEV/EV logs), while the Universal CSV Mapper covers nearly any other trip export or fuel log.",
        "body_html": """
<h2>1. Brand &amp; App Compatibility Matrix</h2>
<p>Here is the current support status inside the <strong>MyAutoStats</strong> browser cockpit (as of December 2026). Regardless of brand, every <code>.csv</code> file is parsed strictly inside browser memory — zero account and zero server upload.</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Brand / app</th>
        <th>Support level</th>
        <th>Fuel + kWh</th>
        <th>Export guide / next step</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>MyToyota</strong> (HEV / PHEV / ICE)</td>
        <td><strong>Native parser</strong></td>
        <td>l/100 km / MPG</td>
        <td><a href="/en/insights/how-to-export-mytoyota-trips-csv/">Step-by-step CSV export guide →</a></td>
      </tr>
      <tr>
        <td><strong>Lexus Link+</strong> (HEV / PHEV / EV)</td>
        <td><strong>Native parser</strong></td>
        <td>l/100 km / MPG</td>
        <td>Same export flow as MyToyota; see <a href="/en/insights/eu-data-act-toyota-lexus-volvo-data-portal-vs-csv/">Toyota / Lexus / Volvo: CSV vs. portal →</a></td>
      </tr>
      <tr>
        <td><strong>Volvo Cars</strong> (PHEV / EV / ICE)</td>
        <td><strong>Native parser (dual-fuel)</strong></td>
        <td><strong>L + kWh/100 km</strong></td>
        <td>Driving journal → CSV. <a href="/en/insights/volvo-cars-csv-phev-ev-kwh-fuel-economy-guide/">Full Volvo Cars CSV guide →</a></td>
      </tr>
      <tr>
        <td><strong>VW, Škoda, Audi, SEAT, Cupra</strong></td>
        <td><strong>CSV Mapper</strong> (native queued)</td>
        <td>Yes (if present)</td>
        <td><a href="/en/insights/eu-data-act-vw-group-skoda-audi-cupra-data-guide/">VW Group EU Data Act Portal guide →</a></td>
      </tr>
      <tr>
        <td><strong>BMW / MINI</strong> (CarData)</td>
        <td><strong>CSV Mapper</strong> (native queued)</td>
        <td>Yes (if present)</td>
        <td><a href="/en/insights/eu-data-act-bmw-cardata-telematics-data-guide/">BMW CarData &amp; EU Data Act guide →</a></td>
      </tr>
      <tr>
        <td><strong>Spritmonitor / Fuelio</strong></td>
        <td><strong>CSV Mapper</strong></td>
        <td>Yes (if present)</td>
        <td><a href="/en/insights/spritmonitor-fuelio-vs-excel-vs-local-cockpit/">Spritmonitor / Fuelio vs. local cockpit →</a></td>
      </tr>
      <tr>
        <td><strong>Hyundai Bluelink / Kia Connect</strong></td>
        <td>CSV Mapper / samples welcome</td>
        <td>Depends on export</td>
        <td><a href="/en/contact/">Submit an anonymized CSV sample →</a></td>
      </tr>
      <tr>
        <td><strong>Renault / Dacia / Ford / Stellantis</strong></td>
        <td>CSV Mapper / samples welcome</td>
        <td>Depends on export</td>
        <td><a href="/en/insights/eu-data-act-how-to-download-your-car-data-free/">Check the EU Data Act guide →</a></td>
      </tr>
      <tr>
        <td><strong>Tesla / TeslaMate</strong></td>
        <td>CSV Mapper</td>
        <td>kWh/100 km</td>
        <td>Map date, distance, and energy columns once and save preset</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>2. Native Parser vs. Universal CSV Mapper</h2>
<p>When you drop a <code>.csv</code> file onto MyAutoStats, the parser automatically detects <strong>MyToyota / Lexus Link+</strong> and <strong>Volvo Cars</strong> formats (supporting semicolon, comma, and tab delimiters plus UTF-8 BOM). For any other vehicle export or custom spreadsheet:</p>
<ol>
  <li>Click <strong>“Map columns manually →”</strong> beneath the format notice.</li>
  <li>Pick the delimiter, <strong>start date</strong> column, <strong>distance</strong> (km or mi), and optionally <strong>fuel</strong> (<code>l/100 km</code>, liters, <code>MPG UK/US</code>, gallons), <strong>battery kWh</strong>, odometer, and addresses.</li>
  <li>Inspect the 5-row live preview and tick <strong>“Remember this column mapping in browser”</strong> so future exports import cleanly in one click.</li>
</ol>
<p>An optional brand/app selector inside the mapper logs only a coarse anonymous category so we know which native parser to prioritize next — never your file, headers, addresses, or VIN.</p>

<h2>3. Help Add Native Support for Your Car Brand (3 Steps)</h2>
<p>If your car app exports trip logs to <code>.csv</code> or <code>.xlsx</code>, you can help ship a native parser safely without sharing personal locations:</p>
<ol>
  <li>Keep only the <strong>header row + 10–15 sample rows</strong>.</li>
  <li><strong>Delete your VIN</strong> and replace real street names with fictional text (e.g., <code>1 Example Street, London</code>). Preserve original date, number, and delimiter formatting.</li>
  <li>Email the anonymized file to <a href="mailto:info@myautostats.com?subject=Sample%20CSV%20for%20new%20brand">info@myautostats.com</a> with your make, model, and app name.</li>
</ol>

<h2>4. Explore More Tools</h2>
<ul>
  <li>No CSV on hand yet? Try <a href="/en/calculators/">6 free fuel economy &amp; TCO calculators →</a></li>
  <li>Want free vehicle data from a leased or EU-registered car? Read the <a href="/en/insights/eu-data-act-how-to-download-your-car-data-free/">EU Data Act guide →</a></li>
  <li>Ready for a shareable year-in-review graphic? Generate your <a href="/en/re-auto/">[re:auto] card →</a></li>
</ul>

<div class="method-box">
  <div class="method-box-title">Official data portals &amp; documentation</div>
  <p style="margin:6px 0 4px">Direct links to official vehicle data portals (EU Data Act) and third-party tools referenced above:</p>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><a href="https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023R2854" target="_blank" rel="noopener noreferrer">EUR-Lex — Regulation (EU) 2023/2854 (EU Data Act)</a></li>
    <li><a href="https://eda.toyota-europe.com/" target="_blank" rel="noopener noreferrer">Toyota Motor Europe — EDA / My Data Act (Toyota &amp; Lexus)</a></li>
    <li><a href="https://data.volvocars.com/" target="_blank" rel="noopener noreferrer">Volvo Data Portal (Volvo ID)</a></li>
    <li><a href="https://eu-data-act.vwgroup-datahub.com/" target="_blank" rel="noopener noreferrer">Volkswagen Group EU Data Act Portal</a></li>
    <li><a href="https://bmw-cardata.bmwgroup.com/customer/public/home" target="_blank" rel="noopener noreferrer">BMW CarData — official BMW Group portal</a></li>
    <li><a href="https://www.spritmonitor.de/en/" target="_blank" rel="noopener noreferrer">Spritmonitor.de</a> · <a href="https://fuel.io/" target="_blank" rel="noopener noreferrer">Fuelio</a> · <a href="https://docs.teslamate.org/" target="_blank" rel="noopener noreferrer">TeslaMate documentation</a></li>
  </ul>
</div>
""",
        "faq": [
            {
                "q": "Does MyAutoStats connect to my automaker login or API?",
                "a": "No. MyAutoStats never requests your Toyota, Volvo, VW, or BMW credentials and makes zero API calls to connected-car clouds. You only drop CSV files exported directly onto your device.",
            },
            {
                "q": "Are custom column mappings saved across browser sessions?",
                "a": "Yes, when you tick the remember option, the mapping profile stays locally in your browser alongside your IndexedDB data and can be backed up as a single JSON file.",
            },
            {
                "q": "Does the Volvo Cars parser detect both English and Polish headers?",
                "a": "Yes. It recognizes Started/Początek, Stopped/Koniec, Duration/Czas trwania, Distance/Dystans, Fuel consumption/Zużycie paliwa, and Battery consumption/Energia across semicolon, comma, and tab delimiters.",
            },
            {
                "q": "What if my older car has no connected-car app?",
                "a": "Use Spritmonitor or Fuelio CSV exports via the Universal CSV Mapper, or track tank-to-tank fill-ups directly in the built-in MyAutoStats Refuel Log with full local JSON backup.",
            },
        ],
    },
}


MULTIBRAND_ARTICLES = [
    {
        "id": "volvo-cars-csv-phev-ev-dual-fuel-guide",
        "is_csv_study": False,
        "published": "2026-12-24",
        "updated": "2026-12-29",
        "tags": ["poradnik-csv", "koszty-paliwa", "eu-data-act"],
        "pl": {
            "slug": "volvo-cars-csv-spalanie-kwh-phev-ev-poradnik",
            "tag": "Volvo Cars CSV",
            "read_time": "8 min czytania",
            "sample_label": "Obsługa natywna: <strong>Volvo Cars CSV (dual-fuel L + kWh)</strong> · Separatory: <strong><code>;</code> <code>,</code> tab</strong> · Prywatność: <strong>100% lokalnie</strong>",
            "seo_title": "Volvo Cars CSV: analiza L i kWh (PHEV/EV) — MyAutoStats",
            "title": "Volvo Cars CSV (PHEV, EV i spalinowe): jak analizować paliwo i kWh/100 km lokalnie w przeglądarce",
            "meta_desc": "Jak przeanalizować dziennik podróży Volvo Cars CSV (L/100 km + kWh/100 km dla PHEV/EV) bez chmury: obsługiwane kolumny, koszt 100 km i pułapki WLTP.",
            "lead": "Hybrydy plug-in (PHEV) i auta elektryczne Volvo zapisują w dzienniku podróży coś, czego nie daje aplikacja MyToyota: zarówno zużyte litry paliwa, jak i kWh z baterii. Poniżej pokazuję, jakie kolumny natywnie rozpoznaje MyAutoStats, jak policzyć uczciwy koszt 100 km w jeździe mieszanej oraz dlaczego katalogowe 1,2 l/100 km z WLTP ma niewiele wspólnego z realiami.",
            "body_html": """
<h2>1. Co zawiera dziennik podróży CSV z Volvo Cars?</h2>
<p>Eksport z dziennika podróży aplikacji <strong>Volvo Cars</strong> (ang. <em>Driving Journal</em>) dostarcza znacznie pełniejszą telemetrię niż proste podsumowania miesięczne. Natywny parser <strong>MyAutoStats</strong> automatycznie rozpoznaje plik jako format Volvo zarówno dla nagłówków angielskich, jak i polskich — i włącza tryb <strong>dual-fuel (paliwo + energia elektryczna)</strong>, gdy w pliku pojawi się kolumna baterii lub licznika.</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Kolumna (EN / PL)</th><th>Jak parser ją wykorzystuje</th><th>Uwagi praktyczne</th></tr>
    </thead>
    <tbody>
      <tr><td><code>Started</code> / <code>Początek</code> / <code>Data rozpoczęcia</code></td><td>Data i godzina startu przejazdu</td><td>Kluczowe dla sezonowości, dni tygodnia i deduplikacji</td></tr>
      <tr><td><code>Stopped</code> / <code>Koniec</code> / <code>Data zakończenia</code></td><td>Koniec trasy i wykrywanie krótkich postojów</td><td>Pozwala sklejać przerwy bez zaniżania prędkości</td></tr>
      <tr><td><code>Duration</code> / <code>Czas trwania</code></td><td>Rzeczywisty czas jazdy (<code>HH:MM:SS</code> lub <code>MM:SS</code>)</td><td>Uzupełnia dane, gdy brak różnicy czasów start/stop</td></tr>
      <tr><td><code>Distance</code> / <code>Dystans</code></td><td>Długość przejazdu (km lub mile)</td><td>Podstawa każdej średniej ważonej <code>ΣL / Σkm</code></td></tr>
      <tr><td><code>Fuel consumption (litres)</code> / <code>Zużycie paliwa</code></td><td>Spalone paliwo w litrach lub l/100 km</td><td>Automatycznie odróżnia litry całkowite od l/100 km</td></tr>
      <tr><td><code>Battery consumption (kWh)</code> / <code>Energia</code></td><td>Zużyta energia elektryczna (kWh)</td><td>Uruchamia metryki <strong>kWh/100 km</strong> w kokpicie</td></tr>
      <tr><td><code>Start / End odometer</code> / <code>Licznik</code></td><td>Stan licznika na początku i końcu odcinka</td><td>Ułatwia audyt spójności z tankowaniami</td></tr>
      <tr><td><code>Start / End address</code> / <code>Category</code></td><td>Trasy, korytarze i kategoria (prywatna/służbowa)</td><td>Jednym klikiem maskowane przez „Ukryj adresy”</td></tr>
    </tbody>
  </table>
</div>
<p><strong>Ważne:</strong> separator (średnik <code>;</code>, przecinek <code>,</code> lub tabulator) oraz znacznik UTF-8 BOM wykrywane są automatycznie, więc nie musisz ręcznie „naprawiać” pliku w Excelu przed wrzuceniem do kokpitu.</p>

<h2>2. Dlaczego w PHEV nie wolno ufać średniej arytmetycznej ani katalogowi WLTP?</h2>
<p>W hybrydzie plug-in typowy dzień roboczy wygląda jak dwie zupełnie różne maszyny: 28 km po mieście wyłącznie na prądzie (<code>0,0 l</code> i np. <code>5,9 kWh</code>), a w weekend 320 km trasą ekspresową z rozładowaną baterią (<code>22,4 l</code> i <code>1,2 kWh</code>). Jeśli policzysz prostą średnią arytmetyczną z tabeli przejazdów, krótkie odcinki miejskie <code>0,0 l</code> fałszywie zaniżą spalanie trasy, a pojedynczy krótki zimny rozruch z rozładowaną baterią (<code>14 l/100 km</code> na 2 km) potrafi rozwalić wynik w drugą stronę.</p>
<p>Poprawne podejście to zawsze <strong>bilans ważony dystansem</strong> dla obu nośników energii osobno:</p>
<ul>
  <li><strong>Średnie spalanie paliwa:</strong> <code>Σ litrów / Σ km × 100</code> (na powyższym przykładzie <code>22,4 / 348 × 100 = 6,44 l/100 km</code>).</li>
  <li><strong>Średnie zużycie energii:</strong> <code>Σ kWh / Σ km × 100</code> (<code>7,1 / 348 × 100 = 2,04 kWh/100 km</code>).</li>
  <li><strong>Realny koszt 100 km (miks):</strong> <code>(l/100 km × cena benzyny) + (kWh/100 km × cena 1 kWh z gniazdka/ładowarki)</code>.</li>
</ul>
<div class="key-findings">
  <div class="key-findings-title">Przykład liczbowy: koszt 100 km w PHEV (dom vs DC)</div>
  <ul>
    <li>Założenia: <strong>6,44 l/100 km</strong> (benzyna 6,20 zł/l) + <strong>2,04 kWh/100 km</strong> (ładowanie w domu G12: 0,85 zł/kWh).</li>
    <li>Koszt paliwa: <code>6,44 × 6,20 = 39,93 zł</code>. Koszt prądu: <code>2,04 × 0,85 = 1,73 zł</code>. Razem: <strong>41,66 zł / 100 km</strong>.</li>
    <li>Przy jeździe miejskiej w 100% na prądzie (np. <strong>21 kWh/100 km</strong> zimą): z gniazdka G12 (0,85 zł/kWh) to ok. <strong>17,85 zł / 100 km</strong>, ale na drogiej ładowarce publicznej AC/DC (2,50 zł/kWh) już <strong>52,50 zł / 100 km</strong> — więcej niż oszczędna hybryda HEV!</li>
  </ul>
</div>
<p>Chcesz policzyć to dla swoich stawek paliwa i prądu? Porównaj scenariusze w naszym <a href="/pl/kalkulatory/tco-5-lat-porownanie-napedow/">kalkulatorze TCO 5 lat (HEV vs Benzyna vs Diesel vs LPG vs EV)</a>.</p>

<h2>3. Jak wgrać i bezpiecznie zarchiwizować dane Volvo w 4 krokach</h2>
<ol>
  <li>Wyeksportuj dziennik podróży z aplikacji <strong>Volvo Cars</strong> do pliku <code>.csv</code> (jeśli korzystasz z portalu EU Data Act, porównaj obie ścieżki w przewodniku <a href="/pl/analizy/eu-data-act-toyota-lexus-volvo-dane-auta-csv/">Toyota, Lexus i Volvo: CSV vs portal</a>).</li>
  <li>Wejdź na <a href="/pl/">kokpit MyAutoStats</a> i przeciągnij jeden lub kilka plików naraz — nakładające się zakresy dat zostaną automatycznie zdeduplikowane.</li>
  <li>Kliknij <strong>„Ukryj adresy”</strong> przed robieniem zrzutów ekranu na grupy lub fora — ulice, numery domów, kody pocztowe i 17-znakowe numery VIN zostaną zamaskowane lokalnie.</li>
  <li>Co kwartał zapisz <strong>backup <code>.json</code></strong> z kokpitu na własny dysk — nawet jeśli aplikacja producenta skróci retencję historii albo zmienisz telefon/przeglądarkę, zachowasz wieloletnie archiwum.</li>
</ol>

<h2>4. Najczęstsze różnice między plikami Volvo w różnych krajach</h2>
<p>W zależności od wersji językowej aplikacji Volvo Cars nagłówki potrafią się różnić (np. <code>Fuel consumption (litres)</code> vs <code>Fuel consumption (l)</code> vs polskie <code>Zużycie paliwa</code>). Jeśli Twój eksport ma nietypowy układ kolumn i parser nie uruchomi się automatycznie, użyj <strong>Universal CSV Mapper</strong> — wskaż kolumnę dystansu, paliwa i baterii <code>kWh</code> i zapisz profil lokalnie. A jeśli chcesz, żebyśmy dopisali wariant na stałe, zobacz instrukcję na stronie <a href="/pl/marki/">Obsługiwane marki i formaty CSV</a>.</p>
""",
            "faq": [
                {
                    "q": "Czy w Volvo PHEV kokpit pokazuje jednocześnie l/100 km i kWh/100 km?",
                    "a": "Tak. Gdy w pliku CSV wykryta zostanie kolumna energii/baterii (np. Battery consumption (kWh)), natywny parser Volvo uruchamia tryb dual-fuel i oblicza ważone zużycie paliwa oraz energii kWh osobno.",
                },
                {
                    "q": "Czy mogę wgrać kilka plików Volvo CSV z różnych miesięcy bez duplikatów?",
                    "a": "Tak. Mechanizm deduplikacji porównuje przejazdy w nakładających się zakresach dat i zachowuje spójną, ważoną historię — możesz spokojnie dorzucać kolejne miesięczne lub kwartalne eksporty.",
                },
                {
                    "q": "Czy moje adresy domowe i służbowe z dziennika podróży trafiają na serwer?",
                    "a": "Nie. Całe parsowanie i analiza odbywają się lokalnie w pamięci przeglądarki (FileReader + IndexedDB), a przycisk „Ukryj adresy” maskuje ulice, kody pocztowe i VIN przed zrobieniem zrzutu ekranu.",
                },
            ],
        },
        "en": {
            "slug": "volvo-cars-csv-phev-ev-kwh-fuel-economy-guide",
            "tag": "Volvo Cars CSV",
            "read_time": "8 min read",
            "sample_label": "Native support: <strong>Volvo Cars CSV (dual-fuel L + kWh)</strong> · Delimiters: <strong><code>;</code> <code>,</code> tab</strong> · Privacy: <strong>100% local</strong>",
            "seo_title": "Volvo Cars CSV: Dual-Fuel L & kWh Guide — MyAutoStats",
            "title": "Volvo Cars CSV (PHEV, EV & ICE): How to Analyze Fuel & kWh/100 km Locally in Your Browser",
            "meta_desc": "Analyze Volvo Cars Driving Journal CSV exports (L/100 km + kWh/100 km for PHEV/EV) locally: supported headers, mixed energy cost, and WLTP traps.",
            "lead": "Volvo plug-in hybrids and EVs export something basic fuel logs often miss: both litres of petrol burned and battery kWh consumed per trip. Here is how the native MyAutoStats Volvo parser reads your CSV headers, how to calculate honest mixed energy cost per 100 km, and why official PHEV WLTP numbers mislead drivers.",
            "body_html": """
<h2>1. What Is Inside a Volvo Cars Driving Journal CSV?</h2>
<p>Exports from the <strong>Volvo Cars</strong> app Driving Journal carry rich trip-level telemetry. The native <strong>MyAutoStats</strong> parser auto-detects both English and localized headers — and activates <strong>dual-fuel mode (petrol + battery kWh)</strong> automatically whenever energy or odometer columns are present.</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Column header (EN / PL)</th><th>How the parser uses it</th><th>Notes</th></tr>
    </thead>
    <tbody>
      <tr><td><code>Started</code> / <code>Początek</code></td><td>Trip start timestamp</td><td>Drives seasonality, weekday split, and deduplication</td></tr>
      <tr><td><code>Stopped</code> / <code>Koniec</code></td><td>Trip end timestamp</td><td>Supports stop stitching without skewing speed</td></tr>
      <tr><td><code>Duration</code> / <code>Czas trwania</code></td><td>Driving time (<code>HH:MM:SS</code> or <code>MM:SS</code>)</td><td>Fallback when start/stop timestamps omit precision</td></tr>
      <tr><td><code>Distance</code> / <code>Dystans</code></td><td>Trip length (km or mi)</td><td>Denominator for distance-weighted <code>ΣL / Σkm</code></td></tr>
      <tr><td><code>Fuel consumption (litres)</code></td><td>Fuel burned in litres or l/100 km</td><td>Auto-distinguishes total litres vs. rate</td></tr>
      <tr><td><code>Battery consumption (kWh)</code></td><td>Electrical energy used (kWh)</td><td>Enables <strong>kWh/100 km</strong> cockpit metrics</td></tr>
      <tr><td><code>Start / End odometer</code></td><td>Odometer reading at start &amp; finish</td><td>Helps audit consistency against pump receipts</td></tr>
      <tr><td><code>Start / End address</code> / <code>Category</code></td><td>Top corridors &amp; trip tag</td><td>Redacted in one click with “Hide addresses”</td></tr>
    </tbody>
  </table>
</div>
<p>Semicolon, comma, and tab delimiters as well as UTF-8 BOM prefixes are detected automatically — no manual Excel cleanup required before dropping your file.</p>

<h2>2. Why PHEVs Need Distance-Weighted Fuel + Energy Math</h2>
<p>A plug-in hybrid behaves like two different vehicles: a 28 km weekday electric commute (<code>0.0 L</code> + <code>5.9 kWh</code>) followed by a 320 km motorway run on a depleted battery (<code>22.4 L</code> + <code>1.2 kWh</code>). Simple unweighted row averages distort both directions depending on trip lengths.</p>
<p>The honest formula tracks each energy carrier across total distance separately:</p>
<ul>
  <li><strong>Weighted fuel burn:</strong> <code>Σ litres / Σ km × 100</code> (in the example above: <code>22.4 / 348 × 100 = 6.44 l/100 km</code>).</li>
  <li><strong>Weighted electricity use:</strong> <code>Σ kWh / Σ km × 100</code> (<code>7.1 / 348 × 100 = 2.04 kWh/100 km</code>).</li>
  <li><strong>True blended cost per 100 km:</strong> <code>(l/100 km × petrol price) + (kWh/100 km × electricity price)</code>.</li>
</ul>
<div class="key-findings">
  <div class="key-findings-title">Worked example: 100 km cost in a PHEV (home vs. public DC)</div>
  <ul>
    <li>Assumptions: <strong>6.44 l/100 km</strong> (€1.65/L petrol) + <strong>2.04 kWh/100 km</strong> (€0.22/kWh home off-peak).</li>
    <li>Fuel cost: <code>€10.63</code>. Electricity cost: <code>€0.45</code>. Blended total: <strong>€11.08 / 100 km</strong>.</li>
    <li>Pure winter city EV driving (~<strong>21 kWh/100 km</strong>): at €0.22/kWh home charging it costs <strong>€4.62 / 100 km</strong> — but at €0.60/kWh public charging it reaches <strong>€12.60 / 100 km</strong>, pricier than an efficient self-charging hybrid!</li>
  </ul>
</div>
<p>Plug in your own electricity tariff and petrol prices in the <a href="/en/calculators/5-year-car-tco-comparison/">5-Year Car TCO Calculator</a>.</p>

<h2>3. How to Import &amp; Archive Volvo CSVs Safely (4 Steps)</h2>
<ol>
  <li>Export your Driving Journal to <code>.csv</code> from the <strong>Volvo Cars</strong> app (or compare against the official Data Portal in our <a href="/en/insights/eu-data-act-toyota-lexus-volvo-data-portal-vs-csv/">Toyota, Lexus &amp; Volvo EU Data Act guide</a>).</li>
  <li>Open the <a href="/en/">MyAutoStats CSV Cockpit</a> and drop one or multiple overlapping exports — duplicates merge automatically.</li>
  <li>Turn on <strong>“Hide addresses”</strong> before sharing screenshots online to redact streets, postal codes, and 17-character VINs.</li>
  <li>Save a local <strong><code>.json</code> backup</strong> quarterly so you keep multi-year history even if app retention windows shrink.</li>
</ol>

<h2>4. Regional Header Variations</h2>
<p>Some regional Volvo exports rename units (e.g., <code>(l)</code> vs. <code>(litres)</code> or localized language headers). If auto-detection misses a file, open the <strong>Universal CSV Mapper</strong>, map date, distance, fuel, and kWh once, and save the profile locally. See all supported brands on <a href="/en/brands/">Supported Brands &amp; CSV Formats</a>.</p>
""",
            "faq": [
                {
                    "q": "Does MyAutoStats display both l/100 km and kWh/100 km for Volvo PHEVs?",
                    "a": "Yes. Whenever a battery/energy column is detected, the native Volvo parser switches on dual-fuel metrics and tracks weighted fuel and kWh consumption separately.",
                },
                {
                    "q": "Can I upload multiple monthly Volvo CSV exports without double-counting?",
                    "a": "Yes. Smart deduplication merges overlapping date ranges automatically while keeping higher-precision records intact.",
                },
                {
                    "q": "Are my home and work addresses ever uploaded?",
                    "a": "No. Parsing and storage run 100% locally in your browser (FileReader + IndexedDB), and the “Hide addresses” toggle masks streets, postcodes, and VINs.",
                },
            ],
        },
    },
    {
        "id": "spritmonitor-fuelio-vs-excel-vs-local-cockpit",
        "is_csv_study": False,
        "published": "2026-12-24",
        "updated": "2026-12-29",
        "tags": ["poradnik-csv", "koszty-paliwa"],
        "pl": {
            "slug": "spritmonitor-fuelio-vs-excel-vs-lokalny-kokpit",
            "tag": "Porównanie narzędzi",
            "read_time": "9 min czytania",
            "sample_label": "Porównanie: <strong>Spritmonitor / Fuelio</strong> vs <strong>Excel</strong> vs <strong>MyAutoStats</strong> · Prywatność: <strong>chmura vs 100% lokalnie</strong>",
            "seo_title": "Spritmonitor, Fuelio, Excel czy kokpit CSV? — MyAutoStats",
            "title": "Spritmonitor i Fuelio vs Excel vs lokalny kokpit CSV: jak najdokładniej mierzyć realne spalanie?",
            "meta_desc": "Uczciwe porównanie Spritmonitora, Fuelio, Excela i lokalnego kokpitu MyAutoStats: tankowanie vs telemetria tras, formuły, prywatność i kalibracja.",
            "lead": "Wielu kierowców już prowadzi notatki z tankowań w Spritmonitorze, Fuelio albo we własnym Excelu. Czy warto je porzucać na rzecz kokpitu CSV? Krótka odpowiedź brzmi: nie — bo oba typy narzędzi mierzą co innego. Poniżej porównuję je uczciwie i pokazuję, jak połączyć je w najbardziej wiarygodny system pomiaru spalania.",
            "body_html": """
<h2>1. Dwa różne światy: dziennik tankowań vs telemetria przejazdów</h2>
<p>Każde z popularnych narzędzi ma inną mocną stronę — i inne ślepe plamki:</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Cecha</th>
        <th>Spritmonitor / Fuelio</th>
        <th>Własny Excel / Sheets</th>
        <th>MyAutoStats (lokalny kokpit)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Źródło danych</strong></td>
        <td>Ręczne wpisy z dystrybutora</td>
        <td>Ręczne wpisy lub wklejony CSV</td>
        <td>Eksporty CSV tras + lokalny Fuel Log</td>
      </tr>
      <tr>
        <td><strong>Prawdziwe spalanie z dystrybutora</strong></td>
        <td><strong>Tak (najwyższa dokładność)</strong></td>
        <td>Tak (jeśli poprawne formuły)</td>
        <td>Tak (kalibracja z tankowań pod korek)</td>
      </tr>
      <tr>
        <td><strong>Analiza tras &lt; 3 km, zimy i prędkości</strong></td>
        <td>Nie (tylko średnia między tankowaniami)</td>
        <td>Wymaga żmudnych tabel przestawnych</td>
        <td><strong>Tak (automatycznie w 1 sekundę)</strong></td>
      </tr>
      <tr>
        <td><strong>Porównanie z innymi kierowcami</strong></td>
        <td><strong>Tak (ogromna baza modeli)</strong></td>
        <td>Nie</td>
        <td>Statyczne zakresy referencyjne</td>
      </tr>
      <tr>
        <td><strong>Prywatność i lokalizacje tras</strong></td>
        <td>Konto / chmura (Spritmonitor) lub lokalnie (Fuelio)</td>
        <td>Zależy od dysku (Google Drive vs lokalnie)</td>
        <td><strong>100% lokalnie (zero konta, zero serwera)</strong></td>
      </tr>
      <tr>
        <td><strong>Ryzyko błędu obliczeń</strong></td>
        <td>Niskie</td>
        <td>Wysokie (pułapka <code>=ŚREDNIA()</code>!)</td>
        <td>Niskie (<code>ΣL / Σkm × 100</code>)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>2. Najczęstszy błąd w Excelu (i dlaczego tankowanie wygrywa w sumie rocznej)</h2>
<p>Arkusz Excel lub Google Sheets świetnie sprawdza się do sumowania paragonów ze stacji — pod warunkiem, że <strong>nigdy nie liczysz średniej ze średnich</strong>. Jak wykazaliśmy w naszym <a href="/pl/analizy/srednia-arytmetyczna-vs-wazona-spalanie-blad-excela/">audycie 501 tras z pliku CSV</a>, funkcja <code>=ŚREDNIA()</code> na kolumnie <code>l/100 km</code> daje wynik zawyżony nawet o <strong>+47,9%</strong> przez krótkie dojazdy na zimnym silniku.</p>
<ul>
  <li>Poprawna formuła dla tabeli tankowań: <code>=SUMA(litry)/SUMA(kilometry)*100</code>.</li>
  <li>Poprawna formuła dla tabeli przejazdów z kolumnami <code>dystans</code> i <code>l/100 km</code>: <code>=SUMA.ILOCZYNÓW(dystans; spalanie)/SUMA(dystans)</code>.</li>
</ul>
<p>Z drugiej strony nawet najlepiej policzona średnia z komputera pokładowego bywa o <strong>3–8% bardziej optymistyczna</strong> niż rachunek z dystrybutora (więcej w artykule <a href="/pl/analizy/komputer-pokladowy-vs-dystrybutor-blad-spalania/">Komputer pokładowy vs dystrybutor</a>). Dlatego właśnie samo CSV nie zastępuje paragonów — i odwrotnie.</p>

<h2>3. Najlepszy zestaw praktyczny: jak połączyć oba podejścia</h2>
<div class="key-findings">
  <div class="key-findings-title">Złoty standard pomiaru realnego spalania</div>
  <ul>
    <li><strong>Prawda finansowa (dystrybutor):</strong> wpisuj tankowania pod korek w <strong>Spritmonitorze, Fuelio</strong> albo bezpośrednio w zakładce <strong>Tankowania (Fuel Log)</strong> w MyAutoStats.</li>
    <li><strong>Diagnostyka nawyków (telemetria CSV):</strong> raz w miesiącu lub kwartale wrzuć eksport z aplikacji auta (MyToyota, Lexus Link+, Volvo Cars albo przez CSV Mapper), żeby zobaczyć <em>dlaczego</em> spalanie wzrosło: zimny silnik, krótkie odcinki &lt; 3 km, prędkość autostradowa czy pogoda.</li>
    <li><strong>Kalibracja w jednym kliku:</strong> użyj współczynnika z <a href="/pl/kalkulatory/realne-spalanie-z-dystrybutora-blad-komputera/">kalkulatora błędu komputera</a> (lub przełącznika globalnej korekty w kokpicie), żeby przeskalować raporty tras do realnego rachunku na stacji.</li>
  </ul>
</div>

<h2>4. Co z istniejącym plikiem CSV ze Spritmonitora lub Fuelio?</h2>
<p>Jeśli masz już kilkuletnią historię tankowań wyeksportowaną z Fuelio lub Spritmonitora do pliku <code>.csv</code>, możesz ją wgrać do MyAutoStats przez <strong>Universal CSV Mapper</strong> — wskazując kolumnę daty, przejechanego odcinka i zatankowanych litrów (w trybie <code>L</code> zamiast <code>l/100</code>). Pamiętaj, że raporty tras i średnich prędkości najlepiej działają na plikach przejazdów, natomiast eksporty tankowań świetnie pokazują sezonowość miesięczną, łączny dystans, koszty roczne i trendy.</p>
<p>Chcesz wiedzieć, jakie jeszcze marki i aplikacje są wspierane? Zobacz aktualną listę na stronie <a href="/pl/marki/">Obsługiwane marki i formaty CSV</a>.</p>
""",
            "faq": [
                {
                    "q": "Czy Spritmonitor jest dokładniejszy od eksportu CSV z aplikacji auta?",
                    "a": "Do liczenia rocznego wydatku na paliwo tak — ponieważ bazuje na litrach faktycznie wlanych z dystrybutora (bez optymizmu komputera pokładowego 3–8%). Nie pokaże jednak, które konkretne trasy < 3 km lub prędkości autostradowe podbijają średnią.",
                },
                {
                    "q": "Czy mogę trzymać zarówno przejazdy CSV, jak i tankowania w jednym backupie?",
                    "a": "Tak. Eksport pełnego backupu .json w MyAutoStats zapisuje lokalnie wgrane pliki CSV, wpisy dziennika tankowań (Fuel Log), ustawienia sklejania postojów oraz profile kolumn.",
                },
                {
                    "q": "Który wybór jest najlepszy, jeśli zależy mi na maksymalnej prywatności?",
                    "a": "MyAutoStats działa w 100% lokalnie w przeglądarce bez zakładania konta (a wersja offline myautostats.html ma dodatkowo zablokowane połączenia sieciowe connect-src 'none'). W aplikacjach mobilnych warto sprawdzać, czy backup nie trafia domyślnie do chmury.",
                },
            ],
        },
        "en": {
            "slug": "spritmonitor-fuelio-vs-excel-vs-local-cockpit",
            "tag": "Tool Comparison",
            "read_time": "9 min read",
            "sample_label": "Comparison: <strong>Spritmonitor / Fuelio</strong> vs. <strong>Excel</strong> vs. <strong>MyAutoStats</strong> · Privacy: <strong>cloud vs. 100% local</strong>",
            "seo_title": "Spritmonitor, Fuelio, Excel vs. Cockpit — MyAutoStats",
            "title": "Spritmonitor & Fuelio vs. Excel vs. Local CSV Cockpit: Which Tracks Real MPG Best?",
            "meta_desc": "Honest comparison of Spritmonitor, Fuelio, Excel, and MyAutoStats: pump accuracy vs. trip telemetry, weighted formulas, privacy, and calibration.",
            "lead": "Many drivers already track fill-ups in Spritmonitor, Fuelio, or a spreadsheet. Should you switch to a trip-level CSV cockpit? Short answer: no — they measure different things. Here is an honest breakdown and how combining them gives you the most accurate real-world fuel economy picture.",
            "body_html": """
<h2>1. Tank-to-Tank Logs vs. Trip-Level Telemetry</h2>
<p>Each tool excels at a distinct job — and leaves a different blind spot:</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Capability</th>
        <th>Spritmonitor / Fuelio</th>
        <th>Excel / Google Sheets</th>
        <th>MyAutoStats (local cockpit)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Primary input</strong></td>
        <td>Manual pump receipts</td>
        <td>Manual rows or pasted CSV</td>
        <td>Trip CSV exports + local Refuel Log</td>
      </tr>
      <tr>
        <td><strong>True pump accuracy</strong></td>
        <td><strong>Yes (gold standard)</strong></td>
        <td>Yes (with correct formulas)</td>
        <td>Yes (full-tank calibration factor)</td>
      </tr>
      <tr>
        <td><strong>Sub-3 km cold starts, winter &amp; speed bands</strong></td>
        <td>No (only between fill-ups)</td>
        <td>Requires manual pivot tables</td>
        <td><strong>Yes (automatic in 1 second)</strong></td>
      </tr>
      <tr>
        <td><strong>Crowdsourced model benchmarks</strong></td>
        <td><strong>Yes (huge database)</strong></td>
        <td>No</td>
        <td>Static indicative reference ranges</td>
      </tr>
      <tr>
        <td><strong>Location &amp; data privacy</strong></td>
        <td>Account/cloud (Spritmonitor) or local (Fuelio)</td>
        <td>Depends on cloud drive settings</td>
        <td><strong>100% local (no account, no server)</strong></td>
      </tr>
      <tr>
        <td><strong>Math-error risk</strong></td>
        <td>Low</td>
        <td>High (<code>=AVERAGE()</code> trap!)</td>
        <td>Low (<code>ΣL / Σkm × 100</code>)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>2. The Classic Excel Mistake (and Why Receipts Still Matter)</h2>
<p>Spreadsheets work well for annual fuel totals — as long as you <strong>never average percentages or rates</strong>. As shown in our <a href="/en/insights/arithmetic-vs-distance-weighted-fuel-economy-mistake/">501-trip CSV audit</a>, calling <code>=AVERAGE()</code> on an <code>l/100 km</code> column inflates consumption by <strong>+47.9%</strong> because short cold-start drives carry equal weight to 200 km motorway runs.</p>
<ul>
  <li>Fill-up log formula: <code>=SUM(litres)/SUM(kilometres)*100</code>.</li>
  <li>Trip log formula with <code>distance</code> and <code>l/100 km</code> columns: <code>=SUMPRODUCT(distance, rate)/SUM(distance)</code>.</li>
</ul>
<p>Conversely, even properly weighted trip-computer CSV logs typically read <strong>3–8% optimistic</strong> compared with pump receipts (see <a href="/en/insights/on-board-computer-vs-fuel-pump-mpg-accuracy/">On-Board Computer vs. Fuel Pump MPG Accuracy</a>).</p>

<h2>3. The Best Real-World Setup: Combine Both</h2>
<div class="key-findings">
  <div class="key-findings-title">Practical gold standard</div>
  <ul>
    <li><strong>Financial truth (pump):</strong> log full-tank fill-ups in <strong>Spritmonitor, Fuelio</strong>, or directly in the <strong>MyAutoStats Refuel Log</strong> tab.</li>
    <li><strong>Behavioral insight (trips):</strong> drop monthly/quarterly CSV exports (MyToyota, Lexus Link+, Volvo Cars, or via CSV Mapper) to uncover <em>why</em> consumption moved: cold errands &lt; 3 km, motorway speed, or winter heating.</li>
    <li><strong>One-click calibration:</strong> use the <a href="/en/calculators/real-fuel-consumption-pump-vs-dashboard-error/">Pump vs. Computer Error Calculator</a> (or global cockpit calibration toggle) to align trip charts with real station spending.</li>
  </ul>
</div>

<h2>4. Importing Existing Spritmonitor or Fuelio CSVs</h2>
<p>Already sitting on years of fill-up history? Load it via the <strong>Universal CSV Mapper</strong> by pointing to date, trip distance, and litres pumped (select unit <code>L</code> instead of <code>l/100</code>). While speed/corridor views work best on trip-level exports, fill-up CSVs immediately unlock clean monthly seasonality, total spend, and multi-year trends. Check all supported formats on <a href="/en/brands/">Supported Brands &amp; CSV Formats</a>.</p>
""",
            "faq": [
                {
                    "q": "Is Spritmonitor more accurate than connected-car CSV logs?",
                    "a": "For total annual fuel spending, yes — because pump receipts eliminate the typical 3–8% dashboard optimism. However, fill-up logs cannot tell you which short trips or highway speeds caused the increase.",
                },
                {
                    "q": "Can I back up both CSV trip files and refuel logs together?",
                    "a": "Yes. Exporting a full .json backup in MyAutoStats packages your imported CSVs, Refuel Log entries, stop-stitching rules, and custom mapper profiles locally on your disk.",
                },
                {
                    "q": "Which option offers the strongest privacy?",
                    "a": "MyAutoStats runs 100% locally in your browser without an account (and the offline bundle myautostats.html enforces connect-src 'none'). Always check cloud backup defaults on mobile fuel-tracking apps.",
                },
            ],
        },
    },
]
