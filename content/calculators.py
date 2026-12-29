"""Interactive automotive calculator hub & 6 standalone bilingual calculators (F1.5 + F2.6).

Each calculator page (PL & EN) targets substantive editorial guides, concrete data tables,
FAQPage schema, clean reserved .ad-slot containers (no fake ad-slot IDs), and cross-links
to MyAutoStats telemetry studies. All default values are clearly labeled as editable estimates.
"""
from __future__ import annotations

CALC_HUB = {
    "pl": {
        "path": "/pl/kalkulatory/",
        "title": "Kalkulatory spalania, kosztów paliwa i TCO — MyAutoStats",
        "meta_desc": "6 darmowych kalkulatorów: zwrot hybrydy, 120 vs 140 km/h, l/100km na MPG (UK/US), TCO 5 lat, błąd komputera z dystrybutora i koszt zimy.",
        "h1": "KALKULATORY KOSZTÓW I SPALANIA",
        "lead": "Konkretna matematyka dla kierowców bez reklamowego bełkotu: policz punkt zwrotu hybrydy, koszt jazdy 20 km/h szybciej na autostradzie, przelicz spalanie między normami, sprawdź błąd komputera z dystrybutora, koszt zimy i 5-letnie TCO pięciu napędów.",
        "cta_t": "Chcesz wkleić własne realne spalanie zamiast szacunków?",
        "cta_s": "Wgraj plik CSV z MyToyota, Lexus Link+ albo Volvo Cars — MyAutoStats policzy ważone spalanie (ΣL / Σkm × 100) w 100% lokalnie w przeglądarce.",
        "cta_b": "Otwórz kokpit CSV →",
        "guide_html": """
    <h2>Który kalkulator wybrać? Szybka mapa decyzji</h2>
    <p>Każde narzędzie poniżej odpowiada na inne konkretne pytanie budżetowe kierowcy. Wszystkie obliczenia działają w 100% lokalnie w przeglądarce, bez rejestracji i bez wysyłania danych na serwer — możesz zmieniać ceny paliw, przebiegi i różnice spalania w czasie rzeczywistym.</p>
    <div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Sytuacja / pytanie</th>
            <th>Polecany kalkulator</th>
            <th>Główny wynik</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Rozważasz dopłatę do hybrydy zamiast zwykłej benzyny z automatem</td>
            <td><a href="hybryda-czy-benzyna-punkt-zwrotu/">Hybryda vs benzyna — punkt zwrotu</a></td>
            <td>Oszczędność roczna, dystans i lata do zwrotu dopłaty</td>
          </tr>
          <tr>
            <td>Zastanawiasz się, czy warto jechać 140 zamiast 120 km/h</td>
            <td><a href="120-vs-140-kmh-czas-vs-pieniadze/">120 vs 140 km/h — czas vs pieniądze</a></td>
            <td>Zyskane minuty, dodatkowe litry i koszt jednej godziny</td>
          </tr>
          <tr>
            <td>Czytasz zagraniczny test auta albo planujesz koszt dłuższego wyjazdu</td>
            <td><a href="przelicznik-l100km-mpg-uk-us-koszt-trasy/">Przelicznik l/100 km ↔ MPG + koszt trasy</a></td>
            <td>Przeliczenie 4 norm (EU/UK/US/JP) i koszt przejazdu</td>
          </tr>
          <tr>
            <td>Porównujesz zakup auta z różnym napędem w horyzoncie 5 lat</td>
            <td><a href="tco-5-lat-porownanie-napedow/">TCO 5 lat: 5 napędów</a></td>
            <td>Łączny koszt: utrata wartości, paliwo/prąd, serwis, OC/AC</td>
          </tr>
          <tr>
            <td>Chcesz sprawdzić, o ile komputer pokładowy zaniża realne spalanie</td>
            <td><a href="realne-spalanie-z-dystrybutora-blad-komputera/">Realne spalanie z dystrybutora</a></td>
            <td>Błąd komputera (%), ukryte litry rocznie i realne CO₂</td>
          </tr>
          <tr>
            <td>Widzisz skok spalania od listopada do marca i na krótkich dojazdach</td>
            <td><a href="ile-kosztuje-zima-i-krotkie-trasy-kalkulator/">Koszt zimy i krótkich tras</a></td>
            <td>Dodatkowe litry i złote rocznie za zimny rozruch</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h2>Trzy przykładowe scenariusze obliczeń (punkt odniesienia)</h2>
    <p>Zanim wpiszesz własne parametry, zobacz jak zachowują się typowe założenia dla kompaktu segmentu C przy cenie benzyny <strong>6,20 zł/l</strong>:</p>
    <div class="key-findings">
      <div class="key-findings-title">Co wychodzi z bazowej matematyki?</div>
      <ul>
        <li><strong>Dopłata 10 000 zł do hybrydy (15 000 km/rok, −1,6 l/100 km):</strong> oszczędzasz <strong>240 l paliwa</strong> i <strong>1 488 zł rocznie</strong> (~124 zł/mies.). Sama różnica na stacji zwraca dopłatę po ok. <strong>100,8 tys. km (6,7 roku)</strong> — w mieście (−2,5 l) ten czas spada znacznie szybciej.</li>
        <li><strong>Trasa 300 km: 140 zamiast 120 km/h (5,5 → 6,8 l/100 km):</strong> w idealnych warunkach bez hamowań oszczędzasz <strong>ok. 21 minut</strong> (2h 30m → 2h 09m), ale dopalasz <strong>+3,9 l (+24,18 zł)</strong>. Efektywny koszt jednej „odzyskanej” godziny wynosi ok. <strong>68 zł/h</strong>.</li>
        <li><strong>Niedoszacowanie komputera (+7%, czyli 5,35 zamiast 5,00 l/100 km):</strong> przy przebiegu <strong>12 000 km/rok</strong> daje to <strong>42 l ukrytego paliwa</strong>, czyli ok. <strong>260 zł/rok</strong> i dodatkowe <strong>97 kg CO₂</strong>, których nie widać w podsumowaniu z ekranu auta.</li>
      </ul>
    </div>

    <h2>Metodologia i założenia domyślne</h2>
    <p>Wartości startowe w kalkulatorach to <strong>edytowalne szacunki orientacyjne</strong>, a nie obietnice producentów ani dane z katalogu WLTP. Wszystkie wzory trzymają się prostych, przejrzystych zasad:</p>
    <ul>
      <li><strong>Średnia ważona dystansem zamiast arytmetycznej:</strong> realne spalanie zawsze liczy się jako iloraz sumy zużytego paliwa i sumy przejechanych kilometrów (ΣL / Σkm × 100). Więcej o tym, dlaczego prosta średnia z aplikacji potrafi zawyżyć wynik nawet o kilkadziesiąt procent, opisuję w raporcie <a href="../analizy/srednia-arytmetyczna-vs-wazona-spalanie-blad-excela/">Średnia arytmetyczna vs ważona w Excelu</a>.</li>
      <li><strong>Współczynniki emisji CO₂ z paliwa:</strong> w kalkulatorze błędu komputera stosujemy standardowe wartości spalania całkowitego: <strong>2,31 kg CO₂/l</strong> (benzyna), <strong>2,68 kg CO₂/l</strong> (diesel) oraz <strong>1,61 kg CO₂/l</strong> (LPG).</li>
      <li><strong>Różnica jednostek MPG:</strong> brytyjski galon imperialny (4,546 l) jest większy od amerykańskiego (3,785 l), dlatego ten sam wynik 5,0 l/100 km oznacza 56,5 MPG (UK), ale 47,0 MPG (US).</li>
      <li><strong>Skąd brać własne dane wejściowe?</strong> Jeśli eksportujesz historię przejazdów z MyToyota, Lexus Link+ lub Volvo Cars (albo dowolny CSV przez ręczny mapper kolumn), wgraj plik do <a href="../">kokpitu MyAutoStats</a> i przepisz do kalkulatora swoje faktyczne spalanie z lata, zimy i autostrady.</li>
    </ul>
    <p>W sekcji <a href="../analizy/">Blog i raporty</a> znajdziesz też pełne studia przypadków oparte na wielomiesięcznych logach CSV — m.in. <a href="../analizy/spalanie-hybrydy-zima-vs-lato/">porównanie spalania zimą i latem</a>, <a href="../analizy/komputer-pokladowy-vs-dystrybutor-blad-spalania/">test rozbieżności komputera z dystrybutorem</a> oraz <a href="../analizy/eu-data-act-jak-bezplatnie-pobrac-dane-z-auta-csv/">przewodnik po pobieraniu danych z auta w ramach EU Data Act</a>.</p>
""",
        "faq": [
            {
                "q": "Czy wyniki z kalkulatorów MyAutoStats zapisują się gdzieś na serwerze?",
                "a": "Nie. Wszystkie obliczenia wykonywane są lokalnie w Twojej przeglądarce w języku JavaScript. Żadne wpisane ceny paliw, przebiegi ani koszty zakupu nie są wysyłane do bazy danych ani wiązane z kontem użytkownika.",
            },
            {
                "q": "Który kalkulator najlepiej uruchomić jako pierwszy przed zakupem samochodu?",
                "a": "Jeśli wahasz się wyłącznie między benzyną a hybrydą tego samego modelu, zacznij od kalkulatora punktu zwrotu. Gdy porównujesz różne napędy (HEV, benzyna, diesel, LPG, EV) przez kilka lat, bardziej miarodajne będzie 5-letnie TCO, ponieważ uwzględnia utratę wartości, serwis i ubezpieczenie OC/AC.",
            },
            {
                "q": "Skąd biorą się domyślne różnice spalania między zimą a latem oraz na autostradzie?",
                "a": "Punkty wyjścia opieramy na pomiarach z wielomiesięcznych logów przejazdów CSV publikowanych na MyAutoStats (w szczególności różnice między trasami krótkimi na zimnym silniku, prędkościami 120 vs 140 km/h oraz sezonem XI–III vs IV–X). Każdy suwak możesz jednak dowolnie zmienić pod własne auto.",
            },
            {
                "q": "Jak używać kalkulatora błędu komputera razem z dziennikiem tankowań?",
                "a": "Zatankuj do pierwszego odbicia pistoletu, wyzeruj licznik dzienny (albo zanotuj przebieg), a przy kolejnym tankowaniu w ten sam sposób wpisz przejechany dystans, zatankowane litry i średnią z komputera. Zobaczysz dokładny procent zaniżenia oraz roczny koszt paliwa, który umyka w statystykach ekranu auta.",
            },
        ],
    },
    "en": {
        "path": "/en/calculators/",
        "title": "Fuel Economy & 5-Year TCO Calculators — MyAutoStats",
        "meta_desc": "6 free car calculators: hybrid break-even, 120 vs 140 km/h cost, l/100km to UK/US MPG, 5-year TCO, pump vs dashboard error, and winter trip cost.",
        "h1": "FUEL & TCO CALCULATORS",
        "lead": "Practical automotive math backed by real trip-log telemetry instead of brochure claims: check hybrid break-even mileage, price driving 20 km/h faster, convert fuel units, audit trip-computer optimism, estimate winter losses, and model 5-year ownership cost.",
        "cta_t": "Want to plug in your real weighted consumption instead of guesses?",
        "cta_s": "Drop a CSV export from MyToyota, Lexus Link+, or Volvo Cars — MyAutoStats calculates distance-weighted economy (ΣL / Σkm × 100) 100% locally in your browser.",
        "cta_b": "Open CSV Cockpit →",
        "guide_html": """
    <h2>Which Calculator Should You Use?</h2>
    <p>Each tool below answers one concrete cost or fuel-economy question. Every calculation runs locally inside your browser with no account, no paywall, and no server upload — adjust fuel prices, annual mileage, and consumption gaps directly to match your own driving.</p>
    <div class="data-table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Question / scenario</th>
            <th>Recommended calculator</th>
            <th>Key output</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Weighing a hybrid price premium against a standard petrol automatic</td>
            <td><a href="hybrid-vs-petrol-break-even-calculator/">Hybrid vs. Petrol Break-Even</a></td>
            <td>Annual fuel savings, break-even km, and payback years</td>
          </tr>
          <tr>
            <td>Checking whether cruising at 140 km/h instead of 120 km/h is worth it</td>
            <td><a href="120-vs-140-kmh-time-vs-money-calculator/">120 vs. 140 km/h — Time vs. Money</a></td>
            <td>Minutes saved, extra litres burned, and cost per hour saved</td>
          </tr>
          <tr>
            <td>Reading UK/US/Japanese reviews or estimating a long road trip cost</td>
            <td><a href="fuel-economy-converter-trip-cost/">l/100km ↔ MPG Converter &amp; Trip Cost</a></td>
            <td>4-way conversion (EU/UK/US/JP) plus trip budget in 4 currencies</td>
          </tr>
          <tr>
            <td>Comparing total ownership cost across five powertrains over 5 years</td>
            <td><a href="5-year-car-tco-comparison/">5-Year Car TCO Comparison</a></td>
            <td>Depreciation, fuel/electricity, servicing, and insurance combined</td>
          </tr>
          <tr>
            <td>Checking how optimistic your car's on-board fuel readout really is</td>
            <td><a href="real-fuel-consumption-pump-vs-dashboard-error/">Pump vs. Dashboard Error</a></td>
            <td>True tank-to-tank l/100 km, error (%), hidden cost, and real CO₂</td>
          </tr>
          <tr>
            <td>Quantifying cold-weather and short-commute fuel penalties each year</td>
            <td><a href="winter-and-short-trips-fuel-cost-calculator/">Winter &amp; Short Trips Cost</a></td>
            <td>Extra annual litres and cash burned by Nov–Mar and &lt;3 km hops</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h2>Three Verified Example Scenarios</h2>
    <p>To put the sliders in perspective, here is what typical C-segment family-car assumptions produce at <strong>€1.65/L</strong>:</p>
    <div class="key-findings">
      <div class="key-findings-title">Baseline math at a glance</div>
      <ul>
        <li><strong>€2,500 hybrid premium (15,000 km/yr, −1.6 l/100 km):</strong> saves <strong>240 L</strong> and <strong>€396 per year</strong> (~€33/mo). On fuel savings alone, break-even lands at roughly <strong>94,700 km (6.3 years)</strong> — heavy city traffic (−2.5 l/100 km) pulls payback down dramatically.</li>
        <li><strong>300 km motorway run at 140 vs. 120 km/h (5.5 → 6.8 l/100 km):</strong> ideal steady-state driving saves <strong>~21 minutes</strong> (2h 30m → 2h 09m) while burning <strong>+3.9 L (+€6.44)</strong> — roughly <strong>€18 per hour saved</strong>.</li>
        <li><strong>7% optimistic trip computer (5.35 pump vs. 5.00 dash):</strong> over <strong>12,000 km/yr</strong>, that silent gap equals <strong>42 L/year</strong>, about <strong>€69/year</strong>, and roughly <strong>97 kg of extra CO₂</strong> invisible on the dashboard screen.</li>
      </ul>
    </div>

    <h2>Methodology &amp; Editable Defaults</h2>
    <p>All default numbers are clearly labeled <strong>editable estimates</strong> rather than official brochure promises or WLTP targets. Every calculator follows transparent engineering rules:</p>
    <ul>
      <li><strong>Distance-weighted averages only:</strong> true fuel consumption is always total fuel divided by total distance (ΣL / Σkm × 100). Read why arithmetic trip averages distort real-world economy in <a href="../insights/arithmetic-vs-distance-weighted-fuel-economy-mistake/">Arithmetic vs. Distance-Weighted Fuel Economy</a>.</li>
      <li><strong>Standard tailpipe CO₂ factors:</strong> the pump-error calculator uses <strong>2.31 kg CO₂/L</strong> for petrol, <strong>2.68 kg CO₂/L</strong> for diesel, and <strong>1.61 kg CO₂/L</strong> for LPG.</li>
      <li><strong>UK vs. US gallon distinction:</strong> an Imperial gallon (4.546 L) is ~20% larger than a US gallon (3.785 L), so 5.0 l/100 km translates to 56.5 MPG (UK) versus 47.0 MPG (US).</li>
      <li><strong>Replacing estimates with your real data:</strong> if your car app exports CSV trip history (MyToyota, Lexus Link+, Volvo Cars, or any custom format via the column mapper), drop it into the <a href="../">MyAutoStats CSV Cockpit</a> to measure your exact summer, winter, and motorway averages first.</li>
    </ul>
    <p>For deeper context, explore our primary CSV telemetry reports in <a href="../insights/">Blog &amp; Reports</a> — including <a href="../insights/hybrid-winter-vs-summer-fuel-consumption/">winter vs. summer fuel economy</a>, <a href="../insights/on-board-computer-vs-fuel-pump-mpg-accuracy/">dashboard vs. fuel-pump accuracy</a>, and our <a href="../insights/eu-data-act-how-to-download-your-car-data-free/">EU Data Act car-data export guide</a>.</p>
""",
        "faq": [
            {
                "q": "Do MyAutoStats calculators upload or store my inputs on a server?",
                "a": "No. Every calculation executes locally in JavaScript inside your browser. Fuel prices, mileages, purchase premiums, and tank-to-tank entries never leave your device and require no user account.",
            },
            {
                "q": "Which calculator should I start with before buying a car?",
                "a": "If you are only comparing a petrol vs. hybrid trim of the same model, start with the Break-Even calculator. When weighing multiple powertrains (HEV, petrol, diesel, LPG, EV) over several years, use the 5-Year TCO calculator because depreciation, servicing, and insurance often outweigh fuel differences.",
            },
            {
                "q": "Where do the default winter and motorway penalties come from?",
                "a": "Default presets reflect patterns observed in real multi-month CSV trip logs published on MyAutoStats (cold-engine short hops, Nov–Mar vs. Apr–Oct shifts, and 120 vs. 140 km/h runs). You can drag any slider to match your own vehicle and local fuel prices.",
            },
            {
                "q": "How do I get an accurate dashboard error percentage?",
                "a": "Fill up to the first pump click, reset your trip odometer (or record exact mileage), and repeat at the next fill-up. Enter distance driven, litres pumped, and the dashboard average to reveal your true consumption gap and annual hidden fuel spend.",
            },
        ],
    },
}

_AD_SLOT_PL = '<div class="ad-slot" data-ad-label="Reklama" aria-label="Miejsce na reklamę"></div>'
_AD_SLOT_EN = '<div class="ad-slot" data-ad-label="Advertisement" aria-label="Advertisement slot"></div>'


