"""Bilingual EU Data Act (Regulation (EU) 2023/2854) pillar articles for MyAutoStats (F2.5)."""

DATA_ACT_ARTICLES = [
    {
        "id": "eu-data-act-car-data-download-guide",
        "is_csv_study": False,
        "published": "2026-12-24",
        "updated": "2026-12-24",
        "tags": ["eu-data-act", "poradnik-csv", "koszty-paliwa"],
        "pl": {
            "slug": "eu-data-act-jak-bezplatnie-pobrac-dane-z-auta-csv",
            "tag": "EU Data Act",
            "read_time": "9 min czytania",
            "sample_label": "Podstawa prawna: <strong>Rozporządzenie (UE) 2023/2854</strong> · Kluczowe daty: <strong>12.09.2025</strong> i <strong>12.09.2026</strong> · Analiza: <strong>100% lokalnie (CSV / Mapper)</strong>",
            "seo_title": "EU Data Act: jak bezpłatnie pobrać dane z auta — MyAutoStats",
            "title": "EU Data Act (2023/2854): jak bezpłatnie pobrać dane ze swojego auta w UE i przeanalizować je lokalnie",
            "meta_desc": "Praktyczny poradnik po rozporządzeniu EU Data Act (UE) 2023/2854 dla kierowców: jakie dane z auta przysługują za darmo, jak je pobrać i wrzucić do analizatora bez chmury.",
            "lead": "Od 12 września 2025 r. kierowca, leasingobiorca i najemca samochodu w Unii Europejskiej ma ustawowe prawo do bezpłatnego dostępu do danych generowanych przez swoje auto. W tym przewodniku wyjaśniam bez prawniczego żargonu, co dokładnie wprowadza EU Data Act, jak wygląda pobieranie plików w największych koncernach oraz jak bezpiecznie przeanalizować swoje logi lokalnie w przeglądarce — bez oddawania VIN-u i adresów kolejnej chmurze.",
            "body_html": """
<h2>1. Czym jest EU Data Act i co realnie zmienia dla kierowcy?</h2>
<p><strong>EU Data Act</strong> (Rozporządzenie Parlamentu Europejskiego i Rady (UE) 2023/2854) reguluje dostęp do danych generowanych przez produkty połączone z internetem — w tym nowoczesne samochody osobowe, hybrydy PHEV i elektryki (BEV). Przez lata dane z modułu telematycznego (przejazdy, spalanie, zużycie energii, błędy diagnostyczne, ładowanie baterii) były zamknięte w aplikacji producenta, często z limitem historii albo bez wygodnego eksportu.</p>
<p>Nowe przepisy wprowadzają dwie kluczowe daty, które warto zapamiętać:</p>
<ul>
  <li><strong>12 września 2025 r.:</strong> zaczęły obowiązywać przepisy Rozdziału II — producent ma obowiązek udostępnić użytkownikowi (właścicielowi, leasingobiorcy lub najemcy) łatwo dostępne dane surowe i wstępnie przetworzone <strong>bezpłatnie</strong>, w ustrukturyzowanym i powszechnie używanym formacie nadającym się do odczytu maszynowego (np. CSV lub JSON), wraz z niezbędnymi metadanymi.</li>
  <li><strong>12 września 2026 r.:</strong> zaostrzono wymogi projektowe dla nowych produktów wprowadzanych na rynek UE — tam, gdzie jest to technicznie wykonalne, powinny być one projektowane tak, aby użytkownik miał możliwie <strong>bezpośredni dostęp</strong> do swoich danych bez zbędnych barier.</li>
</ul>
<p>W skrócie: Twoje auto generuje dane podczas jazdy, a Ty nie musisz już zgadywać, czy aplikacja producenta skasuje historię po 12 miesiącach. Możesz regularnie pobierać swoje eksporty, archiwizować je lokalnie (albo w jednym pliku backupu <code>.json</code> w MyAutoStats) i liczyć realne spalanie ważone dystansem (<code>ΣL / Σkm × 100</code>).</p>

<h2>2. Kto może pobrać dane i które kategorie najczęściej trafiają do eksportu?</h2>
<p>Prawo do dostępu przysługuje <strong>użytkownikowi pojazdu</strong> — nie tylko właścicielowi z dowodu rejestracyjnego, ale także osobie korzystającej z auta na podstawie leasingu albo najmu długoterminowego (po weryfikacji konta i uprawnień do pojazdu w portalu marki). Użytkownik może też wskazać podmiot trzeci (np. niezależny warsztat, ubezpieczyciela albo firmę flotową), któremu producent przekaże dane na wyraźną zgodę.</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Kategoria danych</th><th>Typowe pola w eksporcie</th><th>Przydatność w analizie kosztów</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Historia przejazdów</strong></td><td>Data/czas startu i końca, dystans, czas trwania, średnia prędkość</td><td>Krzywa spalania, krótkie odcinki &lt; 3 km, sezonowość</td></tr>
      <tr><td><strong>Zużycie paliwa i energii</strong></td><td>l/100 km, zużyte litry, kWh baterii, odzysk energii</td><td>Ważone spalanie, bilans PHEV/EV, koszt 100 km</td></tr>
      <tr><td><strong>Przebieg i stan auta</strong></td><td>Odometer (licznik), zasięg, status akumulatora 12 V / HV</td><td>Weryfikacja przebiegu, porównanie z tankowaniami</td></tr>
      <tr><td><strong>Ładowanie i diagnostyka</strong></td><td>Sesje ładowania (kWh, czas), kody usterek DTC, freeze-frame</td><td>Analiza strat ładowania, diagnoza przed wizytą w ASO</td></tr>
      <tr><td><strong>Zdarzenia i GPS</strong></td><td>Koordynaty, alerty bezpieczeństwa, styl jazdy</td><td>Wrażliwe dane prywatności — zalecane maskowanie!</td></tr>
    </tbody>
  </table>
</div>
<p>Uwaga praktyczna: <strong>zestaw dostępnych pól zależy od rocznika, generacji modułu łączności (telematyki), aktywnych usług oraz rynku</strong>. Starsze modele bez modułu LTE albo z wyłączonymi usługami zdalnymi mogą udostępniać wyłącznie podstawowy podzbiór danych lub w ogóle nie raportować pojedynczych odcinków.</p>

<h2>3. Porównanie portali największych grup motoryzacyjnych w UE</h2>
<p>Producenci realizują obowiązki EU Data Act przez dedykowane portale powiązane z kontem kierowcy. Poniższa tabela zbiera najważniejsze ścieżki omówione szczegółowo w pozostałych poradnikach tej serii:</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Grupa / marka</th><th>Nazwa portalu / źródła</th><th>Wsparcie w MyAutoStats</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Toyota &amp; Lexus</strong></td><td>Aplikacja MyToyota / Lexus Link+ (CSV) oraz portal EU Data Act (My Data Act / EDA)</td><td><strong>Natywne</strong> dla CSV z aplikacji + Mapper dla eksportów z portalu</td></tr>
      <tr><td><strong>Volvo Cars</strong></td><td>Dziennik podróży w aplikacji Volvo Cars (CSV) oraz Volvo Data Portal</td><td><strong>Natywne</strong> dla CSV z dziennika (litry + kWh) + Mapper</td></tr>
      <tr><td><strong>VW Group (VW, Škoda, Audi, SEAT, Cupra)</strong></td><td>Volkswagen Group EU Data Act Portal (logowanie Volkswagen ID / kontem marki)</td><td><strong>Universal CSV Mapper</strong> (dla plików tabelarycznych CSV)</td></tr>
      <tr><td><strong>BMW / MINI</strong></td><td>BMW CarData / portal ConnectedDrive (pakiety telematyczne + dane surowe)</td><td><strong>Universal CSV Mapper</strong> (po eksporcie/konwersji tabeli do CSV)</td></tr>
    </tbody>
  </table>
</div>
<p>Szczegółowe instrukcje dla poszczególnych grup znajdziesz w dedykowanych poradnikach: <a href="../eu-data-act-vw-group-skoda-audi-seat-cupra-dane-auta/">VW Group (VW/Škoda/Audi/SEAT/Cupra)</a>, <a href="../eu-data-act-bmw-cardata-jak-pobrac-dane-telematyczne/">BMW CarData</a> oraz <a href="../eu-data-act-toyota-lexus-volvo-dane-auta-csv/">Toyota, Lexus &amp; Volvo</a>.</p>

<h2>4. CSV vs JSON — jak wrzucić dowolny plik z portalu do MyAutoStats?</h2>
<p>EU Data Act wymaga formatu nadającego się do odczytu maszynowego, dlatego różne portale wysyłają albo arkusze <strong>CSV</strong> (od razu gotowe do wgrania), albo archiwa <strong>ZIP zawierające pliki JSON / CSV</strong>. W MyAutoStats nie musisz zgrywać swoich przejazdów na cudzy serwer — wszystko dzieje się w pamięci przeglądarki:</p>
<ol>
  <li>Rozpakuj pobrane archiwum ZIP na swoim komputerze i sprawdź, czy w środku znajduje się tabela <code>.csv</code> z datami, dystansem i spalaniem lub energią.</li>
  <li>Jeśli eksport zawiera wyłącznie <strong>JSON</strong> (np. zagnieżdżoną listę przejazdów lub sesji), wyodrębnij z niego lokalnie płaską tabelę CSV (bez wysyłania VIN-u i adresów do losowych konwerterów online!).</li>
  <li>Otwórz <a href="/pl/"><strong>kokpit MyAutoStats (Universal CSV Mapper) →</strong></a> i przeciągnij plik <code>.csv</code>. Jeśli układ kolumn nie jest formatem MyToyota, Lexus Link+ ani Volvo Cars, <strong>automatycznie otworzy się 3-kolumnowe mapowanie kolumn</strong>.</li>
  <li>Wskaż separator (<code>;</code>, <code>,</code> lub <code>Tab</code>), datę startu, dystans (<code>km</code> lub <code>mi</code>), opcjonalnie paliwo (<code>l/100</code>, <code>L</code>, <code>MPG UK/US</code>, <code>gal</code>), energię <code>kWh</code>, przebieg i adresy. Podgląd pierwszych 5 wierszy od razu pokaże, czy parser poprawnie czyta Twój plik.</li>
  <li>Zaznacz <em>„Zapamiętaj ten układ kolumn w przeglądarce”</em> — kolejne miesięczne eksporty z tego samego portalu wczytają się już bez ponownego mapowania.</li>
</ol>

<h2>5. Prywatność, bezpieczeństwo VIN i różnica względem aplikacji w chmurze</h2>
<p>Dane z portali EU Data Act bywają znacznie dokładniejsze niż statystyki z aplikacji — potrafią zawierać <strong>pełny numer VIN, dokładne współrzędne GPS domu i pracy, daty wyjazdów oraz kody diagnostyczne</strong>. Zanim gdziekolwiek prześlesz taki plik (np. do chmurowego tracker-a spalania albo na forum z prośbą o pomoc), pamiętaj o trzech zasadach:</p>
<ul>
  <li><strong>Nie publikuj surowego eksportu:</strong> zawsze używaj trybu <em>„Ukryj adresy”</em> lub generatora <a href="/pl/re-auto/"><strong>[re:auto]</strong></a>, który automatycznie usuwa ulice, numery domów, kody pocztowe, VIN i daty rekordów.</li>
  <li><strong>Rozdzielaj narzędzie od reklam:</strong> na kokpicie MyAutoStats (<code>/pl/</code>) i w <code>[re:auto]</code> nie ładują się reklamy AdSense, a pliki CSV i dziennik tankowań siedzą wyłącznie w Twoim <code>IndexedDB</code>. Możesz też pobrać jeden plik backupu <code>.json</code> i trzymać go na własnym dysku.</li>
  <li><strong>Kalibruj komputer z dystrybutorem:</strong> pamiętaj, że dane telemetryczne z CAN-bus często zaniżają lub zawyżają realne zużycie o 3–8%. W zakładce <em>Tankowania</em> w kokpicie porównasz eksport z realnymi paragonami — więcej o mechanizmie błędu przeczytasz w analizie <a href="../komputer-pokladowy-vs-dystrybutor-blad-spalania/">komputer pokładowy vs dystrybutor</a>.</li>
</ul>
<p>Jeśli dopiero zastanawiasz się nad kosztami przesiadki na hybrydę lub EV po obejrzeniu swoich rocznych logów, sprawdź też nasze <a href="/pl/kalkulatory/">kalkulatory kosztów i TCO</a>.</p>
""",
            "faq": [
                {
                    "q": "Czy pobieranie danych z mojego auta w ramach EU Data Act jest płatne?",
                    "a": "Dla użytkownika pojazdu (właściciela, leasingobiorcy, najemcy) dostęp do łatwo dostępnych danych z auta jest co do zasady bezpłatny na mocy Rozporządzenia (UE) 2023/2854. Opłaty na warunkach FRAND mogą dotyczyć wyłącznie komercyjnych podmiotów trzecich korzystających z dedykowanych interfejsów B2B."
                },
                {
                    "q": "Czy mogę pobrać dane z samochodu w leasingu lub najmie?",
                    "a": "Tak. EU Data Act definiuje użytkownika szerzej niż samego właściciela z dowodu rejestracyjnego — obejmuje także podmioty i osoby uprawnione umową (leasing, najem długoterminowy), po przejściu procedury weryfikacji w portalu producenta."
                },
                {
                    "q": "Czy MyAutoStats łączy się z portalami VW, BMW albo Volvo przez API?",
                    "a": "Nie. MyAutoStats działa w 100% lokalnie w przeglądarce — nie wymaga logowania kontem producenta i nie przechowuje Twoich tokenów ani VIN-u na serwerze. Wgrywasz pobrany samodzielnie plik CSV (natywnie lub przez Universal CSV Mapper)."
                },
                {
                    "q": "Co zrobić, gdy portal udostępnia dane wyłącznie w pliku JSON?",
                    "a": "Otwórz plik lokalnie na komputerze i sprawdź, czy nie ma osobnej opcji eksportu CSV albo arkusza. Jeśli jest to płaska lista obiektów JSON, przekonwertuj ją lokalnie do CSV (np. skryptem Python lub w arkuszu kalkulacyjnym) i wczytaj do Universal CSV Mapper — nie wgrywaj surowego JSON z VIN-em do losowych konwerterów online."
                }
            ]
        },
        "en": {
            "slug": "eu-data-act-how-to-download-your-car-data-free",
            "tag": "EU Data Act",
            "read_time": "8 min read",
            "sample_label": "Legal basis: <strong>Regulation (EU) 2023/2854</strong> · Milestones: <strong>12 Sep 2025</strong> &amp; <strong>12 Sep 2026</strong> · Analysis: <strong>100% local (CSV / Mapper)</strong>",
            "seo_title": "EU Data Act: Download Connected Car Data Free — MyAutoStats",
            "title": "EU Data Act (2023/2854): How to Download Your Connected Car Data Free & Analyze It Locally",
            "meta_desc": "Practical driver's guide to the EU Data Act (Regulation 2023/2854): what vehicle data you can access for free, automaker portals, and how to analyze CSVs 100% locally.",
            "lead": "Since September 12, 2025, drivers, lessees, and renters in the European Union have had a statutory right to access raw and pre-processed data generated by their connected cars free of charge. Here is what the EU Data Act actually changes, how major automaker portals handle requests, and how to analyze exported files strictly inside your browser without uploading VINs or home addresses to another cloud.",
            "body_html": """
<h2>1. What Is the EU Data Act and What Does It Change for Drivers?</h2>
<p>The <strong>EU Data Act</strong> (Regulation (EU) 2023/2854) governs fair access to data generated by connected products — including modern petrol, hybrid, PHEV, and battery-electric vehicles. For years, trip telemetry, energy consumption, charging logs, and diagnostic snapshots stayed locked inside OEM apps, often with rolling history limits or awkward exports.</p>
<p>Two milestones define how this works in practice:</p>
<ul>
  <li><strong>September 12, 2025:</strong> Chapter II user data-access rules took effect. Manufacturers must provide users (owners, lessees, or long-term renters) with readily available raw and pre-processed vehicle data <strong>free of charge</strong>, in a structured, commonly used, machine-readable format (such as CSV or JSON), along with necessary metadata.</li>
  <li><strong>September 12, 2026:</strong> Connected products placed on the EU market from this date onward must — where relevant and technically feasible — be designed to make user data <strong>directly accessible</strong> with minimal friction.</li>
</ul>
<p>In practical terms, you no longer have to accept a 12-month history cliff in a phone app. You can archive your own exports locally (or back up the entire browser database as a single <code>.json</code> file in MyAutoStats) and calculate true distance-weighted fuel consumption (<code>ΣL / Σkm × 100</code> or MPG UK/US).</p>

<h2>2. Who Qualifies and What Data Categories Are Usually Included?</h2>
<p>Access rights apply to the <strong>user of the connected vehicle</strong> — not only registered private owners, but also drivers using a car under a lease or rental contract (once authorized through the manufacturer's account verification flow). You can also designate a third party such as an independent workshop, insurer, or fleet tool.</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Data category</th><th>Typical export fields</th><th>Why it matters for real costs</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Trip logs</strong></td><td>Start/end timestamps, distance, duration, average speed</td><td>Short-trip penalty &lt; 3 km, seasonal trends, speed curve</td></tr>
      <tr><td><strong>Fuel &amp; energy</strong></td><td>l/100 km, litres burned, kWh used, regen metrics</td><td>Weighted fuel/MPG, PHEV/EV balance, cost per 100 km/mi</td></tr>
      <tr><td><strong>Odometer &amp; status</strong></td><td>Odometer readings, range, 12 V / HV battery state</td><td>Mileage verification, tank-to-tank pump matching</td></tr>
      <tr><td><strong>Charging &amp; diagnostics</strong></td><td>Charging sessions (kWh), DTC fault codes, freeze-frames</td><td>Charging loss tracking, pre-service checks</td></tr>
      <tr><td><strong>Events &amp; GPS</strong></td><td>Coordinates, safety triggers, driving events</td><td>High privacy sensitivity — mask before sharing!</td></tr>
    </tbody>
  </table>
</div>
<p>Important caveat: <strong>exact available fields vary by model year, telematics hardware generation, active connected subscriptions, and country</strong>. Older vehicles without active cellular modules may only return a minimal subset or no individual trip records at all.</p>

<h2>3. Overview of Major Automaker EU Data Act Portals</h2>
<p>OEMs expose EU Data Act workflows through account-authenticated portals rather than open anonymous downloads. Here is how the major groups covered in this guide series compare:</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Group / brand</th><th>Portal / export source</th><th>MyAutoStats support</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Toyota &amp; Lexus</strong></td><td>MyToyota / Lexus Link+ app (CSV) plus My Data Act / EDA Portal</td><td><strong>Native</strong> for app CSVs + Mapper for custom portal tables</td></tr>
      <tr><td><strong>Volvo Cars</strong></td><td>Volvo Cars driving journal (CSV) plus Volvo Data Portal</td><td><strong>Native</strong> for journal CSVs (fuel + kWh) + Mapper</td></tr>
      <tr><td><strong>VW Group (VW, Škoda, Audi, SEAT, Cupra)</strong></td><td>Volkswagen Group EU Data Act Portal (Volkswagen ID / brand login)</td><td><strong>Universal CSV Mapper</strong> for tabular CSV exports</td></tr>
      <tr><td><strong>BMW / MINI</strong></td><td>BMW CarData / ConnectedDrive Portal (telematics packages + raw data)</td><td><strong>Universal CSV Mapper</strong> after CSV extraction/conversion</td></tr>
    </tbody>
  </table>
</div>
<p>Jump straight to the brand-specific walkthroughs: <a href="../eu-data-act-vw-group-skoda-audi-cupra-data-guide/">VW Group (VW/Škoda/Audi/SEAT/Cupra)</a>, <a href="../eu-data-act-bmw-cardata-telematics-data-guide/">BMW CarData</a>, and <a href="../eu-data-act-toyota-lexus-volvo-data-portal-vs-csv/">Toyota, Lexus &amp; Volvo</a>.</p>

<h2>4. CSV vs JSON: Importing Portal Exports Into MyAutoStats Locally</h2>
<p>Because the EU Data Act specifies machine-readable formats rather than one universal spreadsheet template, portals deliver either ready-to-open <strong>CSV</strong> files or <strong>ZIP archives containing JSON and/or CSV</strong>. Here is the clean local workflow:</p>
<ol>
  <li>Unzip any downloaded archive locally on your computer and look for a tabular <code>.csv</code> file containing timestamps, distance, and fuel or energy values.</li>
  <li>If a portal supplies strictly nested <strong>JSON</strong>, flatten it locally into a CSV file (never paste raw vehicle files containing VINs or home GPS coordinates into random web converters!).</li>
  <li>Open the <a href="/en/"><strong>MyAutoStats cockpit (Universal CSV Mapper) →</strong></a> and drop your <code>.csv</code>. If the layout is not MyToyota, Lexus Link+, or Volvo Cars, the <strong>3-column mapper opens automatically</strong>.</li>
  <li>Confirm delimiter (<code>;</code>, <code>,</code>, or <code>Tab</code>), start date, distance (<code>km</code> or <code>mi</code>), optional fuel (<code>l/100</code>, <code>L</code>, <code>MPG UK/US</code>, <code>gal</code>), <code>kWh</code>, odometer, and addresses. The live 5-row preview confirms valid parsing before import.</li>
  <li>Keep <em>“Remember this column layout in browser”</em> checked — future monthly files with the same headers import automatically.</li>
</ol>

<h2>5. Privacy Guardrails: Protecting Your VIN and Home Coordinates</h2>
<p>Raw EU Data Act downloads can be far more revealing than app screenshots — containing full <strong>VINs, home/work GPS pins, departure timestamps, and fault histories</strong>. Follow three simple hygiene rules:</p>
<ul>
  <li><strong>Never share raw files publicly:</strong> enable <em>Hide addresses</em> inside the cockpit or share a <a href="/en/re-auto/"><strong>[re:auto]</strong></a> card, which strips streets, postal codes, VINs, and record dates automatically.</li>
  <li><strong>Keep analytics local:</strong> the MyAutoStats cockpit (<code>/en/</code>) and <code>[re:auto]</code> load zero AdSense scripts and keep all CSV files and refuel entries strictly inside browser <code>IndexedDB</code>. Export a portable <code>.json</code> backup anytime.</li>
  <li><strong>Cross-check against the fuel pump:</strong> CAN-bus trip estimates frequently drift by 3–8%. Use the built-in <em>Fuel Log</em> tab to measure real tank-to-tank error — read more in <a href="../on-board-computer-vs-fuel-pump-mpg-accuracy/">on-board computer vs fuel pump accuracy</a> and test ownership costs in our <a href="/en/calculators/">calculators hub</a>.</li>
</ul>
""",
            "faq": [
                {
                    "q": "Is downloading my car's data under the EU Data Act free?",
                    "a": "Yes. For connected-vehicle users (owners, lessees, and renters), access to readily available vehicle data is free of charge under Regulation (EU) 2023/2854. FRAND compensation rules apply only to commercial third-party B2B data recipients."
                },
                {
                    "q": "Do leased or rented cars qualify?",
                    "a": "Yes. The regulation defines a user broadly to include persons with a contractual right to use the vehicle (such as leasing or long-term rental), subject to the automaker portal's verification procedure."
                },
                {
                    "q": "Does MyAutoStats connect directly to OEM APIs with my login?",
                    "a": "No. MyAutoStats runs strictly in your browser with zero accounts, zero OEM credentials, and zero server uploads of VINs or trip logs. You download your own file from the automaker portal and inspect it locally."
                },
                {
                    "q": "What if my automaker portal only delivers JSON files?",
                    "a": "Inspect the archive locally for an alternative CSV download. If only a JSON array is available, flatten it locally (e.g., via a spreadsheet or local Python script) and load the resulting CSV into MyAutoStats' Universal CSV Mapper rather than using third-party online converters."
                }
            ]
        }
    },
    {
        "id": "eu-data-act-vw-group-skoda-audi-cupra-guide",
        "is_csv_study": False,
        "published": "2026-12-24",
        "updated": "2026-12-24",
        "tags": ["eu-data-act", "poradnik-csv", "koszty-paliwa"],
        "pl": {
            "slug": "eu-data-act-vw-group-skoda-audi-seat-cupra-dane-auta",
            "tag": "EU Data Act · VW Group",
            "read_time": "8 min czytania",
            "sample_label": "Marki: <strong>Volkswagen, Škoda, Audi, SEAT, Cupra</strong> · Portal: <strong>Volkswagen Group EU Data Act Portal</strong> · Import: <strong>Universal CSV Mapper</strong>",
            "seo_title": "EU Data Act w VW, Škoda, Audi, Cupra: dane auta — MyAutoStats",
            "title": "EU Data Act w grupie VW (Volkswagen, Škoda, Audi, SEAT, Cupra): jak pobrać i przeanalizować dane pojazdu",
            "meta_desc": "Poradnik EU Data Act dla właścicieli i leasingobiorców aut VW, Škoda, Audi, SEAT i Cupra: czym jest Volkswagen Group EU Data Act Portal, jakie paczki danych oferuje i jak wrzucić CSV do MyAutoStats.",
            "lead": "Grupa Volkswagen obsługuje największy park aut flotowych i prywatnych w Europie (VW, Škoda, Audi, SEAT, Cupra). W odpowiedzi na rozporządzenie EU Data Act uruchomiono wspólny portal danych, z którego można pobrać historię i pakiety telemetryczne pojazdu. Poniżej pokazuję krok po kroku, jak się przygotować, na co uważać przy wyborze zakresu i jak zamienić tabelę CSV w pełny kokpit spalania oraz energii.",
            "body_html": """
<h2>1. Jak działa Volkswagen Group EU Data Act Portal?</h2>
<p>Dla marek koncernu (m.in. <strong>Volkswagen, Škoda, Audi, SEAT oraz Cupra</strong>) punktem wejścia jest <strong>Volkswagen Group EU Data Act Portal</strong> (prowadzony w ramach infrastruktury Volkswagen Group Info Services). Do uwierzytelnienia wykorzystuje się standardowe konto kierowcy (np. <strong>Volkswagen ID</strong> lub odpowiadające mu konto marki z przypisanym pojazdem i aktywnymi usługami online).</p>
<p>W portalu wyróżnia się trzy główne ścieżki zgodne z Rozporządzeniem (UE) 2023/2854:</p>
<ul>
  <li><strong>Get your data (pobranie danych historycznych):</strong> jednorazowy wniosek o udostępnienie plików przypisanych do Twojego pojazdu i konta użytkownika.</li>
  <li><strong>Customised data (dane dopasowane):</strong> konfiguracja konkretnych klastrów danych oraz częstotliwości, jeśli chcesz cyklicznie otrzymywać wybrane grupy pomiarów.</li>
  <li><strong>Third-Party Sharing (udostępnianie podmiotom trzecim):</strong> inicjowanie lub cofanie zgód na przekazywanie danych wybranym firmom (np. niezależnemu warsztatowi, ubezpieczycielowi albo operatorowi floty).</li>
</ul>
<p>Dokładne nazwy zakładek i dostępność konkretnych klastrów mogą różnić się w zależności od marki (np. Škoda vs Audi), kraju, rocznika modelowego oraz tego, czy auto ma aktywny pakiet łączności online.</p>

<h2>2. Zanim złożysz wniosek: lista kontrolna</h2>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Krok przygotowawczy</th><th>Na co zwrócić uwagę</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Konto i główny użytkownik</strong></td><td>Upewnij się, że w aplikacji (Volkswagen / MyŠkoda / myAudi / My CUPRA) jesteś zweryfikowany jako główny użytkownik auta (Primary User)</td></tr>
      <tr><td><strong>Umowa leasingu / najmu</strong></td><td>W przypadku auta służbowego sprawdź, czy pojazd jest przypisany do Twojego konta — portal może wymagać potwierdzenia uprawnienia</td></tr>
      <tr><td><strong>Model i rocznik</strong></td><td>Nowe platformy (np. MEB dla ID./Enyaq/Born czy MQB Evo) raportują szersze zestawy telemetryczne niż starsze jednostki bez pełnej łączności</td></tr>
      <tr><td><strong>Prywatność</strong></td><td>Wybierz tylko te kategorie, których faktycznie potrzebujesz (np. przejazdy, spalanie/kWh, przebieg), bez zbędnych logów diagnostycznych, jeśli nie diagnozujesz usterki</td></tr>
    </tbody>
  </table>
</div>

<h2>3. Jakich danych możesz się spodziewać dla aut spalinowych, PHEV i EV?</h2>
<p>Eksporty grupy VW mogą obejmować zarówno podstawowe dane o stanie pojazdu, jak i informacje o przejazdach lub baterii wysokonapięciowej:</p>
<ul>
  <li><strong>Benzyna / Diesel (TSI, TDI):</strong> przebieg (odometer), okresy jazdy, dane spalania i dystanse (jeśli są rejestrowane przez moduł łączności Twojej wersji).</li>
  <li><strong>Hybrydy plug-in (eHybrid / iV / TFSI e):</strong> obok paliwa pojawiają się parametry baterii oraz ładowania (kWh), co idealnie nadaje się do analizy dual-fuel w MyAutoStats.</li>
  <li><strong>Auta elektryczne (ID., Enyaq, Q4 e-tron, Born):</strong> stan naładowania (SoC), sesje ładowania oraz zużycie energii elektrycznej — pozwalają wyliczyć realne kWh/100 km zimą vs latem.</li>
</ul>
<p>Warto pamiętać, że jeśli Twoja starsza Škoda albo Golf nie zapisywał szczegółowej listy wszystkich krótkich odcinków, uzupełnisz analizę własnymi tankowaniami w zakładce <em>Tankowania</em> w kokpicie (błąd komputera vs dystrybutor i realny koszt na 100 km).</p>

<h2>4. Import CSV z portalu grupy VW przez Universal CSV Mapper</h2>
<p>Ponieważ struktura kolumn potrafi różnić się między markami i wersjami eksportu (a część użytkowników dodatkowo używa własnych skryptów pobierających dane z aplikacji We Connect / MyŠkoda), w MyAutoStats nie musisz czekać na sztywny parser dla jednego pliku. Użyj wbudowanego <a href="/pl/"><strong>Universal CSV Mapper</strong></a>:</p>
<ol>
  <li>Rozpakuj pobrane archiwum lokalnie na dysku i wybierz plik tabelaryczny <code>.csv</code>. Jeśli portal dostarczył wyłącznie plik JSON, wygeneruj z niego lokalnie płaską tabelę CSV.</li>
  <li>Przeciągnij plik do <a href="/pl/"><strong>kokpitu MyAutoStats →</strong></a> (albo użyj przycisku <em>Wybierz pliki CSV</em>).</li>
  <li>Gdy auto-detekcja zobaczy nieznany nagłówek, otworzy się 3-kolumnowe okno mapowania. Wskaż separator (<code>;</code>, <code>,</code> lub <code>Tab</code>), datę startu i dystans (<code>km</code> lub <code>mi</code>).</li>
  <li>Dodaj kolumnę paliwa (wybierz <code>l/100</code> lub <code>L</code> zależnie od nagłówka!) oraz opcjonalnie <code>kWh</code> dla hybryd PHEV / aut elektrycznych i <code>odometer</code>.</li>
  <li>Zapisz profil (np. <em>„Skoda EU Data Act”</em> lub <em>„VW eHybrid”</em>). Następny plik z tego samego portalu wczyta się już jednym kliknięciem i zapisze lokalnie w <code>IndexedDB</code>.</li>
</ol>

<h2>5. Co dalej z analizą? Konkretne testy, które warto zrobić</h2>
<ul>
  <li><strong>Krótkie odcinki &lt; 3 km w TSI/TDI i hybrydzie:</strong> sprawdź w zakładce <em>Analizy</em>, o ile wyższe spalanie masz rano na zimnym silniku względem tras &gt; 20 km.</li>
  <li><strong>Porównanie 120 vs 140 km/h:</strong> po wyeksportowaniu logów porównaj swój styl autostradowy z naszym <a href="/pl/kalkulatory/120-vs-140-kmh-czas-vs-pieniadze/">kalkulatorem 120 vs 140 km/h</a>.</li>
  <li><strong>Podsumowanie roku bez adresów:</strong> gdy uzbierasz co najmniej 30 tras i 200 km, wygeneruj prywatną kartę <a href="/pl/re-auto/"><strong>[re:auto]</strong></a> bez nazw ulic i bez VIN-u.</li>
</ul>
<p>Zobacz również główny przewodnik <a href="../eu-data-act-jak-bezplatnie-pobrac-dane-z-auta-csv/">EU Data Act (2023/2854)</a> oraz porównanie z <a href="../eu-data-act-bmw-cardata-jak-pobrac-dane-telematyczne/">BMW CarData</a> i <a href="../eu-data-act-toyota-lexus-volvo-dane-auta-csv/">Toyota / Lexus / Volvo</a>.</p>
""",
            "faq": [
                {
                    "q": "Czy Škoda, Audi, SEAT i Cupra mają osobne portale, czy jeden wspólny?",
                    "a": "Marki grupy korzystają ze wspólnej infrastruktury Volkswagen Group EU Data Act Portal (z logowaniem kontem Volkswagen ID lub powiązanym kontem marki), choć wygląd panelu wejściowego i komunikaty bywają brandowane osobno per marka i kraj."
                },
                {
                    "q": "Czy do pobrania danych potrzebuję płatnego pakietu Connect / Care?",
                    "a": "EU Data Act dotyczy danych faktycznie generowanych i łatwo dostępnych po stronie producenta. W praktyce zakres logów z przeszłości zależy od tego, czy usługi łączności online były aktywne podczas jazdy oraz jakie możliwości ma moduł telematyczny konkretnego rocznika."
                },
                {
                    "q": "Czy Universal CSV Mapper poradzi sobie z eksportem hybrydy plug-in (eHybrid / iV)?",
                    "a": "Tak — mapper pozwala osobno wskazać kolumnę paliwa (l/100 lub litry) oraz kolumnę energii elektrycznej (kWh). W kokpicie pojawi się wówczas dodatkowy pasek energii ważonej PHEV/EV oraz licznik czystych przejazdów elektrycznych."
                },
                {
                    "q": "Czy po odświeżeniu przeglądarki będę musiał mapować kolumny od nowa?",
                    "a": "Nie. Profil kolumn zapisuje się w localStorage pod sygnaturą nagłówka, a zaimportowany plik wraz z mapowaniem trafia do lokalnego IndexedDB. Możesz też wyeksportować całość jednym plikiem backupu .json."
                }
            ]
        },
        "en": {
            "slug": "eu-data-act-vw-group-skoda-audi-cupra-data-guide",
            "tag": "EU Data Act · VW Group",
            "read_time": "7 min read",
            "sample_label": "Brands: <strong>Volkswagen, Škoda, Audi, SEAT, Cupra</strong> · Portal: <strong>Volkswagen Group EU Data Act Portal</strong> · Import: <strong>Universal CSV Mapper</strong>",
            "seo_title": "EU Data Act for VW, Škoda, Audi & Cupra — MyAutoStats",
            "title": "EU Data Act for VW Group (Volkswagen, Škoda, Audi, SEAT, Cupra): Accessing & Analyzing Vehicle Data",
            "meta_desc": "How to request connected vehicle data via the Volkswagen Group EU Data Act Portal (VW, Škoda, Audi, SEAT, Cupra) and analyze CSV exports locally in MyAutoStats.",
            "lead": "Volkswagen Group accounts for a massive share of Europe's private and fleet vehicles across VW, Škoda, Audi, SEAT, and Cupra. Under the EU Data Act, drivers can access historical and customized vehicle data through a centralized group portal. Here is what to check before requesting your export and how to load tabular CSV files into MyAutoStats locally.",
            "body_html": """
<h2>1. How the Volkswagen Group EU Data Act Portal Works</h2>
<p>Across <strong>Volkswagen, Škoda, Audi, SEAT, and Cupra</strong>, EU Data Act requests are handled through the <strong>Volkswagen Group EU Data Act Portal</strong> (operated via Volkswagen Group Info Services). Owners and authorized users authenticate with their group account (such as <strong>Volkswagen ID</strong> or the linked brand account).</p>
<p>The portal organizes user workflows into three core actions aligned with Regulation (EU) 2023/2854:</p>
<ul>
  <li><strong>Get your data:</strong> request historical data files associated with your vehicle and user account.</li>
  <li><strong>Customised data:</strong> configure specific data clusters and delivery frequencies when you want ongoing selected measurements.</li>
  <li><strong>Third-Party Sharing:</strong> authorize or revoke access for chosen recipients such as independent garages, insurers, or fleet tools.</li>
</ul>
<p>Exact navigation labels and available clusters depend on the individual brand, country, model year, and whether online connected services were active during the requested period.</p>

<h2>2. Pre-Request Checklist</h2>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Preparation step</th><th>What to verify</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Primary user role</strong></td><td>Confirm your brand app (Volkswagen / MyŠkoda / myAudi / My CUPRA) shows you as the verified primary user</td></tr>
      <tr><td><strong>Lease or fleet car</strong></td><td>If leased, confirm the vehicle is properly linked to your account; additional entitlement verification may apply</td></tr>
      <tr><td><strong>Platform &amp; model year</strong></td><td>Newer architectures (MEB, MQB Evo) expose broader telematics datasets than older head units</td></tr>
      <tr><td><strong>Data minimization</strong></td><td>Request only the clusters you intend to inspect (trips, fuel/kWh, odometer) rather than unnecessary raw diagnostics</td></tr>
    </tbody>
  </table>
</div>

<h2>3. What You Can Analyze for ICE, PHEV &amp; EV Models</h2>
<p>Depending on vehicle hardware and active services, exports can help illuminate real-world running costs across every powertrain:</p>
<ul>
  <li><strong>Petrol &amp; Diesel (TSI, TDI):</strong> odometer progress, journey logs, distances, and consumption figures when recorded by the vehicle's connectivity module.</li>
  <li><strong>Plug-in Hybrids (eHybrid / iV / TFSI e):</strong> combining fuel burned with kWh energy unlocks MyAutoStats' dual-fuel PHEV telemetry strip.</li>
  <li><strong>Battery EVs (ID., Enyaq, Q4 e-tron, Born):</strong> battery state-of-charge, charging energy, and seasonal efficiency shifts between warm and cold months.</li>
</ul>
<p>If an older model does not expose per-trip fuel logs, you can still log tank-to-tank fill-ups inside the cockpit's <em>Fuel Log</em> tab to compute true consumption, cost per 100 km/mi, and CO₂.</p>

<h2>4. Loading VW Group CSV Exports via Universal CSV Mapper</h2>
<p>Because column headers differ across brands, export versions, and community scripts (such as We Connect / MyŠkoda export helpers), MyAutoStats pairs naturally with its built-in <a href="/en/"><strong>Universal CSV Mapper</strong></a>:</p>
<ol>
  <li>Unzip your downloaded archive locally and locate the tabular <code>.csv</code> file. If the archive only contains JSON, convert the flat array to CSV locally on your device.</li>
  <li>Drop the <code>.csv</code> into the <a href="/en/"><strong>MyAutoStats cockpit →</strong></a>.</li>
  <li>When auto-detection encounters an unfamiliar header, the 3-column mapper opens automatically. Select delimiter (<code>;</code>, <code>,</code>, or <code>Tab</code>), start date, and distance (<code>km</code> or <code>mi</code>).</li>
  <li>Map fuel (choosing <code>l/100</code>, <code>L</code>, <code>MPG UK</code>, <code>MPG US</code>, or gallons) plus optional <code>kWh</code> and odometer columns, then verify the live 5-row preview.</li>
  <li>Save the profile (e.g., <em>“Skoda EU Data Act”</em>) so future exports import cleanly with zero repeated setup.</li>
</ol>

<h2>5. High-Value Insights to Check After Import</h2>
<ul>
  <li><strong>Short trips &lt; 3 km / 1.9 mi:</strong> quantify how much cold starts inflate real fuel use versus commutes over 20 km.</li>
  <li><strong>Highway speed trade-off:</strong> compare your motorway logs against our <a href="/en/calculators/120-vs-140-kmh-time-vs-money-calculator/">120 vs 140 km/h calculator</a>.</li>
  <li><strong>Share safely:</strong> generate an anonymized <a href="/en/re-auto/"><strong>[re:auto]</strong></a> card once you have 30+ trips and 200+ km (no streets, no VIN, no dates).</li>
</ul>
<p>Also read our main <a href="../eu-data-act-how-to-download-your-car-data-free/">EU Data Act overview</a>, <a href="../eu-data-act-bmw-cardata-telematics-data-guide/">BMW CarData guide</a>, and <a href="../eu-data-act-toyota-lexus-volvo-data-portal-vs-csv/">Toyota, Lexus &amp; Volvo comparison</a>.</p>
""",
            "faq": [
                {
                    "q": "Do Škoda, Audi, SEAT, and Cupra use separate portals?",
                    "a": "They share the underlying Volkswagen Group EU Data Act Portal infrastructure (authenticated via Volkswagen ID or linked brand credentials), although entry pages and branding vary by marque and country."
                },
                {
                    "q": "Do I need an active paid connected-services plan?",
                    "a": "The EU Data Act covers readily available data actually generated and held by the manufacturer. In practice, historical trip depth depends on whether online connectivity was enabled during driving and your model year's hardware."
                },
                {
                    "q": "Does the Universal CSV Mapper support PHEV eHybrid or iV exports?",
                    "a": "Yes. Map both fuel (l/100 or litres) and electric energy (kWh) columns separately to unlock the cockpit's dual-fuel energy strip and pure-EV trip count."
                },
                {
                    "q": "Will my browser remember the column mapping?",
                    "a": "Yes. Column profiles save locally in localStorage by header signature, and imported files retain their mapping inside IndexedDB. Everything can also be exported as a single .json backup."
                }
            ]
        }
    },
    {
        "id": "eu-data-act-bmw-cardata-guide",
        "is_csv_study": False,
        "published": "2026-12-24",
        "updated": "2026-12-24",
        "tags": ["eu-data-act", "poradnik-csv", "koszty-paliwa"],
        "pl": {
            "slug": "eu-data-act-bmw-cardata-jak-pobrac-dane-telematyczne",
            "tag": "EU Data Act · BMW CarData",
            "read_time": "8 min czytania",
            "sample_label": "Platforma: <strong>BMW CarData / ConnectedDrive</strong> · Zakres: <strong>telemetria, bateria HV, ładowanie, przebieg</strong> · Analiza: <strong>lokalnie w przeglądarce</strong>",
            "seo_title": "BMW CarData i EU Data Act: jak pobrać dane auta — MyAutoStats",
            "title": "BMW CarData i EU Data Act: jak pobrać telemetrię, dane baterii i historię pojazdu",
            "meta_desc": "Jak działa BMW CarData w kontekście rozporządzenia EU Data Act (UE) 2023/2854: jakie pakiety danych możesz pobrać, jak chronić prywatność i jak analizować pliki CSV w MyAutoStats.",
            "lead": "BMW jako jeden z pierwszych producentów w Europie rozwinęło platformę CarData, którą następnie dostosowało do wymogów rozporządzenia EU Data Act. Dzięki temu kierowcy BMW i MINI mogą pobrać pakiety danych telemetrycznych, dane baterii wysokonapięciowej i sesje ładowania bezpośrednio ze swojego konta ConnectedDrive — bez instalowania dodatkowych modułów OBD2. Poniżej pokazuję, co dokładnie zawiera CarData i jak bezpiecznie pracować z wyeksportowanymi plikami.",
            "body_html": """
<h2>1. BMW CarData a wymogi EU Data Act (2023/2854)</h2>
<p>Platforma <strong>BMW CarData</strong> (dostępna po zalogowaniu w portalu <strong>BMW ConnectedDrive</strong>) powstała pierwotnie po to, by umożliwić kierowcom przejrzysty wgląd w dane zapisywane przez moduł SIM samochodu oraz przekazywanie ich wybranym firmom trzecim (np. ubezpieczycielowi, warsztatowi czy integracji smart-home). Wraz z wejściem w życie EU Data Act od września 2025 r. BMW rozszerzyło platformę o dostęp do szerszych pakietów danych surowych i telematycznych zgodnie z art. 4 i 5 rozporządzenia.</p>
<p>Z perspektywy prywatności i bezpieczeństwa to jedno z najbardziej dojrzałych rozwiązań na rynku — jednocześnie warto uważać na to, co i komu udostępniasz, bo archiwa CarData potrafią zawierać bardzo szczegółowe metadane pojazdu.</p>

<h2>2. Jakie grupy danych najczęściej znajdziesz w BMW CarData?</h2>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Pakiet / grupa danych</th><th>Przykładowe metryki</th><th>Zastosowanie dla kierowcy</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Status pojazdu i przebieg</strong></td><td>Odometer (km/mi), zasięg, poziom paliwa w baku, status serwisu</td><td>Śledzenie przebiegu, walidacja przy odsprzedaży auta</td></tr>
      <tr><td><strong>Bateria HV i ładowanie (PHEV/EV)</strong></td><td>Stan naładowania (SoC), sesje ładowania, energia w kWh</td><td>Realny koszt ładowania, porównanie zima vs lato</td></tr>
      <tr><td><strong>Dane przejazdów / telemetria</strong></td><td>Dystanse, prędkości, zużycie energii lub paliwa (zależnie od rocznika)</td><td>Analiza nawyków jazdy i wpływu krótkich odcinków</td></tr>
      <tr><td><strong>Dane surowe i zdarzenia</strong></td><td>Wybrane wskaźniki diagnostyczne i komunikaty stanu</td><td>Kontrola kondycji auta przed przeglądem</td></tr>
    </tbody>
  </table>
</div>
<p>Pamiętaj: dokładna lista dostępnych kluczy i struktura archiwum różnią się w zależności od generacji iDrive / Operating System, kraju rejestracji konta ConnectedDrive oraz tego, czy pojazd ma aktywne usługi zdalne.</p>

<h2>3. Archiwum BMW CarData (JSON / CSV) a lokalna analiza w MyAutoStats</h2>
<p>BMW CarData dostarcza archiwa w ustrukturyzowanych formatach maszynowych (często <strong>JSON</strong> i/lub tabele). Ponieważ MyAutoStats stawia na zasadę <strong>100% lokalnie w przeglądarce</strong>, nie prosi Cię o logowanie tokenem ConnectedDrive ani nie pobiera danych z Twojego auta przez żaden serwer.</p>
<p>Aby przeanalizować tabelę przejazdów lub ładowań z archiwum CarData w MyAutoStats:</p>
<ol>
  <li>Zaloguj się bezpośrednio na swoim oficjalnym portalu <strong>BMW ConnectedDrive / CarData</strong>, wygeneruj archiwum dla swojego pojazdu i pobierz je na dysk.</li>
  <li>Sprawdź zawartość archiwum lokalnie: odszukaj plik <code>.csv</code> z wierszami przejazdów/sesji (lub jeśli masz tablicę obiektów JSON, spłaszcz ją lokalnie do CSV w arkuszu albo krótkim skrypcie Python — bez wysyłania VIN-u do zewnętrznych konwerterów!).</li>
  <li>Wrzuć plik <code>.csv</code> do <a href="/pl/"><strong>kokpitu MyAutoStats (Universal CSV Mapper) →</strong></a>.</li>
  <li>Zmapuj kolumny: datę, dystans (<code>km</code> lub <code>mi</code>), opcjonalnie paliwo (<code>l/100</code>, <code>L</code> lub <code>MPG</code>), energię <code>kWh</code> oraz przebieg (<code>odometer</code>).</li>
  <li>Sprawdź podgląd pierwszych 5 wierszy i zaznacz zapamiętanie układu kolumn w przeglądarce.</li>
</ol>

<h2>4. Kiedy warto połączyć CarData z dziennikiem tankowań?</h2>
<p>W wielu modelach BMW (szczególnie benzynowych i dieslach oraz starszych hybrydach plug-in) dane z archiwum CarData pokazują stan pojazdu i przebieg, a nie zawsze pełną historię każdej wizyty na stacji. W MyAutoStats możesz połączyć oba światy lokalnie:</p>
<ul>
  <li>Dodaj paragony z dystrybutora w zakładce <strong>Tankowania</strong> (data, litry, kwota, przebieg, checkbox <em>Do pełna</em>).</li>
  <li>Jeśli wgrywasz też przejazdy CSV, kokpit automatycznie policzy <strong>błąd komputera pokładowego (%)</strong>, realny koszt na 100 km oraz emisję CO₂ (osobne przeliczniki dla Pb95/E10 <code>2,31</code>, Diesla <code>2,68</code> i LPG <code>1,61 kg CO₂/L</code>).</li>
  <li>Wszystkie tankowania i pliki CSV zabezpieczysz jednym kliknięciem przez eksport backupu <code>.json</code> w zakładce <em>Pliki i porównanie</em>.</li>
</ul>

<h2>5. Najczęstsze pułapki z prywatnością w CarData</h2>
<p>Jeśli korzystasz z funkcji <em>udostępniania danych podmiotom trzecim</em> w CarData (np. dla aplikacji smart-home albo ubezpieczyciela), raz na kwartał przejrzyj listę aktywnych odbiorców i cofnij zgody dla usług, których już nie używasz. Pamiętaj też, by nie publikować surowego pliku archiwum z numerem VIN i danymi lokalizacyjnymi na grupach dyskusyjnych — do dzielenia się podsumowaniem roku użyj karty <a href="/pl/re-auto/"><strong>[re:auto]</strong></a>.</p>
<p>Zobacz też pozostałe poradniki z tej serii: <a href="../eu-data-act-jak-bezplatnie-pobrac-dane-z-auta-csv/">główny przewodnik EU Data Act</a>, <a href="../eu-data-act-vw-group-skoda-audi-seat-cupra-dane-auta/">VW Group (VW/Škoda/Audi/Cupra)</a> oraz <a href="../eu-data-act-toyota-lexus-volvo-dane-auta-csv/">Toyota, Lexus &amp; Volvo</a>.</p>
""",
            "faq": [
                {
                    "q": "Czy BMW CarData jest bezpłatne?",
                    "a": "Tak — pobieranie własnych danych z pojazdu przez BMW CarData w ramach EU Data Act jest bezpłatne dla uprawnionego użytkownika konta ConnectedDrive."
                },
                {
                    "q": "Czy MyAutoStats potrafi wczytać bezpośrednio surowy JSON z BMW CarData?",
                    "a": "Aktualnie kokpit oraz Universal CSV Mapper wczytują pliki tabelaryczne CSV (z dowolnym separatorem). Jeśli archiwum CarData zawiera zagnieżdżony JSON, wyodrębnij z niego lokalnie płaską tabelę CSV bez wysyłania pliku na serwery zewnętrzne — bezpośredni parser JSON jest kandydatem na kolejne aktualizacje."
                },
                {
                    "q": "Czy CarData działa także dla MINI?",
                    "a": "Systemy telematyczne grupy BMW (BMW i MINI) wykorzystują pokrewną infrastrukturę kont Connected / EU Data Act, jednak dostępność konkretnych pól zależy od modelu, rocznika oraz kraju."
                },
                {
                    "q": "Czy mogę potem porównać koszty posiadania mojego BMW z hybrydą lub EV?",
                    "a": "Tak — użyj naszego kalkulatora TCO na 5 lat (/pl/kalkulatory/tco-5-lat-porownanie-napedow/) albo kalkulatora hybryda vs benzyna, wpisując własne realne spalanie i przebieg."
                }
            ]
        },
        "en": {
            "slug": "eu-data-act-bmw-cardata-telematics-data-guide",
            "tag": "EU Data Act · BMW CarData",
            "read_time": "7 min read",
            "sample_label": "Platform: <strong>BMW CarData / ConnectedDrive</strong> · Scope: <strong>telematics, HV battery, charging, odometer</strong> · Analysis: <strong>100% local in browser</strong>",
            "seo_title": "BMW CarData & EU Data Act: Export Vehicle Data — MyAutoStats",
            "title": "BMW CarData & the EU Data Act: How to Export Telematics, Battery & Trip Data",
            "meta_desc": "How BMW CarData aligns with Regulation (EU) 2023/2854 (EU Data Act): available telematics packages, privacy hygiene, and analyzing exported CSV data locally in MyAutoStats.",
            "lead": "BMW built CarData well ahead of Europe's EU Data Act mandate and adapted the platform to meet Regulation (EU) 2023/2854 requirements. Owners can request telematics packages, HV battery health metrics, charging sessions, and raw data right through ConnectedDrive — no OBD2 dongle needed. Here is what to expect and how to inspect tabular exports strictly inside your browser.",
            "body_html": """
<h2>1. BMW CarData Meets the EU Data Act (2023/2854)</h2>
<p><strong>BMW CarData</strong> (inside the <strong>BMW ConnectedDrive Portal</strong>) gives vehicle owners a structured way to inspect telematics data generated by their car's cellular SIM and authorize controlled third-party transfers (for example, to smart-home dashboards, workshops, or telematics insurers). Following the September 12, 2025 EU Data Act rollout, CarData aligns directly with statutory raw and pre-processed user data access.</p>
<p>Because CarData archives can be detailed — spanning odometer, battery status, charging logs, and vehicle events — handling exports locally is much safer than uploading raw archives to third-party cloud trackers.</p>

<h2>2. Typical Data Packages Inside BMW CarData</h2>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Data group</th><th>Example fields</th><th>Driver use case</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Vehicle status &amp; mileage</strong></td><td>Odometer (km/mi), range, remaining fuel, service status</td><td>Mileage audit, resale transparency</td></tr>
      <tr><td><strong>HV battery &amp; charging (PHEV/EV)</strong></td><td>State of charge (SoC), charging sessions, kWh energy</td><td>Real charging cost, winter vs summer efficiency</td></tr>
      <tr><td><strong>Trip &amp; telematics metrics</strong></td><td>Distances, speeds, consumption (model-year dependent)</td><td>Short-trip penalty &amp; speed habits</td></tr>
      <tr><td><strong>Raw &amp; event data</strong></td><td>Selected status and diagnostic signals</td><td>Pre-service vehicle health check</td></tr>
    </tbody>
  </table>
</div>
<p>Note that exact key names and archive contents vary by iDrive / Operating System generation, ConnectedDrive country, and active digital subscriptions.</p>

<h2>3. Turning CarData Exports Into Local Insights in MyAutoStats</h2>
<p>MyAutoStats never asks for ConnectedDrive credentials or OAuth tokens — every file stays strictly inside your browser memory and local <code>IndexedDB</code>:</p>
<ol>
  <li>Sign in directly to your official <strong>BMW ConnectedDrive / CarData</strong> portal, request your data archive, and save it locally.</li>
  <li>Inspect the downloaded archive on your computer. Look for a tabular <code>.csv</code> file (or, if the export contains a nested JSON array, flatten it locally via a spreadsheet or local script rather than pasting VINs into online converters!).</li>
  <li>Open the <a href="/en/"><strong>MyAutoStats cockpit (Universal CSV Mapper) →</strong></a> and drop your <code>.csv</code>.</li>
  <li>Map date, distance (<code>km</code> or <code>mi</code>), optional fuel (<code>l/100</code>, <code>L</code>, <code>MPG UK</code>, <code>MPG US</code>, or gallons), <code>kWh</code>, and odometer.</li>
  <li>Verify the live 5-row preview and save the column profile locally for future monthly imports.</li>
</ol>

<h2>4. Combining Telematics With Pump Receipts (Fuel Log)</h2>
<p>When CarData provides status snapshots without every individual petrol station stop, MyAutoStats bridges the gap in the <strong>Fuel Log</strong> tab:</p>
<ul>
  <li>Log tank-to-tank fill-ups locally (date, volume in L/gal, total cost, odometer or distance, full-tank flag).</li>
  <li>Cross-check onboard computer accuracy (<code>%</code> drift), real cost per 100 km/mi, and CO₂ emissions (petrol <code>2.31</code>, diesel <code>2.68</code>, LPG <code>1.61 kg CO₂/L</code>).</li>
  <li>Protect both CSV files and manual fill-ups with a single portable <code>.json</code> backup inside <em>Files &amp; Compare</em>.</li>
</ul>

<h2>5. Privacy Hygiene: Review Third-Party Grants Regularly</h2>
<p>If you share CarData feeds with external tools or insurers, review active recipients every few months and revoke unused grants. Never post raw archives containing VINs or GPS coordinates online — use <a href="/en/re-auto/"><strong>[re:auto]</strong></a> for anonymized annual summary cards.</p>
<p>Continue reading: <a href="../eu-data-act-how-to-download-your-car-data-free/">EU Data Act main guide</a>, <a href="../eu-data-act-vw-group-skoda-audi-cupra-data-guide/">VW Group guide</a>, and <a href="../eu-data-act-toyota-lexus-volvo-data-portal-vs-csv/">Toyota, Lexus &amp; Volvo guide</a>.</p>
""",
            "faq": [
                {
                    "q": "Is BMW CarData free to use?",
                    "a": "Yes. Requesting your own vehicle data under the EU Data Act through BMW CarData is free for authorized ConnectedDrive users."
                },
                {
                    "q": "Does MyAutoStats import raw BMW CarData JSON directly?",
                    "a": "Not yet — the cockpit and Universal CSV Mapper read tabular CSV files (any delimiter). If your archive only contains nested JSON, flatten the relevant array to CSV locally first so your VIN and GPS data never leave your device."
                },
                {
                    "q": "Does this also cover MINI vehicles?",
                    "a": "BMW Group vehicles (BMW and MINI) share related connected-vehicle data frameworks, though exact available data points depend on model year, hardware, and country."
                },
                {
                    "q": "Can I compare running costs with a hybrid or EV afterward?",
                    "a": "Yes — feed your real consumption and annual mileage into our 5-year TCO comparison (/en/calculators/5-year-car-tco-comparison/) or hybrid break-even calculator."
                }
            ]
        }
    },
    {
        "id": "eu-data-act-toyota-lexus-volvo-guide",
        "is_csv_study": False,
        "published": "2026-12-24",
        "updated": "2026-12-24",
        "tags": ["eu-data-act", "poradnik-csv", "mytoyota-csv", "spalanie-hybrydy"],
        "pl": {
            "slug": "eu-data-act-toyota-lexus-volvo-dane-auta-csv",
            "tag": "EU Data Act · Toyota / Volvo",
            "read_time": "8 min czytania",
            "sample_label": "Marki: <strong>Toyota, Lexus &amp; Volvo Cars</strong> · Ścieżki: <strong>Aplikacja (CSV natywnie) vs portal EU Data Act</strong>",
            "seo_title": "EU Data Act w Toyota, Lexus i Volvo: CSV vs portal — MyAutoStats",
            "title": "EU Data Act w Toyota, Lexus i Volvo: aplikacja (CSV) vs portal danych pojazdu",
            "meta_desc": "Porównanie dwóch ścieżek pobierania danych w Toyota, Lexus i Volvo: szybki eksport CSV z aplikacji (natywnie w MyAutoStats) vs oficjalne portale EU Data Act (My Data Act / Volvo Data Portal).",
            "lead": "Kierowcy Toyoty, Lexusa i Volvo są w wyjątkowo komfortowej sytuacji: wszystkie trzy marki oferują szybki eksport dziennika podróży do pliku CSV wprost z aplikacji mobilnej — i wszystkie trzy MyAutoStats rozpoznaje automatycznie. Oprócz tego działają już dedykowane portale EU Data Act (Toyota/Lexus „My Data Act” oraz Volvo Data Portal). Wyjaśniam, kiedy wystarczy szybki CSV, a kiedy sięgnąć po pełny eksport z portalu.",
            "body_html": """
<h2>1. Dwie drogi do danych: aplikacja mobilna vs portal EU Data Act</h2>
<p>Jeśli chcesz po prostu sprawdzić spalanie ważone dystansem, wpływ zimy i krótkich odcinków albo wygenerować kartę <code>[re:auto]</code>, <strong>nie musisz składać wniosku w portalu EU Data Act</strong>. Szybki eksport CSV z aplikacji zajmuje zwykle 15–30 sekund. Oficjalne portale EU Data Act przydają się natomiast wtedy, gdy potrzebujesz danych diagnostycznych, zdarzeń bezpieczeństwa albo pełnych pakietów dla podmiotu trzeciego (np. warsztatu lub ubezpieczyciela).</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Kryterium</th><th>Aplikacja (MyToyota / Lexus Link+ / Volvo Cars)</th><th>Portal EU Data Act (My Data Act / Volvo Data Portal)</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Czas uzyskania pliku</strong></td><td>Natychmiast (kilkanaście sekund)</td><td>Po weryfikacji konta / wniosku w portalu</td></tr>
      <tr><td><strong>Format pliku</strong></td><td>Gotowy arkusz <strong>CSV</strong></td><td>Archiwa maszynowe (CSV / JSON zależnie od pakietu)</td></tr>
      <tr><td><strong>Zakres danych</strong></td><td>Przejazdy, dystans, czas, spalanie / kWh, adresy</td><td>Szersze podsumowania CAN/DCM, DTC, freeze-frame, statusy</td></tr>
      <tr><td><strong>Import do MyAutoStats</strong></td><td><strong>100% automatyczny</strong> (bez konfiguracji!)</td><td>Universal CSV Mapper (jeśli inny układ kolumn)</td></tr>
    </tbody>
  </table>
</div>

<h2>2. Toyota &amp; Lexus: MyToyota / Lexus Link+ vs „My Data Act” (EDA Portal)</h2>
<p>W ekosystemie <strong>Toyota Motor Europe</strong> (Toyota i Lexus) masz do dyspozycji dwa równoległe źródła:</p>
<ul>
  <li><strong>Aplikacja MyToyota / Lexus Link+:</strong> w sekcji <em>Przewodnik jazdy hybrydowej → Szczegóły → Pobierz / Eksportuj do Excela</em> pobierzesz plik CSV z kompletną historią przejazdów (ulice, daty ISO, dystans, spalanie <code>l/100 km</code>, kategoria). Pamiętaj, że aplikacja miewa ograniczenie okna historii — dlatego warto co kwartał dopinać nowe miesiące i scalać je z deduplikacją w MyAutoStats. Szczegółowe screeny i audyt kolumn znajdziesz w poradniku <a href="../jak-wyeksportowac-przejazdy-mytoyota-csv/">eksportu CSV z MyToyota / Lexus Link+</a>.</li>
  <li><strong>Portal EU Data Act („My Data Act” / EDA Portal):</strong> uruchamiany przez Toyota Motor Europe dla uprawnionych użytkowników i podmiotów trzecich. Może obejmować podsumowania CAN-bus przejazdów, dane z modułu komunikacyjnego DCM (prędkość, czas trwania, alerty bezpieczeństwa) oraz diagnostykę DTC i freeze-frame (obroty, temperatury w momencie błędu).</li>
</ul>
<p>Nazwy menu w aplikacji i zakres danych w portalu zależą od rocznika, generacji multimediów i kraju — jeśli eksport z portalu ma inne nagłówki niż plik z aplikacji, nasz <a href="/pl/"><strong>Universal CSV Mapper</strong></a> pozwoli zmapować kolumny w 20 sekund.</p>

<h2>3. Volvo Cars: dziennik podróży (CSV) vs Volvo Data Portal</h2>
<p>Użytkownicy <strong>Volvo Cars</strong> (spalinowych, mild hybrid, PHEV oraz elektrycznych) również mają dwie wygodne ścieżki:</p>
<ul>
  <li><strong>Dziennik podróży w aplikacji Volvo Cars (CSV):</strong> eksportuje m.in. czas startu/końca, czas trwania, dystans, przebieg (<code>odometer</code>), spalone <strong>litry</strong> oraz zużytą energię z baterii (<strong>kWh</strong>). MyAutoStats automatycznie rozpoznaje format Volvo i wyświetla dedykowany pasek dual-fuel PHEV/EV (ważone kWh/100, suma z baterii, czyste przejazdy elektryczne 0 L).</li>
  <li><strong>Volvo Data Portal:</strong> powiązany z kontem <strong>Volvo ID</strong> (oraz <em>Volvo Cars Developer Portal</em> dla odbiorców B2B) pozwala przeglądać katalog danych generowanych przez połączone pojazdy i kontrolować zgody na udostępnianie danych podmiotom trzecim.</li>
</ul>

<h2>4. Najlepszy nawyk archiwizacji (zero utraconej historii)</h2>
<p>Ponieważ aplikacje OEM potrafią zmieniać zakres dostępnej historii albo po aktualizacji kasować starsze miesiące, wypracuj prosty rytuał raz na 3–6 miesięcy:</p>
<ol>
  <li>Wyeksportuj najnowszy plik CSV z <strong>MyToyota / Lexus Link+ / Volvo Cars</strong> i wrzuć do <a href="/pl/"><strong>kokpitu MyAutoStats →</strong></a> — nakładające się przejazdy z poprzednich miesięcy zostaną <strong>automatycznie zdeduplikowane</strong> z zachowaniem wyższej precyzji (2 miejsca po przecinku).</li>
  <li>Zapisz swoje tankowania w zakładce <em>Tankowania</em>, żeby kontrolować błąd komputera (<code>%</code>) i realne <code>g CO₂/km</code>.</li>
  <li>Pobierz jeden plik <strong>backupu <code>.json</code></strong> z zakładki <em>Pliki i porównanie</em> i zachowaj go na komputerze lub prywatnym dysku.</li>
</ol>
<p>Zobacz również <a href="../eu-data-act-jak-bezplatnie-pobrac-dane-z-auta-csv/">główny poradnik EU Data Act</a>, poradnik dla <a href="../eu-data-act-vw-group-skoda-audi-seat-cupra-dane-auta/">grupy VW (VW/Škoda/Audi/Cupra)</a> oraz <a href="../eu-data-act-bmw-cardata-jak-pobrac-dane-telematyczne/">BMW CarData</a>.</p>
""",
            "faq": [
                {
                    "q": "Czy Toyota Corolla Hybrid i Lexus Link+ mają ten sam format CSV?",
                    "a": "Tak, oba eksporty z aplikacji opierają się na bliźniaczej strukturze Toyota Motor Europe i są obsługiwane automatycznie przez parser MyAutoStats (w tym warianty językowe PL i EN)."
                },
                {
                    "q": "Czy Volvo Cars wymaga użycia Universal CSV Mapper?",
                    "a": "Nie dla standardowego eksportu z dziennika podróży — format Volvo Cars (Started/Stopped, litres, kWh, odometer) jest wykrywany automatycznie. Mapper przyda się wyłącznie przy nietypowych arkuszach pobranych z innych modułów lub portalu."
                },
                {
                    "q": "Po co korzystać z portalu EU Data Act, skoro mam CSV w aplikacji?",
                    "a": "Portal EU Data Act jest przydatny głównie wtedy, gdy potrzebujesz szerszych danych diagnostycznych (np. kody błędów DTC, freeze-frame), danych surowych lub chcesz oficjalnie udostępnić dane niezależnemu warsztatowi czy ubezpieczycielowi."
                },
                {
                    "q": "Czy dopisywanie kolejnych plików CSV co kwartał zdubluje moje przejazdy?",
                    "a": "Nie. MyAutoStats automatycznie deduplikuje nakładające się przejazdy po znaczniku czasu ISO 8601 i zachowuje rekord o wyższej precyzji liczbowej (np. 2 miejsca po przecinku zamiast 1)."
                }
            ]
        },
        "en": {
            "slug": "eu-data-act-toyota-lexus-volvo-data-portal-vs-csv",
            "tag": "EU Data Act · Toyota / Volvo",
            "read_time": "7 min read",
            "sample_label": "Brands: <strong>Toyota, Lexus &amp; Volvo Cars</strong> · Paths: <strong>App CSV (native) vs EU Data Act Portal</strong>",
            "seo_title": "EU Data Act: Toyota, Lexus & Volvo CSV vs Portal — MyAutoStats",
            "title": "EU Data Act for Toyota, Lexus & Volvo: App CSV Exports vs Official Data Portals",
            "meta_desc": "Compare quick native app CSV exports (MyToyota, Lexus Link+, Volvo Cars) against official EU Data Act portals (My Data Act / Volvo Data Portal) — and how to archive locally in MyAutoStats.",
            "lead": "Toyota, Lexus, and Volvo drivers already have one of the easiest paths to real telemetry in Europe: all three mobile apps export trip logs straight to CSV — and MyAutoStats auto-detects all three natively. Alongside those apps, official EU Data Act portals (Toyota/Lexus “My Data Act” and Volvo Data Portal) unlock broader diagnostics and third-party sharing. Here is when to use each path.",
            "body_html": """
<h2>1. Two Paths to Your Vehicle Data: App CSV vs EU Data Act Portal</h2>
<p>If your goal is distance-weighted fuel economy, winter vs summer penalties, short-trip analysis, or a <a href="/en/re-auto/"><strong>[re:auto]</strong></a> annual card, you <strong>do not need to submit a formal portal request</strong>. App CSV exports take seconds and load natively. Official EU Data Act portals shine when you need diagnostics, raw event summaries, or formal third-party sharing permissions.</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Criterion</th><th>Mobile App (MyToyota / Lexus Link+ / Volvo Cars)</th><th>EU Data Act Portal (My Data Act / Volvo Data Portal)</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Speed</strong></td><td>Immediate (15–30 seconds)</td><td>Portal verification / request workflow</td></tr>
      <tr><td><strong>Format</strong></td><td>Ready-to-import <strong>CSV</strong></td><td>Machine-readable archives (CSV / JSON by package)</td></tr>
      <tr><td><strong>Scope</strong></td><td>Trips, distance, duration, fuel / kWh, addresses</td><td>Broader CAN/DCM summaries, DTCs, freeze-frames</td></tr>
      <tr><td><strong>MyAutoStats support</strong></td><td><strong>Native auto-detect</strong></td><td>Universal CSV Mapper for alternate schemas</td></tr>
    </tbody>
  </table>
</div>

<h2>2. Toyota &amp; Lexus: MyToyota / Lexus Link+ vs “My Data Act” (EDA Portal)</h2>
<p>Across <strong>Toyota Motor Europe</strong> (Toyota and Lexus), drivers have two complementary options:</p>
<ul>
  <li><strong>MyToyota / Lexus Link+ app:</strong> via <em>Hybrid Coaching → Details → Download / Export to Excel</em>, save a CSV with timestamps, addresses, distance, <code>l/100 km</code>, and trip category. Because app history windows can roll over, archive periodically and let MyAutoStats deduplicate overlapping exports. See our illustrated <a href="../how-to-export-mytoyota-trips-csv/">MyToyota / Lexus Link+ CSV guide</a>.</li>
  <li><strong>EU Data Act Portal (“My Data Act” / EDA Portal):</strong> covers trip CAN-bus summaries, DCM module logs (speed, duration, safety event triggers), and diagnostic DTC/freeze-frame snapshots for verified users and authorized third parties.</li>
</ul>
<p>Exact menus and fields vary by model year, multimedia generation, and region. If a portal export uses different column headers than the app CSV, the built-in <a href="/en/"><strong>Universal CSV Mapper</strong></a> maps them in seconds.</p>

<h2>3. Volvo Cars: Driving Journal CSV vs Volvo Data Portal</h2>
<p><strong>Volvo Cars</strong> drivers (petrol, mild hybrid, PHEV, and BEV) likewise enjoy two clean options:</p>
<ul>
  <li><strong>Volvo Cars app driving journal (CSV):</strong> includes start/stop timestamps, duration, distance, odometer, fuel in <strong>litres</strong>, and battery energy in <strong>kWh</strong>. MyAutoStats detects Volvo automatically and displays a dual-fuel PHEV/EV strip (weighted kWh/100, battery totals, and pure-EV 0 L trips).</li>
  <li><strong>Volvo Data Portal:</strong> linked to your <strong>Volvo ID</strong> (paired with the <em>Volvo Cars Developer Portal</em> for B2B recipients) to browse your vehicle's data catalog and manage third-party sharing consents.</li>
</ul>

<h2>4. A Simple Quarterly Archiving Habit (Never Lose History)</h2>
<ol>
  <li>Export the latest CSV from <strong>MyToyota / Lexus Link+ / Volvo Cars</strong> every 3–6 months and drop it into <a href="/en/"><strong>MyAutoStats →</strong></a>. Overlapping trips are automatically deduplicated while preserving higher decimal precision.</li>
  <li>Record fill-ups in the <em>Fuel Log</em> tab to track pump-vs-computer error (<code>%</code>) and true CO₂ emissions.</li>
  <li>Download one portable <code>.json</code> backup from <em>Files &amp; Compare</em> so your multi-year history never depends on browser cache alone.</li>
</ol>
<p>Explore the rest of our EU Data Act series: <a href="../eu-data-act-how-to-download-your-car-data-free/">main EU Data Act guide</a>, <a href="../eu-data-act-vw-group-skoda-audi-cupra-data-guide/">VW Group guide</a>, and <a href="../eu-data-act-bmw-cardata-telematics-data-guide/">BMW CarData guide</a>.</p>
""",
            "faq": [
                {
                    "q": "Do Toyota and Lexus Link+ share the same CSV layout?",
                    "a": "Yes — both apps use closely aligned Toyota Motor Europe export columns, auto-detected by MyAutoStats across Polish and English headers."
                },
                {
                    "q": "Do I need the Universal CSV Mapper for Volvo Cars CSVs?",
                    "a": "No for the standard driving journal CSV (Started/Stopped, litres, kWh, odometer) — it is recognized automatically. The mapper is useful only for alternate schemas from portals or custom scripts."
                },
                {
                    "q": "When should I use the EU Data Act portal instead of the mobile app?",
                    "a": "Use the portal when you need deeper diagnostic snapshots (such as DTC fault codes and freeze-frames), raw event logs, or formal third-party sharing permissions."
                },
                {
                    "q": "Will quarterly CSV uploads create duplicate trips?",
                    "a": "No. MyAutoStats deduplicates overlapping journeys by ISO 8601 start timestamp and automatically keeps the record with higher decimal precision."
                }
            ]
        }
    }
]
