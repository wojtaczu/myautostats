"""Bilingual business/B2B guide: using connected-car CSV exports as a mileage log (kilometrówka).

Every column name cited below matches actual inspected exports in this repo
(MyToyota / Lexus Link+, Volvo Cars) and buildTripsExcelCSV in src/js/core/export.js.
Tax rates & statutory references verified on 2026-12-29 against biznes.gov.pl,
irs.gov, and gov.uk.
"""
from __future__ import annotations

BUSINESS_ARTICLES = [
    {
        "id": "car-app-csv-mileage-log-guide",
        "is_csv_study": False,
        "published": "2026-12-29",
        "updated": "2026-12-29",
        "tags": ["poradnik-csv", "koszty-paliwa", "eu-data-act"],
        "pl": {
            "slug": "kilometrowka-ewidencja-przebiegu-z-aplikacji-auta-csv",
            "tag": "Kilometrówka i CSV",
            "read_time": "7 min czytania",
            "badge": "PORADNIK B2B / JDG",
            "sample_label": "Porównanie eksportów: <strong>MyToyota · Lexus Link+ · Volvo Cars · EU Data Act</strong> · Przetwarzanie: <strong>100% lokalnie</strong>",
            "seo_title": "Kilometrówka z aplikacji auta (CSV) — co wystarczy do VAT?",
            "title": "Kilometrówka z aplikacji auta (CSV): czy wystarczy do VAT i jak ją uzupełnić?",
            "meta_desc": "Czy plik CSV z aplikacji auta wystarczy jako kilometrówka do VAT-26? Sprawdzamy, co masz gotowe w eksporcie i jakie kolumny trzeba dopisać w Excelu.",
            "lead": "Krótka odpowiedź brzmi: sam plik CSV z aplikacji samochodu nie zastąpi jeszcze ewidencji przebiegu do 100% VAT, ale oszczędza sporą część ręcznego przepisywania tras. Daty, godziny, adresy i kilometry już w nim są. Brakuje kilku pól, które łatwo dopiszesz w arkuszu kalkulacyjnym w kilka minut na koniec miesiąca.",
            "body_html": """
<div class="method-box">
  <div class="method-box-title">Ważna uwaga na start</div>
  <p style="margin:6px 0 0">Ten tekst ma charakter informacyjny i nie jest poradą podatkową ani prawną. Omawia typowe wymagania przy ewidencji przebiegu do VAT oraz realny układ plików CSV z popularnych aplikacji samochodowych. Swój konkretny przypadek (forma działalności, leasing, regulamin w firmie) zawsze potwierdź ze swoim księgowym lub doradcą podatkowym.</p>
</div>

<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Co już daje plik CSV</span>
    <span class="rkpi-val" style="color:var(--grn)">4–6 pól</span>
    <span class="rkpi-sub">data, czas, skąd–dokąd, km (w Volvo też licznik)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Odliczenie VAT bez ewidencji</span>
    <span class="rkpi-val" style="color:var(--gold)">50%</span>
    <span class="rkpi-sub">użytek mieszany w JDG (bez VAT-26)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Pełne odliczenie z ewidencją</span>
    <span class="rkpi-val" style="color:var(--accent)">100% VAT</span>
    <span class="rkpi-sub">VAT-26 + regulamin + szczegółowy rejestr</span>
  </div>
</div>

<h2>1. Czy w ogóle musisz prowadzić kilometrówkę?</h2>
<p>W Polsce przedsiębiorcy często mylą dwa zupełnie różne tematy. Jeśli używasz auta firmowego w trybie mieszanym, czyli do pracy i prywatnie, odliczasz 50% VAT i nie prowadzisz żadnej ewidencji przebiegu.</p>
<p>Obowiązek prowadzenia szczegółowej ewidencji przebiegu pojazdu (potocznie: kilometrówki) pojawia się wtedy, gdy chcesz odliczać <strong>100% VAT</strong> od samochodu o dopuszczalnej masie całkowitej do 3,5 tony wykorzystywanego wyłącznie w firmie. Do tego potrzebujesz trzech rzeczy naraz:</p>
<ul>
  <li>złożenia formularza <strong>VAT-26</strong> w urzędzie skarbowym (do 25. dnia miesiąca po miesiącu, w którym poniosłeś pierwszy wydatek na auto, jednak nie później niż przed wysłaniem pliku JPK_V7 za ten okres),</li>
  <li>wewnętrznego regulaminu lub zasad w firmie, które wykluczają jazdę prywatną,</li>
  <li>bieżącej ewidencji przebiegu pojazdu prowadzonej od pierwszego dnia takiego użytkowania.</li>
</ul>
<p>Nie musisz kupować papierowego zeszytu. Przepisy pozwalają prowadzić rejestr w Excelu, Google Sheets albo innym pliku elektronicznym. Liczy się kompletność danych i spójność z licznikiem oraz fakturami.</p>

<h2>2. Co jest w pliku CSV z auta, a czego brakuje?</h2>
<p>Sprawdziliśmy rzeczywiste nagłówki eksportów CSV z MyToyota (taki sam układ ma Lexus Link+) oraz z dziennika podróży Volvo Cars. Różnice bywają zaskakujące, zwłaszcza przy stanie licznika.</p>
<p>W pliku MyToyota/Lexus znajdziesz kolejno: <code>Wyjazd</code> (adres i czas startu), <code>Cel</code> (adres i czas końca), <code>Przejechany dystans (km)</code>, <code>Zużycie paliwa (l/100km)</code> oraz <code>Kategoria podróży</code>. W eksportach Volvo Cars są dodatkowo kolumny <code>Start odometer</code> oraz <code>End odometer</code>, a także zużycie paliwa w litrach i energii w kWh.</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Wymagane pole (VAT)</th>
        <th>MyToyota / Lexus Link+</th>
        <th>Volvo Cars CSV</th>
        <th>Portale EU Data Act</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Data każdego przejazdu</td>
        <td>Tak</td>
        <td>Tak</td>
        <td>Zależy od marki</td>
      </tr>
      <tr>
        <td>Trasa (skąd i dokąd)</td>
        <td>Tak (adresy start/cel)</td>
        <td>Tak (adresy start/cel)</td>
        <td>Nie zawsze (często bez GPS)</td>
      </tr>
      <tr>
        <td>Przejechane kilometry</td>
        <td>Tak</td>
        <td>Tak</td>
        <td>Zwykle tak (lub różnica licznika)</td>
      </tr>
      <tr>
        <td>Stan licznika (start / koniec)</td>
        <td><strong>Nie</strong></td>
        <td><strong>Tak</strong></td>
        <td>Często tak</td>
      </tr>
      <tr>
        <td>Cel biznesowy wyjazdu</td>
        <td>Nie (tylko kategoria)</td>
        <td>Nie (tylko kategoria)</td>
        <td>Nie</td>
      </tr>
      <tr>
        <td>Imię i nazwisko kierowcy</td>
        <td>Nie</td>
        <td>Nie</td>
        <td>Nie</td>
      </tr>
      <tr>
        <td>Numer rejestracyjny i daty ewidencji</td>
        <td>Nie</td>
        <td>Nie</td>
        <td>Zazwyczaj VIN, bez nr rej.</td>
      </tr>
    </tbody>
  </table>
</div>

<p>Żadna aplikacja producenta nie wie, dlaczego pojechałeś na dany adres ani czy za kierownicą siedziałeś Ty czy pracownik. W Toyocie i Lexusie dochodzi brak stanu licznika w samym CSV, więc trzeba go spisać z deski rozdzielczej na start ewidencji, na koniec każdego miesiąca i na koniec okresu.</p>
<p>Jeśli korzystasz z innej marki (np. grupy VW, BMW, Forda czy Hyundaia), sprawdź stronę <a href="/pl/marki/">Obsługiwane marki i formaty CSV</a> oraz nasz przewodnik o tym, <a href="/pl/analizy/eu-data-act-jak-bezplatnie-pobrac-dane-z-auta-csv/">jak pobrać dane z auta na podstawie EU Data Act</a>.</p>

<h2>3. Jak zamienić eksport CSV w gotową ewidencję (3 proste kroki)</h2>
<p>Nie ma sensu przepisywać setek wierszy z telefonu. Wygodniej potraktować plik CSV jako bazę i uzupełnić w arkuszu tylko brakujące kolumny.</p>
<ol>
  <li><strong>Pobierz plik CSV z aplikacji auta.</strong> Dla Toyoty i Lexusa znajdziesz instrukcję w poradniku <a href="/pl/analizy/jak-wyeksportowac-przejazdy-mytoyota-csv/">jak wyeksportować przejazdy z MyToyota</a>, a dla Volvo w tekście o <a href="/pl/analizy/volvo-cars-csv-spalanie-kwh-phev-ev-poradnik/">dzienniku podróży Volvo Cars CSV</a>.</li>
  <li><strong>Uporządkuj trasy lokalnie w MyAutoStats.</strong> Przeciągnij jeden lub kilka plików naraz do kokpitu na stronie głównej. Aplikacja usunie duplikaty z nakładających się miesięcy i połączy krótkie postoje (jeśli chcesz). Kliknij <strong>Eksportuj → Przejazdy do Excela (.csv)</strong>. Plik nie trafia na żaden serwer. Dostaniesz czytelną tabelę z kolumnami: <code>Data</code>, <code>Start</code>, <code>Koniec</code>, <code>Wyjazd</code>, <code>Cel</code>, <code>Dystans (km)</code>, <code>Spalanie</code>, <code>Paliwo</code>, <code>Czas jazdy (min)</code>, <code>Śr. prędkość</code>, <code>Odcinki</code> i <code>Kategoria</code>. Pełny opis opcji znajdziesz w <a href="/pl/instrukcja/">instrukcji obsługi kokpitu</a>.</li>
  <li><strong>Dopisz brakujące pola w Excelu lub Google Sheets.</strong> Na górze arkusza wpisz numer rejestracyjny auta, datę rozpoczęcia i zakończenia ewidencji oraz stan licznika na początek i koniec okresu rozliczeniowego. Do tabeli dodaj trzy kolumny: <em>Lp.</em> (kolejny numer wpisu), <em>Cel wyjazdu</em> (np. „spotkanie z klientem X”, „odbiór towaru”) oraz <em>Kierowca</em>. Jeśli autem jeździ ktoś inny niż właściciel firmy, dopisz na końcu miesiąca potwierdzenie autentyczności wpisów.</li>
</ol>
<p><strong>Licznik w eksporcie:</strong> jeśli Twój plik wejściowy zawiera stan licznika (jak Volvo Cars albo plik zmapowany w Universal CSV Mapper), eksport <em>Przejazdy do Excela (.csv)</em> automatycznie dopisuje na końcu tabeli kolumny <code>Licznik start</code> i <code>Licznik koniec</code> (przeliczone na wybraną jednostkę, km lub mi). W plikach bez licznika (np. MyToyota) te dwie kolumny się nie pojawiają.</p>

<h2>4. Trzy pułapki, na których najczęściej wykłada się kilometrówka</h2>
<ul>
  <li><strong>Łączenie kilku wyjazdów w jedną pozycję dzienną.</strong> Przy 100% VAT wpisujesz każdy przejazd osobno, a nie jedną linijkę „12 maja: jazda po mieście, 48 km”. Ostrożnie też ze sklejaniem postojów w kokpicie: jeśli po drodze załatwiałeś dwie różne sprawy, ustaw suwak sklejania na 0 min (surowe przejazdy), żeby nie zgubić osobnych adresów.</li>
  <li><strong>Zgadywanie stanu licznika po czasie.</strong> Zrób po prostu zdjęcie licznika telefonem 1. dnia miesiąca i ostatniego dnia miesiąca. Zajmuje to trzy sekundy, a przy ewentualnym pytaniu z urzędu oszczędza sporo nerwów.</li>
  <li><strong>Brak opisu celu lub za mało konkretne wpisy.</strong> Samo hasło „służbowy” albo „miasto” bywa zbyt ogólne. Lepiej krótko napisać, po co jechałeś: „spotkanie u klienta ABC”, „wizyta w hurtowni”, „przegląd w ASO”.</li>
</ul>
<p>Przy okazji sprawdź też, ile realnie kosztuje Cię jazda firmowa na litrach i złotówkach: przeliczysz to bez wgrywania pliku w naszych <a href="/pl/kalkulatory/">darmowych kalkulatorach spalania i kosztów</a>.</p>

<h2>5. Krótka checklista przed wysłaniem arkusza do księgowości</h2>
<ul>
  <li>Na górze arkusza jest numer rejestracyjny i okres, którego dotyczy plik.</li>
  <li>Wpisałeś stan licznika na start okresu i na koniec miesiąca, a suma kilometrów z tabeli zgadza się z różnicą na liczniku.</li>
  <li>Nie użyłeś przycisku „Ukryj adresy” przed eksportem do Excela (do księgowości potrzebujesz pełnych adresów tras, a nie samych nazw miast).</li>
  <li>Każdy wiersz ma kolejny numer, datę, trasę skąd–dokąd, cel wyjazdu, liczbę kilometrów oraz imię i nazwisko kierowcy.</li>
  <li>Archiwizujesz plik CSV i PDF/wydruk razem z fakturami paliwowymi za dany miesiąc.</li>
</ul>
<p>Jeśli dopiero planujesz pierwsze rozliczenie, zacznij od pobrania swojego CSV z aplikacji auta i sprawdzenia, jakie dokładnie kolumny zawiera. Później wystarczy raz zapisać prosty szablon w Excelu i co miesiąc wklejać do niego nowe trasy.</p>
""",
            "faq": [
                {
                    "q": "Czy plik CSV z aplikacji MyToyota albo Volvo wystarczy wprost jako kilometrówka do VAT?",
                    "a": "Nie. Zawiera daty, adresy i dystans (a w Volvo także licznik), ale brakuje mu celu biznesowego, imienia i nazwiska kierowcy, numeru rejestracyjnego oraz potwierdzenia autentyczności wpisów przez podatnika. Traktuj go jako gotowy wsad do arkusza.",
                },
                {
                    "q": "Czy muszę prowadzić kilometrówkę, jeśli odliczam tylko 50% VAT?",
                    "a": "Nie. Przy użytkowaniu mieszanym samochodu firmowego (odliczenie 50% VAT) nie ma obowiązku prowadzenia ewidencji przebiegu pojazdu ani składania druku VAT-26.",
                },
                {
                    "q": "Czy eksport „Przejazdy do Excela (.csv)” z MyAutoStats wysyła moje adresy na serwer?",
                    "a": "Nie. Zarówno wczytanie pliku, jak i generowanie nowego CSV działają lokalnie w pamięci przeglądarki. Pamiętaj jedynie, by wyłączyć tryb „Ukryj adresy”, jeśli przygotowujesz tabelę do księgowości.",
                },
                {
                    "q": "Czy mogę prowadzić ewidencję przebiegu w Excelu lub Google Sheets zamiast na papierze?",
                    "a": "Tak. Przepisy nie narzucają papierowego zeszytu. Forma elektroniczna jest w pełni dopuszczalna, pod warunkiem że zawiera wszystkie wymagane elementy i pozwala na łatwe sprawdzenie spójności z licznikiem.",
                },
            ],
        },
        "en": {
            "slug": "car-app-csv-mileage-log-irs-hmrc-guide",
            "tag": "Mileage Log & CSV",
            "read_time": "7 min read",
            "badge": "BUSINESS GUIDE",
            "sample_label": "Export check: <strong>MyToyota · Lexus Link+ · Volvo Cars · EU Data Act</strong> · Processing: <strong>100% local</strong>",
            "seo_title": "Car App CSV Mileage Log: What Passes IRS & HMRC?",
            "title": "Car App CSV as a Mileage Log: What Passes Tax Checks (and What Is Missing)",
            "meta_desc": "Can a connected-car CSV replace a mileage log for IRS or HMRC? See which columns MyToyota and Volvo export, 2026 rates, and what you still need to add.",
            "lead": "Short answer: a raw CSV from your car app is not a tax-ready mileage log on its own, though it cuts out most manual typing. Dates, locations, and trip distances are already there. You just need to add a few details in a spreadsheet before filing.",
            "body_html": """
<div class="method-box">
  <div class="method-box-title">Quick disclaimer</div>
  <p style="margin:6px 0 0">This guide is for general information only and is not tax or legal advice. It compares real connected-car CSV headers against common US (IRS) and UK (HMRC) mileage-log rules. Always confirm how the rules apply to your business or employment status with a qualified accountant.</p>
</div>

<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">US IRS 2026 business rate</span>
    <span class="rkpi-val" style="color:var(--grn)">72.5¢ / 76¢</span>
    <span class="rkpi-sub">H1 (Jan–Jun) · H2 (Jul–Dec) per mile</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">UK HMRC 2026/27 cars &amp; vans</span>
    <span class="rkpi-val" style="color:var(--accent)">55p / 25p</span>
    <span class="rkpi-sub">first 10,000 mi (from 6 Apr 2026) · over 10k</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Columns already in CSV</span>
    <span class="rkpi-val" style="color:var(--gold)">4–6 fields</span>
    <span class="rkpi-sub">date, route, distance (Volvo adds odometer)</span>
  </div>
</div>

<h2>1. Why car-app exports get you about halfway there</h2>
<p>If you claim business mileage, tax authorities care about two things: that each trip actually happened, and why it was for work. Connected-car apps are great at proving the first part and completely blind to the second.</p>
<p>In a real <strong>MyToyota / Lexus Link+</strong> CSV export, you get start and end addresses, timestamps, distance driven, fuel consumption, and a trip category tag. In a <strong>Volvo Cars</strong> Driving Journal CSV, you also get <code>Start odometer</code>, <code>End odometer</code>, total litres burned, and battery kWh for plug-in hybrids and EVs.</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Common log requirement</th>
        <th>MyToyota / Lexus Link+</th>
        <th>Volvo Cars CSV</th>
        <th>EU Data Act portals</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Date of each trip</td>
        <td>Yes</td>
        <td>Yes</td>
        <td>Varies by brand</td>
      </tr>
      <tr>
        <td>Start &amp; end location</td>
        <td>Yes (addresses)</td>
        <td>Yes (addresses)</td>
        <td>Not always (GPS often omitted)</td>
      </tr>
      <tr>
        <td>Distance driven</td>
        <td>Yes</td>
        <td>Yes</td>
        <td>Usually yes</td>
      </tr>
      <tr>
        <td>Odometer readings</td>
        <td><strong>No</strong></td>
        <td><strong>Yes</strong></td>
        <td>Often yes</td>
      </tr>
      <tr>
        <td>Specific business purpose</td>
        <td>No (generic tag only)</td>
        <td>No (generic tag only)</td>
        <td>No</td>
      </tr>
      <tr>
        <td>Vehicle reg / plate &amp; driver</td>
        <td>No</td>
        <td>No</td>
        <td>Usually VIN only, no driver</td>
      </tr>
    </tbody>
  </table>
</div>

<p>Your car never knows whether a Tuesday trip to Main Street was a client meeting or picking up groceries. And if you drive a Toyota or Lexus, the export skips odometer readings entirely, so you have to note them manually at the start and end of the tax year.</p>
<p>If you drive another brand (VW Group, BMW, Hyundai, Kia, Ford, or Tesla), check <a href="/en/brands/">Supported Brands &amp; CSV Formats</a> or our overview on <a href="/en/insights/eu-data-act-how-to-download-your-car-data-free/">downloading connected-car data under the EU Data Act</a>.</p>

<h2>2. Verified 2026 mileage rates (US &amp; UK)</h2>
<p>Rates shifted in 2026 in both jurisdictions, so make sure your spreadsheet uses the right split dates:</p>
<ul>
  <li><strong>United States (IRS standard mileage rates, 2026):</strong> business driving is <strong>72.5 cents per mile</strong> from January 1 to June 30, 2026, and <strong>76 cents per mile</strong> from July 1 to December 31, 2026. IRS Publication 463 calls for timely records showing date, destination, business purpose, miles driven, plus odometer readings at the start and end of the tax year.</li>
  <li><strong>United Kingdom (HMRC AMAPs, 2026/27 tax year):</strong> for cars and vans, the tax-free rate rose to <strong>55p per mile</strong> for the first 10,000 business miles (effective 6 April 2026, up from 45p) and <strong>25p per mile</strong> above 10,000 miles. Carrying a fellow employee on the same business trip qualifies for an extra 5p per passenger per mile.</li>
</ul>
<p><strong>What does not count in either country:</strong> ordinary commuting between home and your regular, permanent workplace. If you tag trips inside your car app or filter them later in a spreadsheet, keep regular commutes out of the business total.</p>
<p>How long to save the files? Under HMRC self-assessment rules, sole traders and partners keep records for at least <strong>5 years after the 31 January submission deadline</strong> for that tax year. In the US, keeping mileage logs with your tax return records is standard practice (many CPAs suggest 3 to 7 years depending on your return).</p>

<h2>3. How to turn a car CSV into a clean mileage log (3 steps)</h2>
<p>Instead of starting from a blank sheet, use your car's CSV as raw material and add only what tax rules ask for:</p>
<ol>
  <li><strong>Export the CSV from your car app.</strong> Follow our step-by-step guides for <a href="/en/insights/how-to-export-mytoyota-trips-csv/">MyToyota trip exports</a> or <a href="/en/insights/volvo-cars-csv-phev-ev-kwh-fuel-economy-guide/">Volvo Cars Driving Journal CSV</a>.</li>
  <li><strong>Clean overlapping files locally in MyAutoStats.</strong> Drop one or several monthly exports into the cockpit on the home page. Overlapping dates are deduplicated right in your browser with zero server uploads. Switch units to miles if you file in the US or UK, keep full addresses visible (do not turn on “Hide addresses”), and click <strong>Export → Trips to Excel (.csv)</strong>. You get tidy columns: <code>Date</code>, <code>Start</code>, <code>End</code>, <code>From</code>, <code>To</code>, <code>Distance</code>, <code>Fuel</code> (rate and volume), <code>Drive time (min)</code>, <code>Avg speed</code>, <code>Segments</code>, and <code>Category</code>. See the full <a href="/en/guide/">cockpit user guide</a> for every toggle.</li>
  <li><strong>Add the missing tax fields in Excel or Google Sheets.</strong> Add a header block with your vehicle make, model, registration plate, and start/end-of-year odometer readings. Add two columns next to each business trip: <em>Business purpose</em> (short and specific, e.g. “Client kickoff — Northgate”) and <em>Cumulative business miles</em> (handy for spotting the 10,000-mile HMRC threshold). Remove personal trips or filter to business rows before totalling your deduction.</li>
</ol>
<p><strong>Odometer in export:</strong> if your source file carries odometer readings (like Volvo Cars or a mapped CSV with an odometer column), the <em>Trips to Excel (.csv)</em> export automatically appends <code>Start odometer</code> and <code>End odometer</code> columns (converted to km or miles). For files without odometer data (such as MyToyota), those columns stay hidden.</p>

<h2>4. Three mistakes that trigger audit headaches</h2>
<ul>
  <li><strong>Lumping multiple stops into one row.</strong> Keep individual trips separate instead of writing “Week 14: client visits, 180 mi.” When exporting from MyAutoStats, set stop stitching to 0 min (raw trips) if you made separate business stops along the way.</li>
  <li><strong>Reconstructing the log from memory in April or January.</strong> Update your spreadsheet once a week or once a month. Take a quick phone photo of your dashboard odometer on January 1 and December 31 (or April 6 and April 5 in the UK).</li>
  <li><strong>Leaving vague notes like “work” or “meeting.”</strong> A short note naming the client, site, or task is much easier to defend a year later than a one-word label.</li>
</ul>
<p>Want to compare flat mileage allowances against what your car actually burns in fuel? Try our <a href="/en/calculators/">free fuel economy and TCO calculators</a> with your own mileage and fuel price.</p>

<h2>5. Quick check before you file</h2>
<ul>
  <li>Keep your regular home-to-office commute excluded from business miles.</li>
  <li>Double-check that US rates switch from 72.5¢ to 76¢ on 1 July 2026 (add a simple formula based on the <code>Date</code> column).</li>
  <li>Confirm that your UK spreadsheet flips from 55p to 25p once annual business mileage crosses 10,000 miles.</li>
  <li>Store the original unmodified car CSV alongside your finished spreadsheet and any parking or toll receipts.</li>
</ul>
<p>Grab last month's CSV from your car app, drop it into a simple template once, and updating it for the rest of the year takes about five minutes a month.</p>
""",
            "faq": [
                {
                    "q": "Can I hand a raw MyToyota or Volvo CSV straight to my accountant as a mileage log?",
                    "a": "Usually not without a few edits. The CSV covers dates, locations, and distance (plus odometer in Volvo), but you still need a specific business purpose for each trip, vehicle details, and start/end-of-year odometer readings for non-Volvo exports.",
                },
                {
                    "q": "What are the IRS 2026 standard mileage rates for business driving?",
                    "a": "The IRS split 2026 into two rates: 72.5 cents per mile from January 1 through June 30, 2026, and 76 cents per mile from July 1 through December 31, 2026.",
                },
                {
                    "q": "What are the HMRC business mileage rates for cars in 2026/27?",
                    "a": "Effective 6 April 2026, HMRC approved rates for cars and vans are 55p per mile for the first 10,000 business miles in the tax year and 25p per mile after 10,000 miles (plus 5p per mile for eligible fellow-employee passengers).",
                },
                {
                    "q": "Does exporting Trips to Excel (.csv) in MyAutoStats upload my home or client addresses?",
                    "a": "No. Parsing, deduplication, unit conversion, and CSV export all run inside your browser with zero server uploads. Just make sure Hide addresses is switched off when exporting a log for bookkeeping.",
                },
            ],
        },
    }
]