def _hev_calc_widget(lang: str) -> str:
    if lang == "pl":
        return """<div class="calc-box" data-calc="hev-breakeven" data-lang="pl">
  <div class="calc-head">
    <div class="calc-title">Kalkulator: kiedy zwróci się dopłata do hybrydy?</div>
    <div class="calc-presets">
      <button type="button" class="calc-preset" data-preset-gap="2.5">Miasto (−2,5 l)</button>
      <button type="button" class="calc-preset is-active" data-preset-gap="1.6">Mieszany (−1,6 l)</button>
      <button type="button" class="calc-preset" data-preset-gap="1.1">Trasy szybkie (−1,1 l)</button>
    </div>
  </div>
  <div class="calc-grid">
    <label class="calc-field">
      <span class="calc-field-top"><span>Roczny przebieg</span><span class="calc-field-val" data-out="km">15 000 km</span></span>
      <input type="range" class="calc-range" data-in="km" min="5000" max="45000" step="1000" value="15000">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Dopłata do hybrydy</span><span class="calc-field-val" data-out="prem">10 000 zł</span></span>
      <input type="range" class="calc-range" data-in="prem" min="2000" max="30000" step="500" value="10000">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Różnica spalania (benzyna − HEV)</span><span class="calc-field-val" data-out="gap">1,6 l/100km</span></span>
      <input type="range" class="calc-range" data-in="gap" min="0.4" max="3.8" step="0.1" value="1.6">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Cena paliwa</span><span class="calc-field-val" data-out="price">6,20 zł/L</span></span>
      <input type="range" class="calc-range" data-in="price" min="4.80" max="8.50" step="0.10" value="6.20">
    </label>
  </div>
  <div class="calc-results">
    <div class="calc-res-card">
      <span class="calc-res-lbl">Oszczędność roczna</span>
      <span class="calc-res-val" data-res="yr" style="color:var(--grn)">1 488 zł</span>
      <span class="calc-res-sub" data-res="yr-sub">ok. 124 zł/mies. · 240 L/rok</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Dystans zwrotu</span>
      <span class="calc-res-val" data-res="be-km">100,8 tys. km</span>
      <span class="calc-res-sub">samo paliwo</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Czas zwrotu</span>
      <span class="calc-res-val" data-res="be-yr" style="color:var(--accent)">6,7 lat</span>
      <span class="calc-res-sub">bez uwzględnienia odsprzedaży</span>
    </div>
  </div>
  <div class="calc-verdict mid" data-res="verdict">Średni czas zwrotu (5–8 lat) — sporo pomoże wyższa cena przy sprzedaży</div>
</div>"""
    return """<div class="calc-box" data-calc="hev-breakeven" data-lang="en">
  <div class="calc-head">
    <div class="calc-title">Calculator: Hybrid vs. Petrol Break-Even Mileage</div>
    <div class="calc-presets">
      <button type="button" class="calc-preset" data-preset-gap="2.5">City (−2.5 L)</button>
      <button type="button" class="calc-preset is-active" data-preset-gap="1.6">Mixed (−1.6 L)</button>
      <button type="button" class="calc-preset" data-preset-gap="1.1">Highway (−1.1 L)</button>
    </div>
  </div>
  <div class="calc-grid">
    <label class="calc-field">
      <span class="calc-field-top"><span>Annual mileage</span><span class="calc-field-val" data-out="km">15,000 km</span></span>
      <input type="range" class="calc-range" data-in="km" min="5000" max="45000" step="1000" value="15000">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Hybrid price premium</span><span class="calc-field-val" data-out="prem">€2,500</span></span>
      <input type="range" class="calc-range" data-in="prem" min="500" max="8000" step="100" value="2500">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Fuel gap (petrol − HEV)</span><span class="calc-field-val" data-out="gap">1.6 l/100km</span></span>
      <input type="range" class="calc-range" data-in="gap" min="0.4" max="3.8" step="0.1" value="1.6">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Fuel price</span><span class="calc-field-val" data-out="price">€1.65/L</span></span>
      <input type="range" class="calc-range" data-in="price" min="1.10" max="2.50" step="0.05" value="1.65">
    </label>
  </div>
  <div class="calc-results">
    <div class="calc-res-card">
      <span class="calc-res-lbl">Annual fuel savings</span>
      <span class="calc-res-val" data-res="yr" style="color:var(--grn)">€396</span>
      <span class="calc-res-sub" data-res="yr-sub">~€33/mo · 240 L/yr</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Break-even distance</span>
      <span class="calc-res-val" data-res="be-km">94,700 km</span>
      <span class="calc-res-sub">fuel savings only</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Payback time</span>
      <span class="calc-res-val" data-res="be-yr" style="color:var(--accent)">6.3 yrs</span>
      <span class="calc-res-sub">excluding resale bonus</span>
    </div>
  </div>
  <div class="calc-verdict mid" data-res="verdict">Moderate payback (5–8 years) — higher resale value helps a lot</div>
</div>"""


def _highway_calc_widget(lang: str) -> str:
    if lang == "pl":
        return """<div class="calc-box" data-calc="highway-speed" data-lang="pl">
  <div class="calc-head">
    <div class="calc-title">Kalkulator: 120 vs 140 km/h — czas kontra pieniądze</div>
    <div class="calc-presets">
      <button type="button" class="calc-preset is-active" data-preset-car="hev">Hybryda kombi</button>
      <button type="button" class="calc-preset" data-preset-car="petrol">Benzyna 1.5T</button>
      <button type="button" class="calc-preset" data-preset-car="suv">SUV benzyna</button>
      <button type="button" class="calc-preset" data-preset-car="diesel">Diesel 2.0</button>
    </div>
  </div>
  <div class="calc-grid">
    <label class="calc-field">
      <span class="calc-field-top"><span>Dystans autostradowy</span><span class="calc-field-val" data-out="dist">300 km</span></span>
      <input type="range" class="calc-range" data-in="dist" min="50" max="1200" step="10" value="300">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Cena paliwa</span><span class="calc-field-val" data-out="price">6,20 zł/L</span></span>
      <input type="range" class="calc-range" data-in="price" min="4.50" max="8.50" step="0.10" value="6.20">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Prędkość spokojna (v₁)</span><span class="calc-field-val" data-out="v1">120 km/h</span></span>
      <input type="range" class="calc-range" data-in="v1" min="90" max="130" step="5" value="120">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Prędkość szybka (v₂)</span><span class="calc-field-val" data-out="v2">140 km/h</span></span>
      <input type="range" class="calc-range" data-in="v2" min="110" max="160" step="5" value="140">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Spalanie przy v₁</span><span class="calc-field-val" data-out="f1">5,5 l/100</span></span>
      <input type="range" class="calc-range" data-in="f1" min="3.5" max="12.0" step="0.1" value="5.5">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Spalanie przy v₂</span><span class="calc-field-val" data-out="f2">6,8 l/100</span></span>
      <input type="range" class="calc-range" data-in="f2" min="4.0" max="15.0" step="0.1" value="6.8">
    </label>
  </div>
  <div class="calc-results">
    <div class="calc-res-card">
      <span class="calc-res-lbl">Zyskany czas</span>
      <span class="calc-res-val" data-res="saved-min" style="color:var(--blu)">21 min</span>
      <span class="calc-res-sub" data-res="times-sub">2h 30m → 2h 09m (teoria)</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Dopłata do paliwa</span>
      <span class="calc-res-val" data-res="extra-cost" style="color:var(--accent)">24 zł</span>
      <span class="calc-res-sub" data-res="extra-liters">+3,9 L na tej trasie</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Koszt 1 zyskanej godziny</span>
      <span class="calc-res-val" data-res="cost-per-hr">68 zł/h</span>
      <span class="calc-res-sub" data-res="yr-sub">dla 10× rocznie: +242 zł</span>
    </div>
  </div>
  <div class="calc-verdict mid" data-res="verdict">Sprawdź, czy zaoszczędzone minuty są warte dopłaty na stacji</div>
</div>"""
    return """<div class="calc-box" data-calc="highway-speed" data-lang="en">
  <div class="calc-head">
    <div class="calc-title">Calculator: 120 vs. 140 km/h — Time vs. Money</div>
    <div class="calc-presets">
      <button type="button" class="calc-preset is-active" data-preset-car="hev">Hybrid Estate</button>
      <button type="button" class="calc-preset" data-preset-car="petrol">1.5T Petrol</button>
      <button type="button" class="calc-preset" data-preset-car="suv">Petrol SUV</button>
      <button type="button" class="calc-preset" data-preset-car="diesel">2.0 Diesel</button>
    </div>
  </div>
  <div class="calc-grid">
    <label class="calc-field">
      <span class="calc-field-top"><span>Highway distance</span><span class="calc-field-val" data-out="dist">300 km</span></span>
      <input type="range" class="calc-range" data-in="dist" min="50" max="1200" step="10" value="300">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Fuel price</span><span class="calc-field-val" data-out="price">€1.65/L</span></span>
      <input type="range" class="calc-range" data-in="price" min="1.00" max="2.60" step="0.05" value="1.65">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Cruise speed (v₁)</span><span class="calc-field-val" data-out="v1">120 km/h</span></span>
      <input type="range" class="calc-range" data-in="v1" min="90" max="130" step="5" value="120">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Fast speed (v₂)</span><span class="calc-field-val" data-out="v2">140 km/h</span></span>
      <input type="range" class="calc-range" data-in="v2" min="110" max="160" step="5" value="140">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Fuel burn at v₁</span><span class="calc-field-val" data-out="f1">5.5 l/100</span></span>
      <input type="range" class="calc-range" data-in="f1" min="3.5" max="12.0" step="0.1" value="5.5">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Fuel burn at v₂</span><span class="calc-field-val" data-out="f2">6.8 l/100</span></span>
      <input type="range" class="calc-range" data-in="f2" min="4.0" max="15.0" step="0.1" value="6.8">
    </label>
  </div>
  <div class="calc-results">
    <div class="calc-res-card">
      <span class="calc-res-lbl">Time saved</span>
      <span class="calc-res-val" data-res="saved-min" style="color:var(--blu)">21 min</span>
      <span class="calc-res-sub" data-res="times-sub">2h 30m → 2h 09m (ideal)</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Extra fuel cost</span>
      <span class="calc-res-val" data-res="extra-cost" style="color:var(--accent)">€6.44</span>
      <span class="calc-res-sub" data-res="extra-liters">+3.9 L on this trip</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Cost per hour saved</span>
      <span class="calc-res-val" data-res="cost-per-hr">€18/h</span>
      <span class="calc-res-sub" data-res="yr-sub">if 10× per year: +€64</span>
    </div>
  </div>
  <div class="calc-verdict mid" data-res="verdict">Compare the minutes saved against your actual fuel surcharge</div>
</div>"""


CALCULATORS: list[dict] = [
    {
        "id": "hev-breakeven",
        "published": "2026-12-24",
        "updated": "2026-12-24",
        "pl": {
            "slug": "hybryda-czy-benzyna-punkt-zwrotu",
            "card_tag": "Punkt zwrotu",
            "card_title": "Hybryda vs benzyna — kiedy zwróci się dopłata?",
            "card_desc": "Policz roczne oszczędności, dystans zwrotu i lata potrzebne do odrobienia wyższej ceny zakupu HEV wobec auta benzynowego.",
            "seo_title": "Kalkulator zwrotu hybrydy vs benzyna — MyAutoStats",
            "title": "Kalkulator opłacalności: hybryda (HEV) czy benzyna — kiedy zwróci się dopłata?",
            "meta_desc": "Policz zwrot dopłaty do hybrydy wobec benzyny: roczna oszczędność, próg kilometrów i lata na bazie realnych różnic spalania.",
            "lead": "Dopłata 8–15 tys. zł do wersji hybrydowej brzmi groźnie w salonie, ale na przestrzeni lat potrafi zniknąć albo… nigdy się nie zwrócić. Wpisz własny przebieg roczny, różnicę spalania i cenę paliwa, aby policzyć dokładny próg opłacalności bez marketingowych założeń.",
            "body_html": f"""{_hev_calc_widget("pl")}
<p class="calc-note"><strong>Jak czytać wyniki:</strong> domyślne profile (miasto −2,5 l, mieszany −1,6 l, trasy szybkie −1,1 l/100 km) pochodzą z naszego <a href="../../analizy/hybryda-czy-benzyna-realne-koszty-paliwa-punkt-zwrotu/">raportu hybryda vs benzyna na realnych logach CSV</a> z dodanym buforem +5% na różnicę między komputerem pokładowym a dystrybutorem. Każdy parametr możesz dowolnie zmienić.</p>

{_AD_SLOT_PL}

<h2>1. Wzór na punkt zwrotu hybrydy — bez ukrytych założeń</h2>
<p>Aby uczciwie odpowiedzieć na pytanie, czy dopłata do napędu hybrydowego (HEV) spina się finansowo, zaczynamy od samego rachunku na stacji benzynowej. Różnica w spalaniu między klasyczną benzyną z automatyczną skrzynią biegów a samoładującą hybrydą o zbliżonej mocy wynosi w praktyce od ok. <strong>1,0–1,2 l/100 km na trasach szybkich</strong> do <strong>2,2–3,0 l/100 km w gęstym ruchu miejskim</strong>.</p>
<p>Podstawowe wzory są proste i w pełni weryfikowalne:</p>
<ul>
  <li><strong>Oszczędność paliwa na rok (L):</strong> <code>(roczny przebieg / 100) × różnica spalania</code>.</li>
  <li><strong>Oszczędność finansowa na rok (zł):</strong> <code>zaoszczędzone litry × cena paliwa</code>.</li>
  <li><strong>Dystans zwrotu (km):</strong> <code>dopłata / (różnica spalania × cena paliwa) × 100</code>.</li>
  <li><strong>Czas zwrotu (lata):</strong> <code>dopłata / oszczędność roczna</code>.</li>
</ul>
<p>Przykład: jeśli dopłacasz <strong>10 000 zł</strong>, benzyna pali średnio 7,0 l/100 km, hybryda 5,4 l/100 km (różnica 1,6 l/100 km), a litr Pb95 kosztuje 6,20 zł, oszczędzasz <strong>9,92 zł na każdych 100 km</strong>. Przy przebiegu 15 000 km rocznie daje to 1 488 zł oszczędności w roku, czyli próg zwrotu wynosi <strong>100 806 km (6,7 roku)</strong>. Gdy paliwo drożeje do 7,20 zł/L, ten sam dystans skraca się do 86 806 km (5,8 roku).</p>

<h2>2. Tabela zwrotu dla typowych przebiegów i stylów jazdy</h2>
<p>Poniższe zestawienie zakłada cenę paliwa <strong>6,20 zł/L</strong> oraz porównanie hybrydy z benzynowym automatem o zbliżonych osiągach. W kolumnach podano dystans (tys. km) oraz liczbę lat potrzebnych do odrobienia dopłaty wyłącznie z niższego spalania.</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Styl jazdy (różnica HEV vs benzyna)</th>
        <th>Dopłata 8 000 zł</th>
        <th>Dopłata 10 000 zł</th>
        <th>Dopłata 15 000 zł</th>
        <th>Lata przy 15 tys. km/rok (10 tys. zł)</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>Miasto</strong> (6,0 vs 8,5 · −2,5 l/100)</td><td>51,6 tys. km</td><td>64,5 tys. km</td><td>96,8 tys. km</td><td>4,3 roku</td></tr>
      <tr><td><strong>Mieszany</strong> (5,4 vs 7,0 · −1,6 l/100)</td><td>80,6 tys. km</td><td>100,8 tys. km</td><td>151,2 tys. km</td><td>6,7 roku</td></tr>
      <tr><td><strong>Trasy S/A</strong> (5,5 vs 6,6 · −1,1 l/100)</td><td>117,3 tys. km</td><td>146,6 tys. km</td><td>219,9 tys. km</td><td>9,8 roku</td></tr>
    </tbody>
  </table>
</div>

<h2>3. Czego nie widać w samym spalaniu: utrata wartości, hamulce i skrzynia</h2>
<p>W prawdziwym portfelu paliwo stanowi tylko część równania. W przypadku popularnych hybryd (np. Toyota/Lexus e-CVT) dochodzą trzy realne czynniki, które potrafią skrócić efektywny czas zwrotu o połowę:</p>
<ol>
  <li><strong>Wyższa wartość rezydualna (odsprzedaż):</strong> na rynku wtórnym różnica między 4–5-letnią hybrydą a porównywalną benzyną z automatem rzadko znika do zera — w popularnych segmentach kompaktowych często odzyskujesz 50–70% początkowej dopłaty już przy sprzedaży auta. Wtedy efektywna dopłata netto spada z 10 000 zł do np. 3 500–5 000 zł, a punkt zwrotu przesuwa się poniżej 3 lat.</li>
  <li><strong>Mniej elementów eksploatacyjnych w mieście:</strong> w układach szeregowo-równoległych (Toyota/Lexus) brakuje klasycznego sprzęgła dwumasowego, rozrusznika i alternatora napędzanego paskiem. Rekuperacja powoduje, że przednie klocki hamulcowe często wytrzymują 80–120 tys. km.</li>
  <li><strong>Krótkie zimne odcinki działają inaczej, niż się wydaje:</strong> nawet jeśli hybryda na 1,5-kilometrowym dojeździe zimą pali 10–12 l/100 km (jak pokazaliśmy w <a href="../../analizy/krotkie-trasy-zimny-silnik-spalanie-hybrydy/">analizie 714 tras</a>), klasyczny silnik benzynowy na tym samym zimnym odcinku również pali istotnie więcej (często 12–16 l/100 km). Różnica procentowa zostaje — choć absolutna oszczędność w litrach na bardzo małych przebiegach rocznych (np. 6 000 km) jest skromna.</li>
</ol>
<p>Z drugiej strony są sytuacje, w których hybryda przegrywa finansowo: jeśli <strong>ponad 70% Twoich kilometrów to szybkie autostrady 130–140 km/h</strong>, kupujesz droższą wersję wyłącznie z wyższym pakietem wyposażenia, a rocznie robisz 8–10 tys. km i planujesz zmienić auto po 3 latach — wtedy dopłata z samego paliwa nie ma szans się zwrócić. W takiej sytuacji dobrą alternatywą do policzenia w naszym <a href="../tco-5-lat-porownanie-napedow/">kalkulatorze TCO 5 lat</a> jest klasyczna benzyna, LPG lub oszczędny diesel.</p>

<h2>4. Jak sprawdzić własne liczby zamiast ufać katalogom WLTP?</h2>
<p>Dane katalogowe (WLTP) mierzą cykl laboratoryjny, który nie uwzględnia klimatyzacji w upał, opon zimowych, krótkich podjazdów pod szkołę ani polskiej prędkości przelotowej na drogach ekspresowych. Najlepszą metodą jest podstawienie do kalkulatora <strong>spalania ważonego dystansem</strong> (<code>ΣL / Σkm × 100</code>). Jeśli jeździsz już Toyotą, Lexusem lub Volvo, wrzuć eksport CSV do <a href="../../">kokpitu MyAutoStats</a> i porównaj swój realny wynik z typowym zakresem benzyny — różnicę wpisz bezpośrednio w suwak powyżej.</p>
<p>Pamiętaj także o błędzie komputera pokładowego: w większości aut aplikacja zaniża spalanie o ok. <strong>3–8%</strong> względem dystrybutora (więcej w artykule <a href="../../analizy/komputer-pokladowy-vs-dystrybutor-blad-spalania/">komputer pokładowy vs dystrybutor</a>). Dla bezpieczeństwa finansowego warto zawsze zaokrąglić różnicę spalania lekko w dół i nie zakładać skrajnie optymistycznych cen benzyny.</p>

<h2>5. Rola ubezpieczenia, serwisu i ceny paliwa w dłuższym horyzoncie</h2>
<p>Przy większych przebiegach (20–30 tys. km rocznie) wrażliwość wyniku na cenę paliwa staje się ogromna. Wzrost ceny litra Pb95 o 1,00 zł przy różnicy 1,8 l/100 km dodaje <strong>360–540 zł rocznej przewagi</strong> hybrydzie bez jakiejkolwiek zmiany stylu jazdy. Przed zakupem sprawdź też składkę OC/AC dla konkretnej wersji silnikowej — porównywarka ubezpieczeń potrafi ujawnić różnice rzędu kilkuset złotych rocznie, szczególnie przy wyższej wartości fakturowej hybrydy (w Polsce możesz zestawić oferty przez <a href="https://polecam.mubi.pl/id-CZJV3E" target="_blank" rel="sponsored noopener noreferrer">Mubi · link polecający</a>).</p>
<p>Podsumowując: kalkulator traktuj jako narzędzie do sprawdzenia scenariusza „najgorszego” (zwrot z samego paliwa bez odzysku przy sprzedaży). Jeśli nawet w takim konserwatywnym wariancie czas zwrotu mieści się poniżej <strong>5–6 lat</strong>, dopłata do hybrydy broni się czystą matematyką. Jeśli przekracza 8–9 lat — wybór wciąż może być racjonalny ze względu na kulturę jazdy w korkach i łatwiejszą odsprzedaż, ale warto wiedzieć, że finansowo inwestujesz przede wszystkim w komfort i płynność napędu.</p>

{_AD_SLOT_PL}""",
            "faq": [
                {"q": "Czy dopłata 10 000 zł do hybrydy zwróci się przy 10 000 km rocznie?", "a": "Przy jeździe głównie miejskiej (−2,5 l/100 km i paliwie 6,20 zł/L) zwrot nastąpi po ok. 6,5 roku (64,5 tys. km). W cyklu mieszanym potrzeba już ok. 10 lat (100,8 tys. km), chyba że uwzględnisz wyższą cenę auta przy odsprzedaży."},
                {"q": "Czy kalkulator uwzględnia błąd komputera pokładowego?", "a": "Domyślne presety (−2,5 / −1,6 / −1,1 l/100 km) bazują na realnych logach CSV skorygowanych konserwatywnym buforem +5% pod wynik z dystrybutora. Możesz też wpisać własną różnicę spalania zmierzoną przy tankowaniu pod korek."},
                {"q": "Dlaczego porównujemy hybrydę z benzyną w automacie, a nie w manualu?", "a": "Każda pełna hybryda (HEV) ma automatyczną przekładnię. Uczciwe porównanie „jabłka do jabłek” wymaga zestawienia dwóch aut z automatem — zestawienie z manualem sztucznie zawyża dopłatę za sam komfort skrzyni."},
                {"q": "Czy wymiana baterii hybrydowej psuje rachunek?", "a": "W popularnych hybrydach (np. Toyota/Lexus) pakiety NiMH/Li-ion objęte są długą gwarancją producenta przy corocznym teście i zwykle pracują 10–15 lat lub 250–300+ tys. km. Ryzyko kosztu baterii pojawia się głównie w bardzo starych autach bez historii serwisowej."},
            ],
        },
        "en": {
            "slug": "hybrid-vs-petrol-break-even-calculator",
            "card_tag": "Break-Even",
            "card_title": "Hybrid vs. Petrol — When Does the Premium Pay Off?",
            "card_desc": "Calculate annual fuel savings, break-even distance, and payback years for a self-charging hybrid vs. a petrol automatic.",
            "seo_title": "Hybrid vs. Petrol Break-Even Calculator — MyAutoStats",
            "title": "Hybrid (HEV) vs. Petrol Break-Even Calculator: When Does the Premium Pay Off?",
            "meta_desc": "Calculate hybrid vs. petrol savings, break-even distance, and payback years using real trip-log deltas and editable fuel prices.",
            "lead": "Paying €2,000–€4,000 extra for a self-charging hybrid feels steep at the dealership, yet over five to eight years it can easily pay for itself—or never break even at all. Dial in your actual annual mileage, fuel gap, and pump price to find your real payback threshold.",
            "body_html": f"""{_hev_calc_widget("en")}
<p class="calc-note"><strong>Where the presets come from:</strong> the default deltas (city −2.5, mixed −1.6, highway −1.1 l/100 km) reflect our <a href="../../insights/hybrid-vs-gas-real-fuel-cost-break-even/">real-world CSV break-even study</a> with a conservative +5% margin added to bridge dashboard vs. fuel-pump readings. Every slider is fully editable.</p>

{_AD_SLOT_EN}

<h2>1. The Simple Math Behind Hybrid Payback</h2>
<p>Before factoring in resale value or maintenance, every buyer should test the conservative baseline: how long does it take to recoup the hybrid price premium strictly from burning less fuel? Comparing like-for-like automatic models of similar output, real-world fuel gaps typically range from <strong>1.0–1.2 l/100 km on fast motorways</strong> up to <strong>2.2–3.0 l/100 km in heavy urban traffic</strong>.</p>
<p>Four transparent formulas drive every calculation on this page:</p>
<ul>
  <li><strong>Annual liters saved:</strong> <code>(annual km / 100) × fuel gap (l/100km)</code>.</li>
  <li><strong>Annual money saved:</strong> <code>liters saved × local fuel price per liter</code>.</li>
  <li><strong>Break-even distance (km):</strong> <code>price premium / (fuel gap × fuel price) × 100</code>.</li>
  <li><strong>Payback period (years):</strong> <code>price premium / annual savings</code>.</li>
</ul>
<p>Take a typical European scenario: a <strong>€2,500</strong> hybrid premium over a petrol automatic, <strong>1.6 l/100 km</strong> real-world advantage (5.4 vs. 7.0 l/100 km), fuel at <strong>€1.65/L</strong>, and 15,000 km driven annually. That saves 240 L (€396) every year, reaching break-even at roughly <strong>94,700 km (6.3 years)</strong>. If fuel climbs to €1.95/L, break-even drops to ~80,100 km (5.3 years).</p>

<h2>2. Reference Break-Even Table (€1.65/L Baseline)</h2>
<p>The table below compares three driving profiles across common price premiums using fuel savings alone. Remember that higher fuel taxes or city congestion push real-world payback down significantly.</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Driving profile (HEV vs. petrol auto)</th>
        <th>€2,000 gap</th>
        <th>€2,500 gap</th>
        <th>€3,500 gap</th>
        <th>Years at 15,000 km/yr (€2,500)</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>City</strong> (6.0 vs. 8.5 · −2.5 l/100)</td><td>48,500 km</td><td>60,600 km</td><td>84,800 km</td><td>4.0 yrs</td></tr>
      <tr><td><strong>Mixed</strong> (5.4 vs. 7.0 · −1.6 l/100)</td><td>75,800 km</td><td>94,700 km</td><td>132,600 km</td><td>6.3 yrs</td></tr>
      <tr><td><strong>Highway</strong> (5.5 vs. 6.6 · −1.1 l/100)</td><td>110,200 km</td><td>137,700 km</td><td>192,800 km</td><td>9.2 yrs</td></tr>
    </tbody>
  </table>
</div>

<h2>3. Three Real-World Factors Beyond the Fuel Pump</h2>
<p>Pure fuel math is intentionally strict—it treats the hybrid premium as sunk money that vanishes on day one. In reality, three ownership variables frequently cut net payback in half:</p>
<ol>
  <li><strong>Stronger resale value:</strong> on used markets across Europe, the UK, and North America, hybrids rarely depreciate down to the same price as comparable petrol automatics. If you recover even 50–60% of the initial €2,500 premium when selling after 4–5 years, your <em>net</em> premium drops to ~€1,000–€1,250, pulling break-even under 3 years for many drivers.</li>
  <li><strong>Lower urban wear parts:</strong> power-split hybrids (Toyota/Lexus e-CVT) eliminate conventional clutches, dual-mass flywheels, belt-driven alternators, and starter motors. Regenerative braking regularly stretches front brake pads past 80,000–120,000 km (50,000–75,000 mi).</li>
  <li><strong>Cold-start reality check:</strong> a hybrid driven 1.5 km on a frosty morning can still log 10–12 l/100 km (see our <a href="../../insights/short-trips-cold-engine-hybrid-mpg/">714-trip cold-start analysis</a>). However, a conventional petrol engine facing the exact same cold 1.5 km hop climbs even higher (often 12–16 l/100 km). The relative saving persists, even if tiny annual mileage produces modest cash totals.</li>
</ol>
<p>Conversely, hybrids are hardest to justify strictly on fuel savings if <strong>more than 70% of your driving sits at 120–140 km/h on fast motorways</strong>, you drive under 10,000 km per year, and you trade cars every three years. Under those conditions, compare petrol, diesel, LPG, and full EV totals side by side in our <a href="../5-year-car-tco-comparison/">5-year TCO calculator</a>.</p>

<h2>4. Plug In Weighted Real-World Numbers — Not WLTP/EPA Stickers</h2>
<p>Laboratory WLTP and EPA test cycles miss winter tires, roof boxes, steep hills, heavy rain, and real motorway cruising speeds. Even worse, spreadsheet <code>=AVERAGE()</code> over a trip log drastically exaggerates fuel burn by weighting 1 km cold errands equally with 200 km road trips. Always use distance-weighted economy (<code>ΣL / Σkm × 100</code>). Drop your CSV export from MyToyota, Lexus Link+, or Volvo Cars into the <a href="../../">MyAutoStats cockpit</a> to read your true weighted figure directly—and toggle <code>MPG (UK)</code>, <code>MPG (US)</code>, or <code>l/100km</code> whenever you like.</p>
<p>Finally, allow for dashboard optimism: most onboard computers under-report fuel consumption by <strong>3–8%</strong> compared with brim-to-brim pump refuels (detailed in our <a href="../../insights/on-board-computer-vs-fuel-pump-mpg-accuracy/">computer vs. pump accuracy study</a>). Testing your decision with a slightly conservative fuel gap ensures you won't regret the purchase if pump prices dip or winter drags on.</p>

<h2>5. Decision Framework: Buy Hybrid vs. Stay Petrol?</h2>
<ul>
  <li><strong>Under 5 years payback (fuel only):</strong> clear financial win even before considering resale value and lower brake wear.</li>
  <li><strong>5–8 years payback (fuel only):</strong> balanced case—strong resale value, stop-and-go refinement, and potential city-zone exemptions usually tip the scale toward the hybrid.</li>
  <li><strong>Over 8 years payback (fuel only):</strong> buy the hybrid only if you value smoother urban driving, expect to keep the car 8–10+ years, or anticipate much higher fuel prices. Otherwise a well-priced petrol automatic, diesel (for heavy motorway mileage), or home-charged EV often wins on pure cash flow.</li>
</ul>

{_AD_SLOT_EN}""",
            "faq": [
                {"q": "Should I compare a hybrid against a petrol automatic or manual?", "a": "Always compare like-for-like automatics. Every self-charging hybrid uses an automatic transmission, so comparing against a manual overstates the hybrid premium by bundling in the cost of an automatic gearbox."},
                {"q": "Does higher resale value meaningfully change the break-even point?", "a": "Yes. If you recover half the price gap upon selling the car after 4–5 years, the effective net premium halves—cutting payback mileage and years by 50%."},
                {"q": "What if most of my trips are short winter drives under 3 km?", "a": "Absolute consumption rises sharply for both hybrids and petrol cars during cold warm-up, so percentage savings often hold up. However, very low annual mileage means fewer liters saved per year in absolute cash terms."},
                {"q": "Does hybrid battery replacement wipe out the fuel savings?", "a": "For mainstream power-split hybrids (such as Toyota and Lexus), battery packs commonly last 10–15 years or 250,000+ km with annual health checks extending warranty coverage. Replacement risk is mainly relevant on high-mileage, aging imports with unknown history."},
            ],
        },
    },
    {
        "id": "highway-speed",
        "published": "2026-12-24",
        "updated": "2026-12-24",
        "pl": {
            "slug": "120-vs-140-kmh-czas-vs-pieniadze",
            "card_tag": "Autostrada",
            "card_title": "120 vs 140 km/h — ile naprawdę zyskujesz minut i ile płacisz?",
            "card_desc": "Sprawdź, ile minut oszczędzasz jadąc 20 km/h szybciej na trasie ekspresowej lub autostradzie oraz ile kosztuje każda zyskana godzina.",
            "seo_title": "Kalkulator 120 vs 140 km/h: czas vs pieniądze — MyAutoStats",
            "title": "120 vs 140 km/h — ile naprawdę zyskujesz minut i ile dopłacasz na stacji?",
            "meta_desc": "Porównaj czas przejazdu, spalanie i koszt 1 zyskanej godziny przy 120 vs 140 km/h (albo dowolnych dwóch prędkościach).",
            "lead": "Na długiej autostradzie kusi, żeby ustawić tempomat na 140 zamiast 120 km/h i „być dużo szybciej na miejscu”. Fizyka oporu powietrza jest jednak bezlitosna: na odcinku 300 km nawet idealnie stała różnica 20 km/h daje zaledwie 21 minut zysku — i często podnosi spalanie o 20–30%. Policz, ile realnie płacisz za godzinę swojego czasu.",
            "body_html": f"""{_highway_calc_widget("pl")}
<p class="calc-note"><strong>Ważna uwaga:</strong> presety spalania są orientacyjnymi wartościami startowymi (edytowalnymi) — np. profil hybrydy nawiązuje do naszych <a href="../../analizy/spalanie-toyota-corolla-hybrid-autostrada-120-vs-140/">realnych pomiarów autostradowych CSV</a>, gdzie średnia prędkość z całej trasy 90–105 km/h dawała 5,27 l/100 km, a 105–114 km/h 5,54 l/100 km (lato) oraz do 6,3 l/100 km zimą. Wpisz własne wartości ze swojego auta.</p>

{_AD_SLOT_PL}

<h2>1. Dlaczego opór powietrza rośnie z kwadratem prędkości (a moc z sześcianem)?</h2>
<p>Powyżej ok. 80–90 km/h głównym wrogiem niskiego spalania przestają być opory toczenia opon — niemal cała energia silnika idzie na przepychanie powietrza. Fizyka jest bezkompromisowa: <strong>siła oporu aerodynamicznego rośnie z kwadratem prędkości</strong>, natomiast <strong>moc potrzebna do utrzymania tej prędkości rośnie z sześcianem</strong>.</p>
<p>Przeliczmy sam skok ze 120 do 140 km/h (tylko +16,7% szybciej):</p>
<ul>
  <li>Siła oporu powietrza: <code>(140 / 120)² = 1,361</code> → <strong>+36,1% większy opór</strong>.</li>
  <li>Moc aerodynamiczna silnika: <code>(140 / 120)³ = 1,588</code> → <strong>+58,8% większe zapotrzebowanie na moc</strong> do pokonania samego powietrza.</li>
</ul>
<p>Dzięki temu, że silnik spalinowy pracuje nieco sprawniej przy wyższym obciążeniu, całkowite spalanie nie rośnie o 59%, ale w typowym kompakcie czy SUV-ie i tak skacze o <strong>18–30%</strong> (w hybrydzie i wysokim SUV-ie zwykle jeszcze wyraźniej niż w niskim dieslu z długim 8. biegiem). Z kolei przy wyprzedzaniu i hamowaniu przed ciężarówkami w polskim ruchu rzeczywisty czas zyskany na 300 km potrafi stopnieć z teoretycznych <strong>21 minut do 10–14 minut</strong>.</p>

<h2>2. Ile zyskujesz minut na różnych dystansach? (120 vs 140 km/h)</h2>
<p>Poniższa tabela pokazuje teoretyczną oszczędność czasu (przy ciągłej, nieprzerwanej jeździe) dla popularnych tras międzymiastowych oraz orientacyjny koszt dodatkowego paliwa dla auta, które przy 120 km/h pali 5,8 l/100 km, a przy 140 km/h 7,2 l/100 km (cena 6,20 zł/L).</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Dystans autostradowy</th>
        <th>Czas przy 120 km/h</th>
        <th>Czas przy 140 km/h</th>
        <th>Różnica czasu</th>
        <th>Extra paliwo (6,20 zł/L)</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>100 km</strong> (krótki przelot)</td><td>50 min</td><td>43 min</td><td><strong>7 min</strong></td><td>+1,4 L (+8,70 zł)</td></tr>
      <tr><td><strong>200 km</strong> (np. Kraków–Katowice–Wrocław część)</td><td>1h 40m</td><td>1h 26m</td><td><strong>14 min</strong></td><td>+2,8 L (+17,40 zł)</td></tr>
      <tr><td><strong>300 km</strong> (np. Warszawa–Gdańsk / Kraków)</td><td>2h 30m</td><td>2h 09m</td><td><strong>21 min</strong></td><td>+4,2 L (+26,00 zł)</td></tr>
      <tr><td><strong>500 km</strong> (dłuższy wyjazd urlopowy)</td><td>4h 10m</td><td>3h 34m</td><td><strong>36 min</strong></td><td>+7,0 L (+43,40 zł)</td></tr>
      <tr><td><strong>1 000 km</strong> (wyjazd przez Europę)</td><td>8h 20m</td><td>7h 09m</td><td><strong>71 min</strong></td><td>+14,0 L (+86,80 zł)</td></tr>
    </tbody>
  </table>
</div>
<p>Zwróć uwagę na paradoks jednej dodatkowej przerwy na tankowanie: jeśli wyższe spalanie przy 140 km/h zmusi Cię na trasie 500–600 km do jednego nieplanowanego zjazdu na stację (12–15 minut z kolejką i płatnością), <strong>cała przewaga czasowa z szybszej jazdy właśnie wyparowała</strong> — a Ty wciąż zapłaciłeś kilkadziesiąt złotych więcej.</p>

<h2>3. Prawo malejących przychodów: „koszt jednej zyskanej godziny”</h2>
<p>Najciekawsza liczba w kalkulatorze u góry to <strong>koszt 1 zyskanej godziny</strong>. Zestawia ona dopłatę do paliwa z czasem realnie zaoszczędzonym na drodze. Jeśli w trasie 300 km zyskujesz 21 minut (0,35 h) i dopłacasz 24 zł, efektywnie kupujesz swój czas po <strong>ok. 68 zł netto za godzinę</strong> (to odpowiednik stawki brutto rzędu 95–110 zł/h!). W dużym SUV-ie palącym przy 140 km/h o 2,5 l/100 więcej, godzina zyskana przez jazdę 140 zamiast 120 km/h kosztuje już <strong>ponad 130 zł netto</strong>.</p>
<p>Do tego dochodzi jeszcze jeden ważny parametr z naszej <a href="../../analizy/przy-jakiej-predkosci-hybryda-pali-najmniej-krzywa-u-csv/">analizy „Krzywej U”</a>: na spalanie autostradowe równie mocno jak sama prędkość tempomatu wpływają <strong>wiatr czołowy, deszcz i niska temperatura</strong>. Dwie podobne trasy z naszego CSV o średniej prędkości ~107 km/h potrafiły spalić 5,2 l/100 km w ciepły czerwcowy dzień i 6,3 l/100 km podczas zimowego powrotu 25 grudnia — dokładnie ta sama prędkość, a różnica aż <strong>+1,1 l/100 km</strong>.</p>

<h2>4. Jak przekłada się to na samochody elektryczne (EV) i boxy dachowe?</h2>
<p>W autach elektrycznych zjawisko oporu powietrza jest jeszcze bardziej widoczne na zasięgu. Przeskok z 120 na 140 km/h podnosi zużycie energii z typowych 19–21 kWh/100 km do 24–28 kWh/100 km. Przy ładowaniu na szybkich ładowarkach DC przy autostradzie zysk czasu na jeździe często jest w całości zjadany przez dłuższe lub częstsze ładowanie — dlatego w dalekiej trasie EV najszybszą strategią „door-to-door” bywa stabilne 115–125 km/h.</p>
<p>Z kolei montaż <strong>boxu dachowego</strong> lub rowerów na dachu dodaje dodatkowe <strong>+1,0 do +2,5 l/100 km</strong> właśnie przy wysokich prędkościach (zobacz szczegóły w <a href="../../analizy/klimatyzacja-opony-zimowe-box-dachowy-wplyw-na-spalanie/">zestawieniu wpływu opon, klimatyzacji i boxa</a>). Jeśli jedziesz z bagażnikiem dachowym na narty czy wakacje, różnica między 120 a 140 km/h staje się dramatyczna — zarówno w hałasie w kabinie, jak i w portfelu.</p>

<h2>5. Kiedy 140 km/h ma sens, a kiedy 120 km/h wygrywa bezdyskusyjnie?</h2>
<ul>
  <li><strong>120 km/h wygrywa:</strong> na odcinkach do 200 km (różnica to kilka–kilkanaście minut), z boxem dachowym, przy silnym wietrze czołowym, w ulewnym deszczu (wyraźnie większy margines bezpieczeństwa i krótsza droga hamowania), oraz gdy spokojniejsza jazda oszczędza dodatkowy zjazd na stację lub ładowarkę.</li>
  <li><strong>140 km/h ma uzasadnienie:</strong> na bardzo długich, pustych trasach (600–1 000 km) przy dobrej widoczności, gdy faktycznie oszczędzasz blisko godzinę, a stawka kosztu godziny jest niższa niż wartość Twojego czasu służbowego.</li>
</ul>
<p>Warto pamiętać o jeszcze jednej rzeczy: hałas i zmęczenie kierowcy przy 140 km/h są odczuwalnie wyższe (konieczność ciągłego wyprzedzania ciężarówek i aut jadących 120 km/h). Wiele osób po przeliczeniu w tym kalkulatorze świadomie zostaje na 120–125 km/h — dociera spokojniej, bez tankowania w drodze i oszczędza kilkaset do ponad tysiąca złotych rocznie.</p>

{_AD_SLOT_PL}""",
            "faq": [
                {"q": "Dlaczego na trasie 300 km różnica 120 vs 140 km/h to często mniej niż 21 minut?", "a": "21 minut zakłada stałe utrzymywanie prędkości 140 km/h od zjazdu do zjazdu. W realnym ruchu hamowanie za ciężarówkami, zwężenia i wyprzedzanie obniżają średnią prędkość przejazdu, przez co realny zysk spada zwykle do 10–15 minut."},
                {"q": "O ile więcej spala auto przy 140 km/h względem 120 km/h?", "a": "Zależy to od aerodynamiki nadwozia, przełożeń skrzyni i wiatru. Typowe wartości to +15–22% w niskim sedanie/dieslu oraz +22–32% w wyższych SUV-ach i autach z boxem dachowym. Wpisz własne wartości z komputera pokładowego do suwaków."},
                {"q": "Czy jedna przerwa na tankowanie może zjeść cały zysk czasowy?", "a": "Tak. Na trasie 400–500 km oszczędzasz 28–36 minut, a zjazd na stację przy autostradzie (tankowanie, toaleta, kasa, włączenie się do ruchu) zajmuje średnio 12–18 minut."},
                {"q": "Jak policzyć koszt 1 zyskanej godziny?", "a": "Dzielimy dopłatę za paliwo przez ułamek zaoszczędzonej godziny: np. 24 zł / (21 min / 60) = 68,57 zł/h netto."},
            ],
        },
        "en": {
            "slug": "120-vs-140-kmh-time-vs-money-calculator",
            "card_tag": "Motorway",
            "card_title": "120 vs. 140 km/h — Minutes Saved vs. Extra Fuel Cost",
            "card_desc": "See how many minutes driving 20 km/h faster actually saves, how much extra fuel aerodynamic drag burns, and your cost per hour saved.",
            "seo_title": "120 vs. 140 km/h Calculator: Time vs. Money — MyAutoStats",
            "title": "120 vs. 140 km/h Calculator: How Much Time Do You Really Save — and What Does It Cost?",
            "meta_desc": "Compare 120 vs. 140 km/h (or any two speeds): minutes saved, extra litres burned, fuel surcharge, and effective cost per hour saved.",
            "lead": "Setting cruise control to 140 km/h instead of 120 km/h feels dramatically faster—yet on a 300 km motorway run, physics grants only 21 theoretical minutes in exchange for 20–30% higher aerodynamic fuel burn. Plug in your car's numbers to see the real hourly price tag on speed.",
            "body_html": f"""{_highway_calc_widget("en")}
<p class="calc-note"><strong>Note on presets:</strong> default consumption values are editable starting estimates. The hybrid preset aligns with our <a href="../../insights/toyota-corolla-hybrid-highway-fuel-consumption-120-vs-140/">real CSV highway study</a> (5.27 l/100 at 90–105 km/h trip avg, 5.54 l/100 at 105–114 km/h in summer, and up to 6.3 l/100 in winter). Adjust any slider to match your own vehicle.</p>

{_AD_SLOT_EN}

<h2>1. Why Aerodynamic Drag Punishes High Motorway Speeds</h2>
<p>Above roughly 80–90 km/h (50–56 mph), tire rolling resistance takes a back seat and pushing air out of the way dominates energy demand. The underlying physics are unforgiving: <strong>aerodynamic drag force increases with the square of speed</strong>, and the <strong>power required to overcome it increases with the cube of speed</strong>.</p>
<p>Going from 120 to 140 km/h (+16.7% faster) looks small on the speedometer, yet:</p>
<ul>
  <li>Aerodynamic drag force: <code>(140 / 120)² = 1.361</code> → <strong>+36.1% more drag</strong>.</li>
  <li>Power to push through air: <code>(140 / 120)³ = 1.588</code> → <strong>+58.8% more power</strong> needed purely against air resistance.</li>
</ul>
<p>Engines run slightly more efficiently under higher load, so real-world fuel consumption does not jump 59%—instead, it typically climbs <strong>18–30%</strong> in hatchbacks, estates, and SUVs. In real traffic filled with overtaking trucks and speed-limit transitions, the theoretical 21-minute gap over 300 km routinely shrinks to just <strong>10–14 actual minutes</strong>.</p>

<h2>2. Time Saved vs. Extra Fuel Across Common Distances</h2>
<p>Assuming uninterrupted cruising at exactly 120 vs. 140 km/h, a car burning 5.8 l/100 km at 120 km/h and 7.2 l/100 km at 140 km/h, and petrol at <strong>€1.65/L</strong>:</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Motorway distance</th>
        <th>Time at 120 km/h</th>
        <th>Time at 140 km/h</th>
        <th>Time saved</th>
        <th>Extra fuel (€1.65/L)</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>100 km</strong> (regional hop)</td><td>50 min</td><td>43 min</td><td><strong>7 min</strong></td><td>+1.4 L (+€2.31)</td></tr>
      <tr><td><strong>200 km</strong> (intercity run)</td><td>1h 40m</td><td>1h 26m</td><td><strong>14 min</strong></td><td>+2.8 L (+€4.62)</td></tr>
      <tr><td><strong>300 km</strong> (typical road trip)</td><td>2h 30m</td><td>2h 09m</td><td><strong>21 min</strong></td><td>+4.2 L (+€6.93)</td></tr>
      <tr><td><strong>500 km</strong> (weekend getaway)</td><td>4h 10m</td><td>3h 34m</td><td><strong>36 min</strong></td><td>+7.0 L (+€11.55)</td></tr>
      <tr><td><strong>1,000 km</strong> (cross-border drive)</td><td>8h 20m</td><td>7h 09m</td><td><strong>71 min</strong></td><td>+14.0 L (+€23.10)</td></tr>
    </tbody>
  </table>
</div>
<p>Watch out for the <strong>extra pit-stop trap</strong>: if higher fuel burn forces one extra motorway fuel stop (12–18 minutes including exit ramp, queuing, and payment), it wipes out nearly half—or all—of your high-speed advantage on a 400–500 km trip.</p>

<h2>3. Cost per Hour Saved: Putting a Price Tag on Speed</h2>
<p>The key metric in the calculator is <strong>effective cost per hour saved</strong>: extra fuel spend divided by hours saved. Spending €6.93 extra to shave 21 minutes (0.35 h) off a 300 km trip means buying back time at roughly <strong>€19.80/h net</strong>—and in a heavy petrol SUV (+2.5 l/100 gap) at €1.90/L, that jumps past <strong>€40/h net</strong>. On UK/US trips converted through our <a href="../fuel-economy-converter-trip-cost/">l/100km ↔ MPG converter</a>, drivers frequently discover that dropping just 10 mph saves enough fuel over a year to fund an entire holiday weekend.</p>
<p>Weather matters just as much as cruise speed: in our <a href="../../insights/what-speed-gives-best-hybrid-fuel-economy-u-curve-csv/">speed U-curve analysis</a>, two motorway trips at nearly identical ~107 km/h averages returned 5.2 l/100 km in warm summer weather versus 6.3 l/100 km in freezing December temperatures—a <strong>+1.1 l/100 km gap</strong> purely from winter air density, heating, and tires.</p>

<h2>4. EVs &amp; Roof Boxes Amplify the Penalty</h2>
<p>In electric vehicles, jumping from 120 to 140 km/h often pushes energy draw from 19–21 kWh/100 km to 24–28 kWh/100 km. On long motorway routes where DC fast-charging stops are required, extra charging minutes routinely erase the time gained on the tarmac—which is why steady 115–125 km/h cruising frequently delivers the fastest door-to-door arrival time.</p>
<p>Adding a <strong>roof box</strong> or roof-mounted bicycles compounds drag dramatically (+1.0 to +2.5 l/100 km at motorway speeds; see our <a href="../../insights/ac-winter-tires-roof-box-fuel-consumption-impact/">AC, winter tires &amp; roof box impact guide</a>). Driving 120 instead of 140 km/h with a roof box lowers cabin noise, boosts safety margin, and slashes fuel burn immediately.</p>

<h2>5. Practical Takeaway</h2>
<ul>
  <li><strong>Cruise at 120 km/h</strong> on trips under 200 km, with a roof box, in heavy rain or headwinds, or whenever calmer pacing avoids an extra fuel/charging stop.</li>
  <li><strong>140 km/h makes most sense</strong> on long, quiet 600–1,000 km stretches in good daylight when the hour saved genuinely outweighs both extra fuel spend and higher driver fatigue.</li>
</ul>

{_AD_SLOT_EN}""",
            "faq": [
                {"q": "Why does real-world time saved fall below 21 minutes over 300 km?", "a": "The theoretical figure assumes uninterrupted 140 km/h from start to finish. Slow-moving trucks, lane merges, and speed-limit sections compress real-world savings down to 10–15 minutes."},
                {"q": "How much extra fuel does 140 vs. 120 km/h burn?", "a": "Expect roughly +15–22% in low-slung sedans/diesels and +22–32% in taller SUVs or vehicles carrying a roof box. Enter your own measured figures in the calculator sliders."},
                {"q": "Can one extra fuel stop erase the time gained?", "a": "Yes. Pulling off a motorway, refueling, paying, and rejoining traffic easily takes 12–18 minutes—enough to cancel out most of the gain on a 300–450 km trip."},
                {"q": "How is cost per hour saved calculated?", "a": "Extra fuel spend divided by hours saved: for example, €6.44 / (21 min / 60) ≈ €18.40 per hour saved."},
            ],
        },
    },
]


def _unit_conv_widget(lang: str) -> str:
    if lang == "pl":
        return """<div class="calc-box" data-calc="unit-trip-cost" data-lang="pl">
  <div class="calc-head">
    <div class="calc-title">Przelicznik spalania (4 jednostki) + koszt trasy</div>
    <div class="calc-presets">
      <button type="button" class="calc-preset" data-preset-l100="4.5">4,5 l (Eko HEV)</button>
      <button type="button" class="calc-preset is-active" data-preset-l100="5.2">5,2 l (Corolla CSV)</button>
      <button type="button" class="calc-preset" data-preset-l100="7.0">7,0 l (Benzyna)</button>
      <button type="button" class="calc-preset" data-preset-l100="9.5">9,5 l (SUV / miasto)</button>
    </div>
  </div>
  <div class="calc-grid">
    <label class="calc-field">
      <span class="calc-field-top"><span>l/100 km (EU / PL)</span></span>
      <input type="number" step="0.1" min="0.5" max="40" class="calc-num-inp" data-conv="l100" value="5.2">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>MPG (UK · galon 4,546 L)</span></span>
      <input type="number" step="0.1" min="5" max="300" class="calc-num-inp" data-conv="mpg_uk" value="54.3">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>MPG (US · galon 3,785 L)</span></span>
      <input type="number" step="0.1" min="5" max="300" class="calc-num-inp" data-conv="mpg_us" value="45.2">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>km/l (Japonia / Ameryka Łac.)</span></span>
      <input type="number" step="0.1" min="2" max="100" class="calc-num-inp" data-conv="kml" value="19.2">
    </label>
  </div>
  <div class="calc-subhead">Kalkulator kosztu przejazdu</div>
  <div class="calc-grid">
    <label class="calc-field">
      <span class="calc-field-top"><span>Dystans trasy</span><span class="calc-field-val" data-out="trip-dist-unit">km</span></span>
      <div class="calc-inp-row">
        <input type="number" step="1" min="1" max="20000" class="calc-num-inp" data-trip="dist" value="350">
        <select class="calc-select" data-trip="dist-unit">
          <option value="km" selected>km</option>
          <option value="mi">mi</option>
        </select>
      </div>
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Cena paliwa</span><span class="calc-field-val" data-out="trip-price-unit">zł/L</span></span>
      <div class="calc-inp-row">
        <input type="number" step="0.05" min="0.1" max="25" class="calc-num-inp" data-trip="price" value="6.20">
        <select class="calc-select" data-trip="currency">
          <option value="PLN" selected>PLN (zł/L)</option>
          <option value="EUR">EUR (€/L)</option>
          <option value="GBP">GBP (£/L)</option>
          <option value="USD">USD ($/gal US)</option>
        </select>
      </div>
    </label>
  </div>
  <label class="calc-check-row">
    <input type="checkbox" data-trip="roundtrip">
    <span>Liczyć w obie strony (tam i z powrotem)</span>
  </label>
  <div class="calc-results">
    <div class="calc-res-card">
      <span class="calc-res-lbl">Potrzebne paliwo</span>
      <span class="calc-res-val" data-res="trip-vol" style="color:var(--blu)">18,2 L</span>
      <span class="calc-res-sub" data-res="trip-vol-sub">4,0 gal UK · 4,8 gal US</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Koszt całej trasy</span>
      <span class="calc-res-val" data-res="trip-cost" style="color:var(--accent)">112,84 zł</span>
      <span class="calc-res-sub" data-res="trip-cost-sub">350 km · 1 kierunek</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Koszt na 100 km / 1 km</span>
      <span class="calc-res-val" data-res="trip-per100">32,24 zł</span>
      <span class="calc-res-sub" data-res="trip-per1">0,32 zł / km</span>
    </div>
  </div>
</div>"""
    return """<div class="calc-box" data-calc="unit-trip-cost" data-lang="en">
  <div class="calc-head">
    <div class="calc-title">4-Way Fuel Economy Converter + Trip Cost Calculator</div>
    <div class="calc-presets">
      <button type="button" class="calc-preset" data-preset-l100="4.5">4.5 L (Eco HEV)</button>
      <button type="button" class="calc-preset is-active" data-preset-l100="5.2">5.2 L (Corolla CSV)</button>
      <button type="button" class="calc-preset" data-preset-l100="7.0">7.0 L (Petrol)</button>
      <button type="button" class="calc-preset" data-preset-l100="9.5">9.5 L (SUV / City)</button>
    </div>
  </div>
  <div class="calc-grid">
    <label class="calc-field">
      <span class="calc-field-top"><span>l/100 km (EU / Global)</span></span>
      <input type="number" step="0.1" min="0.5" max="40" class="calc-num-inp" data-conv="l100" value="5.2">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>MPG (UK · Imperial 4.546 L)</span></span>
      <input type="number" step="0.1" min="5" max="300" class="calc-num-inp" data-conv="mpg_uk" value="54.3">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>MPG (US · Gallon 3.785 L)</span></span>
      <input type="number" step="0.1" min="5" max="300" class="calc-num-inp" data-conv="mpg_us" value="45.2">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>km/l (Japan / LatAm)</span></span>
      <input type="number" step="0.1" min="2" max="100" class="calc-num-inp" data-conv="kml" value="19.2">
    </label>
  </div>
  <div class="calc-subhead">Road Trip Fuel Cost Estimator</div>
  <div class="calc-grid">
    <label class="calc-field">
      <span class="calc-field-top"><span>Trip distance</span><span class="calc-field-val" data-out="trip-dist-unit">mi</span></span>
      <div class="calc-inp-row">
        <input type="number" step="1" min="1" max="20000" class="calc-num-inp" data-trip="dist" value="250">
        <select class="calc-select" data-trip="dist-unit">
          <option value="km">km</option>
          <option value="mi" selected>mi</option>
        </select>
      </div>
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Fuel price</span><span class="calc-field-val" data-out="trip-price-unit">£/L</span></span>
      <div class="calc-inp-row">
        <input type="number" step="0.05" min="0.1" max="25" class="calc-num-inp" data-trip="price" value="1.45">
        <select class="calc-select" data-trip="currency">
          <option value="PLN">PLN (zł/L)</option>
          <option value="EUR">EUR (€/L)</option>
          <option value="GBP" selected>GBP (£/L)</option>
          <option value="USD">USD ($/gal US)</option>
        </select>
      </div>
    </label>
  </div>
  <label class="calc-check-row">
    <input type="checkbox" data-trip="roundtrip">
    <span>Round trip (double distance)</span>
  </label>
  <div class="calc-results">
    <div class="calc-res-card">
      <span class="calc-res-lbl">Fuel required</span>
      <span class="calc-res-val" data-res="trip-vol" style="color:var(--blu)">20.9 L</span>
      <span class="calc-res-sub" data-res="trip-vol-sub">4.6 gal UK · 5.5 gal US</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Total trip cost</span>
      <span class="calc-res-val" data-res="trip-cost" style="color:var(--accent)">£30.33</span>
      <span class="calc-res-sub" data-res="trip-cost-sub">250 mi · one-way</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Cost per 100 km / unit</span>
      <span class="calc-res-val" data-res="trip-per100">£7.54</span>
      <span class="calc-res-sub" data-res="trip-per1">£0.12 / mi</span>
    </div>
  </div>
</div>"""


def _tco_widget(lang: str) -> str:
    if lang == "pl":
        return """<div class="calc-box" data-calc="tco-5yr" data-lang="pl">
  <div class="calc-head">
    <div class="calc-title">Kalkulator TCO 5 lat: HEV vs Benzyna vs Diesel vs LPG vs EV</div>
    <div class="calc-presets">
      <button type="button" class="calc-preset is-active" data-tco-preset="compact">Kompakt (ok. 130 tys. zł)</button>
      <button type="button" class="calc-preset" data-tco-preset="used">Używane (ok. 65 tys. zł)</button>
    </div>
  </div>
  <div class="calc-grid">
    <label class="calc-field">
      <span class="calc-field-top"><span>Roczny przebieg</span><span class="calc-field-val" data-out="tco-km">15 000 km</span></span>
      <input type="range" class="calc-range" data-tco="km" min="5000" max="50000" step="1000" value="15000">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Okres posiadania</span><span class="calc-field-val" data-out="tco-yrs">5 lat</span></span>
      <input type="range" class="calc-range" data-tco="yrs" min="3" max="10" step="1" value="5">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Pb95 (zł/L)</span><span class="calc-field-val" data-out="tco-p-pb">6,20 zł</span></span>
      <input type="range" class="calc-range" data-tco="p_pb" min="4.5" max="8.5" step="0.1" value="6.2">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Diesel ON (zł/L)</span><span class="calc-field-val" data-out="tco-p-on">6,35 zł</span></span>
      <input type="range" class="calc-range" data-tco="p_on" min="4.5" max="8.5" step="0.1" value="6.35">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>LPG (zł/L)</span><span class="calc-field-val" data-out="tco-p-lpg">2,95 zł</span></span>
      <input type="range" class="calc-range" data-tco="p_lpg" min="2.0" max="4.8" step="0.05" value="2.95">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Prąd EV (zł/kWh śr.)</span><span class="calc-field-val" data-out="tco-p-ev">1,10 zł</span></span>
      <input type="range" class="calc-range" data-tco="p_ev" min="0.4" max="3.0" step="0.05" value="1.10">
    </label>
  </div>
  <div class="tco-bars" data-res="tco-bars"></div>
  <div class="calc-verdict good" data-res="tco-verdict">Ładuję porównanie 5 napędów…</div>
  <details class="tco-details">
    <summary>Edytuj założenia per napęd (cena zakupu, wartość po okresie, spalanie, serwis + OC/AC)</summary>
    <div class="tco-edit-grid" data-res="tco-inputs"></div>
  </details>
</div>"""
    return """<div class="calc-box" data-calc="tco-5yr" data-lang="en">
  <div class="calc-head">
    <div class="calc-title">5-Year TCO Calculator: HEV vs. Petrol vs. Diesel vs. LPG vs. EV</div>
    <div class="calc-presets">
      <button type="button" class="calc-preset is-active" data-tco-preset="compact">New Compact (~€30k)</button>
      <button type="button" class="calc-preset" data-tco-preset="used">Used Car (~€15k)</button>
    </div>
  </div>
  <div class="calc-grid">
    <label class="calc-field">
      <span class="calc-field-top"><span>Annual mileage</span><span class="calc-field-val" data-out="tco-km">15,000 km</span></span>
      <input type="range" class="calc-range" data-tco="km" min="5000" max="50000" step="1000" value="15000">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Ownership horizon</span><span class="calc-field-val" data-out="tco-yrs">5 yrs</span></span>
      <input type="range" class="calc-range" data-tco="yrs" min="3" max="10" step="1" value="5">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Petrol (€/L)</span><span class="calc-field-val" data-out="tco-p-pb">€1.65</span></span>
      <input type="range" class="calc-range" data-tco="p_pb" min="1.0" max="2.6" step="0.05" value="1.65">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Diesel (€/L)</span><span class="calc-field-val" data-out="tco-p-on">€1.60</span></span>
      <input type="range" class="calc-range" data-tco="p_on" min="1.0" max="2.6" step="0.05" value="1.60">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>LPG (€/L)</span><span class="calc-field-val" data-out="tco-p-lpg">€0.80</span></span>
      <input type="range" class="calc-range" data-tco="p_lpg" min="0.4" max="1.6" step="0.05" value="0.80">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>EV blended electricity (€/kWh)</span><span class="calc-field-val" data-out="tco-p-ev">€0.28</span></span>
      <input type="range" class="calc-range" data-tco="p_ev" min="0.08" max="0.85" step="0.02" value="0.28">
    </label>
  </div>
  <div class="tco-bars" data-res="tco-bars"></div>
  <div class="calc-verdict good" data-res="tco-verdict">Calculating 5-powertrain comparison…</div>
  <details class="tco-details">
    <summary>Edit assumptions per powertrain (purchase price, resale %, consumption, maintenance &amp; insurance)</summary>
    <div class="tco-edit-grid" data-res="tco-inputs"></div>
  </details>
</div>"""


CALCULATORS.extend([
    {
        "id": "unit-trip-cost",
        "published": "2026-12-24",
        "updated": "2026-12-29",
        "pl": {
            "slug": "przelicznik-l100km-mpg-uk-us-koszt-trasy",
            "card_tag": "Przelicznik",
            "card_title": "l/100 km ↔ MPG (UK / US) ↔ km/l + koszt trasy",
            "card_desc": "Natychmiastowe przeliczanie między normami spalania w Europie, Wielkiej Brytanii, USA i Japonii oraz dokładny koszt wyjazdu.",
            "seo_title": "Przelicznik l/100 km ↔ MPG i koszt trasy — MyAutoStats",
            "title": "Przelicznik spalania: l/100 km ↔ MPG (UK / US) ↔ km/l + kalkulator kosztu trasy",
            "meta_desc": "Darmowy przelicznik spalania l/100 km, MPG (UK), MPG (US) i km/l z kalkulatorem kosztu trasy w PLN, EUR, GBP i USD, dokładnymi wzorami i tabelą.",
            "lead": "Czytasz angielskie lub amerykańskie testy aut i nie wiesz, czy „50 MPG” to oszczędny diesel, zwykła benzyna, czy świetna hybryda? Wpisz wartość w dowolne z 4 pól, a przelicznik natychmiast pokaże odpowiednik w pozostałych standardach — plus wyliczy realny koszt paliwa na Twoją trasę.",
            "body_html": f"""{_unit_conv_widget("pl")}
<p class="calc-note"><strong>Dlaczego UK MPG i US MPG się różnią?</strong> Brytyjski galon imperialny ma dokładnie <strong>4,54609 L</strong>, a amerykański galon US tylko <strong>3,78541 L</strong>. Dlatego dokładnie ten sam samochód zawsze pokazuje w USA wynik MPG niższy o ok. 16,7% niż w Wielkiej Brytanii.</p>

{_AD_SLOT_PL}

<h2>1. Dokładne wzory konwersji (UK vs US vs EU vs Japonia)</h2>
<p>Przeliczenie między <code>l/100 km</code> a jednostkami typu „dystans na jednostkę paliwa” (MPG, km/l) jest <strong>odwrotnie proporcjonalne</strong>. Nie wolno więc mnożyć wartości przez stałą — zawsze dzielimy stałą przez wynik:</p>
<ul>
  <li><strong>MPG (UK · galon imperialny) =</strong> <code>282,4809 ÷ (l/100 km)</code>.</li>
  <li><strong>MPG (US · galon amerykański) =</strong> <code>235,2146 ÷ (l/100 km)</code>.</li>
  <li><strong>km/l (Japonia / część Azji / Ameryka Łac.) =</strong> <code>100 ÷ (l/100 km)</code>.</li>
  <li><strong>Odwrotnie:</strong> <code>l/100 km = 282,4809 ÷ MPG UK</code> lub <code>235,2146 ÷ MPG US</code>.</li>
</ul>
<p>Ta odwrotność prowadzi do słynnej pułapki zwanej <em>„iluzją MPG”</em>: w USA kierowca zamieniający auto 15 MPG na 20 MPG oszczędza aż <strong>3,9 l/100 km</strong> (ogromny zysk!), natomiast przesiadka z 45 MPG na 50 MPG daje już tylko <strong>0,5 l/100 km</strong> różnicy — mimo że oba skoki wynoszą dokładnie „+5 MPG”. Właśnie dlatego europejski zapis <code>l/100 km</code> jest znacznie bardziej intuicyjny do liczenia pieniędzy na stacji.</p>

<h2>2. Szybka tabela przeliczeń: od oszczędnej hybrydy po dużego SUV-a</h2>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>l/100 km (EU / PL)</th>
        <th>MPG (UK)</th>
        <th>MPG (US)</th>
        <th>km/l</th>
        <th>Typowe auto / kontekst</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>3,5 l/100</strong></td><td>80,7</td><td>67,2</td><td>28,6</td><td>Wyjątkowy przejazd eko hybrydą (zjazd / ciepły silnik)</td></tr>
      <tr><td><strong>4,5 l/100</strong></td><td>62,8</td><td>52,3</td><td>22,2</td><td>Corolla/Yaris Hybrid w ciepłym sezonie poza miastem</td></tr>
      <tr><td><strong>5,1 l/100</strong></td><td>55,4</td><td>46,1</td><td>19,6</td><td>Realna roczna średnia ważona hybrydy kombi (nasze CSV)</td></tr>
      <tr><td><strong>6,0 l/100</strong></td><td>47,1</td><td>39,2</td><td>16,7</td><td>Zima w hybrydzie lub oszczędny diesel na trasie</td></tr>
      <tr><td><strong>7,5 l/100</strong></td><td>37,7</td><td>31,4</td><td>13,3</td><td>Typowa benzyna 1.5T / PHEV z rozładowaną baterią</td></tr>
      <tr><td><strong>9,0 l/100</strong></td><td>31,4</td><td>26,1</td><td>11,1</td><td>Większy SUV benzynowy lub krótkie zimne jazdy w mieście</td></tr>
      <tr><td><strong>12,0 l/100</strong></td><td>23,5</td><td>19,6</td><td>8,3</td><td>Auto sportowe / bus / duży terenowy SUV z przyczepą</td></tr>
    </tbody>
  </table>
</div>

<h2>3. Jak bezbłędnie przeliczać recenzje z USA i UK?</h2>
<p>Czytając fora Reddit (<code>r/CorollaHybrid</code>, <code>r/Toyota</code>), strony EPA (<code>fueleconomy.gov</code>) czy brytyjskie testy <em>What Car?</em>, zwróć uwagę na trzy szczegóły:</p>
<ol>
  <li><strong>Zawsze sprawdzaj kraj źródła:</strong> „55 MPG” z brytyjskiego portalu oznacza świetne <strong>5,14 l/100 km</strong>. To samo „55 MPG” w teście z USA oznacza kosmiczne <strong>4,28 l/100 km</strong>! Różnica to prawie cały litr paliwa.</li>
  <li><strong>Różnice cykli testowych (WLTP vs EPA):</strong> amerykańska norma EPA jest zwykle bliższa realnej jeździe autostradowej niż europejskie WLTP — zobacz nasze szczegółowe porównanie w artykule <a href="../../analizy/wltp-vs-epa-vs-realne-spalanie-jak-czytac-katalogi/">WLTP vs EPA vs realne spalanie</a>.</li>
  <li><strong>Ważona średnia vs zwykła średnia z aplikacji:</strong> niezależnie od kraju, zwykła funkcja <code>=ŚREDNIA()</code> w Excelu na danych z przejazdów przekłamuje wynik nawet o 40–50% — sprawdziliśmy to na 501 trasach w artykule <a href="../../analizy/srednia-arytmetyczna-vs-wazona-spalanie-blad-excela/">średnia arytmetyczna vs ważona</a>.</li>
</ol>

<h2>4. Kalkulator kosztu trasy — o czym pamiętać przed urlopem?</h2>
<p>Planując wyjazd po Europie albo dzieląc koszt paliwa ze znajomymi, pamiętaj o trzech czynnikach, które rzadko mieszczą się w katalogowym spalaniu: (1) <strong>autostrady</strong> podnoszą zużycie o 15–30% (policz to w naszym <a href="../120-vs-140-kmh-czas-vs-pieniadze/">kalkulatorze 120 vs 140 km/h</a>), (2) <strong>pełny bagażnik, 4 pasażerów i box dachowy</strong> potrafią dołożyć 1,0–2,5 l/100 km, (3) <strong>opłaty drogowe, winiety i parkingi</strong> w trasie przez Austrię, Czechy, Włochy czy Francję często dorzucają równowartość kolejnego pełnego baku.</p>
<p>Do wyliczonego kosztu paliwa warto więc doliczyć <strong>10–15% bufora</strong> — szczególnie zimą albo przy wyjeździe w góry. A jeśli wrzucisz do <a href="../../">kokpitu MyAutoStats</a> swój plik CSV (MyToyota, Lexus Link+, Volvo Cars), w górnym pasku możesz jednym kliknięciem przełączyć całą aplikację i kartę <strong>[re:auto]</strong> pomiędzy <code>l/100km</code>, <code>MPG (UK)</code>, <code>MPG (US)</code>, <code>km</code> i <code>mi</code> oraz wpisać lokalną cenę paliwa w <code>PLN</code>, <code>EUR</code>, <code>GBP</code> lub <code>USD</code>.</p>

<h2>5. A co z autami elektrycznymi (kWh/100 km vs MPGe)?</h2>
<p>W Europie zużycie aut elektrycznych i hybryd plug-in (PHEV) podajemy w <code>kWh/100 km</code> (w USA czasem w <code>mi/kWh</code> lub sztucznej jednostce <code>MPGe</code>, gdzie 1 galon benzyny = 33,7 kWh energii). Szybki przelicznik dla EV: <code>16 kWh/100 km = 3,88 mi/kWh ≈ 131 MPGe (US)</code>. W kokpicie MyAutoStats po wgraniu pliku CSV z Volvo Cars PHEV/EV jednostki <code>kWh/100km</code> ↔ <code>kWh/100mi</code> przeliczają się automatycznie razem z paliwem.</p>

{_AD_SLOT_PL}""",
            "faq": [
                {"q": "Dlaczego 50 MPG w UK to nie to samo co 50 MPG w USA?", "a": "Brytyjski galon imperialny ma 4,546 litra, a amerykański galon US 3,785 litra. Dlatego 50 MPG (UK) = 5,65 l/100 km, podczas gdy 50 MPG (US) = 4,70 l/100 km."},
                {"q": "Jak przeliczyć spalanie z litrów na 100 km na koszt 1 km?", "a": "Wystarczy pomnożyć l/100 km przez cenę litra paliwa i podzielić przez 100. Przykładowo: 5,2 × 6,20 / 100 = 0,32 zł za każdy przejechany kilometr."},
                {"q": "Czym jest tzw. iluzja MPG?", "a": "Ponieważ MPG jest odwrotnością l/100 km, przeskok z 15 na 20 MPG oszczędza aż 3,9 l/100 km, podczas gdy przeskok z 45 na 50 MPG daje tylko 0,5 l/100 km oszczędności."},
                {"q": "Czy w kokpicie MyAutoStats mogę też przełączyć wykresy na MPG i mile?", "a": "Tak. W górnym pasku kokpitu oraz na stronie [re:auto] dostępny jest globalny przełącznik l/100km ↔ MPG (UK) ↔ MPG (US), km ↔ mi oraz waluty PLN/EUR/GBP/USD."},
            ],
        },
        "en": {
            "slug": "fuel-economy-converter-trip-cost",
            "card_tag": "Converter",
            "card_title": "l/100km ↔ MPG (UK / US) ↔ km/l + Trip Cost",
            "card_desc": "Instant 4-way fuel economy conversion between European, UK, US, and Japanese units plus road-trip cost in PLN, EUR, GBP, or USD.",
            "seo_title": "l/100km to MPG (UK/US) & Trip Cost — MyAutoStats",
            "title": "Fuel Economy Converter: l/100km ↔ MPG (UK / US) ↔ km/l + Trip Cost Calculator",
            "meta_desc": "Convert l/100km, UK MPG, US MPG, and km/l instantly and estimate trip fuel cost in GBP, USD, EUR, or PLN with exact formulas.",
            "lead": "Comparing car reviews from the UK, US, Europe, and Japan gets confusing fast because “50 MPG” means two completely different things on each side of the Atlantic. Type into any box below for instant 4-way conversion plus an accurate fuel cost estimate for your next trip.",
            "body_html": f"""{_unit_conv_widget("en")}
<p class="calc-note"><strong>Why UK MPG and US MPG differ:</strong> the British imperial gallon holds <strong>4.54609 L</strong>, whereas the US gallon holds <strong>3.78541 L</strong>. The exact same vehicle therefore posts roughly 20% higher MPG numbers in UK tests than in US tests (or ~16.7% lower in the US than in the UK).</p>

{_AD_SLOT_EN}

<h2>1. Exact Conversion Formulas (UK vs. US vs. EU vs. Japan)</h2>
<p>Converting between <code>l/100 km</code> (fuel used per distance) and MPG or km/l (distance per fuel) is an <strong>inverse relationship</strong>—you divide a constant rather than multiplying:</p>
<ul>
  <li><strong>MPG (UK · Imperial gallon) =</strong> <code>282.4809 ÷ (l/100 km)</code>.</li>
  <li><strong>MPG (US · US gallon) =</strong> <code>235.2146 ÷ (l/100 km)</code>.</li>
  <li><strong>km/l (Japan / LatAm) =</strong> <code>100 ÷ (l/100 km)</code>.</li>
  <li><strong>Reverse:</strong> <code>l/100 km = 282.4809 ÷ UK MPG</code> or <code>235.2146 ÷ US MPG</code>.</li>
</ul>
<p>That inverse math causes the classic <em>“MPG Illusion”</em>: upgrading from 15 to 20 US MPG saves a massive <strong>3.9 l/100 km</strong> (about 1.66 gallons less every 100 miles), while moving from 45 to 50 US MPG saves only <strong>0.5 l/100 km</strong> (0.22 gallons per 100 miles)—even though both headlines brag about “+5 MPG.” Using <code>l/100 km</code> or <code>cost per 100 km/miles</code> eliminates that distortion completely.</p>

<h2>2. Quick Reference Conversion Table</h2>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>l/100 km (EU)</th>
        <th>MPG (UK)</th>
        <th>MPG (US)</th>
        <th>km/l</th>
        <th>Typical real-world scenario</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>3.5 l/100</strong></td><td>80.7</td><td>67.2</td><td>28.6</td><td>Best-case warm hybrid glide / downhill commute</td></tr>
      <tr><td><strong>4.5 l/100</strong></td><td>62.8</td><td>52.3</td><td>22.2</td><td>Summer hybrid driving on rural / suburban roads</td></tr>
      <tr><td><strong>5.1 l/100</strong></td><td>55.4</td><td>46.1</td><td>19.6</td><td>Real annual weighted hybrid average (our CSV logs)</td></tr>
      <tr><td><strong>6.0 l/100</strong></td><td>47.1</td><td>39.2</td><td>16.7</td><td>Winter hybrid driving or efficient diesel cruiser</td></tr>
      <tr><td><strong>7.5 l/100</strong></td><td>37.7</td><td>31.4</td><td>13.3</td><td>Modern turbo petrol / PHEV running on depleted battery</td></tr>
      <tr><td><strong>9.0 l/100</strong></td><td>31.4</td><td>26.1</td><td>11.1</td><td>Mid-size petrol SUV or short winter urban errands</td></tr>
      <tr><td><strong>12.0 l/100</strong></td><td>23.5</td><td>19.6</td><td>8.3</td><td>Performance car, van, or towing SUV</td></tr>
    </tbody>
  </table>
</div>

<h2>3. How to Read International Car Reviews Without Mistakes</h2>
<ol>
  <li><strong>Check the country before celebrating:</strong> “55 MPG” on a UK site means <strong>5.14 l/100 km</strong>; the exact same “55 MPG” on Reddit from a US driver means <strong>4.28 l/100 km</strong>—nearly a full liter per 100 km apart!</li>
  <li><strong>Don't confuse WLTP and EPA test cycles:</strong> US EPA ratings typically track real-world highway driving much more closely than European WLTP figures. Read our breakdown in <a href="../../insights/wltp-vs-epa-vs-real-world-fuel-consumption-guide/">WLTP vs. EPA vs. real-world fuel economy</a>.</li>
  <li><strong>Avoid arithmetic spreadsheet averages:</strong> plain <code>=AVERAGE()</code> over exported trip logs routinely inflates fuel consumption by 40–50% because short cold-start errands get equal weight with motorway drives (proven on 501 CSV trips in <a href="../../insights/arithmetic-vs-distance-weighted-fuel-economy-mistake/">arithmetic vs. distance-weighted average</a>).</li>
</ol>

<h2>4. Planning a Road-Trip Fuel Budget (Worked Example)</h2>
<p>Real-world trip costs frequently exceed clean calculator estimates by 10–15%. High motorway speeds raise aerodynamic drag rapidly (check the exact surcharge in our <a href="../120-vs-140-kmh-time-vs-money-calculator/">120 vs. 140 km/h speed calculator</a>), roof boxes add 1.0–2.5 l/100 km, and winter tires or heavy headwinds trim efficiency further. When splitting costs among passengers, agree on the refuel method up front—filling brim-to-brim before departure and at arrival gives the cleanest split.</p>
<p><strong>Worked UK vs. US example:</strong> imagine driving 400 miles in a hybrid averaging <strong>5.2 l/100 km</strong> (54.3 UK MPG / 45.2 US MPG). Converted to metric, 400 miles is 643.7 km, which consumes roughly <strong>33.5 liters</strong> (7.36 imperial gallons in the UK, or 8.84 US gallons in the United States). At £1.45/L in the UK that costs about <strong>£48.54</strong> (£0.12/mi); at $3.50/gal in the US it costs about <strong>$30.95</strong> ($0.08/mi). Adding a 15% motorway and winter buffer keeps your budget realistic at roughly £56 or $36.</p>
<p>Remember you can also switch the entire <a href="../../">MyAutoStats CSV cockpit</a> and your <strong>[re:auto]</strong> annual summary card between <code>l/100km</code>, <code>MPG (UK)</code>, <code>MPG (US)</code>, <code>km</code>, and <code>mi</code>, and enter your local fuel price in <code>GBP</code>, <code>USD</code>, <code>EUR</code>, or <code>PLN</code>.</p>

<h2>5. Quick Guide for EV &amp; PHEV Drivers (kWh/100km vs. mi/kWh vs. MPGe)</h2>
<p>European EVs report <code>kWh/100 km</code>; UK drivers typically prefer <code>mi/kWh</code> (higher is better), and the US EPA publishes <code>MPGe</code> (based on 33.7 kWh per US gallon of gasoline). As a rule of thumb, <code>16 kWh/100 km = 3.88 mi/kWh ≈ 131 MPGe (US)</code>. When you import a Volvo Cars PHEV/EV CSV log into MyAutoStats, energy metrics automatically switch between <code>kWh/100km</code> and <code>kWh/100mi</code> alongside your fuel economy.</p>

{_AD_SLOT_EN}""",
            "faq": [
                {"q": "Why is 50 MPG in the UK different from 50 MPG in the US?", "a": "A UK imperial gallon is 4.546 L while a US gallon is 3.785 L. So 50 UK MPG equals 5.65 l/100 km, whereas 50 US MPG equals 4.70 l/100 km."},
                {"q": "How do I convert UK MPG directly to US MPG?", "a": "Multiply UK MPG by 0.832674 to get US MPG (or multiply US MPG by 1.20095 to get UK MPG)."},
                {"q": "What is the MPG Illusion?", "a": "Because MPG is inverse to fuel consumed per mile, jumping from 15 to 20 MPG saves far more fuel per year than jumping from 45 to 50 MPG."},
                {"q": "How does MyAutoStats handle US/UK units in the CSV cockpit?", "a": "Use the Units & Currency menu in the cockpit topbar (or on [re:auto]) to toggle l/100km, MPG (UK), MPG (US), km/mi, and PLN/EUR/GBP/USD without altering your source CSV."},
            ],
        },
    },
    {
        "id": "tco-5yr",
        "published": "2026-12-24",
        "updated": "2026-12-24",
        "pl": {
            "slug": "tco-5-lat-porownanie-napedow",
            "card_tag": "TCO 5 lat",
            "card_title": "TCO 5 lat: Hybryda vs Benzyna vs Diesel vs LPG vs EV",
            "card_desc": "Porównaj całkowity koszt posiadania 5 napędów z uwzględnieniem utraty wartości, paliwa/prądu, serwisu, OC/AC i przebiegu.",
            "seo_title": "TCO 5 lat: HEV, PB, Diesel, LPG, EV — MyAutoStats",
            "title": "Kalkulator TCO 5 lat: Hybryda (HEV) vs Benzyna vs Diesel vs LPG vs EV",
            "meta_desc": "Porównaj 5-letnie TCO pięciu napędów (HEV, benzyna, diesel, LPG, EV): utrata wartości, paliwo, prąd, serwis i ubezpieczenie OC/AC.",
            "lead": "Samo spalanie to zwykle mniej niż 25–35% prawdziwego kosztu posiadania auta. Ten kalkulator zestawia pięć napędów — hybrydę (HEV), benzynę, diesla, LPG i elektryka (EV) — w jednym rankingu TCO: cena zakupu minus odsprzedaż + paliwo/prąd + serwis + ubezpieczenie.",
            "body_html": f"""{_tco_widget("pl")}
<p class="calc-note"><strong>Ważna uwaga:</strong> wartości początkowe w presetach („Kompakt” i „Używane”) to <em>przykładowe, edytowalne szacunki rynkowe</em> — nie wyceny dealerów ani aktualne taryfy energetyczne. Rozwiń sekcję „Edytuj założenia per napęd” poniżej wykresu, aby podstawić dokładnie oferty, które rozważasz.</p>

{_AD_SLOT_PL}

<h2>1. Co naprawdę składa się na TCO samochodu w horyzoncie 5 lat?</h2>
<p>Skrót <strong>TCO (Total Cost of Ownership)</strong> oznacza całkowity koszt posiadania pojazdu od dnia zakupu do dnia odsprzedaży. Większość kierowców skupia się wyłącznie na rachunku ze stacji paliw lub ładowarki, ignorując największą pozycję w budżecie: <strong>utratę wartości (deprecjację)</strong>.</p>
<p>W naszym modelu dla każdego z pięciu napędów liczymy:</p>
<ul>
  <li><strong>Utratę wartości:</strong> <code>cena zakupu − wartość rezydualna po N latach</code> (w nowym kompakcie to zwykle 40–52% całego TCO!).</li>
  <li><strong>Koszt paliwa lub energii:</strong> <code>(przebieg roczny × lata ÷ 100) × realne spalanie/zużycie × cena</code>.</li>
  <li><strong>Serwis i przeglądy:</strong> oleje, filtry, hamulce, w LPG dodatkowe filtry i przegląd instalacji (ok. 160 zł BT), w dieslu ryzyko DPF/AdBlue, w EV tańszy serwis podstawowy.</li>
  <li><strong>Ubezpieczenie OC/AC:</strong> zależne od wartości auta, pojemności i regionu (warto porównać realne składki dla konkretnych modeli np. przez <a href="https://polecam.mubi.pl/id-CZJV3E" target="_blank" rel="sponsored noopener noreferrer">Mubi · link polecający</a>).</li>
</ul>

<h2>2. Mocne i słabe strony 5 napędów — krótkie podsumowanie</h2>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Napęd</th>
        <th>Największa zaleta w TCO</th>
        <th>Największa pułapka / ryzyko</th>
        <th>Dla kogo najczęściej wygrywa?</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>Hybryda (HEV)</strong></td><td>Świetna wartość rezydualna, niskie spalanie w mieście, trwałe hamulce</td><td>Wyższa cena zakupu; mniejsza przewaga na szybkiej autostradzie</td><td>Miasto / cykl mieszany 10–25 tys. km/rok bez gniazdka</td></tr>
      <tr><td><strong>Benzyna</strong></td><td>Najniższa cena wejścia (i najniższa kwota utraty wartości w zł)</td><td>Najwyższe spalanie w mieście (zwłaszcza zimą z automatem)</td><td>Małe przebiegi (do 10–12 tys. km/rok)</td></tr>
      <tr><td><strong>Diesel</strong></td><td>Najniższe spalanie przy 130–140 km/h + duży zasięg na baku</td><td>Krótkie trasy zabijają DPF/EGR/dwumasę; niepewny rynek wtórny w dużych miastach</td><td>Regularne trasy 25–45 tys. km/rok poza miastem</td></tr>
      <tr><td><strong>LPG</strong></td><td>Najniższy koszt przejechania 100 km na paliwie bez gniazdka</td><td>Koszt montażu (w nowych autach z wtryskiem bezpośrednim nawet 4–7 tys. zł), częstsze przeglądy, zakaz wjazdu na część parkingów</td><td>Duże przebiegi w aucie używanym z pośrednim wtryskiem</td></tr>
      <tr><td><strong>Elektryk (EV)</strong></td><td>Radykalnie tani koszt km przy ładowaniu w domu / z PV + prostszy serwis</td><td>Wyższa cena zakupu, szybsza deprecjacja i drogi prąd na publicznych ładowarkach DC (2,20–3,20 zł/kWh)</td><td>Własny garaż / dom z PV + codzienne trasy do 200 km</td></tr>
    </tbody>
  </table>
</div>

<h2>3. Największa zmienna w EV: gdzie ładujesz auto?</h2>
<p>Żaden inny napęd nie ma tak ogromnego rozstrzału kosztu energii jak samochód elektryczny. Przy zużyciu ok. <strong>18 kWh/100 km</strong> (średnia całoroczna kompakta/crossovera EV uwzględniająca straty na ładowarce):</p>
<ul>
  <li><strong>Gniazdko domowe / taryfa nocna G12 (~0,75 zł/kWh):</strong> 100 km kosztuje tylko <strong>13,50 zł</strong> — prawie trzykrotnie taniej niż benzyna!</li>
  <li><strong>Miks dom + trasa (1,10 zł/kWh):</strong> 100 km kosztuje <strong>19,80 zł</strong>.</li>
  <li><strong>Wyłącznie szybkie ładowarki DC w bloku (2,60 zł/kWh):</strong> 100 km kosztuje <strong>46,80 zł</strong> — czyli drożej niż oszczędna hybryda (5,2 l × 6,20 = 32,24 zł) i zdecydowanie drożej niż LPG (8,5 l × 2,95 = 25,08 zł)!</li>
</ul>
<p>Właśnie dlatego przed zakupem EV przesuń suwak <strong>Prąd EV</strong> na swoją realną średnią stawkę z ostatnich miesięcy zamiast zakładać 0,00 zł z fotowoltaiki (która ma przecież własny koszt instalacji i amortyzacji).</p>

<h2>4. Jak wykorzystać TCO przy realnym wyborze samochodu?</h2>
<ol>
  <li><strong>Nie zakochuj się w jednej pozycji:</strong> niski rachunek na stacji potrafi łatwo zniknąć przy wyższej składce AC o 1 200 zł/rok albo gorszej odsprzedaży po 5 latach (różnica 10 pkt. proc. na aucie za 130 tys. zł to aż 13 000 zł!).</li>
  <li><strong>Sprawdź scenariusz używanego auta:</strong> przełącz preset na <em>„Używane (~65 tys. zł)”</em> i zobacz, jak drastycznie zmienia się kolejność, gdy pierwsza fala utraty wartości jest już za Tobą.</li>
  <li><strong>Porównaj z pojedynczym punktem zwrotu:</strong> jeśli wahasz się wyłącznie między hybrydą a benzyną, wejdź także do naszego uproszczonego <a href="../hybryda-czy-benzyna-punkt-zwrotu/">kalkulatora hybryda vs benzyna</a>.</li>
  <li><strong>Podstaw własne spalanie z CSV:</strong> masz już auto i eksport CSV z MyToyota, Lexus Link+ lub Volvo Cars? Wgraj plik do <a href="../../">kokpitu MyAutoStats</a>, odczytaj prawdziwe ważone spalanie z całego roku i wpisz je w zakładce edycji założeń.</li>
</ol>
<p>Pamiętaj o jeszcze jednej niepoliczalnej zmiennej: koszt kapitału (kredyt/leasing lub utracony zysk z obligacji). Różnica 40 tys. zł zamrożona na 5 lat w droższym EV czy nowym SUV-ie to przy oprocentowaniu 5–6% rocznie dodatkowe 10–12 tys. zł kosztu alternatywnego. Jeśli finansujesz auto kredytem, ten efekt jeszcze bardziej premiuje tańsze w zakupie auta używane, benzynę lub hybrydę z rynku wtórnego.</p>
<p><strong>Przykładowy rozkład TCO dla nowego kompaktu (15 000 km/rok, 5 lat = 75 000 km):</strong> utrata wartości pochłania ok. 51 300 zł w hybrydzie (przy cenie 135 000 zł i 62% wartości po 5 latach) wobec aż 81 000 zł w EV (162 000 zł, 50% odsprzedaży). Samo paliwo to w tym czasie ok. 24 645 zł dla HEV (5,3 l × 6,20 zł), 33 015 zł dla benzyny (7,1 l) i 14 850 zł dla EV ładowanego średnio po 1,10 zł/kWh. Dopiero połączenie wszystkich trzech kolumn — nie samo spalanie — pokazuje uczciwego zwycięzcę dla Twojego profilu jazdy.</p>

{_AD_SLOT_PL}""",
            "faq": [
                {"q": "Czy w kalkulatorze uwzględniona jest utrata wartości samochodu?", "a": "Tak. Dla każdego z 5 napędów możesz ustawić procent wartości rezydualnej po wybranym okresie posiadania (domyślnie np. 62% po 5 latach dla HEV vs 50% dla EV w presecie nowego kompaktu)."},
                {"q": "Dlaczego elektryk (EV) w kalkulatorze czasem przegrywa z hybrydą lub LPG?", "a": "Przy wysokim koszcie zakupu, szybszej utracie wartości i średniej cenie prądu powyżej 2,00 zł/kWh (ładowanie publiczne DC), niższe koszty serwisu nie zawsze rekompensują droższą energię i deprecjację. Przy ładowaniu w domu z taryfy nocnej EV szybko wychodzi na prowadzenie."},
                {"q": "Czy założenia w kalkulatorze można dostosować do własnych ofert z salonu?", "a": "Tak. Kliknij rozwijany panel „Edytuj założenia per napęd” pod wykresem i wpisz własną cenę zakupu, spodziewaną odsprzedaż, spalanie/kWh oraz roczny koszt serwisu i ubezpieczenia."},
                {"q": "Jakie dodatkowe koszty nie są domyślnie wliczone w model?", "a": "Kalkulator nie zawiera kosztu finansowania (odsetek kredytu/leasingu), ewentualnych stref czystego transportu, parkowania ani zakupu wallboxa. Te pozycje warto dodać samodzielnie przy końcowym porównaniu dwóch faworytów."},
            ],
        },
        "en": {
            "slug": "5-year-car-tco-comparison",
            "card_tag": "5-Year TCO",
            "card_title": "5-Year TCO: HEV vs. Petrol vs. Diesel vs. LPG vs. EV",
            "card_desc": "Compare total cost of ownership across five powertrains including depreciation, fuel/electricity, maintenance, insurance, and annual mileage.",
            "seo_title": "5-Year TCO: HEV, Petrol, Diesel, LPG, EV — MyAutoStats",
            "title": "5-Year Car TCO Calculator: Hybrid (HEV) vs. Petrol vs. Diesel vs. LPG vs. EV",
            "meta_desc": "Compare 5-year car TCO across HEV, petrol, diesel, LPG & EV: purchase price, resale %, fuel/kWh cost, servicing, and insurance.",
            "lead": "Fuel usually accounts for only 25–35% of what a car truly costs you. This calculator puts five powertrains—Hybrid (HEV), Petrol, Diesel, LPG, and Battery Electric (EV)—head-to-head on full total cost of ownership: depreciation + energy + maintenance + insurance.",
            "body_html": f"""{_tco_widget("en")}
<p class="calc-note"><strong>Important note:</strong> starting values inside the “New Compact” and “Used Car” presets are <em>editable reference assumptions</em>, not live dealer quotes or utility tariffs. Open the “Edit assumptions per powertrain” drawer below the chart to enter the exact quotes you are comparing.</p>

{_AD_SLOT_EN}

<h2>1. What Actually Drives 5-Year Total Cost of Ownership?</h2>
<p>Most buyers obsess over the pump price or electricity tariff while overlooking the single biggest expense line in modern car ownership: <strong>depreciation</strong>. Over five years on a new €30,000 compact car, losing 42–50% of purchase value dwarfs almost every other bill.</p>
<p>Our calculator adds four transparent components for every powertrain:</p>
<ul>
  <li><strong>Depreciation:</strong> <code>purchase price − estimated resale value after N years</code>.</li>
  <li><strong>Fuel or electricity cost:</strong> <code>(annual km × years ÷ 100) × real-world consumption × price</code>.</li>
  <li><strong>Routine maintenance &amp; inspections:</strong> oils, filters, brakes, LPG system checks, diesel DPF/AdBlue risk allowances, or lower scheduled EV servicing.</li>
  <li><strong>Insurance &amp; annual fees:</strong> editable combined annual estimate (always check real quotes for the exact trim and powertrain before signing).</li>
</ul>

<h2>2. Strengths &amp; Risks of Each Powertrain</h2>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Powertrain</th>
        <th>Biggest TCO strength</th>
        <th>Biggest TCO risk</th>
        <th>Best-fit driver profile</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>Hybrid (HEV)</strong></td><td>Strong resale retention, low urban burn, long brake life</td><td>Higher sticker price; smaller edge at 130–140 km/h</td><td>City/mixed 10,000–25,000 km/yr without home charging</td></tr>
      <tr><td><strong>Petrol</strong></td><td>Lowest purchase price and smallest cash depreciation</td><td>Highest urban fuel consumption (especially cold autos)</td><td>Low mileage (under 10,000–12,000 km/yr)</td></tr>
      <tr><td><strong>Diesel</strong></td><td>Lowest liquid-fuel burn at high motorway speeds + long range</td><td>Short trips clog DPF/EGR; tightening urban emission zones</td><td>Heavy motorway commuters (25,000–45,000 km/yr)</td></tr>
      <tr><td><strong>LPG</strong></td><td>Cheapest per-km liquid fuel cost in Europe</td><td>Conversion cost on direct-injection engines, extra service, garage restrictions</td><td>High-mileage used cars with port injection</td></tr>
      <tr><td><strong>Electric (EV)</strong></td><td>Very low cost/km on home off-peak charging + minimal routine service</td><td>Higher upfront price, steeper depreciation, costly DC public charging</td><td>Home driveway / solar + daily drives under 200 km</td></tr>
    </tbody>
  </table>
</div>

<h2>3. The EV Wild Card: Home Charging vs. Public DC Fast Chargers</h2>
<p>Nothing swings a 5-year TCO chart faster than an EV driver's blended electricity rate. Assuming a realistic year-round <strong>18 kWh/100 km</strong> (including ~10% AC/DC charging losses):</p>
<ul>
  <li><strong>Home off-peak tariff (~€0.18/kWh):</strong> €3.24 per 100 km — almost three times cheaper than petrol!</li>
  <li><strong>Blended home + occasional road trips (€0.28/kWh):</strong> €5.04 per 100 km.</li>
  <li><strong>Public DC fast chargers only (€0.62/kWh):</strong> €11.16 per 100 km — <em>more expensive</em> than an efficient hybrid burning 5.2 L × €1.65 = €8.58 per 100 km!</li>
</ul>
<p>Slide the <strong>EV blended electricity</strong> control to match your actual home/public charging mix rather than assuming free power.</p>

<h2>4. Four Steps to Run a Fair Comparison</h2>
<ol>
  <li><strong>Test depreciation sensitivity:</strong> a 10 percentage-point resale gap on a €30,000 car equals €3,000—more than three years of fuel savings for many drivers.</li>
  <li><strong>Check the used market preset:</strong> flip to <em>“Used Car (~€15k)”</em> to see how the leaderboard shifts once initial steep depreciation is behind you.</li>
  <li><strong>Zoom into HEV vs. Petrol:</strong> if you are only choosing between those two, try our focused <a href="../hybrid-vs-petrol-break-even-calculator/">Hybrid vs. Petrol break-even calculator</a>.</li>
  <li><strong>Anchor consumption in real CSV data:</strong> load your MyToyota, Lexus Link+, or Volvo Cars CSV into the <a href="../../">MyAutoStats cockpit</a> to read your true weighted consumption, then paste it into the assumptions drawer.</li>
</ol>
<p>Finally, factor in the opportunity cost of cash (or loan APR): borrowing or tying up an extra €10,000 for five years at 5% interest adds roughly €2,500–€2,700 in financing cost that favors lower-upfront petrol, LPG, or used hybrid options.</p>
<h2>5. Worked 5-Year Example (New Compact, 15,000 km/yr = 75,000 km)</h2>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Powertrain</th>
        <th>Depreciation</th>
        <th>5-yr Fuel / Energy</th>
        <th>Service + Ins. (5 yrs)</th>
        <th>Total 5-yr TCO</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><strong>Hybrid (HEV)</strong></td><td>€11,970</td><td>€6,559</td><td>€6,600</td><td><strong>€25,129</strong></td></tr>
      <tr><td><strong>Petrol</strong></td><td>€12,540</td><td>€8,786</td><td>€6,300</td><td><strong>€27,626</strong></td></tr>
      <tr><td><strong>Diesel</strong></td><td>€14,476</td><td>€6,480</td><td>€7,200</td><td><strong>€28,156</strong></td></tr>
      <tr><td><strong>Petrol + LPG</strong></td><td>€13,410</td><td>€5,040</td><td>€6,800</td><td><strong>€25,250</strong></td></tr>
      <tr><td><strong>Electric (EV)</strong></td><td>€18,950</td><td>€3,780</td><td>€6,950</td><td><strong>€29,680</strong></td></tr>
    </tbody>
  </table>
</div>
<p>Notice how informative that single table is: EV energy spending (€3,780 at €0.28/kWh) crushes petrol (€8,786) by more than €5,000, yet in this preset higher sticker depreciation wipes out that entire advantage. Double your annual mileage to 30,000 km/yr on home charging (€0.18/kWh) and the ranking flips completely—making EV the cheapest option by thousands of euros. That is why testing your own mileage, resale estimate, and charging rate inside the calculator above beats generic online rules of thumb.</p>

{_AD_SLOT_EN}""",
            "faq": [
                {"q": "Does this TCO calculator include car depreciation?", "a": "Yes. Each of the five powertrains has its own editable residual-value percentage after the selected ownership period, reflecting how strongly used-market demand varies by drivetrain."},
                {"q": "Why can an EV lose to a hybrid or LPG in some scenarios?", "a": "When an EV carries a large purchase premium, steeper resale drop, and relies mainly on expensive public DC fast chargers (€0.55–€0.75/kWh), lower maintenance may not offset energy and depreciation. With affordable home charging, EVs rapidly move to the top."},
                {"q": "Can I enter my own dealer quotes, fuel prices, and insurance?", "a": "Yes. Expand the “Edit assumptions per powertrain” drawer under the bar chart to customize purchase price, resale %, real-world consumption, maintenance, and annual insurance for every drivetrain."},
                {"q": "What real-world costs are excluded by default?", "a": "Loan/lease interest, home wallbox installation, congestion-charge exemptions, tolls, and parking discounts are excluded so the baseline stays clean. Add them manually when deciding between your final two contenders."},
            ],
        },
    },
    {
        "id": "pump-error",
        "published": "2026-12-24",
        "updated": "2026-12-24",
        "pl": {
            "slug": "realne-spalanie-z-dystrybutora-blad-komputera",
            "card_tag": "Kalibracja",
            "card_title": "Realne spalanie z dystrybutora i błąd komputera",
            "card_desc": "Policz rzeczywiste l/100 km z tankowania pod korek, błąd komputera (%) oraz roczny ukryty koszt paliwa i CO₂.",
            "seo_title": "Kalkulator realnego spalania i błędu komputera — MyAutoStats",
            "title": "Kalkulator realnego spalania z dystrybutora i błędu komputera pokładowego (%)",
            "meta_desc": "Oblicz realne spalanie z dystrybutora, błąd komputera (%), roczny ukryty koszt i emisję CO₂ (benzyna, diesel, LPG).",
            "lead": "Komputer pokładowy w większości samochodów pokazuje o 3–8% mniej niż paragon ze stacji benzynowej. Wpisz przejechany dystans, wlane litry i średnią z deski rozdzielczej, aby sprawdzić prawdziwe spalanie, współczynnik korekty do MyAutoStats oraz roczny koszt paliwa, którego nie widać w aplikacji auta.",
            "body_html": f"""<div class="calc-box" data-calc="pump-error" data-lang="pl">
  <div class="calc-presets">
    <button type="button" class="calc-pill" data-preset-pump="hybrid">Hybryda (720 km / 39,2 L)</button>
    <button type="button" class="calc-pill" data-preset-pump="petrol">Benzyna (600 km / 46,8 L)</button>
    <button type="button" class="calc-pill" data-preset-pump="diesel">Diesel (850 km / 49,0 L)</button>
  </div>
  <div class="calc-grid">
    <label class="calc-field">
      <span class="calc-lbl">Dystans od ostatniego tankowania <strong data-out="dist">720 km</strong></span>
      <input type="range" data-in="dist" min="100" max="1400" step="10" value="720">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Wlane paliwo pod korek <strong data-out="liters">39,2 L</strong></span>
      <input type="range" data-in="liters" min="5" max="90" step="0.1" value="39.2">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Wskazanie komputera pokładowego <strong data-out="comp">5,1 l/100</strong></span>
      <input type="range" data-in="comp" min="2.5" max="16.0" step="0.1" value="5.1">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Cena paliwa <strong data-out="price">6,20 zł/L</strong></span>
      <input type="range" data-in="price" min="2.50" max="9.50" step="0.05" value="6.20">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Roczny przebieg <strong data-out="annual-km">15 000 km</strong></span>
      <input type="range" data-in="annual-km" min="3000" max="50000" step="500" value="15000">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Rodzaj paliwa (CO₂)</span>
      <select class="f-inp" data-in="fuel-type">
        <option value="petrol">Pb95 / E10 (2,31 kg/L)</option>
        <option value="diesel">Diesel (2,68 kg/L)</option>
        <option value="lpg">LPG (1,61 kg/L)</option>
      </select>
    </label>
  </div>
  <div class="calc-res-grid">
    <div class="calc-res-card">
      <span class="calc-res-lbl">Realne spalanie (dystrybutor)</span>
      <span class="calc-res-val" data-res="real">5,44 l/100</span>
      <span class="calc-res-sub" data-res="co2-sub">126 g CO₂/km · korekta 1,068</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Błąd komputera</span>
      <span class="calc-res-val" data-res="err" style="color:var(--accent)">+6,8%</span>
      <span class="calc-res-sub" data-res="diff-sub">+0,34 l/100 km</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Ukryty koszt / rok</span>
      <span class="calc-res-val" data-res="extra-cost">+320 zł</span>
      <span class="calc-res-sub" data-res="extra-liters">+52 L / rok względem kompa</span>
    </div>
  </div>
  <div class="calc-verdict mid" data-res="verdict">Typowy optymizm komputera pokładowego</div>
</div>
<p class="calc-note"><strong>Wskazówka:</strong> w kokpicie <a href="../../">MyAutoStats</a> działa już wbudowana zakładka <em>Tankowania</em>, która zapisuje paragony lokalnie w przeglądarce i jednym kliknięciem skaluje wszystkie wykresy CSV wyliczonym współczynnikiem korekty.</p>

{_AD_SLOT_PL}

<h2>1. Jak poprawnie policzyć błąd komputera pokładowego?</h2>
<p>Aby pomiar z dystrybutora był miarodajny, nie wystarczy jedno przypadkowe tankowanie do pierwszego odbicia pistoletu. Najlepiej zatankować do pierwszego odbicia na tej samej stacji (najlepiej przy tym samym dystrybutorze), wyzerować licznik przebiegu dziennego (Trip A/B), wyjeździć co najmniej 400–600 km i ponownie zatankować do pierwszego odbicia.</p>
<ul>
  <li><strong>Realne spalanie (l/100 km):</strong> <code>(wlana ilość litrów / dystans w km) × 100</code>.</li>
  <li><strong>Błąd procentowy komputera (%):</strong> <code>(realne − komputer) / komputer × 100</code>. Wartość dodatnia (np. <code>+5,8%</code>) oznacza, że komputer zaniża realne spalanie.</li>
  <li><strong>Współczynnik kalibracji:</strong> <code>realne / komputer</code> (np. <code>1,058</code>), który można zastosować do wszystkich historycznych logów CSV.</li>
</ul>

<h2>2. Skąd biorą się różnice między deską rozdzielczą a stacją?</h2>
<p>Komputer auta nie mierzy objętości paliwa fizycznym przepływomierzem jak dystrybutor na stacji. Oblicza je na podstawie czasu otwarcia wtryskiwaczy i mapy ciśnienia na listwie paliwowej, a następnie przelicza przez impulsy z kół. Na wynik wpływają: <strong>różna średnica i zużycie bieżnika opon</strong>, <strong>rozbieżność temperatury paliwa</strong>, <strong>praca silnika na postoju</strong> (szczególnie zimą) oraz <strong>celowa tolerancja kalibracyjna producenta</strong>.</p>
<p>Więcej o pomiarach z realnych aut przeczytasz w naszej analizie <a href="../../analizy/komputer-pokladowy-vs-dystrybutor-blad-spalania/">komputer pokładowy vs dystrybutor — skąd bierze się błąd 3–8%</a>.</p>

<h2>3. Tabela: ile kosztuje błąd komputera pokładowego rocznie?</h2>
<p>Przy średnim spalaniu realnym ok. <strong>5,5–7,5 l/100 km</strong> i cenie paliwa <strong>6,20 zł/L</strong> nawet pozornie drobna rozbieżność +5% zamienia się w realne pieniądze i brakujące litry w budżecie domowym:</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Błąd komputera</th><th>Przy 10 000 km/rok (5,5 l/100)</th><th>Przy 15 000 km/rok (6,5 l/100)</th><th>Przy 25 000 km/rok (7,5 l/100)</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>+2%</strong> (bardzo dobry)</td><td>+11 L (+67 zł)</td><td>+19 L (+119 zł)</td><td>+37 L (+228 zł)</td></tr>
      <tr><td><strong>+5%</strong> (typowy)</td><td>+26 L (+162 zł)</td><td>+46 L (+288 zł)</td><td>+89 L (+554 zł)</td></tr>
      <tr><td><strong>+8%</strong> (duży optymizm)</td><td>+41 L (+253 zł)</td><td>+72 L (+448 zł)</td><td>+139 L (+861 zł)</td></tr>
    </tbody>
  </table>
</div>
<p>Na przykład dla kierowcy Toyoty Corolli Hybrid robiącego 15 000 km rocznie różnica między 5,1 l/100 km na ekranie a 5,44 l/100 km przy dystrybutorze oznacza <strong>51 dodatkowych litrów benzyny rocznie (~316 zł)</strong> oraz realną emisję wyższą o ponad <strong>118 kg CO₂</strong>.</p>

<h2>4. Emisja CO₂ — dlaczego z dystrybutora jest bardziej uczciwa?</h2>
<p>Spalenie każdego litra paliwa generuje stałą ilość dwutlenku węgla wynikającą z chemii spalania: <strong>ok. 2,31 kg CO₂/L dla benzyny (Pb95/E10)</strong>, <strong>2,68 kg CO₂/L dla oleju napędowego</strong> oraz <strong>1,61 kg CO₂/L dla LPG</strong>. Jeśli komputer zaniża zużycie o 6%, to proporcjonalnie zaniża również Twój rzeczywisty ślad węglowy na kilometr.</p>

{_AD_SLOT_PL}""",
            "faq": [
                {"q": "Jaki błąd komputera pokładowego jest normalny?", "a": "W większości współczesnych aut benzynowych, hybrydowych i diesli różnica wynosi od +2% do +7% (komputer pokazuje mniej niż dystrybutor). Powyżej 8–10% warto sprawdzić powtarzalność odbicia pistoletu i rozmiar kół."},
                {"q": "Czy jedno tankowanie wystarczy do kalibracji?", "a": "Nie — piana w zbiorniku i różne nachylenie podjazdu przy dystrybutorze potrafią przekłamać pojedynczy pomiar o 1–2 litry. Najlepiej uśrednić co najmniej 3–5 kolejnych tankowań do pełna."},
                {"q": "Czy błąd zmienia się między latem a zimą?", "a": "Zwykle jest zbliżony procentowo, choć na krótkich zimowych odcinkach i przy częstym postoju z włączonym silnikiem część aut zaniża spalanie nieco mocniej."},
                {"q": "Jak zapisać tę korektę w MyAutoStats?", "a": "Przejdź do zakładki Tankowania w kokpicie CSV, dodaj swoje paragony (lub wpisz ręczny % korekty) i włącz opcję „Stosuj korektę spalania globalnie na wszystkich wykresach”."},
            ],
        },
        "en": {
            "slug": "real-fuel-consumption-pump-vs-dashboard-error",
            "card_tag": "Calibration",
            "card_title": "Real Fuel Use & On-Board Computer Error (%)",
            "card_desc": "Calculate true tank-to-tank l/100 km, dashboard optimism (%), hidden annual fuel spend, and real CO₂ per km.",
            "seo_title": "Pump vs. Computer Error Calculator — MyAutoStats",
            "title": "Real Fuel Consumption Calculator: Pump vs. On-Board Computer Error (%)",
            "meta_desc": "Compare pump receipts vs. dashboard MPG: exact error (%), hidden annual fuel cost, calibration factor, and real CO₂ g/km.",
            "lead": "Most trip computers read 3–8% more optimistic than the actual fuel pump. Enter your distance driven, litres filled to full, and dashboard reading to compute true consumption, your MyAutoStats calibration factor, and the real CO₂ and annual fuel cost hiding behind that gap.",
            "body_html": f"""<div class="calc-box" data-calc="pump-error" data-lang="en">
  <div class="calc-presets">
    <button type="button" class="calc-pill" data-preset-pump="hybrid">Hybrid (720 km / 39.2 L)</button>
    <button type="button" class="calc-pill" data-preset-pump="petrol">Petrol (600 km / 46.8 L)</button>
    <button type="button" class="calc-pill" data-preset-pump="diesel">Diesel (850 km / 49.0 L)</button>
  </div>
  <div class="calc-grid">
    <label class="calc-field">
      <span class="calc-lbl">Distance since last fill-up <strong data-out="dist">720 km</strong></span>
      <input type="range" data-in="dist" min="100" max="1400" step="10" value="720">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Fuel filled to full tank <strong data-out="liters">39.2 L</strong></span>
      <input type="range" data-in="liters" min="5" max="90" step="0.1" value="39.2">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Dashboard average <strong data-out="comp">5.1 l/100</strong></span>
      <input type="range" data-in="comp" min="2.5" max="16.0" step="0.1" value="5.1">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Fuel price <strong data-out="price">€1.65/L</strong></span>
      <input type="range" data-in="price" min="0.70" max="2.60" step="0.05" value="1.65">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Annual mileage <strong data-out="annual-km">15,000 km</strong></span>
      <input type="range" data-in="annual-km" min="3000" max="50000" step="500" value="15000">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Fuel type (CO₂)</span>
      <select class="f-inp" data-in="fuel-type">
        <option value="petrol">Petrol / E10 (2.31 kg/L)</option>
        <option value="diesel">Diesel (2.68 kg/L)</option>
        <option value="lpg">LPG (1.61 kg/L)</option>
      </select>
    </label>
  </div>
  <div class="calc-res-grid">
    <div class="calc-res-card">
      <span class="calc-res-lbl">Real consumption (pump)</span>
      <span class="calc-res-val" data-res="real">5.44 l/100</span>
      <span class="calc-res-sub" data-res="co2-sub">126 g CO₂/km · factor 1.068</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Computer drift</span>
      <span class="calc-res-val" data-res="err" style="color:var(--accent)">+6.8%</span>
      <span class="calc-res-sub" data-res="diff-sub">+0.34 l/100 km</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Hidden cost / yr</span>
      <span class="calc-res-val" data-res="extra-cost">+€85</span>
      <span class="calc-res-sub" data-res="extra-liters">+52 L / yr vs dashboard</span>
    </div>
  </div>
  <div class="calc-verdict mid" data-res="verdict">Typical dashboard optimism</div>
</div>
<p class="calc-note"><strong>Pro tip:</strong> the <a href="../../">MyAutoStats cockpit</a> includes a local <em>Fuel Log</em> tab that saves fill-ups inside browser <code>IndexedDB</code> and applies your measured pump correction across every chart and trip automatically.</p>

{_AD_SLOT_EN}

<h2>1. Exact Formulas for Tank-to-Tank Calibration</h2>
<p>Single fill-ups suffer from pump-cutoff variance, so average at least 3–5 full-to-full refills at the same stop height for solid precision:</p>
<ul>
  <li><strong>Real consumption (l/100 km):</strong> <code>(litres filled / distance km) × 100</code>.</li>
  <li><strong>Computer error (%):</strong> <code>(real − dashboard) / dashboard × 100</code>. Positive values indicate under-reporting.</li>
  <li><strong>Calibration multiplier:</strong> <code>real / dashboard</code> (for example, <code>1.058</code> for +5.8%).</li>
</ul>

<h2>2. Why Do Trip Computers Drift by 3–8%?</h2>
<p>Your car does not use a turbine flowmeter. Instead, the ECU estimates fuel burned from injector pulse width and rail pressure, paired with wheel-speed odometer ticks. Tire wear, non-OEM wheel diameters, fuel temperature, and winter idling all introduce small biases—explained in detail in <a href="../../insights/on-board-computer-vs-fuel-pump-mpg-accuracy/">on-board computer vs. fuel pump accuracy</a>.</p>

<h2>3. Annual Hidden Cost of Dashboard Optimism (Worked Table)</h2>
<p>At <strong>€1.65/L</strong>, even a typical 5% under-report hides real litres and cash over a full year of driving:</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Computer error</th><th>10,000 km/yr (5.5 l/100)</th><th>15,000 km/yr (6.5 l/100)</th><th>25,000 km/yr (7.5 l/100)</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>+2%</strong> (very accurate)</td><td>+11 L (+€18)</td><td>+19 L (+€32)</td><td>+37 L (+€61)</td></tr>
      <tr><td><strong>+5%</strong> (typical)</td><td>+26 L (+€43)</td><td>+46 L (+€77)</td><td>+89 L (+€147)</td></tr>
      <tr><td><strong>+8%</strong> (optimistic)</td><td>+41 L (+€67)</td><td>+72 L (+€119)</td><td>+139 L (+€229)</td></tr>
    </tbody>
  </table>
</div>
<p>Multiply those numbers over a 5-year ownership window and a “minor” +5% offset adds up to <strong>€380–€735</strong> in fuel that never showed up in the car app—plus over 100 kg of extra CO₂ every year. Tracking full-to-full pump fills locally is the fastest way to keep TCO comparisons honest.</p>

<h2>4. Real CO₂ Emissions Follow Actual Litres Burned</h2>
<p>Every litre burned yields fixed stoichiometry: <strong>~2.31 kg CO₂/L for petrol/E10</strong>, <strong>2.68 kg/L for diesel</strong>, and <strong>1.61 kg/L for LPG</strong>. If a dashboard under-reports fuel by 6%, its implied CO₂ per km is understated by the same 6%.</p>

{_AD_SLOT_EN}""",
            "faq": [
                {"q": "What dashboard error is considered normal?", "a": "Most modern cars read 2% to 7% lower than actual pump volume. Drift beyond 8–10% warrants checking pump shut-off consistency and tire circumference."},
                {"q": "Is one tank-to-tank fill enough?", "a": "Not reliably. Foam and pump slope can swing a single tank by 1–2 litres. Average 3–5 consecutive full refills for a trustworthy multiplier."},
                {"q": "Does the error change in winter?", "a": "Percentage drift typically stays similar, though frequent idling and cold enrichment can slightly increase under-reporting on short trips."},
                {"q": "How do I apply this inside MyAutoStats?", "a": "Open the Fuel Log tab inside the CSV cockpit, log your fill-ups (or enter a manual % override), and toggle “Apply calibration factor to all cockpit charts”."},
            ],
        },
    },
    {
        "id": "winter-short",
        "published": "2026-12-24",
        "updated": "2026-12-24",
        "pl": {
            "slug": "ile-kosztuje-zima-i-krotkie-trasy-kalkulator",
            "card_tag": "Zima i trasy",
            "card_title": "Ile kosztuje Cię zima i krótkie odcinki?",
            "card_desc": "Sprawdź, ile dodatkowych litrów i złotych rocznie zabierają chłodne miesiące (XI–III) oraz dojazdy poniżej 3 km.",
            "seo_title": "Kalkulator: ile kosztuje zima i krótkie trasy? — MyAutoStats",
            "title": "Kalkulator: ile naprawdę kosztują Cię zima i krótkie odcinki (&lt; 3 km)?",
            "meta_desc": "Policz roczny i 5-letni koszt dodatkowego paliwa z powodu sezonu chłodnego (XI–III) oraz krótkich tras na zimnym silniku. Na bazie realnej telemetrii CSV.",
            "lead": "Katalogowe spalanie zakłada ciepły silnik i umiarkowaną temperaturę. W praktyce pięć chłodnych miesięcy (XI–III) i krótkie podjazdy pod sklep czy przedszkole potrafią podnieść rachunek o kilkaset do ponad tysiąca złotych rocznie. Ustaw swój udział zimy i krótkich odcinków poniżej, aby zobaczyć realny koszt.",
            "body_html": f"""<div class="calc-box" data-calc="winter-short" data-lang="pl">
  <div class="calc-presets">
    <button type="button" class="calc-pill" data-preset-ws="corolla">Corolla Hybrid (mix)</button>
    <button type="button" class="calc-pill" data-preset-ws="city">Głównie miasto i krótkie</button>
    <button type="button" class="calc-pill" data-preset-ws="highway">Głównie trasa</button>
  </div>
  <div class="calc-grid">
    <label class="calc-field">
      <span class="calc-lbl">Roczny przebieg <strong data-out="km">15 000 km</strong></span>
      <input type="range" data-in="km" min="3000" max="45000" step="500" value="15000">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Spalanie bazowe (ciepłe trasy) <strong data-out="base">4,6 l/100</strong></span>
      <input type="range" data-in="base" min="3.0" max="12.0" step="0.1" value="4.6">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Cena paliwa <strong data-out="price">6,20 zł/L</strong></span>
      <input type="range" data-in="price" min="3.00" max="9.50" step="0.05" value="6.20">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Udział dystansu zimą (XI–III) <strong data-out="winter-share">40%</strong></span>
      <input type="range" data-in="winter-share" min="0" max="70" step="2" value="40">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Dopłata zimowa (%) <strong data-out="winter-pen">+16%</strong></span>
      <input type="range" data-in="winter-pen" min="0" max="40" step="1" value="16">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Udział krótkich tras (&lt; 3 km) <strong data-out="short-share">15%</strong></span>
      <input type="range" data-in="short-share" min="0" max="60" step="2" value="15">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Dopłata krótkich tras (%) <strong data-out="short-pen">+60%</strong></span>
      <input type="range" data-in="short-pen" min="0" max="120" step="5" value="60">
    </label>
  </div>
  <div class="calc-res-grid">
    <div class="calc-res-card">
      <span class="calc-res-lbl">Efektywne spalanie roczne</span>
      <span class="calc-res-val" data-res="eff-fuel">5,32 l/100</span>
      <span class="calc-res-sub" data-res="delta-sub">+0,72 l/100 ponad ciepłe trasy</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Dodatkowy koszt / rok</span>
      <span class="calc-res-val" data-res="extra-cost" style="color:var(--accent)">+671 zł</span>
      <span class="calc-res-sub" data-res="extra-split">zima +274 zł · krótkie +397 zł</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Koszt w 5 lat</span>
      <span class="calc-res-val" data-res="five-yr">+3 356 zł</span>
      <span class="calc-res-sub" data-res="liters-sub">+108 L / rok dodatkowo</span>
    </div>
  </div>
  <div class="calc-verdict mid" data-res="verdict">Sprawdź wpływ zimy i krótkich odcinków na Twój budżet</div>
</div>
<p class="calc-note"><strong>Źródło presetów:</strong> wartości startowe (+16% zimą i duży skok na odcinkach &lt; 2–3 km) opierają się na naszych 18-miesięcznych pomiarach CSV — zobacz <a href="../../analizy/spalanie-hybrydy-zima-vs-lato/">raport zima vs lato</a> oraz <a href="../../analizy/krotkie-trasy-zimny-silnik-spalanie-hybrydy/">analizę krótkich tras</a>.</p>

{_AD_SLOT_PL}

<h2>1. Dlaczego zima i krótkie trasy kumulują się?</h2>
<p>Na długiej trasie 100 km silnik spalinowy nagrzewa się w pierwszych 5–8 minutach, a potem pracuje w optymalnej temperaturze. Na krótkim odcinku 1,5–2,5 km <strong>cały przejazd odbywa się w fazie nagrzewania</strong> (wzbogacona mieszanka, gęstszy olej, ogrzewanie kabiny). W hybrydach dochodzi do tego uruchamianie silnika wyłącznie po to, żeby utrzymać temperaturę katalizatora i kabiny.</p>

<h2>2. Przykładowa tabela dopłat rocznych (Pb95 = 6,20 zł/L)</h2>
<p>Poniższe zestawienie porównuje trzy typowe profile użytkowania dla spalania bazowego <strong>4,6–5,4 l/100 km</strong> na ciepłych trasach (bez jazdy autostradowej 140 km/h):</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Profil jazdy (15 000 km/rok)</th><th>Baza (lato)</th><th>Efektywna średnia</th><th>Dopłata / rok</th><th>Dopłata / 5 lat</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Głównie trasa</strong> (38% zima +12%, 5% krótkie)</td><td>5,4 l/100</td><td>5,78 l/100</td><td>+357 zł</td><td>+1 787 zł</td></tr>
      <tr><td><strong>Mieszany (Corolla)</strong> (40% zima +16%, 15% krótkie)</td><td>4,6 l/100</td><td>5,32 l/100</td><td>+671 zł</td><td>+3 356 zł</td></tr>
      <tr><td><strong>Miasto i krótkie</strong> (42% zima +20%, 35% krótkie)</td><td>5,0 l/100</td><td>6,79 l/100</td><td>+1 662 zł</td><td>+8 312 zł</td></tr>
    </tbody>
  </table>
</div>
<p>Widać wyraźnie, że <strong>sam klimat nie rujnuje budżetu</strong> — największe spustoszenie robi połączenie mrozu z bardzo krótkimi dojazdami poniżej 3 km, które w miejskim profilu potrafią dołożyć ponad <strong>1 660 zł rocznie</strong> względem katalogowego spalania.</p>

<h2>3. Jak realnie ograniczyć ten rachunek bez rezygnowania z ogrzewania?</h2>
<ul>
  <li><strong>Łącz drobne sprawy w jedną pętlę:</strong> zamiast 3 osobnych wyjazdów po 2 km w odstępie godziny, zrób jedną pętlę na rozgrzanym silniku.</li>
  <li><strong>Używaj ogrzewania foteli i kierownicy zamiast wysokiego nawiewu:</strong> szczególnie na pierwszych 5 minutach jazdy w mrozie.</li>
  <li><strong>Pilnuj ciśnienia w oponach po spadku temperatury:</strong> każde −10°C obniża ciśnienie o ok. 0,1 bara, co zwiększa opory toczenia.</li>
</ul>
<p>Chcesz zobaczyć dokładnie, jaki procent Twoich jazd stanowią krótkie odcinki i jak różni się sezon ciepły od chłodnego? Wrzuć swój plik CSV do <a href="../../">kokpitu MyAutoStats</a> — gotowy podział zobaczysz w 1 sekundę, 100% lokalnie.</p>

{_AD_SLOT_PL}""",
            "faq": [
                {"q": "Dlaczego dopłata zimowa w kalkulatorze startuje od +16%?", "a": "To dokładnie zmierzona różnica z 18 miesięcy logów MyToyota CSV (714 przejazdów) między sezonem chłodnym (XI–III) a ciepłym (IV–X) w Toyocie Corolli Hybrid."},
                {"q": "Czy w klasycznej benzynie i dieslu kara na krótkich trasach jest podobna?", "a": "Tak — na zimnym silniku poniżej 3 km spada sprawność każdego silnika spalinowego. W dieslach krótkie trasy dodatkowo obciążają filtr DPF."},
                {"q": "Czy zmiana opon na zimowe odpowiada za cały wzrost spalania?", "a": "Nie — same opony zimowe to zazwyczaj +0,15–0,4 l/100 km. Resztę generuje chłodne powietrze, ogrzewanie kabiny i dłuższa faza nagrzewania silnika."},
                {"q": "Jak sprawdzić mój realny podział zima/lato?", "a": "Otwórz kokpit MyAutoStats i wgraj swój eksport CSV (MyToyota, Lexus Link+, Volvo Cars lub dowolny plik przez Universal CSV Mapper) — na zakładce Przegląd zobaczysz osobne kafelki dla sezonu ciepłego i chłodnego."},
            ],
        },
        "en": {
            "slug": "winter-and-short-trips-fuel-cost-calculator",
            "card_tag": "Winter & Short",
            "card_title": "How Much Do Winter & Short Trips Cost You?",
            "card_desc": "Estimate extra annual litres and euros burned by cold months (Nov–Mar) and short cold-start drives under 3 km.",
            "seo_title": "Winter & Short Trips Fuel Cost Calculator — MyAutoStats",
            "title": "Calculator: How Much Do Winter & Short Trips (&lt; 3 km) Really Cost You?",
            "meta_desc": "Calculate the annual and 5-year fuel penalty from cold winter months (Nov–Mar) and short cold-engine trips using real telemetry presets.",
            "lead": "Official test cycles assume warm engines and mild weather. In real life, five cold months (Nov–Mar) plus short school and errand hops under 3 km silently add hundreds of euros to your yearly fuel bill. Adjust your mix below to measure the exact penalty.",
            "body_html": f"""<div class="calc-box" data-calc="winter-short" data-lang="en">
  <div class="calc-presets">
    <button type="button" class="calc-pill" data-preset-ws="corolla">Corolla Hybrid (mixed)</button>
    <button type="button" class="calc-pill" data-preset-ws="city">Heavy city &amp; short hops</button>
    <button type="button" class="calc-pill" data-preset-ws="highway">Mostly highway</button>
  </div>
  <div class="calc-grid">
    <label class="calc-field">
      <span class="calc-lbl">Annual distance <strong data-out="km">15,000 km</strong></span>
      <input type="range" data-in="km" min="3000" max="45000" step="500" value="15000">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Warm baseline fuel use <strong data-out="base">4.6 l/100</strong></span>
      <input type="range" data-in="base" min="3.0" max="12.0" step="0.1" value="4.6">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Fuel price <strong data-out="price">€1.65/L</strong></span>
      <input type="range" data-in="price" min="0.80" max="2.60" step="0.05" value="1.65">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Winter share (Nov–Mar) <strong data-out="winter-share">40%</strong></span>
      <input type="range" data-in="winter-share" min="0" max="70" step="2" value="40">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Winter penalty (%) <strong data-out="winter-pen">+16%</strong></span>
      <input type="range" data-in="winter-pen" min="0" max="40" step="1" value="16">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Short-trip share (&lt; 3 km) <strong data-out="short-share">15%</strong></span>
      <input type="range" data-in="short-share" min="0" max="60" step="2" value="15">
    </label>
    <label class="calc-field">
      <span class="calc-lbl">Short-trip penalty (%) <strong data-out="short-pen">+60%</strong></span>
      <input type="range" data-in="short-pen" min="0" max="120" step="5" value="60">
    </label>
  </div>
  <div class="calc-res-grid">
    <div class="calc-res-card">
      <span class="calc-res-lbl">Effective annual average</span>
      <span class="calc-res-val" data-res="eff-fuel">5.32 l/100</span>
      <span class="calc-res-sub" data-res="delta-sub">+0.72 l/100 over warm cruising</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Extra cost / yr</span>
      <span class="calc-res-val" data-res="extra-cost" style="color:var(--accent)">+€179</span>
      <span class="calc-res-sub" data-res="extra-split">winter +€73 · short +€106</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">5-year impact</span>
      <span class="calc-res-val" data-res="five-yr">+€893</span>
      <span class="calc-res-sub" data-res="liters-sub">+108 L / yr extra</span>
    </div>
  </div>
  <div class="calc-verdict mid" data-res="verdict">Measure how cold weather and short trips affect your fuel budget</div>
</div>
<p class="calc-note"><strong>Preset source:</strong> default values (+16% winter penalty and steep short-trip surge) draw from our 18-month CSV telemetry studies — see <a href="../../insights/hybrid-winter-vs-summer-fuel-consumption/">winter vs. summer</a> and <a href="../../insights/short-trips-cold-engine-hybrid-mpg/">short-trip cold-engine analysis</a>.</p>

{_AD_SLOT_EN}

<h2>1. Why Cold Weather and Short Drives Compound Each Other</h2>
<p>On a 100 km trip, warm-up lasts only the first few minutes. On a 2 km school run, <strong>100% of the trip happens on a cold engine</strong> with enriched fuel mixtures, thicker oil, and cabin heating demand. Hybrids also fire the petrol engine just to protect catalyst and cabin heat.</p>

<h2>2. Annual Penalty Comparison Table (€1.65/L)</h2>
<p>Notice how cold months alone add a modest penalty, whereas combining cold starts with a high share of sub-3 km drives dramatically inflates annual fuel spend (15,000 km/yr):</p>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr><th>Driving profile (15,000 km/yr)</th><th>Warm baseline</th><th>Effective average</th><th>Extra / yr</th><th>Extra / 5 yrs</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Mostly highway</strong> (38% winter +12%, 5% short)</td><td>5.4 l/100</td><td>5.78 l/100</td><td>+€95</td><td>+€476</td></tr>
      <tr><td><strong>Mixed (Corolla)</strong> (40% winter +16%, 15% short)</td><td>4.6 l/100</td><td>5.32 l/100</td><td>+€179</td><td>+€893</td></tr>
      <tr><td><strong>Heavy city &amp; short hops</strong> (42% winter +20%, 35% short)</td><td>5.0 l/100</td><td>6.79 l/100</td><td>+€442</td><td>+€2,212</td></tr>
    </tbody>
  </table>
</div>
<p>For a city-heavy driver, the gap between warm cruising and short winter commutes quietly reaches <strong>over €2,200 across five years</strong>—roughly the same order of magnitude as a whole set of tires, insurance, and annual servicing combined.</p>

<h2>3. Practical Ways to Cut the Penalty</h2>
<ul>
  <li><strong>Chain errands into one warm loop:</strong> combine three separate 2 km trips into a single warm drive whenever convenient.</li>
  <li><strong>Prefer heated seats over blasting cabin heat</strong> during the first five minutes on frosty mornings.</li>
  <li><strong>Top up tire pressure when temperatures drop:</strong> roughly 0.1 bar is lost per 10°C drop, raising rolling resistance.</li>
</ul>
<p>Want your own exact warm-vs-cold split and short-trip share? Drop your CSV into the <a href="../../">MyAutoStats cockpit</a> — 100% local in your browser.</p>

{_AD_SLOT_EN}""",
            "faq": [
                {"q": "Why does the winter penalty preset default to +16%?", "a": "That matches the measured gap across 18 months of MyToyota CSV logs (714 trips) between cold months (Nov–Mar) and warm months (Apr–Oct) in a Corolla Hybrid."},
                {"q": "Do petrol and diesel cars face similar short-trip penalties?", "a": "Yes — every combustion engine burns substantially more fuel per km during cold warm-up under 3 km, and diesels additionally face DPF soot stress on short hops."},
                {"q": "Are winter tires responsible for all the extra fuel?", "a": "No — winter tires alone usually add 0.15–0.4 l/100 km. Dense cold air, cabin heating, and longer warm-up cycles account for most of the remaining surge."},
                {"q": "How can I check my own warm vs. cold split?", "a": "Open the MyAutoStats cockpit and drop your CSV (MyToyota, Lexus Link+, Volvo Cars, or any file via Universal CSV Mapper) to see separate warm and cold season cards immediately."},
            ],
        },
    },
])
