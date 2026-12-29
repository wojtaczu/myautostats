"""Bilingual Original Telemetry Research Reports (Information Gain + E-E-A-T) & Privacy pages for MyAutoStats."""

from content.articles_expansion import EXPANSION_ARTICLES
from content.articles_data_act import DATA_ACT_ARTICLES
from content.articles_multibrand import MULTIBRAND_ARTICLES, BRANDS_PAGES
from content.articles_business import BUSINESS_ARTICLES
from content.guide import GUIDE_PAGES

BLOG_TAGS = {
    "toyota-corolla-hybrid": {
        "pl": {"slug": "toyota-corolla-hybrid", "label": "Toyota Corolla Hybrid"},
        "en": {"slug": "toyota-corolla-hybrid", "label": "Toyota Corolla Hybrid"},
    },
    "mytoyota-csv": {
        "pl": {"slug": "mytoyota-csv", "label": "MyToyota CSV"},
        "en": {"slug": "mytoyota-csv", "label": "MyToyota CSV"},
    },
    "spalanie-hybrydy": {
        "pl": {"slug": "spalanie-hybrydy", "label": "Spalanie hybrydy"},
        "en": {"slug": "hybrid-fuel-economy", "label": "Hybrid Fuel Economy"},
    },
    "zima": {
        "pl": {"slug": "zima-i-pogoda", "label": "Zima i pogoda"},
        "en": {"slug": "winter-driving", "label": "Winter Driving"},
    },
    "krotkie-trasy": {
        "pl": {"slug": "krotkie-trasy", "label": "Krótkie trasy"},
        "en": {"slug": "short-trips", "label": "Short Trips"},
    },
    "poradnik-csv": {
        "pl": {"slug": "poradnik-csv", "label": "Poradnik CSV"},
        "en": {"slug": "csv-guide", "label": "CSV Guide"},
    },
    "autostrada": {
        "pl": {"slug": "autostrada-i-trasy", "label": "Autostrada i trasy"},
        "en": {"slug": "highway-driving", "label": "Highway & Motorway"},
    },
    "koszty-paliwa": {
        "pl": {"slug": "koszty-paliwa", "label": "Koszty paliwa"},
        "en": {"slug": "fuel-costs", "label": "Fuel Costs"},
    },
    "jazda-w-gorach": {
        "pl": {"slug": "gory-i-bieg-b", "label": "Góry i bieg B"},
        "en": {"slug": "mountains-and-b-mode", "label": "Mountains & Gear B"},
    },
    "eu-data-act": {
        "pl": {"slug": "eu-data-act", "label": "EU Data Act"},
        "en": {"slug": "eu-data-act", "label": "EU Data Act"},
    },
}

ARTICLES = BUSINESS_ARTICLES + MULTIBRAND_ARTICLES + DATA_ACT_ARTICLES + EXPANSION_ARTICLES + [
    {
        "id": "hybrid-vs-petrol-real-fuel-cost-break-even",
        "is_csv_study": True,
        "published": "2026-12-17",
        "updated": "2026-12-20",
        "temporal_coverage": "2025-12/2026-11",
        "tags": ["koszty-paliwa", "spalanie-hybrydy", "autostrada", "krotkie-trasy"],
        "pl": {
            "slug": "hybryda-czy-benzyna-realne-koszty-paliwa-punkt-zwrotu",
            "tag": "Hybryda vs benzyna",
            "read_time": "7 min czytania",
            "sample_label": "Dane z jazdy: <strong>527 realnych tras z roku (10 129 km)</strong> · Porównanie: <strong>zwykła hybryda vs benzyna z automatem · 3 style jazdy</strong>",
            "seo_title": "Hybryda czy benzyna? Zwrot kosztów — MyAutoStats",
            "title": "Hybryda czy benzyna? Realne koszty paliwa i punkt zwrotu po 10, 15 i 25 tys. km",
            "meta_desc": "Hybryda czy benzyna? Proste wyliczenia z roku jazdy + kalkulator zwrotu: ile realnie oszczędzasz w mieście, w trasie mieszanej i na autostradzie.",
            "lead": "W internecie często można przeczytać, że hybryda pali po prostu 3 litry mniej od benzyny. W życiu tak to nie działa — wszystko zależy od tego, gdzie jeździsz. W mieście różnica bywa duża (ok. 2,5 l/100 km), a na trasie szybkiego ruchu spada w okolice litra. Niżej rozpisuję na prostych liczbach z mojego roku jazdy hybrydą, ile realnie zostaje w kieszeni przy 10, 15 i 25 tys. km rocznie — plus możesz sprawdzić swój przypadek w kalkulatorze.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">W mieście hybryda pali mniej o</span>
    <span class="rkpi-val" style="color:var(--grn)">−2,5 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">hybryda 6,0 vs benzyna 8,5 l · zwrot 10 tys. zł po ~65 tys. km</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">W jeździe mieszanej mniej o</span>
    <span class="rkpi-val" style="color:var(--accent)">−1,6 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">hybryda 5,4 vs benzyna 7,0 l · zwrot 10 tys. zł po ~101 tys. km</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Na trasach szybkich mniej o</span>
    <span class="rkpi-val" style="color:var(--gold)">−1,1 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">hybryda 5,5 vs benzyna 6,6 l · zwrot 10 tys. zł po ~147 tys. km</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Oszczędność przy 15 tys. km/rok</span>
    <span class="rkpi-val" style="color:var(--grn)">1 023–2 325 <small style="font-size:14px">zł</small></span>
    <span class="rkpi-sub">trasa: 1 023 zł · miasto: 2 325 zł (6,20 zł/l)</span>
  </div>
</div>
<p><small style="color:var(--mu)">Spalanie hybrydy pochodzi z mojego roku jazdy Toyotą Corollą Hybrid (z zapasem +5% na realne tankowanie), a spalanie benzyny to typowe wyniki podobnego auta z automatem — szczegóły założeń znajdziesz w ramce na końcu artykułu.</small></p>

<div class="key-findings">
  <div class="key-findings-title">Najważniejsze wnioski w skrócie</div>
  <ul>
    <li><strong>Liczy się to, gdzie jeździsz, nie tylko ile:</strong> kierowca robiący 15 000 km głównie po mieście oszczędzi na paliwie ok. <strong>2 325 zł rocznie</strong> (10 000 zł dopłaty zwróci się w <strong>4,3 roku</strong>). Ktoś, kto robi aż 25 000 km głównie po ekspresówkach, oszczędzi mniej — ok. <strong>1 705 zł rocznie</strong> (zwrot 10 000 zł potrwa <strong>5,9 roku</strong>).</li>
    <li><strong>Nie porównuj hybrydy z manualem:</strong> zwykła hybryda (taka bez ładowania z gniazdka) zawsze ma automat w standardzie. Gdy zestawisz ją z benzyną z automatyczną skrzynią i podobnym wyposażeniem, realna dopłata w cenniku często spada z 16–20 tys. zł do <strong>8–12 tys. zł</strong>.</li>
    <li><strong>Zima i krótkie dojazdy (poniżej 5 km) podnoszą spalanie obu aut:</strong> w mieście moja hybryda paliła realnie ok. <strong>6–6,5 l/100 km</strong>, a nie katalogowe 4 litry. Mimo to przewaga nadal jest duża, bo zwykła benzyna w korkach i na zimnym silniku zużywa zazwyczaj <strong>8–9 l/100 km</strong>.</li>
    <li><strong>Na samych trasach szybkich dopłata zwraca się wolno:</strong> przy różnicy ok. 1,1 l/100 km każde 10 000 zł dopłaty odrabia się dopiero po ok. <strong>147 tys. km</strong>. Przy częstej jeździe autostradą 130–140 km/h ta różnica bywa jeszcze mniejsza.</li>
  </ul>
</div>

<h2>1. Ile naprawdę pali hybryda, a ile zwykła benzyna?</h2>
<p>Mówimy tu o <strong>klasycznej hybrydzie (tzw. pełnej hybrydzie)</strong> — czyli aucie, którego nie trzeba podłączać do gniazdka, jak Toyota Corolla, Honda Civic czy Hyundai Kona Hybrid.</p>
<p>Zamiast przepisywać dane z katalogów, oparłem wyliczenia dla hybrydy o mój własny rok jazdy Toyotą Corollą Hybrid kombi: <strong>527 zapisanych przejazdów i ponad 10 100 km</strong> przez cztery pory roku. Ponieważ komputer w aucie zwykle lekko zaniża zużycie względem tego, co widać na dystrybutorze, do każdego wyniku dodałem uczciwy <strong>zapas +5%</strong>:</p>
<ul>
  <li><strong>Po mieście</strong> (dużo krótkich dojazdów, świateł i zimnych startów): ok. <strong>6,5 l/100 km</strong> — szerzej opisałem to w tekstach o <a href="../krotkie-trasy-zimny-silnik-spalanie-hybrydy/">krótkich trasach</a> i <a href="../hybryda-zima-ogrzewanie-silnik-na-postoju-spalanie-csv/">zimowym ogrzewaniu</a>.</li>
  <li><strong>Poza miastem i na spokojnych drogach</strong> (60–90 km/h): ok. <strong>4,8 l/100 km</strong>. Tu hybryda czuje się najlepiej, co dobrze widać w analizie <a href="../przy-jakiej-predkosci-hybryda-pali-najmniej-krzywa-u-csv/">przy jakiej prędkości pali najmniej</a>.</li>
  <li><strong>Na drogach ekspresowych i autostradach:</strong> ok. <strong>5,5–5,7 l/100 km</strong> (zobacz <a href="../spalanie-toyota-corolla-hybrid-autostrada-120-vs-140/">porównanie 120 vs 140 km/h</a>).</li>
</ul>

<p>Mało kto jeździ jednak wyłącznie po jednym rodzaju dróg. Dlatego złożyłem z tego <strong>3 typowe style jazdy</strong> i porównałem hybrydę z podobnym autem benzynowym z turbo i automatem (np. Golf, Octavia, Ceed). Dla benzyny przyjąłem realne, uśrednione spalanie z codziennej jazdy. Jeśli masz na oku konkretny model, jego prawdziwe spalanie od kierowców sprawdzisz w minutę na <a href="https://www.spritmonitor.de/en/" target="_blank" rel="noopener noreferrer">Spritmonitor</a> albo w testach <a href="https://www.adac.de/rund-ums-fahrzeug/tests/ecotest/" target="_blank" rel="noopener noreferrer">ADAC Ecotest</a>.</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Jak jeździsz?</th>
        <th class="num">Hybryda</th>
        <th class="num">Benzyna (automat)</th>
        <th class="num">Różnica</th>
        <th class="num">Zysk na 100 km (6,20 zł/l)</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-hi">
        <td><strong>A. Głównie miasto</strong> <small>(ok. 70% miasto / 20% poza miastem / 10% trasa)</small></td>
        <td class="num"><strong>6,0 l/100</strong></td>
        <td class="num"><strong>8,5 l/100</strong> <small>(8,0–9,2)</small></td>
        <td class="num"><span class="tbl-pill good">−2,5 l/100</span></td>
        <td class="num"><strong>15,50 zł</strong></td>
      </tr>
      <tr>
        <td><strong>B. Jazda mieszana</strong> <small>(25% miasto / 45% poza miastem / 30% trasa)</small></td>
        <td class="num"><strong>5,4 l/100</strong></td>
        <td class="num"><strong>7,0 l/100</strong> <small>(6,6–7,5)</small></td>
        <td class="num"><span class="tbl-pill mid">−1,6 l/100</span></td>
        <td class="num"><strong>9,92 zł</strong></td>
      </tr>
      <tr class="row-warn">
        <td><strong>C. Głównie trasy szybkie</strong> <small>(10% miasto / 20% poza miastem / 70% S/A)</small></td>
        <td class="num"><strong>5,5 l/100</strong></td>
        <td class="num"><strong>6,6 l/100</strong> <small>(6,3–7,2)</small></td>
        <td class="num"><span class="tbl-pill bad">−1,1 l/100</span></td>
        <td class="num"><strong>6,82 zł</strong></td>
      </tr>
    </tbody>
  </table>
</div>
<p><small style="color:var(--mu)">Wskazówka: jeśli często jeździsz autostradą stałym tempem 130–140 km/h, oba auta palą więcej (hybryda ok. 6,0–6,4 l, benzyna ok. 7,0–7,5 l), a przewaga hybrydy spada wtedy zwykle poniżej 1 litra na 100 km. Z kolei na dłuższych, płynnych dojazdach po mieście (8–15 km) hybryda schodzi niżej (ok. 5,2–5,6 l), więc różnica ok. 2,5 litra nadal się utrzymuje.</small></p>

<div class="data-box">
  <div class="data-box-title">Ile mniej pali hybryda niż benzyna z automatem (l/100 km)</div>
  <div class="data-bars">
    <div class="data-bar-row">
      <div class="data-bar-lbl">Głównie miasto (70% miasto)</div>
      <div class="data-bar-track"><div class="data-bar-fill" style="width:100%;background:var(--grn)"></div></div>
      <div class="data-bar-val" style="color:var(--grn)">−2,5 l/100</div>
    </div>
    <div class="data-bar-row">
      <div class="data-bar-lbl">Jazda mieszana</div>
      <div class="data-bar-track"><div class="data-bar-fill" style="width:64%;background:var(--accent)"></div></div>
      <div class="data-bar-val" style="color:var(--accent)">−1,6 l/100</div>
    </div>
    <div class="data-bar-row">
      <div class="data-bar-lbl">Głównie trasy szybkie (70% S/A)</div>
      <div class="data-bar-track"><div class="data-bar-fill" style="width:44%;background:var(--gold)"></div></div>
      <div class="data-bar-val" style="color:var(--gold)">−1,1 l/100</div>
    </div>
  </div>
</div>

<h2>2. Ile zostaje w portfelu po 10, 15 i 25 tys. km rocznie?</h2>
<p>Przeliczmy litry na złotówki. W tabeli poniżej przyjąłem cenę benzyny <strong>6,20 zł/l</strong> (taką samą jak w moim <a href="../roczny-koszt-paliwa-toyota-corolla-hybrid-10-tys-km/">rocznym zestawieniu kosztów paliwa</a>; w sekcji 4 sprawdzimy też, co zmienia cena od 5,50 do 7,50 zł). Ostatnia kolumna pokazuje, po ilu latach zwróci się dopłata <strong>10 000 zł</strong> lub <strong>15 000 zł</strong> z samych oszczędności na stacji:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Styl jazdy · Przebieg / rok</th>
        <th class="num">Hybryda / rok</th>
        <th class="num">Benzyna / rok</th>
        <th class="num">Oszczędność / rok (mies.)</th>
        <th class="num">Zwrot 10 / 15 tys. zł</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Miasto</strong> · 10 000 km</td>
        <td class="num">3 720 zł</td>
        <td class="num">5 270 zł</td>
        <td class="num"><strong>1 550 zł</strong> <small>(129 zł/m)</small></td>
        <td class="num">6,5 / 9,7 lat</td>
      </tr>
      <tr class="row-hi">
        <td><strong>Miasto</strong> · 15 000 km</td>
        <td class="num">5 580 zł</td>
        <td class="num">7 905 zł</td>
        <td class="num"><strong>2 325 zł</strong> <small>(194 zł/m)</small></td>
        <td class="num"><span class="tbl-pill good">4,3 / 6,5 lat</span></td>
      </tr>
      <tr class="row-hi">
        <td><strong>Miasto</strong> · 25 000 km</td>
        <td class="num">9 300 zł</td>
        <td class="num">13 175 zł</td>
        <td class="num"><strong>3 875 zł</strong> <small>(323 zł/m)</small></td>
        <td class="num"><span class="tbl-pill good">2,6 / 3,9 lat</span></td>
      </tr>
      <tr>
        <td><strong>Mieszany</strong> · 10 000 km</td>
        <td class="num">3 348 zł</td>
        <td class="num">4 340 zł</td>
        <td class="num"><strong>992 zł</strong> <small>(83 zł/m)</small></td>
        <td class="num">10,1 / 15,1 lat</td>
      </tr>
      <tr>
        <td><strong>Mieszany</strong> · 15 000 km</td>
        <td class="num">5 022 zł</td>
        <td class="num">6 510 zł</td>
        <td class="num"><strong>1 488 zł</strong> <small>(124 zł/m)</small></td>
        <td class="num"><span class="tbl-pill mid">6,7 / 10,1 lat</span></td>
      </tr>
      <tr class="row-hi">
        <td><strong>Mieszany</strong> · 25 000 km</td>
        <td class="num">8 370 zł</td>
        <td class="num">10 850 zł</td>
        <td class="num"><strong>2 480 zł</strong> <small>(207 zł/m)</small></td>
        <td class="num"><span class="tbl-pill good">4,0 / 6,0 lat</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>Trasy szybkie</strong> · 10 000 km</td>
        <td class="num">3 410 zł</td>
        <td class="num">4 092 zł</td>
        <td class="num">682 zł <small>(57 zł/m)</small></td>
        <td class="num"><span class="tbl-pill bad">14,7 / 22,0 lat</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>Trasy szybkie</strong> · 15 000 km</td>
        <td class="num">5 115 zł</td>
        <td class="num">6 138 zł</td>
        <td class="num">1 023 zł <small>(85 zł/m)</small></td>
        <td class="num"><span class="tbl-pill bad">9,8 / 14,7 lat</span></td>
      </tr>
      <tr>
        <td><strong>Trasy szybkie</strong> · 25 000 km</td>
        <td class="num">8 525 zł</td>
        <td class="num">10 230 zł</td>
        <td class="num"><strong>1 705 zł</strong> <small>(142 zł/m)</small></td>
        <td class="num">5,9 / 8,8 lat</td>
      </tr>
    </tbody>
  </table>
</div>

<p>Najlepiej widać to w miesięcznym budżecie. Przy <strong>10 000 km rocznie w jeździe mieszanej</strong> oszczędność wynosi ok. <strong>83 zł miesięcznie</strong> — za tyle trudno spłacić 15 000 zł wyższej ceny zakupu w 5 lat. Ale przy <strong>15 000 km po mieście</strong> w kieszeni zostaje prawie <strong>200 zł co miesiąc</strong> i 10 000 zł dopłaty zwraca się w nieco ponad 4 lata. Przy <strong>25 000 km w mieście</strong> (dojazdy przez całą aglomerację, praca w terenie czy taxi) mówimy już o prawie <strong>3 900 zł rocznie</strong>.</p>

<h2>3. Kiedy zwraca się hybryda? Kalkulator i szybka ściągawka</h2>
<p>Najwygodniej sprawdzić własny przypadek od razu na suwakach. Wybierz styl jazdy, ustaw swój roczny przebieg oraz różnicę w cenie między hybrydą a benzyną:</p>

<div class="calc-box" data-calc="hev-breakeven" data-lang="pl">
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
      <span class="calc-field-top"><span>Ile jeździsz rocznie</span><span class="calc-field-val" data-out="km">15 000 km</span></span>
      <input type="range" class="calc-range" data-in="km" min="5000" max="40000" step="1000" value="15000">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Dopłata do hybrydy</span><span class="calc-field-val" data-out="prem">10 000 zł</span></span>
      <input type="range" class="calc-range" data-in="prem" min="3000" max="25000" step="500" value="10000">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Ile mniej pali hybryda</span><span class="calc-field-val" data-out="gap">1,6 l/100km</span></span>
      <input type="range" class="calc-range" data-in="gap" min="0.5" max="3.5" step="0.1" value="1.6">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Cena paliwa</span><span class="calc-field-val" data-out="price">6,20 zł/L</span></span>
      <input type="range" class="calc-range" data-in="price" min="5.00" max="8.00" step="0.10" value="6.20">
    </label>
  </div>
  <div class="calc-results">
    <div class="calc-res-card">
      <span class="calc-res-lbl">Oszczędność roczna</span>
      <span class="calc-res-val" data-res="yr" style="color:var(--grn)">1 488 zł</span>
      <span class="calc-res-sub" data-res="yr-sub">ok. 124 zł/mies. · 240 L/rok</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Zwróci się po</span>
      <span class="calc-res-val" data-res="be-km">100,8 tys. km</span>
      <span class="calc-res-sub">na samym paliwie</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Czas zwrotu</span>
      <span class="calc-res-val" data-res="be-yr" style="color:var(--accent)">6,7 lat</span>
      <span class="calc-res-sub">przed sprzedażą auta</span>
    </div>
  </div>
  <div class="calc-verdict mid" data-res="verdict">Średni czas zwrotu (5–8 lat) — sporo pomoże wyższa cena przy sprzedaży</div>
</div>

<p>A jeśli wolisz szybki rzut oka bez suwaków, niżej masz gotową ściągawkę w kilometrach (przy benzynie po 6,20 zł/l) — przydatną niezależnie od tego, ile lat planujesz jeździć autem:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Dopłata do hybrydy (wobec benzyny z automatem)</th>
        <th class="num">Miasto (−2,5 l)</th>
        <th class="num">Mieszany (−1,6 l)</th>
        <th class="num">Trasy szybkie (−1,1 l)</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-hi">
        <td><strong>8 000 zł</strong> <small>(często na rynku wtórnym lub w promocjach)</small></td>
        <td class="num"><strong>51,6 tys. km</strong></td>
        <td class="num">80,6 tys. km</td>
        <td class="num">117,3 tys. km</td>
      </tr>
      <tr>
        <td><strong>10 000 zł</strong> <small>(typowa różnica wobec benzyny z automatem)</small></td>
        <td class="num"><strong>64,5 tys. km</strong></td>
        <td class="num">100,8 tys. km</td>
        <td class="num">146,6 tys. km</td>
      </tr>
      <tr>
        <td><strong>12 000 zł</strong></td>
        <td class="num">77,4 tys. km</td>
        <td class="num">121,0 tys. km</td>
        <td class="num">176,0 tys. km</td>
      </tr>
      <tr class="row-warn">
        <td><strong>15 000 zł</strong> <small>(bogatsza wersja lub porównanie z manualem)</small></td>
        <td class="num">96,8 tys. km</td>
        <td class="num">151,2 tys. km</td>
        <td class="num">219,9 tys. km</td>
      </tr>
    </tbody>
  </table>
</div>

<div class="signal-box">
  <div class="signal-box-title">Jak policzyć to w głowie w 10 sekund?</div>
  1. Pomnóż różnicę w spalaniu przez cenę litra — wyjdzie, ile oszczędzasz na każde 100 km. Przykład: 2 litry mniej × 6,20 zł = <strong>12,40 zł na 100 km</strong>.<br>
  2. Podziel dopłatę do auta przez tę kwotę i dopisz dwa zera: 9 000 zł ÷ 12,40 zł × 100 = <strong>ok. 72 600 km</strong>.<br>
  Jeśli robisz 12 tys. km rocznie, po 6 latach wychodzisz praktycznie na zero na samym paliwie — a każdy kolejny rok i wyższa cena przy sprzedaży auta zostają już na czysto w kieszeni.
</div>

<h2>4. A jeśli benzyna zdrożeje do 7,00 albo 7,50 zł?</h2>
<p>Droższe paliwo przyspiesza zwrot, ale słabiej niż wiele osób myśli. Zobaczmy przykład kierowcy w <strong>jeździe mieszanej</strong> (różnica 1,6 l/100 km), który robi <strong>15 000 km rocznie</strong> i dopłacił do hybrydy <strong>12 000 zł</strong>:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Cena benzyny</th>
        <th class="num">Oszczędność rocznie (240 l)</th>
        <th class="num">Czas zwrotu 12 000 zł</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>5,50 zł/l</strong></td>
        <td class="num">1 320 zł / rok</td>
        <td class="num">9,1 roku</td>
      </tr>
      <tr>
        <td><strong>6,20 zł/l</strong> (punkt wyjścia)</td>
        <td class="num">1 488 zł / rok</td>
        <td class="num">8,1 roku</td>
      </tr>
      <tr class="row-hi">
        <td><strong>7,00 zł/l</strong></td>
        <td class="num">1 680 zł / rok</td>
        <td class="num">7,1 roku</td>
      </tr>
      <tr class="row-hi">
        <td><strong>7,50 zł/l</strong></td>
        <td class="num">1 800 zł / rok</td>
        <td class="num">6,7 roku</td>
      </tr>
    </tbody>
  </table>
</div>
<p>Podwyżka o ponad złotówkę na litrze skraca czas zwrotu o około półtora roku. Główna zasada zostaje jednak ta sama: w mieście hybryda broni się nawet przy tańszym paliwie, a na autostradzie nawet droga benzyna nie sprawi, że wysoka dopłata zwróci się w 3 lata.</p>

<h2>5. Co jeszcze się liczy oprócz rachunku ze stacji?</h2>
<p>Paliwo to tylko połowa historii. Kiedy kupujesz auto na 5–8 lat, o realnym koszcie i zadowoleniu z zakupu decydują też cztery bardzo przyziemne rzeczy:</p>
<ul>
  <li><strong>Wyższa cena przy sprzedaży:</strong> dopłata 10 000 zł przy zakupie nie znika w całości. Popularne hybrydy dobrze trzymają cenę jako używane. Jeśli po 5 latach sprzedasz auto choćby o 5 000–6 000 zł drożej niż zwykłą benzynę, to z samego paliwa musisz odrobić już tylko resztę — czas zwrotu skraca się wtedy niemal o połowę.</li>
  <li><strong>Trwalsze hamulce i prostszy serwis w mieście:</strong> hybryda przy zwalnianiu hamuje głównie silnikiem elektrycznym, więc przednie klocki i tarcze potrafią wytrzymać 100 tys. km i więcej (warto tylko od czasu do czasu mocniej zahamować, żeby oczyścić tylne tarcze z nalotu). Do tego w popularnych hybrydach Toyoty, Lexusa czy Hondy nie ma klasycznego sprzęgła ani rozrusznika — jest po prostu mniej elementów, które mogą wymagać wymiany po latach. Uwaga: część hybryd (np. niektóre modele Hyundaia i Kii) ma zwykłą skrzynię dwusprzęgłową, więc ich serwis wygląda podobnie jak w typowym automacie.</li>
  <li><strong>Wygoda na co dzień (miasto kontra autostrada):</strong> w korkach hybryda rusza cicho i bardzo płynnie, bez szarpania przy niskich prędkościach. Na autostradzie z kolei zwykła benzyna z turbo i wielobiegowym automatem często bywa cichsza przy mocnym przyspieszaniu i pod górkę.</li>
  <li><strong>Ubezpieczenie, bagażnik i gwarancja na baterię:</strong> droższe auto w cenniku to nieco wyższe AC, a bateria pod podłogą potrafi zabrać trochę miejsca w bagażniku lub kilka litrów z baku. Na plus: wielu producentów pozwala przedłużać gwarancję na baterię nawet do 10 lat przy okazji zwykłych przeglądów.</li>
</ul>

<h2>6. Podsumowanie: dla kogo hybryda, a dla kogo zwykła benzyna?</h2>
<p><strong>Hybryda będzie bardzo dobrym wyborem, jeśli:</strong></p>
<ul>
  <li>przynajmniej połowę kilometrów robisz w mieście, korkach albo na drogach podmiejskich do 90 km/h,</li>
  <li>i tak chcesz automatyczną skrzynię biegów (wtedy realna dopłata jest znacznie mniejsza niż przy porównaniu z manualem),</li>
  <li>planujesz przejechać tym autem co najmniej <strong>65–100 tys. km</strong> (np. 5–7 lat po 15 tys. km rocznie albo 4 lata po 20 tys. km w mieście).</li>
</ul>
<p><strong>Zwykła benzyna będzie rozsądniejsza, jeśli:</strong></p>
<ul>
  <li>jeździsz mało (poniżej 8–10 tys. km rocznie), nie planujesz trzymać auta przez dekadę, a dopłata do hybrydy przekracza 12–15 tys. zł,</li>
  <li>większość Twoich kilometrów to autostrady i ekspresówki ze stałą prędkością 130–140 km/h,</li>
  <li>szukasz jak najniższej ceny zakupu i nie przeszkadza Ci manualna skrzynia biegów.</li>
</ul>

<div class="method-box">
  <div class="method-box-title">Dla dociekliwych: skąd dokładnie pochodzą liczby?</div>
  Spalanie hybrydy policzyłem z mojego rocznego pliku MyToyota CSV (01.12.2025 – 27.11.2026, 527 kompletnych tras z 537 wierszy, 10 129,1 km, średnia z komputera 5,17 l/100 km) z zapasem <strong>+5%</strong> na typową różnicę między komputerem a dystrybutorem (miasto: 6,46 l, poza miastem: 4,80 l, trasy szybkie: 5,53 l; po zważeniu na 3 style jazdy wychodzi 6,0 / 5,4 / 5,5 l/100 km). Wartości dla benzyny z automatem (8,5 / 7,0 / 6,6 l/100 km) to szacunki dla aut klasy kompaktu, a nie drugi plik z tego samego roku — zmiana różnicy spalania o ±0,5 l/100 km w jeździe mieszanej przesuwa zwrot 10 000 zł ze 101 tys. km na przedział 77–147 tys. km. Tabele liczą samo paliwo; ubezpieczenie, serwis i odsprzedaż omówiłem osobno w sekcji 5. Jeśli masz plik CSV ze swojego auta, możesz w minutę sprawdzić własny podział tras w kokpicie MyAutoStats.
</div>
""",
            "faq": [
                {
                    "q": "Od jakiego przebiegu rocznego opłaca się hybryda?",
                    "a": "Najbardziej liczy się łączny przebieg, jaki zrobisz tym autem, oraz to, gdzie jeździsz. W mieście (różnica ok. 2,5 l/100 km) dopłata 10 000 zł zwraca się po ok. 65 tys. km — czyli przy 15 tys. km rocznie po nieco ponad 4 latach. W jeździe mieszanej potrzeba ok. 101 tys. km (6,7 roku przy 15 tys. km/rok), a głównie na trasach szybkich ok. 147 tys. km."
                },
                {
                    "q": "Ile mniej pali hybryda od benzyny w mieście, a ile na trasach szybkich?",
                    "a": "W porównaniu do podobnego auta benzynowego z automatem realna różnica to ok. 2,5 l/100 km w mieście (6,0 vs 8,5 l), ok. 1,6 l w jeździe mieszanej (5,4 vs 7,0 l) i ok. 1,1 l na trasach szybkich (5,5 vs 6,6 l; przy stałym 130–140 km/h na autostradzie przewaga spada zwykle jeszcze niżej)."
                },
                {
                    "q": "Czy hybryda opłaca się przy krótkich trasach do pracy (3–5 km)?",
                    "a": "Zimą na bardzo krótkich odcinkach poniżej 5 km hybryda też pali sporo — w moich zapisach realnie ok. 9–11 l/100 km zależnie od mrozu. Nadal jest to jednak mniej niż w zwykłej benzynie na zimnym silniku w tych samych warunkach, a po rozgrzaniu i w cieplejszych miesiącach spalanie szybko spada."
                },
                {
                    "q": "Dlaczego porównujecie hybrydę z benzyną z automatem, a nie z manualem?",
                    "a": "Bo zwykła hybryda zawsze ma automatyczną skrzynię w standardzie. Porównywanie jej z najtańszą benzyną w manualu sztucznie zawyża dopłatę za sam napęd hybrydowy o 7–10 tys. zł, które w praktyce płaci się za automat."
                },
                {
                    "q": "Czy przy sprzedaży po 5 latach odzyskuje się część dopłaty do hybrydy?",
                    "a": "Często tak — popularne hybrydy dobrze trzymają cenę na rynku wtórnym. Jeśli po 5 latach sprzedasz hybrydę o 5 000 zł drożej niż zwykłą benzynę, to z samego paliwa musisz odrobić tylko połowę pierwotnej dopłaty 10 000 zł, więc czas zwrotu skraca się prawie o połowę."
                }
            ]
        },
        "en": {
            "slug": "hybrid-vs-gas-real-fuel-cost-break-even",
            "tag": "Hybrid vs. Gas",
            "read_time": "7 min read",
            "sample_label": "Real Driving Data: <strong>527 logged trips over a year (10,129 km)</strong> · Comparison: <strong>Self-charging hybrid vs. petrol automatic · 3 driving styles</strong>",
            "seo_title": "Hybrid vs. Gas Break-Even Costs — MyAutoStats",
            "title": "Hybrid vs. Gas (Petrol): Real Fuel Costs & Break-Even at 10,000, 15,000 & 25,000 km/yr",
            "meta_desc": "Hybrid vs. petrol in plain numbers + break-even calculator: how much you really save in city traffic, mixed driving, and highway miles.",
            "lead": "Most hybrid-vs-petrol articles throw out one flat headline like “you save 3 liters everywhere.” Real life does not work like that — it all comes down to where you drive. In city traffic the gap is big (around 2.5 l/100 km), while on fast roads it shrinks closer to 1 liter. Below is a plain-English breakdown based on my own year of hybrid driving at 10k, 15k, and 25k km per year, plus a simple break-even calculator.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">City: hybrid uses less by</span>
    <span class="rkpi-val" style="color:var(--grn)">−2.5 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">hybrid 6.0 vs petrol 8.5 l · €2.5k payback in ~61k km</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Mixed: hybrid uses less by</span>
    <span class="rkpi-val" style="color:var(--accent)">−1.6 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">hybrid 5.4 vs petrol 7.0 l · €2.5k payback in ~95k km</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Fast roads: hybrid uses less by</span>
    <span class="rkpi-val" style="color:var(--gold)">−1.1 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">hybrid 5.5 vs petrol 6.6 l · €2.5k payback in ~138k km</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Saved at 15,000 km/yr</span>
    <span class="rkpi-val" style="color:var(--grn)">€272–619</span>
    <span class="rkpi-sub">highway: €272 · city: €619 (at €1.65/L)</span>
  </div>
</div>
<p><small style="color:var(--mu)">Hybrid figures come from my full year driving a Toyota Corolla Hybrid (with a +5% buffer to match real pump fills), while petrol figures reflect a typical similar automatic car — full details are in the note at the end.</small></p>

<div class="key-findings">
  <div class="key-findings-title">The short version</div>
  <ul>
    <li><strong>Where you drive matters more than how far:</strong> a driver doing 15,000 km a year mostly in the city saves roughly <strong>€619/year</strong> on fuel (paying back a €2,500 price gap in <strong>4.0 years</strong>). Someone doing 25,000 km mostly on fast roads saves less — about <strong>€454/year</strong> (<strong>5.5 years</strong> on €2,500).</li>
    <li><strong>Don't compare a hybrid to a manual:</strong> self-charging hybrids always include an automatic gearbox. Once you compare a hybrid against a petrol automatic with the same trim, the real upfront price gap often drops from €4,000–5,000 down to <strong>€2,000–3,000</strong>.</li>
    <li><strong>Winter and short errands (under 5 km) push both cars up:</strong> in real city driving my hybrid averaged around <strong>6.0–6.5 l/100 km</strong>, not brochure 4.0 figures. The gap stays wide anyway, because a similar petrol automatic in cold stop-and-go traffic usually sits at <strong>8.0–9.2 l/100 km</strong>.</li>
    <li><strong>On mostly fast roads, payback takes a while:</strong> at a 1.1 l/100 km gap, recovering €2,500 takes roughly <strong>138,000 km</strong>, and steady 130–140 km/h motorway cruising narrows that gap even further.</li>
  </ul>
</div>

<h2>1. How much fuel does a hybrid really use compared to petrol?</h2>
<p>This guide looks at a <strong>regular self-charging hybrid</strong> — the kind you never plug in, like a Toyota Corolla, Honda Civic, or Hyundai Kona Hybrid.</p>
<p>Instead of copying lab brochure numbers, I used my own 12 months of driving a Toyota Corolla Hybrid wagon: <strong>527 logged trips and over 10,100 km</strong> across all four seasons. Because dashboard computers usually read slightly lower than the fuel pump, I added a flat <strong>+5% real-world buffer</strong> to every figure:</p>
<ul>
  <li><strong>City driving</strong> (short errands, traffic lights, and cold starts): about <strong>6.5 l/100 km</strong> — covered in more detail in my <a href="../short-trips-cold-engine-hybrid-mpg/">short-trip study</a> and <a href="../hybrid-in-winter-heating-engine-idling-fuel-consumption-csv/">winter heating report</a>.</li>
  <li><strong>Suburban and rural roads</strong> (60–90 km/h): about <strong>4.8 l/100 km</strong>. This is where hybrids shine brightest, as shown in my <a href="../what-speed-gives-best-hybrid-fuel-economy-u-curve-csv/">best-speed breakdown</a>.</li>
  <li><strong>Expressways and motorways:</strong> about <strong>5.5–5.7 l/100 km</strong> (see the <a href="../toyota-corolla-hybrid-highway-fuel-consumption-120-vs-140/">120 vs. 140 km/h highway test</a>).</li>
</ul>

<p>Of course, few people drive on just one type of road. So I combined these into <strong>three everyday driving styles</strong> and compared the hybrid with a similar turbo-petrol automatic (such as a VW Golf, Skoda Octavia, or Kia Ceed). The petrol figures are realistic everyday averages — if you already have a specific model in mind, you can check real driver fuel logs on <a href="https://www.spritmonitor.de/en/" target="_blank" rel="noopener noreferrer">Spritmonitor</a> or <a href="https://www.adac.de/rund-ums-fahrzeug/tests/ecotest/" target="_blank" rel="noopener noreferrer">ADAC Ecotest</a>.</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>How do you drive?</th>
        <th class="num">Hybrid</th>
        <th class="num">Petrol (auto)</th>
        <th class="num">Difference</th>
        <th class="num">Saved / 100 km (€1.65/L)</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-hi">
        <td><strong>A. Mostly City</strong> <small>(70% city / 20% suburban / 10% highway)</small></td>
        <td class="num"><strong>6.0 l/100</strong></td>
        <td class="num"><strong>8.5 l/100</strong> <small>(8.0–9.2)</small></td>
        <td class="num"><span class="tbl-pill good">−2.5 l/100</span></td>
        <td class="num"><strong>€4.13</strong></td>
      </tr>
      <tr>
        <td><strong>B. Mixed Driving</strong> <small>(25% city / 45% suburban / 30% highway)</small></td>
        <td class="num"><strong>5.4 l/100</strong></td>
        <td class="num"><strong>7.0 l/100</strong> <small>(6.6–7.5)</small></td>
        <td class="num"><span class="tbl-pill mid">−1.6 l/100</span></td>
        <td class="num"><strong>€2.64</strong></td>
      </tr>
      <tr class="row-warn">
        <td><strong>C. Mostly Fast Roads</strong> <small>(10% city / 20% suburban / 70% highway)</small></td>
        <td class="num"><strong>5.5 l/100</strong></td>
        <td class="num"><strong>6.6 l/100</strong> <small>(6.3–7.2)</small></td>
        <td class="num"><span class="tbl-pill bad">−1.1 l/100</span></td>
        <td class="num"><strong>€1.82</strong></td>
      </tr>
    </tbody>
  </table>
</div>
<p><small style="color:var(--mu)">Good to know: at steady 130–140 km/h motorway speeds, both cars use more fuel (hybrid around 6.0–6.4 l, petrol around 7.0–7.5 l), and the hybrid advantage usually drops below 1 liter per 100 km. On longer, smoother city commutes (8–15 km), a hybrid drops closer to 5.2–5.6 l, keeping the city gap around 2.5 l/100 km.</small></p>

<div class="data-box">
  <div class="data-box-title">How much less fuel a hybrid uses than a petrol automatic (l/100 km)</div>
  <div class="data-bars">
    <div class="data-bar-row">
      <div class="data-bar-lbl">Mostly City (70% city)</div>
      <div class="data-bar-track"><div class="data-bar-fill" style="width:100%;background:var(--grn)"></div></div>
      <div class="data-bar-val" style="color:var(--grn)">−2.5 l/100</div>
    </div>
    <div class="data-bar-row">
      <div class="data-bar-lbl">Mixed Driving</div>
      <div class="data-bar-track"><div class="data-bar-fill" style="width:64%;background:var(--accent)"></div></div>
      <div class="data-bar-val" style="color:var(--accent)">−1.6 l/100</div>
    </div>
    <div class="data-bar-row">
      <div class="data-bar-lbl">Mostly Fast Roads (70% hwy)</div>
      <div class="data-bar-track"><div class="data-bar-fill" style="width:44%;background:var(--gold)"></div></div>
      <div class="data-bar-val" style="color:var(--gold)">−1.1 l/100</div>
    </div>
  </div>
</div>

<h2>2. Annual fuel bills at 10,000, 15,000, and 25,000 km/yr</h2>
<p>Let's turn liters into cash. The table below uses an average European petrol price of <strong>€1.65/L</strong> (matching my <a href="../toyota-corolla-hybrid-annual-fuel-cost-10000-km/">10,129 km annual fuel bill</a>; Section 4 tests €1.45 to €2.05/L). The last column shows how many years it takes to pay back a <strong>€2,500</strong> or <strong>€3,500</strong> price difference strictly from pump savings:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Driving Style · Annual Distance</th>
        <th class="num">Hybrid / yr</th>
        <th class="num">Petrol / yr</th>
        <th class="num">Saved / yr (mo)</th>
        <th class="num">Payback €2.5k / €3.5k</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>City</strong> · 10,000 km</td>
        <td class="num">€990</td>
        <td class="num">€1,403</td>
        <td class="num"><strong>€413</strong> <small>(€34/mo)</small></td>
        <td class="num">6.1 / 8.5 yrs</td>
      </tr>
      <tr class="row-hi">
        <td><strong>City</strong> · 15,000 km</td>
        <td class="num">€1,485</td>
        <td class="num">€2,104</td>
        <td class="num"><strong>€619</strong> <small>(€52/mo)</small></td>
        <td class="num"><span class="tbl-pill good">4.0 / 5.7 yrs</span></td>
      </tr>
      <tr class="row-hi">
        <td><strong>City</strong> · 25,000 km</td>
        <td class="num">€2,475</td>
        <td class="num">€3,506</td>
        <td class="num"><strong>€1,031</strong> <small>(€86/mo)</small></td>
        <td class="num"><span class="tbl-pill good">2.4 / 3.4 yrs</span></td>
      </tr>
      <tr>
        <td><strong>Mixed</strong> · 10,000 km</td>
        <td class="num">€891</td>
        <td class="num">€1,155</td>
        <td class="num"><strong>€264</strong> <small>(€22/mo)</small></td>
        <td class="num">9.5 / 13.3 yrs</td>
      </tr>
      <tr>
        <td><strong>Mixed</strong> · 15,000 km</td>
        <td class="num">€1,337</td>
        <td class="num">€1,733</td>
        <td class="num"><strong>€396</strong> <small>(€33/mo)</small></td>
        <td class="num"><span class="tbl-pill mid">6.3 / 8.8 yrs</span></td>
      </tr>
      <tr class="row-hi">
        <td><strong>Mixed</strong> · 25,000 km</td>
        <td class="num">€2,228</td>
        <td class="num">€2,888</td>
        <td class="num"><strong>€660</strong> <small>(€55/mo)</small></td>
        <td class="num"><span class="tbl-pill good">3.8 / 5.3 yrs</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>Fast-Road</strong> · 10,000 km</td>
        <td class="num">€908</td>
        <td class="num">€1,089</td>
        <td class="num">€182 <small>(€15/mo)</small></td>
        <td class="num"><span class="tbl-pill bad">13.8 / 19.3 yrs</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>Fast-Road</strong> · 15,000 km</td>
        <td class="num">€1,361</td>
        <td class="num">€1,634</td>
        <td class="num">€272 <small>(€23/mo)</small></td>
        <td class="num"><span class="tbl-pill bad">9.2 / 12.9 yrs</span></td>
      </tr>
      <tr>
        <td><strong>Fast-Road</strong> · 25,000 km</td>
        <td class="num">€2,269</td>
        <td class="num">€2,723</td>
        <td class="num"><strong>€454</strong> <small>(€38/mo)</small></td>
        <td class="num">5.5 / 7.7 yrs</td>
      </tr>
    </tbody>
  </table>
</div>

<p>Looking at monthly cash makes the difference obvious. At <strong>10,000 km/yr in mixed driving</strong>, you save about <strong>€22 a month</strong> — not enough to clear a €3,500 sticker gap in five years. Switch to <strong>15,000 km/yr in city traffic</strong> and you save <strong>€52 a month</strong>, paying off a €2,500 gap in four years. At <strong>25,000 km/yr in urban driving</strong>, the hybrid saves over <strong>€1,030 every year</strong>.</p>

<h2>3. When does a hybrid pay for itself? Calculator &amp; quick guide</h2>
<p>The fastest way to check your own situation is with the sliders below. Pick your driving style, set your yearly mileage, and dial in the price gap between the hybrid and the petrol version:</p>

<div class="calc-box" data-calc="hev-breakeven" data-lang="en">
  <div class="calc-head">
    <div class="calc-title">Calculator: When will a hybrid pay for itself?</div>
    <div class="calc-presets">
      <button type="button" class="calc-preset" data-preset-gap="2.5">City (−2.5 l)</button>
      <button type="button" class="calc-preset is-active" data-preset-gap="1.6">Mixed (−1.6 l)</button>
      <button type="button" class="calc-preset" data-preset-gap="1.1">Fast Roads (−1.1 l)</button>
    </div>
  </div>
  <div class="calc-grid">
    <label class="calc-field">
      <span class="calc-field-top"><span>Yearly mileage</span><span class="calc-field-val" data-out="km">15,000 km</span></span>
      <input type="range" class="calc-range" data-in="km" min="5000" max="40000" step="1000" value="15000">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Extra cost for hybrid</span><span class="calc-field-val" data-out="prem">€2,500</span></span>
      <input type="range" class="calc-range" data-in="prem" min="1000" max="6000" step="100" value="2500">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Fuel saved by hybrid</span><span class="calc-field-val" data-out="gap">1.6 l/100km</span></span>
      <input type="range" class="calc-range" data-in="gap" min="0.5" max="3.5" step="0.1" value="1.6">
    </label>
    <label class="calc-field">
      <span class="calc-field-top"><span>Fuel price</span><span class="calc-field-val" data-out="price">€1.65/L</span></span>
      <input type="range" class="calc-range" data-in="price" min="1.30" max="2.20" step="0.05" value="1.65">
    </label>
  </div>
  <div class="calc-results">
    <div class="calc-res-card">
      <span class="calc-res-lbl">Yearly fuel savings</span>
      <span class="calc-res-val" data-res="yr" style="color:var(--grn)">€396</span>
      <span class="calc-res-sub" data-res="yr-sub">~€33/mo · 240 L/yr</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Pays off after</span>
      <span class="calc-res-val" data-res="be-km">94,700 km</span>
      <span class="calc-res-sub">on fuel alone</span>
    </div>
    <div class="calc-res-card">
      <span class="calc-res-lbl">Payback time</span>
      <span class="calc-res-val" data-res="be-yr" style="color:var(--accent)">6.3 yrs</span>
      <span class="calc-res-sub">before reselling the car</span>
    </div>
  </div>
  <div class="calc-verdict mid" data-res="verdict">Moderate payback (5–8 years) — higher resale value helps a lot</div>
</div>

<p>If you prefer a quick cheat sheet in kilometers (at €1.65/L), here is how far you need to drive to break even regardless of how many years you keep the car:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Extra Cost for Hybrid (vs. Petrol Auto)</th>
        <th class="num">City (−2.5 l/100)</th>
        <th class="num">Mixed (−1.6 l/100)</th>
        <th class="num">Fast Roads (−1.1 l/100)</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-hi">
        <td><strong>€2,000</strong> <small>(common used-car or promo gap)</small></td>
        <td class="num"><strong>48,500 km</strong></td>
        <td class="num">75,800 km</td>
        <td class="num">110,200 km</td>
      </tr>
      <tr>
        <td><strong>€2,500</strong> <small>(typical gap vs. petrol automatic)</small></td>
        <td class="num"><strong>60,600 km</strong></td>
        <td class="num">94,700 km</td>
        <td class="num">137,700 km</td>
      </tr>
      <tr>
        <td><strong>€3,000</strong></td>
        <td class="num">72,700 km</td>
        <td class="num">113,600 km</td>
        <td class="num">165,300 km</td>
      </tr>
      <tr class="row-warn">
        <td><strong>€3,500</strong> <small>(higher trim or compared vs. manual)</small></td>
        <td class="num">84,800 km</td>
        <td class="num">132,600 km</td>
        <td class="num">192,800 km</td>
      </tr>
    </tbody>
  </table>
</div>

<div class="signal-box">
  <div class="signal-box-title">How to estimate this in your head in 10 seconds</div>
  1. Multiply the fuel gap by your fuel price to see how much you save every 100 km. Example: 2 liters saved × €1.65 = <strong>€3.30 per 100 km</strong>.<br>
  2. Divide the extra car price by that amount and add two zeros: €2,200 ÷ €3.30 × 100 = <strong>about 66,700 km</strong>.<br>
  Drive 15,000 km a year for 5 years (75,000 km) and every kilometer past that line — plus better resale value — stays in your pocket.
</div>

<h2>4. What if fuel prices go up or down?</h2>
<p>Pricier fuel speeds up payback, though less than most people expect. Here is a <strong>mixed-driving</strong> example (1.6 l/100 km gap) at <strong>15,000 km/yr</strong> with a <strong>€3,000</strong> price difference:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Petrol Price</th>
        <th class="num">Annual Savings (240 L)</th>
        <th class="num">Payback on €3,000</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>€1.45 / L</strong></td>
        <td class="num">€348 / yr</td>
        <td class="num">8.6 years</td>
      </tr>
      <tr>
        <td><strong>€1.65 / L</strong> (baseline)</td>
        <td class="num">€396 / yr</td>
        <td class="num">7.6 years</td>
      </tr>
      <tr class="row-hi">
        <td><strong>€1.85 / L</strong></td>
        <td class="num">€444 / yr</td>
        <td class="num">6.8 years</td>
      </tr>
      <tr class="row-hi">
        <td><strong>€2.05 / L</strong></td>
        <td class="num">€492 / yr</td>
        <td class="num">6.1 years</td>
      </tr>
    </tbody>
  </table>
</div>
<p>A €0.40/L jump trims roughly 1.5 years off the mixed-driving payback window. Even so, the main rule holds: city driving justifies a hybrid even with cheaper fuel, while pure motorway driving will not pay back a big markup quickly even at €2.00/L.</p>

<h2>5. What else matters besides the fuel pump?</h2>
<p>Fuel receipts are only half the story. If you plan to own the car for 5–8 years, four very practical everyday factors often matter just as much:</p>
<ul>
  <li><strong>Stronger resale value:</strong> paying €2,500 extra upfront does not mean that money disappears. Popular hybrids hold their value well on the used market. If you sell yours for €1,200–1,500 more than an equivalent petrol car five years later, fuel savings only have to cover the remaining half — cutting your real payback time nearly in half.</li>
  <li><strong>Longer brake life and fewer urban wear parts:</strong> hybrids do most of their everyday slowing down with the electric motor, so front brake pads and discs often last 100,000 km or more (just brake firmly once in a while so the rear discs stay clean). In popular Toyota, Lexus, and Honda hybrids, there is also no conventional clutch or starter motor to wear out. Note that some hybrids (like certain Hyundai and Kia models) use a regular dual-clutch gearbox, so gearbox servicing is closer to a standard automatic.</li>
  <li><strong>Everyday comfort (city vs. motorway):</strong> in stop-and-go city traffic, a hybrid pulls away quietly and smoothly with zero low-speed jerkiness. On steep motorway climbs at 130–140 km/h, however, a modern turbo-petrol automatic often sounds calmer when accelerating hard.</li>
  <li><strong>Insurance, boot space, and battery warranty:</strong> a higher purchase price slightly increases comprehensive insurance, and the hybrid battery can trim a bit of under-floor trunk space or a few liters of fuel tank size. On the bright side, many brands let you extend the battery warranty up to 10 years with regular annual service checks.</li>
</ul>

<h2>6. Bottom line: who should buy a hybrid vs. plain petrol?</h2>
<p><strong>A hybrid makes a lot of sense if:</strong></p>
<ul>
  <li>at least half of your mileage — or most of your daily trips — happens in city traffic or on suburban roads under 90 km/h,</li>
  <li>you want an automatic gearbox anyway (so the true extra cost is much smaller),</li>
  <li>you plan to drive the car for at least <strong>60,000–100,000 km</strong> (for example, 5–7 years at 15,000 km/yr, or 4 years at 20,000 km/yr in the city).</li>
</ul>
<p><strong>Plain petrol is usually the smarter buy if:</strong></p>
<ul>
  <li>you drive under 8,000–10,000 km/yr without keeping the car for a decade, and the hybrid costs €3,000–3,500+ extra,</li>
  <li>most of your mileage is fast motorway cruising at 130–140 km/h,</li>
  <li>you want the lowest possible upfront price and are happy with a manual gearbox.</li>
</ul>

<div class="method-box">
  <div class="method-box-title">For the curious: where the numbers come from</div>
  Hybrid fuel rates are calculated from my 12-month MyToyota CSV log (Dec 1, 2025 – Nov 27, 2026; 527 complete trips out of 537 rows; 10,129.1 km; 5.17 l/100 km on-board average) plus a flat <strong>+5%</strong> pump buffer (city 6.46, suburban 4.80, fast road 5.53 l/100 km — weighted into the three driving styles as 6.0 / 5.4 / 5.5 l/100 km). Petrol automatic figures (8.5 / 7.0 / 6.6 l/100 km) are compact-car averages rather than a second CSV file — shifting the mixed-driving gap by ±0.5 l/100 km moves €2,500 payback from 95,000 km to 72,000–138,000 km. Tables cover fuel only; resale, maintenance, and insurance are covered in Section 5. If you have a CSV export from your current car, you can check your own city/suburban/highway split in one minute inside MyAutoStats.
</div>
""",
            "faq": [
                {
                    "q": "How many kilometers do you need to make a hybrid worth it?",
                    "a": "Total mileage over your ownership and where you drive matter most. In city driving (saving ~2.5 l/100 km), a €2,500 price gap pays back in around 61,000 km — about 4 years at 15,000 km/yr. In mixed driving it takes ~95,000 km (6.3 years at 15,000 km/yr), and on mostly fast roads ~138,000 km."
                },
                {
                    "q": "How much less fuel does a hybrid burn than petrol in the city vs. on fast roads?",
                    "a": "Compared to a similar petrol automatic, a realistic gap is about 2.5 l/100 km in the city (6.0 vs. 8.5), 1.6 l in mixed driving (5.4 vs. 7.0), and 1.1 l on fast roads (5.5 vs. 6.6 — narrowing further at steady 130–140 km/h motorway speeds)."
                },
                {
                    "q": "Is a hybrid still worth it for very short commutes (3–5 km)?",
                    "a": "In winter, short trips under 5 km push hybrid fuel use up to around 9–11 l/100 km depending on how cold it is. Even so, it still burns less than a comparable petrol car on the same cold start, and fuel economy drops quickly once warmed up or in milder weather."
                },
                {
                    "q": "Why compare a hybrid to a petrol automatic instead of a manual?",
                    "a": "Self-charging hybrids always come with an automatic transmission. Comparing one to a base manual petrol car rolls €1,500–2,500 of automatic-gearbox cost into the hybrid price gap, making the payback look much worse than it really is."
                },
                {
                    "q": "Does higher resale value shorten the hybrid break-even period?",
                    "a": "Often yes. If a popular hybrid sells for €1,200–1,500 more than an equivalent petrol car after five years, fuel savings only need to cover the remaining half of a €2,500 price gap — nearly cutting the payback time in half."
                }
            ]
        }
    },
    {
        "id": "hybrid-winter-heating-idling-guide",
        "is_csv_study": True,
        "published": "2026-12-15",
        "updated": "2026-12-20",
        "temporal_coverage": "2025-12/2026-11",
        "tags": ["zima", "spalanie-hybrydy", "toyota-corolla-hybrid", "krotkie-trasy", "mytoyota-csv"],
        "pl": {
            "slug": "hybryda-zima-ogrzewanie-silnik-na-postoju-spalanie-csv",
            "tag": "Zima i ogrzewanie",
            "read_time": "7 min czytania",
            "sample_label": "Dane z jazdy: <strong>Toyota Corolla Hybrid Kombi 2024 · 117 tras zimowych (1 658 km) kontra 161 letnich (4 086 km)</strong>",
            "seo_title": "Hybryda zimą: silnik na postoju i ogrzewanie — MyAutoStats",
            "title": "Hybryda zimą: silnik na postoju i ogrzewanie — analiza 117 tras CSV",
            "meta_desc": "Dlaczego silnik hybrydy włącza się zimą na światłach? 117 zimowych tras Corollą Hybrid: cała zima dołożyła tylko 16,5 l paliwa.",
            "lead": "Pierwszej zimy z hybrydą niemal każdy kierowca przeżywa to samo zdziwienie: auto stoi na światłach, bateria jest naładowana, a silnik spalinowy i tak pracuje. Sprawdziłem 117 zimowych przejazdów z mojej Toyoty Corolli Hybrid i porównałem je z latem. Wyjaśniam, dlaczego tak się dzieje, ile kosztuje cała zima i jak mądrze ustawiać ogrzewanie, żeby nie marznąć bez sensu.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Zima kontra Lato</span>
    <span class="rkpi-val" style="color:var(--gold)">5,94 vs 4,89</span>
    <span class="rkpi-sub">+1,05 l/100 km (+21,5%)*</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">3–10 km · zimny silnik</span>
    <span class="rkpi-val" style="color:var(--gold)">9,13 vs 5,81</span>
    <span class="rkpi-sub">zima vs lato (+3,33 l/100 km)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">3–10 km · ciepły silnik</span>
    <span class="rkpi-val" style="color:var(--grn)">5,89 vs 5,28</span>
    <span class="rkpi-sub">zima vs lato (+0,61 · mniej tras*)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Cała zimowa nadwyżka</span>
    <span class="rkpi-val" style="color:var(--accent)">+16,5 l</span>
    <span class="rkpi-sub">ok. 93 zł przez 3 miesiące</span>
  </div>
</div>
<p><small style="color:var(--mu)">*W osobnym <a href="../spalanie-hybrydy-zima-vs-lato/">18-miesięcznym raporcie zima vs lato</a> różnica wyniosła +16,0%, bo obejmowała szerszy sezon chłodny; tutaj porównuję samą zimę (grudzień–luty) z latem (czerwiec–sierpień) z jednego roku.</small></p>

<div class="key-findings">
  <div class="key-findings-title">Najważniejsze wnioski z całej zimy (117 przejazdów)</div>
  <ul>
    <li><strong>Największą różnicę zimą robi zimny silnik:</strong> na miejskich trasach 3–10 km po dłuższym postoju (ponad 4 godziny) auto paliło zimą <strong>9,13 l/100 km</strong>, a gdy było jeszcze rozgrzane (do pół godziny postoju) tylko <strong>5,89 l/100 km</strong> — ponad 3,2 litra różnicy. Latem między zimnym a ciepłym startem jest raptem pół litra (5,81 vs 5,28 l).</li>
    <li><strong>Cała zima kosztowała dodatkowo 16,5 litra benzyny:</strong> czyli około <strong>93 zł</strong> przez trzy miesiące (przy zimowej cenie ok. 5,65 zł/l). Nie ma więc powodu, żeby marznąć w kabinie dla kilku złotych oszczędności.</li>
    <li><strong>Krótkie trasy odpowiadają tylko za część zimowego rachunku:</strong> dojazdy poniżej 5 km dołożyły <strong>+5,5 litra</strong> (jedną trzecią nadwyżki, ok. 31 zł), odcinki 5–10 km kolejne <strong>+4 litry</strong>, a aż <strong>+6,7 litra</strong> (41% całej nadwyżki) powstało na długich trasach od 30 km w górę — przez zimowe opony, zimne powietrze i mokrą nawierzchnię.</li>
    <li><strong>Włączający się silnik na światłach to normalna praca ogrzewania:</strong> w zwykłej hybrydzie ciepło do kabiny daje płyn chłodzący silnika. Gdy stoisz w korku i płyn stygnie, komputer po prostu uruchamia silnik, żeby w środku nie zrobiło się zimno.</li>
  </ul>
</div>

<h2>1. Zimny kontra ciepły silnik: ile naprawdę dokłada mróz?</h2>
<p>Przez trzy zimowe miesiące (grudzień–luty) przejechałem 117 tras (1 658 km, średnio <strong>5,94 l/100 km</strong>), a latem (czerwiec–sierpień) 161 tras (4 086 km, średnio <strong>4,89 l/100 km</strong>). Żeby porównanie było uczciwe, zestawiłem najpierw zwykłe miejskie i podmiejskie przejazdy <strong>3–10 km</strong> w zależności od tego, jak długo auto wcześniej stało na parkingu:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Jak długo auto stało przed jazdą? (trasy 3–10 km)</th>
        <th class="num">Zima (XII–II)</th>
        <th class="num">Lato (VI–VIII)</th>
        <th class="num">Ile dokłada zima?</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>Ciepły silnik</strong> <small>(postój do 30 min)</small>*</td>
        <td class="num"><strong>5,89 l/100</strong> <small>(11 tras*)</small></td>
        <td class="num"><strong>5,28 l/100</strong> <small>(9 tras*)</small></td>
        <td class="num">+0,61 l/100*</td>
      </tr>
      <tr>
        <td><strong>Częściowo wystudzony</strong> <small>(30 min – 2 godz.)</small></td>
        <td class="num"><strong>6,94 l/100</strong> <small>(13 tras*)</small></td>
        <td class="num"><strong>4,91 l/100</strong> <small>(17 tras)</small></td>
        <td class="num">+2,03 l/100</td>
      </tr>
      <tr class="row-warn">
        <td><strong>Zimny start</strong> <small>(postój ponad 4 godz.)</small></td>
        <td class="num"><span class="tbl-pill bad">9,13 l/100</span> <small>(27 tras)</small></td>
        <td class="num"><strong>5,81 l/100</strong> <small>(33 trasy)</small></td>
        <td class="num"><strong>+3,33 l/100</strong></td>
      </tr>
    </tbody>
  </table>
</div>
<p><small style="color:var(--mu)">*Gwiazdką oznaczyłem grupy z mniejszą liczbą przejazdów (9–13 tras), więc te wyniki traktuj orientacyjnie.</small></p>

<div class="data-box">
  <div class="data-box-title">Trasy 3–10 km: jak postój przed jazdą podbija spalanie zimą i latem (l/100 km)</div>
  <svg viewBox="0 0 680 262" role="img" aria-label="Wykres słupkowy spalania na trasach 3–10 km zimą i latem: ciepły silnik 5,28 vs 5,89 l, częściowo wystudzony 4,91 vs 6,94 l, zimny start po ponad 4 godzinach 5,81 vs 9,13 l/100 km" style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">
    <rect x="56" y="11" width="12" height="12" rx="2" fill="var(--grn)"/>
    <text x="74" y="21" font-size="10.5" fill="var(--tx)">Lato (VI–VIII)</text>
    <rect x="200" y="11" width="12" height="12" rx="2" fill="var(--accent)"/>
    <text x="218" y="21" font-size="10.5" fill="var(--tx)">Zima (XII–II)</text>
    <line x1="54" y1="45" x2="652" y2="45" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="49" text-anchor="end" font-size="10" fill="var(--mu)">10</text>
    <line x1="54" y1="77" x2="652" y2="77" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="81" text-anchor="end" font-size="10" fill="var(--mu)">8</text>
    <line x1="54" y1="109" x2="652" y2="109" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="113" text-anchor="end" font-size="10" fill="var(--mu)">6</text>
    <line x1="54" y1="141" x2="652" y2="141" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="145" text-anchor="end" font-size="10" fill="var(--mu)">4</text>
    <line x1="54" y1="173" x2="652" y2="173" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="177" text-anchor="end" font-size="10" fill="var(--mu)">2</text>
    <line x1="54" y1="205" x2="652" y2="205" stroke="var(--brd-strong)"/>
    <text x="46" y="34" text-anchor="end" font-size="9.5" fill="var(--mu)">l/100</text>
    <rect x="101" y="121" width="54" height="84" rx="3" fill="var(--grn)"/>
    <text x="128" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--grn)">5,28</text>
    <rect x="165" y="111" width="54" height="94" rx="3" fill="var(--accent)"/>
    <text x="192" y="104" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--tx)">5,89</text>
    <text x="160" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">Ciepły silnik*</text>
    <text x="160" y="238" text-anchor="middle" font-size="9.5" fill="var(--mu)">postój do 30 min</text>
    <text x="160" y="253" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">+0,61 l zimą</text>
    <rect x="301" y="126" width="54" height="79" rx="3" fill="var(--grn)"/>
    <text x="328" y="119" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--grn)">4,91</text>
    <rect x="365" y="94" width="54" height="111" rx="3" fill="var(--accent)"/>
    <text x="392" y="87" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--tx)">6,94</text>
    <text x="360" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">Wystudzony*</text>
    <text x="360" y="238" text-anchor="middle" font-size="9.5" fill="var(--mu)">30 min – 2 godz.</text>
    <text x="360" y="253" text-anchor="middle" font-size="10" font-weight="700" fill="var(--tx2)">+2,03 l zimą</text>
    <rect x="501" y="112" width="54" height="93" rx="3" fill="var(--grn)"/>
    <text x="528" y="105" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--grn)">5,81</text>
    <rect x="565" y="59" width="54" height="146" rx="3" fill="var(--accent)"/>
    <text x="592" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent)">9,13</text>
    <text x="560" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent)">Zimny start</text>
    <text x="560" y="238" text-anchor="middle" font-size="9.5" fill="var(--mu)">postój ponad 4 godz.</text>
    <text x="560" y="253" text-anchor="middle" font-size="10" font-weight="700" fill="var(--accent)">+3,33 l zimą</text>
  </svg>
</div>

<p>Wnioski są proste: gdy zimą wyjeżdżasz autem rozgrzanym po krótkiej przerwie, nawet na 3–10 km spalanie schodzi poniżej 6 litrów — prawie tak jak latem. Skok do ponad 9 l/100 km dzieje się wtedy, gdy samochód musi jednocześnie nagrzać wychłodzony silnik, baterię i wnętrze.</p>

<h2>2. Skąd wzięło się dodatkowe 16,5 litra benzyny przez całą zimę?</h2>
<p>Poniżej pełny podział wszystkich moich zimowych i letnich przejazdów według długości trasy. Ostatnia kolumna pokazuje, ile dodatkowych litrów paliwa pochłonęła zima w porównaniu z tym, ile auto spaliłoby na tym samym dystansie latem:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Długość trasy</th>
        <th class="num">Zima (trasy · km · spalanie)</th>
        <th class="num">Lato (trasy · km · spalanie)</th>
        <th class="num">Zimne starty (Z vs L)</th>
        <th class="num">Dodatkowe paliwo zimą</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Poniżej 3 km</strong></td>
        <td class="num">36 · 47 km · <strong>9,76 l</strong></td>
        <td class="num">50 · 62 km · 6,21 l</td>
        <td class="num">17% vs 30%</td>
        <td class="num">+1,68 l</td>
      </tr>
      <tr class="row-warn">
        <td><strong>3–5 km</strong></td>
        <td class="num">20 · 82 km · <strong>10,61 l</strong></td>
        <td class="num">32 · 126 km · 6,02 l</td>
        <td class="num">75% vs 53%</td>
        <td class="num">+3,78 l</td>
      </tr>
      <tr>
        <td><strong>5–10 km</strong></td>
        <td class="num">33 · 226 km · <strong>6,88 l</strong></td>
        <td class="num">28 · 199 km · 5,11 l</td>
        <td class="num">36% vs 57%</td>
        <td class="num">+3,99 l</td>
      </tr>
      <tr>
        <td><strong>10–30 km</strong>*</td>
        <td class="num">13* · 246 km · <strong>4,83 l</strong></td>
        <td class="num">16 · 230 km · 4,69 l</td>
        <td class="num">31% vs 56%</td>
        <td class="num">+0,35 l*</td>
      </tr>
      <tr class="row-hi">
        <td><strong>30 km i więcej</strong></td>
        <td class="num">15 · 1 058 km · <strong>5,46 l</strong></td>
        <td class="num">35 · 3 469 km · 4,83 l</td>
        <td class="num">40% vs 20%</td>
        <td class="num"><strong>+6,73 l</strong></td>
      </tr>
      <tr class="row-total">
        <td>RAZEM</td>
        <td class="num">117 · 1 658 km · 5,94 l</td>
        <td class="num">161 · 4 086 km · 4,89 l</td>
        <td class="num">—</td>
        <td class="num"><strong>+16,53 l</strong></td>
      </tr>
    </tbody>
  </table>
</div>
<p><small style="color:var(--mu)">*W grupie 10–30 km miałem zimą tylko 13 tras i rzadziej startowałem na zimno niż latem (31% vs 56%), więc malutkiej różnicy w tym jednym wierszu nie warto uogólniać.</small></p>

<p>Dwie rzeczy od razu rzucają się w oczy:</p>
<ul>
  <li><strong>Krótkie odcinki straszą na ekranie, ale kosztują zaskakująco mało:</strong> w mroźne dni stycznia i lutego dojazdy 3,5–5 km potrafiły pokazać <strong>11,6–14,4 l/100 km</strong> (rekord: 4,7 km za 14,4 l). Wszystkie 56 zimowych jazd poniżej 5 km razem wzięte dołożyły jednak względem lata tylko <strong>5,46 litra paliwa</strong> — czyli ok. <strong>31 zł</strong> za całą zimę.</li>
  <li><strong>Najwięcej dodatkowego paliwa (+6,73 l, czyli 41%) zjadły długie trasy od 30 km w górę:</strong> tu winne są głównie gęstsze zimne powietrze, opony zimowe i mokra nawierzchnia — rzeczy, na które ustawienie pokrętła ogrzewania prawie nie ma wpływu.</li>
</ul>

<h2>3. Dlaczego silnik hybrydy włącza się zimą na postoju?</h2>
<p>W zwykłej hybrydzie (takiej bez ładowania z gniazdka) ogrzewanie kabiny działa tak samo jak w zwykłym aucie spalinowym — ciepło daje nagrzany płyn chłodzący z silnika benzynowego (nowsze Toyoty odzyskują też część ciepła ze spalin, żeby płyn nagrzewał się szybciej, ale nie mają elektrycznej pompy ciepła jak auta na prąd). Dlatego silnik uruchamia się na światłach z trzech prostych powodów:</p>
<ol>
  <li><strong>Żeby nie zmarznąć w środku:</strong> gdy ogrzewanie jest włączone, a na postoju temperatura płynu spada, komputer sam odpala silnik benzynowy — nawet jeśli bateria jest pełna.</li>
  <li><strong>Poranne rozgrzewanie po starcie:</strong> po odpaleniu zimnego auta silnik przez pierwszą chwilę zawsze pracuje na nieco wyższych obrotach, żeby szybko rozgrzać układ wydechowy i katalizator.</li>
  <li><strong>Zimna bateria ma mniejszą wydajność:</strong> na mrozie bateria przyjmuje i oddaje mniej prądu, a jednocześnie działają dmuchawa, ogrzewanie szyb i światła, więc silnik częściej ją doładowuje.</li>
</ol>

<h2>4. Czy warto rozgrzewać hybrydę na postoju?</h2>
<p>W normalnych zimowych warunkach <strong>długie grzanie auta na parkingu przed jazdą nie ma sensu</strong>:</p>
<ul>
  <li><strong>Podczas spokojnej jazdy silnik nagrzewa się szybciej:</strong> oczyść szyby, odczekaj kilkanaście sekund i po prostu spokojnie rusz. Paliwo zużyte na rozgrzewanie od razu pracuje wtedy na przejechane kilometry.</li>
  <li><strong>Ile pali hybryda na postoju?</strong> W zimowych zapisach 2–3-minutowe odśnieżanie i wyjazd z parkingu (zapisane jako 0,1 km) potrafią pokazać absurdalne <strong>74 l/100 km</strong>. Spokojnie — to tylko efekt dzielenia przez sto metrów jazdy; realnie znika wtedy raptem ok. <strong>0,04–0,11 litra</strong>. Dłuższe postoje z cieplejszych miesięcy podpowiadają z kolei ok. 0,04–0,07 l na 10 minut (zimą przy grzaniu kabiny trochę więcej).</li>
  <li><strong>Warto pamiętać o przepisach:</strong> polskie prawo (art. 60 ust. 2 pkt 3 Prawa o ruchu drogowym) zabrania zostawiania włączonego silnika podczas postoju ponad minutę w terenie zabudowanym na drogach publicznych i w strefach ruchu (korek i światła oczywiście się do tego nie wliczają). Lepiej więc najpierw odśnieżyć auto na wyłączonym zapłonie, a dopiero potem ruszać.</li>
</ul>

<h2>5. Jak rozsądnie ustawić ogrzewanie zimą? (Praktyczne wskazówki)</h2>
<p>Aplikacja nie zapisuje ustawień klimatyzacji ani temperatury na zewnątrz, więc poniższe punkty to moje praktyczne obserwacje z jazdy, a nie pomiar z pliku:</p>
<ol>
  <li><strong>Ustaw 19–20°C zamiast 23–24°C:</strong> mniejsze zapotrzebowanie na ciepło sprawia, że na krótkich dojazdach silnik spalinowy chętniej gaśnie na światłach.</li>
  <li><strong>Korzystaj z podgrzewanych foteli i kierownicy na pierwszych kilometrach:</strong> grzeją niemal od razu (znacznie szybciej niż nawiew z zimnego silnika), więc nie musisz odkręcać ogrzewania na maksimum.</li>
  <li><strong>Włącz tryb S-FLOW lub ECO w klimatyzacji (jeśli masz go w aucie):</strong> w wielu Toyotach panel klimatyzacji potrafi kierować ciepło tylko na zajęte fotele zamiast grzać całą pustą kabinę.</li>
  <li><strong>Nie wyłączaj na siłę przycisku A/C przy wilgoci:</strong> w hybrydach Toyoty klimatyzacja jest elektryczna i zimą przede wszystkim osusza powietrze, żeby nie parowały szyby. Główne paliwo idzie na grzanie kabiny z silnika, nie na samo odparowanie szyb.</li>
  <li><strong>Zachowaj zdrowy rozsądek:</strong> cała moja zimowa nadwyżka ze wszystkich trzech miesięcy to ok. <strong>93 zł</strong> (a z samych krótkich tras poniżej 5 km raptem <strong>31 zł</strong>). Nie warto marznąć ani jechać z zaparowaną szybą dla zaoszczędzenia kilkunastu złotych w sezonie.</li>
</ol>

<div class="method-box">
  <div class="method-box-title">Dla dociekliwych: skąd pochodzą dane i jakie mają ograniczenia?</div>
  Liczby pochodzą z mojego rocznego pliku MyToyota CSV z Toyoty Corolli Hybrid Kombi 2024 (01.12.2025 – 27.11.2026): 117 tras zimowych (XII–II, 1 658,4 km, 98,5 l) oraz 161 letnich (VI–VIII, 4 085,7 km, 199,8 l), na podstawie wskazań komputera pokładowego (bez paragonów z tankowań). Przeliczenie na złotówki opiera się na średniej cenie Pb95 z zimy 2025/2026 (ok. 5,65 zł/l wg e-petrol). Plik nie zapisuje temperatury otoczenia ani ustawień ogrzewania, a dystans zaokrągla do 0,1 km (stąd szacunkowe widełki 0,04–0,11 l na krótkim postoju). Podgrupy z liczbą przejazdów poniżej 15 (9–13 tras) oznaczyłem gwiazdką jako mniejsze próby.
</div>
<p>Zobacz też pełny wpływ krótkich tras na 18 miesiącach danych w <a href="../krotkie-trasy-zimny-silnik-spalanie-hybrydy/">artykule o krótkich trasach</a>, <a href="../roczny-koszt-paliwa-toyota-corolla-hybrid-10-tys-km/">roczny rachunek za paliwo z 10 129 km</a> oraz <a href="../hybryda-czy-benzyna-realne-koszty-paliwa-punkt-zwrotu/">porównanie kosztów hybryda vs benzyna z kalkulatorem zwrotu</a>.</p>
""",
            "faq": [
                {
                    "q": "Dlaczego w hybrydzie zimą silnik spalinowy włącza się na postoju, skoro bateria jest naładowana?",
                    "a": "W zwykłej hybrydzie ciepło do ogrzewania kabiny pochodzi z płynu chłodzącego silnika benzynowego. Gdy ogrzewanie jest włączone, a płyn stygnie podczas stania na światłach lub w korku, komputer uruchamia silnik, żeby utrzymać ciepło w środku — niezależnie od naładowania baterii."
                },
                {
                    "q": "O ile więcej pali Toyota Corolla Hybrid zimą na krótkich dojazdach?",
                    "a": "W moim roku jazdy na trasach 3–10 km zimny start (po ponad 4 godzinach postoju) spalił zimą średnio 9,13 l/100 km wobec 5,81 l/100 km latem (+3,33 l/100 km). Natomiast gdy silnik był już rozgrzany po krótkiej przerwie do 30 minut, zima dołożyła tylko ok. 0,6 l/100 km (5,89 vs 5,28 l)."
                },
                {
                    "q": "Ile pieniędzy kosztuje cała zimowa nadwyżka paliwa w hybrydzie?",
                    "a": "Przez trzy zimowe miesiące (117 tras, 1 658 km) zima dołożyła u mnie łącznie 16,5 litra paliwa względem letnich wyników — czyli około 93 zł (przy ok. 5,65 zł/l). Z tego tylko ok. 31 zł (5,5 l) pochodziło z krótkich tras poniżej 5 km, a aż 41% z długich wyjazdów od 30 km w górę."
                },
                {
                    "q": "Czy podgrzewanie foteli pozwala spalić mniej paliwa zimą niż mocny nawiew?",
                    "a": "Na krótkich dojazdach to bardzo sensowny nawyk — fotele grzeją szybciej niż nawiew z zimnego silnika i pozwalają ustawić niższą temperaturę na panelu klimatyzacji. Nie mierzyłem tego jednak dokładnie w pliku z auta, bo aplikacja nie zapisuje ustawień ogrzewania."
                }
            ]
        },
        "en": {
            "slug": "hybrid-in-winter-heating-engine-idling-fuel-consumption-csv",
            "tag": "Winter & Heating",
            "read_time": "7 min read",
            "sample_label": "Driving Data: <strong>2024 Toyota Corolla Hybrid Wagon · 117 winter trips (1,658 km) vs. 161 summer trips (4,086 km)</strong>",
            "seo_title": "Hybrid in Winter: Engine Idling & Heating — MyAutoStats",
            "title": "Hybrid in Winter: Engine Idling & Cabin Heating (117-Trip CSV Analysis)",
            "meta_desc": "Why does a hybrid engine idle at red lights in winter? Across 117 Corolla Hybrid winter trips, cold heating added just 16.5 L total.",
            "lead": "Almost every hybrid owner hits the same surprise during their first winter: you stop at a red light with a healthy battery bar, yet the petrol engine keeps running. I compared 117 winter drives from my Toyota Corolla Hybrid against summer trips to explain why it happens, how much extra fuel winter really costs, and how to heat the cabin sensibly without shivering.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Winter vs. Summer</span>
    <span class="rkpi-val" style="color:var(--gold)">5.94 vs 4.89</span>
    <span class="rkpi-sub">+1.05 l/100 km (+21.5%)*</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">3–10 km · Cold Engine</span>
    <span class="rkpi-val" style="color:var(--gold)">9.13 vs 5.81</span>
    <span class="rkpi-sub">winter vs. summer (+3.33 l/100)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">3–10 km · Warm Engine</span>
    <span class="rkpi-val" style="color:var(--grn)">5.89 vs 5.28</span>
    <span class="rkpi-sub">+0.61 l/100 (smaller groups*)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Total 3-Month Winter Extra</span>
    <span class="rkpi-val" style="color:var(--accent)">+16.5 L</span>
    <span class="rkpi-sub">roughly €22–€27 all winter</span>
  </div>
</div>
<p><small style="color:var(--mu)">*My separate <a href="../hybrid-winter-vs-summer-fuel-consumption/">18-month winter vs. summer report</a> showed +16.0% across a broader cool season; here I compare calendar winter (Dec–Feb) directly against summer (Jun–Aug) within one year.</small></p>

<div class="key-findings">
  <div class="key-findings-title">Headline Findings From One Full Winter (117 Trips)</div>
  <ul>
    <li><strong>A cold engine drives the biggest winter spike:</strong> on 3–10 km city trips after sitting over 4 hours, my Corolla burned <strong>9.13 l/100 km</strong> in winter versus <strong>5.89 l/100 km</strong> when still warm (parked under 30 min) — over 3.2 liters more. In summer, cold vs. warm differed by barely half a liter (5.81 vs. 5.28 l).</li>
    <li><strong>The entire winter added just 16.5 liters of extra fuel:</strong> roughly €22–€27 over three full months. Freezing in the cabin to save a few euros makes zero financial sense.</li>
    <li><strong>Short errands are only part of the winter bill:</strong> hops under 5 km added <strong>+5.5 liters</strong> (a third of the extra fuel), 5–10 km trips added <strong>+4.0 liters</strong>, and a full <strong>+6.7 liters</strong> (41%) came from long trips of 30 km or more — driven by winter tires, cold dense air, and wet roads.</li>
    <li><strong>Engine idling at traffic lights is normal heating behavior:</strong> in a self-charging hybrid, cabin heat comes from warm engine coolant. When the coolant cools down while stopped, the car starts the petrol engine just to keep the cabin warm.</li>
  </ul>
</div>

<h2>1. Cold Engine vs. Warm Engine: How Much Does Frost Really Add?</h2>
<p>Over three winter months (Dec–Feb) I drove 117 trips (1,658 km, averaging <strong>5.94 l/100 km</strong>), compared to 161 summer trips (4,086 km, <strong>4.89 l/100 km</strong>). For an apples-to-apples view, here are everyday <strong>3–10 km</strong> drives grouped by how long the car sat parked beforehand:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Time Parked Before Starting (3–10 km Trips)</th>
        <th class="num">Winter (Dec–Feb)</th>
        <th class="num">Summer (Jun–Aug)</th>
        <th class="num">Winter Penalty</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>Warm engine</strong> <small>(parked up to 30 min)</small>*</td>
        <td class="num"><strong>5.89 l/100</strong> <small>(11 trips*)</small></td>
        <td class="num"><strong>5.28 l/100</strong> <small>(9 trips*)</small></td>
        <td class="num">+0.61 l/100*</td>
      </tr>
      <tr>
        <td><strong>Partly cooled</strong> <small>(30 min – 2 hrs)</small></td>
        <td class="num"><strong>6.94 l/100</strong> <small>(13 trips*)</small></td>
        <td class="num"><strong>4.91 l/100</strong> <small>(17 trips)</small></td>
        <td class="num">+2.03 l/100</td>
      </tr>
      <tr class="row-warn">
        <td><strong>Cold start</strong> <small>(parked over 4 hrs)</small></td>
        <td class="num"><span class="tbl-pill bad">9.13 l/100</span> <small>(27 trips)</small></td>
        <td class="num"><strong>5.81 l/100</strong> <small>(33 trips)</small></td>
        <td class="num"><strong>+3.33 l/100</strong></td>
      </tr>
    </tbody>
  </table>
</div>
<p><small style="color:var(--mu)">*Groups marked with an asterisk have fewer than 15 trips (9–13 drives), so treat those rows as indicative.</small></p>

<div class="data-box">
  <div class="data-box-title">3–10 km Drives: How Park Time Multiplies Winter Fuel Use (l/100 km)</div>
  <svg viewBox="0 0 680 262" role="img" aria-label="Grouped bar chart comparing summer and winter fuel economy on 3–10 km drives: warm engine 5.28 vs 5.89 l, partly cooled 4.91 vs 6.94 l, cold start after over 4 hours 5.81 vs 9.13 l/100 km" style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">
    <rect x="56" y="11" width="12" height="12" rx="2" fill="var(--grn)"/>
    <text x="74" y="21" font-size="10.5" fill="var(--tx)">Summer (Jun–Aug)</text>
    <rect x="220" y="11" width="12" height="12" rx="2" fill="var(--accent)"/>
    <text x="238" y="21" font-size="10.5" fill="var(--tx)">Winter (Dec–Feb)</text>
    <line x1="54" y1="45" x2="652" y2="45" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="49" text-anchor="end" font-size="10" fill="var(--mu)">10</text>
    <line x1="54" y1="77" x2="652" y2="77" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="81" text-anchor="end" font-size="10" fill="var(--mu)">8</text>
    <line x1="54" y1="109" x2="652" y2="109" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="113" text-anchor="end" font-size="10" fill="var(--mu)">6</text>
    <line x1="54" y1="141" x2="652" y2="141" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="145" text-anchor="end" font-size="10" fill="var(--mu)">4</text>
    <line x1="54" y1="173" x2="652" y2="173" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="177" text-anchor="end" font-size="10" fill="var(--mu)">2</text>
    <line x1="54" y1="205" x2="652" y2="205" stroke="var(--brd-strong)"/>
    <text x="46" y="34" text-anchor="end" font-size="9.5" fill="var(--mu)">l/100</text>
    <rect x="101" y="121" width="54" height="84" rx="3" fill="var(--grn)"/>
    <text x="128" y="114" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--grn)">5.28</text>
    <rect x="165" y="111" width="54" height="94" rx="3" fill="var(--accent)"/>
    <text x="192" y="104" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--tx)">5.89</text>
    <text x="160" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">Warm engine*</text>
    <text x="160" y="238" text-anchor="middle" font-size="9.5" fill="var(--mu)">parked ≤ 30 min</text>
    <text x="160" y="253" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">+0.61 l in winter</text>
    <rect x="301" y="126" width="54" height="79" rx="3" fill="var(--grn)"/>
    <text x="328" y="119" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--grn)">4.91</text>
    <rect x="365" y="94" width="54" height="111" rx="3" fill="var(--accent)"/>
    <text x="392" y="87" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--tx)">6.94</text>
    <text x="360" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">Partly cooled*</text>
    <text x="360" y="238" text-anchor="middle" font-size="9.5" fill="var(--mu)">30 min – 2 hrs</text>
    <text x="360" y="253" text-anchor="middle" font-size="10" font-weight="700" fill="var(--tx2)">+2.03 l in winter</text>
    <rect x="501" y="112" width="54" height="93" rx="3" fill="var(--grn)"/>
    <text x="528" y="105" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--grn)">5.81</text>
    <rect x="565" y="59" width="54" height="146" rx="3" fill="var(--accent)"/>
    <text x="592" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent)">9.13</text>
    <text x="560" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent)">Cold start</text>
    <text x="560" y="238" text-anchor="middle" font-size="9.5" fill="var(--mu)">parked over 4 hrs</text>
    <text x="560" y="253" text-anchor="middle" font-size="10" font-weight="700" fill="var(--accent)">+3.33 l in winter</text>
  </svg>
</div>

<p>The takeaway is clear: once the car is already warmed up from an earlier errand, even winter 3–10 km drives drop below 6 liters — very close to summer. The jump past 9 l/100 km happens when the car has to warm a cold engine, cold battery, and cold cabin all at once.</p>

<h2>2. Where Did All +16.5 Extra Winter Liters Come From?</h2>
<p>Here is every winter and summer trip broken down by distance. The last column shows how many extra liters winter burned compared to summer fuel rates over the exact same winter mileage:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Trip Distance</th>
        <th class="num">Winter (trips · km · fuel)</th>
        <th class="num">Summer (trips · km · fuel)</th>
        <th class="num">Cold Starts (W vs S)</th>
        <th class="num">Extra Winter Fuel</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Under 3 km</strong></td>
        <td class="num">36 · 47 km · <strong>9.76 l</strong></td>
        <td class="num">50 · 62 km · 6.21 l</td>
        <td class="num">17% vs 30%</td>
        <td class="num">+1.68 L</td>
      </tr>
      <tr class="row-warn">
        <td><strong>3–5 km</strong></td>
        <td class="num">20 · 82 km · <strong>10.61 l</strong></td>
        <td class="num">32 · 126 km · 6.02 l</td>
        <td class="num">75% vs 53%</td>
        <td class="num">+3.78 L</td>
      </tr>
      <tr>
        <td><strong>5–10 km</strong></td>
        <td class="num">33 · 226 km · <strong>6.88 l</strong></td>
        <td class="num">28 · 199 km · 5.11 l</td>
        <td class="num">36% vs 57%</td>
        <td class="num">+3.99 L</td>
      </tr>
      <tr>
        <td><strong>10–30 km</strong>*</td>
        <td class="num">13* · 246 km · <strong>4.83 l</strong></td>
        <td class="num">16 · 230 km · 4.69 l</td>
        <td class="num">31% vs 56%</td>
        <td class="num">+0.35 L*</td>
      </tr>
      <tr class="row-hi">
        <td><strong>30 km and up</strong></td>
        <td class="num">15 · 1,058 km · <strong>5.46 l</strong></td>
        <td class="num">35 · 3,469 km · 4.83 l</td>
        <td class="num">40% vs 20%</td>
        <td class="num"><strong>+6.73 L</strong></td>
      </tr>
      <tr class="row-total">
        <td>TOTAL</td>
        <td class="num">117 · 1,658 km · 5.94 l</td>
        <td class="num">161 · 4,086 km · 4.89 l</td>
        <td class="num">—</td>
        <td class="num"><strong>+16.53 L</strong></td>
      </tr>
    </tbody>
  </table>
</div>
<p><small style="color:var(--mu)">*Only 13 winter trips fell into 10–30 km, with fewer cold starts than summer (31% vs. 56%), so don't over-read that tiny gap.</small></p>

<ul>
  <li><strong>Short winter hops produce scary dash screens, but modest extra fuel:</strong> frosty Jan/Feb runs of 3.5–5 km peaked at <strong>11.6–14.4 l/100 km</strong>. Yet all 56 winter trips under 5 km combined added just <strong>5.46 liters</strong> above summer rates (a third of the winter excess).</li>
  <li><strong>Long trips (30 km+) accounted for 41% of the extra fuel (+6.73 L):</strong> cold dense air, winter tires, and wet roads add roughly 0.64 l/100 km over a thousand kilometers — largely out of reach of cabin-heat tweaks.</li>
</ul>

<h2>3. Why Does a Hybrid Engine Start While Stopped in Winter?</h2>
<p>In a regular self-charging hybrid, cabin heat still comes from hot engine coolant (modern Toyotas also recover heat from exhaust gases to warm coolant faster, though they do not have a full electric heat pump like EVs). The petrol engine therefore kicks in at stops for three simple reasons:</p>
<ol>
  <li><strong>Keeping the cabin warm:</strong> when the heater is on and coolant cools down at traffic lights, the car restarts the petrol engine to keep the heater hot — even with plenty of battery charge.</li>
  <li><strong>Brief cold-start warm-up:</strong> right after starting from cold, the engine runs a short warm-up cycle to bring the exhaust and catalytic converter up to temperature.</li>
  <li><strong>Cold battery limits:</strong> cold batteries accept and deliver less power while blowers, defrosters, and lights pull load, so the engine recharges the battery more often.</li>
</ol>

<h2>4. Should You Warm Up a Hybrid at Idle?</h2>
<ul>
  <li><strong>Gentle driving warms the engine faster than idling:</strong> clear the windows, wait 15–30 seconds, and drive off smoothly. The fuel used to warm up immediately moves you down the road.</li>
  <li><strong>How much fuel does idling actually use?</strong> Two or three minutes of clearing snow and pulling out of a parking spot (logged as 0.1 km) can flash a wild <strong>74 l/100 km</strong> on screen — simply because fuel gets divided by 100 meters. In reality that is roughly <strong>0.04–0.11 liters</strong>. Longer waits in warmer months suggest around 0.04–0.07 L per 10 minutes (a bit higher in winter with heating running).</li>
  <li><strong>Local anti-idling laws:</strong> many European countries (including Poland) prohibit leaving an engine idling for over a minute during non-traffic stops in built-up public areas — another practical reason to scrape snow off before turning the car on.</li>
</ul>

<h2>5. Sensible Winter Heating Habits (Practical Tips)</h2>
<p>Because the car app does not log outside temperature or climate settings, these are everyday driving tips rather than lab measurements:</p>
<ol>
  <li><strong>Set 19–20°C instead of 23–24°C:</strong> gentler heat demand lets the petrol engine shut off sooner at traffic lights on short city hops.</li>
  <li><strong>Use heated seats and steering wheel early on:</strong> they warm up much faster than air from a cold engine, keeping you comfortable without cranking the heater.</li>
  <li><strong>Use S-FLOW or ECO climate mode if equipped:</strong> many Toyotas can direct warm air just to occupied seats rather than heating the entire empty cabin.</li>
  <li><strong>Keep A/C on when windows mist up:</strong> Toyota hybrids use an electric compressor; defogging uses very little energy compared to heating coolant for the cabin.</li>
  <li><strong>Keep the cost in perspective:</strong> across three whole winter months, my total winter excess was <strong>16.5 liters</strong> (and just 5.5 liters on short hops under 5 km). Sensible habits are great, but freezing behind fogged glass is never worth it.</li>
</ol>

<div class="method-box">
  <div class="method-box-title">For the curious: how the data was compiled</div>
  Numbers come from my 12-month MyToyota CSV export for a 2024 Toyota Corolla Hybrid Touring Sports (Dec 1, 2025 – Nov 27, 2026): 117 winter trips (Dec–Feb, 1,658.4 km, 98.5 L) vs. 161 summer trips (Jun–Aug, 4,085.7 km, 199.8 L), based on trip-computer readings without pump receipts. The app does not record ambient temperature or HVAC settings and rounds distance to 0.1 km (hence the 0.04–0.11 L range for short idle moves). Subgroups under 15 trips (9–13 drives) are marked with an asterisk.
</div>
<p>For broader context across the whole year, see my <a href="../short-trips-cold-engine-hybrid-mpg/">short-journey cold-start study</a>, the <a href="../toyota-corolla-hybrid-annual-fuel-cost-10000-km/">10,129 km annual fuel bill</a>, and the <a href="../hybrid-vs-gas-real-fuel-cost-break-even/">hybrid vs. gas break-even comparison &amp; calculator</a>.</p>
""",
            "faq": [
                {
                    "q": "Why does my hybrid engine run at idle in winter when the battery is charged?",
                    "a": "Self-charging hybrids heat the cabin using warm engine coolant. When the heater is on and coolant cools down at traffic lights, the car restarts the petrol engine to keep the cabin warm — regardless of battery charge."
                },
                {
                    "q": "How much more fuel does a Toyota Corolla Hybrid burn on short winter trips?",
                    "a": "On 3–10 km drives, cold starts (parked over 4 hours) averaged 9.13 l/100 km in winter vs. 5.81 l/100 km in summer (+3.33 l/100 km). When the engine was already warm (parked up to 30 min), winter added just ~0.6 l/100 km (5.89 vs. 5.28 l)."
                },
                {
                    "q": "How much extra fuel does a whole winter actually add in a hybrid?",
                    "a": "Across three winter months (117 trips, 1,658 km), winter added 16.5 liters of fuel compared to summer rates — 5.5 L from short hops under 5 km, 4.0 L from 5–10 km drives, and 6.7 L (41%) from longer trips of 30 km+."
                },
                {
                    "q": "Do heated seats use less fuel than cranking the cabin heater?",
                    "a": "On short winter drives it is a smart habit — heated seats warm up faster than cold engine coolant and let you keep a lower temperature setpoint, though I did not measure it directly because the app does not log climate settings."
                }
            ]
        }
    },
    {
        "id": "corolla-hybrid-speed-u-curve-slow-traffic-vs-highway",
        "is_csv_study": True,
        "published": "2026-12-14",
        "updated": "2026-12-20",
        "temporal_coverage": "2025-12/2026-11",
        "tags": ["toyota-corolla-hybrid", "spalanie-hybrydy", "autostrada", "mytoyota-csv"],
        "pl": {
            "slug": "przy-jakiej-predkosci-hybryda-pali-najmniej-krzywa-u-csv",
            "tag": "Prędkość i spalanie",
            "read_time": "6 min czytania",
            "sample_label": "Dane z jazdy: <strong>Toyota Corolla Hybrid Kombi 2024 · pełny rok jazdy (527 przejazdów, 10 129 km)</strong>",
            "seo_title": "Przy jakiej prędkości hybryda pali najmniej? — MyAutoStats",
            "title": "Przy jakiej prędkości hybryda pali najmniej? „Krzywa U” z 527 tras CSV",
            "meta_desc": "Przy jakiej prędkości hybryda pali najmniej? Rok jazdy Corollą Hybrid pokazuje jedno: płynne 30–65 km/h (~4,5 l/100 km), nie korek.",
            "lead": "O hybrydach często mówi się w skrócie: „najlepiej czują się w korku, bo jadą na prądzie, a na trasie palą dużo”. Sprawdziłem to na całym roku jazdy Toyotą Corollą Hybrid (527 przejazdów i ponad 10 100 km). Wyniki ułożyły się w wyraźny kształt litery U — i pokazały, że największym sprzymierzeńcem hybrydy wcale nie jest stanie w korku, tylko płynna jazda.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Korki (poniżej 20 km/h)</span>
    <span class="rkpi-val" style="color:var(--gold)">6,28 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">34 trasy od 5 km · na ciepło: 5,69*</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Złoty punkt (30–45 km/h)</span>
    <span class="rkpi-val" style="color:var(--grn)">4,55 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">64 trasy · na ciepło: 4,29 l/100</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Podmiejskie (45–65 km/h)</span>
    <span class="rkpi-val" style="color:var(--grn)">4,58 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">48 tras · na ciepło: 4,44 l/100</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Szybka trasa (od 90 km/h)</span>
    <span class="rkpi-val" style="color:var(--accent)">5,44 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">21 tras · 3 813 km · na ciepło: 5,44*</span>
  </div>
</div>
<p><small style="color:var(--mu)">*Pokazane 4 z 6 przedziałów prędkości dla tras od 5 km w górę. Dla ciepłego silnika (postój do godziny) w korkach było tylko 8 przejazdów, a na szybkiej trasie 11 — traktuj te dwa wyniki orientacyjnie.</small></p>

<div class="key-findings">
  <div class="key-findings-title">Najważniejsze wnioski z całego roku jazdy</div>
  <ul>
    <li><strong>Złoty punkt hybrydy to płynna jazda ze średnią 30–65 km/h, nie stanie w korku:</strong> przy takim tempie spalanie wyniosło <strong>4,55–4,58 l/100 km</strong> (a na ciepłym silniku spadło do <strong>4,29–4,44 l/100 km</strong>). To aż ok. <strong>1,7 litra mniej</strong> niż w gęstym, wolnym ruchu poniżej 20 km/h.</li>
    <li><strong>Kształt litery U widać nawet na rozgrzanym silniku:</strong> gdy auto stało najwyżej godzinę, spalanie najpierw spada z <strong>5,69 l/100 km</strong> (poniżej 20 km/h) przez <strong>4,84 l</strong> (20–30 km/h) do minimum <strong>4,29 l/100 km</strong> (30–45 km/h), a na szybkiej trasie znów rośnie do <strong>5,44 l/100 km</strong>.</li>
    <li><strong>Dlaczego w surowych danych korek (6,28 l) wypada gorzej niż ekspresówka (5,44 l)?</strong> Głównie przez zimny silnik. Ponad trzy czwarte moich bardzo wolnych przejazdów zaczynało się po dłuższym postoju, co podbijało wynik do 6,46 l/100 km. Na ciepłym silniku różnica prawie znika (5,69 vs 5,44 l), a zwykła jazda po mieście (20–30 km/h) wygrywa już z ekspresówką wyraźnie (<strong>4,84 l/100 km</strong>).</li>
    <li><strong>Ta sama zasada działa na trasach tej samej długości (5–15 km):</strong> im płynniej jedziesz, tym mniej paliwa znika — od <strong>6,28 l/100 km</strong> w korkach, przez <strong>5,39 l</strong> w wolnym mieście, aż do <strong>5,00 l/100 km</strong> na płynnych arteriach.</li>
  </ul>
</div>

<h2>1. Pełna „krzywa U”: ile pali hybryda przy różnych prędkościach?</h2>
<p>Wszystkie dane pochodzą z mojego rocznego dziennika przejazdów w Toyocie Corolli Hybrid kombi (527 przejazdów, ponad 10 100 km, średnia z całego roku <strong>5,17 l/100 km</strong>).</p>
<p>Żeby pojedyncze podjazdy po bułki czy przestawianie auta pod blokiem nie psuły obrazu, w tabeli skupiam się głównie na trasach <strong>od 5 km w górę</strong> (278 przejazdów, czyli prawie 94% rocznego dystansu) — a obok pokazuję też szerszy wariant od 3 km. Prędkość w tabeli to <strong>średnia z całej trasy</strong> (od uruchomienia do zgaszenia auta, razem ze światłami i parkowaniem), więc przedział poniżej 20 km/h to po prostu gęste miasto i korki.</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Średnia prędkość z całej trasy</th>
        <th class="num">Trasy od 3 km (liczba · km)</th>
        <th class="num">Spalanie (od 3 km)</th>
        <th class="num">Trasy od 5 km (liczba · km)</th>
        <th class="num">Spalanie (od 5 km)</th>
        <th class="num">Typowa długość trasy</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>0–20 km/h</strong> <small style="color:var(--mu)">(wolny ruch / korki)</small></td>
        <td class="num">98 · 490 km</td>
        <td class="num"><span class="tbl-pill bad">7,22 l/100</span></td>
        <td class="num">34 · 221 km</td>
        <td class="num"><span class="tbl-pill bad">6,28 l/100</span></td>
        <td class="num">6,2 km</td>
      </tr>
      <tr>
        <td><strong>20–30 km/h</strong> <small style="color:var(--mu)">(wolne miasto)</small></td>
        <td class="num">139 · 931 km</td>
        <td class="num">5,42 l/100</td>
        <td class="num">99 · 780 km</td>
        <td class="num">5,32 l/100</td>
        <td class="num">6,6 km</td>
      </tr>
      <tr class="row-best">
        <td><strong>30–45 km/h</strong> <small style="color:var(--mu)">(płynne miasto / arterie)</small></td>
        <td class="num">73 · 1 334 km</td>
        <td class="num"><span class="tbl-pill good">4,55 l/100</span></td>
        <td class="num">64 · 1 298 km</td>
        <td class="num"><span class="tbl-pill good">4,55 l/100</span></td>
        <td class="num">15,2 km</td>
      </tr>
      <tr class="row-best">
        <td><strong>45–65 km/h</strong> <small style="color:var(--mu)">(drogi podmiejskie / krajowe)</small></td>
        <td class="num">48 · 2 235 km</td>
        <td class="num"><span class="tbl-pill good">4,58 l/100</span></td>
        <td class="num">48 · 2 235 km</td>
        <td class="num"><span class="tbl-pill good">4,58 l/100</span></td>
        <td class="num">40,2 km</td>
      </tr>
      <tr>
        <td><strong>65–90 km/h</strong> <small style="color:var(--mu)">(trasy mieszane)*</small></td>
        <td class="num">12 · 1 162 km</td>
        <td class="num">4,71 l/100</td>
        <td class="num">12 · 1 162 km</td>
        <td class="num">4,71 l/100</td>
        <td class="num">76,2 km</td>
      </tr>
      <tr class="row-hi">
        <td><strong>od 90 km/h w górę</strong> <small style="color:var(--mu)">(ekspresówka / autostrada)</small></td>
        <td class="num">21 · 3 813 km</td>
        <td class="num">5,44 l/100</td>
        <td class="num">21 · 3 813 km</td>
        <td class="num">5,44 l/100</td>
        <td class="num">185,9 km</td>
      </tr>
      <tr class="row-total">
        <td>RAZEM</td>
        <td class="num">391 · 9 965 km</td>
        <td class="num">5,13 l/100</td>
        <td class="num">278 · 9 509 km</td>
        <td class="num">5,03 l/100</td>
        <td class="num">—</td>
      </tr>
    </tbody>
  </table>
</div>
<p><small style="color:var(--mu)">*W przedziale 65–90 km/h miałem tylko 12 przejazdów, więc ten wynik jest bardziej orientacyjny.</small></p>

<div class="data-box">
  <div class="data-box-title">Krzywa U: spalanie hybrydy w zależności od średniej prędkości (trasy od 5 km)</div>
  <svg viewBox="0 0 680 266" role="img" aria-label="Wykres krzywej U spalania hybrydy w zależności od prędkości: od 6,28 l w korkach do 4,55 l przy 30–65 km/h i 5,44 l powyżej 90 km/h" style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">
    <rect x="250" y="36" width="200" height="179" fill="var(--grn)" fill-opacity="0.09" rx="4"/>
    <text x="350" y="50" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">ZŁOTY PUNKT (30–65 km/h)</text>
    <line x1="56" y1="83" x2="650" y2="83" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="48" y="87" text-anchor="end" font-size="10" fill="var(--mu)">6,0</text>
    <line x1="56" y1="113" x2="650" y2="113" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="48" y="117" text-anchor="end" font-size="10" fill="var(--mu)">5,5</text>
    <line x1="56" y1="143" x2="650" y2="143" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="48" y="147" text-anchor="end" font-size="10" fill="var(--mu)">5,0</text>
    <line x1="56" y1="173" x2="650" y2="173" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="48" y="177" text-anchor="end" font-size="10" fill="var(--mu)">4,5</text>
    <line x1="56" y1="203" x2="650" y2="203" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="48" y="207" text-anchor="end" font-size="10" fill="var(--mu)">4,0</text>
    <line x1="56" y1="215" x2="650" y2="215" stroke="var(--brd-strong)"/>
    <text x="48" y="57" text-anchor="end" font-size="9.5" fill="var(--mu)">l/100</text>
    <polyline fill="none" stroke="var(--grn)" stroke-width="2" stroke-dasharray="5 4" points="85,102 191,153 297,186 403,177 509,159 615,117"/>
    <polyline fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="85,66 191,124 297,170 403,168 509,160 615,117"/>
    <circle cx="85" cy="102" r="3.5" fill="var(--grn)"/>
    <circle cx="191" cy="153" r="3.5" fill="var(--grn)"/>
    <circle cx="297" cy="186" r="4" fill="var(--grn)"/>
    <circle cx="403" cy="177" r="3.5" fill="var(--grn)"/>
    <text x="85" y="118" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--grn)">5,69</text>
    <text x="191" y="169" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--grn)">4,84</text>
    <text x="297" y="202" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">4,29</text>
    <text x="403" y="193" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--grn)">4,44</text>
    <circle cx="85" cy="66" r="5" fill="var(--accent)"/>
    <circle cx="191" cy="124" r="5" fill="var(--accent)"/>
    <circle cx="297" cy="170" r="5.5" fill="var(--grn)" stroke="var(--card)" stroke-width="1.5"/>
    <circle cx="403" cy="168" r="5.5" fill="var(--grn)" stroke="var(--card)" stroke-width="1.5"/>
    <circle cx="509" cy="160" r="5" fill="var(--accent)"/>
    <circle cx="615" cy="117" r="5" fill="var(--accent)"/>
    <text x="85" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tx)">6,28</text>
    <text x="191" y="112" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tx)">5,32</text>
    <text x="297" y="158" text-anchor="middle" font-size="12" font-weight="700" fill="var(--grn)">4,55</text>
    <text x="403" y="156" text-anchor="middle" font-size="12" font-weight="700" fill="var(--grn)">4,58</text>
    <text x="509" y="148" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tx)">4,71</text>
    <text x="615" y="104" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tx)">5,44</text>
    <text x="85" y="236" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">0–20</text>
    <text x="85" y="251" text-anchor="middle" font-size="9.5" fill="var(--mu)">Korki</text>
    <text x="191" y="236" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">20–30</text>
    <text x="191" y="251" text-anchor="middle" font-size="9.5" fill="var(--mu)">Wolne miasto</text>
    <text x="297" y="236" text-anchor="middle" font-size="11" font-weight="700" fill="var(--grn)">30–45</text>
    <text x="297" y="251" text-anchor="middle" font-size="9.5" fill="var(--grn)">Płynne miasto</text>
    <text x="403" y="236" text-anchor="middle" font-size="11" font-weight="700" fill="var(--grn)">45–65</text>
    <text x="403" y="251" text-anchor="middle" font-size="9.5" fill="var(--grn)">Podmiejskie</text>
    <text x="509" y="236" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">65–90</text>
    <text x="509" y="251" text-anchor="middle" font-size="9.5" fill="var(--mu)">Mieszane</text>
    <text x="615" y="236" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">90+ km/h</text>
    <text x="615" y="251" text-anchor="middle" font-size="9.5" fill="var(--mu)">Ekspresówka</text>
    <line x1="60" y1="18" x2="84" y2="18" stroke="var(--accent)" stroke-width="3"/>
    <text x="90" y="22" font-size="10.5" fill="var(--tx)">Wszystkie trasy od 5 km</text>
    <line x1="275" y1="18" x2="299" y2="18" stroke="var(--grn)" stroke-width="2" stroke-dasharray="5 4"/>
    <text x="305" y="22" font-size="10.5" fill="var(--grn)">Ciepły silnik (postój do 60 min)</text>
  </svg>
</div>

<p>Wykres mówi sam za siebie: spalanie jest najwyższe po lewej stronie (powolne toczenie się w korku), najniższe pośrodku między <strong>30 a 65 km/h</strong> (i wciąż bardzo dobre aż do 90 km/h), a na szybkich trasach znów idzie w górę do <strong>5,44 l/100 km</strong> (o jeździe ekspresówkami i autostradami napisałem osobno w <a href="../spalanie-toyota-corolla-hybrid-autostrada-120-vs-140/">artykule o trasach 120 vs 140 km/h</a>).</p>

<h2>2. Czy to na pewno prędkość, czy zimny silnik i pora roku?</h2>
<p>Ktoś spostrzegawczy od razu zapyta: <em>zaraz, przecież trasy w korkach miały zwykle po 6 km, a wyjazdy na ekspresówkę po 186 km — może w mieście wynik psuje tylko rozgrzewanie silnika?</em> Świetne pytanie. Żeby się nie oszukiwać, sprawdziłem to na trzy sposoby.</p>

<h3>Ciepły kontra zimny silnik</h3>
<p>Podzieliłem przejazdy od 5 km w górę na te po krótkiej przerwie (do godziny postoju — silnik jest jeszcze ciepły) oraz po dłuższym postoju (ponad godzinę):</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Średnia prędkość (trasy od 5 km)</th>
        <th class="num">Ciepły silnik (do 60 min postoju)</th>
        <th class="num">Zimny start (ponad 60 min)</th>
        <th class="num">Ile dokłada zimny start?</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>0–20 km/h</strong></td>
        <td class="num"><strong>5,69 l/100</strong> <small>(8 tras*)</small></td>
        <td class="num"><strong>6,46 l/100</strong> <small>(26 tras)</small></td>
        <td class="num">+0,77 l/100</td>
      </tr>
      <tr>
        <td><strong>20–30 km/h</strong></td>
        <td class="num"><strong>4,84 l/100</strong> <small>(27 tras)</small></td>
        <td class="num"><strong>5,47 l/100</strong> <small>(71 tras)</small></td>
        <td class="num">+0,63 l/100</td>
      </tr>
      <tr class="row-best">
        <td><strong>30–45 km/h</strong></td>
        <td class="num"><span class="tbl-pill good">4,29 l/100</span> <small>(20 tras)</small></td>
        <td class="num"><strong>4,68 l/100</strong> <small>(44 trasy)</small></td>
        <td class="num">+0,39 l/100</td>
      </tr>
      <tr class="row-best">
        <td><strong>45–65 km/h</strong></td>
        <td class="num"><span class="tbl-pill good">4,44 l/100</span> <small>(27 tras)</small></td>
        <td class="num"><strong>4,74 l/100</strong> <small>(21 tras)</small></td>
        <td class="num">+0,30 l/100</td>
      </tr>
      <tr>
        <td><strong>65–90 km/h</strong></td>
        <td class="num"><strong>4,73 l/100</strong> <small>(10 tras*)</small></td>
        <td class="num"><strong>4,62 l/100</strong> <small>(2 trasy*)</small></td>
        <td class="num">−0,11 l/100*</td>
      </tr>
      <tr class="row-hi">
        <td><strong>od 90 km/h w górę</strong></td>
        <td class="num"><strong>5,44 l/100</strong> <small>(11 tras*)</small></td>
        <td class="num"><strong>5,43 l/100</strong> <small>(10 tras*)</small></td>
        <td class="num">−0,01 l/100</td>
      </tr>
    </tbody>
  </table>
</div>
<p><small style="color:var(--mu)">*Gwiazdką oznaczyłem grupy z małą liczbą przejazdów (poniżej 15) — zwłaszcza 2 trasy i 8 tras warto traktować orientacyjnie.</small></p>

<p>To rozbicie wyjaśnia wszystko bardzo uczciwie:</p>
<ul>
  <li><strong>Krzywa U zostaje nawet na ciepłym silniku:</strong> spalanie spada z 5,69 l/100 km w korkach, przez 4,84 l w wolnym mieście, do rewelacyjnych <strong>4,29 l/100 km</strong> przy 30–45 km/h, a potem znów rośnie do 5,44 l na ekspresówce.</li>
  <li><strong>To zimny start robi największą krzywdę korkom:</strong> na długiej trasie ekspresowej zimny silnik nie ma żadnego znaczenia (5,44 vs 5,43 l — rozgrzewanie ginie na blisko 200 km). W wolnym ruchu poniżej 20 km/h zimny start podbija wynik z 5,69 do 6,46 l/100 km. Gdy zostawimy same ciepłe starty, korki i ekspresówka są już bardzo blisko siebie.</li>
  <li><strong>Po rozgrzaniu zwykłe miasto (20–30 km/h) wygrywa z ekspresówką:</strong> spaliło <strong>4,84 l/100 km</strong> (na 27 przejazdach), czyli o 0,6 l mniej niż szybka trasa.</li>
</ul>

<h3>Trasy podobnej długości (tylko 5–15 km)</h3>
<p>A co, jeśli weźmiemy wyłącznie typowe dojazdy miejskie i podmiejskie o długości <strong>5–15 km</strong>? Wtedy również im płynniej jedziesz, tym mniejszy rachunek:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Średnia prędkość (trasy 5–15 km)</th>
        <th class="num">Liczba tras</th>
        <th class="num">Łączny dystans</th>
        <th class="num">Typowa długość</th>
        <th class="num">Średnie spalanie</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>0–20 km/h</strong></td>
        <td class="num">34</td>
        <td class="num">221 km</td>
        <td class="num">6,2 km</td>
        <td class="num"><strong>6,28 l/100 km</strong></td>
      </tr>
      <tr>
        <td><strong>20–30 km/h</strong></td>
        <td class="num">93</td>
        <td class="num">664 km</td>
        <td class="num">6,4 km</td>
        <td class="num"><strong>5,39 l/100 km</strong></td>
      </tr>
      <tr class="row-best">
        <td><strong>30–45 km/h</strong></td>
        <td class="num">32</td>
        <td class="num">331 km</td>
        <td class="num">10,1 km</td>
        <td class="num"><strong>5,00 l/100 km</strong></td>
      </tr>
      <tr>
        <td><strong>45–70 km/h</strong> <small style="color:var(--mu)">(tylko 6 tras)</small></td>
        <td class="num">6*</td>
        <td class="num">58 km</td>
        <td class="num">9,2 km</td>
        <td class="num"><strong>4,98 l/100 km</strong></td>
      </tr>
    </tbody>
  </table>
</div>

<h3>Ciepła połowa roku (maj–wrzesień) kontra chłodna (październik–kwiecień)</h3>
<p>W obu porach roku dno krzywej wypada dokładnie w tym samym miejscu (30–65 km/h), natomiast chłód najmocniej uderza właśnie w wolne korki — podnosząc spalanie o ponad litr na setkę:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Średnia prędkość (trasy od 5 km)</th>
        <th class="num">Ciepłe miesiące (V–IX)</th>
        <th class="num">Chłodne miesiące (X–IV)</th>
        <th class="num">Ile dokłada chłód?</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>0–20 km/h</strong></td>
        <td class="num"><strong>5,69 l/100</strong> <small>(14 tras*)</small></td>
        <td class="num"><strong>6,73 l/100</strong> <small>(20 tras)</small></td>
        <td class="num">+1,04 l/100</td>
      </tr>
      <tr>
        <td><strong>20–30 km/h</strong></td>
        <td class="num"><strong>4,78 l/100</strong> <small>(41 tras)</small></td>
        <td class="num"><strong>5,67 l/100</strong> <small>(58 tras)</small></td>
        <td class="num">+0,89 l/100</td>
      </tr>
      <tr class="row-best">
        <td><strong>30–45 km/h</strong></td>
        <td class="num"><span class="tbl-pill good">4,40 l/100</span> <small>(35 tras)</small></td>
        <td class="num"><strong>4,73 l/100</strong> <small>(29 tras)</small></td>
        <td class="num">+0,33 l/100</td>
      </tr>
      <tr class="row-best">
        <td><strong>45–65 km/h</strong></td>
        <td class="num"><span class="tbl-pill good">4,41 l/100</span> <small>(31 tras)</small></td>
        <td class="num"><strong>4,90 l/100</strong> <small>(17 tras)</small></td>
        <td class="num">+0,49 l/100</td>
      </tr>
      <tr>
        <td><strong>65–90 km/h</strong></td>
        <td class="num"><strong>4,66 l/100</strong> <small>(9 tras*)</small></td>
        <td class="num"><strong>5,15 l/100</strong> <small>(3 trasy*)</small></td>
        <td class="num">+0,49 l/100*</td>
      </tr>
      <tr class="row-hi">
        <td><strong>od 90 km/h w górę</strong></td>
        <td class="num"><strong>5,34 l/100</strong> <small>(16 tras)</small></td>
        <td class="num"><strong>5,86 l/100</strong> <small>(5 tras*)</small></td>
        <td class="num">+0,52 l/100*</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>3. Jeden czerwcowy dzień: dlaczego pojedynczy ekran potrafi zmylić</h2>
<p>Najlepiej widać to na przykładzie jednego ciepłego dnia w czerwcu, kiedy miałem dwa wolne przejazdy po mieście i wieczorny powrót ekspresówką do domu:</p>
<ul>
  <li><strong>Przejazd po mieście nr 1 (wielki korek):</strong> 9,4 km w 58 minut — średnia zaledwie <strong>9,7 km/h</strong>, po ok. półtorej godziny postoju. Spalanie: <strong>6,1 l/100 km</strong>.</li>
  <li><strong>Przejazd po mieście nr 2 (później tego samego popołudnia):</strong> 9,7 km w 37 minut — średnia <strong>15,7 km/h</strong>, po prawie dwóch godzinach postoju. Spalanie: <strong>5,0 l/100 km</strong>.</li>
  <li><strong>Wieczorny powrót ekspresówką:</strong> 286 km w 2,5 godziny — średnia <strong>113,8 km/h</strong> (na ciepłym silniku po krótkim postoju). Spalanie: <strong>5,4 l/100 km</strong>.</li>
</ul>
<p>Tego samego popołudnia dwa przejazdy po zakorkowanym mieście dały wynik raz <strong>wyższy</strong> od ekspresówki (6,1 l przy pełzaniu 10 km/h), a raz <strong>niższy</strong> (5,0 l przy 16 km/h). Dlatego pojedyncze zdjęcie zegarów nic nie udowadnia — prawdę widać dopiero na całym roku jazdy.</p>

<h2>4. Dlaczego wykres układa się w literę U?</h2>
<p>Powody są bardzo proste i życiowe:</p>
<ol>
  <li><strong>W korku czas leci, a kilometry nie:</strong> przejechanie 6 km w dużym korku potrafi zająć 25–30 minut. Całe paliwo zużyte na rozgrzanie silnika, klimatyzację, ogrzewanie czy doładowywanie baterii dzieli się wtedy przez bardzo mały dystans. Przy płynnej jeździe 40–60 km/h w te same 25 minut robisz 2–3 razy więcej kilometrów.</li>
  <li><strong>Krótkie miejskie trasy prawie zawsze zaczynają się na zimno:</strong> w wolnym ruchu ponad trzy czwarte moich przejazdów zaczynało się po dłuższym postoju, a na długiej trasie rozgrzewanie silnika w ogóle nie ma znaczenia (więcej o tym przeczytasz w <a href="../krotkie-trasy-zimny-silnik-spalanie-hybrydy/">artykule o krótkich trasach</a>).</li>
  <li><strong>Hybryda potrzebuje ruchu, żeby odzyskiwać energię:</strong> przy pełzaniu 5–10 km/h w długim zatorze mała bateria hybrydowa szybko się rozładowuje i silnik spalinowy musi ją doładować, a z hamowania prawie nie ma czego odzyskać. Przy płynnym 40–60 km/h hybryda często żegluje na prądzie i zbiera energię przed światłami (zobacz <a href="../jak-jezdzic-hybryda-zeby-malo-palila/">poradnik oszczędnej jazdy hybrydą</a>). Powyżej 90 km/h głównym wrogiem staje się już po prostu opór powietrza.</li>
</ol>

<h2>5. Co z tego wynika dla kierowcy?</h2>
<ul>
  <li><strong>Jeśli możesz wybrać, wybieraj płynniejszą trasę:</strong> nawet jeśli obwodnica albo większa arteria jest o 1–2 km dłuższa niż zakorkowane centrum, hybryda zwykle spali na niej mniej (4,4–4,7 l/100 km zamiast 5,7–6,7 l w korku) i dojedziesz szybciej.</li>
  <li><strong>Miasto nadal jest mocną stroną hybrydy — po prostu nie stojący korek:</strong> na rozgrzanym silniku normalna, spokojna jazda miejska (średnio 20–30 km/h) dała u mnie <strong>4,84 l/100 km</strong>, czyli wyraźnie mniej niż ekspresówka (5,44 l) i dużo mniej niż zwykłe auto benzynowe w tych samych warunkach.</li>
</ul>

<div class="method-box">
  <div class="method-box-title">Dla dociekliwych: skąd dokładnie pochodzą dane?</div>
  Wszystkie liczby pochodzą z jednego rocznego pliku MyToyota CSV z mojej Toyoty Corolli Hybrid Kombi 2024 (01.12.2025 – 27.11.2026, 527 kompletnych tras z 537 wierszy; 10 manewrów do 0,2 km nie miało zapisu spalania; łącznie 10 129,1 km, średnia ważona dystansem 5,17 l/100 km z komputera pokładowego). Prędkość to średnia z całej trasy (dystans podzielony przez czas od startu do zgaszenia auta), a „typowa długość” w tabeli to mediana. Podgrupy z liczbą przejazdów poniżej 15 (zwłaszcza 2, 3, 5 i 8 tras) oznaczyłem gwiazdką jako małe próby.
</div>
<p>Chcesz sprawdzić, jak te różnice przekładają się na pieniądze w porównaniu ze zwykłą benzyną? Zobacz <a href="../hybryda-czy-benzyna-realne-koszty-paliwa-punkt-zwrotu/">porównanie kosztów hybryda vs benzyna z interaktywnym kalkulatorem zwrotu</a>.</p>
""",
            "faq": [
                {
                    "q": "Przy jakiej prędkości hybryda pali najmniej?",
                    "a": "W moim całym roku jazdy Toyotą Corollą Hybrid (trasy od 5 km w górę) najniższe spalanie wypadało przy płynnej jeździe ze średnią 30–65 km/h: 4,55–4,58 l/100 km w skali roku oraz 4,29–4,44 l/100 km na ciepłym silniku."
                },
                {
                    "q": "Czy hybryda naprawdę pali w korku więcej niż na ekspresówce?",
                    "a": "W surowych wynikach z całego roku tak: wolne korki poniżej 20 km/h dały średnio 6,28 l/100 km wobec 5,44 l/100 km na ekspresówce. Głównym powodem jest jednak zimny silnik na krótkich miejskich odcinkach — po rozgrzaniu różnica spada prawie do zera (5,69 vs 5,44 l)."
                },
                {
                    "q": "Ile pali Toyota Corolla Hybrid w zwykłym mieście po rozgrzaniu?",
                    "a": "Przy spokojnym miejskim tempie (średnia 20–30 km/h, trasy od 5 km) na ciepłym silniku spalanie wyniosło u mnie 4,84 l/100 km — czyli o 0,6 l/100 km mniej niż na szybkich trasach (5,44 l/100 km)."
                },
                {
                    "q": "Jak sprawdzić własną krzywą spalania od prędkości?",
                    "a": "Wyeksportuj roczny plik CSV z aplikacji MyToyota i wrzuć go do MyAutoStats — narzędzie samo policzy średnią prędkość i realne spalanie każdej trasy bezpośrednio w Twojej przeglądarce."
                }
            ]
        },
        "en": {
            "slug": "what-speed-gives-best-hybrid-fuel-economy-u-curve-csv",
            "tag": "Speed & Fuel Economy",
            "read_time": "6 min read",
            "sample_label": "Driving Data: <strong>2024 Toyota Corolla Hybrid Wagon · full year of driving (527 trips, 10,129 km)</strong>",
            "seo_title": "Best Hybrid Fuel Economy Speed (CSV) — MyAutoStats",
            "title": "What Speed Gives the Best Hybrid Fuel Economy? U-Curve From 527 CSV Trips",
            "meta_desc": "What speed gives the best hybrid MPG? A full year in a Corolla Hybrid shows smooth 30–65 km/h (~4.5 l/100 km), not stop-and-go traffic.",
            "lead": "You often hear the same shorthand about hybrids: “they love traffic jams because they run on electric, and struggle on highways.” I put that to the test across a full year of driving a Toyota Corolla Hybrid (527 trips, over 10,100 km). The numbers formed a clear U-curve — showing that a hybrid's best friend is smooth flowing traffic, not gridlock.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Gridlock (under 20 km/h)</span>
    <span class="rkpi-val" style="color:var(--gold)">6.28 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">34 trips (5 km+) · warm: 5.69*</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Sweet spot (30–45 km/h)</span>
    <span class="rkpi-val" style="color:var(--grn)">4.55 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">64 trips · warm: 4.29 l/100</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Suburban (45–65 km/h)</span>
    <span class="rkpi-val" style="color:var(--grn)">4.58 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">48 trips · warm: 4.44 l/100</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Fast highway (90+ km/h)</span>
    <span class="rkpi-val" style="color:var(--accent)">5.44 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">21 trips · 3,813 km · warm: 5.44*</span>
  </div>
</div>
<p><small style="color:var(--mu)">*4 of 6 speed brackets shown for trips of 5 km or more. Warm-start counts (parked under an hour) are small in gridlock (8 trips) and on fast highways (11 trips), so treat those two numbers as indicative.</small></p>

<div class="key-findings">
  <div class="key-findings-title">Headline Takeaways From One Full Year</div>
  <ul>
    <li><strong>The real hybrid sweet spot is smooth 30–65 km/h driving, not stop-and-go gridlock:</strong> at those speeds, fuel use sat at <strong>4.55–4.58 l/100 km</strong> (and dropped to <strong>4.29–4.44 l/100 km</strong> on a warm engine) — roughly <strong>1.7 liters less</strong> than crawling under 20 km/h.</li>
    <li><strong>The U-curve still holds on a warm engine:</strong> when parked for under an hour, fuel use drops from <strong>5.69 l/100 km</strong> (under 20 km/h) through <strong>4.84 l</strong> (20–30 km/h) to a low of <strong>4.29 l/100 km</strong> (30–45 km/h), then climbs back to <strong>5.44 l/100 km</strong> on fast highways.</li>
    <li><strong>Why did crawling traffic (6.28 l) burn more than highways (5.44 l) in the raw numbers?</strong> Mostly cold starts. Over three-quarters of my slowest drives started after the car sat for over an hour (averaging 6.46 l/100 km). On a warm engine that gap nearly vanishes (5.69 vs. 5.44 l), while ordinary city driving (20–30 km/h) clearly beats the highway at <strong>4.84 l/100 km</strong>.</li>
    <li><strong>The same pattern holds on trips of the same length (5–15 km):</strong> smoother traffic always cuts fuel use — from <strong>6.28 l/100 km</strong> in gridlock, to <strong>5.39 l</strong> in slow city driving, down to <strong>5.00 l/100 km</strong> on flowing urban roads.</li>
  </ul>
</div>

<h2>1. The Full U-Curve: Fuel Use Across 6 Speed Brackets</h2>
<p>All numbers come from a full year in my 2024 Toyota Corolla Hybrid wagon: 527 trips and over 10,100 km, with an overall computer average of <strong>5.17 l/100 km</strong>.</p>
<p>To keep parking-lot shuffles and tiny 1 km errands from skewing the picture, I focus mainly on trips of <strong>5 km or more</strong> (278 drives, covering nearly 94% of my yearly mileage), with a 3 km+ column alongside it for reference. Speed here is the <strong>trip average from start to finish</strong> (including traffic lights and parking), so under 20 km/h represents heavy city traffic and crawls.</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Trip Average Speed</th>
        <th class="num">Trips 3 km+ (count · km)</th>
        <th class="num">Fuel (3 km+)</th>
        <th class="num">Trips 5 km+ (count · km)</th>
        <th class="num">Fuel (5 km+)</th>
        <th class="num">Typical Trip Length</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>0–20 km/h</strong> <small style="color:var(--mu)">(gridlock / crawl)</small></td>
        <td class="num">98 · 490 km</td>
        <td class="num"><span class="tbl-pill bad">7.22 l/100</span></td>
        <td class="num">34 · 221 km</td>
        <td class="num"><span class="tbl-pill bad">6.28 l/100</span></td>
        <td class="num">6.2 km</td>
      </tr>
      <tr>
        <td><strong>20–30 km/h</strong> <small style="color:var(--mu)">(slow city)</small></td>
        <td class="num">139 · 931 km</td>
        <td class="num">5.42 l/100</td>
        <td class="num">99 · 780 km</td>
        <td class="num">5.32 l/100</td>
        <td class="num">6.6 km</td>
      </tr>
      <tr class="row-best">
        <td><strong>30–45 km/h</strong> <small style="color:var(--mu)">(flowing city / arterials)</small></td>
        <td class="num">73 · 1,334 km</td>
        <td class="num"><span class="tbl-pill good">4.55 l/100</span></td>
        <td class="num">64 · 1,298 km</td>
        <td class="num"><span class="tbl-pill good">4.55 l/100</span></td>
        <td class="num">15.2 km</td>
      </tr>
      <tr class="row-best">
        <td><strong>45–65 km/h</strong> <small style="color:var(--mu)">(suburban / country roads)</small></td>
        <td class="num">48 · 2,235 km</td>
        <td class="num"><span class="tbl-pill good">4.58 l/100</span></td>
        <td class="num">48 · 2,235 km</td>
        <td class="num"><span class="tbl-pill good">4.58 l/100</span></td>
        <td class="num">40.2 km</td>
      </tr>
      <tr>
        <td><strong>65–90 km/h</strong> <small style="color:var(--mu)">(mixed highway)*</small></td>
        <td class="num">12 · 1,162 km</td>
        <td class="num">4.71 l/100</td>
        <td class="num">12 · 1,162 km</td>
        <td class="num">4.71 l/100</td>
        <td class="num">76.2 km</td>
      </tr>
      <tr class="row-hi">
        <td><strong>90+ km/h</strong> <small style="color:var(--mu)">(expressway / motorway)</small></td>
        <td class="num">21 · 3,813 km</td>
        <td class="num">5.44 l/100</td>
        <td class="num">21 · 3,813 km</td>
        <td class="num">5.44 l/100</td>
        <td class="num">185.9 km</td>
      </tr>
      <tr class="row-total">
        <td>TOTAL</td>
        <td class="num">391 · 9,965 km</td>
        <td class="num">5.13 l/100</td>
        <td class="num">278 · 9,509 km</td>
        <td class="num">5.03 l/100</td>
        <td class="num">—</td>
      </tr>
    </tbody>
  </table>
</div>
<p><small style="color:var(--mu)">*Only 12 trips fell into the 65–90 km/h bracket, so treat that row as indicative.</small></p>

<div class="data-box">
  <div class="data-box-title">The U-curve: hybrid fuel use by trip average speed (trips 5 km+)</div>
  <svg viewBox="0 0 680 266" role="img" aria-label="U-curve chart of hybrid fuel economy by speed: 6.28 l in gridlock, dropping to 4.55 l at 30–65 km/h, rising to 5.44 l at 90+ km/h" style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">
    <rect x="250" y="36" width="200" height="179" fill="var(--grn)" fill-opacity="0.09" rx="4"/>
    <text x="350" y="50" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">SWEET SPOT (30–65 km/h)</text>
    <line x1="56" y1="83" x2="650" y2="83" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="48" y="87" text-anchor="end" font-size="10" fill="var(--mu)">6.0</text>
    <line x1="56" y1="113" x2="650" y2="113" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="48" y="117" text-anchor="end" font-size="10" fill="var(--mu)">5.5</text>
    <line x1="56" y1="143" x2="650" y2="143" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="48" y="147" text-anchor="end" font-size="10" fill="var(--mu)">5.0</text>
    <line x1="56" y1="173" x2="650" y2="173" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="48" y="177" text-anchor="end" font-size="10" fill="var(--mu)">4.5</text>
    <line x1="56" y1="203" x2="650" y2="203" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="48" y="207" text-anchor="end" font-size="10" fill="var(--mu)">4.0</text>
    <line x1="56" y1="215" x2="650" y2="215" stroke="var(--brd-strong)"/>
    <text x="48" y="57" text-anchor="end" font-size="9.5" fill="var(--mu)">l/100</text>
    <polyline fill="none" stroke="var(--grn)" stroke-width="2" stroke-dasharray="5 4" points="85,102 191,153 297,186 403,177 509,159 615,117"/>
    <polyline fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="85,66 191,124 297,170 403,168 509,160 615,117"/>
    <circle cx="85" cy="102" r="3.5" fill="var(--grn)"/>
    <circle cx="191" cy="153" r="3.5" fill="var(--grn)"/>
    <circle cx="297" cy="186" r="4" fill="var(--grn)"/>
    <circle cx="403" cy="177" r="3.5" fill="var(--grn)"/>
    <text x="85" y="118" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--grn)">5.69</text>
    <text x="191" y="169" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--grn)">4.84</text>
    <text x="297" y="202" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">4.29</text>
    <text x="403" y="193" text-anchor="middle" font-size="10.5" font-weight="600" fill="var(--grn)">4.44</text>
    <circle cx="85" cy="66" r="5" fill="var(--accent)"/>
    <circle cx="191" cy="124" r="5" fill="var(--accent)"/>
    <circle cx="297" cy="170" r="5.5" fill="var(--grn)" stroke="var(--card)" stroke-width="1.5"/>
    <circle cx="403" cy="168" r="5.5" fill="var(--grn)" stroke="var(--card)" stroke-width="1.5"/>
    <circle cx="509" cy="160" r="5" fill="var(--accent)"/>
    <circle cx="615" cy="117" r="5" fill="var(--accent)"/>
    <text x="85" y="54" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tx)">6.28</text>
    <text x="191" y="112" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tx)">5.32</text>
    <text x="297" y="158" text-anchor="middle" font-size="12" font-weight="700" fill="var(--grn)">4.55</text>
    <text x="403" y="156" text-anchor="middle" font-size="12" font-weight="700" fill="var(--grn)">4.58</text>
    <text x="509" y="148" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tx)">4.71</text>
    <text x="615" y="104" text-anchor="middle" font-size="12" font-weight="700" fill="var(--tx)">5.44</text>
    <text x="85" y="236" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">0–20</text>
    <text x="85" y="251" text-anchor="middle" font-size="9.5" fill="var(--mu)">Gridlock</text>
    <text x="191" y="236" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">20–30</text>
    <text x="191" y="251" text-anchor="middle" font-size="9.5" fill="var(--mu)">Slow city</text>
    <text x="297" y="236" text-anchor="middle" font-size="11" font-weight="700" fill="var(--grn)">30–45</text>
    <text x="297" y="251" text-anchor="middle" font-size="9.5" fill="var(--grn)">Flowing city</text>
    <text x="403" y="236" text-anchor="middle" font-size="11" font-weight="700" fill="var(--grn)">45–65</text>
    <text x="403" y="251" text-anchor="middle" font-size="9.5" fill="var(--grn)">Suburban</text>
    <text x="509" y="236" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">65–90</text>
    <text x="509" y="251" text-anchor="middle" font-size="9.5" fill="var(--mu)">Mixed</text>
    <text x="615" y="236" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">90+ km/h</text>
    <text x="615" y="251" text-anchor="middle" font-size="9.5" fill="var(--mu)">Highway</text>
    <line x1="60" y1="18" x2="84" y2="18" stroke="var(--accent)" stroke-width="3"/>
    <text x="90" y="22" font-size="10.5" fill="var(--tx)">All trips (5 km+)</text>
    <line x1="255" y1="18" x2="279" y2="18" stroke="var(--grn)" stroke-width="2" stroke-dasharray="5 4"/>
    <text x="285" y="22" font-size="10.5" fill="var(--grn)">Warm engine (under 60 min stop)</text>
  </svg>
</div>

<p>The shape is unmistakable: fuel use peaks on the left (slow city crawl), hits bottom between <strong>30 and 65 km/h</strong> (staying efficient up to 90 km/h), and climbs back to <strong>5.44 l/100 km</strong> on fast highways (covered in detail in my <a href="../toyota-corolla-hybrid-highway-fuel-consumption-120-vs-140/">highway 120 vs. 140 km/h study</a>).</p>

<h2>2. Is It Really Speed, or Just Cold Engines and Winter?</h2>
<p>A sharp reader will immediately ask: <em>wait — crawling city trips were typically 6 km long, while highway trips were 186 km. Isn't engine warm-up doing most of the damage?</em> Fair question. To separate speed from warm-up, I checked the data three ways.</p>

<h3>Warm engine vs. cold start</h3>
<p>Here is how trips of 5 km or more split when the car was parked for under an hour (warm engine) versus over an hour (cold start):</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Trip Average Speed (5 km+)</th>
        <th class="num">Warm Engine (under 60 min)</th>
        <th class="num">Cold Start (over 60 min)</th>
        <th class="num">Cold-Start Penalty</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>0–20 km/h</strong></td>
        <td class="num"><strong>5.69 l/100</strong> <small>(8 trips*)</small></td>
        <td class="num"><strong>6.46 l/100</strong> <small>(26 trips)</small></td>
        <td class="num">+0.77 l/100</td>
      </tr>
      <tr>
        <td><strong>20–30 km/h</strong></td>
        <td class="num"><strong>4.84 l/100</strong> <small>(27 trips)</small></td>
        <td class="num"><strong>5.47 l/100</strong> <small>(71 trips)</small></td>
        <td class="num">+0.63 l/100</td>
      </tr>
      <tr class="row-best">
        <td><strong>30–45 km/h</strong></td>
        <td class="num"><span class="tbl-pill good">4.29 l/100</span> <small>(20 trips)</small></td>
        <td class="num"><strong>4.68 l/100</strong> <small>(44 trips)</small></td>
        <td class="num">+0.39 l/100</td>
      </tr>
      <tr class="row-best">
        <td><strong>45–65 km/h</strong></td>
        <td class="num"><span class="tbl-pill good">4.44 l/100</span> <small>(27 trips)</small></td>
        <td class="num"><strong>4.74 l/100</strong> <small>(21 trips)</small></td>
        <td class="num">+0.30 l/100</td>
      </tr>
      <tr>
        <td><strong>65–90 km/h</strong></td>
        <td class="num"><strong>4.73 l/100</strong> <small>(10 trips*)</small></td>
        <td class="num"><strong>4.62 l/100</strong> <small>(2 trips*)</small></td>
        <td class="num">−0.11 l/100*</td>
      </tr>
      <tr class="row-hi">
        <td><strong>90+ km/h</strong></td>
        <td class="num"><strong>5.44 l/100</strong> <small>(11 trips*)</small></td>
        <td class="num"><strong>5.43 l/100</strong> <small>(10 trips*)</small></td>
        <td class="num">−0.01 l/100</td>
      </tr>
    </tbody>
  </table>
</div>
<p><small style="color:var(--mu)">*Groups marked with an asterisk have fewer than 15 trips — treat the 2-trip and 8-trip figures as rough guides.</small></p>

<ul>
  <li><strong>The U-curve still holds on a warm engine:</strong> fuel use falls from 5.69 l/100 km in gridlock through 4.84 l in slow city driving to <strong>4.29 l/100 km</strong> at 30–45 km/h, then rises back to 5.44 l on fast highways.</li>
  <li><strong>Cold starts explain most of the raw “gridlock worse than highway” gap:</strong> on a 186 km highway trip, warm-up disappears completely (5.44 vs. 5.43 l), whereas in crawling city traffic it lifts fuel burn from 5.69 to 6.46 l/100 km. On warm starts alone, gridlock and highway driving end up very close.</li>
  <li><strong>Once warmed up, ordinary city driving (20–30 km/h) easily beats the highway:</strong> averaging <strong>4.84 l/100 km</strong> across 27 trips — 0.60 l/100 km less than fast highway runs.</li>
</ul>

<h3>Trips of the same length (5–15 km only)</h3>
<p>Looking strictly at everyday 5–15 km urban and suburban drives confirms the exact same trend — smoother flow saves fuel:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Trip Average Speed (5–15 km)</th>
        <th class="num">Trips</th>
        <th class="num">Total Distance</th>
        <th class="num">Typical Length</th>
        <th class="num">Average Fuel</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>0–20 km/h</strong></td>
        <td class="num">34</td>
        <td class="num">221 km</td>
        <td class="num">6.2 km</td>
        <td class="num"><strong>6.28 l/100 km</strong></td>
      </tr>
      <tr>
        <td><strong>20–30 km/h</strong></td>
        <td class="num">93</td>
        <td class="num">664 km</td>
        <td class="num">6.4 km</td>
        <td class="num"><strong>5.39 l/100 km</strong></td>
      </tr>
      <tr class="row-best">
        <td><strong>30–45 km/h</strong></td>
        <td class="num">32</td>
        <td class="num">331 km</td>
        <td class="num">10.1 km</td>
        <td class="num"><strong>5.00 l/100 km</strong></td>
      </tr>
      <tr>
        <td><strong>45–70 km/h</strong> <small style="color:var(--mu)">(only 6 trips)</small></td>
        <td class="num">6*</td>
        <td class="num">58 km</td>
        <td class="num">9.2 km</td>
        <td class="num"><strong>4.98 l/100 km</strong></td>
      </tr>
    </tbody>
  </table>
</div>

<h3>Warm months (May–Sep) vs. cool months (Oct–Apr)</h3>
<p>In both halves of the year, the bottom of the curve stays at 30–65 km/h — while cold weather hits crawling traffic hardest, adding over a full liter per 100 km:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Trip Average Speed (5 km+)</th>
        <th class="num">Warm Months (May–Sep)</th>
        <th class="num">Cool Months (Oct–Apr)</th>
        <th class="num">Cool-Weather Penalty</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>0–20 km/h</strong></td>
        <td class="num"><strong>5.69 l/100</strong> <small>(14 trips*)</small></td>
        <td class="num"><strong>6.73 l/100</strong> <small>(20 trips)</small></td>
        <td class="num">+1.04 l/100</td>
      </tr>
      <tr>
        <td><strong>20–30 km/h</strong></td>
        <td class="num"><strong>4.78 l/100</strong> <small>(41 trips)</small></td>
        <td class="num"><strong>5.67 l/100</strong> <small>(58 trips)</small></td>
        <td class="num">+0.89 l/100</td>
      </tr>
      <tr class="row-best">
        <td><strong>30–45 km/h</strong></td>
        <td class="num"><span class="tbl-pill good">4.40 l/100</span> <small>(35 trips)</small></td>
        <td class="num"><strong>4.73 l/100</strong> <small>(29 trips)</small></td>
        <td class="num">+0.33 l/100</td>
      </tr>
      <tr class="row-best">
        <td><strong>45–65 km/h</strong></td>
        <td class="num"><span class="tbl-pill good">4.41 l/100</span> <small>(31 trips)</small></td>
        <td class="num"><strong>4.90 l/100</strong> <small>(17 trips)</small></td>
        <td class="num">+0.49 l/100</td>
      </tr>
      <tr>
        <td><strong>65–90 km/h</strong></td>
        <td class="num"><strong>4.66 l/100</strong> <small>(9 trips*)</small></td>
        <td class="num"><strong>5.15 l/100</strong> <small>(3 trips*)</small></td>
        <td class="num">+0.49 l/100*</td>
      </tr>
      <tr class="row-hi">
        <td><strong>90+ km/h</strong></td>
        <td class="num"><strong>5.34 l/100</strong> <small>(16 trips)</small></td>
        <td class="num"><strong>5.86 l/100</strong> <small>(5 trips*)</small></td>
        <td class="num">+0.52 l/100*</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>3. One Warm June Day: Why a Single Dashboard Photo Misleads</h2>
<p>One warm June day from my log shows why cherry-picking a single trip proves nothing. That afternoon I had two slow city drives and an evening expressway return home:</p>
<ul>
  <li><strong>City drive #1 (heavy crawl):</strong> 9.4 km in 58 minutes — averaging just <strong>9.7 km/h</strong> after sitting for about 90 minutes. Result: <strong>6.1 l/100 km</strong>.</li>
  <li><strong>City drive #2 (later that afternoon):</strong> 9.7 km in 37 minutes — averaging <strong>15.7 km/h</strong> after nearly two hours parked. Result: <strong>5.0 l/100 km</strong>.</li>
  <li><strong>Evening expressway home:</strong> 286 km in 2.5 hours — averaging <strong>113.8 km/h</strong> on a warm engine. Result: <strong>5.4 l/100 km</strong>.</li>
</ul>
<p>On the very same warm day, two slow city drives landed on opposite sides of the highway result (6.1 l crawling at 10 km/h vs. 5.0 l at 16 km/h). Only looking across a full year reveals the real U-shaped pattern.</p>

<h2>4. Why Does the Curve Look Like a U?</h2>
<p>Three everyday reasons explain it:</p>
<ol>
  <li><strong>In gridlock, time keeps running while distance barely moves:</strong> driving 6 km in heavy traffic can take 25–30 minutes. Every bit of fuel used for engine warm-up, climate control, or battery recharging gets spread over very few kilometers. At a steady 40–60 km/h, the same 25 minutes covers 2–3 times more ground.</li>
  <li><strong>Short city trips usually start cold:</strong> over three-quarters of my crawling trips began after the car sat for over an hour, while warm-up disappears on a long highway journey (see my <a href="../short-trips-cold-engine-hybrid-mpg/">short-trip cold-start study</a>).</li>
  <li><strong>Hybrids need momentum to harvest free energy:</strong> creeping at 5–10 km/h drains the small hybrid battery until the petrol engine kicks in to recharge it, with almost no braking energy to recover. In smooth 40–60 km/h traffic, the car glides on electric power and regenerates before lights (see <a href="../how-to-drive-a-hybrid-for-best-fuel-economy/">how to drive a hybrid efficiently</a>). Above 90 km/h, wind resistance takes over.</li>
</ol>

<h2>5. What This Means on the Road</h2>
<ul>
  <li><strong>Pick the smoother route when you have a choice:</strong> even if a ring road or main arterial adds 1–2 km compared to a gridlocked city center, a hybrid usually uses less fuel on it (4.4–4.7 l/100 km vs. 5.7–6.7 l in heavy traffic) and gets you there faster.</li>
  <li><strong>City driving is still a hybrid strength — just not dead-stop gridlock:</strong> once warmed up, normal city driving (20–30 km/h average) returned <strong>4.84 l/100 km</strong>, clearly beating highway cruising (5.44 l) and running well below a comparable plain petrol car.</li>
</ul>

<div class="method-box">
  <div class="method-box-title">For the curious: how the data was compiled</div>
  All figures come from a single 12-month MyToyota CSV export from my 2024 Toyota Corolla Hybrid Touring Sports (Dec 1, 2025 – Nov 27, 2026; 527 complete trips out of 537 rows; 10 tiny moves under 0.2 km had no fuel readout; total 10,129.1 km; distance-weighted trip-computer average 5.17 l/100 km). Speed is door-to-door average (distance divided by start-to-stop time), and “typical trip length” is the median. Subgroups with fewer than 15 trips (especially 2, 3, 5, and 8 trips) are flagged with an asterisk as small samples.
</div>
<p>Want to see how this speed curve affects real ownership costs against a petrol car? Check my <a href="../hybrid-vs-gas-real-fuel-cost-break-even/">hybrid vs. gas cost comparison and break-even calculator</a>.</p>
""",
            "faq": [
                {
                    "q": "What speed gives the best fuel economy in a Toyota hybrid?",
                    "a": "Across my full year in a Toyota Corolla Hybrid (trips of 5 km+), the lowest fuel use came at smooth 30–65 km/h average speeds: 4.55–4.58 l/100 km year-round and 4.29–4.44 l/100 km on a warm engine."
                },
                {
                    "q": "Does a hybrid really burn more fuel in traffic jams than on the highway?",
                    "a": "In raw year-round figures, yes: crawling under 20 km/h averaged 6.28 l/100 km vs. 5.44 l/100 km on fast highways. However, cold starts on short urban trips cause most of that gap — on a warm engine, the two are nearly tied (5.69 vs. 5.44 l)."
                },
                {
                    "q": "How efficient is a Toyota Corolla Hybrid in normal city traffic once warmed up?",
                    "a": "In ordinary city driving (20–30 km/h average, trips 5 km+) on a warm engine, my Corolla Hybrid averaged 4.84 l/100 km — 0.60 l/100 km less than fast highway runs (5.44 l/100 km)."
                },
                {
                    "q": "How can I check my own speed vs. fuel economy curve?",
                    "a": "Export your yearly CSV file from the MyToyota app and drop it into MyAutoStats — it calculates average speed and real fuel economy for every trip locally in your browser."
                }
            ]
        }
    },
    {
        "id": "corolla-hybrid-under-4l-reality-vs-facebook",
        "is_csv_study": True,
        "published": "2026-12-11",
        "updated": "2026-12-20",
        "temporal_coverage": "2025-12/2026-11",
        "tags": ["toyota-corolla-hybrid", "spalanie-hybrydy", "krotkie-trasy", "mytoyota-csv"],
        "pl": {
            "slug": "spalanie-hybrydy-ponizej-4-litrow-facebook-vs-rzeczywistosc-csv",
            "tag": "Mity vs rzeczywistość",
            "read_time": "6 min czytania",
            "sample_label": "Dane z jazdy: <strong>Toyota Corolla Hybrid Kombi 2024 · pełny rok jazdy (527 przejazdów, 10 129 km)</strong>",
            "seo_title": "Hybryda < 4 l/100 km: FB vs rok jazdy — MyAutoStats",
            "title": "„3,5 l/100km na Facebooku” vs rzeczywistość: jak często hybryda naprawdę pali poniżej 4 litrów? (527 przejazdów CSV)",
            "meta_desc": "Jak często hybryda naprawdę pali poniżej 4 litrów? Sprawdziłem 527 przejazdów z całego roku: 8 na 10 kilometrów mieści się między 4,0 a 5,9 l/100 km.",
            "lead": "Na grupach właścicieli hybryd w sieci królują dwa zdjęcia z zegarów: albo rekordowe „3,5 l/100 km”, albo przerażające „9 l/100 km” z krótkiego podjazdu. Sprawdziłem cały mój rok jazdy Toyotą Corollą Hybrid (527 przejazdów i ponad 10 100 km). Wynik? Trójka z przodu to rzadkość — a ponad 8 na 10 przejechanych kilometrów mieści się spokojnie między 4 a 6 litrami.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Poniżej 4,0 l (trasy od 3 km)</span>
    <span class="rkpi-val" style="color:var(--grn)">7,9%</span>
    <span class="rkpi-sub">31 z 391 tras · 6,5% km roku</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Do 3,5 l (trasy od 3 km)</span>
    <span class="rkpi-val" style="color:var(--grn)">2,8%</span>
    <span class="rkpi-sub">11 z 391 tras (aż 7 w górach)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Codzienność (4,0–5,9 l)</span>
    <span class="rkpi-val" style="color:var(--accent)">81,0%</span>
    <span class="rkpi-sub">ponad 4/5 kilometrów roku</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Straszaki 8+ l (cały rok)</span>
    <span class="rkpi-val" style="color:var(--gold)">21,3%</span>
    <span class="rkpi-sub">112 z 527 jazd · tylko 2,8% km!</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Co naprawdę pokazał cały rok jazdy</div>
  <ul>
    <li><strong>3,5 l/100 km to rzadki wyjątek, nie codzienność:</strong> na 391 trasach od 3 km w górę wynik 3,5 litra albo mniej pojawił się tylko <strong>11 razy (2,8% tras, zaledwie 1,1% dystansu)</strong>. Z tego aż <strong>7 razy</strong> w górach, a na płaskiej drodze raptem <strong>4 razy</strong> — za każdym razem, gdy auto ruszało rozgrzane po 10–22 minutach postoju.</li>
    <li><strong>Wszystkie przejazdy poniżej 4 litrów to niecałe 8% tras (31 razy przez rok):</strong> kluczowy jest ciepły silnik. Po krótkiej przerwie do pół godziny trójka z przodu wpadała w <strong>13,3%</strong> jazd, a po dłuższym postoju (ponad 6 godzin) już tylko w <strong>3,7%</strong>.</li>
    <li><strong>Prawdziwa codzienność to 4,0–5,9 l/100 km:</strong> w tym przedziale zamknęło się aż <strong>81% całego rocznego przebiegu</strong> (36,4% między 4 a 5 l oraz 44,6% między 5 a 6 l). Średnia z całego roku na komputerze to <strong>5,17 l/100 km</strong>.</li>
    <li><strong>„Straszaki” po 8–10 litrów też oszukują:</strong> takie wskazanie pojawiło się w ponad co piątym uruchomieniu auta (112 razy), ale typowa długość takiego podjazdu to zaledwie <strong>1,7 km</strong>. Przez cały rok pochłonęły tylko <strong>28,8 litra paliwa</strong> — czyli jakieś dwie trzecie jednego baku.</li>
  </ul>
</div>

<h2>1. Jak naprawdę rozkłada się spalanie przez cały rok?</h2>
<p>Przez 12 miesięcy Toyota Corolla Hybrid zapisała u mnie <strong>527 kompletnych przejazdów</strong> o łącznej długości ponad <strong>10 100 km</strong> (średnia z komputera <strong>5,17 l/100 km</strong>). Ponieważ sporo z tych wpisów to krótkie podjazdy pod sklep czy manewry na parkingu, w tabeli poniżej pokazuję zarówno <strong>wszystkie 527 przejazdów</strong>, jak i bardziej życiowe <strong>391 tras o długości co najmniej 3 km</strong> (to aż 98,4% rocznego dystansu):</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Spalanie na komputerze</th>
        <th class="num">Wszystkie 527 jazd</th>
        <th class="num">Trasy od 3 km (liczba / %)</th>
        <th class="num">Dystans (trasy od 3 km)</th>
        <th class="num">Udział w paliwie</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>do 3,5 l/100 km</strong> <small style="color:var(--mu)">(„rekordy”)</small></td>
        <td class="num">21 (4,0%) · 1,2% km</td>
        <td class="num"><span class="tbl-pill good">11 (2,8%)</span></td>
        <td class="num">109 km (<strong>1,1%</strong>)</td>
        <td class="num">0,6%</td>
      </tr>
      <tr>
        <td><strong>3,6–3,9 l/100 km</strong></td>
        <td class="num">24 (4,6%) · 5,4% km</td>
        <td class="num">20 (5,1%)</td>
        <td class="num">540 km (<strong>5,4%</strong>)</td>
        <td class="num">4,0%</td>
      </tr>
      <tr class="row-hi">
        <td><strong>4,0–4,9 l/100 km</strong></td>
        <td class="num">131 (24,9%) · 36,0% km</td>
        <td class="num"><strong>119 (30,4%)</strong></td>
        <td class="num">3 629 km (<strong>36,4%</strong>)</td>
        <td class="num">31,8%</td>
      </tr>
      <tr class="row-hi">
        <td><strong>5,0–5,9 l/100 km</strong></td>
        <td class="num">132 (25,0%) · 44,2% km</td>
        <td class="num"><strong>114 (29,2%)</strong></td>
        <td class="num">4 447 km (<strong>44,6%</strong>)</td>
        <td class="num">46,7%</td>
      </tr>
      <tr>
        <td><strong>6,0–6,9 l/100 km</strong></td>
        <td class="num">78 (14,8%) · 9,2% km</td>
        <td class="num">57 (14,6%)</td>
        <td class="num">900 km (<strong>9,0%</strong>)</td>
        <td class="num">11,0%</td>
      </tr>
      <tr>
        <td><strong>7,0–7,9 l/100 km</strong></td>
        <td class="num">29 (5,5%) · 1,2% km</td>
        <td class="num">23 (5,9%)</td>
        <td class="num">113 km (<strong>1,1%</strong>)</td>
        <td class="num">1,7%</td>
      </tr>
      <tr class="row-warn">
        <td><strong>8,0 l/100 km i więcej</strong> <small style="color:var(--mu)">(„straszaki”)</small></td>
        <td class="num">112 (21,3%) · 2,8% km</td>
        <td class="num"><span class="tbl-pill bad">47 (12,0%)</span></td>
        <td class="num">227 km (<strong>2,3%</strong>)</td>
        <td class="num">4,3%</td>
      </tr>
      <tr class="row-total">
        <td>RAZEM</td>
        <td class="num">527 · 10 129 km</td>
        <td class="num">391 (100%)</td>
        <td class="num">9 965 km (100%)</td>
        <td class="num">100% (510,9 l)</td>
      </tr>
    </tbody>
  </table>
</div>

<div class="data-box">
  <div class="data-box-title">Jak rozłożyły się kilometry przez cały rok (trasy od 3 km)</div>
  <div class="data-bars">
    <div class="data-bar-row">
      <span class="data-bar-lbl">Poniżej 4,0 l</span>
      <div class="data-bar-track"><div class="data-bar-fill good" style="width:13%"></div></div>
      <span class="data-bar-val">6,5% km</span>
    </div>
    <div class="data-bar-row">
      <span class="data-bar-lbl">4,0–5,9 l (norma)</span>
      <div class="data-bar-track"><div class="data-bar-fill mid" style="width:94%"></div></div>
      <span class="data-bar-val">81,0% km</span>
    </div>
    <div class="data-bar-row">
      <span class="data-bar-lbl">6,0–7,9 l</span>
      <div class="data-bar-track"><div class="data-bar-fill warn" style="width:18%"></div></div>
      <span class="data-bar-val">10,1% km</span>
    </div>
    <div class="data-bar-row">
      <span class="data-bar-lbl">8,0 l i więcej</span>
      <div class="data-bar-track"><div class="data-bar-fill warn" style="width:6%"></div></div>
      <span class="data-bar-val">2,3% km</span>
    </div>
  </div>
</div>

<p>Wystarczy rzut oka na ten wykres, żeby zrozumieć, skąd biorą się spory w internecie. Dwie skrajności (poniżej 4 litrów i powyżej 8 litrów) pojawiają się na ekranie po zgaszeniu silnika prawie <strong>w co trzeciej jeździe</strong> (157 razy na 527) — więc łatwo o efektowne zdjęcie do sieci. W realnych kilometrach stanowią jednak <strong>niecałe 10% całego przebiegu</strong>. Ponad <strong>8 na 10 kilometrów roku</strong> mija spokojnie w przedziale <strong>4,0–5,9 l/100 km</strong>.</p>

<h2>2. Kiedy naprawdę wpada trójka z przodu? (31 takich tras w roku)</h2>
<p>Przejrzałem dokładnie wszystkie <strong>31 tras (od 3 km w górę)</strong>, na których udało się zejść poniżej 4,0 l/100 km. Złożyły się na nie cztery bardzo konkretne warunki:</p>
<ol>
  <li><strong>Ciepły silnik po krótkim postoju:</strong> prawie trzy czwarte wyników poniżej 4 litrów (23 z 31) zaczęło się najwyżej dwie godziny po poprzedniej jeździe. Im dłużej auto stało, tym trudniej o rekord:
    <ul>
      <li>postój do <strong>30 minut</strong>: wynik poniżej 4,0 wpadł w <strong>13,3%</strong> tras <em>(średnia w tej grupie: 4,98 l/100 km)</em>,</li>
      <li>postój <strong>30 minut – 2 godziny</strong>: <strong>9,3%</strong> <em>(średnia 4,85 l)</em>,</li>
      <li>postój <strong>2–6 godzin</strong>: <strong>8,0%</strong> <em>(średnia 5,32 l)</em>,</li>
      <li>postój <strong>ponad 6 godzin</strong>: tylko <strong>3,7%</strong> <em>(średnia 5,43 l/100 km)</em>.</li>
    </ul>
  </li>
  <li><strong>Zjazdy z gór (czyli tylko połowa historii):</strong> <strong>9 z 31</strong> wyników poniżej 4 litrów — i aż <strong>7 z 11</strong> rekordów do 3,5 l — pochodziło z dwóch letnich wyjazdów w Beskidy i Karkonosze (opisałem je w <a href="../hybryda-w-gorach-bieg-b-spalanie-toyota-corolla-hybrid/">artykule o hybrydzie w górach</a>). Najbardziej efektowne cyfry na ekranie (1,1 i 1,2 l/100 km) to po prostu zjazdy powrotne — w pierwszą stronę pod górę auto spaliło na tych samych trasach 8,8 i 9,6 l/100 km, a średnia z całej pętli wróciła do normalnych <strong>4,9–5,4 l/100 km</strong>.</li>
  <li><strong>Ciepła pogoda:</strong> od maja do września wpadły ponad dwie trzecie (21 z 31) wyników poniżej 4 litrów. Zimą (grudzień–luty) udało się to tylko <strong>4 razy</strong> — wyłącznie na spokojnych drogach podmiejskich po krótkim postoju.</li>
  <li><strong>Spokojne tempo bez autostrady i bez korków:</strong> średnia prędkość tych 31 rekordowych jazd to ok. <strong>40 km/h</strong>, a typowa długość ok. <strong>15 km</strong> — czyli płynna jazda poza ścisłym centrum.</li>
</ol>

<h3>6 najniższych wyników na płaskich trasach (od 10 km w górę)</h3>
<p>Żeby było uczciwie, odrzuciłem góry i krótkie podjazdy. Oto sześć najlepszych wyników z normalnych, płaskich przejazdów o długości co najmniej 10 km z całego roku:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Data i godzina</th>
        <th class="num">Dystans</th>
        <th class="num">Śr. prędkość</th>
        <th class="num">Przerwa przed startem</th>
        <th class="num">Spalanie (komp.)</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>02.10.2026 (18:05)</strong></td>
        <td class="num">10,2 km</td>
        <td class="num">32,8 km/h</td>
        <td class="num">21 min</td>
        <td class="num"><span class="tbl-pill good">3,2 l/100 km</span></td>
      </tr>
      <tr>
        <td><strong>01.09.2026 (10:48)</strong></td>
        <td class="num">16,7 km</td>
        <td class="num">54,4 km/h</td>
        <td class="num">10 min</td>
        <td class="num"><span class="tbl-pill good">3,5 l/100 km</span></td>
      </tr>
      <tr>
        <td><strong>28.02.2026 (15:04)</strong></td>
        <td class="num">14,9 km</td>
        <td class="num">34,7 km/h</td>
        <td class="num">22 min</td>
        <td class="num"><span class="tbl-pill good">3,5 l/100 km</span></td>
      </tr>
      <tr>
        <td><strong>28.12.2025 (11:38)</strong></td>
        <td class="num">28,7 km</td>
        <td class="num">49,7 km/h</td>
        <td class="num">ok. 10 min</td>
        <td class="num"><span class="tbl-pill good">3,6 l/100 km</span></td>
      </tr>
      <tr>
        <td><strong>26.09.2026 (13:14)</strong></td>
        <td class="num">23,7 km</td>
        <td class="num">48,3 km/h</td>
        <td class="num">28 min</td>
        <td class="num"><span class="tbl-pill good">3,7 l/100 km</span></td>
      </tr>
      <tr>
        <td><strong>28.02.2026 (13:48)</strong></td>
        <td class="num">29,6 km</td>
        <td class="num">55,8 km/h</td>
        <td class="num">1 godz. 40 min</td>
        <td class="num"><span class="tbl-pill good">3,7 l/100 km</span></td>
      </tr>
    </tbody>
  </table>
</div>

<p>Wzorzec bije po oczach: <strong>5 z 6</strong> najlepszych płaskich przejazdów zaczęło się chwilę po poprzedniej trasie (w ciągu 10–28 minut), przy płynnym tempie 33–56 km/h. Gdy rozgrzewanie silnika „zostało” w poprzednim przejeździe, komputer z łatwością pokazuje 3,2–3,7 l/100 km — super na zdjęcie do sieci, ale nie jako średnia z całego roku. Pierwsze trasy po całej nocy postoju pojawiają się u mnie dopiero od wyniku <strong>3,8 l/100 km</strong> (latem na odcinkach 19–33 km).</p>

<h2>3. Druga strona medalu: skąd się biorą wyniki powyżej 8 litrów?</h2>
<p>Dokładnie ten sam mechanizm działa w drugą stronę. Po 2-kilometrowym dojeździe do sklepu zimą na ekranie łatwo zobaczyć 9 albo 11 l/100 km i pomyśleć, że hybryda wcale nie jest oszczędna (szerzej opisałem to w <a href="../krotkie-trasy-zimny-silnik-spalanie-hybrydy/">artykule o krótkich trasach</a>).</p>
<p>Tymczasem kiedy przyjrzeć się wszystkim moim <strong>112 przejazdom z wynikiem 8,0 l/100 km lub wyższym</strong>:</p>
<ul>
  <li><strong>typowa długość takiej jazdy to zaledwie 1,7 km</strong> (średnio 2,5 km),</li>
  <li><strong>ani jedna płaska trasa dłuższa niż 13 km</strong> nie doszła w całym roku do 8 litrów (jedyny taki przypadek miał 13,2 km i był stromym podjazdem w Beskidach za 8,8 l — powrót z góry spalił 1,1 l),</li>
  <li>wszystkie 112 „strasznych” przejazdów razem spaliło przez całe 12 miesięcy <strong>28,8 litra paliwa</strong> — czyli niecałe trzy czwarte jednego baku (w Corolli mieści się 43 l) i raptem <strong>5,5%</strong> całorocznego paliwa.</li>
</ul>

<h2>4. Co z tego zapamiętać?</h2>
<ul>
  <li><strong>Nie licz budżetu pod 3,5 l/100 km:</strong> taki wynik da się czasem zobaczyć na rozgrzanym silniku albo zjeżdżając z góry, ale u mnie było to tylko nieco ponad 1% przejechanych kilometrów.</li>
  <li><strong>Nie stresuj się widokiem 8–10 l/100 km na krótkim odcinku:</strong> to koszt nagrzania silnika na 1–3 km, który w skali całego roku prawie nie wpływa na wydatki (5,5% paliwa).</li>
  <li><strong>Prawdziwa codzienność mojej hybrydy to 4,0–5,9 l/100 km</strong> na komputerze (ponad 80% kilometrów roku; roczna średnia 5,17 l z komputera, czyli z lekkim zapasem +5% ok. <strong>5,4 l/100 km</strong> na stacji — zobacz <a href="../roczny-koszt-paliwa-toyota-corolla-hybrid-10-tys-km/">roczny rachunek za paliwo</a>).</li>
</ul>

<div class="method-box">
  <div class="method-box-title">Dla dociekliwych: skąd dokładnie pochodzą dane?</div>
  Wszystkie liczby pochodzą z mojego rocznego pliku MyToyota CSV z Toyoty Corolli Hybrid Kombi 2024 (01.12.2025 – 27.11.2026; 527 kompletnych tras z 537 wierszy — 10 manewrów do 0,2 km nie miało zapisu spalania; łącznie 10 129,1 km, 523,76 l, średnia ważona dystansem 5,17 l/100 km z komputera pokładowego, bez paragonów z tankowań). Przerwa przed startem jest liczona ze znaczników czasu w pliku (prawdopodobny ciepły start, ale bez czujnika temperatury), a „typowa długość” w tekście to mediana. Przy innym profilu tras niż mój (Warszawa + podmiejskie + wakacje) proporcje przedziałów będą się naturalnie różnić.
</div>
<p>Chcesz zobaczyć, przy jakiej prędkości hybryda najłatwiej wchodzi w najniższe spalanie i kiedy zwraca się jej zakup? Sprawdź <a href="../przy-jakiej-predkosci-hybryda-pali-najmniej-krzywa-u-csv/">krzywą U prędkości</a> oraz <a href="../hybryda-czy-benzyna-realne-koszty-paliwa-punkt-zwrotu/">kalkulator opłacalności hybryda vs benzyna</a>.</p>
""",
            "faq": [
                {
                    "q": "Czy Toyota Corolla Hybrid naprawdę potrafi spalić 3,5 l/100 km?",
                    "a": "Tak, ale jest to rzadkość, a nie codzienna średnia. W moim całym roku jazdy (527 tras, ponad 10 tys. km) wynik 3,5 l/100 km lub niższy na trasach od 3 km pojawił się tylko 11 razy (2,8% tras, 1,1% kilometrów) — z tego 7 razy w górach i 4 razy na płaskim terenie po krótkim postoju."
                },
                {
                    "q": "Jakie jest realne spalanie hybrydy na co dzień, jeśli odrzucić skrajne zdjęcia z sieci?",
                    "a": "W moim roku ponad 80% przejechanych kilometrów (dokładnie 81% na trasach od 3 km) mieściło się między 4,0 a 5,9 l/100 km, a roczna średnia z komputera wyniosła 5,17 l/100 km."
                },
                {
                    "q": "Dlaczego w aplikacji MyToyota tak często widzę spalanie powyżej 8 l/100 km?",
                    "a": "W moich danych ponad co piąte uruchomienie auta pokazało 8 litrów lub więcej, ale typowa długość takiego podjazdu to zaledwie 1,7 km. Przez cały rok te krótkie jazdy pochłonęły tylko 5,5% paliwa (niecałe 29 litrów)."
                },
                {
                    "q": "Jak sprawdzić taki rozkład dla własnego samochodu?",
                    "a": "Wyeksportuj roczny plik CSV z aplikacji MyToyota i wrzuć go do MyAutoStats — w sekundę zobaczysz realną średnią, podział na krótkie i długie trasy oraz listę swoich rekordów bezpośrednio w przeglądarce."
                }
            ]
        },
        "en": {
            "slug": "hybrid-under-4-liters-facebook-vs-reality-527-trips-csv",
            "tag": "Myths vs. Reality",
            "read_time": "6 min read",
            "sample_label": "Driving Data: <strong>2024 Toyota Corolla Hybrid Wagon · full year of driving (527 trips, 10,129 km)</strong>",
            "seo_title": "Hybrid Under 4 l/100 km: Real Data — MyAutoStats",
            "title": "“3.5 l/100km on Facebook” vs. Reality: How Often Does a Hybrid Truly Drop Below 4 Liters? (527 CSV Trips)",
            "meta_desc": "How often does a hybrid truly dip below 4 l/100 km? Across 527 trips over one year, over 80% of distance sat at 4.0–5.9 l/100 km.",
            "lead": "Scroll through any hybrid owners group and you mostly see two dashboard photos: a trophy “3.5 l/100 km” shot or a scary “9 l/100 km” short errand. I checked my entire year in a Toyota Corolla Hybrid (527 trips, over 10,100 km). The reality is much calmer: sub-4 readings are rare, and over 8 out of 10 kilometers sit comfortably between 4 and 6 liters.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Under 4.0 l (trips 3 km+)</span>
    <span class="rkpi-val" style="color:var(--grn)">7.9%</span>
    <span class="rkpi-sub">31 of 391 trips · 6.5% of km</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Up to 3.5 l (trips 3 km+)</span>
    <span class="rkpi-val" style="color:var(--grn)">2.8%</span>
    <span class="rkpi-sub">11 of 391 trips (7 in mountains)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Everyday Range (4.0–5.9 l)</span>
    <span class="rkpi-val" style="color:var(--accent)">81.0%</span>
    <span class="rkpi-sub">over 4/5 of yearly distance</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Scary 8+ l (all trips)</span>
    <span class="rkpi-val" style="color:var(--gold)">21.3%</span>
    <span class="rkpi-sub">112 of 527 starts · just 2.8% of km!</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">What One Full Year Actually Showed</div>
  <ul>
    <li><strong>3.5 l/100 km is a rare highlight, not everyday reality:</strong> across 391 trips of 3 km or more, 3.5 liters or lower happened only <strong>11 times (2.8% of trips, 1.1% of yearly distance)</strong> — 7 times in mountain terrain and just <strong>4 times on flat roads</strong> (all 4 when setting off warm after a 10–22 minute stop).</li>
    <li><strong>All drives under 4 liters made up under 8% of trips (31 times all year):</strong> a warm engine makes a huge difference. After a stop under 30 minutes, sub-4 readings appeared on <strong>13.3%</strong> of drives; after sitting over 6 hours, just <strong>3.7%</strong>.</li>
    <li><strong>Real life happens between 4.0 and 5.9 l/100 km:</strong> a full <strong>81% of yearly mileage</strong> sat in that middle band (36.4% in 4.0–4.9 and 44.6% in 5.0–5.9), with an overall trip-computer average of <strong>5.17 l/100 km</strong>.</li>
    <li><strong>Scary 8–10 liter trips are just as misleading:</strong> more than one in five starts showed 8+ on the screen (112 times), but their typical length was just <strong>1.7 km</strong>. All year long they burned only <strong>28.8 liters of fuel</strong> — about two-thirds of a single tank.</li>
  </ul>
</div>

<h2>1. How Fuel Economy Actually Spreads Across a Whole Year</h2>
<p>Over 12 months my Corolla Hybrid logged <strong>527 complete drives</strong> covering over <strong>10,100 km</strong> (overall computer average <strong>5.17 l/100 km</strong>). Because that includes quick errands and parking-lot moves, the table shows both <strong>all 527 starts</strong> and the <strong>391 real trips of at least 3 km</strong> (which account for 98.4% of yearly mileage):</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Fuel Reading (Trip Computer)</th>
        <th class="num">All 527 Starts</th>
        <th class="num">Trips 3 km+ (count / %)</th>
        <th class="num">Distance (trips 3 km+)</th>
        <th class="num">Share of Fuel</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>up to 3.5 l/100 km</strong> <small style="color:var(--mu)">(“trophies”)</small></td>
        <td class="num">21 (4.0%) · 1.2% km</td>
        <td class="num"><span class="tbl-pill good">11 (2.8%)</span></td>
        <td class="num">109 km (<strong>1.1%</strong>)</td>
        <td class="num">0.6%</td>
      </tr>
      <tr>
        <td><strong>3.6–3.9 l/100 km</strong></td>
        <td class="num">24 (4.6%) · 5.4% km</td>
        <td class="num">20 (5.1%)</td>
        <td class="num">540 km (<strong>5.4%</strong>)</td>
        <td class="num">4.0%</td>
      </tr>
      <tr class="row-hi">
        <td><strong>4.0–4.9 l/100 km</strong></td>
        <td class="num">131 (24.9%) · 36.0% km</td>
        <td class="num"><strong>119 (30.4%)</strong></td>
        <td class="num">3,629 km (<strong>36.4%</strong>)</td>
        <td class="num">31.8%</td>
      </tr>
      <tr class="row-hi">
        <td><strong>5.0–5.9 l/100 km</strong></td>
        <td class="num">132 (25.0%) · 44.2% km</td>
        <td class="num"><strong>114 (29.2%)</strong></td>
        <td class="num">4,447 km (<strong>44.6%</strong>)</td>
        <td class="num">46.7%</td>
      </tr>
      <tr>
        <td><strong>6.0–6.9 l/100 km</strong></td>
        <td class="num">78 (14.8%) · 9.2% km</td>
        <td class="num">57 (14.6%)</td>
        <td class="num">900 km (<strong>9.0%</strong>)</td>
        <td class="num">11.0%</td>
      </tr>
      <tr>
        <td><strong>7.0–7.9 l/100 km</strong></td>
        <td class="num">29 (5.5%) · 1.2% km</td>
        <td class="num">23 (5.9%)</td>
        <td class="num">113 km (<strong>1.1%</strong>)</td>
        <td class="num">1.7%</td>
      </tr>
      <tr class="row-warn">
        <td><strong>8.0 l/100 km and up</strong> <small style="color:var(--mu)">(“scares”)</small></td>
        <td class="num">112 (21.3%) · 2.8% km</td>
        <td class="num"><span class="tbl-pill bad">47 (12.0%)</span></td>
        <td class="num">227 km (<strong>2.3%</strong>)</td>
        <td class="num">4.3%</td>
      </tr>
      <tr class="row-total">
        <td>TOTAL</td>
        <td class="num">527 · 10,129 km</td>
        <td class="num">391 (100%)</td>
        <td class="num">9,965 km (100%)</td>
        <td class="num">100% (510.9 L)</td>
      </tr>
    </tbody>
  </table>
</div>

<div class="data-box">
  <div class="data-box-title">Share of yearly distance by fuel bracket (trips 3 km+)</div>
  <div class="data-bars">
    <div class="data-bar-row">
      <span class="data-bar-lbl">Under 4.0 l</span>
      <div class="data-bar-track"><div class="data-bar-fill good" style="width:13%"></div></div>
      <span class="data-bar-val">6.5% km</span>
    </div>
    <div class="data-bar-row">
      <span class="data-bar-lbl">4.0–5.9 l (normal)</span>
      <div class="data-bar-track"><div class="data-bar-fill mid" style="width:94%"></div></div>
      <span class="data-bar-val">81.0% km</span>
    </div>
    <div class="data-bar-row">
      <span class="data-bar-lbl">6.0–7.9 l</span>
      <div class="data-bar-track"><div class="data-bar-fill warn" style="width:18%"></div></div>
      <span class="data-bar-val">10.1% km</span>
    </div>
    <div class="data-bar-row">
      <span class="data-bar-lbl">8.0 l and up</span>
      <div class="data-bar-track"><div class="data-bar-fill warn" style="width:6%"></div></div>
      <span class="data-bar-val">2.3% km</span>
    </div>
  </div>
</div>

<p>That chart explains online debates in one glance. The two extremes (under 4 liters and 8+ liters) pop up on the screen after nearly <strong>one in three drives</strong> (157 of 527), making them easy to photograph and post. In actual distance, however, they cover <strong>less than 10% of the year</strong>. Over <strong>8 out of 10 kilometers</strong> sit quietly between <strong>4.0 and 5.9 l/100 km</strong>.</p>

<h2>2. What Does It Actually Take to Beat 4.0 l/100 km? (31 Drives All Year)</h2>
<p>Looking closely at all <strong>31 drives (3 km+)</strong> that dropped below 4.0 l/100 km reveals four clear ingredients:</p>
<ol>
  <li><strong>A warm engine after a short stop:</strong> nearly three-quarters of sub-4 results (23 of 31) started within two hours of the previous drive. The longer the car sits, the harder it gets:
    <ul>
      <li>parked up to <strong>30 minutes</strong>: <strong>13.3%</strong> of trips beat 4.0 <em>(group average: 4.98 l/100 km)</em>,</li>
      <li>parked <strong>30 minutes to 2 hours</strong>: <strong>9.3%</strong> <em>(average 4.85 l)</em>,</li>
      <li>parked <strong>2 to 6 hours</strong>: <strong>8.0%</strong> <em>(average 5.32 l)</em>,</li>
      <li>parked <strong>over 6 hours</strong>: just <strong>3.7%</strong> <em>(average 5.43 l/100 km)</em>.</li>
    </ul>
  </li>
  <li><strong>Mountain descents (only half the round trip):</strong> <strong>9 of the 31</strong> sub-4 runs — including <strong>7 of the 11</strong> results at 3.5 l or lower — came from two summer mountain trips (see my <a href="../hybrid-in-mountains-b-mode-fuel-consumption-toyota-corolla/">mountain &amp; Gear B guide</a>). The headline 1.1 and 1.2 l/100 km screens were downhill return legs whose climbs burned 8.8 and 9.6 l/100 km — bringing the round trips right back to a normal <strong>4.9–5.4 l/100 km</strong>.</li>
  <li><strong>Warm weather:</strong> over two-thirds (21 of 31) happened between May and September. Winter (Dec–Feb) saw just <strong>4</strong> sub-4 drives, all on calm suburban roads after a short break.</li>
  <li><strong>Easy suburban pace:</strong> those 31 drives averaged around <strong>40 km/h</strong> over a typical distance of <strong>15 km</strong> — no motorway speeds and no stop-and-go city gridlock.</li>
</ol>

<h3>The 6 Lowest Flat-Road Drives (10 km or More)</h3>
<p>Setting mountain descents and short hops aside, here are the six lowest flat-road trips of at least 10 km from my entire year:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Date &amp; Time</th>
        <th class="num">Distance</th>
        <th class="num">Avg Speed</th>
        <th class="num">Time Parked Before</th>
        <th class="num">Fuel (Comp.)</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>2026-10-02 (18:05)</strong></td>
        <td class="num">10.2 km</td>
        <td class="num">32.8 km/h</td>
        <td class="num">21 min</td>
        <td class="num"><span class="tbl-pill good">3.2 l/100 km</span></td>
      </tr>
      <tr>
        <td><strong>2026-09-01 (10:48)</strong></td>
        <td class="num">16.7 km</td>
        <td class="num">54.4 km/h</td>
        <td class="num">10 min</td>
        <td class="num"><span class="tbl-pill good">3.5 l/100 km</span></td>
      </tr>
      <tr>
        <td><strong>2026-02-28 (15:04)</strong></td>
        <td class="num">14.9 km</td>
        <td class="num">34.7 km/h</td>
        <td class="num">22 min</td>
        <td class="num"><span class="tbl-pill good">3.5 l/100 km</span></td>
      </tr>
      <tr>
        <td><strong>2025-12-28 (11:38)</strong></td>
        <td class="num">28.7 km</td>
        <td class="num">49.7 km/h</td>
        <td class="num">~10 min</td>
        <td class="num"><span class="tbl-pill good">3.6 l/100 km</span></td>
      </tr>
      <tr>
        <td><strong>2026-09-26 (13:14)</strong></td>
        <td class="num">23.7 km</td>
        <td class="num">48.3 km/h</td>
        <td class="num">28 min</td>
        <td class="num"><span class="tbl-pill good">3.7 l/100 km</span></td>
      </tr>
      <tr>
        <td><strong>2026-02-28 (13:48)</strong></td>
        <td class="num">29.6 km</td>
        <td class="num">55.8 km/h</td>
        <td class="num">1 hr 40 min</td>
        <td class="num"><span class="tbl-pill good">3.7 l/100 km</span></td>
      </tr>
    </tbody>
  </table>
</div>

<p>The pattern is hard to miss: <strong>5 of the 6</strong> best flat-road drives started within 10–28 minutes of a previous trip, cruising smoothly at 33–56 km/h. When engine warm-up happened on the trip before, the dashboard easily shows 3.2–3.7 l/100 km — great for a screenshot, not for a yearly budget. My first overnight cold-start trips only show up starting at <strong>3.8 l/100 km</strong> (19–33 km drives in summer).</p>

<h2>3. The Flip Side: Where Do 8+ l/100 km Readings Come From?</h2>
<p>The exact same effect works in reverse. After a 2 km winter errand, the dash can flash 9 or 11 l/100 km and make you wonder if the hybrid is even saving fuel (covered more deeply in my <a href="../short-trips-cold-engine-hybrid-mpg/">short-trip cold-start study</a>).</p>
<p>Yet across all <strong>112 drives showing 8.0 l/100 km or higher</strong>:</p>
<ul>
  <li><strong>typical trip length was just 1.7 km</strong> (average 2.5 km),</li>
  <li><strong>not a single flat trip longer than 13 km</strong> hit 8 liters all year (the lone 13.2 km / 8.8 l/100 km case was a steep mountain climb whose downhill return burned 1.1 l),</li>
  <li>all 112 high-reading hops combined burned only <strong>28.8 liters of fuel</strong> across the entire year — about two-thirds of a single 43 L tank (just <strong>5.5%</strong> of yearly fuel).</li>
</ul>

<h2>4. What to Take Away</h2>
<ul>
  <li><strong>Don't budget around 3.5 l/100 km:</strong> it is real on warm suburban runs or mountain descents, but accounted for barely 1% of my yearly mileage.</li>
  <li><strong>Don't worry about 8–10 l/100 km on quick errands:</strong> it is just engine warm-up over 1–3 km and represents only 5.5% of yearly fuel.</li>
  <li><strong>Real everyday life sits at 4.0–5.9 l/100 km</strong> on the dashboard (over 80% of yearly distance; full-year computer average 5.17 l, or roughly <strong>5.4 l/100 km</strong> at the pump with a +5% buffer — see my <a href="../toyota-corolla-hybrid-annual-fuel-cost-10000-km/">annual fuel cost breakdown</a>).</li>
</ul>

<div class="method-box">
  <div class="method-box-title">For the curious: how the data was compiled</div>
  All numbers come from my 12-month MyToyota CSV export for a 2024 Toyota Corolla Hybrid Touring Sports (Dec 1, 2025 – Nov 27, 2026; 527 complete trips out of 537 rows — 10 tiny moves under 0.2 km had no fuel reading; 10,129.1 km total; 523.76 L; distance-weighted trip-computer average 5.17 l/100 km, without pump receipts). “Time parked before” comes from timestamps between rows (a proxy for engine warmth, not a coolant sensor), and “typical length” is the median. A different mix of city, suburban, and highway driving will naturally shift these shares.
</div>
<p>See also <a href="../what-speed-gives-best-hybrid-fuel-economy-u-curve-csv/">which speeds deliver the lowest fuel burn (U-curve)</a> and how those real-world numbers play out in the <a href="../hybrid-vs-gas-real-fuel-cost-break-even/">hybrid vs. gas break-even calculator</a>.</p>
""",
            "faq": [
                {
                    "q": "Can a Toyota Corolla Hybrid really get 3.5 l/100 km?",
                    "a": "Yes, but it is a highlight rather than an everyday average. Across my full year (527 trips, over 10,000 km), 3.5 l/100 km or lower on trips of 3 km+ happened only 11 times (2.8% of trips, 1.1% of distance) — 7 times in the mountains and 4 times on flat roads after a short stop."
                },
                {
                    "q": "What is realistic everyday hybrid fuel consumption once extremes are set aside?",
                    "a": "Across my year, 81% of mileage (on trips of 3 km+) sat between 4.0 and 5.9 l/100 km, with an overall trip-computer average of 5.17 l/100 km."
                },
                {
                    "q": "Why do I see 8+ l/100 km so often in the MyToyota app?",
                    "a": "More than one in five starts showed 8 liters or more in my year, but their typical length was just 1.7 km — accounting for only 5.5% of total fuel burned all year (under 29 liters)."
                },
                {
                    "q": "How can I see this breakdown for my own car?",
                    "a": "Export your yearly CSV from MyToyota and drop it into MyAutoStats to see your real average, short-vs-long trip split, and personal records locally in your browser."
                }
            ]
        }
    },
    {
        "id": "corolla-hybrid-same-route-outbound-vs-return",
        "is_csv_study": True,
        "published": "2026-12-08",
        "updated": "2026-12-08",
        "temporal_coverage": "2025-12/2026-11",
        "tags": ["toyota-corolla-hybrid", "spalanie-hybrydy", "krotkie-trasy", "mytoyota-csv"],
        "pl": {
            "slug": "ta-sama-trasa-spalanie-powrot-vs-wyjazd-hybryda-csv",
            "tag": "Powtarzalne trasy",
            "read_time": "5 min czytania",
            "sample_label": "Dane z jazdy: <strong>Toyota Corolla Hybrid Kombi 2024 · powtarzalne trasy z 11 miesięcy jazdy (adresy ukryte)</strong>",
            "seo_title": "Ta sama trasa: powrót vs wyjazd — MyAutoStats",
            "title": "Ta sama trasa, a spalanie inne o ponad 2 litry — dlaczego powrót pali mniej niż wyjazd? (Analiza CSV)",
            "meta_desc": "Dlaczego na tej samej 5-km trasie hybryda pali 7,5 l w jedną stronę i 5,4 l z powrotem? Analiza 15 par z jednego dnia i 20 tras 70 km.",
            "lead": "Każdy kierowca hybrydy kiedyś to zauważył: jedziesz dokładnie tą samą 5-kilometrową trasą po mieście, komputer pokazuje 8–9 l/100 km, a półtorej godziny później wracasz do domu za 4,5–5,0 litra. Sprawdziłem 15 identycznych par „tam i z powrotem” z tego samego dnia, poranne dojazdy i 20 dłuższych tras po 70 km — oto skąd bierze się ponad 2 litry różnicy.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Trasa po mieście ~5 km (tam)</span>
    <span class="rkpi-val" style="color:var(--gold)">7,53 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">15 par · śr. 4,8 km · 17,1 km/h</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Ta sama trasa (powrót)</span>
    <span class="rkpi-val" style="color:var(--grn)">5,38 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">15 par · śr. 5,2 km · 21,5 km/h</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Oszczędność na powrocie</span>
    <span class="rkpi-val" style="color:var(--grn)">−2,15 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">−28,6% · taniej w 15 na 15 dni!</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Długa trasa ~70 km</span>
    <span class="rkpi-val" style="color:var(--accent)">4,88 vs 4,42</span>
    <span class="rkpi-sub">różnica spada do 0,46 l/100 km</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Co pokazały powtarzalne trasy z całego roku</div>
  <ul>
    <li><strong>W 15 na 15 dni (100% przypadków!) powrót na 5-kilometrowej trasie spalił mniej niż wyjazd:</strong> średnia spadła z <strong>7,53 l/100 km</strong> w pierwszą stronę do <strong>5,38 l/100 km</strong> na powrocie — czyli o <strong>2,15 l/100 km mniej (−28,6%)</strong>.</li>
    <li><strong>Ta zasada działa przez cały rok:</strong> w ciepłych miesiącach (maj–wrzesień) było to <strong>6,29 vs 4,45 l/100 km</strong> (−1,84 l), a w chłodniejszych (październik–kwiecień) <strong>7,99 vs 5,71 l/100 km</strong> (−2,28 l).</li>
    <li><strong>Dwie przyczyny widać od razu w danych z jazdy:</strong> przed wyjazdem auto stało zwykle ok. dwóch dni (całkiem zimny silnik) i jechało wolniej (17,1 km/h), natomiast przed powrotem stało tylko ok. <strong>90 minut</strong>, a ruch był luźniejszy (21,5 km/h).</li>
    <li><strong>Na długiej, 70-kilometrowej trasie różnica kierunków prawie znika:</strong> wynosi już tylko <strong>0,46 l/100 km</strong> (4,88 vs 4,42 l), a w pojedyncze dni wynik potrafi się odwrócić przez wiatr albo ruch.</li>
  </ul>
</div>

<h2>1. Piętnaście identycznych wieczorów „tam i z powrotem” (trasa ~5 km)</h2>
<p>Wziąłem moją najbardziej regularną trasę po mieście: około <strong>5 km</strong> przez Warszawę zawsze o tej samej porze — wyjazd około 18:25 i powrót tego samego wieczoru po półtorej godziny (ok. 20:12). Zebrało się <strong>15 pełnych par</strong> z jednego dnia (30 przejazdów od stycznia do listopada 2026):</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Kierunek (15 par z jednego dnia)</th>
        <th class="num">Dystans i czas</th>
        <th class="num">Śr. prędkość</th>
        <th class="num">Typowy postój wcześniej</th>
        <th class="num">Średnie spalanie (zakres)</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Wyjazd (tam, ~18:25)</strong></td>
        <td class="num">4,8 km · 16,8 min</td>
        <td class="num">17,1 km/h</td>
        <td class="num">ok. 2 dni</td>
        <td class="num"><span class="tbl-pill bad">7,53 l/100</span> <small>(5,3–11,6)</small></td>
      </tr>
      <tr class="row-best">
        <td><strong>Powrót (do domu, ~20:12)</strong></td>
        <td class="num">5,2 km · 14,4 min</td>
        <td class="num">21,5 km/h</td>
        <td class="num">90 min</td>
        <td class="num"><span class="tbl-pill good">5,38 l/100</span> <small>(3,9–9,2)</small></td>
      </tr>
      <tr class="row-total">
        <td>Różnica na powrocie</td>
        <td class="num">+0,4 km · −2,4 min</td>
        <td class="num">+4,4 km/h</td>
        <td class="num">—</td>
        <td class="num"><strong>−2,15 l/100 (−28,6%)</strong></td>
      </tr>
    </tbody>
  </table>
</div>

<p>Największe wrażenie robi powtarzalność — <strong>ani razu przez cały rok wyjazd nie był oszczędniejszy od powrotu</strong>. Zobacz sześć konkretnych dni z różnych pór roku:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Data</th>
        <th class="num">Wyjazd (~18:25)</th>
        <th class="num">Przerwa</th>
        <th class="num">Powrót (~20:12)</th>
        <th class="num">Różnica</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>12.01.2026</strong> (zima)</td>
        <td class="num">4,7 km · 16 min · <strong>11,6 l</strong></td>
        <td class="num">97 min</td>
        <td class="num">5,0 km · 15 min · <strong>9,2 l</strong></td>
        <td class="num"><span class="tbl-pill good">−2,4 l</span></td>
      </tr>
      <tr>
        <td><strong>25.02.2026</strong> (zima)</td>
        <td class="num">4,8 km · 18 min · <strong>10,3 l</strong></td>
        <td class="num">89 min</td>
        <td class="num">5,2 km · 13 min · <strong>5,9 l</strong></td>
        <td class="num"><span class="tbl-pill good">−4,4 l</span></td>
      </tr>
      <tr class="row-best">
        <td><strong>20.04.2026</strong> (wiosna)</td>
        <td class="num">4,7 km · 15 min · <strong>6,7 l</strong></td>
        <td class="num">91 min</td>
        <td class="num">5,0 km · 14 min · <strong>3,9 l</strong></td>
        <td class="num"><span class="tbl-pill good">−2,8 l</span></td>
      </tr>
      <tr>
        <td><strong>10.06.2026</strong> (korek w 1. stronę)</td>
        <td class="num">5,2 km · 27 min · <strong>8,3 l</strong></td>
        <td class="num">77 min</td>
        <td class="num">5,0 km · 12 min · <strong>4,4 l</strong></td>
        <td class="num"><span class="tbl-pill good">−3,9 l</span></td>
      </tr>
      <tr>
        <td><strong>14.09.2026</strong> (wrzesień)</td>
        <td class="num">4,8 km · 18 min · <strong>5,9 l</strong></td>
        <td class="num">90 min</td>
        <td class="num">5,1 km · 15 min · <strong>4,3 l</strong></td>
        <td class="num"><span class="tbl-pill good">−1,6 l</span></td>
      </tr>
      <tr>
        <td><strong>02.11.2026</strong> (jesień)</td>
        <td class="num">4,9 km · 18 min · <strong>8,6 l</strong></td>
        <td class="num">92 min</td>
        <td class="num">5,2 km · 15 min · <strong>5,0 l</strong></td>
        <td class="num"><span class="tbl-pill good">−3,6 l</span></td>
      </tr>
    </tbody>
  </table>
</div>

<div class="data-box">
  <div class="data-box-title">Ta sama trasa ~5 km przez różne pory roku: wyjazd kontra powrót (l/100 km)</div>
  <svg viewBox="0 0 680 256" role="img" aria-label="Wykres słupkowy wyjazd kontra powrót na tej samej trasie 5 km w 6 konkretnych dniach: za każdym razem powrót spalił od 1,6 do 4,4 l/100 km mniej" style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">
    <rect x="54" y="11" width="12" height="12" rx="2" fill="var(--accent)"/>
    <text x="72" y="21" font-size="10.5" fill="var(--tx)">Wyjazd (~18:25, zimny start)</text>
    <rect x="300" y="11" width="12" height="12" rx="2" fill="var(--grn)"/>
    <text x="318" y="21" font-size="10.5" fill="var(--tx)">Powrót (~20:12, po ok. 90 min)</text>
    <line x1="50" y1="49" x2="656" y2="49" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="53" text-anchor="end" font-size="10" fill="var(--mu)">12</text>
    <line x1="50" y1="88" x2="656" y2="88" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="92" text-anchor="end" font-size="10" fill="var(--mu)">9</text>
    <line x1="50" y1="127" x2="656" y2="127" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="131" text-anchor="end" font-size="10" fill="var(--mu)">6</text>
    <line x1="50" y1="166" x2="656" y2="166" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="170" text-anchor="end" font-size="10" fill="var(--mu)">3</text>
    <line x1="50" y1="205" x2="656" y2="205" stroke="var(--brd-strong)"/>
    <text x="42" y="34" text-anchor="end" font-size="9.5" fill="var(--mu)">l/100</text>
    <rect x="71" y="54" width="30" height="151" rx="3" fill="var(--accent)"/>
    <text x="86" y="47" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accent)">11,6</text>
    <rect x="107" y="85" width="30" height="120" rx="3" fill="var(--grn)"/>
    <text x="122" y="78" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">9,2</text>
    <text x="104" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">12.01</text>
    <text x="104" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">−2,4 l</text>
    <rect x="171" y="71" width="30" height="134" rx="3" fill="var(--accent)"/>
    <text x="186" y="64" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accent)">10,3</text>
    <rect x="207" y="128" width="30" height="77" rx="3" fill="var(--grn)"/>
    <text x="222" y="121" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">5,9</text>
    <text x="204" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">25.02</text>
    <text x="204" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">−4,4 l</text>
    <rect x="271" y="118" width="30" height="87" rx="3" fill="var(--accent)"/>
    <text x="286" y="111" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">6,7</text>
    <rect x="307" y="154" width="30" height="51" rx="3" fill="var(--grn)"/>
    <text x="322" y="147" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">3,9</text>
    <text x="304" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">20.04</text>
    <text x="304" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">−2,8 l</text>
    <rect x="371" y="97" width="30" height="108" rx="3" fill="var(--accent)"/>
    <text x="386" y="90" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">8,3</text>
    <rect x="407" y="148" width="30" height="57" rx="3" fill="var(--grn)"/>
    <text x="422" y="141" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">4,4</text>
    <text x="404" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">10.06</text>
    <text x="404" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">−3,9 l</text>
    <rect x="471" y="128" width="30" height="77" rx="3" fill="var(--accent)"/>
    <text x="486" y="121" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">5,9</text>
    <rect x="507" y="149" width="30" height="56" rx="3" fill="var(--grn)"/>
    <text x="522" y="142" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">4,3</text>
    <text x="504" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">14.09</text>
    <text x="504" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">−1,6 l</text>
    <rect x="571" y="93" width="30" height="112" rx="3" fill="var(--accent)"/>
    <text x="586" y="86" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">8,6</text>
    <rect x="607" y="140" width="30" height="65" rx="3" fill="var(--grn)"/>
    <text x="622" y="133" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">5,0</text>
    <text x="604" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">02.11</text>
    <text x="604" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">−3,6 l</text>
  </svg>
</div>

<h2>2. Dlaczego powrót pali o ponad 2 litry mniej?</h2>
<p>Nakładają się tu trzy bardzo życiowe czynniki:</p>
<ol>
  <li><strong>Krótsza przerwa przed powrotem:</strong> przed wyjazdem samochód stał zwykle ok. dwóch dni (pełny zimny start). Gdy wracałem po <strong>90 minutach</strong>, zwłaszcza wiosną, latem i jesienią, silnik nie był jeszcze całkowicie wystudzony, więc szybciej przechodził w oszczędny tryb (więcej o tym w <a href="../krotkie-trasy-zimny-silnik-spalanie-hybrydy/">artykule o krótkich trasach</a>).</li>
  <li><strong>Luźniejszy ruch po 20:00:</strong> choć droga powrotna jest minimalnie dłuższa (5,2 zamiast 4,8 km), zajmowała średnio o 2,4 minuty mniej. Najlepiej widać to 10 czerwca: popołudniowy korek wydłużył dojazd do 27 minut (8,3 l/100 km), a pusty wieczorny powrót zajął 12 minut (4,4 l/100 km).</li>
  <li><strong>Lekkie nachylenie terenu, którego na co dzień nie czujesz:</strong> ta konkretna trasa prowadzi znad Wisły lekko pod górę na lewobrzeżną skarpę, a powrót z powrotem w dół w stronę rzeki. Na 5 kilometrach nawet kilkanaście–kilkadziesiąt metrów różnicy poziomów potrafi dołożyć ładnych kilka dziesiątych litra — dobrze to widać 20 kwietnia, kiedy czas jazdy był niemal identyczny (15 vs 14 min), a spalanie spadło z 6,7 na 3,9 l/100 km.</li>
</ol>

<h2>3. A jak to wygląda na porannym dojeździe i długiej trasie ~70 km?</h2>
<p>Dla porównania zajrzałem też w dwa inne powtarzalne scenariusze z mojego roku:</p>
<ul>
  <li><strong>Poranne dojazdy miejskie (przed 10:00, 20 tras po ok. 4,2 km):</strong> średnie spalanie wyniosło <strong>8,12 l/100 km</strong> (od 5,3 do 13,8 l). Z kolei 16 popołudniowych powrotów z tej samej okolicy dało <strong>5,32 l/100 km</strong> — trzeba jednak uczciwie dodać, że popołudniu bywa cieplej, a te powroty były dłuższe (średnio 7,4 km przez dodatkowe sprawunki po drodze).</li>
  <li><strong>Długa trasa pozamiejska ~70 km (20 przejazdów: 8 wyjazdów i 12 powrotów):</strong> wyjazd spalił średnio <strong>4,88 l/100 km</strong> (latem 4,63 l), a powrót <strong>4,42 l/100 km</strong> (latem 4,28 l).</li>
</ul>
<p><strong>Wniosek jest prosty:</strong> na krótkiej, 5-kilometrowej trasie zimny silnik, korek i lekka górka potrafią zrobić ponad <strong>2 litry różnicy</strong> między wyjazdem a powrotem. Na 70-kilometrowej trasie za miasto poranne rozgrzewanie ginie w dystansie — różnica spada poniżej pół litra (0,46 l/100 km), a w konkretny dzień bez problemu odwraca ją wiatr (np. 16 sierpnia: 4,1 l tam vs 4,5 l z powrotem).</p>

<div class="method-box">
  <div class="method-box-title">Dla dociekliwych: skąd pochodzą dane i o czym pamiętać?</div>
  Wszystkie liczby pochodzą z 11 miesięcy mojego pliku MyToyota CSV (Toyota Corolla Hybrid Kombi 2024, XII 2025 – XI 2026; adresy usunięte dla prywatności; średnie ważone dystansem z komputera pokładowego). Aplikacja zapisuje tylko czas, dystans i spalanie — więc czas postoju i prędkość wynikają wprost z danych, natomiast różnica wysokości i temperatura silnika po 90 minutach to realna znajomość trasy, a nie odczyt z czujników.
</div>
<p>Jeśli ciekawi Cię temat zimnego silnika, zajrzyj też do <a href="../hybryda-zima-ogrzewanie-silnik-na-postoju-spalanie-csv/">poradnika o hybrydzie zimą i ogrzewaniu</a> oraz do <a href="../spalanie-hybrydy-ponizej-4-litrow-facebook-vs-rzeczywistosc-csv/">zestawienia wszystkich 527 przejazdów z całego roku</a>.</p>
""",
            "faq": [
                {
                    "q": "Dlaczego na krótkiej trasie po mieście powrót pali mniej niż wyjazd?",
                    "a": "W moich 15 parach na 5-kilometrowej trasie (7,53 vs 5,38 l/100 km) złożyły się trzy rzeczy: dużo krótszy postój przed powrotem (ok. 90 minut zamiast ok. 2 dni), luźniejszy ruch wieczorem oraz lekki spadek terenu w stronę powrotu."
                },
                {
                    "q": "Czy na długiej trasie (np. 70 km) też jest aż 2 litry różnicy?",
                    "a": "Nie — na powtarzalnej 70-kilometrowej trasie za miasto różnica spadła do niecałego pół litra (4,88 vs 4,42 l/100 km), bo poranne rozgrzewanie silnika rozkłada się na długi dystans."
                },
                {
                    "q": "Jak sprawdzić swoje powtarzalne trasy „tam i z powrotem”?",
                    "a": "Wrzuć plik CSV z aplikacji MyToyota do MyAutoStats — sekcja Najczęstsze korytarze automatycznie połączy Twoje powtarzalne trasy i pokaże spalanie osobno w każdą stronę."
                }
            ]
        },
        "en": {
            "slug": "same-route-hybrid-fuel-consumption-outbound-vs-return-csv",
            "tag": "Repeatable Routes",
            "read_time": "5 min read",
            "sample_label": "Driving Data: <strong>2024 Toyota Corolla Hybrid Wagon · repeatable routes from 11 months of driving (addresses hidden)</strong>",
            "seo_title": "Same Route: Outbound vs. Return MPG — MyAutoStats",
            "title": "Same Route, Over 2 l/100km Apart: Why the Return Trip Burns Less Fuel Than Going Out (CSV Study)",
            "meta_desc": "Why does the exact same 5 km city route burn 7.5 l going out and just 5.4 l coming home? 15 same-day round trips and 20 longer 70 km drives explained.",
            "lead": "Every hybrid driver notices it eventually: you drive the exact same 5 km city route and see 8–9 l/100 km on the screen, then drive home 90 minutes later at 4.5–5.0 liters. I pulled 15 identical same-day round trips, morning commutes, and 20 longer 70 km drives from my year in a Corolla Hybrid to see why the return trip consistently wins by over 2 liters.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">5 km City Route (Out)</span>
    <span class="rkpi-val" style="color:var(--gold)">7.53 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">15 pairs · avg 4.8 km · 17.1 km/h</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Same Route (Home)</span>
    <span class="rkpi-val" style="color:var(--grn)">5.38 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">15 pairs · avg 5.2 km · 21.5 km/h</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Saved Coming Home</span>
    <span class="rkpi-val" style="color:var(--grn)">−2.15 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">−28.6% · lower 15 out of 15 days!</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Long 70 km Route</span>
    <span class="rkpi-val" style="color:var(--accent)">4.88 vs 4.42</span>
    <span class="rkpi-sub">gap shrinks to 0.46 l/100 km</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">What Repeatable Routes Showed Across the Year</div>
  <ul>
    <li><strong>On 15 out of 15 days (100% of the time!), coming home burned less fuel than going out:</strong> dropping from <strong>7.53 l/100 km</strong> outbound to <strong>5.38 l/100 km</strong> on the return — <strong>2.15 l/100 km less (−28.6%)</strong>.</li>
    <li><strong>The pattern holds in every season:</strong> in warm months (May–Sep) it averaged <strong>6.29 vs. 4.45 l/100 km</strong> (−1.84 l), and in cooler months (Oct–Apr) <strong>7.99 vs. 5.71 l/100 km</strong> (−2.28 l).</li>
    <li><strong>Two causes jump right out of the trip data:</strong> before leaving, the car had typically sat parked for about two days (stone-cold start) and drove in heavier traffic (17.1 km/h); before coming home, it sat for just <strong>90 minutes</strong> and rolled faster (21.5 km/h).</li>
    <li><strong>On a long 70 km suburban route, the directional gap almost vanishes:</strong> shrinking to just <strong>0.46 l/100 km</strong> (4.88 vs. 4.42 l), where wind or traffic on any given day can easily flip the result.</li>
  </ul>
</div>

<h2>1. Fifteen Identical Evenings “There and Back” (5 km City Route)</h2>
<p>I pulled my most repeatable city drive: a roughly <strong>5 km</strong> trip across town driven at the same hours — heading out around 18:25 and returning home roughly 90 minutes later around 20:12. That gave <strong>15 complete same-day pairs</strong> (30 drives from Jan to Nov 2026):</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Direction (15 Same-Day Pairs)</th>
        <th class="num">Distance &amp; Time</th>
        <th class="num">Avg Speed</th>
        <th class="num">Typical Time Parked</th>
        <th class="num">Average Fuel (Range)</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Outbound (~18:25)</strong></td>
        <td class="num">4.8 km · 16.8 min</td>
        <td class="num">17.1 km/h</td>
        <td class="num">~2 days</td>
        <td class="num"><span class="tbl-pill bad">7.53 l/100</span> <small>(5.3–11.6)</small></td>
      </tr>
      <tr class="row-best">
        <td><strong>Return (~20:12)</strong></td>
        <td class="num">5.2 km · 14.4 min</td>
        <td class="num">21.5 km/h</td>
        <td class="num">90 min</td>
        <td class="num"><span class="tbl-pill good">5.38 l/100</span> <small>(3.9–9.2)</small></td>
      </tr>
      <tr class="row-total">
        <td>Difference coming home</td>
        <td class="num">+0.4 km · −2.4 min</td>
        <td class="num">+4.4 km/h</td>
        <td class="num">—</td>
        <td class="num"><strong>−2.15 l/100 (−28.6%)</strong></td>
      </tr>
    </tbody>
  </table>
</div>

<p>The consistency is striking — <strong>not once all year did the outbound drive beat the return</strong>. Here are six real days from across the seasons:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Date</th>
        <th class="num">Outbound (~18:25)</th>
        <th class="num">Break</th>
        <th class="num">Return (~20:12)</th>
        <th class="num">Difference</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Jan 12, 2026</strong> (winter)</td>
        <td class="num">4.7 km · 16 min · <strong>11.6 l</strong></td>
        <td class="num">97 min</td>
        <td class="num">5.0 km · 15 min · <strong>9.2 l</strong></td>
        <td class="num"><span class="tbl-pill good">−2.4 l</span></td>
      </tr>
      <tr>
        <td><strong>Feb 25, 2026</strong> (winter)</td>
        <td class="num">4.8 km · 18 min · <strong>10.3 l</strong></td>
        <td class="num">89 min</td>
        <td class="num">5.2 km · 13 min · <strong>5.9 l</strong></td>
        <td class="num"><span class="tbl-pill good">−4.4 l</span></td>
      </tr>
      <tr class="row-best">
        <td><strong>Apr 20, 2026</strong> (spring)</td>
        <td class="num">4.7 km · 15 min · <strong>6.7 l</strong></td>
        <td class="num">91 min</td>
        <td class="num">5.0 km · 14 min · <strong>3.9 l</strong></td>
        <td class="num"><span class="tbl-pill good">−2.8 l</span></td>
      </tr>
      <tr>
        <td><strong>Jun 10, 2026</strong> (outbound jam)</td>
        <td class="num">5.2 km · 27 min · <strong>8.3 l</strong></td>
        <td class="num">77 min</td>
        <td class="num">5.0 km · 12 min · <strong>4.4 l</strong></td>
        <td class="num"><span class="tbl-pill good">−3.9 l</span></td>
      </tr>
      <tr>
        <td><strong>Sep 14, 2026</strong> (September)</td>
        <td class="num">4.8 km · 18 min · <strong>5.9 l</strong></td>
        <td class="num">90 min</td>
        <td class="num">5.1 km · 15 min · <strong>4.3 l</strong></td>
        <td class="num"><span class="tbl-pill good">−1.6 l</span></td>
      </tr>
      <tr>
        <td><strong>Nov 2, 2026</strong> (autumn)</td>
        <td class="num">4.9 km · 18 min · <strong>8.6 l</strong></td>
        <td class="num">92 min</td>
        <td class="num">5.2 km · 15 min · <strong>5.0 l</strong></td>
        <td class="num"><span class="tbl-pill good">−3.6 l</span></td>
      </tr>
    </tbody>
  </table>
</div>

<div class="data-box">
  <div class="data-box-title">Same 5 km City Route Across the Year: Outbound vs. Return (l/100 km)</div>
  <svg viewBox="0 0 680 256" role="img" aria-label="Grouped bar chart comparing outbound and return fuel economy on the same 5 km city route across 6 dates: coming home burned 1.6 to 4.4 l/100 km less every single time" style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">
    <rect x="54" y="11" width="12" height="12" rx="2" fill="var(--accent)"/>
    <text x="72" y="21" font-size="10.5" fill="var(--tx)">Outbound (~18:25, cold start)</text>
    <rect x="305" y="11" width="12" height="12" rx="2" fill="var(--grn)"/>
    <text x="323" y="21" font-size="10.5" fill="var(--tx)">Return (~20:12, after ~90 min)</text>
    <line x1="50" y1="49" x2="656" y2="49" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="53" text-anchor="end" font-size="10" fill="var(--mu)">12</text>
    <line x1="50" y1="88" x2="656" y2="88" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="92" text-anchor="end" font-size="10" fill="var(--mu)">9</text>
    <line x1="50" y1="127" x2="656" y2="127" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="131" text-anchor="end" font-size="10" fill="var(--mu)">6</text>
    <line x1="50" y1="166" x2="656" y2="166" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="170" text-anchor="end" font-size="10" fill="var(--mu)">3</text>
    <line x1="50" y1="205" x2="656" y2="205" stroke="var(--brd-strong)"/>
    <text x="42" y="34" text-anchor="end" font-size="9.5" fill="var(--mu)">l/100</text>
    <rect x="71" y="54" width="30" height="151" rx="3" fill="var(--accent)"/>
    <text x="86" y="47" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accent)">11.6</text>
    <rect x="107" y="85" width="30" height="120" rx="3" fill="var(--grn)"/>
    <text x="122" y="78" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">9.2</text>
    <text x="104" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">Jan 12</text>
    <text x="104" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">−2.4 l</text>
    <rect x="171" y="71" width="30" height="134" rx="3" fill="var(--accent)"/>
    <text x="186" y="64" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accent)">10.3</text>
    <rect x="207" y="128" width="30" height="77" rx="3" fill="var(--grn)"/>
    <text x="222" y="121" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">5.9</text>
    <text x="204" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">Feb 25</text>
    <text x="204" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">−4.4 l</text>
    <rect x="271" y="118" width="30" height="87" rx="3" fill="var(--accent)"/>
    <text x="286" y="111" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">6.7</text>
    <rect x="307" y="154" width="30" height="51" rx="3" fill="var(--grn)"/>
    <text x="322" y="147" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">3.9</text>
    <text x="304" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">Apr 20</text>
    <text x="304" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">−2.8 l</text>
    <rect x="371" y="97" width="30" height="108" rx="3" fill="var(--accent)"/>
    <text x="386" y="90" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">8.3</text>
    <rect x="407" y="148" width="30" height="57" rx="3" fill="var(--grn)"/>
    <text x="422" y="141" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">4.4</text>
    <text x="404" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">Jun 10</text>
    <text x="404" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">−3.9 l</text>
    <rect x="471" y="128" width="30" height="77" rx="3" fill="var(--accent)"/>
    <text x="486" y="121" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">5.9</text>
    <rect x="507" y="149" width="30" height="56" rx="3" fill="var(--grn)"/>
    <text x="522" y="142" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">4.3</text>
    <text x="504" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">Sep 14</text>
    <text x="504" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">−1.6 l</text>
    <rect x="571" y="93" width="30" height="112" rx="3" fill="var(--accent)"/>
    <text x="586" y="86" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">8.6</text>
    <rect x="607" y="140" width="30" height="65" rx="3" fill="var(--grn)"/>
    <text x="622" y="133" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">5.0</text>
    <text x="604" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">Nov 2</text>
    <text x="604" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">−3.6 l</text>
  </svg>
</div>

<h2>2. Why Does the Return Trip Burn Over 2 Liters Less?</h2>
<p>Three very everyday factors stack up at the same time:</p>
<ol>
  <li><strong>A much shorter wait before heading home:</strong> before going out, the car had usually sat parked for around two days (a full cold start). Heading home <strong>90 minutes</strong> later — especially in spring, summer, and autumn — the powertrain still holds some residual warmth and finishes warming up faster (see my <a href="../short-trips-cold-engine-hybrid-mpg/">short-trip cold-start study</a>).</li>
  <li><strong>Lighter traffic after 8 PM:</strong> even though the drive home is slightly longer (5.2 vs. 4.8 km), it took 2.4 minutes less on average. Look at June 10: evening congestion stretched the trip out to 27 minutes (8.3 l/100 km), while the clear drive back took 12 minutes (4.4 l/100 km).</li>
  <li><strong>A gentle slope you barely notice day to day:</strong> this route climbs gently from the river valley up onto higher ground, then drops back toward the river coming home. Over just 5 km, even a mild height difference adds several tenths of a liter — notice April 20, when both drives took almost the exact same time (15 vs. 14 min), yet fuel use fell from 6.7 to 3.9 l/100 km.</li>
</ol>

<h2>3. What About Morning Commutes and a Longer 70 km Route?</h2>
<p>For comparison, I checked two other repeatable routes from the same year:</p>
<ul>
  <li><strong>Morning city runs (before 10 AM, 20 trips averaging 4.2 km):</strong> averaged <strong>8.12 l/100 km</strong> (ranging from 5.3 to 13.8 l). By comparison, 16 afternoon trips leaving the same area averaged <strong>5.32 l/100 km</strong> — though afternoon trips were warmer and longer (7.4 km on average with extra stops along the way).</li>
  <li><strong>Repeatable 70 km out-of-town route (20 drives: 8 outbound, 12 return):</strong> heading out averaged <strong>4.88 l/100 km</strong> (4.63 l in summer), coming back averaged <strong>4.42 l/100 km</strong> (4.28 l in summer).</li>
</ul>
<p><strong>The takeaway:</strong> over 5 km, a cold engine, heavier traffic, and a mild uphill grade easily create a <strong>2+ l/100 km</strong> swing between going out and coming home. Over 70 km, warm-up fuel spreads out across the whole journey — shrinking the gap to under half a liter (0.46 l/100 km), where wind alone can flip the winner on any given day (e.g., Aug 16: 4.1 l out vs. 4.5 l back).</p>

<div class="method-box">
  <div class="method-box-title">For the curious: how the data was compiled</div>
  All figures come from 11 months of MyToyota CSV logs for my 2024 Toyota Corolla Hybrid Touring Sports (Dec 2025 – Nov 2026; street addresses removed for privacy; distance-weighted trip-computer averages). Because the app records only timestamps, distance, and fuel, parked duration and speed are measured directly while slope and residual engine warmth after 90 minutes come from knowing the route rather than car sensors.
</div>
<p>For a closer look at cold starts and full-year fuel distribution, see my <a href="../hybrid-in-winter-heating-engine-idling-fuel-consumption-csv/">winter heating &amp; idling guide</a> and the <a href="../hybrid-under-4-liters-facebook-vs-reality-527-trips-csv/">527-trip reality check</a>.</p>
""",
            "faq": [
                {
                    "q": "Why does the return trip on a short city route burn less fuel than going out?",
                    "a": "Across 15 same-day round trips on a 5 km city route (7.53 vs. 5.38 l/100 km), three things stacked up: a much shorter break before heading home (~90 minutes instead of ~2 days), lighter evening traffic, and a gentle downhill slope on the way back."
                },
                {
                    "q": "Does the same 2 l/100 km gap happen on a longer 70 km route?",
                    "a": "No — on my repeatable 70 km suburban route, the directional gap shrank to under half a liter (4.88 vs. 4.42 l/100 km) because engine warm-up gets spread across the whole drive."
                },
                {
                    "q": "How can I compare outbound vs. return fuel economy on my own routes?",
                    "a": "Drop your MyToyota CSV export into MyAutoStats — the Frequent Corridors section automatically pairs your repeatable routes and shows fuel economy in each direction."
                }
            ]
        }
    },
    {
        "id": "mytoyota-hybrid-coaching-guide",
        "is_csv_study": False,
        "published": "2026-12-08",
        "updated": "2026-12-08",
        "tags": ["mytoyota-csv", "poradnik-csv", "spalanie-hybrydy"],
        "pl": {
            "slug": "aplikacja-mytoyota-przewodnik-jazdy-hybrydowej-statystyki",
            "tag": "Aplikacja MyToyota",
            "badge": "PORADNIK APLIKACJI",
            "read_time": "6 min czytania",
            "sample_label": "Zakres: <strong>Aplikacja MyToyota (sekcja „Przewodnik jazdy hybrydowej”) · auta Toyoty i Lexusa z historią przejazdów</strong>",
            "seo_title": "MyToyota: przewodnik jazdy hybrydowej — MyAutoStats",
            "title": "Aplikacja MyToyota i Przewodnik jazdy hybrydowej — co pokazuje, czego w niej brakuje i jak przeanalizować cały rok?",
            "meta_desc": "Jak działa Przewodnik jazdy hybrydowej w MyToyota, czego w aplikacji brakuje i jak przeanalizować cały rok z pliku CSV w 100% lokalnie w przeglądarce.",
            "lead": "Większość kierowców Toyoty zagląda do aplikacji MyToyota, żeby sprawdzić stan zamków, lokalizację auta albo najbliższy przegląd. Tymczasem na ekranie głównym siedzi moduł Przewodnik jazdy hybrydowej — a w nim nie tylko miesięczny wynik punktowy, ale też pełna historia Twoich przejazdów, którą da się wyeksportować i przeanalizować znacznie dokładniej niż na ekranie telefonu.",
            "body_html": """
<div class="key-findings">
  <div class="key-findings-title">W skrócie: co daje MyToyota, a co wymaga eksportu CSV</div>
  <ul>
    <li><strong>Co daje sama aplikacja MyToyota:</strong> szybki miesięczny <strong>Wynik</strong> (0–100), oceny cząstkowe (m.in. <strong>Przyśpieszenie</strong> i <strong>Hamowanie</strong>), krótkie podpowiedzi tekstowe oraz listę pojedynczych <strong>Przejazdów</strong>.</li>
    <li><strong>Czego w aplikacji brakuje:</strong> łącznych litrów spalonych w roku, zestawienia zima vs lato, podziału na krótkie odcinki vs autostrady, sklejania krótkich postojów oraz wykresów godzin i dni tygodnia.</li>
    <li><strong>Co możesz zrobić w 60 sekund:</strong> pobrać plik z ukrytej ikony eksportu (opcja <em>Excel</em>, która zapisuje plik <code>.csv</code>) i wrzucić go do <a href="../../../pl/">kokpitu MyAutoStats</a> — w 100% lokalnie w przeglądarce.</li>
  </ul>
</div>

<h2>1. Co dokładnie pokazuje Przewodnik jazdy hybrydowej w MyToyota?</h2>
<p>Po wejściu z ekranu głównego w <strong>Przewodnik jazdy hybrydowej → Szczegóły</strong> widzisz dwie główne zakładki:</p>
<ol>
  <li><strong>Podsumowanie:</strong> miesięczny <strong>Wynik (0–100)</strong> z możliwością przełączania miesięcy, krótką wskazówkę tekstową podsumowującą trend względem wcześniejszej jazdy oraz <strong>oceny cząstkowe</strong> stylu jazdy — m.in. <strong>Przyśpieszenie</strong> i <strong>Hamowanie</strong>.</li>
  <li><strong>Przejazdy:</strong> chronologiczną listę zapisanych odcinków — każdy osobny cykl od włączenia do wyłączenia zapłonu z datą, adresem startu i celu, dystansem oraz średnim spalaniem z komputera pokładowego.</li>
</ol>
<p><strong>Ważna uwaga o wyniku punktowym:</strong> ocena w Przewodniku jazdy hybrydowej premiuje płynność (łagodne ruszanie i wcześniejsze hamowanie), ale <strong>nie zawsze idzie 1:1 ze spalaniem</strong>. Zimą na krótkich 3-kilometrowych dojazdach możesz jechać bardzo płynnie i dostać wysoki wynik, a spalanie i tak będzie wysokie przez nagrzewanie silnika. Z kolei w długiej trasie ekspresowej wynik za płynność może być świetny, choć tempo 120–130 km/h naturalnie podnosi zużycie paliwa.</p>

<h2>2. Czego w aplikacji MyToyota nie zobaczysz (i dlaczego sama lista nie wystarcza)</h2>
<p>Podgląd pojedynczej trasy w telefonie jest wygodny na co dzień, ale szybko kończą się jego możliwości, gdy chcesz odpowiedzieć na konkretniejsze pytania o swój samochód:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Pytanie kierowcy</th>
        <th>Sama aplikacja MyToyota</th>
        <th>Eksport CSV + kokpit MyAutoStats</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Ile spaliłem łącznie litrów przez cały rok?</strong></td>
        <td>Brak podsumowania w litrach</td>
        <td>Automatyczna suma litrów i kosztu</td>
      </tr>
      <tr>
        <td><strong>Ile więcej palę zimą niż latem?</strong></td>
        <td>Trzeba przeklikiwać miesiąc po miesiącu</td>
        <td>Gotowy podział na miesiące i sezony</td>
      </tr>
      <tr>
        <td><strong>Ile paliwa zjadają krótkie trasy vs trasy szybkie?</strong></td>
        <td>Brak podziału wg dystansu i prędkości</td>
        <td>Przedziały <code>&lt; 5</code>, <code>5–15</code>, <code>15–50</code>, <code>&gt; 50 km</code></td>
      </tr>
      <tr>
        <td><strong>Trasa przerwana 5-min postojem na stacji</strong></td>
        <td>Dwa osobne wiersze na liście</td>
        <td>Opcjonalne sklejanie krótkich postojów</td>
      </tr>
      <tr>
        <td><strong>Średnia z całego roku lub kilku miesięcy</strong></td>
        <td>Widok skupiony głównie na miesiącach</td>
        <td>Łączenie wielu plików + deduplikacja</td>
      </tr>
      <tr class="row-best">
        <td><strong>Udostępnienie rocznego podsumowania bez adresu domu i VIN</strong></td>
        <td>Zrzut ekranu zdradza adresy</td>
        <td>Tryb „Ukryj adresy” i anonimowa karta <a href="../../../pl/re-auto/"><code>[re:auto]</code></a></td>
      </tr>
    </tbody>
  </table>
</div>

<h2>3. Najczęstsza pułapka: eksport „Excel” i zwykła <code>=ŚREDNIA()</code></h2>
<p>W prawym górnym rogu ekranu <strong>Przewodnik jazdy hybrydowej</strong> kryje się ikona pobierania (<strong>Eksportuj</strong>). Możesz tam wybrać zakres dat (<strong>Od / Do</strong>), kategorię podróży (<strong>Wszystkie / Prywatne / Służbowe</strong>) oraz format (<strong>PDF</strong> lub <strong>Excel</strong> — przy czym opcja <em>Excel</em> zapisuje w praktyce plik <code>.csv</code>). Dokładną instrukcję krok po kroku ze zrzutami ekranu znajdziesz w <a href="../jak-wyeksportowac-przejazdy-mytoyota-csv/">poradniku eksportu przejazdów z MyToyota do CSV</a>.</p>
<p>Wiele osób otwiera taki plik w Excelu i liczy średnie spalanie zwykłą funkcją <code>=ŚREDNIA()</code> z kolumny <code>Zużycie paliwa (l/100km)</code>. <strong>To daje błędny, mocno zawyżony wynik.</strong> Dlaczego?</p>
<ul>
  <li>Wyobraź sobie dwa przejazdy: <strong>2 km</strong> po bułki na zimnym silniku ze spalaniem <strong>12,0 l/100km</strong> oraz <strong>100 km</strong> w trasie ze spalaniem <strong>5,0 l/100km</strong>.</li>
  <li>Zwykła średnia w Excelu powie: <strong>(12 + 5) ÷ 2 = 8,5 l/100km</strong>.</li>
  <li>Realnie w baku spaliłeś <code>0,24 L + 5,00 L = 5,24 L</code> na <code>102 km</code>, czyli prawdziwa średnia ważona dystansem to <strong>5,14 l/100km</strong>.</li>
</ul>
<p>W moich 18-miesięcznych logach (714 tras w <a href="../spalanie-hybrydy-zima-vs-lato/">raporcie zima vs lato</a>) zwykła średnia z kolumny zawyżyła wynik aż o <strong>+1,91 l/100km</strong> (<code>6,99</code> zamiast rzeczywistych <code>5,08 l/100km</code> z komputera).</p>

<h2>4. Jak wyciągnąć z danych MyToyota maksimum (w 1 minutę, bez konta)</h2>
<ol>
  <li><strong>Wyeksportuj historię z MyToyota</strong> (jeden plik roczny albo kilka nakładających się plików z różnych miesięcy) według <a href="../jak-wyeksportowac-przejazdy-mytoyota-csv/">instrukcji eksportu CSV</a>.</li>
  <li><strong>Przeciągnij pliki do <a href="../../../pl/">kokpitu MyAutoStats</a>:</strong> aplikacja sama usunie duplikaty, policzy wyłącznie średnią ważoną dystansem, rozbije rok na sezony, godziny i najczęstsze trasy — w 100% lokalnie w Twojej przeglądarce (pliki nigdy nie trafiają na serwer).</li>
  <li><strong>Chcesz samo podsumowanie roku do wrzucenia znajomym?</strong> W 1 sekundę wygenerujesz też anonimową kartę roczną <a href="../../../pl/re-auto/"><strong>[re:auto]</strong></a> (format 1080×1350 PNG bez adresów, miast i numeru VIN).</li>
</ol>
<p>A jeśli chcesz poprawić same oceny <em>Przyśpieszenie</em> i <em>Hamowanie</em> w Przewodniku jazdy hybrydowej, zerknij do <a href="../jak-jezdzic-hybryda-zeby-malo-palila/">praktycznego poradnika oszczędnej jazdy hybrydą</a>.</p>
""",
            "faq": [
                {
                    "q": "Gdzie w aplikacji MyToyota znaleźć historię przejazdów?",
                    "a": "Na ekranie głównym aplikacji przewiń do sekcji Przewodnik jazdy hybrydowej → Szczegóły i przełącz zakładkę z Podsumowanie na Przejazdy."
                },
                {
                    "q": "Czy eksport „Excel” z MyToyota zapisuje plik .xlsx czy .csv?",
                    "a": "Mimo nazwy Excel aplikacja eksportuje w praktyce plik tekstowy .csv (rozdzielany średnikami), który można otworzyć w arkuszu kalkulacyjnym albo od razu wrzucić do kokpitu MyAutoStats."
                },
                {
                    "q": "Czy MyAutoStats wysyła moje przejazdy z MyToyota na jakiś serwer?",
                    "a": "Nie — całe przetwarzanie pliku odbywa się lokalnie w pamięci przeglądarki użytkownika, a zapis służy wyłącznie do lokalnej bazy w przeglądarce (którą można wyczyścić jednym kliknięciem)."
                },
                {
                    "q": "Czy wynik w Przewodniku jazdy hybrydowej zawsze przekłada się na niskie spalanie?",
                    "a": "Nie zawsze 1:1. Wynik ocenia głównie płynność jazdy, podczas gdy realne spalanie w l/100km mocno zależy też od długości trasy, zimnego startu, temperatury na zewnątrz i prędkości na drogach szybkich."
                }
            ]
        },
        "en": {
            "slug": "mytoyota-app-hybrid-coaching-stats-guide",
            "tag": "MyToyota App Guide",
            "badge": "APP GUIDE",
            "read_time": "6 min read",
            "sample_label": "Scope: <strong>MyToyota App (“Hybrid Coaching” module) · Toyota &amp; Lexus vehicles with trip history</strong>",
            "seo_title": "MyToyota Hybrid Coaching Guide — MyAutoStats",
            "title": "MyToyota App & Hybrid Coaching Explained: What It Shows, What’s Missing, and How to Analyze Your Full Year",
            "meta_desc": "How MyToyota Hybrid Coaching works, what the app doesn’t calculate, why Excel AVERAGE() misleads, and how to analyze your annual CSV locally in browser.",
            "lead": "Most Toyota owners open the MyToyota app just to check door locks, parked location, or their next service date. Yet sitting right on the home screen is Hybrid Coaching—which hides not only your monthly driving score, but a full exportable trip log you can turn into much deeper annual insights.",
            "body_html": """
<div class="key-findings">
  <div class="key-findings-title">In Short: What MyToyota Gives You vs. What Needs CSV Export</div>
  <ul>
    <li><strong>Built into the MyToyota app:</strong> a monthly <strong>Score</strong> (0–100), sub-scores (including <strong>Acceleration</strong> and <strong>Braking</strong>), brief coaching tips, and a chronological list of individual <strong>Trips</strong>.</li>
    <li><strong>Missing in the app:</strong> total liters burned per year, winter vs. summer breakdowns, short-trip vs. highway buckets, short-stop stitching, and hour/weekday patterns.</li>
    <li><strong>What you can do in 60 seconds:</strong> export the file from the top-right download icon (the <em>Excel</em> option saves a <code>.csv</code> file) and drop it into the <a href="../../../en/">MyAutoStats cockpit</a>—100% locally in your browser.</li>
  </ul>
</div>

<h2>1. What Does Hybrid Coaching Actually Show in MyToyota?</h2>
<p>Tapping <strong>Hybrid Coaching → Details</strong> from the home screen opens two tabs:</p>
<ol>
  <li><strong>Summary:</strong> your monthly <strong>Score (0–100)</strong> with a month picker, a short coaching note summarizing recent trends, and driving sub-scores such as <strong>Acceleration</strong> and <strong>Braking</strong>.</li>
  <li><strong>Trips:</strong> a chronological list of logged ignition cycles with start/end addresses, timestamps, distance, and trip-computer average fuel consumption.</li>
</ol>
<p><strong>One important note on the score:</strong> Hybrid Coaching rewards smooth pedal inputs, which <strong>doesn’t always track l/100km 1-to-1</strong>. In winter on 3 km cold starts, you can drive smoothly and earn a strong score while still seeing high fuel burn during warm-up. On expressways, steady cruising earns solid smoothness marks even though 120–130 km/h naturally burns more fuel.</p>

<h2>2. What the MyToyota App Doesn’t Show</h2>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Driver Question</th>
        <th>MyToyota App Alone</th>
        <th>CSV Export + MyAutoStats Cockpit</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Total liters burned over a full year</strong></td>
        <td>Not totaled in liters</td>
        <td>Automatic fuel total &amp; cost estimate</td>
      </tr>
      <tr>
        <td><strong>Winter vs. summer difference</strong></td>
        <td>Manual month-by-month tapping</td>
        <td>Built-in monthly &amp; seasonal breakdown</td>
      </tr>
      <tr>
        <td><strong>Short urban hops vs. fast highways</strong></td>
        <td>No distance or speed buckets</td>
        <td><code>&lt; 5</code>, <code>5–15</code>, <code>15–50</code>, <code>&gt; 50 km</code> buckets</td>
      </tr>
      <tr>
        <td><strong>Road trip split by a 5-min fuel stop</strong></td>
        <td>Two separate trip rows</td>
        <td>Optional automatic stop stitching</td>
      </tr>
      <tr>
        <td><strong>Full-year or multi-file history</strong></td>
        <td>Mostly month-focused views</td>
        <td>Multi-CSV merging + automatic deduplication</td>
      </tr>
      <tr class="row-best">
        <td><strong>Shareable year summary without home address or VIN</strong></td>
        <td>Screenshots expose addresses</td>
        <td>“Hide addresses” toggle &amp; privacy-safe <a href="../../../en/re-auto/"><code>[re:auto]</code></a> card</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>3. The Common Spreadsheet Trap: “Excel” Export &amp; Plain <code>=AVERAGE()</code></h2>
<p>In the top-right corner of <strong>Hybrid Coaching</strong> sits a download icon (<strong>Export</strong>) where you choose a date range (<strong>From / To</strong>), trip category (<strong>All / Private / Business</strong>), and file format (<strong>PDF</strong> or <strong>Excel</strong>—the <em>Excel</em> option actually saves a semicolon-delimited <code>.csv</code> file). For screenshots and step-by-step instructions, see our <a href="../how-to-export-mytoyota-trips-csv/">MyToyota CSV export guide</a>.</p>
<p>Many drivers open the CSV in Excel and run <code>=AVERAGE()</code> on the fuel column—which <strong>heavily overstates real consumption</strong>:</p>
<ul>
  <li>Imagine two trips: a <strong>2 km</strong> cold errand at <strong>12.0 l/100km</strong> and a <strong>100 km</strong> highway trip at <strong>5.0 l/100km</strong>.</li>
  <li>A plain spreadsheet average says: <strong>(12 + 5) ÷ 2 = 8.5 l/100km</strong>.</li>
  <li>In reality you burned <code>0.24 L + 5.00 L = 5.24 L</code> over <code>102 km</code>—a true distance-weighted average of <strong>5.14 l/100km</strong>.</li>
</ul>
<p>Across my 18-month log (714 trips in my <a href="../hybrid-winter-vs-summer-fuel-consumption/">winter vs. summer report</a>), a plain column average overstated consumption by <strong>+1.91 l/100km</strong> (<code>6.99</code> vs. the true weighted <code>5.08 l/100km</code>).</p>

<h2>4. Getting the Most Out of Your MyToyota Data in 60 Seconds</h2>
<ol>
  <li><strong>Export your trip history from MyToyota</strong> (one 12-month file or several overlapping exports) using our <a href="../how-to-export-mytoyota-trips-csv/">CSV export walkthrough</a>.</li>
  <li><strong>Drop the files into the <a href="../../../en/">MyAutoStats cockpit</a>:</strong> duplicates merge automatically, every average is distance-weighted, and everything stays 100% local in your browser.</li>
  <li><strong>Want a shareable year-in-review graphic?</strong> Generate a privacy-safe <a href="../../../en/re-auto/"><strong>[re:auto]</strong></a> card (1080×1350 PNG with zero addresses, cities, or VINs) in one second.</li>
</ol>
<p>And if you want to boost your <em>Acceleration</em> and <em>Braking</em> sub-scores inside Hybrid Coaching, check out our <a href="../how-to-drive-a-hybrid-for-best-fuel-economy/">practical hybrid driving guide</a>.</p>
""",
            "faq": [
                {
                    "q": "Where do I find trip history inside the MyToyota app?",
                    "a": "Scroll down on the home screen to Hybrid Coaching → Details, then switch from the Summary tab to the Trips tab."
                },
                {
                    "q": "Does the “Excel” export in MyToyota save an .xlsx or .csv file?",
                    "a": "Despite the Excel label, MyToyota saves a semicolon-delimited .csv text file that opens in spreadsheets or drops straight into the MyAutoStats cockpit."
                },
                {
                    "q": "Does MyAutoStats upload my MyToyota trip history to a server?",
                    "a": "No—all parsing and calculations run strictly in your browser memory, and local storage stays only on your device until you clear it."
                },
                {
                    "q": "Does a higher Hybrid Coaching score always mean lower l/100km?",
                    "a": "Not always 1-to-1. The score tracks driving smoothness, while real-world fuel burn also depends heavily on trip length, cold starts, ambient temperature, and highway speed."
                }
            ]
        }
    },
    {
        "id": "re-auto-annual-driving-summary",
        "is_csv_study": False,
        "published": "2026-12-08",
        "updated": "2026-12-08",
        "tags": ["poradnik-csv", "mytoyota-csv"],
        "pl": {
            "slug": "re-auto-roczne-podsumowanie-jazdy-samochodem",
            "tag": "[re:auto] · Podsumowanie roku",
            "badge": "NOWOŚĆ · PODSUMOWANIE ROKU",
            "read_time": "6 min czytania",
            "sample_label": "Narzędzie: <strong>[re:auto] (1080 × 1350 PNG · 100% lokalnie w przeglądarce)</strong>",
            "seo_title": "[re:auto] — podsumowanie roku z CSV — MyAutoStats",
            "title": "[re:auto] — jak zamienić plik CSV z auta w roczne podsumowanie jazdy (w stylu Wrapped)?",
            "meta_desc": "Darmowy generator rocznej karty jazdy [re:auto] (1080×1350 PNG) w stylu Wrapped z pliku CSV: dystans, ważone spalanie, 6 archetypów i 100% prywatności.",
            "lead": "Pod koniec roku Spotify podsumowuje ulubionych wykonawców, a Strava liczbę przebiegniętych kilometrów — tylko aplikacje samochodowe zazwyczaj milczą albo pokazują suchą listę pojedynczych odcinków. Dlatego powstało [re:auto]: dedykowany generator rocznej karty jazdy (1080 × 1350 PNG), który w 1 sekundę zamienia eksport CSV w kolorowe, całkowicie prywatne podsumowanie Twojego roku za kółkiem.",
            "body_html": """
<div class="key-findings">
  <div class="key-findings-title">W skrócie: czym jest [re:auto]?</div>
  <ul>
    <li><strong>Samochodowe podsumowanie roku w stylu Wrapped:</strong> jedna pionowa grafika <code>1080 × 1350 px (4:5)</code> gotowa na Instagram Stories, grupy na Facebooku, LinkedIn czy forum motoryzacyjne — dostępna bezpośrednio na <a href="../../re-auto/">podstronie [re:auto]</a>.</li>
    <li><strong>Twarde liczby zamiast przybliżeń:</strong> łączny dystans przeliczony na <strong>% obwodu Ziemi</strong>, spalanie <strong>ważone dystansem</strong> (<code>ΣL / Σkm × 100</code>), czas za kółkiem w godzinach i dobach, najlepszy vs najgorszy pełny miesiąc, rekordy oraz najdłuższa seria dni jazdy.</li>
    <li><strong>6 deterministycznych archetypów kierowców:</strong> od <em>Nocnego marka</em> i <em>Weekendowego podróżnika</em> po <em>Miejskiego sprintera</em> i <em>Pożeracza tras</em> — wyliczanych wprost z Twoich logów, bez losowania.</li>
    <li><strong>Prywatność wymuszona z góry:</strong> na karcie nigdy nie pojawiają się ulice, nazwy miast, kod pocztowy, numer VIN ani dokładne daty przejazdów — a pliki CSV nie opuszczają Twojej przeglądarki.</li>
  </ul>
</div>

<div class="method-box">
  <div class="method-box-title">Możesz przetestować od razu — nawet bez własnego pliku CSV</div>
  Na stronie <a href="../../re-auto/"><strong>[re:auto]</strong></a> od razu ładuje się żywy podgląd karty wygenerowany z całorocznych danych Demo. Możesz przełączać styl (kolorowy <strong>[re:auto]</strong>, Ciemny, Jasny) oraz zakres (Ostatni rok / Ostatnie 12 miesięcy), a gdy będziesz gotowy — wrzucić własny eksport CSV i pobrać PNG w 1 sekundę.
</div>

<h2>1. Dlaczego zwykłe aplikacje samochodowe nie robią dobrego „Wrapped”?</h2>
<p>Większość aplikacji producentów (w tym MyToyota) świetnie zbiera telemetrię w tle — zapisuje dokładny czas startu i mety, dystans co do dziesiątych części kilometra oraz spalanie z każdego odcinka. Problem zaczyna się, gdy chcesz podsumować cały rok:</p>
<ul>
  <li><strong>Zrzuty ekranu ujawniają prywatne dane:</strong> historia tras w aplikacji pokazuje dokładny adres domu, pracy, regularne godziny nieobecności, a często też 17-znakowy numer VIN. Przed wrzuceniem na grupę na Facebooku trzeba ręcznie zamazywać pół ekranu.</li>
  <li><strong>Brak jednego widoku na cały rok:</strong> przy większej liczbie jazd historia bywa podzielona na kilka osobnych eksportów CSV z nakładającymi się datami.</li>
  <li><strong>Błędna średnia arytmetyczna w arkuszach:</strong> policzenie zwykłej funkcji <code>ŚREDNIA()</code> z kolumny spalania w Excelu traktuje 2-kilometrowy podjazd na zimnym silniku (9,5 l/100 km) tak samo jak 200-kilometrową trasę (4,6 l/100 km), zawyżając wynik nawet o 0,8–1,2 l/100 km.</li>
  <li><strong>Krótkie postoje dzielą realne podróże:</strong> pięciominutowe tankowanie na MOP-ie albo szybkie zakupy po drodze rozbijają w logach jedną trasę na dwa osobne wiersze, zaniżając rekord najdłuższej podróży i psując statystyki.</li>
</ul>
<p><strong>[re:auto]</strong> rozwiązuje wszystkie te problemy automatycznie przed narysowaniem grafiki: scala wiele plików CSV naraz, usuwa nakładające się duplikaty (zachowując wyższą precyzję do 2 miejsc po przecinku), skleja krótkie postoje (≤ 10 min w tym samym rejonie) i liczy wyłącznie średnią ważoną dystansem.</p>

<h2>2. Co dokładnie trafia na kartę [re:auto]? (6 bloków danych)</h2>
<p>Układ pionowej karty <code>1080 × 1350 px</code> został zaprojektowany tak, żeby pozostał ostry nawet po kompresji na Facebooku i Instagramie, a jednocześnie mieścił wszystkie najważniejsze liczby z roku w 6 czytelnych blokach:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Blok</th>
        <th>Co pokazuje?</th>
        <th>Zasady i zabezpieczenia jakości danych</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>01 · Nagłówek i archetyp</strong></td>
        <td>Tytuł zakresu (np. <code>[re:auto] 2026</code>) oraz przypisany archetyp kierowcy.</td>
        <td>Wymagane minimum w zakresie to <strong>30 przejazdów i 200 km</strong>, żeby uniknąć przypadkowych wniosków z jednego weekendu.</td>
      </tr>
      <tr class="row-best">
        <td><strong>02 · Wielka Trójka</strong></td>
        <td>Łączny dystans + <strong>% obwodu Ziemi</strong> (40 075 km), ważone spalanie <code>l/100 km</code> i czas za kółkiem (godziny + doby).</td>
        <td>Spalanie liczone wyłącznie jako <code>ΣL / Σkm × 100</code>. Powyżej 40 075 km przelicznik zmienia się w wielokrotność (np. <code>1,2× dookoła Ziemi</code>).</td>
      </tr>
      <tr>
        <td><strong>03 · Najlepszy vs najgorszy miesiąc</strong></td>
        <td>Miesiąc o najniższym i najwyższym ważonym spalaniu w badanym okresie.</td>
        <td>Automatycznie pomijamy <strong>niepełne miesiące brzegowe</strong> (np. jeśli log zaczyna się 15 stycznia) oraz miesiące poniżej <strong>200 km lub 10 tras</strong>.</td>
      </tr>
      <tr>
        <td><strong>04 · Rekordy roku</strong></td>
        <td>Najniższe spalanie na trasie oraz najdłuższa pojedyncza podróż.</td>
        <td>Rekord najniższego spalania bierze pod uwagę wyłącznie trasy <strong>≥ 15 km</strong> — dzięki temu nie wygrywa przypadkowy 1-kilometrowy zjazd z górki za 0,0 l/100 km.</td>
      </tr>
      <tr>
        <td><strong>05 · Rytm tygodnia i seria dni</strong></td>
        <td>Pasek proporcji km pn–pt vs weekend (sob–nd) oraz najdłuższa seria dni jazdy z rzędu.</td>
        <td>Jako dzień jazdy liczy się dzień z co najmniej <strong>0,5 km</strong> przejechanego dystansu (odfiltrowuje przypadkowe przestawienia auta na podjeździe).</td>
      </tr>
      <tr>
        <td><strong>06 · Stopka zakresu</strong></td>
        <td>Zakres miesięcy, łączna liczba tras i adres <code>myautostats.com</code>.</td>
        <td>Zero ulic, zero miast, zero VIN, zero dat dziennych — gotowe do publikacji bez retuszu.</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>3. Jak działają 6 archetypów kierowców w [re:auto]?</h2>
<p>Zamiast losowych etykietek, archetyp w <strong>[re:auto]</strong> wyliczany jest deterministycznie z Twoich realnych nawyków zapisanych w pliku CSV. Silnik sprawdza 6 profili w stałej kolejności priorytetów (od najbardziej charakterystycznych wzorców po profil zrównoważony):</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Priorytet</th>
        <th>Archetyp</th>
        <th>Próg w danych CSV</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>1</td>
        <td><strong>Nocny marek</strong> (<em>Night Owl</em>)</td>
        <td><code>≥ 20%</code> przejazdów rozpoczynanych między <code>22:00</code> a <code>04:59</code></td>
      </tr>
      <tr>
        <td>2</td>
        <td><strong>Weekendowy podróżnik</strong> (<em>Weekend Explorer</em>)</td>
        <td><code>≥ 45%</code> łącznego dystansu przejechane w soboty i niedziele</td>
      </tr>
      <tr>
        <td>3</td>
        <td><strong>Ranny ptaszek</strong> (<em>Early Bird</em>)</td>
        <td><code>≥ 25%</code> przejazdów rozpoczynanych między <code>05:00</code> a <code>07:59</code></td>
      </tr>
      <tr>
        <td>4</td>
        <td><strong>Miejski sprinter</strong> (<em>Urban Sprinter</em>)</td>
        <td>Mediana dystansu trasy <code>&lt; 5 km</code> oraz <code>≥ 15%</code> km na odcinkach <code>&lt; 10 km</code></td>
      </tr>
      <tr>
        <td>5</td>
        <td><strong>Pożeracz tras</strong> (<em>Highway Cruiser</em>)</td>
        <td><code>≥ 75%</code> dystansu w trasach <code>≥ 50 km</code> lub średnia ważona prędkość <code>≥ 60 km/h</code></td>
      </tr>
      <tr class="row-best">
        <td>6</td>
        <td><strong>Codzienny rytm</strong> (<em>Daily Rhythm</em>)</td>
        <td>Zrównoważony profil łączący codzienne dojazdy z regularnymi dłuższymi trasami</td>
      </tr>
    </tbody>
  </table>
</div>

<p>Dzięki jasnym progom dwóch kierowców tego samego modelu auta może zobaczyć zupełnie inne wyniki — <em>Miejski sprinter</em> z krótkimi zimnymi startami zobaczy inną charakterystykę niż <em>Pożeracz tras</em> robiący regularne przeloty ekspresówką. Jeśli chcesz sprawdzić, jak bardzo różnią się te dwa scenariusze w realnych liczbach, zerknij na naszą <a href="../krotkie-trasy-zimny-silnik-spalanie-hybrydy/">analizę krótkich tras i zimnego startu</a> oraz <a href="../spalanie-toyota-corolla-hybrid-autostrada-120-vs-140/">raport spalania na autostradzie</a>.</p>

<h2>4. Prywatność zaprojektowana specjalnie pod social media</h2>
<p>Podstawowa zasada MyAutoStats nie zmienia się również w <strong>[re:auto]</strong>: <strong>żaden plik CSV nie jest wysyłany na żaden serwer</strong>. Parsowanie tekstu, sklejanie postojów, wyliczanie statystyk oraz rysowanie grafiki PNG <code>1080 × 1350 px</code> odbywa się wyłącznie w Twojej przeglądarce przy użyciu lokalnego API <code>HTML5 Canvas</code>.</p>
<p>Co więcej, prywatność samej grafiki jest wymuszona architektonicznie — nie trzeba pamiętać o zaznaczaniu dodatkowych checkboxów. Karta nigdy nie wypisuje ulic, miast, numeru rejestracyjnego, numeru VIN ani nawet konkretnych dat dziennych Twoich rekordów i serii dni. Możesz wrzucić wygenerowane PNG prosto na Stories, grupę właścicieli modelu albo Reddit bez obaw o ujawnienie swojej rutyny.</p>

<h2>5. Trzy style graficzne i jak wygenerować kartę w 60 sekund</h2>
<p>Na dedykowanej podstronie <a href="../../re-auto/"><strong>[re:auto]</strong></a> możesz wybrać jeden z trzech motywów karty i jednym kliknięciem zobaczyć podgląd na żywo:</p>
<ul>
  <li><strong>Styl <code>[re:auto]</code> (kolorowy):</strong> nowoczesne gradienty w głębokim indygo z neonowym koralem, bursztynem, miętą i cyjanem — zaprojektowany tak, żeby przyciągał wzrok na Instagram Stories i w feedzie na Facebooku.</li>
  <li><strong>Styl Ciemny i Jasny:</strong> oszczędne, techniczne warianty spójne z klasycznym kokpitem MyAutoStats — idealne, jeśli wolisz minimalistyczny wygląd bez gradientów.</li>
</ul>

<p><strong>Jak wygenerować swoją kartę krok po kroku:</strong></p>
<ol>
  <li>Wyeksportuj historię przejazdów z aplikacji <strong>MyToyota</strong> do pliku CSV — dokładną instrukcję ze screenami znajdziesz w <a href="../jak-wyeksportowac-przejazdy-mytoyota-csv/">poradniku eksportu MyToyota CSV</a>. Jeśli aplikacja ogranicza pojedynczy eksport czasowo, zapisz 2–3 pliki obejmujące cały rok.</li>
  <li>Wejdź na <a href="../../re-auto/"><strong>myautostats.com/pl/re-auto/</strong></a> i przeciągnij zapisane pliki CSV w kolorowe pole (możesz wrzucić kilka naraz — duplikaty scalą się same).</li>
  <li>Wybierz zakres (<strong>Ostatni rok</strong> lub <strong>Ostatnie 12 mies.</strong>) oraz ulubiony styl karty (<strong>[re:auto]</strong>, Ciemna lub Jasna).</li>
  <li>Kliknij <strong>Pobierz PNG (1080×1350)</strong>, <strong>Kopiuj obraz</strong> (na komputerze) albo <strong>Udostępnij</strong> (natywny arkusz udostępniania na telefonie).</li>
</ol>

<p><strong>Jeździsz inną marką?</strong> Obecnie z marszu działają pliki CSV z aplikacji <strong>MyToyota</strong>, <strong>Lexus Link+</strong> oraz <strong>Volvo Cars</strong> (hybrydy, PHEV/EV i wersje spalinowe). Jeśli aplikacja Twojego auta (np. Skoda, VW, Hyundai, Kia, BMW, Renault, Ford) eksportuje historię przejazdów do CSV lub Excela, wyślij zanonimizowany przykładowy plik przez stronę <a href="../../kontakt/">Kontakt</a> — dodamy parser dla Twojej marki, żebyś również mógł wygenerować własne <strong>[re:auto]</strong>.</p>
""",
            "faq": [
                {
                    "q": "Czym różni się [re:auto] od pełnego kokpitu MyAutoStats?",
                    "a": "Pełny kokpit służy do głębokiej analizy danych (filtry dat i godzin, tabela wszystkich przejazdów, najczęstsze korytarze, porównywarka 2 plików CSV i eksport do Excela/PDF). [re:auto] to osobna, szybka zakładka skupiona wyłącznie na wygenerowaniu jednej, gotowej do udostępnienia rocznej karty PNG 1080×1350 px."
                },
                {
                    "q": "Czy muszę mieć pełne 12 miesięcy danych, żeby skorzystać z [re:auto]?",
                    "a": "Nie. Minimalny próg do wygenerowania karty to 30 przejazdów i 200 km w wybranym zakresie. Jeśli masz dopiero np. 4–6 miesięcy jazd, karta automatycznie pokaże realny zakres miesięcy w stopce i nadal policzy najlepszy vs najgorszy pełny miesiąc (wystarczą 2 pełne miesiące z min. 200 km i 10 trasami)."
                },
                {
                    "q": "Dlaczego mój najkrótszy zjazd z górki ze spalaniem 0,0 l/100 km nie trafił do rekordu roku?",
                    "a": "Celowo wprowadziliśmy filtr minimum 15 km dla rekordu najniższego spalania. W hybrydzie 1-kilometrowy zjazd na samym prądzie potrafi pokazać 0,0 l/100 km, co nie oddaje realnego wyniku z prawdziwej trasy."
                },
                {
                    "q": "Czy karta [re:auto] działa też z plikami CSV z Lexusa, Volvo albo niehybrydowej Toyoty?",
                    "a": "Tak. Obsługiwane są pliki CSV z MyToyota, Lexus Link+ (wspólny format Toyoty/Lexusa) oraz Volvo Cars (dziennik podróży z opcjonalnym kWh) — dla hybryd, PHEV i aut spalinowych."
                },
                {
                    "q": "Czy mogę wygenerować [re:auto] bezpośrednio na telefonie?",
                    "a": "Tak. Generator działa na smartfonach w Safari i Chrome, a przycisk „Udostępnij” korzysta z natywnego arkusza systemu (Web Share API), więc gotową kartę PNG możesz wysłać prosto do aplikacji lub zapisać w galerii."
                }
            ]
        },
        "en": {
            "slug": "re-auto-annual-car-driving-summary-wrapped",
            "tag": "[re:auto] · Year in Review",
            "badge": "FEATURE GUIDE · YEAR IN REVIEW",
            "read_time": "6 min read",
            "sample_label": "Tool: <strong>[re:auto] (1080 × 1350 PNG · 100% local in browser)</strong>",
            "seo_title": "[re:auto] — Car Wrapped Summary From CSV Logs — MyAutoStats",
            "title": "[re:auto] — How to Turn Your Car's CSV Logs Into an Annual Driving Summary Card (Wrapped-Style)",
            "meta_desc": "Free [re:auto] generator turns car CSV logs into a 1080×1350 PNG Wrapped card with weighted MPG, 6 driver archetypes, and full privacy.",
            "lead": "Every December, Spotify wraps up your favorite artists and Strava sums up your miles — while automaker apps usually stay silent or show a plain chronological trip list. That is why we built [re:auto]: a dedicated annual driving card generator (1080 × 1350 PNG) that turns raw CSV trip exports into a vibrant, privacy-safe year in review in 1 second.",
            "body_html": """
<div class="key-findings">
  <div class="key-findings-title">TL;DR: What Is [re:auto]?</div>
  <ul>
    <li><strong>A Wrapped-style annual driving summary:</strong> one crisp vertical <code>1080 × 1350 px (4:5)</code> graphic crafted for Instagram Stories, Reddit, Facebook owner groups, and LinkedIn — available directly on the <a href="../../re-auto/">[re:auto] page</a>.</li>
    <li><strong>True telemetry math, no brochure estimates:</strong> total distance expressed as <strong>% of Earth's circumference</strong>, <strong>distance-weighted fuel economy</strong> (<code>ΣL / Σkm × 100</code>), total driving time in hours and full days, best vs. worst full month, personal records, and longest driving streak.</li>
    <li><strong>6 deterministic driver archetypes:</strong> from <em>Night Owl</em> and <em>Weekend Explorer</em> to <em>Urban Sprinter</em> and <em>Highway Cruiser</em> — computed straight from your trip logs with transparent thresholds.</li>
    <li><strong>Privacy enforced by design:</strong> street addresses, city names, postal codes, VINs, and exact record dates never appear on the card, and your CSV files never leave your browser.</li>
  </ul>
</div>

<div class="method-box">
  <div class="method-box-title">Try It Right Now — Even Without a CSV File on Hand</div>
  Opening <a href="../../re-auto/"><strong>[re:auto]</strong></a> immediately renders a live interactive preview card built from a full-year demo dataset. You can switch styles (colorful <strong>[re:auto]</strong>, Dark, or Light) and ranges (Latest Year / Last 12 Months), then drop your own CSV export to download your personal PNG in 1 second.
</div>

<h2>1. Why Automaker Apps Fall Short for a Year-in-Review</h2>
<p>Modern connected-car apps (such as MyToyota) quietly record rich trip-by-trip telemetry — departure timestamps, exact distances, and per-trip fuel consumption. Yet when you want a meaningful summary of your entire year, four roadblocks get in the way:</p>
<ul>
  <li><strong>App screenshots expose sensitive personal info:</strong> trip histories display your home street, workplace address, daily departure routines, and often your 17-character VIN — forcing tedious manual blurring before sharing online.</li>
  <li><strong>Fragmented exports across months:</strong> capturing a full calendar year often requires exporting two or three overlapping CSV files.</li>
  <li><strong>Misleading spreadsheet averages:</strong> running a plain <code>AVERAGE()</code> on a fuel column gives a 2 km cold-start errand (9.5 l/100 km) the same weight as a 200 km highway trip (4.6 l/100 km), inflating annual consumption by 0.8–1.2 l/100 km.</li>
  <li><strong>Brief fuel stops split real journeys:</strong> a 5-minute refueling or coffee stop turns one road trip into two rows, distorting trip counts and cutting your longest journey record in half.</li>
</ul>
<p><strong>[re:auto]</strong> cleans all of this automatically before drawing a single pixel: it merges multiple CSV exports at once, deduplicates overlapping trips while preserving 2-decimal precision, stitches short stops (≤ 10 min in the same area), and computes true distance-weighted fuel economy.</p>

<h2>2. What Goes Into Every [re:auto] Card? (6 Data Blocks)</h2>
<p>The <code>1080 × 1350 px</code> vertical canvas is tuned to stay sharp even after social-media image compression while packing your entire driving year into 6 structured blocks:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Block</th>
        <th>What It Displays</th>
        <th>Data Quality Rules &amp; Safeguards</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>01 · Header &amp; Archetype</strong></td>
        <td>Range title (e.g. <code>[re:auto] 2026</code>) and your computed driver archetype badge.</td>
        <td>Requires at least <strong>30 trips and 200 km</strong> in the selected range to avoid noisy summaries from a single weekend.</td>
      </tr>
      <tr class="row-best">
        <td><strong>02 · The Big Three</strong></td>
        <td>Total distance + <strong>% of Earth's circumference</strong> (40,075 km), weighted fuel <code>l/100 km</code>, and driving time (hours + days).</td>
        <td>Fuel economy is strictly <code>ΣL / Σkm × 100</code>. Above 40,075 km, the Earth stat automatically switches to multiples (e.g. <code>1.2× around the Earth</code>).</td>
      </tr>
      <tr>
        <td><strong>03 · Best vs. Worst Month</strong></td>
        <td>Your most economical full month paired against your highest-burn full month.</td>
        <td>Automatically skips <strong>incomplete edge months</strong> (e.g. if logs start mid-month) and months below <strong>200 km or 10 trips</strong>.</td>
      </tr>
      <tr>
        <td><strong>04 · Personal Records</strong></td>
        <td>Lowest fuel consumption on a trip and longest single stitched journey.</td>
        <td>Lowest fuel record requires a distance of <strong>≥ 15 km</strong> so 1 km downhill EV glides never distort your real personal best.</td>
      </tr>
      <tr>
        <td><strong>05 · Weekly Rhythm &amp; Streak</strong></td>
        <td>Weekday (Mon–Fri) vs. weekend (Sat–Sun) mileage split bar and longest consecutive driving-day streak.</td>
        <td>Counts days with at least <strong>0.5 km</strong> driven so moving the car in a driveway does not artificially extend streaks.</td>
      </tr>
      <tr>
        <td><strong>06 · Range Footer</strong></td>
        <td>Covered month span, total stitched trips, and <code>myautostats.com</code> credit.</td>
        <td>Zero street names, zero cities, zero VINs, and zero exact daily dates — share-ready out of the box.</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>3. How the 6 Driver Archetypes Are Calculated</h2>
<p>Instead of random fun labels, your <strong>[re:auto]</strong> archetype is calculated deterministically from your real driving habits in strict priority order (from the most distinctive behavioral patterns down to a balanced all-rounder profile):</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Priority</th>
        <th>Archetype</th>
        <th>CSV Threshold</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>1</td>
        <td><strong>Night Owl</strong></td>
        <td><code>≥ 20%</code> of trips starting between <code>22:00</code> and <code>04:59</code></td>
      </tr>
      <tr>
        <td>2</td>
        <td><strong>Weekend Explorer</strong></td>
        <td><code>≥ 45%</code> of total kilometers driven on Saturdays and Sundays</td>
      </tr>
      <tr>
        <td>3</td>
        <td><strong>Early Bird</strong></td>
        <td><code>≥ 25%</code> of trips starting between <code>05:00</code> and <code>07:59</code></td>
      </tr>
      <tr>
        <td>4</td>
        <td><strong>Urban Sprinter</strong></td>
        <td>Median trip distance <code>&lt; 5 km</code> and <code>≥ 15%</code> of km in hops <code>&lt; 10 km</code></td>
      </tr>
      <tr>
        <td>5</td>
        <td><strong>Highway Cruiser</strong></td>
        <td><code>≥ 75%</code> of km in trips <code>≥ 50 km</code> or weighted average speed <code>≥ 60 km/h</code></td>
      </tr>
      <tr class="row-best">
        <td>6</td>
        <td><strong>Daily Rhythm</strong></td>
        <td>Balanced mix of weekday commuting, errands, and longer trips throughout the year</td>
      </tr>
    </tbody>
  </table>
</div>

<p>Two owners of the exact same car model can end up with very different fuel stories depending on their profile — an <em>Urban Sprinter</em> dealing with frequent cold starts faces completely different physics than a <em>Highway Cruiser</em>. For real empirical numbers on both ends, see our <a href="../short-trips-cold-engine-hybrid-mpg/">short-trip cold-start study</a> and our <a href="../toyota-corolla-hybrid-highway-fuel-consumption-120-vs-140/">highway fuel consumption analysis</a>.</p>

<h2>4. Privacy Built for Public Sharing</h2>
<p>The core privacy promise of MyAutoStats applies identically to <strong>[re:auto]</strong>: <strong>your CSV files are never uploaded to any server</strong>. Parsing, deduplication, stop stitching, and <code>1080 × 1350 px</code> HTML5 Canvas rendering happen 100% locally inside your browser.</p>
<p>Just as importantly, output privacy is enforced automatically on the graphic itself. You never need to remember to toggle a redaction switch: no street addresses, cities, license plates, VINs, or specific daily dates ever appear on your PNG.</p>

<h2>5. Three Visual Styles &amp; How to Create Yours in 60 Seconds</h2>
<p>On the dedicated <a href="../../re-auto/"><strong>[re:auto]</strong></a> page you can switch between three card styles in real time:</p>
<ul>
  <li><strong><code>[re:auto]</code> (colorful):</strong> vivid midnight-indigo aurora gradients with electric coral, amber, mint, and cyan accents crafted to pop in social feeds and Stories.</li>
  <li><strong>Dark &amp; Light:</strong> clean minimalist architectural themes matching the classic MyAutoStats cockpit if you prefer an understated editorial look.</li>
</ul>

<p><strong>How to generate your card step by step:</strong></p>
<ol>
  <li>Export your trip history from the <strong>MyToyota</strong> app to CSV — follow our step-by-step <a href="../how-to-export-mytoyota-trips-csv/">MyToyota CSV export guide</a>. If the app caps single exports by date span, simply export 2–3 files covering the full year.</li>
  <li>Visit <a href="../../re-auto/"><strong>myautostats.com/en/re-auto/</strong></a> and drag your CSV file(s) into the upload box (multiple overlapping files merge automatically).</li>
  <li>Choose your range (<strong>Latest Year</strong> or <strong>Last 12 Months</strong>) and card style (<strong>[re:auto]</strong>, Dark, or Light).</li>
  <li>Click <strong>Download PNG (1080×1350)</strong>, <strong>Copy Image</strong> on desktop, or <strong>Share</strong> on mobile via the native share sheet.</li>
</ol>

<p><strong>Drive another brand?</strong> Today CSV exports from <strong>MyToyota</strong>, <strong>Lexus Link+</strong>, and <strong>Volvo Cars</strong> (hybrids, PHEV/EV, and conventional engines) work out of the box. If your car app (Skoda, VW, Hyundai, Kia, BMW, Renault, Ford, etc.) exports trip logs to CSV or Excel, send an anonymized sample via our <a href="../../contact/">Contact page</a> so we can add support for your brand too.</p>
""",
            "faq": [
                {
                    "q": "How is [re:auto] different from the main MyAutoStats cockpit?",
                    "a": "The main cockpit is built for deep exploration (date/hour filters, searchable trip tables, frequent route corridors, two-file CSV comparison, and Excel/PDF exports). [re:auto] is a focused, vibrant page designed to turn your CSV into one share-ready 1080×1350 PNG annual summary card in seconds."
                },
                {
                    "q": "Do I need a full 12 months of logs to use [re:auto]?",
                    "a": "No. The minimum requirement is 30 trips and 200 km in the selected range. Even if you only have 4–6 months of data, the card labels your exact month span accurately and still shows best vs. worst full month whenever at least 2 full months exceed 200 km and 10 trips."
                },
                {
                    "q": "Why did my 1 km downhill glide at 0.0 l/100 km not count as my fuel record?",
                    "a": "The lowest-fuel personal record intentionally enforces a 15 km minimum trip length so brief downhill EV coasting never beats a genuine fuel-efficient journey."
                },
                {
                    "q": "Does [re:auto] work with Lexus Link+, Volvo Cars, or non-hybrid Toyota CSV exports?",
                    "a": "Yes. Exports from MyToyota, Lexus Link+ (shared Toyota/Lexus CSV format), and Volvo Cars (driving journal with optional kWh) all work out of the box for hybrid, PHEV, and petrol models."
                },
                {
                    "q": "Can I generate and share my [re:auto] card directly on my phone?",
                    "a": "Yes. Both CSV parsing and PNG rendering run smoothly in mobile Safari and Chrome, and the Share button uses the native Web Share API so you can post or save the card right away."
                }
            ]
        }
    },
    {
        "id": "how-to-drive-a-hybrid-guide",
        "is_csv_study": False,
        "published": "2026-12-08",
        "updated": "2026-12-20",
        "tags": ["spalanie-hybrydy", "toyota-corolla-hybrid"],
        "pl": {
            "slug": "jak-jezdzic-hybryda-zeby-malo-palila",
            "tag": "Poradnik jazdy hybrydą",
            "badge": "PORADNIK PRAKTYCZNY",
            "read_time": "7 min czytania",
            "sample_label": "Zakres: <strong>Klasyczne hybrydy HEV · obsługa wskaźnika, EV i trybów na przykładzie Toyoty (Corolla, Yaris, C-HR, RAV4)</strong>",
            "seo_title": "Jak jeździć hybrydą, żeby mało paliła? 6 zasad — MyAutoStats",
            "title": "Jak jeździć hybrydą, żeby mało paliła? Praktyczny poradnik oszczędnej jazdy hybrydowej",
            "meta_desc": "Jak jeździć hybrydą oszczędnie bez blokowania ruchu? 6 zasad dla hybryd Toyoty: rozpędzanie, CHG/ECO/PWR, hamowanie, przycisk EV, tryb ECO i krótkie trasy.",
            "lead": "Przesiadka ze zwykłej benzyny albo diesla do klasycznej hybrydy (HEV) często zaczyna się od tego samego błędu: kierowca próbuje „muskać” gaz, żeby jak najdłużej nie uruchomił się silnik spalinowy, tamuje ruch pod światłami, a spalanie wcale nie zachwyca. Poniżej 6 konkretnych nawyków (na przykładzie hybryd Toyoty) oraz uczciwe wyjaśnienie, kiedy na spalanie mocniej niż prawa stopa wpływają warunki na drodze.",
            "body_html": """
<div class="key-findings">
  <div class="key-findings-title">W skrócie: 6 zasad oszczędnej jazdy hybrydą</div>
  <ul>
    <li><strong>Rozpędzaj się umiarkowanie sprawnie, bez gwałtownego dociskania gazu:</strong> płynne dojście do docelowej prędkości i lekkie odpuszczenie gazu sprawdza się lepiej niż przesadnie ślimacze pełzanie spod świateł.</li>
    <li><strong>Traktuj wskaźnik <code>CHG / ECO / PWR</code> orientacyjnie:</strong> pomaga wyczuć pedał gazu na początku, ale chwilowe wejście w <code>PWR</code> przy włączaniu się do ruchu to nic złego.</li>
    <li><strong>Hamuj wcześniej i łagodniej:</strong> dłuższe, płynne wytracanie prędkości pozwala odzyskać energię do baterii, zanim mocniej zadziałają tradycyjne klocki hamulcowe.</li>
    <li><strong>Przycisk <code>EV</code> zostaw na parking i garaż:</strong> w zwykłej hybrydzie wymuszanie jazdy na prądzie w ruchu miejskim szybciej opróżnia niewielką baterię, którą silnik spalinowy i tak musi potem doładować.</li>
    <li><strong>Tryb <code>ECO</code> to pomocnik, nie cudowny przełącznik:</strong> głównie łagodzi reakcję na gaz (a w części modeli także moc klimatyzacji/ogrzewania) — sam z siebie nie zastąpi płynnej jazdy.</li>
    <li><strong>Nie obwiniaj siebie za każdy wysoki wynik:</strong> krótkie trasy na zimnym silniku, mróz i jazda autostradowa potrafią podbić spalanie mocniej niż drobne różnice w stylu jazdy.</li>
  </ul>
</div>

<div class="method-box">
  <div class="method-box-title">Ważne zastrzeżenie o zakresie poradnika</div>
  Ogólne zasady (płynność, przewidywanie sytuacji na drodze, wcześniejsze hamowanie) działają w każdej klasycznej hybrydzie (HEV). Natomiast szczegółowe elementy z tego poradnika — układ wskaźnika <code>CHG / ECO / PWR</code>, przycisk <code>EV</code> oraz bieg <code>B</code> — opisuję na przykładzie <strong>klasycznych hybryd Toyoty</strong> (Corolla, Yaris, C-HR, RAV4). Inne układy hybrydowe (np. Honda e:HEV czy Hyundai/Kia HEV) mają odmienną architekturę i inne wskaźniki.
</div>

<h2>1. Największy błąd na starcie: przesadnie ślimacze rozpędzanie się</h2>
<p>Wielu świeżych kierowców hybryd próbuje ruszać spod świateł wyłącznie na prądzie, muskając gaz aż do 40–50 km/h. W praktyce daje to dwa słabe efekty: po pierwsze blokujesz ruch, po drugie szybciej opróżniasz małą baterię hybrydową — więc chwilę później silnik spalinowy i tak musi się uruchomić i dodatkowo pracować na jej podładowanie.</p>
<p>Z drugiej strony instrukcje producentów (w tym Toyoty) słusznie ostrzegają przed <strong>gwałtownym, powtarzanym przyspieszaniem</strong>, które również drenuje baterię i podbija zużycie paliwa. Złoty środek w codziennej jeździe miejskiej jest prosty:</p>
<ol>
  <li><strong>Rozpędź auto umiarkowanie sprawnie, bez gwałtownego dociskania gazu</strong> do prędkości, z którą chcesz jechać (np. 50–60 km/h) — w hybrydach Toyoty zwykle oznacza to spokojną pracę w strefie <code>ECO</code>, z ewentualnym krótkim wejściem w <code>PWR</code> przy sprawnym włączaniu się do ruchu.</li>
  <li><strong>Gdy osiągniesz docelową prędkość, lekko odpuść gaz na ułamek sekundy</strong> i ponownie oprzyj stopę delikatnie na pedale.</li>
</ol>
<p>Ten nawyk (zalecany m.in. w praktycznych poradnikach Toyoty UK) daje sterownikowi sygnał, że nie potrzebujesz już przyspieszenia. Jeśli bateria ma zapas energii, a silnik jest rozgrzany, auto często samo wyłączy jednostkę spalinową i będzie bardzo oszczędnie podtrzymywać prędkość. Jako praktyczna reguła z codziennej jazdy sprawdza się proste podejście: <strong>sprawne, płynne dojście do prędkości i jak najspokojniejsze jej utrzymywanie.</strong></p>

<h2>2. Jak czytać wskaźnik <code>CHG / ECO / PWR</code> na zegarach Toyoty</h2>
<p>Zamiast klasycznego obrotomierza hybrydy Toyoty pokazują wskaźnik pracy układu hybrydowego podzielony na strefy: <code>CHG</code> (Charge), dolną część <code>ECO</code> (w instrukcjach nazywaną <em>Hybrid Eco</em>), górną część <code>ECO</code> oraz <code>PWR</code> (Power). Poniżej <strong>orientacyjne</strong> przełożenie tej skali na codzienne wrażenia za kierownicą:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Strefa na zegarach</th>
        <th>Co oznacza orientacyjnie?</th>
        <th>Jak z niej korzystać na co dzień?</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong><code>CHG</code> (Charge)</strong></td>
        <td>Odzysk energii przy zwalnianiu i hamowaniu.</td>
        <td>Celuj w tę strefę przy dojeżdżaniu do świateł i na zjazdach. Gdy wskazówka dobija do samego końca, mocniej pracują już tradycyjne hamulce.</td>
      </tr>
      <tr class="row-best">
        <td><strong>Dolna część <code>ECO</code> (<em>Hybrid Eco</em>)</strong></td>
        <td>Jazda przy niskim obciążeniu — silnik spalinowy uruchamia się tu rzadko (często auto jedzie na prądzie).</td>
        <td>Najlepsza strefa do płynnego utrzymywania prędkości w mieście i spokojnego toczenia się po płaskim.</td>
      </tr>
      <tr>
        <td><strong>Górna część <code>ECO</code></strong></td>
        <td>Zwykła jazda ekonomiczna z większym udziałem mocy układu.</td>
        <td>Naturalny zakres do umiarkowanie sprawnego rozpędzania się w mieście i na drogach podmiejskich.</td>
      </tr>
      <tr>
        <td><strong><code>PWR</code> (Power)</strong></td>
        <td>Pełniejsza moc układu (wyprzedzanie, stromy podjazd, włączanie się na trasę).</td>
        <td>Krótkie użycie nie zrujnuje średniego spalania — ważne, żeby nie „wisieć” tu bez potrzeby.</td>
      </tr>
    </tbody>
  </table>
</div>

<p><strong>Praktyczna uwaga:</strong> jeśli dopiero poznajesz auto, spójrz na ten wskaźnik przez pierwsze kilka dni, żeby wyczuć pedał gazu. Potem lepiej patrzeć daleko przed siebie na drogę — to przewidywanie sytuacji na ulicy daje najwięcej, nie ciągłe wpatrywanie się w zegary.</p>

<h2>3. Hamowanie w hybrydzie: tu naprawdę „zarabia się” prąd</h2>
<p>W zwykłym aucie każde hamowanie zamienia energię ruchu wyłącznie w ciepło na tarczach. W hybrydzie lekkie i średnie hamowanie w pierwszej kolejności realizuje <strong>silnik elektryczny działający jak prądnica</strong> — odzyskuje energię do baterii, a fizyczne klocki wchodzą mocniej dopiero przy ostrym hamowaniu albo tuż przed samym zatrzymaniem.</p>
<ul>
  <li><strong>Wcześniej zdejmuj nogę z gazu:</strong> gdy widzisz w oddali czerwone światło, rondo albo korek, odpuść gaz kilkadziesiąt metrów wcześniej i pozwól autu spokojnie zwalniać.</li>
  <li><strong>Hamuj dłużej, ale delikatniej:</strong> zamiast dojeżdżać szybko pod sam zderzak i hamować ostro w ostatnich 20 metrach, naciśnij hamulec wcześniej i łagodniej — wtedy większa część energii trafi do baterii (a przy okazji klocki i tarcze potrafią wytrzymać zauważalnie dłużej).</li>
</ul>
<p>A co z <strong>biegiem <code>B</code></strong> na lewarku? Na co dzień w mieście i w trasie zostań na <strong><code>D</code></strong>, a bieg <strong><code>B</code></strong> zachowaj na długie, strome zjazdy w górach — szczegółowo opisałem to w <a href="../hybryda-w-gorach-bieg-b-spalanie-toyota-corolla-hybrid/">poradniku o hybrydzie w górach i biegu B</a>.</p>

<h2>4. Przycisk <code>EV</code> — dlaczego w zwykłej hybrydzie rzadko ma sens</h2>
<p>W klasycznej hybrydzie (HEV, bez ładowania z gniazdka) bateria trakcyjna jest niewielka i zaprojektowana do ciągłego, krótkiego wspomagania napędu — nie do pokonywania kilometrów wyłącznie na prądzie. Przycisk <strong><code>EV</code></strong> wymusza jazdę elektryczną tylko przy niskiej prędkości, delikatnym gazie, odpowiednim naładowaniu baterii i nagrzanym układzie; przy mocniejszym gazie albo spadku poziomu baterii i tak sam się wyłącza.</p>
<ul>
  <li><strong>Kiedy ma sens?</strong> Głównie wtedy, gdy chcesz <strong>bezgłośnie przestawić auto</strong> na podwórku, wyjechać wcześnie rano z garażu podziemnego albo przejechać kilkaset metrów po strefie zamieszkania bez uruchamiania silnika spalinowego.</li>
  <li><strong>Dlaczego nie warto go używać do „oszczędzania” w ruchu miejskim?</strong> Bo szybciej opróżniasz niewielką baterię, którą za chwilę silnik spalinowy i tak będzie musiał doładować kosztem benzyny. W normalnej jeździe komputer hybrydy lepiej sam decyduje, kiedy przełączyć napęd.</li>
</ul>

<h2>5. Tryby jazdy: <code>ECO</code>, <code>Normal</code> czy <code>Sport</code>?</h2>
<p>Kierowcy często pytają, czy włączenie trybu <strong><code>ECO</code></strong> automatycznie obniża spalanie. Najuczciwsza odpowiedź brzmi: <strong>sam przycisk niczego nie wyczaruje, ale pomaga utrzymać spokojniejszy styl jazdy.</strong></p>
<ul>
  <li><strong><code>ECO</code>:</strong> spłaszcza reakcję na pedał gazu (trzeba go wcisnąć głębiej, żeby uzyskać to samo przyspieszenie), a w wielu modelach łagodzi też pracę klimatyzacji i ogrzewania. Ułatwia płynną jazdę, ale jeśli i tak mocno wciskasz gaz, różnica w spalaniu będzie niewielka.</li>
  <li><strong><code>Normal</code>:</strong> najbardziej uniwersalny tryb na co dzień — naturalna reakcja na gaz bez wrażenia „przymulenia” auta; przy płynnej jeździe wyniki są zwykle bardzo zbliżone do <code>ECO</code>.</li>
  <li><strong><code>Sport</code>:</strong> wyostrza reakcję pedału gazu (a w części aut także charakterystykę wspomagania). Przydaje się przy dynamicznym włączaniu się do ruchu lub wyprzedzaniu, ale w zwykłym mieście utrudnia spokojne dawkowanie gazu.</li>
</ul>
<p><strong>Praktyczny wniosek:</strong> wybierz między <code>ECO</code> a <code>Normal</code> to, w czym łatwiej Ci jeździć płynnie i bez szarpania.</p>

<h2>6. Trzy rzeczy, które psują spalanie bardziej niż „ciężka noga”</h2>
<p>Wiele poradników sugeruje, że wszystko zależy wyłącznie od Twojej prawej stopy. Moje logi z Toyoty Corolli Hybrid Kombi 2024 (z aplikacji MyToyota CSV) pokazują jednak wyraźnie, że <strong>trzy czynniki zewnętrzne potrafią przesunąć wynik mocniej niż sam styl jazdy</strong>:</p>
<ol>
  <li><strong>Krótkie trasy na zimnym silniku (dane z 18 miesięcy, VI 2025 – XI 2026, 714 przejazdów):</strong> na odcinkach 2–5 km silnik musi się najpierw nagrzać, więc komputer potrafi pokazać 8–10+ l/100km nawet przy bardzo spokojnej jeździe. Konkretne progi dystansu znajdziesz w <a href="../krotkie-trasy-zimny-silnik-spalanie-hybrydy/">analizie krótkich tras i zimnego startu</a>.</li>
  <li><strong>Zima i sezon chłodny (ta sama próba 18 miesięcy, 16 170,8 km):</strong> u tego samego kierowcy i w tym samym aucie sezon chłodny dał <strong>+16,0% wyższe spalanie</strong> względem lata (m.in. przez dogrzewanie silnika, ogrzewanie kabiny i warunki na drodze) — szczegóły w <a href="../spalanie-hybrydy-zima-vs-lato/">raporcie zima vs lato</a>.</li>
  <li><strong>Prędkość na trasach szybkich (pełny rok, XII 2025 – XI 2026, 10 129 km):</strong> w sezonie ciepłym przeskok ze średniej drzwi-do-drzwi <code>70–90 km/h</code> (<strong>4,69 l/100km</strong>) do <code>90–105 km/h</code> (<strong>5,27 l/100km</strong>) i <code>105–114 km/h</code> (<strong>5,54 l/100km</strong>) robi wyraźną różnicę — a w moim <a href="../roczny-koszt-paliwa-toyota-corolla-hybrid-10-tys-km/">rocznym bilansie paliwa</a> zaledwie 31 tras szybkich (opisanych osobno w <a href="../spalanie-toyota-corolla-hybrid-autostrada-120-vs-140/">analizie autostrad i ekspresówek</a>) odpowiadało za prawie połowę rocznego rachunku za benzynę.</li>
</ol>
<p>Dlatego jeśli jednego dnia na krótkim dojeździe do sklepu zobaczysz <code>9,5 l/100km</code>, a w weekend na trasie podmiejskiej <code>4,3 l/100km</code> — to nie znaczy, że „źle jeździsz hybrydą”. Pojedynczy przejazd bywa bardzo mylący; sens ma dopiero patrzenie na średnią ważoną z całego miesiąca albo sezonu (co w sekundę możesz sprawdzić na własnym pliku CSV w kokpicie MyAutoStats).</p>
<p>Chcesz zobaczyć, przy jakich prędkościach technika jazdy daje najlepsze wyniki i ile realnie oszczędza hybryda względem benzyny? Sprawdź <a href="../przy-jakiej-predkosci-hybryda-pali-najmniej-krzywa-u-csv/">krzywą U prędkości z 527 tras</a> oraz <a href="../hybryda-czy-benzyna-realne-koszty-paliwa-punkt-zwrotu/">porównanie kosztów hybryda vs benzyna z kalkulatorem zwrotu</a>.</p>
""",
            "faq": [
                {
                    "q": "Czy hybrydą trzeba jeździć bardzo wolno, żeby mało paliła?",
                    "a": "Nie. W mieście znacznie lepiej sprawdza się umiarkowanie sprawne, płynne rozpędzenie do prędkości docelowej (np. 50–60 km/h) bez gwałtownego dociskania gazu, a potem lekkie odpuszczenie pedału i spokojne utrzymywanie tempa."
                },
                {
                    "q": "Czy jazda w trybie ECO zawsze zmniejsza spalanie?",
                    "a": "Nie automatycznie. Tryb ECO głównie łagodzi reakcję pedału gazu (a w części modeli lekko ogranicza moc klimatyzacji/ogrzewania), więc pomaga przede wszystkim w utrzymaniu płynności. Przy spokojnej jeździe różnica między ECO a Normal bywa niewielka."
                },
                {
                    "q": "Czy warto wciskać przycisk EV w korku albo w mieście?",
                    "a": "Zazwyczaj nie ma takiej potrzeby. W klasycznej hybrydzie (HEV) komputer sam przełącza napęd na elektryczny, gdy warunki na to pozwalają. Wymuszanie EV szybciej opróżnia niewielką baterię, którą silnik spalinowy musi potem doładować. Przycisk EV najlepiej sprawdza się do cichego manewrowania w garażu lub na parkingu."
                },
                {
                    "q": "Jak sprawdzić, czy moje nawyki naprawdę obniżają spalanie?",
                    "a": "Nie oceniaj tego po jednym krótkim przejeździe, bo ogromny wpływ mają temperatura, korek i to, czy silnik był zimny. Porównuj co najmniej kilkanaście podobnych przejazdów albo pełne miesiące — np. wrzucając eksport CSV z aplikacji MyToyota do kokpitu MyAutoStats, który policzy średnią ważoną dystansem."
                }
            ]
        },
        "en": {
            "slug": "how-to-drive-a-hybrid-for-best-fuel-economy",
            "tag": "Hybrid Driving Guide",
            "badge": "PRACTICAL GUIDE",
            "read_time": "7 min read",
            "sample_label": "Scope: <strong>Self-charging HEVs · gauge, EV button &amp; drive modes illustrated on Toyota hybrids (Corolla, Yaris, C-HR, RAV4)</strong>",
            "seo_title": "How to Drive a Hybrid: 6 Real Rules — MyAutoStats",
            "title": "How to Drive a Hybrid for Best Fuel Economy: Practical Guide to Efficient Hybrid Driving",
            "meta_desc": "How to drive a hybrid efficiently without holding up traffic: 6 practical habits on Toyota hybrids—acceleration, CHG/ECO/PWR, regen braking, EV, and ECO.",
            "lead": "Switching from a regular petrol or diesel car to a self-charging hybrid (HEV) often starts with the same mistake: feathering the accelerator to keep the petrol engine off for as long as possible, holding up traffic off the line, and still seeing mediocre MPG. Here are 6 practical driving habits (illustrated on Toyota hybrids) plus an honest look at when conditions matter more than your right foot.",
            "body_html": """
<div class="key-findings">
  <div class="key-findings-title">In Short: 6 Practical Habits That Actually Help</div>
  <ul>
    <li><strong>Accelerate smoothly and briskly—without flooring it:</strong> reaching your target speed cleanly and easing off slightly works better than creeping off the lights at a snail’s pace.</li>
    <li><strong>Use the <code>CHG / ECO / PWR</code> gauge as a rough guide:</strong> helpful while learning the pedal, and briefly dipping into <code>PWR</code> to merge is completely fine.</li>
    <li><strong>Brake earlier and more gently:</strong> longer, smoother deceleration recovers more energy into the battery before physical brake pads take over.</li>
    <li><strong>Save the <code>EV</code> button for garages and driveways:</strong> forcing electric mode in regular traffic simply empties the small battery faster, so the petrol engine has to recharge it anyway.</li>
    <li><strong>Treat <code>ECO</code> mode as an assistant, not magic:</strong> it mainly softens throttle response (and in many models moderates A/C and heating)—it won’t replace smooth driving.</li>
    <li><strong>Don’t blame yourself for every high dash readout:</strong> cold short trips, winter weather, and fast highway speeds move your fuel burn more than minor pedal habits.</li>
  </ul>
</div>

<div class="method-box">
  <div class="method-box-title">Scope Note</div>
  Core efficiency habits (smoothness, looking ahead, early braking) apply to any self-charging hybrid (HEV). Specific controls in this guide—the <code>CHG / ECO / PWR</code> meter, <code>EV</code> button, and <code>B</code> mode—are described using <strong>Toyota self-charging hybrids</strong> (Corolla, Yaris, C-HR, RAV4). Other hybrid architectures (such as Honda e:HEV or Hyundai/Kia HEV) use different layouts and displays.
</div>

<h2>1. The Classic Beginner Mistake: Creeping Too Slowly Off the Line</h2>
<p>Many new hybrid drivers try to accelerate from traffic lights purely on electricity up to 40–50 km/h. In practice, that holds up traffic and empties the small hybrid battery faster—forcing the petrol engine to kick in soon after to recharge it.</p>
<p>At the same time, manufacturer manuals (including Toyota’s) rightly warn against <strong>hard, repeated acceleration</strong>, which also drains the battery and burns extra fuel. The everyday sweet spot is straightforward:</p>
<ol>
  <li><strong>Accelerate smoothly and moderately briskly—without mashing the pedal</strong>—up to your cruising speed (e.g., 50–60 km/h), typically staying within the <code>ECO</code> zone or briefly touching <code>PWR</code> when merging.</li>
  <li><strong>Once at target speed, ease off the accelerator for a split second</strong>, then rest your foot lightly back on the pedal.</li>
</ol>
<p>This simple lift-and-feather cue (also highlighted in Toyota UK driving tips) signals that you’re done accelerating. When the engine is warm and the battery has charge, the system often shuts the petrol engine off and maintains speed effortlessly. As an everyday rule of thumb: <strong>reach your speed cleanly, then cruise as smoothly as possible.</strong></p>

<h2>2. Reading the Toyota <code>CHG / ECO / PWR</code> Power Meter</h2>
<p>Instead of a traditional tachometer, Toyota hybrids display a hybrid system indicator divided into <code>CHG</code> (Charge), the lower half of <code>ECO</code> (often called <em>Hybrid Eco</em> in owner’s manuals), the upper half of <code>ECO</code>, and <code>PWR</code> (Power). Here is a <strong>rough, practical</strong> translation for everyday driving:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Gauge Zone</th>
        <th>Rough Meaning Behind the Wheel</th>
        <th>How to Use It Day-to-Day</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong><code>CHG</code> (Charge)</strong></td>
        <td>Regenerative energy recovery while slowing or braking.</td>
        <td>Aim here when approaching red lights and on gentle descents. Once the bar bottoms out, physical friction brakes do more of the work.</td>
      </tr>
      <tr class="row-best">
        <td><strong>Lower <code>ECO</code> (<em>Hybrid Eco</em>)</strong></td>
        <td>Low-load driving where petrol engine power is rarely needed (often cruising in EV).</td>
        <td>Ideal zone for maintaining steady city speeds and gliding on flat roads.</td>
      </tr>
      <tr>
        <td><strong>Upper <code>ECO</code></strong></td>
        <td>Normal economical driving with greater system output.</td>
        <td>Natural range for smooth, moderately brisk acceleration in town and on suburban roads.</td>
      </tr>
      <tr>
        <td><strong><code>PWR</code> (Power)</strong></td>
        <td>Stronger combined output (overtaking, merging, steep climbs).</td>
        <td>Brief bursts won’t ruin your tank average—just avoid lingering here unnecessarily.</td>
      </tr>
    </tbody>
  </table>
</div>

<p><strong>Tip:</strong> watch the meter for your first few days to build muscle memory for the pedal, then keep your eyes well down the road—anticipating traffic saves far more fuel than staring at the dash.</p>

<h2>3. Braking in a Hybrid: Where You Actually Recover Energy</h2>
<p>In a conventional car, braking turns momentum straight into heat at the brake discs. In a hybrid, light-to-moderate braking first uses the <strong>electric motor as a generator</strong> to recharge the battery, bringing in the physical pads mainly during hard stops or right before coming to a standstill.</p>
<ul>
  <li><strong>Lift off earlier:</strong> when you spot a red light, roundabout, or slowdown ahead, ease off the gas earlier and let the car decelerate smoothly.</li>
  <li><strong>Brake longer, not harder:</strong> pressing the brake pedal earlier and more gently captures more energy into the battery—and tends to make brake pads and discs last noticeably longer.</li>
</ul>
<p>What about <strong>Gear <code>B</code></strong> on the shifter? Stick to <strong><code>D</code></strong> for everyday city and highway driving, and save <strong><code>B</code></strong> for long, steep mountain descents—see my <a href="../hybrid-in-mountains-b-mode-fuel-consumption-toyota-corolla/">mountain driving &amp; Gear B guide</a>.</p>

<h2>4. The <code>EV</code> Button: Why You Rarely Need It in a Self-Charging Hybrid</h2>
<p>A self-charging hybrid (HEV) carries a small battery built for frequent, short bursts of electric assistance—not multi-kilometer EV commuting. The <strong><code>EV</code></strong> button only works at low speed, under gentle throttle, with enough battery charge and a warmed-up system, and automatically cancels itself whenever you press harder or battery charge drops.</p>
<ul>
  <li><strong>When it helps:</strong> quietly moving the car in a driveway, leaving an underground garage early in the morning, or rolling a short distance through a quiet residential area.</li>
  <li><strong>Why not use it to “save fuel” in city traffic?</strong> Forcing EV mode simply drains the small battery faster, so the petrol engine has to work later to top it back up. In regular driving, let the hybrid computer manage the switching.</li>
</ul>

<h2>5. Drive Modes: <code>ECO</code>, <code>Normal</code>, or <code>Sport</code>?</h2>
<p>Does pressing <strong><code>ECO</code></strong> automatically cut your fuel bill? Honestly: <strong>the button doesn’t unlock hidden efficiency—it mainly helps you drive more smoothly.</strong></p>
<ul>
  <li><strong><code>ECO</code>:</strong> softens throttle response (requiring more pedal travel for the same acceleration) and in many models moderates A/C and heating output. Great if it helps you stay smooth, though pressing hard still burns the same fuel.</li>
  <li><strong><code>Normal</code>:</strong> the most natural all-rounder; if you drive smoothly, fuel consumption is usually very close to <code>ECO</code>.</li>
  <li><strong><code>Sport</code>:</strong> sharpens throttle response (and in some cars firms up steering). Useful for quick merges or overtakes, less ideal for smooth city cruising.</li>
</ul>

<h2>6. Three Factors That Affect Fuel Burn More Than Your Right Foot</h2>
<p>Many guides imply MPG is 100% about pedal technique. My real-world MyToyota CSV logs from a 2024 Toyota Corolla Hybrid Touring Sports show that <strong>three external factors often outweigh driving style</strong>:</p>
<ol>
  <li><strong>Cold short trips (18-month dataset, Jun 2025 – Nov 2026, 714 trips):</strong> over 2–5 km, engine warm-up can easily push dash readouts to 8–10+ l/100km even with gentle driving. See exact distance thresholds in my <a href="../short-trips-cold-engine-hybrid-mpg/">short-trip &amp; cold-start analysis</a>.</li>
  <li><strong>Winter &amp; cool weather (same 18-month dataset, 16,170.8 km):</strong> same car and same driver, yet the cool season averaged <strong>+16.0% higher fuel consumption</strong> than summer (due to factors including engine warm-up, cabin heating, and road conditions)—see my <a href="../hybrid-winter-vs-summer-fuel-consumption/">winter vs. summer report</a>.</li>
  <li><strong>Fast highway speeds (12-month dataset, Dec 2025 – Nov 2026, 10,129 km):</strong> in the warm season, moving from <code>70–90 km/h</code> door-to-door (<strong>4.69 l/100km</strong>) to <code>90–105 km/h</code> (<strong>5.27 l/100km</strong>) and <code>105–114 km/h</code> (<strong>5.54 l/100km</strong>) adds up fast—and in my <a href="../toyota-corolla-hybrid-annual-fuel-cost-10000-km/">annual fuel budget</a>, just 31 fast trips (detailed in my <a href="../toyota-corolla-hybrid-highway-fuel-consumption-120-vs-140/">highway speed analysis</a>) accounted for nearly half of the entire year’s fuel bill.</li>
</ol>
<p>So if a short winter grocery run shows <code>9.5 l/100km</code> while a weekend suburban drive shows <code>4.3 l/100km</code>, you aren’t “driving your hybrid wrong.” Single trips are noisy—judge your habits on distance-weighted monthly or seasonal averages (which you can check locally in seconds by dropping your CSV export into the MyAutoStats cockpit).</p>
<p>Curious which speeds sit at the bottom of the fuel curve and how those savings compare to a petrol car? See my <a href="../what-speed-gives-best-hybrid-fuel-economy-u-curve-csv/">527-trip speed U-curve</a> and the <a href="../hybrid-vs-gas-real-fuel-cost-break-even/">hybrid vs. gas break-even calculator</a>.</p>
""",
            "faq": [
                {
                    "q": "Do you have to drive a hybrid very slowly to get good fuel economy?",
                    "a": "No. Smooth, moderately brisk acceleration up to your target speed (without flooring it), followed by a brief lift off the pedal to cruise smoothly, works better than creeping off traffic lights."
                },
                {
                    "q": "Does ECO mode always lower fuel consumption?",
                    "a": "Not automatically. ECO mode mainly softens throttle response (and in many models slightly reduces A/C and heating output), helping you drive more smoothly. For a calm driver, the difference between ECO and Normal is often small."
                },
                {
                    "q": "Should I press the EV button in traffic or city driving?",
                    "a": "Usually no. In a self-charging hybrid (HEV), the car automatically switches to electric drive whenever conditions allow. Forcing EV mode drains the small battery faster, and the petrol engine must recharge it later. Save the EV button for quiet parking or garage maneuvers."
                },
                {
                    "q": "How can I tell if my hybrid driving habits are actually working?",
                    "a": "Avoid judging by a single short trip, as cold starts, traffic, and temperature heavily skew individual runs. Compare at least a couple dozen similar trips or full months—for example by loading your MyToyota CSV export into the MyAutoStats cockpit for distance-weighted averages."
                }
            ]
        }
    },
    {
        "id": "corolla-hybrid-mountains-and-b-mode",
        "is_csv_study": True,
        "published": "2026-12-05",
        "updated": "2026-12-20",
        "temporal_coverage": "2026-07/2026-09",
        "tags": ["toyota-corolla-hybrid", "spalanie-hybrydy", "jazda-w-gorach", "mytoyota-csv"],
        "pl": {
            "slug": "hybryda-w-gorach-bieg-b-spalanie-toyota-corolla-hybrid",
            "tag": "Góry i bieg B",
            "read_time": "6 min czytania",
            "sample_label": "Dane z jazdy: <strong>Toyota Corolla Hybrid Kombi 2024 · 21 górskich tras (305 km: Beskidy, Karkonosze i Góry Kaczawskie)</strong>",
            "seo_title": "Hybryda w górach i bieg B (305 km) — MyAutoStats",
            "title": "Hybryda w górach i bieg B (Toyota Corolla Hybrid): realne spalanie pod górę vs z góry z 305 km logów CSV",
            "meta_desc": "Ile pali hybryda w górach? 21 tras (305 km): podjazdy do 9,6 l, zjazdy 1,1 l, średnia 4,50 l/100 km i prosty poradnik biegu B.",
            "lead": "O hybrydach w górach krążą dwie skrajne opinie: jedni mówią, że pod górę „wyją i palą jak smok”, inni że na zjazdach jadą za darmo. Sprawdziłem 21 moich letnich tras po Beskidach, Karkonoszach i Górach Kaczawskich (305 km), policzyłem bilans w obie strony i zebrałem prosty poradnik, do czego naprawdę służy bieg B.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Średnia z całych gór</span>
    <span class="rkpi-val" style="color:var(--grn)">4,50 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">21 przejazdów · 305 km (bez dojazdu: 4,65)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Najniższy zjazd</span>
    <span class="rkpi-val" style="color:var(--grn)">1,1 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">13,7 km Zubrzyca Górna → Zawoja</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Najwyższy podjazd</span>
    <span class="rkpi-val" style="color:var(--gold)">9,6 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">5,0 km Piechowice → Szklarska P.</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Bilans tam i z powrotem</span>
    <span class="rkpi-val" style="color:var(--accent)">4,88 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">Zawoja ↔ Zubrzyca Górna (26,9 km)</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Najważniejsze wnioski z 305 km po górach</div>
  <ul>
    <li><strong>Góry wcale nie podbijają średniego spalania hybrydy:</strong> ze wszystkich <strong>21 górskich tras</strong> (305 km) wyszło <strong>4,50 l/100 km</strong> (a bez dłuższego dojazdu z Wilkowic <strong>4,65 l</strong>). To o około pół litra mniej niż moja letnia średnia na nizinach (4,98 l/100 km) i niemal tyle samo co spokojne drogi podmiejskie (4,57 l).</li>
    <li><strong>Stromy podjazd straszy na ekranie, ale zjazd to odrabia:</strong> w Beskidach 13,2 km pod górę spaliło <strong>8,8 l/100 km</strong>, ale powrót z góry (13,7 km) już tylko <strong>1,1 l/100 km</strong> — łącznie wyszło <strong>4,88 l/100 km</strong>.</li>
    <li><strong>Dokładnie tak samo było w Karkonoszach:</strong> stromy 5-kilometrowy podjazd Piechowice → Szklarska Poręba pokazał <strong>9,6 l/100 km</strong>, lecz zjazd w dół zaledwie <strong>1,2 l/100 km</strong> (bilans: <strong>5,44 l/100 km</strong>).</li>
    <li><strong>Bieg B to nie „magiczny przycisk do oszczędzania w mieście”:</strong> litera <strong>B</strong> pochodzi od <em>Brake</em> (hamowanie silnikiem). Toyota zaleca <strong>B</strong> na długie zjazdy w górach, a na co dzień zwykłe <strong>D</strong>.</li>
  </ul>
</div>

<h2>1. Jakie górskie trasy trafiły do zestawienia?</h2>
<p>Wyciągnąłem wszystkie górskie przejazdy z dwóch letnich wyjazdów moją Toyotą Corollą Hybrid kombi (bez długich dojazdów ekspresówkami z Warszawy i z powrotem):</p>
<ul>
  <li><strong>Beskid Żywiecki i okolice Zawoi (lipiec 2026):</strong> 6 przejazdów, 83 km — średnio <strong>4,17 l/100 km</strong> (w tym 5 lokalnych jazd po Zawoi za <strong>4,79 l/100 km</strong> oraz 51,7 km dojazdu z Wilkowic za 3,8 l).</li>
  <li><strong>Karkonosze i Góry Kaczawskie (wrzesień 2026):</strong> 15 przejazdów wokół Szklarskiej Poręby, Karpacza, Piechowic, Podgórzyna i pętli przez Góry Kaczawskie — łącznie 222 km ze średnią <strong>4,63 l/100 km</strong>.</li>
</ul>
<p>Razem to <strong>21 przejazdów, 305 km i 13,7 litra paliwa</strong> według komputera — czyli równo <strong>4,50 l/100 km</strong> (a bez dojazdu z Wilkowic: 253 km i <strong>4,65 l/100 km</strong>).</p>

<h2>2. Pod górę kontra z góry — realne pary przejazdów</h2>
<p>Najlepiej widać, jak zachowuje się hybryda w górach, gdy spojrzymy na całe pętle i przejazdy w obie strony tego samego dnia:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Trasa / para przejazdów (data)</th>
        <th class="num">Dystans</th>
        <th class="num">Pod górę / tam</th>
        <th class="num">Z góry / powrót</th>
        <th class="num">Bilans łącznie</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>Zawoja ↔ okolice Zubrzycy Górnej (DK 957)</strong> (17.07)</td>
        <td class="num">13,2 + 13,7 km</td>
        <td class="num"><span class="tbl-pill bad">8,8 l/100</span></td>
        <td class="num"><span class="tbl-pill good">1,1 l/100</span></td>
        <td class="num"><strong>4,88 l/100 km</strong></td>
      </tr>
      <tr>
        <td><strong>Szklarska Poręba ↔ Piechowice</strong> (04.09)</td>
        <td class="num">5,0 + 4,9 km</td>
        <td class="num"><span class="tbl-pill bad">9,6 l/100</span></td>
        <td class="num"><span class="tbl-pill good">1,2 l/100</span></td>
        <td class="num"><strong>5,44 l/100 km</strong></td>
      </tr>
      <tr>
        <td><strong>Pętla Szklarska → Karpacz → Podgórzyn → Szklarska</strong> (08.09)</td>
        <td class="num">47,9 km (3 odc.)</td>
        <td class="num">5,8 / 6,4 l/100</td>
        <td class="num"><span class="tbl-pill good">1,6 l/100</span> <small>(11,8 km)</small></td>
        <td class="num"><strong>4,92 l/100 km</strong></td>
      </tr>
      <tr>
        <td><strong>Szklarska Poręba ↔ Chromiec / Droga Sudecka</strong> (05.09)</td>
        <td class="num">11,5 + 10,1 km</td>
        <td class="num"><span class="tbl-pill mid">6,8 l/100</span></td>
        <td class="num"><span class="tbl-pill good">4,1 l/100</span></td>
        <td class="num"><strong>5,54 l/100 km</strong></td>
      </tr>
      <tr>
        <td><strong>Szklarska Poręba lokalnie (podjazd + powrót)</strong> (07.09)</td>
        <td class="num">5,5 + 3,6 km</td>
        <td class="num"><span class="tbl-pill bad">8,2 l/100</span></td>
        <td class="num"><span class="tbl-pill good">2,5 l/100</span></td>
        <td class="num"><strong>5,95 l/100 km</strong></td>
      </tr>
      <tr class="row-best">
        <td><strong>Pętla Góry Kaczawskie / Rudawy</strong> (06.09)</td>
        <td class="num">113,0 km (4 odc.)</td>
        <td class="num">4,6 / 6,0 l/100</td>
        <td class="num">3,4 / 3,9 l/100</td>
        <td class="num"><strong>4,49 l/100 km</strong></td>
      </tr>
      <tr>
        <td><strong>Wyjazd z gór: Szklarska P. → Jelenia Góra</strong> (09.09)</td>
        <td class="num">16,3 km (1 odc.)</td>
        <td class="num">—</td>
        <td class="num"><span class="tbl-pill good">2,8 l/100</span></td>
        <td class="num">2,80 l/100 km</td>
      </tr>
    </tbody>
  </table>
</div>

<div class="data-box">
  <div class="data-box-title">Kontrast na tej samej trasie: Zawoja ↔ Zubrzyca Górna (17.07.2026)</div>
  <div class="data-bars">
    <div class="data-bar-row">
      <span class="data-bar-lbl">Pod górę (13,2 km)</span>
      <div class="data-bar-track"><div class="data-bar-fill warn" style="width:92%"></div></div>
      <span class="data-bar-val">8,8 l/100</span>
    </div>
    <div class="data-bar-row">
      <span class="data-bar-lbl">Z góry (13,7 km)</span>
      <div class="data-bar-track"><div class="data-bar-fill good" style="width:12%"></div></div>
      <span class="data-bar-val">1,1 l/100</span>
    </div>
    <div class="data-bar-row">
      <span class="data-bar-lbl">Bilans obu stron (26,9 km)</span>
      <div class="data-bar-track"><div class="data-bar-fill mid" style="width:51%"></div></div>
      <span class="data-bar-val">4,88 l/100</span>
    </div>
  </div>
</div>

<p><strong>Dlaczego zjazd z gór nie pokazuje równo 0,0 l/100 km, tylko 1,1–1,6 litra?</strong> Z dwóch prostych powodów. Po pierwsze, gdy wracasz ze szlaku po kilku godzinach, silnik jest zimny i hybryda często uruchamia go na chwilę do rozgrzania. Po drugie, mało która górska droga prowadzi wyłącznie w dół od pierwszego do ostatniego metra — po drodze zawsze trafi się wyjazd z parkingu, mała górka albo płaski dojazd pod kwaterę.</p>

<h2>3. Co to jest bieg B w hybrydzie Toyoty? (Prosty poradnik)</h2>
<p>Na lewarku skrzyni biegów w Toyocie (Corolla, Yaris, C-HR, RAV4 i innych hybrydach) poniżej pozycji <strong>D</strong> znajduje się pozycja <strong>B</strong>. Wokół tej jednej literki narosło sporo mitów.</p>
<p><strong>B oznacza <em>Brake</em> (hamowanie silnikiem) — NIE <em>Battery</em> (bateria).</strong> To odpowiednik redukcji biegu w zwykłym aucie przed stromym zjazdem. Gdy wrzucisz <strong>B</strong> i zdejmiesz nogę z gazu, samochód zwalnia wyraźnie mocniej niż na <strong>D</strong>, więc nie musisz przez kilka kilometrów trzymać nogi na hamulcu.</p>

<h3>Czym w praktyce różni się jazda na D i na B?</h3>
<ul>
  <li><strong>Na D (na co dzień):</strong> gdy lekko naciskasz hamulec, hybryda w pierwszej kolejności i tak hamuje silnikiem elektrycznym i ładuje baterię. Zwykłe klocki i tarcze wchodzą do gry dopiero przy mocniejszym hamowaniu albo tuż przed zatrzymaniem.</li>
  <li><strong>Na B (w górach):</strong> auto zaczyna mocniej zwalniać od razu po puszczeniu gazu i szybciej pomaga sobie <strong>hamowaniem silnikiem spalinowym</strong>, żeby nie przegrzać hamulców na długim zjeździe.</li>
</ul>

<div class="key-findings">
  <div class="key-findings-title">Częsty mit: „Na biegu B lepiej ładuję baterię i mniej palę w mieście”</div>
  <ul>
    <li><strong>Toyota zaleca bieg B na długie zjazdy, a na co dzień zwykłe D.</strong> Poradniki są tu podzielone (jedni chwalą mocniejsze zwalnianie po zdjęciu nogi z gazu, inni zwracają uwagę na większe straty przy hamowaniu silnikiem), a moje dane z auta nie zapisują pozycji lewarka.</li>
    <li>W mieście w trybie <strong>B</strong> samochód od razu mocno zwalnia po puszczeniu gazu — trudniej się swobodnie toczyć i jazda staje się bardziej szarpana.</li>
  </ul>
</div>

<h3>Kiedy włączać bieg B, a kiedy zostać na D?</h3>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Sytuacja na drodze</th>
        <th>Co wybrać?</th>
        <th>Dlaczego w praktyce?</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>Długi, stromy zjazd w górach</strong> (serpentyny, kilka km w dół)</td>
        <td><span class="tbl-pill good">Bieg B</span></td>
        <td>Chroni hamulce przed przegrzaniem; auto samo utrzymuje bezpieczniejsze tempo bez ciągłego wciskania pedału.</td>
      </tr>
      <tr>
        <td><strong>Krótka górka w mieście / dojazd do świateł</strong></td>
        <td><span class="tbl-pill mid">Zostań na D</span></td>
        <td>Delikatne, wcześniejsze hamowanie w D i tak odzyskuje prąd do baterii, bez nagłego przyhamowania po zdjęciu nogi z gazu.</td>
      </tr>
      <tr>
        <td><strong>Zwykłe miasto, korki, trasa, autostrada</strong></td>
        <td><span class="tbl-pill mid">Zostań na D</span></td>
        <td>Płynniejsza jazda i swobodne toczenie po odpuszczeniu gazu — dokładnie tak, jak zaleca producent.</td>
      </tr>
      <tr>
        <td><strong>Śliski, zaśnieżony zjazd zimą</strong></td>
        <td><span class="tbl-pill good">Bieg B</span> (z wyczuciem)</td>
        <td>Płynne zwalnianie silnikiem pomaga utrzymać kontrolę bez gwałtownego blokowania kół hamulcem.</td>
      </tr>
    </tbody>
  </table>
</div>

<h3>4 praktyczne rzeczy przed wyjazdem hybrydą w góry</h3>
<ol>
  <li><strong>Możesz przełączać D ↔ B w trakcie jazdy:</strong> nie trzeba się zatrzymywać ani wciskać hamulca. Zaczynasz długi zjazd — wrzucasz <strong>B</strong>; droga się wypłaszcza — wracasz na <strong>D</strong>.</li>
  <li><strong>Głośne „wycie” na długim zjeździe to NIE awaria:</strong> gdy bateria hybrydowa naładuje się do pełna, nie ma już gdzie upchnąć prądu. Wtedy nawet na <strong>D</strong> auto samo wchodzi na wyższe obroty silnika, żeby wytracać prędkość i chronić baterię przed przeładowaniem. Brzmi nietypowo, ale jest w 100% normalne.</li>
  <li><strong>Wyższe obroty pod stromą górę też są normą:</strong> bezstopniowy automat w hybrydzie utrzymuje stałe, wyższe obroty potrzebne do wjazdu, co bez klasycznej zmiany biegów wydaje się głośniejsze niż w manualu. Jak widać w tabeli wyżej, mimo 8–9 l/100 km pod górę bilans całej wycieczki wraca w okolice <strong>4,5–6,0 l/100 km</strong>.</li>
  <li><strong>Pamiętaj, żeby wrócić na D po zjeździe:</strong> jazda po płaskim na <strong>B</strong> nic nie zepsuje, ale auto będzie niepotrzebnie mocno zwalniać za każdym razem, gdy puścisz gaz.</li>
</ol>

<div class="method-box">
  <div class="method-box-title">Dla dociekliwych: o czym pamiętać przy tych danych?</div>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><strong>Brak zapisu biegu (D vs B) i wysokości w pliku:</strong> plik MyToyota CSV zapisuje czas, dystans, adresy i spalanie z komputera (bez pozycji lewarka i wysokościomierza GPS), więc podział na podjazdy i zjazdy opiera się na znajomości tras.</li>
    <li><strong>Skład próby (dojazd + niższe góry):</strong> w 305 km jest 51,7 km dojazdu z Wilkowic do Zawoi (3,8 l/100 km; bez niego średnia to 4,65 l), a pętla przez Góry Kaczawskie (113 km) ma łagodniejszy profil niż główne podjazdy pod Karkonosze czy Babią Górę.</li>
    <li><strong>Tylko lato i komputer pokładowy:</strong> zimowy wyjazd na narty (mróz, ogrzewanie, zimówki, boks dachowy) podniósłby spalanie podobnie jak w moim <a href="../spalanie-hybrydy-zima-vs-lato/">raporcie zima vs lato</a>. Przy tankowaniu pod korek warto doliczyć ok. 5% zapasu względem komputera.</li>
  </ul>
</div>
<p>Chcesz wyciągnąć z odzyskiwania energii jeszcze więcej na co dzień? Zobacz <a href="../jak-jezdzic-hybryda-zeby-malo-palila/">poradnik oszczędnej jazdy hybrydą</a> oraz <a href="../spalanie-hybrydy-ponizej-4-litrow-facebook-vs-rzeczywistosc-csv/">tekst o tym, jak często górskie zjazdy odpowiadają za rekordy poniżej 3,5 l/100 km</a>.</p>
""",
            "faq": [
                {
                    "q": "Co oznacza litera B w automacie hybrydowym Toyoty?",
                    "a": "Litera B oznacza Brake (hamowanie silnikiem), a nie Battery. W trybie B auto mocniej zwalnia po zdjęciu nogi z gazu i pomaga sobie silnikiem spalinowym, dzięki czemu chroni klocki i tarcze przed przegrzaniem na długich zjazdach z gór."
                },
                {
                    "q": "Czy jazda na biegu B w mieście zmniejsza spalanie i lepiej ładuje baterię?",
                    "a": "Nie ma na to twardych dowodów — źródła są podzielone, a producent zaleca na co dzień zwykłe D. Bieg B zostaw sobie na długie i strome zjazdy."
                },
                {
                    "q": "Czy można przełączyć z D na B podczas jazdy?",
                    "a": "Tak, w hybrydach Toyoty można swobodnie przesuwać lewarek między D a B w czasie jazdy, bez zatrzymywania auta. Po zjeździe po prostu wróć na D."
                },
                {
                    "q": "Ile naprawdę pali Toyota Corolla Hybrid w górach?",
                    "a": "Na 21 letnich przejazdach po Beskidach, Karkonoszach i Górach Kaczawskich (305 km) średnie spalanie wyniosło 4,50 l/100 km (4,65 l bez dojazdu z Wilkowic). Strome podjazdy sięgały 8,2–9,6 l/100 km, ale zjazdy schodziły do 1,1–1,6 l, więc bilans wycieczek zamykał się w 4,5–6,0 l/100 km."
                }
            ]
        },
        "en": {
            "slug": "hybrid-in-mountains-b-mode-fuel-consumption-toyota-corolla",
            "tag": "Mountains & Gear B",
            "read_time": "6 min read",
            "sample_label": "Driving Data: <strong>2024 Toyota Corolla Hybrid Wagon · 21 mountain trips (305 km: Beskids, Karkonosze &amp; Kaczawskie Mts)</strong>",
            "seo_title": "Hybrid in Mountains & Gear B MPG — MyAutoStats",
            "title": "Hybrid in the Mountains & Gear B (Toyota Corolla Hybrid): Real Uphill vs Downhill Fuel Burn from 305 km of CSV Logs",
            "meta_desc": "Real hybrid mountain fuel economy across 21 trips (305 km): climbs up to 9.6 l, descents 1.1 l, 4.50 l/100 km overall, plus Gear B guide.",
            "lead": "Two opposite myths follow hybrids into the mountains: either they “scream uphill and drink fuel,” or they magically coast for free. I pulled all 21 mountain drives (305 km) from two summer trips in my Toyota Corolla Hybrid wagon to check the real round-trip balance — and put together a plain-English guide to what Gear B actually does.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Overall Mountain Avg</span>
    <span class="rkpi-val" style="color:var(--grn)">4.50 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">21 trips · 305 km (excl. approach: 4.65)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Lowest Descent</span>
    <span class="rkpi-val" style="color:var(--grn)">1.1 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">13.7 km Zubrzyca Górna → Zawoja</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Highest Climb</span>
    <span class="rkpi-val" style="color:var(--gold)">9.6 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">5.0 km steep climb (Karkonosze)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Up + Down Balance</span>
    <span class="rkpi-val" style="color:var(--accent)">4.88 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">Zawoja ↔ Zubrzyca Górna (26.9 km)</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Headline Takeaways From 305 km in the Mountains</div>
  <ul>
    <li><strong>Mountain roads did not hurt fuel economy at all:</strong> across all <strong>21 mountain trips</strong> (305 km), my Corolla averaged <strong>4.50 l/100 km</strong> (or <strong>4.65 l</strong> excluding the approach drive) — about half a liter lower than my summer flat-road average (4.98 l) and right in line with calm suburban driving (4.57 l).</li>
    <li><strong>Steep climbs look scary alone, yet descents cancel most of it out:</strong> a 13.2 km climb burned <strong>8.8 l/100 km</strong>, but the 13.7 km return downhill burned just <strong>1.1 l/100 km</strong> — averaging <strong>4.88 l/100 km</strong> both ways.</li>
    <li><strong>Same pattern on short steep grades:</strong> a 5.0 km climb into Szklarska Poręba hit <strong>9.6 l/100 km</strong>, paired with a 4.9 km descent at <strong>1.2 l/100 km</strong> (round-trip average: <strong>5.44 l/100 km</strong>).</li>
    <li><strong>Gear B is not a magic city MPG button:</strong> <strong>B</strong> stands for <em>Brake</em> (engine braking). Toyota recommends <strong>B</strong> for long mountain descents and regular <strong>D</strong> for everyday driving.</li>
  </ul>
</div>

<h2>1. Which Mountain Drives Are Included?</h2>
<p>I pulled every drive made inside mountain terrain during two summer trips in my Toyota Corolla Hybrid wagon (leaving out the long motorway transfers to and from home):</p>
<ul>
  <li><strong>Beskid Żywiecki / Zawoja area (July 2026):</strong> 6 drives covering 83 km — averaging <strong>4.17 l/100 km</strong> (including 5 short local mountain hops at <strong>4.79 l/100 km</strong> plus a 51.7 km approach from Wilkowice at 3.8 l).</li>
  <li><strong>Karkonosze &amp; Kaczawskie Mountains (September 2026):</strong> 15 drives around Szklarska Poręba, Karpacz, Piechowice, Podgórzyn, and a scenic mountain loop — 222 km averaging <strong>4.63 l/100 km</strong>.</li>
</ul>
<p>Combined: <strong>21 drives, 305 km, and 13.7 liters</strong> on the trip computer — exactly <strong>4.50 l/100 km</strong> (or <strong>4.65 l/100 km</strong> across 253 km excluding the Wilkowice approach).</p>

<h2>2. Uphill vs. Downhill: Real Round-Trip Pairs</h2>
<p>Pairing climbs with their return descents (or full single-day loops) shows why a single uphill number never tells the whole story:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Route / Trip Pair (Date)</th>
        <th class="num">Distance</th>
        <th class="num">Uphill / Outbound</th>
        <th class="num">Downhill / Return</th>
        <th class="num">Combined Avg</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>Zawoja ↔ Zubrzyca Górna area (DK 957)</strong> (Jul 17)</td>
        <td class="num">13.2 + 13.7 km</td>
        <td class="num"><span class="tbl-pill bad">8.8 l/100</span></td>
        <td class="num"><span class="tbl-pill good">1.1 l/100</span></td>
        <td class="num"><strong>4.88 l/100 km</strong></td>
      </tr>
      <tr>
        <td><strong>Szklarska Poręba ↔ Piechowice</strong> (Sep 4)</td>
        <td class="num">5.0 + 4.9 km</td>
        <td class="num"><span class="tbl-pill bad">9.6 l/100</span></td>
        <td class="num"><span class="tbl-pill good">1.2 l/100</span></td>
        <td class="num"><strong>5.44 l/100 km</strong></td>
      </tr>
      <tr>
        <td><strong>Loop: Szklarska → Karpacz → Podgórzyn → Szklarska</strong> (Sep 8)</td>
        <td class="num">47.9 km (3 legs)</td>
        <td class="num">5.8 / 6.4 l/100</td>
        <td class="num"><span class="tbl-pill good">1.6 l/100</span> <small>(11.8 km)</small></td>
        <td class="num"><strong>4.92 l/100 km</strong></td>
      </tr>
      <tr>
        <td><strong>Szklarska Poręba ↔ Chromiec</strong> (Sep 5)</td>
        <td class="num">11.5 + 10.1 km</td>
        <td class="num"><span class="tbl-pill mid">6.8 l/100</span></td>
        <td class="num"><span class="tbl-pill good">4.1 l/100</span></td>
        <td class="num"><strong>5.54 l/100 km</strong></td>
      </tr>
      <tr>
        <td><strong>Szklarska Poręba local climb + return</strong> (Sep 7)</td>
        <td class="num">5.5 + 3.6 km</td>
        <td class="num"><span class="tbl-pill bad">8.2 l/100</span></td>
        <td class="num"><span class="tbl-pill good">2.5 l/100</span></td>
        <td class="num"><strong>5.95 l/100 km</strong></td>
      </tr>
      <tr class="row-best">
        <td><strong>Kaczawskie / Rudawy Scenic Loop</strong> (Sep 6)</td>
        <td class="num">113.0 km (4 legs)</td>
        <td class="num">4.6 / 6.0 l/100</td>
        <td class="num">3.4 / 3.9 l/100</td>
        <td class="num"><strong>4.49 l/100 km</strong></td>
      </tr>
      <tr>
        <td><strong>Leaving the mountains: Szklarska → Jelenia Góra</strong> (Sep 9)</td>
        <td class="num">16.3 km (1 leg)</td>
        <td class="num">—</td>
        <td class="num"><span class="tbl-pill good">2.8 l/100</span></td>
        <td class="num">2.80 l/100 km</td>
      </tr>
    </tbody>
  </table>
</div>

<div class="data-box">
  <div class="data-box-title">Same road, both ways: Zawoja ↔ Zubrzyca Górna (Jul 17, 2026)</div>
  <div class="data-bars">
    <div class="data-bar-row">
      <span class="data-bar-lbl">Uphill (13.2 km)</span>
      <div class="data-bar-track"><div class="data-bar-fill warn" style="width:92%"></div></div>
      <span class="data-bar-val">8.8 l/100</span>
    </div>
    <div class="data-bar-row">
      <span class="data-bar-lbl">Downhill (13.7 km)</span>
      <div class="data-bar-track"><div class="data-bar-fill good" style="width:12%"></div></div>
      <span class="data-bar-val">1.1 l/100</span>
    </div>
    <div class="data-bar-row">
      <span class="data-bar-lbl">Round trip (26.9 km)</span>
      <div class="data-bar-track"><div class="data-bar-fill mid" style="width:51%"></div></div>
      <span class="data-bar-val">4.88 l/100</span>
    </div>
  </div>
</div>

<p><strong>Why aren't descents a flat 0.0 l/100 km instead of 1.1–1.6 liters?</strong> Two simple reasons: after hours parked at a trailhead, the car starts cold and briefly runs the petrol engine to warm up; and real mountain roads almost always include a parking exit, a small rise, or a flat stretch at the end.</p>

<h2>3. What Is Gear B on a Toyota Hybrid? (Plain-English Guide)</h2>
<p>Below <strong>D</strong> on a Toyota hybrid shifter sits <strong>B</strong>. Despite a very common myth, <strong>B stands for <em>Brake</em> (engine braking) — NOT <em>Battery</em></strong>. It works just like downshifting a regular car before a steep descent: lifting off the gas slows the car down much more firmly so you aren't riding the brakes for kilometers.</p>

<h3>How D and B feel in everyday driving</h3>
<ul>
  <li><strong>In D (everyday):</strong> pressing the brake pedal lightly already uses electric braking first, sending energy back into the hybrid battery before the regular brake pads clamp down.</li>
  <li><strong>In B (mountains):</strong> lifting off the gas slows the car harder and brings in <strong>engine braking</strong> sooner to bleed off speed and keep your brakes from overheating on long descents.</li>
</ul>

<div class="key-findings">
  <div class="key-findings-title">Common Myth: “Gear B charges the battery faster and saves fuel in the city”</div>
  <ul>
    <li><strong>Toyota recommends Gear B for long descents and D for everyday driving.</strong> Guides disagree on whether B helps or hurts city fuel economy (because engine braking wastes energy as heat instead of storing it), and my car logs do not record shifter position.</li>
    <li>In everyday town traffic, <strong>B</strong> makes the car slow down abruptly every time you lift off the gas, making smooth gliding harder.</li>
  </ul>
</div>

<h3>When to use Gear B vs. staying in D</h3>
<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Driving Situation</th>
        <th>Use</th>
        <th>Why in Practice</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>Long, steep mountain descent</strong> (switchbacks, several km down)</td>
        <td><span class="tbl-pill good">Gear B</span></td>
        <td>Protects brakes from overheating and holds a steadier downhill speed without constant pedal braking.</td>
      </tr>
      <tr>
        <td><strong>Short town hill or slowing for traffic lights</strong></td>
        <td><span class="tbl-pill mid">Stay in D</span></td>
        <td>Gentle, early braking in D already harvests energy into the battery without abrupt drag when lifting off the gas.</td>
      </tr>
      <tr>
        <td><strong>Everyday city, traffic, suburban, or highway driving</strong></td>
        <td><span class="tbl-pill mid">Stay in D</span></td>
        <td>Smoother coasting and more natural lift-off feel — in line with manufacturer guidance.</td>
      </tr>
      <tr>
        <td><strong>Slippery or snowy downhill grade</strong></td>
        <td><span class="tbl-pill good">Gear B</span> (gently)</td>
        <td>Smooth engine braking helps control speed without sudden braking inputs.</td>
      </tr>
    </tbody>
  </table>
</div>

<h3>4 practical tips before taking a hybrid into the mountains</h3>
<ol>
  <li><strong>You can shift D ↔ B on the move:</strong> no need to stop or touch the brake. Drop into <strong>B</strong> at the top of a long hill, and nudge it back to <strong>D</strong> once the road levels out.</li>
  <li><strong>Loud engine revving on a long descent is normal:</strong> once the hybrid battery fills to 100% going downhill, the car has nowhere left to store electricity, so it automatically spins the petrol engine faster to slow you down and protect the battery — even in <strong>D</strong>.</li>
  <li><strong>Higher revs going uphill are normal too:</strong> the hybrid automatic holds steady revs to climb without traditional gear shifts, which can sound louder than a manual. Even with 8–9 l/100 km climbs, round-trip fuel economy settles back around <strong>4.5–6.0 l/100 km</strong>.</li>
  <li><strong>Remember to switch back to D:</strong> driving on flat roads in <strong>B</strong> won't hurt the car, it just feels less smooth whenever you lift off the gas.</li>
</ol>

<div class="method-box">
  <div class="method-box-title">For the curious: what to keep in mind about the data</div>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><strong>No gear position (D vs. B) or elevation in the CSV:</strong> MyToyota records only start/end addresses, timestamps, distance, and trip-computer fuel, so uphill/downhill labels come from knowing the routes.</li>
    <li><strong>Sample mix (approach + lower mountains):</strong> the 305 km total includes a 51.7 km approach from Wilkowice to Zawoja (3.8 l/100 km; excluding it gives 4.65 l), and the Kaczawskie scenic loop (113 km) has gentler grades than the steepest Karkonosze climbs.</li>
    <li><strong>Summer only &amp; trip-computer figures:</strong> winter ski trips (cold air, cabin heat, winter tires, roof box) will raise consumption just like in my <a href="../hybrid-winter-vs-summer-fuel-consumption/">winter vs. summer study</a>. Allow ~5% buffer for real pump fills.</li>
  </ul>
</div>
<p>Want to get more out of electric braking in daily driving too? Check out my <a href="../how-to-drive-a-hybrid-for-best-fuel-economy/">practical hybrid driving guide</a> and see <a href="../hybrid-under-4-liters-facebook-vs-reality-527-trips-csv/">how often mountain descents account for sub-3.5 l/100 km screenshots</a>.</p>
""",
            "faq": [
                {
                    "q": "What does Gear B mean on a Toyota hybrid?",
                    "a": "B stands for Brake (engine braking), not Battery. Shifting into B slows the car down more firmly when you lift off the gas and uses engine braking to protect your brake pads and discs on long mountain descents."
                },
                {
                    "q": "Does driving in B mode save fuel or charge the battery faster in the city?",
                    "a": "There is no solid proof that it does — guides are divided, and Toyota recommends regular D for everyday driving. Save B for long, steep descents."
                },
                {
                    "q": "Can you shift between D and B while driving?",
                    "a": "Yes. On Toyota hybrids you can move the shifter between D and B while moving, without stopping. Just shift back to D once the descent ends."
                },
                {
                    "q": "How much fuel does a Toyota Corolla Hybrid use in the mountains?",
                    "a": "Across 21 summer mountain drives (305 km), my Corolla averaged 4.50 l/100 km (4.65 l excluding the approach drive). Steep climbs hit 8.2–9.6 l/100 km, while descents dropped to 1.1–1.6 l, balancing round trips to 4.5–6.0 l/100 km."
                }
            ]
        }
    },
    {
        "id": "corolla-hybrid-annual-fuel-cost",
        "is_csv_study": True,
        "published": "2026-12-01",
        "updated": "2026-12-20",
        "temporal_coverage": "2025-12/2026-11",
        "tags": ["toyota-corolla-hybrid", "koszty-paliwa", "spalanie-hybrydy", "mytoyota-csv"],
        "pl": {
            "slug": "roczny-koszt-paliwa-toyota-corolla-hybrid-10-tys-km",
            "tag": "Koszty i bilans roku",
            "read_time": "5 min czytania",
            "sample_label": "Próba: <strong>Toyota Corolla Hybrid Kombi 2024 · 10 129 km · 527 z 537 przejazdów (2025–2026)</strong>",
            "seo_title": "Roczny koszt paliwa Corolli Hybrid — MyAutoStats",
            "title": "Ile naprawdę kosztuje paliwo w Toyocie Corolli Hybrid przez rok? Realny rachunek z 10 129 km",
            "meta_desc": "Pełny rok Toyotą Corollą Hybrid Kombi (10 129 km, 527 tras CSV): 523,8 L z komputera (ok. 3 250–3 630 zł/rok), podział na typy tras i porównanie z benzyną.",
            "lead": "Ile faktycznie kosztuje paliwo w hybrydzie przez cały rok? W moich rocznych logach MyToyota CSV (527 przejazdów, 10 129 km Toyotą Corollą Hybrid Kombi 2024) wyszło 523,8 L z komputera (ok. 550 L z +5% zapasem), czyli ok. 3 250–3 630 zł za cały rok (~270–303 zł miesięcznie). Niżej rozbicie na miasto, podmiejskie i trasy szybkie.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Paliwo w 12 mies.</span>
    <span class="rkpi-val" style="color:var(--grn)">524–550 <small style="font-size:14px">L</small></span>
    <span class="rkpi-sub">komputer (0%) vs z +5% zapasu</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Roczny koszt (Pb95)</span>
    <span class="rkpi-val" style="color:var(--accent)">~3,25–3,63 <small style="font-size:14px">tys. zł</small></span>
    <span class="rkpi-sub">~270–303 zł / mies. (6,20–6,60 zł/L)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Najoszczędniejszy tryb</span>
    <span class="rkpi-val" style="color:var(--grn)">4,57 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">trasy podmiejskie i mieszane</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Połowa rachunku to...</span>
    <span class="rkpi-val" style="color:var(--gold)">31 jazd</span>
    <span class="rkpi-sub">tylko 6% wyjazdów = 49% paliwa</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Najważniejsze liczby z mojego roku jazdy (10 129 km)</div>
  <ul>
    <li><strong>Przez rok wyliczyłem z danych komputera 523,8 L benzyny (5,17 l/100km):</strong> przy przykładowej stałej cenie 6,20 zł/L to <strong>~3 247 zł</strong> (lub <strong>~3 410 zł</strong> z założonym +5% zapasem na dystrybutor). Jeśli uwzględnić wyższe ceny paliw w letnich miesiącach, gdy robię najwięcej kilometrów (np. średnia ok. 6,60 zł/L), roczny rachunek z zapasem +5% to ok. <strong>3 630 zł</strong> (~<strong>303 zł/mies.</strong>).</li>
    <li><strong>Największe zaskoczenie:</strong> prawie 3 na 4 uruchomienia auta (<strong>74%</strong>) to krótkie przejazdy po mieście, ale odpowiadają one za <strong>niecałe 20% rocznego zużycia paliwa</strong>.</li>
    <li><strong>Prawie połowę całego paliwa (49%) spaliło zaledwie 31 dłuższych tras szybkich</strong> — choć stanowiły one tylko 6% wszystkich wyjazdów.</li>
    <li><strong>Najtaniej hybryda jeździ poza ścisłym centrum i poniżej tempa autostradowego:</strong> na trasach podmiejskich i mieszanych średnia z roku wyniosła <strong>4,57 l/100km</strong>.</li>
  </ul>
</div>

<h2>1. Skąd wziąłem liczby (i jakie przyjąłem założenia)</h2>
<p>Wszystkie dane pochodzą z mojego pełnego rocznego eksportu z aplikacji <strong>MyToyota</strong> (od 1 grudnia 2025 do 27 listopada 2026) dla <strong>benzynowej Toyoty Corolli Hybrid Touring Sports z 2024 roku</strong>. Plik ma 537 wierszy, z czego 10 mikro-przejazdów (do 0,2 km, łącznie 1,8 km) nie ma podanego spalania — analiza obejmuje więc <strong>527 kompletnych przejazdów</strong> i <strong>10 129 km</strong>.</p>
<p>Plik CSV nie ma osobnej kolumny z litrami (podaje dystans i l/100km zaokrąglone do 0,1), więc litry <strong>wyliczyłem z danych</strong> każdego przejazdu: wyszło <strong>523,8 L</strong> (średnia <strong>5,17 l/100km</strong>). Ponieważ wskazania komputera pokładowego zwykle lekko zaniżają względem tankowań pod korek, obok wyniku z komputera (<strong>0%</strong>) pokazuję wariant z orientacyjnym założeniem <strong>+5%</strong> (<strong>~550 L</strong>, czyli <strong>5,43 l/100km</strong>) — to jednak moje założenie, nie dana z CSV.</p>

<h2>2. Gdzie faktycznie ucieka paliwo? Miasto vs podmiejskie vs trasy szybkie</h2>
<p>Podzieliłem cały rok na trzy proste kategorie jazdy. Kwoty poniżej są liczone przy przykładowej stałej cenie <strong>6,20 zł/L</strong> (bez zapasu +5%, bezpośrednio z litrów z komputera):</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Typ jazdy</th>
        <th class="num">Ile wyjazdów</th>
        <th class="num">Kilometry</th>
        <th class="num">Śr. spalanie</th>
        <th class="num">Paliwo / koszt (6,20 zł/L)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Miasto</strong> (krótkie, wolne)</td>
        <td class="num">390 (74%)</td>
        <td class="num">1 689 km (17%)</td>
        <td class="num"><span class="tbl-pill mid">6,15 l/100</span></td>
        <td class="num">103,9 L · ~644 zł (20%)</td>
      </tr>
      <tr class="row-best">
        <td><strong>Podmiejskie / mieszane</strong></td>
        <td class="num">106 (20%)</td>
        <td class="num">3 557 km (35%)</td>
        <td class="num"><span class="tbl-pill good">4,57 l/100</span></td>
        <td class="num">162,4 L · ~1 007 zł (31%)</td>
      </tr>
      <tr>
        <td><strong>Trasy szybkie</strong> (ekspresówki / autostrady)</td>
        <td class="num">31 (6%)</td>
        <td class="num">4 884 km (48%)</td>
        <td class="num">5,27 l/100</td>
        <td class="num"><strong>257,5 L · ~1 596 zł (49%)</strong></td>
      </tr>
      <tr class="row-total">
        <td>RAZEM (komputer / z +5%)</td>
        <td class="num">527 (100%)</td>
        <td class="num">10 129 km</td>
        <td class="num">5,17 / 5,43</td>
        <td class="num">523,8 L (~3 247 zł) / ~550 L (~3 410 zł)</td>
      </tr>
    </tbody>
  </table>
</div>

<p><small style="color:var(--mu)">Progi podziału: <strong>Miasto</strong> = przejazdy &lt; 15 km ze średnią prędkością &lt; 35 km/h; <strong>Trasy szybkie</strong> = średnia prędkość ≥ 70 km/h (najkrótsza trasa w tej grupie miała 26 km); <strong>Podmiejskie / mieszane</strong> = wszystkie pozostałe przejazdy.</small></p>

<div class="data-box">
  <div class="data-box-title">Liczba wyjazdów a udział w rocznym rachunku za paliwo (527 przejazdów · 10 129 km)</div>
  <svg viewBox="0 0 680 262" role="img" aria-label="Wykres porównujący udział w liczbie wyjazdów i w rachunku za paliwo: miasto to 74% jazd ale tylko 20% rachunku, podmiejskie 20% jazd i 31% rachunku, trasy szybkie tylko 6% jazd ale aż 49% rachunku" style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">
    <rect x="54" y="11" width="12" height="12" rx="2" fill="var(--tx2)" fill-opacity="0.45"/>
    <text x="72" y="21" font-size="10.5" fill="var(--tx)">Udział w liczbie wyjazdów (%)</text>
    <rect x="305" y="11" width="12" height="12" rx="2" fill="var(--accent)"/>
    <text x="323" y="21" font-size="10.5" fill="var(--tx)">Udział w rocznym paliwie i kosztach (%)</text>
    <line x1="54" y1="45" x2="652" y2="45" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="49" text-anchor="end" font-size="10" fill="var(--mu)">80%</text>
    <line x1="54" y1="85" x2="652" y2="85" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="89" text-anchor="end" font-size="10" fill="var(--mu)">60%</text>
    <line x1="54" y1="125" x2="652" y2="125" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="129" text-anchor="end" font-size="10" fill="var(--mu)">40%</text>
    <line x1="54" y1="165" x2="652" y2="165" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="169" text-anchor="end" font-size="10" fill="var(--mu)">20%</text>
    <line x1="54" y1="205" x2="652" y2="205" stroke="var(--brd-strong)"/>
    <rect x="101" y="57" width="54" height="148" rx="3" fill="var(--tx2)" fill-opacity="0.45"/>
    <text x="128" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--tx)">74%</text>
    <rect x="165" y="165" width="54" height="40" rx="3" fill="var(--accent)"/>
    <text x="192" y="158" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--accent)">20%</text>
    <text x="160" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">Miasto</text>
    <text x="160" y="239" text-anchor="middle" font-size="9.5" fill="var(--mu)">390 jazd · ~644 zł/rok</text>
    <text x="160" y="253" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--grn)">3/4 wyjazdów = 1/5 rachunku</text>
    <rect x="301" y="165" width="54" height="40" rx="3" fill="var(--tx2)" fill-opacity="0.45"/>
    <text x="328" y="158" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--tx)">20%</text>
    <rect x="365" y="143" width="54" height="62" rx="3" fill="var(--accent)"/>
    <text x="392" y="136" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--accent)">31%</text>
    <text x="360" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">Podmiejskie</text>
    <text x="360" y="239" text-anchor="middle" font-size="9.5" fill="var(--mu)">106 jazd · ~1 007 zł/rok</text>
    <text x="360" y="253" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--tx2)">najniższe spalanie (4,57 l)</text>
    <rect x="501" y="193" width="54" height="12" rx="3" fill="var(--tx2)" fill-opacity="0.45"/>
    <text x="528" y="186" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--tx)">6%</text>
    <rect x="565" y="107" width="54" height="98" rx="3" fill="var(--accent)"/>
    <text x="592" y="100" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent)">49%</text>
    <text x="560" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent)">Trasy szybkie</text>
    <text x="560" y="239" text-anchor="middle" font-size="9.5" fill="var(--mu)">31 jazd · ~1 596 zł/rok</text>
    <text x="560" y="253" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--accent)">6% wyjazdów = połowa paliwa</text>
  </svg>
</div>

<p>To dobra wiadomość dla osób, które widzą wysokie spalanie po krótkich miejskich dojazdach: w moich danych w co trzecim miejskim przejeździe komputer pokazał ponad 7 l/100km, ale <strong>połowa miejskich jazd mieściła się do 6,0 l/100km</strong>, a ważona średnia wyniosła <strong>6,15 l/100km</strong> (łącznie ~644 zł w całym roku). Szczegóły znajdziesz w <a href="../krotkie-trasy-zimny-silnik-spalanie-hybrydy/">analizie krótkich tras i zimnego startu</a>, a także w <a href="../spalanie-hybrydy-zima-vs-lato/">raporcie zima vs lato</a> i <a href="../spalanie-toyota-corolla-hybrid-autostrada-120-vs-140/">analizie tras szybkich</a>.</p>

<h2>3. Ile to w porównaniu ze zwykłą benzyną albo dieslem?</h2>
<p>Poniżej proste, orientacyjne widełki samego paliwa na moim rocznym przebiegu (<strong>10 129 km</strong>) dla porównywalnego kompaktu kombi — bez kosztów serwisu, opon i ubezpieczenia. Ponieważ w 2026 roku olej napędowy na stacjach był wyraźnie droższy od benzyny Pb95, dla diesla przyjąłem osobną, wyższą cenę (<strong>6,80 zł/L</strong> wobec <strong>6,20 zł/L</strong> dla Pb95):</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Typ napędu (kompakt kombi)</th>
        <th class="num">Przyjęte spalanie</th>
        <th class="num">Cena paliwa</th>
        <th class="num">Koszt roczny</th>
        <th class="num">Różnica vs hybryda</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>Moja Corolla Hybrid</strong> (z +5% zapasu)</td>
        <td class="num">5,43 l/100</td>
        <td class="num">6,20 zł/L</td>
        <td class="num"><strong>~3 410 zł</strong></td>
        <td class="num"><span class="tbl-pill good">baza</span></td>
      </tr>
      <tr>
        <td><strong>Diesel kombi</strong> (widełki szacunkowe)</td>
        <td class="num">5,5–5,8 l/100</td>
        <td class="num">6,80 zł/L</td>
        <td class="num">~3 790–4 000 zł</td>
        <td class="num">+380 do +590 zł / rok</td>
      </tr>
      <tr class="row-warn">
        <td><strong>Zwykła benzyna kombi</strong> (widełki)</td>
        <td class="num">6,2–7,2 l/100</td>
        <td class="num">6,20 zł/L</td>
        <td class="num">~3 890–4 520 zł</td>
        <td class="num"><span class="tbl-pill mid">+480 do +1 110 zł / rok</span></td>
      </tr>
    </tbody>
  </table>
</div>

<p><strong>Praktyczny wniosek:</strong> na samym paliwie przy ok. 10 tys. km rocznie oszczędność względem zwykłej benzyny to orientacyjnie <strong>~480–1 110 zł rocznie</strong> (w zależności od tego, jak oszczędny silnik benzynowy przyjmiemy do porównania; każde 0,5 l/100km to ok. 315–335 zł/rok). Wobec diesla oszczędność na paliwie jest umiarkowana (rośnie, gdy olej napędowy jest droższy od Pb95), ale przy profilu z <strong>390 krótkimi uruchomieniami w mieście</strong> główna przewaga hybrydy leży w eksploatacji — brak filtra DPF i dwumasy, które cierpią właśnie od liczby krótkich rozruchów (nawet jeśli 83% kilometrów robisz poza miastem).</p>

<div class="method-box">
  <div class="method-box-title">O czym warto pamiętać przy tych wyliczeniach</div>
  To bilans jednego samochodu, jednego kierowcy i jednego roku jazdy. Wynik mocno zależy od sezonu (zimą XII–II spalanie wyszło <strong>5,94 l/100km</strong>, latem VI–VIII <strong>4,89 l/100km</strong>), liczby długich letnich wyjazdów (większość tras przypadła na IV–IX) oraz realnych cen na stacjach w miesiącach, kiedy tankujesz najwięcej.
</div>
<p>Chcesz przeliczyć to szerzej dla 10, 15 i 25 tys. km rocznie i sprawdzić, po ilu latach zwraca się dopłata do hybrydy w mieście vs na trasie? Zobacz osobny raport <a href="../hybryda-czy-benzyna-realne-koszty-paliwa-punkt-zwrotu/">Hybryda czy benzyna? Realne koszty paliwa i interaktywny kalkulator punktu zwrotu</a>.</p>
""",
            "faq": [
                {
                    "q": "Ile miesięcznie kosztuje paliwo w Toyocie Corolli Hybrid przy 10 tys. km rocznie?",
                    "a": "W moim rocznym bilansie (10 129 km) wyliczyłem z danych komputera 523,8 L, czyli z orientacyjnym zapasem +5% na dystrybutor ok. 550 L. Przy stałej cenie 6,20 zł/L daje to ok. 3 410 zł/rok (~284 zł/mies.), a przy wyższej średniej cenie 6,60 zł/L ok. 3 630 zł/rok (~303 zł/mies.)."
                },
                {
                    "q": "Po ilu latach zwraca się dopłata do hybrydy przy 10 000 km rocznie?",
                    "a": "Najprościej policzyć to wzorem: dopłata do hybrydy ÷ roczna oszczędność na paliwie. Przy przebiegu 10 tys. km rocznie i oszczędności ok. 500–1 100 zł/rok każde 5 000 zł dopłaty zwraca się na samym paliwie w ok. 4,5 do 10 lat (a przy 10 000 zł dopłaty odpowiednio 9–20 lat). Poza paliwem dochodzi jednak automatyczna skrzynia e-CVT w standardzie i brak DPF/dwumasy przy krótkich jazdach miejskich."
                },
                {
                    "q": "Jak mogę policzyć taki roczny rachunek dla swojej Toyoty?",
                    "a": "Wystarczy wyeksportować roczny plik CSV z aplikacji MyToyota i wrzucić go do kokpitu MyAutoStats — aplikacja w sekundę policzy Twoje łączne litry, średnie spalanie i podział na trasy lokalnie w przeglądarce."
                }
            ]
        },
        "en": {
            "slug": "toyota-corolla-hybrid-annual-fuel-cost-10000-km",
            "tag": "Annual Fuel Budget",
            "read_time": "5 min read",
            "sample_label": "Sample: <strong>2024 Toyota Corolla Hybrid Touring Sports · 10,129 km · 527 of 537 trips (2025–2026)</strong>",
            "seo_title": "Corolla Hybrid Annual Fuel Cost — MyAutoStats",
            "title": "How Much Does a Toyota Corolla Hybrid Really Cost in Fuel Per Year? Real 10,129 km Breakdown",
            "meta_desc": "Full-year fuel bill for a 2024 Toyota Corolla Hybrid (10,129 km, 527 CSV trips): 523.8 L on-board (~€864–€907/yr), route split, and petrol/diesel ranges.",
            "lead": "How much will a hybrid actually cost at the pump over a full year? Across my 12-month MyToyota CSV log (527 trips, 10,129 km in a 2024 Toyota Corolla Hybrid Touring Sports), total fuel came to 523.8 L on-board (~550 L with a +5% pump buffer)—roughly €864–907 per year (~€72–76/month at €1.65/L). Below is the full route-by-route breakdown.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Fuel in 12 Months</span>
    <span class="rkpi-val" style="color:var(--grn)">524–550 <small style="font-size:14px">L</small></span>
    <span class="rkpi-sub">trip computer (0%) vs. +5% buffer</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Annual Bill (at €1.65/L)</span>
    <span class="rkpi-val" style="color:var(--accent)">~€864–907</span>
    <span class="rkpi-sub">~€72–76 / month (varies w/ fuel price)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Cheapest Driving Mode</span>
    <span class="rkpi-val" style="color:var(--grn)">4.57 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">suburban &amp; mixed roads</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Half the Bill Came From</span>
    <span class="rkpi-val" style="color:var(--gold)">31 trips</span>
    <span class="rkpi-sub">just 6% of drives = 49% of fuel</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Headline Numbers from One Full Year (10,129 km)</div>
  <ul>
    <li><strong>Over 12 months I calculated 523.8 L of petrol from trip-computer logs (5.17 l/100km):</strong> at a flat illustrative price of €1.65/L that’s <strong>~€864</strong> (or <strong>~€907</strong> with an assumed +5% pump allowance—roughly <strong>€76/month</strong>, though real bills move with summer fuel prices when most mileage happens).</li>
    <li><strong>The biggest surprise:</strong> nearly 3 out of 4 ignition starts (<strong>74%</strong>) were short city drives, yet they accounted for <strong>less than 20% of annual fuel burned</strong>.</li>
    <li><strong>Almost half of all fuel (49%) went to just 31 fast long-distance trips</strong>—only 6% of total starts.</li>
    <li><strong>The hybrid shines most on suburban and mixed roads:</strong> averaging <strong>4.57 l/100km</strong> across 3,557 km.</li>
  </ul>
</div>

<h2>1. Where the Numbers Come From (and Clear Assumptions)</h2>
<p>Everything comes from one 12-month <strong>MyToyota</strong> export (Dec 1, 2025 – Nov 27, 2026) for my <strong>2024 petrol-hybrid Toyota Corolla Touring Sports</strong>. The file has 537 rows; 10 tiny moves (≤ 0.2 km, 1.8 km total) have no consumption figure, leaving <strong>527 complete trips</strong> totaling <strong>10,129 km</strong>.</p>
<p>Because MyToyota CSV only exports distance and rounded l/100km (not liters directly), I calculated fuel per trip—totaling <strong>523.8 L</strong> (<strong>5.17 l/100km</strong>). Since car trip computers typically read slightly low versus brim-to-brim pump fill-ups, I show both the raw computer figure (<strong>0%</strong>) and an illustrative <strong>+5% buffer</strong> (<strong>~550 L</strong>, <strong>5.43 l/100km</strong>)—an explicit assumption, not a CSV measurement.</p>

<h2>2. Where Does the Fuel Actually Go? City vs. Suburban vs. Fast Trips</h2>
<p>Costs below use a flat illustrative <strong>€1.65/L</strong> on the raw trip-computer liters:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Driving Profile</th>
        <th class="num">Trips</th>
        <th class="num">Distance</th>
        <th class="num">Avg Burn</th>
        <th class="num">Fuel / Cost (€1.65/L)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>City</strong> (short, slow)</td>
        <td class="num">390 (74%)</td>
        <td class="num">1,689 km (17%)</td>
        <td class="num"><span class="tbl-pill mid">6.15 l/100</span></td>
        <td class="num">103.9 L · ~€171 (20%)</td>
      </tr>
      <tr class="row-best">
        <td><strong>Suburban / mixed</strong></td>
        <td class="num">106 (20%)</td>
        <td class="num">3,557 km (35%)</td>
        <td class="num"><span class="tbl-pill good">4.57 l/100</span></td>
        <td class="num">162.4 L · ~€268 (31%)</td>
      </tr>
      <tr>
        <td><strong>Fast highway trips</strong></td>
        <td class="num">31 (6%)</td>
        <td class="num">4,884 km (48%)</td>
        <td class="num">5.27 l/100</td>
        <td class="num"><strong>257.5 L · ~€425 (49%)</strong></td>
      </tr>
      <tr class="row-total">
        <td>TOTAL (computer / +5%)</td>
        <td class="num">527 (100%)</td>
        <td class="num">10,129 km</td>
        <td class="num">5.17 / 5.43</td>
        <td class="num">523.8 L (~€864) / ~550 L (~€907)</td>
      </tr>
    </tbody>
  </table>
</div>

<p><small style="color:var(--mu)">Bucket rules: <strong>City</strong> = trips &lt; 15 km averaging &lt; 35 km/h; <strong>Fast highway</strong> = average speed ≥ 70 km/h (shortest trip: 26 km); <strong>Suburban / mixed</strong> = all remaining trips.</small></p>

<div class="data-box">
  <div class="data-box-title">Share of Trips vs. Share of Annual Fuel Bill (527 Trips · 10,129 km)</div>
  <svg viewBox="0 0 680 262" role="img" aria-label="Grouped bar chart comparing share of trips and share of annual fuel cost: city is 74% of trips but only 20% of fuel cost, suburban is 20% of trips and 31% of fuel, fast highway is just 6% of trips but 49% of annual fuel cost" style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">
    <rect x="54" y="11" width="12" height="12" rx="2" fill="var(--tx2)" fill-opacity="0.45"/>
    <text x="72" y="21" font-size="10.5" fill="var(--tx)">Share of total trips (%)</text>
    <rect x="275" y="11" width="12" height="12" rx="2" fill="var(--accent)"/>
    <text x="293" y="21" font-size="10.5" fill="var(--tx)">Share of annual fuel &amp; cost (%)</text>
    <line x1="54" y1="45" x2="652" y2="45" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="49" text-anchor="end" font-size="10" fill="var(--mu)">80%</text>
    <line x1="54" y1="85" x2="652" y2="85" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="89" text-anchor="end" font-size="10" fill="var(--mu)">60%</text>
    <line x1="54" y1="125" x2="652" y2="125" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="129" text-anchor="end" font-size="10" fill="var(--mu)">40%</text>
    <line x1="54" y1="165" x2="652" y2="165" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="169" text-anchor="end" font-size="10" fill="var(--mu)">20%</text>
    <line x1="54" y1="205" x2="652" y2="205" stroke="var(--brd-strong)"/>
    <rect x="101" y="57" width="54" height="148" rx="3" fill="var(--tx2)" fill-opacity="0.45"/>
    <text x="128" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--tx)">74%</text>
    <rect x="165" y="165" width="54" height="40" rx="3" fill="var(--accent)"/>
    <text x="192" y="158" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--accent)">20%</text>
    <text x="160" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">City</text>
    <text x="160" y="239" text-anchor="middle" font-size="9.5" fill="var(--mu)">390 trips · ~€171/yr</text>
    <text x="160" y="253" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--grn)">3/4 of drives = 1/5 of bill</text>
    <rect x="301" y="165" width="54" height="40" rx="3" fill="var(--tx2)" fill-opacity="0.45"/>
    <text x="328" y="158" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--tx)">20%</text>
    <rect x="365" y="143" width="54" height="62" rx="3" fill="var(--accent)"/>
    <text x="392" y="136" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--accent)">31%</text>
    <text x="360" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">Suburban / mixed</text>
    <text x="360" y="239" text-anchor="middle" font-size="9.5" fill="var(--mu)">106 trips · ~€268/yr</text>
    <text x="360" y="253" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--tx2)">lowest burn (4.57 l/100)</text>
    <rect x="501" y="193" width="54" height="12" rx="3" fill="var(--tx2)" fill-opacity="0.45"/>
    <text x="528" y="186" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--tx)">6%</text>
    <rect x="565" y="107" width="54" height="98" rx="3" fill="var(--accent)"/>
    <text x="592" y="100" text-anchor="middle" font-size="12" font-weight="700" fill="var(--accent)">49%</text>
    <text x="560" y="224" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent)">Fast highway</text>
    <text x="560" y="239" text-anchor="middle" font-size="9.5" fill="var(--mu)">31 trips · ~€425/yr</text>
    <text x="560" y="253" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--accent)">6% of trips = half the fuel</text>
  </svg>
</div>

<p>In city driving, roughly one in three trips showed over 7 l/100km on the dash, but the <strong>median city trip was 6.0 l/100km</strong> and the distance-weighted average was <strong>6.15 l/100km</strong> (~€171 across the entire year). For deeper breakdowns, see my <a href="../short-trips-cold-engine-hybrid-mpg/">short-trip &amp; cold-start study</a>, <a href="../hybrid-winter-vs-summer-fuel-consumption/">winter vs. summer report</a>, and <a href="../toyota-corolla-hybrid-highway-fuel-consumption-120-vs-140/">highway speed analysis</a>.</p>

<h2>3. Ballpark Comparison vs. Regular Petrol and Diesel Estates</h2>
<p>Illustrative fuel-only ranges over the same <strong>10,129 km</strong> year (excluding maintenance, tires, and insurance), using €1.65/L for petrol and €1.80/L for diesel to reflect higher 2026 diesel pump prices:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Powertrain (Compact Estate)</th>
        <th class="num">Assumed Burn</th>
        <th class="num">Fuel Price</th>
        <th class="num">Annual Cost</th>
        <th class="num">Vs. Hybrid</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>My Corolla Hybrid</strong> (with +5% buffer)</td>
        <td class="num">5.43 l/100</td>
        <td class="num">€1.65/L</td>
        <td class="num"><strong>~€907</strong></td>
        <td class="num"><span class="tbl-pill good">baseline</span></td>
      </tr>
      <tr>
        <td><strong>Diesel estate</strong> (range estimate)</td>
        <td class="num">5.5–5.8 l/100</td>
        <td class="num">€1.80/L</td>
        <td class="num">~€1,003–1,058</td>
        <td class="num">+€96 to +€151 / yr</td>
      </tr>
      <tr class="row-warn">
        <td><strong>Regular petrol estate</strong> (range)</td>
        <td class="num">6.2–7.2 l/100</td>
        <td class="num">€1.65/L</td>
        <td class="num">~€1,036–1,203</td>
        <td class="num"><span class="tbl-pill mid">+€129 to +€296 / yr</span></td>
      </tr>
    </tbody>
  </table>
</div>

<p><strong>Plain takeaway:</strong> at ~10,000 km/year, fuel savings over a regular petrol estate sit roughly in the <strong>€130–€300/year</strong> range depending on the engine you compare against. Against a diesel, fuel savings are modest—but with <strong>390 short city starts per year</strong> (even though 83% of kilometers happen outside the city), a self-charging petrol hybrid avoids DPF regeneration and dual-mass flywheel wear while including a smooth e-CVT automatic as standard.</p>

<div class="method-box">
  <div class="method-box-title">Keep in Mind</div>
  This reflects one car, one driver, and one year of driving. Seasonality matters (winter Dec–Feb averaged <strong>5.94 l/100km</strong> vs. summer Jun–Aug <strong>4.89 l/100km</strong>), most long trips occurred between April and September, and your real bill moves with pump prices during your heaviest driving months.
</div>
<p>Want to model 10,000, 15,000, or 25,000 km/yr against a comparable petrol automatic across city, mixed, and highway driving? Jump into the <a href="../hybrid-vs-gas-real-fuel-cost-break-even/">Hybrid vs. Gas Real Fuel Cost Comparison &amp; Break-Even Calculator</a>.</p>
""",
            "faq": [
                {
                    "q": "How much does a Toyota Corolla Hybrid cost in fuel per month at 10,000 km/year?",
                    "a": "Over my 10,129 km year, I calculated 523.8 L from trip-computer logs (~550 L with an assumed +5% pump buffer). At a flat €1.65/L that’s roughly €864–€907/year, or about €72–€76 per month."
                },
                {
                    "q": "How long does the hybrid price premium take to pay back at 10,000 km/year?",
                    "a": "Use a simple formula: price premium ÷ annual fuel savings. Saving €130–€300/year on fuel alone means every €2,000 of price premium takes roughly 7–15 years to pay back purely at the pump—so the practical case at 10,000 km/year also rests on the standard e-CVT automatic and avoiding DPF/clutch wear on frequent short city starts."
                }
            ]
        }
    },
    {
        "id": "corolla-hybrid-highway-120-vs-140",
        "is_csv_study": True,
        "published": "2026-11-28",
        "updated": "2026-12-20",
        "temporal_coverage": "2025-12/2026-11",
        "tags": ["toyota-corolla-hybrid", "spalanie-hybrydy", "autostrada", "mytoyota-csv"],
        "pl": {
            "slug": "spalanie-toyota-corolla-hybrid-autostrada-120-vs-140",
            "tag": "Trasy i autostrada",
            "read_time": "6 min czytania",
            "sample_label": "Dane z jazdy: <strong>Toyota Corolla Hybrid Kombi 2024 · 31 szybkich tras (4 884 km)</strong>",
            "seo_title": "Spalanie Toyota Corolla Hybrid na autostradzie — MyAutoStats",
            "title": "Spalanie Toyota Corolla Hybrid (2024 kombi) w trasie i na autostradzie: analiza 4 883 km logów MyToyota CSV",
            "meta_desc": "Realne spalanie Corolli Hybrid na trasach S i autostradach (31 tras, 4 884 km): od 4,7 l spokojnie po 5,5–6,3 l przy szybkiej jeździe.",
            "lead": "„Hybryda jest super w mieście, ale na autostradzie pali jak smok” — ten komentarz pojawia się pod każdym wpisem o Toyocie. Sprawdziłem 31 dłuższych, szybkich tras z mojego roku jazdy Corollą Hybrid kombi (prawie 4 900 km). Latem przy spokojnym tempie wychodziło 4,69 l/100 km, w typowej jeździe ekspresowej 5,27 l, a na najszybszych odcinkach 5,54 l — za to zimą, przy pełnym aucie i wietrze, potrafiło podskoczyć do 6,2–6,3 l/100 km.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Spokojna trasa (70–90 km/h śr.)</span>
    <span class="rkpi-val" style="color:var(--grn)">4,69 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">8 letnich tras · wyniki 4,1–5,3 l</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Ekspresówka (90–105 km/h śr.)</span>
    <span class="rkpi-val" style="color:var(--accent)">5,27 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">13 letnich tras · wyniki 4,8–5,9 l</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Szybka autostrada (105–114 śr.)</span>
    <span class="rkpi-val" style="color:var(--gold)">5,54 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">3 letnie trasy* · wyniki 5,2–5,9 l</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Różnica: szybciej latem</span>
    <span class="rkpi-val" style="color:var(--tx)">+0,27 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">mniej niż potrafi dołożyć wiatr</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Co naprawdę pokazało 31 szybkich tras (4 884 km)</div>
  <ul>
    <li><strong>Latem spalanie rośnie stopniowo, bez dramatycznego skoku:</strong> na 24 letnich trasach (maj–wrzesień) średnia rosła od <strong>4,69 l/100 km</strong> przy spokojnym tempie (70–90 km/h średniej z całej trasy), przez <strong>5,27 l/100 km</strong> na typowej ekspresówce (90–105 km/h), do <strong>5,54 l/100 km</strong> na najszybszych przelotach (105–114 km/h).</li>
    <li><strong>Wiatr, deszcz i pełny bagażnik zmieniają więcej niż sama prędkość:</strong> dwie letnie trasy w tym samym szybkim tempie potrafiły się różnić o ponad litr (od 4,8 do 5,9 l/100 km). Czasem szybsza jazda z wiatrem spala mniej niż wolniejsza pod wiatr.</li>
    <li><strong>Zima dokłada w trasie wyraźnie więcej:</strong> wystarczyło dorzucić jeden grudniowy powrót ze świąt (6,3 l/100 km), żeby średnia najszybszej grupy skoczyła z 5,54 na 5,68 l/100 km. W chłodnych miesiącach miałem co prawda tylko 5 szybkich tras, ale ich średnia wyniosła <strong>5,86 l/100 km</strong> wobec <strong>5,34 l</strong> latem.</li>
    <li><strong>Ważna uwaga o prędkości:</strong> aplikacja liczy średnią z całej trasy (razem z wyjazdem z miasta i zjazdami), a nie ustawienie tempomatu. W praktyce średnia 90–105 km/h oznacza u mnie zwykle ok. 110–125 km/h na liczniku, a 105–114 km/h to szybsza jazda autostradowa ok. 125–140 km/h.</li>
  </ul>
</div>

<h2>1. Ile pali hybryda w trasie latem? (3 przedziały tempa)</h2>
<p>Żeby nie mieszać wpływu prędkości z zimowym mrozem i oponami zimowymi, w głównej tabeli zostawiłem tylko ciepłe miesiące (maj–wrzesień, 24 trasy o długości co najmniej 20 km). Obok średniej pokazuję też najniższy i najwyższy wynik w każdej grupie — bo to najlepiej pokazuje, jak bardzo potrafi się wahać pojedynczy wyjazd:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Średnia prędkość z całej trasy</th>
        <th class="num">Liczba tras</th>
        <th class="num">Łączny dystans</th>
        <th class="num">Średnie spalanie</th>
        <th class="num">Rozpiętość (od–do)</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>70–90 km/h</strong> <small style="color:var(--mu)">(spokojna trasa / krajówki + S)</small></td>
        <td class="num">8</td>
        <td class="num">989 km</td>
        <td class="num"><span class="tbl-pill good">4,69 l/100 km</span></td>
        <td class="num">4,1–5,3 l</td>
      </tr>
      <tr>
        <td><strong>90–105 km/h</strong> <small style="color:var(--mu)">(typowe tempo ekspresowe)</small></td>
        <td class="num">13</td>
        <td class="num">2 373 km</td>
        <td class="num"><span class="tbl-pill mid">5,27 l/100 km</span></td>
        <td class="num">4,8–5,9 l</td>
      </tr>
      <tr class="row-warn">
        <td><strong>105–114 km/h</strong> <small style="color:var(--mu)">(szybka autostrada — tylko 3 trasy*)</small></td>
        <td class="num">3</td>
        <td class="num">709 km</td>
        <td class="num"><span class="tbl-pill mid">5,54 l/100 km</span></td>
        <td class="num">5,2–5,9 l</td>
      </tr>
    </tbody>
  </table>
</div>

<div class="data-box">
  <div class="data-box-title">Letnie trasy (maj–wrzesień): średnie spalanie według tempa jazdy</div>
  <div class="data-bars">
    <div class="data-bar-row">
      <span class="data-bar-lbl">70–90 km/h (8 tras)</span>
      <div class="data-bar-track"><div class="data-bar-fill good" style="width:74%"></div></div>
      <span class="data-bar-val">4,69 l/100</span>
    </div>
    <div class="data-bar-row">
      <span class="data-bar-lbl">90–105 km/h (13 tras)</span>
      <div class="data-bar-track"><div class="data-bar-fill mid" style="width:84%"></div></div>
      <span class="data-bar-val">5,27 l/100</span>
    </div>
    <div class="data-bar-row">
      <span class="data-bar-lbl">105–114 km/h (3 trasy*)</span>
      <div class="data-bar-track"><div class="data-bar-fill warn" style="width:88%"></div></div>
      <span class="data-bar-val">5,54 l/100</span>
    </div>
  </div>
</div>

<p>Gdyby do tych samych grup dorzucić również trasy z chłodnej połowy roku (wszystkie 31 przejazdów razem), średnie wynoszą odpowiednio <strong>4,69</strong>, <strong>5,36</strong> i <strong>5,68 l/100 km</strong>. Widać jak na dłoni, że jeden zimowy przejazd za 6,3 l potrafi podciągnąć średnią małej grupy o ponad 0,14 l/100 km.</p>

<h2>2. Sześć prawdziwych tras: ile zmienia pogoda, wiatr i zima?</h2>
<p>Poniższe przykłady z mojego dziennika pokazują dwie rzeczy naraz. Po pierwsze: jak duży wpływ mają warunki dnia (3 czerwca przy wyższej średniej 113,8 km/h spaliłem 5,4 l, a 4 września przy wolniejszej 108,8 km/h już 5,9 l). Po drugie: jak mocno podskakuje spalanie w grudniowej trasie świątecznej z pełnym autem:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Data przejazdu</th>
        <th>Pora roku</th>
        <th class="num">Dystans</th>
        <th class="num">Czas jazdy</th>
        <th class="num">Śr. prędkość</th>
        <th class="num">Spalanie (komp.)</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>16.07.2026</strong> <small style="color:var(--mu)">(najdłuższy odcinek)</small></td>
        <td>Lato</td>
        <td class="num">374 km</td>
        <td class="num">4 godz. 03 min</td>
        <td class="num">92,6 km/h</td>
        <td class="num"><span class="tbl-pill good">5,0 l/100 km</span></td>
      </tr>
      <tr class="row-best">
        <td><strong>02.06.2026</strong></td>
        <td>Lato</td>
        <td class="num">162 km</td>
        <td class="num">1 godz. 32 min</td>
        <td class="num">106,2 km/h</td>
        <td class="num"><span class="tbl-pill good">5,2 l/100 km</span></td>
      </tr>
      <tr>
        <td><strong>03.06.2026</strong> <small style="color:var(--mu)">(najszybsza trasa)</small></td>
        <td>Lato</td>
        <td class="num">286 km</td>
        <td class="num">2 godz. 31 min</td>
        <td class="num"><strong>113,8 km/h</strong></td>
        <td class="num"><span class="tbl-pill mid">5,4 l/100 km</span></td>
      </tr>
      <tr>
        <td><strong>04.09.2026</strong> <small style="color:var(--mu)">(wpływ warunków / wiatru)</small></td>
        <td>Lato</td>
        <td class="num">260 km</td>
        <td class="num">2 godz. 23 min</td>
        <td class="num">108,8 km/h</td>
        <td class="num"><span class="tbl-pill mid">5,9 l/100 km</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>25.12.2025</strong> <small style="color:var(--mu)">(wyjazd świąteczny)</small></td>
        <td>Zima</td>
        <td class="num">186 km</td>
        <td class="num">1 godz. 47 min</td>
        <td class="num">104,3 km/h</td>
        <td class="num"><span class="tbl-pill bad">6,2 l/100 km</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>25.12.2025</strong> <small style="color:var(--mu)">(powrót świąteczny)</small></td>
        <td>Zima</td>
        <td class="num">160 km</td>
        <td class="num">1 godz. 29 min</td>
        <td class="num">107,5 km/h</td>
        <td class="num"><span class="tbl-pill bad">6,3 l/100 km</span></td>
      </tr>
    </tbody>
  </table>
</div>

<p>W chłodnych miesiącach (grudzień–kwiecień) 5 szybkich tras powyżej 90 km/h dało średnio <strong>5,86 l/100 km</strong> wobec <strong>5,34 l/100 km</strong> w ciepłym sezonie (16 tras). Nakłada się tu kilka naturalnych czynników: zimne, gęstsze powietrze, opony zimowe, ogrzewanie wnętrza i cięższy, świąteczny bagaż.</p>

<h2>3. Ile czasu i paliwa dzieli spokojną ekspresówkę od szybszej autostrady?</h2>
<p>Przeliczmy moje letnie średnie (5,27 l przy średniej 95 km/h kontra 5,54 l przy średniej 110 km/h) na typową wakacyjną trasę o długości <strong>300 km</strong>:</p>
<ul>
  <li><strong>Spokojniejsza jazda (średnia 95 km/h):</strong> ok. <strong>3 godz. 09 min</strong> i ok. <strong>15,8 litra paliwa</strong> według komputera.</li>
  <li><strong>Szybsza jazda (średnia 110 km/h):</strong> ok. <strong>2 godz. 43 min</strong> (czyli <strong>26 minut szybciej</strong>) i ok. <strong>16,6 litra paliwa</strong> — różnica to raptem ok. <strong>0,8 litra</strong> (czyli ok. 5 zł na 300 km, choć przy zaledwie 3 takich trasach to raczej orientacyjny rząd wielkości).</li>
</ul>
<p>Pełny obraz spalania od korków w mieście po ekspresówki pokazałem w <a href="../przy-jakiej-predkosci-hybryda-pali-najmniej-krzywa-u-csv/">artykule o krzywej U prędkości</a>, a wpływ tras na całoroczny budżet w <a href="../roczny-koszt-paliwa-toyota-corolla-hybrid-10-tys-km/">rocznym rachunku za paliwo</a>.</p>

<h2>4. Na co brać poprawkę przy czytaniu tych liczb?</h2>
<div class="method-box">
  <div class="method-box-title">Dla dociekliwych: metodologia i uczciwe zastrzeżenia</div>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><strong>Średnia z całej trasy to nie stały tempomat:</strong> plik MyToyota CSV (Toyota Corolla Hybrid Kombi 2024, 01.12.2025 – 27.11.2026, 31 tras o długości co najmniej 20 km i średniej od 70 km/h) zapisuje czas od uruchomienia do zgaszenia auta, a nie ustawienie tempomatu. Ta sama średnia 95 km/h może wyjść ze spokojnej jazdy 110 km/h bez przeszkód albo ze 130 km/h przerywanych robotami drogowymi.</li>
    <li><strong>Mała liczba najszybszych i zimowych tras:</strong> grupa 105–114 km/h to tylko 3 trasy latem i 1 zimą, a wszystkie 5 chłodnych tras powyżej 90 km/h pochodzi z dwóch wyjazdów świątecznych (25.12 i 05.04). Średnie są ważone dystansem (łączne paliwo podzielone przez łączne kilometry); odchylenie standardowe w letnich grupach wynosiło 0,33–0,38 l/100 km.</li>
    <li><strong>Odczyt z komputera i brak danych o wietrze:</strong> komputer pokładowy bywa o kilka procent łagodniejszy niż dystrybutor (do planowania wydatków warto doliczyć ok. +5%). Plik nie zapisuje też wiatru, deszczu ani obciążenia auta — stąd nawet ponad litr różnicy między podobnymi trasami.</li>
  </ul>
</div>
<p>Zobacz też, jak częste trasy zmieniają opłacalność zakupu w <a href="../hybryda-czy-benzyna-realne-koszty-paliwa-punkt-zwrotu/">porównaniu hybryda vs benzyna z kalkulatorem zwrotu</a> oraz ile paliwo rośnie zimą w <a href="../spalanie-hybrydy-zima-vs-lato/">raporcie zima vs lato</a>.</p>
""",
            "faq": [
                {
                    "q": "Ile naprawdę pali Toyota Corolla Hybrid 2024 kombi w trasie latem?",
                    "a": "Na moich 24 letnich trasach (od 20 km w górę) komputer pokładowy pokazywał średnio 4,69 l/100 km przy spokojnym tempie (70–90 km/h średniej z trasy), 5,27 l/100 km na typowej ekspresówce (90–105 km/h) i 5,54 l/100 km przy najszybszej jeździe (105–114 km/h). Pojedyncze trasy wahały się jednak od 4,8 do 5,9 l w zależności od wiatru i obciążenia."
                },
                {
                    "q": "Dlaczego nie podajesz sztywnych wyników „przy tempomacie 120 i 140 km/h”?",
                    "a": "Aplikacja MyToyota zapisuje czas całej podróży od uruchomienia do zgaszenia auta, a nie ustawienie tempomatu. Dlatego uczciwiej jest podawać realną średnią prędkość z całej trasy — w praktyce średnia 90–105 km/h odpowiada u mnie zwykle tempu ok. 110–125 km/h na drodze szybkiego ruchu, a 105–114 km/h szybszej jeździe autostradowej."
                },
                {
                    "q": "Czy spalanie z aplikacji MyToyota zgadza się co do kropli z dystrybutorem?",
                    "a": "Zwykle komputer pokładowy jest o kilka procent łagodniejszy niż tankowanie pod korek, więc do budżetu warto doliczyć ok. 5% zapasu. Do porównywania tras i prędkości w tym samym aucie dane z aplikacji sprawdzają się jednak znakomicie."
                }
            ]
        },
        "en": {
            "slug": "toyota-corolla-hybrid-highway-fuel-consumption-120-vs-140",
            "tag": "Highway Driving",
            "read_time": "6 min read",
            "sample_label": "Driving Data: <strong>2024 Toyota Corolla Hybrid Wagon · 31 fast trips (4,884 km)</strong>",
            "seo_title": "Toyota Corolla Hybrid Highway Fuel Economy — MyAutoStats",
            "title": "Toyota Corolla Hybrid (2024 Touring Sports) Highway Fuel Consumption: 70–114 km/h Door-to-Door Analysis (4,883 km CSV)",
            "meta_desc": "Toyota Corolla Hybrid highway MPG over 31 fast trips (4,884 km): from 4.7 l cruising calmly to 5.5–6.3 l at motorway speeds.",
            "lead": "“Hybrids are great in town, but terrible on the highway” pops up under almost every Toyota thread. I checked all 31 fast highway trips from my full year in a Corolla Hybrid wagon (nearly 4,900 km). In summer, calm cruising averaged 4.69 l/100 km, normal expressway runs 5.27 l, and the fastest trips 5.54 l — while winter holiday runs with a loaded car climbed to 6.2–6.3 l/100 km.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Calm Highway (70–90 avg)</span>
    <span class="rkpi-val" style="color:var(--grn)">4.69 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">8 summer trips · range 4.1–5.3 l</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Expressway (90–105 avg)</span>
    <span class="rkpi-val" style="color:var(--accent)">5.27 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">13 summer trips · range 4.8–5.9 l</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Fast Motorway (105–114 avg)</span>
    <span class="rkpi-val" style="color:var(--gold)">5.54 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">3 summer trips* · range 5.2–5.9 l</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Summer Speed Step-Up</span>
    <span class="rkpi-val" style="color:var(--tx)">+0.27 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">smaller than wind/weather swings</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">What 31 Fast Trips (4,884 km) Actually Showed</div>
  <ul>
    <li><strong>In summer, fuel use climbs gradually rather than falling off a cliff:</strong> across 24 warm-weather runs (May–Sep), averages rose from <strong>4.69 l/100 km</strong> at a calm pace (70–90 km/h trip average), to <strong>5.27 l/100 km</strong> on typical expressway drives (90–105 km/h), and <strong>5.54 l/100 km</strong> on the fastest motorway runs (105–114 km/h).</li>
    <li><strong>Wind, rain, and luggage often matter more than a small speed bump:</strong> individual summer runs at similar speeds varied by over a full liter (4.8 to 5.9 l/100 km). A faster drive with a tailwind can easily burn less than a slower drive into a headwind.</li>
    <li><strong>Winter pushes highway fuel up noticeably:</strong> adding just one December holiday drive (6.3 l/100 km) pulls the fastest bucket from 5.54 up to 5.68 l/100 km. Across my 5 cool-season runs above 90 km/h, the average was <strong>5.86 l/100 km</strong> versus <strong>5.34 l</strong> in summer.</li>
    <li><strong>Quick note on speed:</strong> the car logs average speed for the entire trip (including city exits and slowdowns), not cruise-control set speed. In practice, a 90–105 km/h trip average usually reflects ~110–125 km/h expressway cruising, while 105–114 km/h reflects faster ~125–140 km/h motorway cruising.</li>
  </ul>
</div>

<h2>1. Summer Highway Fuel Use Across 3 Pace Brackets</h2>
<p>To keep winter weather from distorting the speed picture, the main table covers only warm months (May–Sep, 24 journeys of 20 km or more). Alongside each average, I show the lowest and highest single trip in that group so you can see how wide real-world variation gets:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Trip Average Speed</th>
        <th class="num">Trips</th>
        <th class="num">Total Distance</th>
        <th class="num">Average Fuel</th>
        <th class="num">Trip Range (Low–High)</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>70–90 km/h</strong> <small style="color:var(--mu)">(calm highway / mixed)</small></td>
        <td class="num">8</td>
        <td class="num">989 km</td>
        <td class="num"><span class="tbl-pill good">4.69 l/100 km</span></td>
        <td class="num">4.1–5.3 l</td>
      </tr>
      <tr>
        <td><strong>90–105 km/h</strong> <small style="color:var(--mu)">(typical expressway pace)</small></td>
        <td class="num">13</td>
        <td class="num">2,373 km</td>
        <td class="num"><span class="tbl-pill mid">5.27 l/100 km</span></td>
        <td class="num">4.8–5.9 l</td>
      </tr>
      <tr class="row-warn">
        <td><strong>105–114 km/h</strong> <small style="color:var(--mu)">(fast motorway — only 3 trips*)</small></td>
        <td class="num">3</td>
        <td class="num">709 km</td>
        <td class="num"><span class="tbl-pill mid">5.54 l/100 km</span></td>
        <td class="num">5.2–5.9 l</td>
      </tr>
    </tbody>
  </table>
</div>

<div class="data-box">
  <div class="data-box-title">Summer highway trips (May–Sep): average fuel use by pace</div>
  <div class="data-bars">
    <div class="data-bar-row">
      <span class="data-bar-lbl">70–90 km/h (8 trips)</span>
      <div class="data-bar-track"><div class="data-bar-fill good" style="width:74%"></div></div>
      <span class="data-bar-val">4.69 l/100</span>
    </div>
    <div class="data-bar-row">
      <span class="data-bar-lbl">90–105 km/h (13 trips)</span>
      <div class="data-bar-track"><div class="data-bar-fill mid" style="width:84%"></div></div>
      <span class="data-bar-val">5.27 l/100</span>
    </div>
    <div class="data-bar-row">
      <span class="data-bar-lbl">105–114 km/h (3 trips*)</span>
      <div class="data-bar-track"><div class="data-bar-fill warn" style="width:88%"></div></div>
      <span class="data-bar-val">5.54 l/100</span>
    </div>
  </div>
</div>

<p>If you pool all 12 months together (all 31 trips), those three averages become <strong>4.69</strong>, <strong>5.36</strong>, and <strong>5.68 l/100 km</strong> — showing how a single winter trip at 6.3 l can pull a small speed group up by 0.14 l/100 km.</p>

<h2>2. Six Real Journeys: How Much Do Wind, Weather, and Winter Change?</h2>
<p>These six drives show both sides of highway reality: how much conditions swing summer numbers (June 3 averaged a faster 113.8 km/h at 5.4 l, while Sep 4 averaged 108.8 km/h at 5.9 l), and how clearly winter holiday travel pushes consumption higher:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Trip Date</th>
        <th>Season</th>
        <th class="num">Distance</th>
        <th class="num">Drive Time</th>
        <th class="num">Avg Speed</th>
        <th class="num">Fuel (Comp.)</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-best">
        <td><strong>2026-07-16</strong> <small style="color:var(--mu)">(longest run)</small></td>
        <td>Summer</td>
        <td class="num">374 km</td>
        <td class="num">4 hr 03 min</td>
        <td class="num">92.6 km/h</td>
        <td class="num"><span class="tbl-pill good">5.0 l/100 km</span></td>
      </tr>
      <tr class="row-best">
        <td><strong>2026-06-02</strong></td>
        <td>Summer</td>
        <td class="num">162 km</td>
        <td class="num">1 hr 32 min</td>
        <td class="num">106.2 km/h</td>
        <td class="num"><span class="tbl-pill good">5.2 l/100 km</span></td>
      </tr>
      <tr>
        <td><strong>2026-06-03</strong> <small style="color:var(--mu)">(fastest run)</small></td>
        <td>Summer</td>
        <td class="num">286 km</td>
        <td class="num">2 hr 31 min</td>
        <td class="num"><strong>113.8 km/h</strong></td>
        <td class="num"><span class="tbl-pill mid">5.4 l/100 km</span></td>
      </tr>
      <tr>
        <td><strong>2026-09-04</strong> <small style="color:var(--mu)">(wind / load effect)</small></td>
        <td>Summer</td>
        <td class="num">260 km</td>
        <td class="num">2 hr 23 min</td>
        <td class="num">108.8 km/h</td>
        <td class="num"><span class="tbl-pill mid">5.9 l/100 km</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>2025-12-25</strong> <small style="color:var(--mu)">(holiday outbound)</small></td>
        <td>Winter</td>
        <td class="num">186 km</td>
        <td class="num">1 hr 47 min</td>
        <td class="num">104.3 km/h</td>
        <td class="num"><span class="tbl-pill bad">6.2 l/100 km</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>2025-12-25</strong> <small style="color:var(--mu)">(holiday return)</small></td>
        <td>Winter</td>
        <td class="num">160 km</td>
        <td class="num">1 hr 29 min</td>
        <td class="num">107.5 km/h</td>
        <td class="num"><span class="tbl-pill bad">6.3 l/100 km</span></td>
      </tr>
    </tbody>
  </table>
</div>

<p>Across the cool months (Dec–Apr), my 5 fast runs above 90 km/h averaged <strong>5.86 l/100 km</strong> compared to <strong>5.34 l/100 km</strong> across 16 summer runs. Cold denser air, winter tires, cabin heating, and heavier holiday luggage all add up at once.</p>

<h2>3. Time vs. Fuel on a Typical 300 km Summer Road Trip</h2>
<p>Turning my summer averages (5.27 l at 95 km/h average vs. 5.54 l at 110 km/h average) into a <strong>300 km</strong> trip gives a simple rule of thumb:</p>
<ul>
  <li><strong>Relaxed expressway pace (95 km/h average):</strong> about <strong>3 hr 09 min</strong> and <strong>15.8 liters</strong> on the trip computer.</li>
  <li><strong>Faster motorway pace (110 km/h average):</strong> about <strong>2 hr 43 min</strong> (<strong>26 minutes faster</strong>) and <strong>16.6 liters</strong> — roughly <strong>0.8 liters</strong> extra over 300 km (just keep in mind that the faster group has only 3 summer runs, so treat this as a rough guide).</li>
</ul>
<p>For the full speed spectrum from city traffic up to motorways, see my <a href="../what-speed-gives-best-hybrid-fuel-economy-u-curve-csv/">speed U-curve study</a> and the <a href="../toyota-corolla-hybrid-annual-fuel-cost-10000-km/">annual fuel cost breakdown</a>.</p>

<h2>4. What to Keep in Mind When Reading These Numbers</h2>
<div class="method-box">
  <div class="method-box-title">For the curious: methodology &amp; honest caveats</div>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><strong>Trip average speed ≠ constant cruise control:</strong> this dataset covers all 31 journeys of at least 20 km and 70+ km/h average speed from my 12-month MyToyota CSV (2024 Corolla Hybrid Touring Sports, Dec 2025 – Nov 2026). The same 95 km/h average can come from steady 110 km/h cruising or from 130 km/h stretches interrupted by roadworks and city exits.</li>
    <li><strong>Small counts in the fastest and winter groups:</strong> the 105–114 km/h group has only 3 summer trips and 1 winter trip, and all 5 cool-season runs above 90 km/h came from two holiday travel dates (Dec 25 and Apr 5). Averages are distance-weighted (total fuel ÷ total distance); sample standard deviation across summer groups was 0.33–0.38 l/100 km.</li>
    <li><strong>Trip computer vs. fuel pump, and unlogged weather:</strong> dashboard readings typically sit a few percent below real pump fills (add ~5% when budgeting). Wind, rain, elevation, and passenger load are not recorded in the CSV, which explains why similar trips can differ by over a full liter.</li>
  </ul>
</div>
<p>See how highway mileage changes hybrid payback in my <a href="../hybrid-vs-gas-real-fuel-cost-break-even/">hybrid vs. gas break-even study &amp; calculator</a>, and compare seasonal shifts in the <a href="../hybrid-winter-vs-summer-fuel-consumption/">18-month winter vs. summer report</a>.</p>
""",
            "faq": [
                {
                    "q": "What was the summer highway fuel consumption of the 2024 Toyota Corolla Hybrid wagon?",
                    "a": "Across 24 summer trips (20 km+), the trip computer averaged 4.69 l/100 km at a calm 70–90 km/h trip average, 5.27 l/100 km at typical expressway speeds (90–105 km/h), and 5.54 l/100 km on the fastest motorway drives (105–114 km/h). Individual runs ranged from 4.8 to 5.9 l depending on wind and load."
                },
                {
                    "q": "Why doesn't this study list exact “120 vs. 140 km/h cruise control” figures?",
                    "a": "The MyToyota app logs total start-to-stop trip time rather than cruise-control set speed. Reporting actual trip average speed is more honest — in everyday driving, a 90–105 km/h average typically corresponds to ~110–125 km/h expressway cruising, and 105–114 km/h to faster motorway runs."
                },
                {
                    "q": "Do MyToyota app fuel figures match pump fill-ups exactly?",
                    "a": "Dashboard computers usually read a few percent lower than brim-to-brim fills, so adding ~5% is sensible when budgeting. For comparing speeds and seasons on the same car, however, the app logs are very consistent."
                }
            ]
        }
    },
    {
        "id": "hybrid-winter-vs-summer",
        "is_csv_study": True,
        "published": "2026-11-24",
        "updated": "2026-12-20",
        "tags": ["toyota-corolla-hybrid", "spalanie-hybrydy", "zima", "mytoyota-csv"],
        "pl": {
            "slug": "spalanie-hybrydy-zima-vs-lato",
            "tag": "Zima vs lato",
            "read_time": "6 min czytania",
            "sample_label": "Dane z jazdy: <strong>Toyota Corolla Hybrid Kombi 2024 · 18 miesięcy jazdy (714 tras, 16 171 km)</strong>",
            "seo_title": "Hybryda zimą vs latem: +16% spalania — MyAutoStats",
            "title": "Spalanie Toyota Corolla Hybrid (2024 kombi) zimą vs latem: +16,0% w sezonie chłodnym (18 miesięcy logów CSV)",
            "meta_desc": "18 miesięcy Corollą Hybrid (16 171 km): latem 4,8 l, chłodna połowa roku 5,7 l, środek zimy 5,9 l. Realna różnica zima vs lato.",
            "lead": "Katalogi podają jedną, ładną liczbę na cały rok. W prawdziwym życiu między lipcem a styczniem potrafi być prawie dwa litry różnicy. Zebrałem 18 miesięcy mojej jazdy Toyotą Corollą Hybrid kombi (714 tras i ponad 16 100 km), żeby sprawdzić, ile dokładnie dokłada polska zima — miesiąc po miesiącu i na krótkich oraz długich trasach.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Ciepłe miesiące (IV–X)</span>
    <span class="rkpi-val" style="color:var(--grn)">4,92 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">13 002 km · 539 tras</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Chłodne miesiące (XI–III)</span>
    <span class="rkpi-val" style="color:var(--gold)">5,71 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">3 169 km · +16,0% (+0,79 l)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Zima kontra oba lata</span>
    <span class="rkpi-val" style="color:var(--red)">+23,2%</span>
    <span class="rkpi-sub">5,93 vs 4,81 l/100 km</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Średnia z 18 miesięcy</span>
    <span class="rkpi-val" style="color:var(--accent)">5,08 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">16 171 km · 820,8 l (komp.)</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Najważniejsze wnioski z 18 miesięcy jazdy</div>
  <ul>
    <li><strong>Chłodna połowa roku (listopad–marzec) podniosła spalanie o 0,79 l/100 km (+16%):</strong> z <strong>4,92 l/100 km</strong> w ciepłych miesiącach (kwiecień–październik) do <strong>5,71 l/100 km</strong> w chłodnych.</li>
    <li><strong>Sama zima (grudzień–luty) to 5,93 l/100 km — o 23% więcej niż latem (4,81 l/100 km):</strong> dwa skrajne miesiące to mroźny styczeń 2026 (<strong>6,46 l/100 km</strong>) oraz ciepły sierpień 2025 (<strong>4,53 l/100 km</strong>).</li>
    <li><strong>Mróz najmocniej bije w krótkie podjazdy, a na długiej trasie prawie się wyrównuje:</strong> na odcinkach poniżej 2 km spalanie rośnie o <strong>+57,6%</strong> (z 7,67 do 12,09 l), na 2–5 km o <strong>+49,9%</strong> (z 5,95 do 8,91 l), a na trasach powyżej 50 km już tylko o <strong>+8,1%</strong> (z 4,93 do 5,34 l/100 km).</li>
  </ul>
</div>

<h2>1. Sześć pór roku obok siebie (czerwiec 2025 – listopad 2026)</h2>
<p>Moje dane obejmują dwa pełne lata letnie (2025 i 2026) oraz jedną zimę (2025/26). Po kolejnej zimie zaktualizuję tabelę o drugi sezon zimowy:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Pora roku</th>
        <th class="num">Trasy</th>
        <th class="num">Dystans (km)</th>
        <th class="num">Śr. długość</th>
        <th class="num">Paliwo (l)</th>
        <th class="num">Średnie spalanie</th>
        <th class="num">Wobec średniej (5,08)</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-hi">
        <td><strong>Lato 2025</strong> (VI–VIII)</td>
        <td class="num">154</td>
        <td class="num">3 252</td>
        <td class="num">21,1 km</td>
        <td class="num">153,4</td>
        <td class="num"><strong>4,72 l/100</strong></td>
        <td class="num"><span class="tbl-pill good">−7,1%</span></td>
      </tr>
      <tr>
        <td><strong>Jesień 2025</strong> (IX–XI)</td>
        <td class="num">131</td>
        <td class="num">2 953</td>
        <td class="num">22,5 km</td>
        <td class="num">153,8</td>
        <td class="num">5,21 l/100</td>
        <td class="num"><span class="tbl-pill mid">+2,6%</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>Zima 2025/26</strong> (XII–II)</td>
        <td class="num">96</td>
        <td class="num">1 659</td>
        <td class="num">17,3 km</td>
        <td class="num">98,4</td>
        <td class="num"><strong>5,93 l/100</strong></td>
        <td class="num"><span class="tbl-pill bad">+16,9%</span></td>
      </tr>
      <tr>
        <td><strong>Wiosna 2026</strong> (III–V)</td>
        <td class="num">117</td>
        <td class="num">1 784</td>
        <td class="num">15,3 km</td>
        <td class="num">91,4</td>
        <td class="num">5,12 l/100</td>
        <td class="num"><span class="tbl-pill mid">+0,9%</span></td>
      </tr>
      <tr class="row-hi">
        <td><strong>Lato 2026</strong> (VI–VIII)</td>
        <td class="num">130</td>
        <td class="num">4 086</td>
        <td class="num">31,4 km</td>
        <td class="num">199,8</td>
        <td class="num"><strong>4,89 l/100</strong></td>
        <td class="num"><span class="tbl-pill good">−3,6%</span></td>
      </tr>
      <tr>
        <td><strong>Jesień 2026</strong> (IX–11.XI)</td>
        <td class="num">86</td>
        <td class="num">2 438</td>
        <td class="num">28,3 km</td>
        <td class="num">123,9</td>
        <td class="num">5,08 l/100</td>
        <td class="num"><span class="tbl-pill mid">+0,1%</span></td>
      </tr>
      <tr class="row-total">
        <td>RAZEM (18 miesięcy)</td>
        <td class="num">714</td>
        <td class="num">16 171</td>
        <td class="num">22,6 km</td>
        <td class="num">820,8</td>
        <td class="num">5,08 l/100</td>
        <td class="num">baza (0,0%)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>2. Ciepłe kontra chłodne miesiące na trasach tej samej długości</h2>
<p>Zimą naturalnie robię krótsze wyjazdy (średnio 18,1 km wobec 24,1 km w ciepłej połowie roku). Żeby sprawdzić, ile dokłada sama pogoda, porównałem oba sezony na <strong>odcinkach tej samej długości</strong>:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Długość trasy</th>
        <th class="num">Ciepłe (IV–X)</th>
        <th class="num">Chłodne (XI–III)</th>
        <th class="num">Ile dokłada chłód?</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Poniżej 2 km</strong></td>
        <td class="num">7,67 l/100 <small>(105 tras)</small></td>
        <td class="num"><strong>12,09 l/100</strong> <small>(32 trasy)</small></td>
        <td class="num"><span class="tbl-pill bad">+4,42 l (+57,6%)</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>2–5 km</strong></td>
        <td class="num">5,95 l/100 <small>(152 trasy)</small></td>
        <td class="num"><strong>8,91 l/100</strong> <small>(46 tras)</small></td>
        <td class="num"><span class="tbl-pill bad">+2,97 l (+49,9%)</span></td>
      </tr>
      <tr>
        <td><strong>5–15 km</strong></td>
        <td class="num">4,92 l/100 <small>(150 tras)</small></td>
        <td class="num">6,15 l/100 <small>(61 tras)</small></td>
        <td class="num"><span class="tbl-pill mid">+1,23 l (+24,9%)</span></td>
      </tr>
      <tr>
        <td><strong>15–50 km</strong></td>
        <td class="num">4,30 l/100 <small>(59 tras)</small></td>
        <td class="num">5,17 l/100 <small>(19 tras)</small></td>
        <td class="num"><span class="tbl-pill mid">+0,87 l (+20,2%)</span></td>
      </tr>
      <tr class="row-hi">
        <td><strong>Powyżej 50 km</strong></td>
        <td class="num">4,93 l/100 <small>(73 trasy)</small></td>
        <td class="num">5,34 l/100 <small>(17 tras)</small></td>
        <td class="num"><span class="tbl-pill good">+0,40 l (+8,1%)</span></td>
      </tr>
    </tbody>
  </table>
</div>

<p>Wniosek jest prosty: chłód podnosi spalanie zawsze, ale im krótsza jazda, tym mocniej to widać. Poniżej 5 km zima dokłada aż połowę spalania, natomiast w trasie powyżej 50 km różnica kurczy się do zaledwie 0,4 litra na setkę (+8%).</p>

<h2>3. Miesiąc po miesiącu: wszystkie 18 miesięcy bez upiększania</h2>
<p>Zamiast pokazywać tylko lipiec i styczeń, wrzucam wykres i kompletną tabelę wszystkich 18 miesięcy — dobrze widać, jak spalanie rośnie jesienią (np. chłodny październik 2025: 5,35 l), osiąga szczyt w styczniu (6,46 l) i wraca poniżej 5 litrów wiosną:</p>

<div class="data-box">
  <div class="data-box-title">Sezonowa fala spalania: 18 miesięcy z rzędu (czerwiec 2025 – listopad 2026)</div>
  <svg viewBox="0 0 680 264" role="img" aria-label="Wykres liniowy spalania hybrydy przez 18 miesięcy: od najniższego 4,53 l w sierpniu 2025 do szczytu 6,46 l w styczniu 2026 i powrotu poniżej 5 l latem 2026" style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">
    <line x1="56" y1="18" x2="80" y2="18" stroke="var(--accent)" stroke-width="3"/>
    <text x="86" y="22" font-size="10.5" fill="var(--tx)">Spalanie w miesiącu (l/100 km)</text>
    <line x1="305" y1="18" x2="329" y2="18" stroke="var(--tx2)" stroke-width="1.5" stroke-dasharray="5 4"/>
    <text x="335" y="22" font-size="10.5" fill="var(--tx2)">Średnia 18 mies.: 5,08 l/100</text>
    <rect x="221" y="36" width="170" height="182" fill="var(--accent)" fill-opacity="0.08" rx="4"/>
    <text x="306" y="50" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--accent)">SEZON CHŁODNY (XI–III)</text>
    <line x1="54" y1="81" x2="658" y2="81" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="85" text-anchor="end" font-size="10" fill="var(--mu)">6,5</text>
    <line x1="54" y1="108" x2="658" y2="108" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="112" text-anchor="end" font-size="10" fill="var(--mu)">6,0</text>
    <line x1="54" y1="136" x2="658" y2="136" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="140" text-anchor="end" font-size="10" fill="var(--mu)">5,5</text>
    <line x1="54" y1="163" x2="658" y2="163" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="167" text-anchor="end" font-size="10" fill="var(--mu)">5,0</text>
    <line x1="54" y1="191" x2="658" y2="191" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="195" text-anchor="end" font-size="10" fill="var(--mu)">4,5</text>
    <line x1="54" y1="218" x2="658" y2="218" stroke="var(--brd-strong)"/>
    <text x="46" y="222" text-anchor="end" font-size="10" fill="var(--mu)">4,0</text>
    <text x="46" y="56" text-anchor="end" font-size="9.5" fill="var(--mu)">l/100</text>
    <line x1="54" y1="159" x2="658" y2="159" stroke="var(--tx2)" stroke-width="1.3" stroke-dasharray="5 4" opacity="0.7"/>
    <polyline fill="none" stroke="var(--accent)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="68,172 102,180 136,189 170,186 204,144 238,139 272,120 306,83 340,117 374,146 408,142 442,166 476,167 510,169 544,172 578,157 612,180 646,111"/>
    <circle cx="68" cy="172" r="3.5" fill="var(--grn)"/>
    <circle cx="102" cy="180" r="3.5" fill="var(--grn)"/>
    <circle cx="136" cy="189" r="5" fill="var(--grn)" stroke="var(--card)" stroke-width="1.5"/>
    <circle cx="170" cy="186" r="3.5" fill="var(--grn)"/>
    <circle cx="204" cy="144" r="3.5" fill="var(--accent)"/>
    <circle cx="238" cy="139" r="3.5" fill="var(--accent)"/>
    <circle cx="272" cy="120" r="4" fill="var(--accent)"/>
    <circle cx="306" cy="83" r="5.5" fill="var(--accent)" stroke="var(--card)" stroke-width="1.5"/>
    <circle cx="340" cy="117" r="4" fill="var(--accent)"/>
    <circle cx="374" cy="146" r="3.5" fill="var(--accent)"/>
    <circle cx="408" cy="142" r="3.5" fill="var(--accent)"/>
    <circle cx="442" cy="166" r="3.5" fill="var(--grn)"/>
    <circle cx="476" cy="167" r="3.5" fill="var(--grn)"/>
    <circle cx="510" cy="169" r="3.5" fill="var(--grn)"/>
    <circle cx="544" cy="172" r="4.5" fill="var(--grn)" stroke="var(--card)" stroke-width="1.5"/>
    <circle cx="578" cy="157" r="3.5" fill="var(--accent)"/>
    <circle cx="612" cy="180" r="4.5" fill="var(--grn)" stroke="var(--card)" stroke-width="1.5"/>
    <circle cx="646" cy="111" r="4.5" fill="var(--accent)" stroke="var(--card)" stroke-width="1.5"/>
    <text x="136" y="206" text-anchor="middle" font-size="11" font-weight="700" fill="var(--grn)">4,53</text>
    <text x="306" y="70" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--accent)">6,46</text>
    <text x="544" y="189" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">4,84</text>
    <text x="612" y="197" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">4,70</text>
    <text x="646" y="98" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accent)">5,94</text>
    <text x="68" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">VI</text>
    <text x="102" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">VII</text>
    <text x="136" y="235" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--grn)">VIII</text>
    <text x="170" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">IX</text>
    <text x="204" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">X</text>
    <text x="238" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">XI</text>
    <text x="272" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">XII</text>
    <text x="306" y="235" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--accent)">I</text>
    <text x="340" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">II</text>
    <text x="374" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">III</text>
    <text x="408" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">IV</text>
    <text x="442" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">V</text>
    <text x="476" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">VI</text>
    <text x="510" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">VII</text>
    <text x="544" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">VIII</text>
    <text x="578" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">IX</text>
    <text x="612" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">X</text>
    <text x="646" y="235" text-anchor="middle" font-size="9.5" fill="var(--mu)">XI*</text>
    <text x="170" y="253" text-anchor="middle" font-size="10" font-weight="700" fill="var(--tx2)">2025</text>
    <text x="476" y="253" text-anchor="middle" font-size="10" font-weight="700" fill="var(--tx2)">2026</text>
  </svg>
</div>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Miesiąc</th>
        <th class="num">Trasy</th>
        <th class="num">Dystans (km)</th>
        <th class="num">Śr. długość</th>
        <th class="num">Paliwo (l)</th>
        <th class="num">Spalanie</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>Czerwiec 2025</td><td class="num">34</td><td class="num">1 771</td><td class="num">52,1 km</td><td class="num">85,6</td><td class="num">4,84</td></tr>
      <tr><td>Lipiec 2025</td><td class="num">56</td><td class="num">453</td><td class="num">8,1 km</td><td class="num">21,3</td><td class="num">4,69</td></tr>
      <tr class="row-hi"><td><strong>Sierpień 2025</strong> (najniżej)</td><td class="num">64</td><td class="num">1 028</td><td class="num">16,1 km</td><td class="num">46,5</td><td class="num"><span class="tbl-pill good">4,53</span></td></tr>
      <tr><td>Wrzesień 2025</td><td class="num">36</td><td class="num">676</td><td class="num">18,8 km</td><td class="num">30,9</td><td class="num">4,58</td></tr>
      <tr><td>Październik 2025</td><td class="num">57</td><td class="num">1 069</td><td class="num">18,8 km</td><td class="num">57,3</td><td class="num">5,35</td></tr>
      <tr><td>Listopad 2025</td><td class="num">38</td><td class="num">1 207</td><td class="num">31,8 km</td><td class="num">65,7</td><td class="num">5,44</td></tr>
      <tr class="row-warn"><td>Grudzień 2025</td><td class="num">43</td><td class="num">939</td><td class="num">21,8 km</td><td class="num">54,3</td><td class="num">5,78</td></tr>
      <tr class="row-warn"><td><strong>Styczeń 2026</strong> (najwyżej)</td><td class="num">28</td><td class="num">341</td><td class="num">12,2 km</td><td class="num">22,1</td><td class="num"><span class="tbl-pill bad">6,46</span></td></tr>
      <tr class="row-warn"><td>Luty 2026</td><td class="num">25</td><td class="num">379</td><td class="num">15,1 km</td><td class="num">22,1</td><td class="num">5,83</td></tr>
      <tr><td>Marzec 2026</td><td class="num">24</td><td class="num">175</td><td class="num">7,3 km</td><td class="num">9,3</td><td class="num">5,31</td></tr>
      <tr><td>Kwiecień 2026</td><td class="num">33</td><td class="num">578</td><td class="num">17,5 km</td><td class="num">31,1</td><td class="num">5,38</td></tr>
      <tr><td>Maj 2026</td><td class="num">60</td><td class="num">1 031</td><td class="num">17,2 km</td><td class="num">51,0</td><td class="num">4,95</td></tr>
      <tr><td>Czerwiec 2026</td><td class="num">54</td><td class="num">1 488</td><td class="num">27,5 km</td><td class="num">73,2</td><td class="num">4,92</td></tr>
      <tr><td>Lipiec 2026</td><td class="num">37</td><td class="num">1 583</td><td class="num">42,8 km</td><td class="num">77,5</td><td class="num">4,90</td></tr>
      <tr><td>Sierpień 2026</td><td class="num">39</td><td class="num">1 015</td><td class="num">26,0 km</td><td class="num">49,1</td><td class="num">4,84</td></tr>
      <tr><td>Wrzesień 2026</td><td class="num">38</td><td class="num">1 890</td><td class="num">49,7 km</td><td class="num">96,6</td><td class="num">5,11</td></tr>
      <tr><td>Październik 2026</td><td class="num">31</td><td class="num">421</td><td class="num">13,6 km</td><td class="num">19,8</td><td class="num">4,70</td></tr>
      <tr><td>Listopad 2026 <small style="color:var(--mu)">(do 11.11)</small></td><td class="num">17</td><td class="num">127</td><td class="num">7,5 km</td><td class="num">7,6</td><td class="num">5,94</td></tr>
    </tbody>
  </table>
</div>

<h2>4. Dlaczego hybryda pali więcej zimą? Cztery proste powody</h2>
<p>To żadna usterka ani wada hybrydy — dokładnie te same prawa fizyki działają w każdym aucie, tylko w hybrydzie bardziej je widać na ekranie:</p>
<ol>
  <li><strong>Ogrzewanie kabiny i nagrzewanie silnika:</strong> bardzo oszczędny silnik hybrydy wytwarza mniej ciepła niż zwykła benzyna. Zimą komputer musi go więc częściej uruchamiać na postoju i w mieście, żeby w aucie było ciepło, a układ wydechowy osiągnął temperaturę roboczą.</li>
  <li><strong>Zimna bateria działa słabiej (jak telefon na mrozie):</strong> przy ujemnych temperaturach bateria hybrydowa wolniej się ładuje przy hamowaniu i oddaje mniej prądu, więc przez pierwsze kilometry silnik benzynowy częściej wyręcza elektryka.</li>
  <li><strong>Gęstsze zimne powietrze i zimowe opony:</strong> mroźne powietrze przy −5°C stawia o ok. 10% większy opór niż letnie przy +22°C. Do tego dochodzą miękkie opony zimowe i mokra lub zaśnieżona nawierzchnia.</li>
  <li><strong>Krótsze trasy zimą:</strong> w chłodnych miesiącach moja średnia trasa była o jedną czwartą krótsza (18,1 zamiast 24,1 km), więc poranne rozgrzewanie rozkładało się na mniej kilometrów.</li>
</ol>

<div class="signal-box">
  <div class="signal-box-title">Uwaga na pułapkę w Excelu: nie licz średniej funkcją =ŚREDNIA()</div>
  Gdybym w tych 714 trasach policzył zwykłą średnią z kolumny ze spalaniem, wyszłoby aż <strong>6,99 l/100 km</strong> — prawie 2 litry za dużo względem prawdziwego wyniku <strong>5,08 l/100 km</strong>! Excel traktuje wtedy 200-metrowy wyjazd z garażu (28 l/100 km) tak samo ważnie jak 200-kilometrową trasę (4,8 l/100 km). Prawdziwą średnią liczy się z sumy spalonego paliwa podzielonej przez sumę kilometrów — MyAutoStats robi to automatycznie.
</div>
<p>Jeśli chcesz zobaczyć zimę od bardzo praktycznej strony — dlaczego silnik włącza się na światłach i jak ustawiać ogrzewanie — zajrzyj do <a href="../hybryda-zima-ogrzewanie-silnik-na-postoju-spalanie-csv/">poradnika o hybrydzie zimą i ogrzewaniu</a> oraz do <a href="../krotkie-trasy-zimny-silnik-spalanie-hybrydy/">artykułu o krótkich trasach</a>.</p>

<h2>5. Na co warto brać poprawkę?</h2>
<div class="method-box">
  <div class="method-box-title">Dla dociekliwych: jak przygotowałem 18 miesięcy danych?</div>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><strong>Baza danych:</strong> trzy połączone eksporty MyToyota CSV z jednej Toyoty Corolli Hybrid Kombi 2024 w Polsce (01.06.2025 – 11.11.2026). Po usunięciu duplikatów (844 uruchomienia) i połączeniu krótkich przystanków do 10 minut wyszło 714 pełnych tras (16 170,8 km, 820,8 l wg komputera pokładowego, średnia ważona dystansem 5,08 l/100 km). W <a href="../spalanie-toyota-corolla-hybrid-autostrada-120-vs-140/">artykule o autostradach</a> nie sklejam przystanków, żeby tankowanie nie zaniżało średniej prędkości — stąd inna liczba tras w tym samym oknie czasu przy tych samych kilometrach.</li>
    <li><strong>Komputer vs dystrybutor:</strong> dane pochodzą z komputera pokładowego (zwykle o kilka procent niższe niż z tankowania pod korek), ale rzetelnie pokazują różnicę między porami roku.</li>
    <li><strong>Na razie jedna zima i podział kalendarzowy:</strong> aplikacja nie zapisuje temperatury na zewnątrz, a raport obejmuje na razie dwa lata (2025 i 2026) i jedną zimę (2025/26).</li>
  </ul>
</div>
<p>Ile te sezonowe wahania kosztują w złotówkach przez cały rok? Zobacz <a href="../roczny-koszt-paliwa-toyota-corolla-hybrid-10-tys-km/">roczny rachunek z 10 129 km</a> oraz <a href="../hybryda-czy-benzyna-realne-koszty-paliwa-punkt-zwrotu/">kalkulator opłacalności hybryda vs benzyna</a>.</p>
""",
            "faq": [
                {
                    "q": "O ile procent więcej pali hybryda zimą niż latem?",
                    "a": "Przez 18 miesięcy jazdy Corollą Hybrid (ponad 16 tys. km) chłodna połowa roku (listopad–marzec) podniosła spalanie o 16% (5,71 vs 4,92 l/100 km). Sama kalendarzowa zima (grudzień–luty: 5,93 l/100 km) była o 23,2% wyższa od średniej z obu sezonów letnich (4,81 l/100 km)."
                },
                {
                    "q": "Jak można ograniczyć zimowy wzrost spalania w hybrydzie?",
                    "a": "Największa dopłata zimowa pojawia się na krótkich trasach poniżej 5 km (+50–58%). W praktyce najlepiej pomaga łączenie krótkich sprawunków w jeden wyjazd, używanie podgrzewanych foteli i kierownicy zamiast maksymalnego nawiewu na starcie oraz sprawdzenie ciśnienia w oponach po spadku temperatury."
                },
                {
                    "q": "Jak sprawdzić różnicę między zimą a latem we własnym aucie?",
                    "a": "Wyeksportuj plik CSV z aplikacji MyToyota i wrzuć go do MyAutoStats — karta „Sezony” od razu pokaże Twoje realne spalanie w ciepłych i chłodnych miesiącach bezpośrednio w przeglądarce."
                }
            ]
        },
        "en": {
            "slug": "hybrid-winter-vs-summer-fuel-consumption",
            "tag": "Winter vs. Summer",
            "read_time": "6 min read",
            "sample_label": "Driving Data: <strong>2024 Toyota Corolla Hybrid Wagon · 18 months of driving (714 trips, 16,171 km)</strong>",
            "seo_title": "Hybrid Winter vs. Summer MPG (+16%) — MyAutoStats",
            "title": "Toyota Corolla Hybrid (2024 Touring Sports) Winter vs. Summer Fuel Consumption: +16.0% Cold-Season Increase (18 Months of CSV Logs)",
            "meta_desc": "18 months in a Corolla Hybrid (16,171 km): 4.8 l in summer, 5.7 l cool half, 5.9 l mid-winter — real winter vs. summer MPG gap.",
            "lead": "Brochures publish one tidy year-round number. In real life, January and August can sit nearly two full liters apart. I tracked 18 consecutive months of driving my Toyota Corolla Hybrid wagon (714 journeys, over 16,100 km) to see how much winter actually adds — month by month, on both short errands and highway trips.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Warm Months (Apr–Oct)</span>
    <span class="rkpi-val" style="color:var(--grn)">4.92 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">13,002 km · 539 trips</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Cool Months (Nov–Mar)</span>
    <span class="rkpi-val" style="color:var(--gold)">5.71 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">3,169 km · +16.0% (+0.79 l)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Winter vs. Both Summers</span>
    <span class="rkpi-val" style="color:var(--red)">+23.2%</span>
    <span class="rkpi-sub">5.93 vs. 4.81 l/100 km</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">18-Month Average</span>
    <span class="rkpi-val" style="color:var(--accent)">5.08 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">16,171 km · 820.8 L (comp.)</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Headline Takeaways From 18 Months of Driving</div>
  <ul>
    <li><strong>The cool half of the year (Nov–Mar) added 0.79 l/100 km (+16%):</strong> rising from <strong>4.92 l/100 km</strong> in warm months (Apr–Oct) to <strong>5.71 l/100 km</strong> in cool months.</li>
    <li><strong>Peak winter (Dec–Feb) averaged 5.93 l/100 km — 23% higher than summer (4.81 l/100 km):</strong> the two extreme months were frosty January 2026 (<strong>6.46 l/100 km</strong>) and warm August 2025 (<strong>4.53 l/100 km</strong>).</li>
    <li><strong>Cold weather hits short errands hardest, while long trips barely flinch:</strong> trips under 2 km jumped <strong>+57.6%</strong> (7.67 to 12.09 l), 2–5 km jumped <strong>+49.9%</strong> (5.95 to 8.91 l), whereas long drives over 50 km rose just <strong>+8.1%</strong> (4.93 to 5.34 l/100 km).</li>
  </ul>
</div>

<h2>1. Six Seasons Side by Side (June 2025 – November 2026)</h2>
<p>This log spans two full summers (2025 and 2026) and one winter (2025/26). I plan to add a second winter once the 2026/27 season wraps up:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Season</th>
        <th class="num">Trips</th>
        <th class="num">Distance (km)</th>
        <th class="num">Avg Length</th>
        <th class="num">Fuel (L)</th>
        <th class="num">Average Fuel</th>
        <th class="num">Vs. Baseline (5.08)</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-hi">
        <td><strong>Summer 2025</strong> (Jun–Aug)</td>
        <td class="num">154</td>
        <td class="num">3,252</td>
        <td class="num">21.1 km</td>
        <td class="num">153.4</td>
        <td class="num"><strong>4.72 l/100</strong></td>
        <td class="num"><span class="tbl-pill good">−7.1%</span></td>
      </tr>
      <tr>
        <td><strong>Autumn 2025</strong> (Sep–Nov)</td>
        <td class="num">131</td>
        <td class="num">2,953</td>
        <td class="num">22.5 km</td>
        <td class="num">153.8</td>
        <td class="num">5.21 l/100</td>
        <td class="num"><span class="tbl-pill mid">+2.6%</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>Winter 2025/26</strong> (Dec–Feb)</td>
        <td class="num">96</td>
        <td class="num">1,659</td>
        <td class="num">17.3 km</td>
        <td class="num">98.4</td>
        <td class="num"><strong>5.93 l/100</strong></td>
        <td class="num"><span class="tbl-pill bad">+16.9%</span></td>
      </tr>
      <tr>
        <td><strong>Spring 2026</strong> (Mar–May)</td>
        <td class="num">117</td>
        <td class="num">1,784</td>
        <td class="num">15.3 km</td>
        <td class="num">91.4</td>
        <td class="num">5.12 l/100</td>
        <td class="num"><span class="tbl-pill mid">+0.9%</span></td>
      </tr>
      <tr class="row-hi">
        <td><strong>Summer 2026</strong> (Jun–Aug)</td>
        <td class="num">130</td>
        <td class="num">4,086</td>
        <td class="num">31.4 km</td>
        <td class="num">199.8</td>
        <td class="num"><strong>4.89 l/100</strong></td>
        <td class="num"><span class="tbl-pill good">−3.6%</span></td>
      </tr>
      <tr>
        <td><strong>Autumn 2026</strong> (Sep–Nov 11)</td>
        <td class="num">86</td>
        <td class="num">2,438</td>
        <td class="num">28.3 km</td>
        <td class="num">123.9</td>
        <td class="num">5.08 l/100</td>
        <td class="num"><span class="tbl-pill mid">+0.1%</span></td>
      </tr>
      <tr class="row-total">
        <td>TOTAL (18 months)</td>
        <td class="num">714</td>
        <td class="num">16,171</td>
        <td class="num">22.6 km</td>
        <td class="num">820.8</td>
        <td class="num">5.08 l/100</td>
        <td class="num">baseline (0.0%)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>2. Warm vs. Cool Months on Trips of the Same Length</h2>
<p>In winter my trips tend to be shorter (averaging 18.1 km vs. 24.1 km in warm months). To isolate weather from trip length, here is the seasonal gap inside <strong>matching trip distances</strong>:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Trip Distance</th>
        <th class="num">Warm (Apr–Oct)</th>
        <th class="num">Cool (Nov–Mar)</th>
        <th class="num">Cool-Weather Penalty</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Under 2 km</strong></td>
        <td class="num">7.67 l/100 <small>(105 trips)</small></td>
        <td class="num"><strong>12.09 l/100</strong> <small>(32 trips)</small></td>
        <td class="num"><span class="tbl-pill bad">+4.42 l (+57.6%)</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>2–5 km</strong></td>
        <td class="num">5.95 l/100 <small>(152 trips)</small></td>
        <td class="num"><strong>8.91 l/100</strong> <small>(46 trips)</small></td>
        <td class="num"><span class="tbl-pill bad">+2.97 l (+49.9%)</span></td>
      </tr>
      <tr>
        <td><strong>5–15 km</strong></td>
        <td class="num">4.92 l/100 <small>(150 trips)</small></td>
        <td class="num">6.15 l/100 <small>(61 trips)</small></td>
        <td class="num"><span class="tbl-pill mid">+1.23 l (+24.9%)</span></td>
      </tr>
      <tr>
        <td><strong>15–50 km</strong></td>
        <td class="num">4.30 l/100 <small>(59 trips)</small></td>
        <td class="num">5.17 l/100 <small>(19 trips)</small></td>
        <td class="num"><span class="tbl-pill mid">+0.87 l (+20.2%)</span></td>
      </tr>
      <tr class="row-hi">
        <td><strong>Over 50 km</strong></td>
        <td class="num">4.93 l/100 <small>(73 trips)</small></td>
        <td class="num">5.34 l/100 <small>(17 trips)</small></td>
        <td class="num"><span class="tbl-pill good">+0.40 l (+8.1%)</span></td>
      </tr>
    </tbody>
  </table>
</div>

<p>The pattern is crystal clear: cold weather lifts fuel burn across the board, but short errands take the brunt of it. Under 5 km, winter adds roughly half again to your fuel use; past 50 km, the gap shrinks to just 0.4 liters per 100 km (+8%).</p>

<h2>3. Month by Month: All 18 Months Without Cherry-Picking</h2>
<p>Instead of showing only July and January, here is the full 18-month curve and table — you can watch fuel use climb through autumn, peak in frosty January (6.46 l), and drop back below 5 liters in spring:</p>

<div class="data-box">
  <div class="data-box-title">Seasonal Fuel Wave: 18 Consecutive Months (June 2025 – November 2026)</div>
  <svg viewBox="0 0 680 264" role="img" aria-label="Line chart of monthly hybrid fuel consumption over 18 months: from a low of 4.53 l in August 2025 to a peak of 6.46 l in January 2026, returning below 5 l in summer 2026" style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">
    <line x1="56" y1="18" x2="80" y2="18" stroke="var(--accent)" stroke-width="3"/>
    <text x="86" y="22" font-size="10.5" fill="var(--tx)">Monthly fuel average (l/100 km)</text>
    <line x1="315" y1="18" x2="339" y2="18" stroke="var(--tx2)" stroke-width="1.5" stroke-dasharray="5 4"/>
    <text x="345" y="22" font-size="10.5" fill="var(--tx2)">18-month avg: 5.08 l/100</text>
    <rect x="221" y="36" width="170" height="182" fill="var(--accent)" fill-opacity="0.08" rx="4"/>
    <text x="306" y="50" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--accent)">COOL SEASON (NOV–MAR)</text>
    <line x1="54" y1="81" x2="658" y2="81" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="85" text-anchor="end" font-size="10" fill="var(--mu)">6.5</text>
    <line x1="54" y1="108" x2="658" y2="108" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="112" text-anchor="end" font-size="10" fill="var(--mu)">6.0</text>
    <line x1="54" y1="136" x2="658" y2="136" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="140" text-anchor="end" font-size="10" fill="var(--mu)">5.5</text>
    <line x1="54" y1="163" x2="658" y2="163" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="167" text-anchor="end" font-size="10" fill="var(--mu)">5.0</text>
    <line x1="54" y1="191" x2="658" y2="191" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="46" y="195" text-anchor="end" font-size="10" fill="var(--mu)">4.5</text>
    <line x1="54" y1="218" x2="658" y2="218" stroke="var(--brd-strong)"/>
    <text x="46" y="222" text-anchor="end" font-size="10" fill="var(--mu)">4.0</text>
    <text x="46" y="56" text-anchor="end" font-size="9.5" fill="var(--mu)">l/100</text>
    <line x1="54" y1="159" x2="658" y2="159" stroke="var(--tx2)" stroke-width="1.3" stroke-dasharray="5 4" opacity="0.7"/>
    <polyline fill="none" stroke="var(--accent)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" points="68,172 102,180 136,189 170,186 204,144 238,139 272,120 306,83 340,117 374,146 408,142 442,166 476,167 510,169 544,172 578,157 612,180 646,111"/>
    <circle cx="68" cy="172" r="3.5" fill="var(--grn)"/>
    <circle cx="102" cy="180" r="3.5" fill="var(--grn)"/>
    <circle cx="136" cy="189" r="5" fill="var(--grn)" stroke="var(--card)" stroke-width="1.5"/>
    <circle cx="170" cy="186" r="3.5" fill="var(--grn)"/>
    <circle cx="204" cy="144" r="3.5" fill="var(--accent)"/>
    <circle cx="238" cy="139" r="3.5" fill="var(--accent)"/>
    <circle cx="272" cy="120" r="4" fill="var(--accent)"/>
    <circle cx="306" cy="83" r="5.5" fill="var(--accent)" stroke="var(--card)" stroke-width="1.5"/>
    <circle cx="340" cy="117" r="4" fill="var(--accent)"/>
    <circle cx="374" cy="146" r="3.5" fill="var(--accent)"/>
    <circle cx="408" cy="142" r="3.5" fill="var(--accent)"/>
    <circle cx="442" cy="166" r="3.5" fill="var(--grn)"/>
    <circle cx="476" cy="167" r="3.5" fill="var(--grn)"/>
    <circle cx="510" cy="169" r="3.5" fill="var(--grn)"/>
    <circle cx="544" cy="172" r="4.5" fill="var(--grn)" stroke="var(--card)" stroke-width="1.5"/>
    <circle cx="578" cy="157" r="3.5" fill="var(--accent)"/>
    <circle cx="612" cy="180" r="4.5" fill="var(--grn)" stroke="var(--card)" stroke-width="1.5"/>
    <circle cx="646" cy="111" r="4.5" fill="var(--accent)" stroke="var(--card)" stroke-width="1.5"/>
    <text x="136" y="206" text-anchor="middle" font-size="11" font-weight="700" fill="var(--grn)">4.53</text>
    <text x="306" y="70" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--accent)">6.46</text>
    <text x="544" y="189" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">4.84</text>
    <text x="612" y="197" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">4.70</text>
    <text x="646" y="98" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accent)">5.94</text>
    <text x="68" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">Jun</text>
    <text x="102" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">Jul</text>
    <text x="136" y="235" text-anchor="middle" font-size="9" font-weight="700" fill="var(--grn)">Aug</text>
    <text x="170" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">Sep</text>
    <text x="204" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">Oct</text>
    <text x="238" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">Nov</text>
    <text x="272" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">Dec</text>
    <text x="306" y="235" text-anchor="middle" font-size="9" font-weight="700" fill="var(--accent)">Jan</text>
    <text x="340" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">Feb</text>
    <text x="374" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">Mar</text>
    <text x="408" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">Apr</text>
    <text x="442" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">May</text>
    <text x="476" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">Jun</text>
    <text x="510" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">Jul</text>
    <text x="544" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">Aug</text>
    <text x="578" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">Sep</text>
    <text x="612" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">Oct</text>
    <text x="646" y="235" text-anchor="middle" font-size="9" fill="var(--mu)">Nov*</text>
    <text x="170" y="253" text-anchor="middle" font-size="10" font-weight="700" fill="var(--tx2)">2025</text>
    <text x="476" y="253" text-anchor="middle" font-size="10" font-weight="700" fill="var(--tx2)">2026</text>
  </svg>
</div>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Month</th>
        <th class="num">Trips</th>
        <th class="num">Distance (km)</th>
        <th class="num">Avg Length</th>
        <th class="num">Fuel (L)</th>
        <th class="num">Average Fuel</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>June 2025</td><td class="num">34</td><td class="num">1,771</td><td class="num">52.1 km</td><td class="num">85.6</td><td class="num">4.84</td></tr>
      <tr><td>July 2025</td><td class="num">56</td><td class="num">453</td><td class="num">8.1 km</td><td class="num">21.3</td><td class="num">4.69</td></tr>
      <tr class="row-hi"><td><strong>August 2025</strong> (lowest)</td><td class="num">64</td><td class="num">1,028</td><td class="num">16.1 km</td><td class="num">46.5</td><td class="num"><span class="tbl-pill good">4.53</span></td></tr>
      <tr><td>September 2025</td><td class="num">36</td><td class="num">676</td><td class="num">18.8 km</td><td class="num">30.9</td><td class="num">4.58</td></tr>
      <tr><td>October 2025</td><td class="num">57</td><td class="num">1,069</td><td class="num">18.8 km</td><td class="num">57.3</td><td class="num">5.35</td></tr>
      <tr><td>November 2025</td><td class="num">38</td><td class="num">1,207</td><td class="num">31.8 km</td><td class="num">65.7</td><td class="num">5.44</td></tr>
      <tr class="row-warn"><td>December 2025</td><td class="num">43</td><td class="num">939</td><td class="num">21.8 km</td><td class="num">54.3</td><td class="num">5.78</td></tr>
      <tr class="row-warn"><td><strong>January 2026</strong> (highest)</td><td class="num">28</td><td class="num">341</td><td class="num">12.2 km</td><td class="num">22.1</td><td class="num"><span class="tbl-pill bad">6.46</span></td></tr>
      <tr class="row-warn"><td>February 2026</td><td class="num">25</td><td class="num">379</td><td class="num">15.1 km</td><td class="num">22.1</td><td class="num">5.83</td></tr>
      <tr><td>March 2026</td><td class="num">24</td><td class="num">175</td><td class="num">7.3 km</td><td class="num">9.3</td><td class="num">5.31</td></tr>
      <tr><td>April 2026</td><td class="num">33</td><td class="num">578</td><td class="num">17.5 km</td><td class="num">31.1</td><td class="num">5.38</td></tr>
      <tr><td>May 2026</td><td class="num">60</td><td class="num">1,031</td><td class="num">17.2 km</td><td class="num">51.0</td><td class="num">4.95</td></tr>
      <tr><td>June 2026</td><td class="num">54</td><td class="num">1,488</td><td class="num">27.5 km</td><td class="num">73.2</td><td class="num">4.92</td></tr>
      <tr><td>July 2026</td><td class="num">37</td><td class="num">1,583</td><td class="num">42.8 km</td><td class="num">77.5</td><td class="num">4.90</td></tr>
      <tr><td>August 2026</td><td class="num">39</td><td class="num">1,015</td><td class="num">26.0 km</td><td class="num">49.1</td><td class="num">4.84</td></tr>
      <tr><td>September 2026</td><td class="num">38</td><td class="num">1,890</td><td class="num">49.7 km</td><td class="num">96.6</td><td class="num">5.11</td></tr>
      <tr><td>October 2026</td><td class="num">31</td><td class="num">421</td><td class="num">13.6 km</td><td class="num">19.8</td><td class="num">4.70</td></tr>
      <tr><td>November 2026 <small style="color:var(--mu)">(to Nov 11)</small></td><td class="num">17</td><td class="num">127</td><td class="num">7.5 km</td><td class="num">7.6</td><td class="num">5.94</td></tr>
    </tbody>
  </table>
</div>

<h2>4. Why Do Hybrids Burn More Fuel in Winter? Four Simple Reasons</h2>
<p>Nothing is wrong with your car — every car burns more in the cold, it is just easier to notice in a hybrid:</p>
<ol>
  <li><strong>Cabin heating and engine warm-up:</strong> efficient hybrid engines produce less waste heat than regular petrol engines, so the car has to run the petrol engine more often at stops and low speeds to keep the cabin warm and heat up the exhaust.</li>
  <li><strong>Cold batteries work harder (just like a phone in frost):</strong> in sub-zero weather, the hybrid battery charges slower during braking and delivers less electric assist for the first few kilometers.</li>
  <li><strong>Denser cold air and winter tires:</strong> cold air at −5°C is about 10% denser than warm summer air at +22°C, creating more wind resistance alongside softer winter tires and wet roads.</li>
  <li><strong>Shorter average trips in winter:</strong> my winter drives averaged 18.1 km vs. 24.1 km in warmer months, spreading morning warm-up fuel across fewer kilometers.</li>
</ol>

<div class="signal-box">
  <div class="signal-box-title">Spreadsheet trap: don't use =AVERAGE() on your trip list</div>
  Running a simple <code>=AVERAGE()</code> across these 714 trips reports <strong>6.99 l/100 km</strong> — nearly 2 liters higher than the real <strong>5.08 l/100 km</strong>! That happens because a 200-meter garage move (28 l/100 km) gets the exact same vote as a 200 km road trip (4.8 l/100 km). True fuel economy is total liters divided by total kilometers — MyAutoStats calculates it automatically.
</div>
<p>For practical winter driving tips — why the engine idles at traffic lights and how to set cabin heating — see my <a href="../hybrid-in-winter-heating-engine-idling-fuel-consumption-csv/">winter idling &amp; heating guide</a> and <a href="../short-trips-cold-engine-hybrid-mpg/">short-trip study</a>.</p>

<h2>5. What to Keep in Mind</h2>
<div class="method-box">
  <div class="method-box-title">For the curious: how the 18-month log was prepared</div>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><strong>Dataset:</strong> three merged MyToyota CSV exports from a single 2024 Toyota Corolla Hybrid Touring Sports in Poland (Jun 1, 2025 – Nov 11, 2026). Removing duplicates left 844 raw starts; stitching short stops under 10 minutes produced 714 complete journeys (16,170.8 km, 820.8 L on-board, 5.08 l/100 km distance-weighted average). In my <a href="../toyota-corolla-hybrid-highway-fuel-consumption-120-vs-140/">highway speed study</a> I left segments unstitched so brief fuel stops wouldn't drag down motorway average speeds — same total distance and fuel, just different trip counts.</li>
    <li><strong>Trip computer vs. pump:</strong> figures come from the on-board computer (typically a few percent lower than brim-to-brim fills), which is very consistent for comparing seasons on the same car.</li>
    <li><strong>One winter so far &amp; calendar grouping:</strong> the app does not record ambient temperature, and this log currently spans two summers (2025 &amp; 2026) and one winter (2025/26).</li>
  </ul>
</div>
<p>To see how seasonal swings translate into annual fuel bills, read my <a href="../toyota-corolla-hybrid-annual-fuel-cost-10000-km/">10,129 km annual cost breakdown</a> and the <a href="../hybrid-vs-gas-real-fuel-cost-break-even/">hybrid vs. gas break-even calculator</a>.</p>
""",
            "faq": [
                {
                    "q": "How much more fuel does a hybrid use in winter vs. summer?",
                    "a": "Across 18 months in a Toyota Corolla Hybrid (over 16,000 km), cool months (Nov–Mar) raised fuel use by 16% (5.71 vs. 4.92 l/100 km). Calendar winter (Dec–Feb: 5.93 l/100 km) sat 23.2% above the average of both summers (4.81 l/100 km)."
                },
                {
                    "q": "How can I reduce hybrid fuel use in cold weather?",
                    "a": "The biggest winter jump happens on short trips under 5 km (+50–58%). Combining short errands into one trip, using heated seats and steering wheel early instead of max cabin heat, and checking tire pressure after cold snaps help most."
                },
                {
                    "q": "How can I check my own winter vs. summer fuel difference?",
                    "a": "Export your CSV file from the MyToyota app and drop it into MyAutoStats — the Seasons card immediately compares your warm and cool months locally in your browser."
                }
            ]
        }
    },
    {
        "id": "short-trips-cold-engine",
        "is_csv_study": True,
        "published": "2026-11-15",
        "updated": "2026-12-01",
        "tags": ["toyota-corolla-hybrid", "spalanie-hybrydy", "krotkie-trasy", "mytoyota-csv"],
        "pl": {
            "slug": "krotkie-trasy-zimny-silnik-spalanie-hybrydy",
            "tag": "Krótkie trasy",
            "read_time": "6 min czytania",
            "sample_label": "Dane z jazdy: <strong>Toyota Corolla Hybrid Kombi 2024 · 18 miesięcy jazdy (714 tras, 16 171 km)</strong>",
            "seo_title": "Krótkie trasy w hybrydzie (714 tras) — MyAutoStats",
            "title": "Krótkie trasy i zimny start a spalanie Toyota Corolla Hybrid (2024 kombi): analiza 714 przejazdów",
            "meta_desc": "Dlaczego hybryda pokazuje 12 l/100 km na krótkiej trasie? 18 mies. Corollą Hybrid: odcinki <5 km dołożyły tylko 16,7 l paliwa.",
            "lead": "Dlaczego na dwukilometrowym podjeździe do sklepu hybryda potrafi pokazać na ekranie 12 l/100 km, a wracając kilkanaście minut później tą samą drogą — już niecałe 7 litrów? Prześwietliłem 18 miesięcy mojej jazdy Toyotą Corollą Hybrid (714 tras i ponad 16 100 km). Wynik uspokaja: krótkie trasy straszą na ekranie, ale w portfelu kosztują zaskakująco mało.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Trasy poniżej 5 km</span>
    <span class="rkpi-val" style="color:var(--gold)">46,9%</span>
    <span class="rkpi-sub">jazd = tylko 5,3% km i 7,3% paliwa</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Dodatkowe paliwo (&lt; 5 km)</span>
    <span class="rkpi-val" style="color:var(--accent)">+16,7 <small style="font-size:14px">l</small></span>
    <span class="rkpi-sub">przez 18 mies. (~104 zł, 2% paliwa)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Zimny vs ciepły (do 2 km)</span>
    <span class="rkpi-val" style="color:var(--red)">+85,7%</span>
    <span class="rkpi-sub">12,71 vs 6,84 l/100 km</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Zimny vs ciepły (2–5 km)</span>
    <span class="rkpi-val" style="color:var(--gold)">+47,0%</span>
    <span class="rkpi-sub">7,87 vs 5,35 l/100 km</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Najważniejsze wnioski z 18 miesięcy jazdy (714 tras)</div>
  <ul>
    <li><strong>Krótkie trasy do 5 km to prawie połowa wszystkich wyjazdów, ale mały ułamek kosztów:</strong> stanowiły aż <strong>46,9%</strong> moich jazd (335 z 714), lecz zaledwie <strong>5,3% kilometrów</strong> i <strong>7,3% zużytego paliwa</strong> (60,1 l). Wszystko, co spaliły „ponad normę” (powyżej średniej 5,08 l/100 km), to raptem <strong>16,7 litra przez półtora roku</strong> — czyli ok. <strong>104 zł</strong> przy benzynie po 6,20 zł/l.</li>
    <li><strong>Zimny silnik potrafi podwoić wynik na ekranie:</strong> gdy auto stało ponad 4 godziny, przejazdy do 2 km paliły średnio <strong>12,71 l/100 km</strong> zamiast <strong>6,84 l</strong> na ciepłym silniku (<strong>+85,7%</strong>). Na odcinkach 2–5 km było to <strong>7,87</strong> kontra <strong>5,35 l/100 km</strong> (<strong>+47%</strong>). Na trasach powyżej 50 km ten efekt znika zupełnie.</li>
    <li><strong>Spalanie spada gwałtownie, gdy tylko wyjedziesz dalej niż 5 km:</strong> od <strong>8,69 l</strong> (poniżej 2 km) i <strong>6,70 l</strong> (2–5 km) aż do świetnych <strong>4,50 l/100 km</strong> na trasach 15–50 km. Powyżej 50 km wynik lekko wraca do <strong>5,00 l/100 km</strong> (bo dochodzą ekspresówki).</li>
    <li><strong>Wolna jazda i krótkie trasy idą w parze:</strong> przejazdy ze średnią poniżej 20 km/h (7,02 l/100 km) miały u mnie średnio zaledwie <strong>3,2 km długości</strong> — więc w dużej mierze były po prostu krótkimi podjazdami po osiedlu, a nie wielokilometrowymi korkami.</li>
  </ul>
</div>

<h2>1. Ile paliwa naprawdę pochłaniają krótkie odcinki? (714 tras)</h2>
<p>Żeby dobrze ocenić wpływ krótkich dojazdów, warto spojrzeć obok siebie na trzy liczby: ile było takich wyjazdów, ile zrobiły kilometrów i ile realnie spaliły paliwa przez 18 miesięcy (16 171 km, średnia <strong>5,08 l/100 km</strong>):</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Długość trasy</th>
        <th class="num">Liczba jazd (udział)</th>
        <th class="num">Dystans (udział)</th>
        <th class="num">Zużyte paliwo</th>
        <th class="num">Średnie spalanie</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Poniżej 2 km</strong>*</td>
        <td class="num">137 (19,2%)</td>
        <td class="num">144 km (0,9%)</td>
        <td class="num">12,6 l (1,5%)</td>
        <td class="num"><span class="tbl-pill bad">8,69 l/100</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>2–5 km</strong></td>
        <td class="num">198 (27,7%)</td>
        <td class="num">710 km (4,4%)</td>
        <td class="num">47,6 l (5,8%)</td>
        <td class="num"><span class="tbl-pill mid">6,70 l/100</span></td>
      </tr>
      <tr>
        <td><strong>5–15 km</strong></td>
        <td class="num">211 (29,6%)</td>
        <td class="num">1 623 km (10,0%)</td>
        <td class="num">85,8 l (10,5%)</td>
        <td class="num">5,29 l/100</td>
      </tr>
      <tr class="row-best">
        <td><strong>15–50 km</strong></td>
        <td class="num">78 (10,9%)</td>
        <td class="num">2 028 km (12,5%)</td>
        <td class="num">91,2 l (11,1%)</td>
        <td class="num"><span class="tbl-pill good">4,50 l/100</span></td>
      </tr>
      <tr>
        <td><strong>Powyżej 50 km</strong></td>
        <td class="num">90 (12,6%)</td>
        <td class="num">11 666 km (72,1%)</td>
        <td class="num">583,7 l (71,1%)</td>
        <td class="num">5,00 l/100</td>
      </tr>
      <tr class="row-total">
        <td>RAZEM (18 mies.)</td>
        <td class="num">714 (100%)</td>
        <td class="num">16 171 km (100%)</td>
        <td class="num">820,8 l (100%)</td>
        <td class="num">5,08 l/100</td>
      </tr>
    </tbody>
  </table>
</div>
<p><small style="color:var(--mu)">*W grupie poniżej 2 km siedzą też krótkie manewry pod blokiem i na parkingu (do 1 km średnio 11,88 l/100 km). Po ich odrzuceniu czyste przejazdy 1–2 km nadal palą średnio <strong>8,14 l/100 km</strong> — wysokie spalanie na starcie jest więc jak najbardziej realne.</small></p>

<h2>2. Ciepły kontra zimny silnik: ten sam dystans, zupełnie inne spalanie</h2>
<p>Aplikacja nie mierzy temperatury silnika, ale dokładnie zapisuje godzinę startu i zgaszenia auta. Porównałem więc wyjazdy na <strong>ciepłym silniku</strong> (do 30 minut od poprzedniej jazdy) z <strong>zimnym startem</strong> (po ponad 4 godzinach postoju) na trasach tej samej długości:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Długość trasy</th>
        <th class="num">Ciepły silnik (do 30 min)</th>
        <th class="num">Zimny start (ponad 4 godz.)</th>
        <th class="num">Ile dokłada zimny start?</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Poniżej 2 km</strong></td>
        <td class="num">6,84 l/100 <small>(75 tras)</small></td>
        <td class="num"><strong>12,71 l/100</strong> <small>(29 tras)</small></td>
        <td class="num"><span class="tbl-pill bad">+5,86 l (+85,7%)</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>2–5 km</strong></td>
        <td class="num">5,35 l/100 <small>(59 tras)</small></td>
        <td class="num"><strong>7,87 l/100</strong> <small>(102 trasy)</small></td>
        <td class="num"><span class="tbl-pill bad">+2,51 l (+47,0%)</span></td>
      </tr>
      <tr>
        <td><strong>5–15 km</strong></td>
        <td class="num">4,84 l/100 <small>(29 tras)</small></td>
        <td class="num">5,73 l/100 <small>(85 tras)</small></td>
        <td class="num"><span class="tbl-pill mid">+0,90 l (+18,5%)</span></td>
      </tr>
      <tr>
        <td><strong>15–50 km</strong></td>
        <td class="num">3,99 l/100 <small>(8 tras*)</small></td>
        <td class="num">4,85 l/100 <small>(41 tras)</small></td>
        <td class="num"><span class="tbl-pill mid">+0,86 l (+21,6%)</span></td>
      </tr>
      <tr class="row-hi">
        <td><strong>Powyżej 50 km</strong></td>
        <td class="num">5,16 l/100 <small>(16 tras)</small></td>
        <td class="num">4,92 l/100 <small>(49 tras)</small></td>
        <td class="num"><span class="tbl-pill good">−0,24 l (znika)</span></td>
      </tr>
    </tbody>
  </table>
</div>

<div class="data-box">
  <div class="data-box-title">Ciepły silnik kontra zimny start — jak różnica maleje wraz z długością trasy (l/100 km)</div>
  <svg viewBox="0 0 680 256" role="img" aria-label="Wykres słupkowy spalania na ciepłym i zimnym silniku według długości trasy: poniżej 2 km 6,84 vs 12,71 l, 2–5 km 5,35 vs 7,87 l, 5–15 km 4,84 vs 5,73 l, 15–50 km 3,99 vs 4,85 l, powyżej 50 km 5,16 vs 4,92 l/100 km" style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">
    <rect x="56" y="11" width="12" height="12" rx="2" fill="var(--grn)"/>
    <text x="74" y="21" font-size="10.5" fill="var(--tx)">Ciepły silnik (postój do 30 min)</text>
    <rect x="315" y="11" width="12" height="12" rx="2" fill="var(--accent)"/>
    <text x="333" y="21" font-size="10.5" fill="var(--tx)">Zimny start (postój ponad 4 godz.)</text>
    <line x1="50" y1="61" x2="656" y2="61" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="65" text-anchor="end" font-size="10" fill="var(--mu)">12</text>
    <line x1="50" y1="97" x2="656" y2="97" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="101" text-anchor="end" font-size="10" fill="var(--mu)">9</text>
    <line x1="50" y1="133" x2="656" y2="133" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="137" text-anchor="end" font-size="10" fill="var(--mu)">6</text>
    <line x1="50" y1="169" x2="656" y2="169" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="173" text-anchor="end" font-size="10" fill="var(--mu)">3</text>
    <line x1="50" y1="205" x2="656" y2="205" stroke="var(--brd-strong)"/>
    <text x="42" y="38" text-anchor="end" font-size="9.5" fill="var(--mu)">l/100</text>
    <rect x="75" y="123" width="36" height="82" rx="3" fill="var(--grn)"/>
    <text x="93" y="116" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">6,84</text>
    <rect x="117" y="52" width="36" height="153" rx="3" fill="var(--accent)"/>
    <text x="135" y="45" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent)">12,71</text>
    <text x="114" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">Do 2 km</text>
    <text x="114" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--accent)">+86%</text>
    <rect x="193" y="141" width="36" height="64" rx="3" fill="var(--grn)"/>
    <text x="211" y="134" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">5,35</text>
    <rect x="235" y="111" width="36" height="94" rx="3" fill="var(--accent)"/>
    <text x="253" y="104" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accent)">7,87</text>
    <text x="232" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">2–5 km</text>
    <text x="232" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--accent)">+47%</text>
    <rect x="311" y="147" width="36" height="58" rx="3" fill="var(--grn)"/>
    <text x="329" y="140" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">4,84</text>
    <rect x="353" y="136" width="36" height="69" rx="3" fill="var(--accent)"/>
    <text x="371" y="129" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">5,73</text>
    <text x="350" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">5–15 km</text>
    <text x="350" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--tx2)">+19%</text>
    <rect x="429" y="157" width="36" height="48" rx="3" fill="var(--grn)"/>
    <text x="447" y="150" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">3,99</text>
    <rect x="471" y="147" width="36" height="58" rx="3" fill="var(--accent)"/>
    <text x="489" y="140" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">4,85</text>
    <text x="468" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">15–50 km</text>
    <text x="468" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--tx2)">+22%*</text>
    <rect x="547" y="143" width="36" height="62" rx="3" fill="var(--grn)"/>
    <text x="565" y="136" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">5,16</text>
    <rect x="589" y="146" width="36" height="59" rx="3" fill="var(--accent)"/>
    <text x="607" y="139" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">4,92</text>
    <text x="586" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">Ponad 50 km</text>
    <text x="586" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">efekt znika</text>
  </svg>
</div>

<p>To najlepiej tłumaczy, dlaczego ten sam przejazd po zakupy potrafi pokazać zupełnie różne liczby: na odcinku <strong>2–5 km</strong> rozgrzana hybryda pali średnio <strong>5,35 l/100 km</strong> (prawie tyle co średnia z całego roku), a po kilkugodzinnym postoju — <strong>7,87 l/100 km</strong>. Na trasie powyżej 50 km pierwsze dwie minuty nagrzewania silnika po prostu giną w całym dystansie.</p>

<h2>3. Dlaczego bardzo wolne trasy palą najwięcej? Spójrz na ich długość</h2>
<p>Warto spojrzeć na prędkość razem ze średnią długością jazdy. Okazuje się, że „wolna jazda” w mieście to w ogromnej części po prostu krótkie, trzykilometrowe podjazdy:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Średnia prędkość trasy</th>
        <th class="num">Liczba tras</th>
        <th class="num">Średnia długość</th>
        <th class="num">Średnie spalanie</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Poniżej 20 km/h</strong></td>
        <td class="num">318</td>
        <td class="num"><strong>3,2 km</strong></td>
        <td class="num"><span class="tbl-pill bad">7,02 l/100</span></td>
      </tr>
      <tr>
        <td><strong>20–40 km/h</strong></td>
        <td class="num">264</td>
        <td class="num">9,8 km</td>
        <td class="num">4,81 l/100</td>
      </tr>
      <tr class="row-best">
        <td><strong>40–60 km/h</strong></td>
        <td class="num">81</td>
        <td class="num">46,6 km</td>
        <td class="num"><span class="tbl-pill good">4,48 l/100</span></td>
      </tr>
      <tr>
        <td><strong>60–80 km/h</strong></td>
        <td class="num">21</td>
        <td class="num">108,0 km</td>
        <td class="num">4,63 l/100</td>
      </tr>
      <tr>
        <td><strong>Powyżej 80 km/h</strong></td>
        <td class="num">30</td>
        <td class="num">216,9 km</td>
        <td class="num"><span class="tbl-pill mid">5,38 l/100</span></td>
      </tr>
    </tbody>
  </table>
</div>

<p>Widać to czarno na białym: w przedziale poniżej 20 km/h średnia długość jazdy to zaledwie <strong>3,2 km</strong>, czyli nakładają się tu jednocześnie wolne tempo i zimny silnik. Z kolei spokojna jazda poza miastem — zarówno 40–60 km/h (4,48 l), jak i 60–80 km/h (4,63 l) — daje bardzo zbliżone, niskie spalanie.</p>

<div class="signal-box">
  <div class="signal-box-title">Dlaczego w aplikacji jedna podróż czasem dzieli się na dwa wpisy?</div>
  Każde zgaszenie auta — na przykład na 5-minutowe tankowanie, pod paczkomatem albo przed małym sklepem — tworzy w aplikacji MyToyota osobny przejazd. W moich danych z 18 miesięcy aż <strong>111 zwykłych wyjazdów</strong> było w ten sposób poszatkowanych na krótsze kawałki. W kokpicie MyAutoStats możesz jednym kliknięciem połączyć krótkie przystanki do 10 minut w jedną trasę i ukryć parkingowe manewry poniżej 500 m.
</div>
<p>Jak ten sam efekt zimnego silnika wygląda na identycznych trasach „tam i z powrotem” tego samego dnia, opisałem w <a href="../ta-sama-trasa-spalanie-powrot-vs-wyjazd-hybryda-csv/">artykule o powrocie vs wyjeździe</a>, a zimowy wymiar krótkich startów w <a href="../hybryda-zima-ogrzewanie-silnik-na-postoju-spalanie-csv/">tekście o hybrydzie zimą i ogrzewaniu</a>.</p>

<h2>4. Na co warto brać poprawkę?</h2>
<div class="method-box">
  <div class="method-box-title">Dla dociekliwych: jak przygotowałem dane?</div>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><strong>Baza 18 miesięcy z jednego auta:</strong> połączyłem trzy eksporty MyToyota CSV z mojej Toyoty Corolli Hybrid Kombi 2024 (01.06.2025 – 11.11.2026) — dokładnie tę samą bazę co w <a href="../spalanie-hybrydy-zima-vs-lato/">raporcie zima vs lato</a>. Z 844 surowych uruchomień, po sklejeniu krótkich postojów do 10 minut (241 fragmentów w 111 wyjazdów), zostało 714 pełnych tras (16 170,8 km, 820,8 l wg komputera pokładowego, średnia ważona 5,08 l/100 km; w grupie poniżej 2 km mieści się 36 samodzielnych manewrów poniżej 0,5 km).</li>
    <li><strong>Komputer pokładowy vs dystrybutor:</strong> aplikacja podaje wynik z komputera auta (zwykle o kilka procent niższy niż z tankowań), ale bardzo rzetelnie pokazuje różnice między trasami w tym samym aucie.</li>
    <li><strong>Czas postoju to przybliżenie temperatury:</strong> pół godziny na mrozie −10°C studzi silnik szybciej niż w lipcu przy +25°C — w tabeli 2 połączyłem cały rok, a szczegółowy podział zima vs lato znajdziesz w osobnym raporcie sezonowym.</li>
  </ul>
</div>
<p>Zastanawiasz się, czy przy częstych krótkich dojazdach hybryda nadal wygrywa finansowo ze zwykłą benzyną? Zobacz <a href="../hybryda-czy-benzyna-realne-koszty-paliwa-punkt-zwrotu/">porównanie kosztów hybryda vs benzyna z kalkulatorem zwrotu</a>.</p>
""",
            "faq": [
                {
                    "q": "Ile naprawdę kosztują krótkie trasy poniżej 5 km w budżecie paliwowym hybrydy?",
                    "a": "W moich 18 miesiącach jazdy (714 tras, ponad 16 tys. km) odcinki poniżej 5 km stanowiły prawie połowę wszystkich wyjazdów (46,9%), ale tylko 5,3% kilometrów i 7,3% paliwa (60,1 l). Nadwyżka ponad średnią z 18 miesięcy wyniosła łącznie zaledwie 16,7 litra — czyli ok. 104 zł przez półtora roku."
                },
                {
                    "q": "O ile więcej pali hybryda na zimnym silniku niż na ciepłym?",
                    "a": "Na najkrótszych odcinkach poniżej 2 km wyjazd po ponad 4 godzinach postoju palił średnio 12,71 l/100 km wobec 6,84 l przy ciepłym silniku (+85,7%). Na trasach 2–5 km różnica wyniosła 7,87 vs 5,35 l/100 km (+47%), a na trasach powyżej 50 km efekt zimnego startu znika."
                },
                {
                    "q": "Czy wysokie spalanie poniżej 2 km (8,69 l/100 km) wynika tylko z manewrów na parkingu?",
                    "a": "Tylko częściowo. Same podjazdy poniżej 1 km (w tym manewry parkingowe) mają średnią 11,88 l/100 km, ale po ich odrzuceniu zwykłe przejazdy 1–2 km nadal palą średnio 8,14 l/100 km — faza rozgrzewania silnika robi więc realną różnicę."
                }
            ]
        },
        "en": {
            "slug": "short-trips-cold-engine-hybrid-mpg",
            "tag": "Short Trips",
            "read_time": "6 min read",
            "sample_label": "Driving Data: <strong>2024 Toyota Corolla Hybrid Wagon · 18 months of driving (714 trips, 16,171 km)</strong>",
            "seo_title": "Hybrid Short Trips & Cold Starts — MyAutoStats",
            "title": "Short Trips & Cold Starts vs. Toyota Corolla Hybrid (2024 Touring Sports) Fuel Economy: 714-Journey Analysis",
            "meta_desc": "Why does a hybrid flash 12 l/100 km on short errands? 18 months in a Corolla Hybrid: sub-5 km trips added just 16.7 L total.",
            "lead": "Why can a Toyota Corolla Hybrid show 12 l/100 km on a quick 2 km errand and under 7 liters on the exact same drive twenty minutes later? I analyzed 18 months of my driving (714 trips, over 16,100 km). The good news: short cold-start hops look scary on the dash, yet cost surprisingly little at the pump.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Trips Under 5 km</span>
    <span class="rkpi-val" style="color:var(--gold)">46.9%</span>
    <span class="rkpi-sub">of drives = just 5.3% km &amp; 7.3% fuel</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Extra Fuel (&lt; 5 km)</span>
    <span class="rkpi-val" style="color:var(--accent)">+16.7 <small style="font-size:14px">L</small></span>
    <span class="rkpi-sub">over 18 months (2.0% of total fuel)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Cold vs. Warm (under 2 km)</span>
    <span class="rkpi-val" style="color:var(--red)">+85.7%</span>
    <span class="rkpi-sub">12.71 vs. 6.84 l/100 km</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Cold vs. Warm (2–5 km)</span>
    <span class="rkpi-val" style="color:var(--gold)">+47.0%</span>
    <span class="rkpi-sub">7.87 vs. 5.35 l/100 km</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Headline Takeaways From 18 Months (714 Trips)</div>
  <ul>
    <li><strong>Trips under 5 km make up nearly half of all drives, yet a tiny share of fuel costs:</strong> they accounted for <strong>46.9%</strong> of my journeys (335 of 714), but only <strong>5.3% of mileage</strong> and <strong>7.3% of fuel</strong> (60.1 L). Everything they burned above my 18-month average (5.08 l/100 km) totaled just <strong>16.7 liters across a year and a half</strong> (2% of all fuel).</li>
    <li><strong>A cold engine can nearly double the dash reading:</strong> after sitting over 4 hours, trips under 2 km averaged <strong>12.71 l/100 km</strong> versus <strong>6.84 l</strong> on a warm engine (<strong>+85.7%</strong>). On 2–5 km hops, cold starts averaged <strong>7.87</strong> vs. <strong>5.35 l/100 km</strong> (<strong>+47%</strong>). Beyond 50 km, that penalty disappears completely.</li>
    <li><strong>Fuel burn drops sharply as soon as you drive past 5 km:</strong> falling from <strong>8.69 l</strong> (under 2 km) and <strong>6.70 l</strong> (2–5 km) down to <strong>4.50 l/100 km</strong> on 15–50 km trips, before edging back to <strong>5.00 l/100 km</strong> past 50 km as highways come in.</li>
    <li><strong>Slow average speeds and short errands go hand in hand:</strong> trips averaging under 20 km/h (7.02 l/100 km) averaged just <strong>3.2 km long</strong> — mostly short neighborhood runs rather than long traffic jams.</li>
  </ul>
</div>

<h2>1. How Much Fuel Do Short Trips Actually Use? (714 Journeys)</h2>
<p>Putting trip count, distance, and actual fuel burned side by side shows how little those scary short-hop numbers move the needle over 18 months (16,171 km, overall average <strong>5.08 l/100 km</strong>):</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Trip Distance</th>
        <th class="num">Trips (share)</th>
        <th class="num">Distance (share)</th>
        <th class="num">Fuel Used</th>
        <th class="num">Average Fuel</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Under 2 km</strong>*</td>
        <td class="num">137 (19.2%)</td>
        <td class="num">144 km (0.9%)</td>
        <td class="num">12.6 L (1.5%)</td>
        <td class="num"><span class="tbl-pill bad">8.69 l/100</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>2–5 km</strong></td>
        <td class="num">198 (27.7%)</td>
        <td class="num">710 km (4.4%)</td>
        <td class="num">47.6 L (5.8%)</td>
        <td class="num"><span class="tbl-pill mid">6.70 l/100</span></td>
      </tr>
      <tr>
        <td><strong>5–15 km</strong></td>
        <td class="num">211 (29.6%)</td>
        <td class="num">1,623 km (10.0%)</td>
        <td class="num">85.8 L (10.5%)</td>
        <td class="num">5.29 l/100</td>
      </tr>
      <tr class="row-best">
        <td><strong>15–50 km</strong></td>
        <td class="num">78 (10.9%)</td>
        <td class="num">2,028 km (12.5%)</td>
        <td class="num">91.2 L (11.1%)</td>
        <td class="num"><span class="tbl-pill good">4.50 l/100</span></td>
      </tr>
      <tr>
        <td><strong>Over 50 km</strong></td>
        <td class="num">90 (12.6%)</td>
        <td class="num">11,666 km (72.1%)</td>
        <td class="num">583.7 L (71.1%)</td>
        <td class="num">5.00 l/100</td>
      </tr>
      <tr class="row-total">
        <td>TOTAL (18 mos)</td>
        <td class="num">714 (100%)</td>
        <td class="num">16,171 km (100%)</td>
        <td class="num">820.8 L (100%)</td>
        <td class="num">5.08 l/100</td>
      </tr>
    </tbody>
  </table>
</div>
<p><small style="color:var(--mu)">*The under-2 km row includes parking shuffles (under 1 km averaged 11.88 l/100 km). Even excluding them, clean 1–2 km drives still averaged <strong>8.14 l/100 km</strong> — confirming real engine warm-up burn.</small></p>

<h2>2. Warm Engine vs. Cold Start: Same Distance, Very Different Fuel Use</h2>
<p>While the app does not log engine temperature, it records exact start and stop times. Comparing trips started on a <strong>warm engine</strong> (within 30 minutes of the last drive) against <strong>cold starts</strong> (parked over 4 hours) across the same trip lengths tells the whole story:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Trip Distance</th>
        <th class="num">Warm Engine (under 30 min)</th>
        <th class="num">Cold Start (over 4 hrs)</th>
        <th class="num">Cold-Start Penalty</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Under 2 km</strong></td>
        <td class="num">6.84 l/100 <small>(75 trips)</small></td>
        <td class="num"><strong>12.71 l/100</strong> <small>(29 trips)</small></td>
        <td class="num"><span class="tbl-pill bad">+5.86 l (+85.7%)</span></td>
      </tr>
      <tr class="row-warn">
        <td><strong>2–5 km</strong></td>
        <td class="num">5.35 l/100 <small>(59 trips)</small></td>
        <td class="num"><strong>7.87 l/100</strong> <small>(102 trips)</small></td>
        <td class="num"><span class="tbl-pill bad">+2.51 l (+47.0%)</span></td>
      </tr>
      <tr>
        <td><strong>5–15 km</strong></td>
        <td class="num">4.84 l/100 <small>(29 trips)</small></td>
        <td class="num">5.73 l/100 <small>(85 trips)</small></td>
        <td class="num"><span class="tbl-pill mid">+0.90 l (+18.5%)</span></td>
      </tr>
      <tr>
        <td><strong>15–50 km</strong></td>
        <td class="num">3.99 l/100 <small>(8 trips*)</small></td>
        <td class="num">4.85 l/100 <small>(41 trips)</small></td>
        <td class="num"><span class="tbl-pill mid">+0.86 l (+21.6%)</span></td>
      </tr>
      <tr class="row-hi">
        <td><strong>Over 50 km</strong></td>
        <td class="num">5.16 l/100 <small>(16 trips)</small></td>
        <td class="num">4.92 l/100 <small>(49 trips)</small></td>
        <td class="num"><span class="tbl-pill good">−0.24 l (gone)</span></td>
      </tr>
    </tbody>
  </table>
</div>

<div class="data-box">
  <div class="data-box-title">Warm Engine vs. Cold Start — How the Gap Vanishes With Distance (l/100 km)</div>
  <svg viewBox="0 0 680 256" role="img" aria-label="Grouped bar chart comparing warm engine and cold start fuel economy by trip distance: under 2 km 6.84 vs 12.71 l, 2–5 km 5.35 vs 7.87 l, 5–15 km 4.84 vs 5.73 l, 15–50 km 3.99 vs 4.85 l, over 50 km 5.16 vs 4.92 l/100 km" style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">
    <rect x="56" y="11" width="12" height="12" rx="2" fill="var(--grn)"/>
    <text x="74" y="21" font-size="10.5" fill="var(--tx)">Warm engine (parked ≤ 30 min)</text>
    <rect x="315" y="11" width="12" height="12" rx="2" fill="var(--accent)"/>
    <text x="333" y="21" font-size="10.5" fill="var(--tx)">Cold start (parked over 4 hrs)</text>
    <line x1="50" y1="61" x2="656" y2="61" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="65" text-anchor="end" font-size="10" fill="var(--mu)">12</text>
    <line x1="50" y1="97" x2="656" y2="97" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="101" text-anchor="end" font-size="10" fill="var(--mu)">9</text>
    <line x1="50" y1="133" x2="656" y2="133" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="137" text-anchor="end" font-size="10" fill="var(--mu)">6</text>
    <line x1="50" y1="169" x2="656" y2="169" stroke="var(--brd)" stroke-dasharray="3 4"/>
    <text x="42" y="173" text-anchor="end" font-size="10" fill="var(--mu)">3</text>
    <line x1="50" y1="205" x2="656" y2="205" stroke="var(--brd-strong)"/>
    <text x="42" y="38" text-anchor="end" font-size="9.5" fill="var(--mu)">l/100</text>
    <rect x="75" y="123" width="36" height="82" rx="3" fill="var(--grn)"/>
    <text x="93" y="116" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">6.84</text>
    <rect x="117" y="52" width="36" height="153" rx="3" fill="var(--accent)"/>
    <text x="135" y="45" text-anchor="middle" font-size="11" font-weight="700" fill="var(--accent)">12.71</text>
    <text x="114" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">Under 2 km</text>
    <text x="114" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--accent)">+86%</text>
    <rect x="193" y="141" width="36" height="64" rx="3" fill="var(--grn)"/>
    <text x="211" y="134" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">5.35</text>
    <rect x="235" y="111" width="36" height="94" rx="3" fill="var(--accent)"/>
    <text x="253" y="104" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--accent)">7.87</text>
    <text x="232" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">2–5 km</text>
    <text x="232" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--accent)">+47%</text>
    <rect x="311" y="147" width="36" height="58" rx="3" fill="var(--grn)"/>
    <text x="329" y="140" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">4.84</text>
    <rect x="353" y="136" width="36" height="69" rx="3" fill="var(--accent)"/>
    <text x="371" y="129" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">5.73</text>
    <text x="350" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">5–15 km</text>
    <text x="350" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--tx2)">+19%</text>
    <rect x="429" y="157" width="36" height="48" rx="3" fill="var(--grn)"/>
    <text x="447" y="150" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">3.99</text>
    <rect x="471" y="147" width="36" height="58" rx="3" fill="var(--accent)"/>
    <text x="489" y="140" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">4.85</text>
    <text x="468" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">15–50 km</text>
    <text x="468" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--tx2)">+22%*</text>
    <rect x="547" y="143" width="36" height="62" rx="3" fill="var(--grn)"/>
    <text x="565" y="136" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">5.16</text>
    <rect x="589" y="146" width="36" height="59" rx="3" fill="var(--accent)"/>
    <text x="607" y="139" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--tx)">4.92</text>
    <text x="586" y="224" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--grn)">Over 50 km</text>
    <text x="586" y="241" text-anchor="middle" font-size="10" font-weight="700" fill="var(--grn)">penalty gone</text>
  </svg>
</div>

<p>That explains why the exact same grocery run shows two wildly different numbers: over <strong>2–5 km</strong>, a warm hybrid burns <strong>5.35 l/100 km</strong> (right near its yearly average), whereas after sitting for hours it climbs to <strong>7.87 l/100 km</strong>. Past 50 km, two minutes of engine warm-up vanishes into the trip.</p>

<h2>3. Why Slow Trips Burn Most: Check How Short They Are</h2>
<p>Looking at average speed alongside average trip length makes something obvious: most “slow city drives” under 20 km/h are simply 3 km neighborhood errands:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Trip Average Speed</th>
        <th class="num">Trips</th>
        <th class="num">Average Length</th>
        <th class="num">Average Fuel</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Under 20 km/h</strong></td>
        <td class="num">318</td>
        <td class="num"><strong>3.2 km</strong></td>
        <td class="num"><span class="tbl-pill bad">7.02 l/100</span></td>
      </tr>
      <tr>
        <td><strong>20–40 km/h</strong></td>
        <td class="num">264</td>
        <td class="num">9.8 km</td>
        <td class="num">4.81 l/100</td>
      </tr>
      <tr class="row-best">
        <td><strong>40–60 km/h</strong></td>
        <td class="num">81</td>
        <td class="num">46.6 km</td>
        <td class="num"><span class="tbl-pill good">4.48 l/100</span></td>
      </tr>
      <tr>
        <td><strong>60–80 km/h</strong></td>
        <td class="num">21</td>
        <td class="num">108.0 km</td>
        <td class="num">4.63 l/100</td>
      </tr>
      <tr>
        <td><strong>Over 80 km/h</strong></td>
        <td class="num">30</td>
        <td class="num">216.9 km</td>
        <td class="num"><span class="tbl-pill mid">5.38 l/100</span></td>
      </tr>
    </tbody>
  </table>
</div>

<p>Under 20 km/h, trips averaged just <strong>3.2 km</strong> — stacking slow movement and cold starts together. Meanwhile, smooth out-of-town driving at both 40–60 km/h (4.48 l) and 60–80 km/h (4.63 l) sits almost tied at the bottom.</p>

<div class="signal-box">
  <div class="signal-box-title">Why one trip sometimes splits into two rows in the app</div>
  Every time you press POWER — for a 5-minute fuel stop, parcel locker, or quick store run — the MyToyota app logs a separate trip. Across 18 months, <strong>111 everyday outings</strong> were split into smaller pieces this way. In MyAutoStats, you can automatically stitch stops under 10 minutes back together and hide parking shuffles under 500 m.
</div>
<p>To see this exact cold-start effect on identical same-day round trips, read my <a href="../same-route-hybrid-fuel-consumption-outbound-vs-return-csv/">same-route outbound vs. return study</a> and the <a href="../hybrid-in-winter-heating-engine-idling-fuel-consumption-csv/">winter idling &amp; heating guide</a>.</p>

<h2>4. What to Keep in Mind</h2>
<div class="method-box">
  <div class="method-box-title">For the curious: how the data was prepared</div>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><strong>18-month single-car log:</strong> combines three MyToyota CSV exports from my 2024 Toyota Corolla Hybrid Touring Sports (Jun 1, 2025 – Nov 11, 2026) — the same dataset used in my <a href="../hybrid-winter-vs-summer-fuel-consumption/">winter vs. summer study</a>. Stitching stops under 10 minutes merged 241 fragmented segments into 111 continuous journeys, turning 844 raw starts into 714 trips (16,170.8 km, 820.8 L on-board, 5.08 l/100 km distance-weighted average; the under-2 km row includes 36 standalone moves under 0.5 km).</li>
    <li><strong>Trip computer vs. fuel pump:</strong> app numbers come from the dashboard computer (usually a few percent optimistic vs. pump fills), which is very consistent for comparing trips on the same car.</li>
    <li><strong>Parking time is an approximation:</strong> 30 minutes parked at −10°C cools the engine faster than in July; Table 2 pools all seasons together, while my winter-vs-summer article splits them by season.</li>
  </ul>
</div>
<p>Wondering whether a hybrid still beats a petrol car financially when most trips are short urban hops? Explore the <a href="../hybrid-vs-gas-real-fuel-cost-break-even/">hybrid vs. gas break-even study &amp; calculator</a>.</p>
""",
            "faq": [
                {
                    "q": "How much do short trips under 5 km actually cost in a hybrid's fuel budget?",
                    "a": "Across 18 months (714 journeys, over 16,000 km), trips under 5 km made up nearly half of all drives (46.9%) but only 5.3% of mileage and 7.3% of fuel (60.1 L). Their extra burn above the 5.08 l/100 km baseline totaled just 16.7 liters over 18 months (2% of total fuel)."
                },
                {
                    "q": "How much more fuel does a hybrid burn on a cold engine vs. a warm engine?",
                    "a": "On trips under 2 km, starting after sitting over 4 hours averaged 12.71 l/100 km vs. 6.84 l on a warm engine (+85.7%). On 2–5 km runs the gap was 7.87 vs. 5.35 l/100 km (+47%), disappearing completely past 50 km."
                },
                {
                    "q": "Is the 8.69 l/100 km average under 2 km just from parking-lot moves?",
                    "a": "Only partly. Trips under 1 km (including parking shuffles) averaged 11.88 l/100 km, but clean 1–2 km drives still averaged 8.14 l/100 km — showing genuine engine warm-up fuel use."
                }
            ]
        }
    },
    {
        "id": "export-mytoyota-csv-guide",
        "is_csv_study": True,
        "published": "2026-10-18",
        "updated": "2026-11-12",
        "tags": ["mytoyota-csv", "poradnik-csv", "toyota-corolla-hybrid"],
        "pl": {
            "slug": "jak-wyeksportowac-przejazdy-mytoyota-csv",
            "tag": "Poradnik i audyt CSV",
            "read_time": "6 min czytania",
            "seo_title": "Eksport przejazdów MyToyota do CSV i Excela — MyAutoStats",
            "title": "Jak wyeksportować historię przejazdów z MyToyota do CSV / Excela i połączyć wiele miesięcy (Instrukcja + Audyt danych)",
            "meta_desc": "Instrukcja krok po kroku ze screenami jak pobrać plik CSV z MyToyota oraz audyt 1 655 wierszy: dlaczego 98,6% wspólnych tras różni się zaokrągleniem.",
            "lead": "Aplikacja MyToyota pozwala wyeksportować pełną historię przejazdów do pliku CSV, jednak opcja pobierania jest ukryta w module Przewodnika jazdy hybrydowej, a łączenie kilku plików w Excelu ujawnia zaskakujące różnice w zaokrągleniach i nazwach ulic. Poniżej znajdziesz instrukcję krok po kroku ze zrzutami ekranu oraz twardy audyt struktury plików.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Zbadane eksporty CSV</span>
    <span class="rkpi-val" style="color:var(--accent)">1 655</span>
    <span class="rkpi-sub">wierszy → 876 unikalnych jazd</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Różnice zaokrągleń</span>
    <span class="rkpi-val" style="color:var(--gold)">98,6%</span>
    <span class="rkpi-sub">417 z 423 wspólnych wierszy</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Odzyskana precyzja</span>
    <span class="rkpi-val" style="color:var(--grn)">625</span>
    <span class="rkpi-sub">tras z dokładnością 0,01</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Zmiany opisów ulic</span>
    <span class="rkpi-val" style="color:var(--tx)">97</span>
    <span class="rkpi-sub">aktualizacji geokodowania</span>
  </div>
</div>

<h2>1. Jak wyeksportować plik CSV z aplikacji MyToyota krok po kroku</h2>
<ol>
  <li>Otwórz aplikację <strong>MyToyota</strong> na telefonie i na zakładce <strong>„Ekran główny”</strong> przewiń w dół (pod sekcję <em>Serwis i przeglądy</em>) do karty <strong>„Przewodnik jazdy hybrydowej”</strong>, a następnie stuknij <strong>„Szczegóły”</strong>.</li>
  <li>Na ekranie <em>Przewodnik jazdy hybrydowej</em> kliknij <strong>ikonę pobierania (strzałka w dół)</strong> w prawym górnym rogu ekranu.</li>
  <li>W oknie <strong>„Eksportuj”</strong> ustaw zakres dat (<strong>Od</strong> / <strong>Do</strong>), kategorię podróży (najlepiej <strong>Wszystkie</strong>), w sekcji <em>Typ pliku</em> zaznacz <strong>„Excel”</strong> (zamiast PDF) i naciśnij czerwony przycisk <strong>„Eksportuj”</strong>.</li>
  <li>Po otwarciu podglądu wygenerowanego arkusza kliknij ikonę udostępniania / nazwę pliku u góry i wybierz <strong>„Zachowaj w Plikach”</strong> (lub prześlij plik na komputer) — a następnie wgraj zapisany plik <code>.csv</code> bezpośrednio do kokpitu <strong>MyAutoStats</strong>.</li>
</ol>

<div class="guide-shots-grid">
  <figure class="guide-shot-card">
    <figcaption class="guide-shot-head">
      <span class="guide-shot-num">Krok 01</span>
      <div class="guide-shot-title">Przewodnik jazdy hybrydowej → Szczegóły</div>
      <div class="guide-shot-desc">Na ekranie głównym MyToyota przewiń niżej pod kartę serwisu i kliknij przycisk „Szczegóły”.</div>
    </figcaption>
    <div class="guide-shot-frame">
      <img src="../../../assets/guide/mytoyota-csv-krok-1-przewodnik-jazdy.png" alt="Ekran główny aplikacji MyToyota – karta Przewodnik jazdy hybrydowej i przycisk Szczegóły" width="472" height="1024" loading="lazy" decoding="async">
    </div>
  </figure>

  <figure class="guide-shot-card">
    <figcaption class="guide-shot-head">
      <span class="guide-shot-num">Krok 02</span>
      <div class="guide-shot-title">Ikona pobierania w prawym górnym rogu</div>
      <div class="guide-shot-desc">W widoku Przewodnika jazdy hybrydowej stuknij ikonę strzałki pobierania u góry po prawej stronie.</div>
    </figcaption>
    <div class="guide-shot-frame">
      <img src="../../../assets/guide/mytoyota-csv-krok-2-ikona-pobierania.png" alt="Widok Przewodnik jazdy hybrydowej w MyToyota – ikona pobierania w prawym górnym rogu" width="472" height="1024" loading="lazy" decoding="async">
    </div>
  </figure>

  <figure class="guide-shot-card">
    <figcaption class="guide-shot-head">
      <span class="guide-shot-num">Krok 03</span>
      <div class="guide-shot-title">Zakres dat, Wszystkie i Typ pliku: Excel</div>
      <div class="guide-shot-desc">Wybierz daty Od / Do, zaznacz kategorię „Wszystkie”, wybierz format „Excel” (nie PDF) i kliknij „Eksportuj”.</div>
    </figcaption>
    <div class="guide-shot-frame">
      <img src="../../../assets/guide/mytoyota-csv-krok-3-zakres-dat-excel.png" alt="Ekran Eksportuj w MyToyota – wybór dat Od i Do, kategorii Wszystkie oraz typu pliku Excel" width="472" height="1024" loading="lazy" decoding="async">
    </div>
  </figure>

  <figure class="guide-shot-card">
    <figcaption class="guide-shot-head">
      <span class="guide-shot-num">Krok 04</span>
      <div class="guide-shot-title">Zachowaj w Plikach i wgraj do MyAutoStats</div>
      <div class="guide-shot-desc">Zapisz wygenerowany plik CSV na telefonie („Zachowaj w Plikach”) lub wyślij na komputer i wrzuć do analizatora.</div>
    </figcaption>
    <div class="guide-shot-frame">
      <img src="../../../assets/guide/mytoyota-csv-krok-4-zapisz-w-plikach.jpg" alt="Podgląd wyeksportowanego pliku CSV z przejazdami MyToyota i opcja Zachowaj w Plikach na iPhone" width="472" height="1024" loading="lazy" decoding="async">
    </div>
  </figure>
</div>

<h2>2. Audyt 3 nakładających się plików CSV: duplikaty i zaokrąglenia</h2>
<p>Wielu kierowców pobiera eksporty z MyToyota (np. dla modeli Corolla, RAV4, Yaris Cross czy C-HR) co kilka miesięcy i próbuje doklejać kolejne wiersze w Excelu metodą „Usuń duplikaty”. Przeprowadziłem audyt krzyżowy trzech realnych plików CSV z <strong>Toyoty Corolli Hybrid Touring Sports (kombi, rocznik 2024)</strong> — łącznie <code>1 655</code> wierszy z lat 2025–2026 — i oto dlaczego zwykłe scalanie w arkuszu kalkulacyjnym zawodzi:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Porównywana para eksportów</th>
        <th class="num">Wiersze A / B</th>
        <th class="num">Wspólne jazdy</th>
        <th class="num">Identyczne 1:1</th>
        <th class="num">Różnica 0,01 vs 0,1</th>
        <th class="num">Inny zapis adresu</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Eksport #1 vs Eksport #2</strong><br><small style="color:var(--mu)">VI 2025–V 2026 vs VIII 2025–VII 2026</small></td>
        <td class="num">532 / 586</td>
        <td class="num"><strong>423</strong></td>
        <td class="num">5 (1,2%)</td>
        <td class="num"><span class="tbl-pill mid">417 (98,6%)</span></td>
        <td class="num">40 (9,5%)</td>
      </tr>
      <tr>
        <td><strong>Eksport #2 vs Eksport #3</strong><br><small style="color:var(--mu)">VIII 2025–VII 2026 vs XII 2025–XI 2026</small></td>
        <td class="num">586 / 510</td>
        <td class="num"><strong>356</strong></td>
        <td class="num">299 (84,0%)</td>
        <td class="num">0 (0,0%)</td>
        <td class="num"><span class="tbl-pill mid">57 (16,0%)</span></td>
      </tr>
    </tbody>
  </table>
</div>

<div class="key-findings">
  <div class="key-findings-title">Co oznaczają te liczby w praktyce?</div>
  <ul>
    <li><strong>Zmiana precyzji po stronie serwerów Toyoty (98,6% rozbieżności tekstowych!):</strong> W starszym eksporcie (#1) dystans i spalanie zapisywane były z dokładnością do <strong>2 miejsc po przecinku</strong> (np. <code>8,32 km</code> i <code>4,51 l/100km</code>), natomiast w nowszych eksportach (#2 i #3) te same historyczne przejazdy zostały zaokrąglone do <strong>1 miejsca po przecinku</strong> (<code>8,3 km</code> i <code>4,5 l/100km</code>). W Excelu funkcja „Usuń duplikaty” potraktowałaby 417 z 423 jazd jako zupełnie nowe przejazdy, dublując przebieg!</li>
    <li><strong>Wsteczne aktualizacje bazy adresowej (9,5% – 16,0% wierszy):</strong> Nawet gdy oba pliki mają tę samą precyzję (#2 vs #3), aż w <code>57</code> przypadkach dostawca map zaktualizował nazwę trasy ekspresowej, numer posesji lub kod pocztowy dla dawno zakończonej jazdy.</li>
    <li><strong>Jak rozwiązuje to MyAutoStats:</strong> Silnik łączenia plików dopasowuje jazdy po parze znaczników czasu startu i mety ISO, odrzuca <code>779</code> duplikatów i <strong>automatycznie zachowuje wariant o wyższej precyzji (2 miejsca po przecinku — 625 ulepszonych rekordów w mojej próbie)</strong>.</li>
  </ul>
</div>

<h2>3. Specyfikacja 7 kolumn surowego pliku CSV z MyToyota</h2>
<p>Plik otwierany w Notatniku rozdzielany jest średnikami (<code>;</code>), a dwie kolumny ze znacznikami czasu posiadają puste nagłówki:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Kolumna</th>
        <th>Nagłówek w pliku PL</th>
        <th>Format danych i uwagi techniczne</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><code>1</code></td>
        <td><code>Wyjazd</code></td>
        <td>Pełny adres startu z geokodowania wstecznego (ulica, kod, miasto, województwo, kraj).</td>
      </tr>
      <tr>
        <td><code>2</code></td>
        <td><em>(pusty nagłówek)</em></td>
        <td>Czas startu <code>ISO 8601</code> ze zmiennym offsetem letnim/zimowym (<code>+02:00</code> / <code>+01:00</code>).</td>
      </tr>
      <tr>
        <td><code>3</code></td>
        <td><code>Cel</code></td>
        <td>Pełny adres zakończenia przejazdu (zgaszenia zapłonu).</td>
      </tr>
      <tr>
        <td><code>4</code></td>
        <td><em>(pusty nagłówek)</em></td>
        <td>Czas zakończenia <code>ISO 8601</code> (różnica kolumn 4 i 2 daje dokładny czas jazdy co do sekundy).</td>
      </tr>
      <tr>
        <td><code>5</code></td>
        <td><code>Przejechany dystans (km)</code></td>
        <td>Liczba z przecinkiem dziesiętnym (<code>0,1</code> lub <code>0,01</code> w zależności od wersji eksportu).</td>
      </tr>
      <tr>
        <td><code>6</code></td>
        <td><code>Zużycie paliwa (l/100km)</code></td>
        <td>Średnie spalanie odcinka; pomnożone przez <code>dystans / 100</code> daje dokładną liczbę spalonych litrów.</td>
      </tr>
      <tr>
        <td><code>7</code></td>
        <td><code>Kategoria podróży</code></td>
        <td>Etykieta nadana w aplikacji (np. <code>Prywatne</code> / <code>Służbowe</code> / brak kategorii).</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>4. Bezpieczeństwo danych: adresy domowe i numer VIN</h2>
<p>Domyślna nazwa pliku generowanego przez aplikację zaczyna się od 17-znakowego numeru <strong>VIN</strong> pojazdu, a każdy wiersz zawiera dokładne adresy postoju. Właśnie dlatego <strong>MyAutoStats przetwarza pliki w 100% lokalnie w pamięci przeglądarki (zero wysyłania na serwer)</strong>, a przycisk <strong>„Ukryj adresy”</strong> jednym kliknięciem maskuje ulice, numery domów, kody pocztowe oraz numer VIN przed udostępnieniem ekranu.</p>
<p>Gdy masz już gotowy plik CSV, sprawdź również <a href="../aplikacja-mytoyota-przewodnik-jazdy-hybrydowej-statystyki/">czego brakuje w Przewodniku jazdy hybrydowej MyToyota</a> albo zamień swój rok za kółkiem w grafikę dzięki <a href="../re-auto-roczne-podsumowanie-jazdy-samochodem/">generatorowi karty [re:auto]</a>. Jeśli chcesz zobaczyć, jakie wnioski da się policzyć z jednego rocznego pliku, zerknij na <a href="../roczny-koszt-paliwa-toyota-corolla-hybrid-10-tys-km/">roczny rachunek z 10 129 km</a> i <a href="../hybryda-czy-benzyna-realne-koszty-paliwa-punkt-zwrotu/">porównanie kosztów hybryda vs benzyna</a>.</p>

<div class="key-findings">
  <div class="key-findings-title">Eksport z Lexus Link+ oraz Volvo Cars (krótka ściągawka)</div>
  <ul>
    <li><strong>Lexus Link+ (Europa):</strong> aplikacja korzysta z tej samej platformy usług co MyToyota. Zależnie od rocznika, generacji multimediów i kraju, przejdź do <em>Ekran główny / Usługi → Hybrid Coaching (lub EV Coaching / Driving Analytics) → Szczegóły → ikona pobierania</em>, wybierz zakres dat, wszystkie przejazdy i format <strong>Excel</strong> (generuje plik <code>.csv</code>). Parser obsługuje zarówno polskie, jak i angielskie nagłówki (np. <code>Trip length (km)</code>, <code>Fuel Consumption (l/100km)</code>) oraz separatory <code>;</code> i <code>,</code>.</li>
    <li><strong>Volvo Cars (PHEV / EV / ICE):</strong> kokpit automatycznie wykrywa dziennik podróży Volvo z kolumnami <code>Started</code>, <code>Stopped</code>, <code>Duration</code>, <code>Distance</code>, <code>litres</code> oraz opcjonalnymi <code>Battery consumption (kWh)</code> i licznikiem (odometer), wyświetlając spalanie i zużycie energii <code>kWh/100 km</code> równolegle.</li>
  </ul>
</div>
""",
            "faq": [
                {
                    "q": "Dlaczego należy wybrać format Excel, a nie PDF podczas eksportu z MyToyota?",
                    "a": "Opcja „Excel” w aplikacji MyToyota generuje ustrukturyzowany plik tekstowy .csv ze znacznikami czasu co do sekundy, dokładnym dystansem i spalaniem każdego przejazdu. Plik PDF zawiera jedynie spłaszczony wydruk bez możliwości filtrowania, sklejania postojów i łączenia wielu miesięcy."
                },
                {
                    "q": "Czy mogę wrzucić do MyAutoStats kilka plików CSV z nakładającymi się datami?",
                    "a": "Tak — to wręcz zalecane. W mojej próbie 3 nakładających się eksportów (1 655 wierszy) algorytm automatycznie odfiltrował 779 duplikatów i zachował wyższą, 2-miejscową precyzję dla 625 przejazdów."
                }
            ]
        },
        "en": {
            "slug": "how-to-export-mytoyota-trips-csv",
            "tag": "CSV Guide & Data Audit",
            "read_time": "6 min read",
            "seo_title": "Export MyToyota Trips to CSV & Excel — MyAutoStats",
            "title": "How to Export MyToyota Trip History to CSV / Excel and Merge Multi-Year Logs (Visual Guide + Data Audit)",
            "meta_desc": "4-step visual guide to exporting MyToyota CSV logs, plus an audit of 1,655 rows explaining why 98.6% of overlapping trips differ in decimal rounding.",
            "lead": "The MyToyota app can export detailed trip-by-trip CSV logs, though the export button is tucked inside Hybrid Coaching—and merging overlapping files in Excel exposes subtle rounding shifts and geocoding updates. Follow the 4-step screenshot guide and explore my data audit of 1,655 exported rows.",
            "body_html": """
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Audited CSV Rows</span>
    <span class="rkpi-val" style="color:var(--accent)">1,655</span>
    <span class="rkpi-sub">merged → 876 unique drives</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Rounding Mismatches</span>
    <span class="rkpi-val" style="color:var(--gold)">98.6%</span>
    <span class="rkpi-sub">417 of 423 overlapping trips</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Precision Upgrades</span>
    <span class="rkpi-val" style="color:var(--grn)">625</span>
    <span class="rkpi-sub">2-decimal records preserved</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Street Label Updates</span>
    <span class="rkpi-val" style="color:var(--tx)">97</span>
    <span class="rkpi-sub">reverse-geocoding refreshes</span>
  </div>
</div>

<h2>1. Step-by-Step: Exporting Your MyToyota CSV File</h2>
<ol>
  <li>Open the <strong>MyToyota</strong> app on your phone, scroll down the <strong>Home</strong> screen past the service card to <strong>“Hybrid Coaching”</strong>, and tap <strong>“Details”</strong>.</li>
  <li>On the <em>Hybrid Coaching</em> screen, tap the <strong>download arrow icon</strong> in the top-right corner.</li>
  <li>On the <strong>Export</strong> screen, pick your <strong>From / To</strong> date range, select <strong>All</strong> trip categories, choose <strong>“Excel”</strong> (not PDF) under file type, and tap the red <strong>“Export”</strong> button.</li>
  <li>When the CSV preview opens, tap the share button / file header and choose <strong>“Save to Files”</strong> (or send it to your computer), then drop the <code>.csv</code> straight into <strong>MyAutoStats</strong>.</li>
</ol>

<p><small style="color:var(--mu)">Note: the mobile screenshots below were captured in the Polish MyToyota app interface; the layout and icon positions are identical in the English version, and every button label is translated into English above each screen.</small></p>
<div class="guide-shots-grid">
  <figure class="guide-shot-card">
    <figcaption class="guide-shot-head">
      <span class="guide-shot-num">Step 01</span>
      <div class="guide-shot-title">Hybrid Coaching → Details</div>
      <div class="guide-shot-desc">Scroll down on the MyToyota home tab below the service section and tap “Details” on the Hybrid Coaching card.</div>
    </figcaption>
    <div class="guide-shot-frame">
      <img src="../../../assets/guide/mytoyota-csv-krok-1-przewodnik-jazdy.png" alt="MyToyota home screen showing the Hybrid Coaching card and Details button" width="472" height="1024" loading="lazy" decoding="async">
    </div>
  </figure>

  <figure class="guide-shot-card">
    <figcaption class="guide-shot-head">
      <span class="guide-shot-num">Step 02</span>
      <div class="guide-shot-title">Download Icon in the Top-Right Corner</div>
      <div class="guide-shot-desc">Inside Hybrid Coaching, tap the download arrow icon in the top-right corner of the screen.</div>
    </figcaption>
    <div class="guide-shot-frame">
      <img src="../../../assets/guide/mytoyota-csv-krok-2-ikona-pobierania.png" alt="MyToyota Hybrid Coaching screen with the top-right download icon" width="472" height="1024" loading="lazy" decoding="async">
    </div>
  </figure>

  <figure class="guide-shot-card">
    <figcaption class="guide-shot-head">
      <span class="guide-shot-num">Step 03</span>
      <div class="guide-shot-title">Date Range, All Trips &amp; File Type: Excel</div>
      <div class="guide-shot-desc">Choose From / To dates, keep Trip Category on “All”, select “Excel” (instead of PDF), and tap “Export”.</div>
    </figcaption>
    <div class="guide-shot-frame">
      <img src="../../../assets/guide/mytoyota-csv-krok-3-zakres-dat-excel.png" alt="MyToyota Export screen selecting date range, All categories, and Excel file format" width="472" height="1024" loading="lazy" decoding="async">
    </div>
  </figure>

  <figure class="guide-shot-card">
    <figcaption class="guide-shot-head">
      <span class="guide-shot-num">Step 04</span>
      <div class="guide-shot-title">Save to Files &amp; Upload to MyAutoStats</div>
      <div class="guide-shot-desc">Save the generated CSV spreadsheet to Files on your phone (or send to desktop) and upload it to MyAutoStats.</div>
    </figcaption>
    <div class="guide-shot-frame">
      <img src="../../../assets/guide/mytoyota-csv-krok-4-zapisz-w-plikach.jpg" alt="MyToyota CSV spreadsheet preview with Save to Files menu on iPhone" width="472" height="1024" loading="lazy" decoding="async">
    </div>
  </figure>
</div>

<h2>2. Data Audit: 3 Overlapping CSV Exports, Duplicates &amp; Rounding</h2>
<p>Drivers who export MyToyota logs (Corolla, RAV4, Yaris Cross, C-HR, and other connected models) every few months often paste files into Excel and click “Remove Duplicates.” I cross-audited three overlapping CSV exports from a <strong>2024 Toyota Corolla Hybrid Touring Sports</strong> (<code>1,655</code> total rows across 2025–2026) and uncovered why naive row deduplication corrupts mileage totals:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Compared Export Pair</th>
        <th class="num">Rows A / B</th>
        <th class="num">Overlapping</th>
        <th class="num">Byte-Identical</th>
        <th class="num">0.01 vs 0.1 Diff</th>
        <th class="num">Address Updated</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Export #1 vs. Export #2</strong><br><small style="color:var(--mu)">Jun 2025–May 2026 vs. Aug 2025–Jul 2026</small></td>
        <td class="num">532 / 586</td>
        <td class="num"><strong>423</strong></td>
        <td class="num">5 (1.2%)</td>
        <td class="num"><span class="tbl-pill mid">417 (98.6%)</span></td>
        <td class="num">40 (9.5%)</td>
      </tr>
      <tr>
        <td><strong>Export #2 vs. Export #3</strong><br><small style="color:var(--mu)">Aug 2025–Jul 2026 vs. Dec 2025–Nov 2026</small></td>
        <td class="num">586 / 510</td>
        <td class="num"><strong>356</strong></td>
        <td class="num">299 (84.0%)</td>
        <td class="num">0 (0.0%)</td>
        <td class="num"><span class="tbl-pill mid">57 (16.0%)</span></td>
      </tr>
    </tbody>
  </table>
</div>

<div class="key-findings">
  <div class="key-findings-title">Why Naive Excel Merging Fails</div>
  <ul>
    <li><strong>Backend precision shift (98.6% row text mismatch):</strong> Export #1 stored distance and fuel economy to <strong>2 decimal places</strong> (e.g., <code>8.32 km</code>, <code>4.51 l/100km</code>), whereas later exports rounded those exact historical drives to <strong>1 decimal place</strong> (<code>8.3 km</code>, <code>4.5 l/100km</code>). Excel’s “Remove Duplicates” treats 417 of 423 shared trips as brand-new rows, doubling your mileage!</li>
    <li><strong>Retroactive reverse-geocoding updates (9.5%–16.0% of overlapping rows):</strong> Even when decimal precision matched (#2 vs. #3), <code>57</code> historical trips received updated street names or expressway numbers on the backend.</li>
    <li><strong>How MyAutoStats solves both:</strong> MyAutoStats’ merge engine keys trips by exact ISO departure/arrival timestamps, strips all <code>779</code> duplicates, and <strong>automatically keeps the higher-precision 2-decimal record (625 precision upgrades in this sample)</strong>.</li>
  </ul>
</div>

<h2>3. MyToyota Raw CSV 7-Column Schema Reference</h2>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Column</th>
        <th>Field Content</th>
        <th>Format &amp; Parsing Notes</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><code>1</code></td>
        <td>Departure Address</td>
        <td>Reverse-geocoded street, postal code, city, region, and country.</td>
      </tr>
      <tr>
        <td><code>2</code></td>
        <td><em>(blank header)</em></td>
        <td>Departure timestamp in <code>ISO 8601</code> with DST-aware UTC offset (<code>+01:00</code> / <code>+02:00</code>).</td>
      </tr>
      <tr>
        <td><code>3</code></td>
        <td>Destination Address</td>
        <td>Reverse-geocoded arrival address at ignition-off.</td>
      </tr>
      <tr>
        <td><code>4</code></td>
        <td><em>(blank header)</em></td>
        <td>Arrival <code>ISO 8601</code> timestamp (exact second-level trip duration).</td>
      </tr>
      <tr>
        <td><code>5</code></td>
        <td>Distance (km)</td>
        <td>Locale decimal separator (comma or dot), <code>0.1</code> or <code>0.01</code> precision.</td>
      </tr>
      <tr>
        <td><code>6</code></td>
        <td>Fuel Consumption</td>
        <td>Segment <code>l/100km</code>; multiplied by <code>distance / 100</code> yields exact liters burned.</td>
      </tr>
      <tr>
        <td><code>7</code></td>
        <td>Trip Category</td>
        <td>User tag (e.g., Private / Business / blank).</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>4. Keeping Your Home Address &amp; VIN Private</h2>
<p>MyToyota CSV filenames start with your 17-character <strong>VIN</strong>, and every row contains street-level start and end addresses. In <strong>MyAutoStats</strong>, 100% of parsing runs locally inside your browser—zero server uploads—and clicking <strong>“Hide addresses”</strong> masks every street, postal code, and VIN down to city names for safe screenshot sharing.</p>
<p>Once your CSV is exported, see <a href="../mytoyota-app-hybrid-coaching-stats-guide/">what MyToyota Hybrid Coaching misses</a> or turn your annual log into a shareable card with <a href="../re-auto-annual-car-driving-summary-wrapped/">[re:auto]</a>. To see what a full year of exported CSV logs looks like in practice, browse my <a href="../toyota-corolla-hybrid-annual-fuel-cost-10000-km/">10,129 km annual fuel bill</a> and <a href="../hybrid-vs-gas-real-fuel-cost-break-even/">hybrid vs. gas break-even calculator</a>.</p>

<div class="key-findings">
  <div class="key-findings-title">Lexus Link+ &amp; Volvo Cars CSV Quick Guide</div>
  <ul>
    <li><strong>Lexus Link+ (Europe):</strong> uses the same connected-services platform as MyToyota. Depending on model year, multimedia generation, and region, open <em>Home / Services → Hybrid Coaching (or EV Coaching / Driving Analytics) → Details → download icon</em>, pick a date range, <strong>All trips</strong>, and <strong>Excel</strong> (saves a <code>.csv</code> file). Both semicolon and comma delimiters plus English headers such as <code>Trip length (km)</code> and <code>Fuel Consumption (l/100km)</code> work automatically.</li>
    <li><strong>Volvo Cars (PHEV / EV / ICE):</strong> the cockpit automatically detects Volvo driving journal exports (<code>Started</code>, <code>Stopped</code>, <code>Duration</code>, <code>Distance</code>, <code>litres</code>, optional <code>Battery consumption (kWh)</code> and odometer) and unlocks dual-fuel <code>kWh/100 km</code> telemetry.</li>
  </ul>
</div>
""",
            "faq": [
                {
                    "q": "Why must I choose Excel instead of PDF when exporting from MyToyota?",
                    "a": "Selecting “Excel” exports a structured semicolon-delimited .csv file with second-level ISO timestamps, exact distances, and per-trip fuel consumption—whereas PDF exports a flat document that cannot be merged or filtered."
                },
                {
                    "q": "Can I upload multiple MyToyota CSV exports with overlapping dates?",
                    "a": "Yes. Across my 1,655-row audit of 3 overlapping exports, MyAutoStats automatically removed 779 duplicate timestamps while retaining 2-decimal precision on 625 trips."
                }
            ]
        }
    }
]


PRIVACY_PAGES = {
    "pl": {
        "title": "Polityka prywatności, pliki cookie i instrukcja — MyAutoStats",
        "meta_desc": "Polityka prywatności i cookies MyAutoStats (RODO, GA4, AdSense): 100% lokalne przetwarzanie CSV, dziennik tankowań, backup JSON i instrukcja.",
        "h1": "Polityka prywatności, cookies i instrukcja",
        "lead": "Jak MyAutoStats chroni Twoje dane z przejazdów CSV (100% przetwarzanie lokalne na urządzeniu), jak działają pliki cookie, analityka i linki zewnętrzne oraz jak liczymy statystyki spalania.",
        "body_html": """
<p class="art-updated"><strong>Ostatnia aktualizacja:</strong> 24 grudnia 2026 r.</p>

<h2>1. Prywatność danych z plików CSV (100% przetwarzanie lokalne)</h2>
<ul>
  <li><strong>Zero wysyłki plików CSV na serwer:</strong> Wszystkie pliki <code>.csv</code> wgrywane do aplikacji <strong>MyAutoStats</strong> są odczytywane i analizowane wyłącznie w pamięci Twojej przeglądarki (<code>FileReader</code>). Żadne pliki CSV, adresy wyjazdu/celu, numery VIN ani wyliczone statystyki nie są przesyłane na nasz serwer ani udostępniane podmiotom trzecim. (Wersja offline <code>myautostats.html</code> wymusza dodatkowo twardą blokadę <code>connect-src 'none'</code>).</li>
  <li><strong>Pamięć lokalna (<code>IndexedDB</code> + <code>localStorage</code>), dziennik tankowań i backup JSON:</strong> Wgrane pliki CSV (<code>files</code>), wpisy dziennika tankowań i kalibracji dystrybutora (<code>refuels</code>) oraz ustawienia sklejania postojów, profile i preferencje (<code>settings</code>: motyw, język, jednostki, waluta) zapisują się wyłącznie lokalnie na Twoim urządzeniu. Ręczny eksport i import pełnego backupu <code>.json</code> odbywa się w całości lokalnie między przeglądarką a Twoim dyskiem. Przycisk <strong>„Usuń CSV”</strong> (lub wyczyszczenie bazy) natychmiast i trwale kasuje lokalne dane z <code>IndexedDB</code>. <strong>„Zobacz Demo”</strong> generuje fikcyjne trasy wyłącznie w pamięci RAM.</li>
  <li><strong>Service Worker (PWA):</strong> Na żywej witrynie Service Worker buforuje w pamięci przeglądarki <em>wyłącznie</em> powłokę aplikacji (pliki HTML głównych widoków, CSS, JS, lokalne czcionki i ikony). Nigdy nie zapisuje w cache plików <code>.csv</code>, backupów <code>.json</code>, bazy <code>IndexedDB</code> ani żądań zewnętrznych.</li>
  <li><strong>Tryb „Ukryj adresy” oraz automatyczna prywatność karty rocznej:</strong> Przełącznik „Ukryj adresy” maskuje nazwy ulic, numery domów, kody pocztowe i 17-znakowe numery VIN w kokpicie i eksportach (zostawiając tylko nazwy miejscowości). Roczna karta <strong>[re:auto]</strong> ma prywatność wymuszoną automatycznie — nigdy nie zawiera ulic, numerów domów, VIN ani dat rekordów i serii.</li>
</ul>

<h2>2. Pliki cookie, Google AdSense, analityka i linki zewnętrzne (RODO)</h2>
<ul>
  <li><strong>Reklamy Google AdSense i pliki cookie:</strong> Na wybranych stronach redakcyjnych serwisu mogą być wyświetlane reklamy dostarczane przez <strong>Google AdSense</strong> (Google Ireland Limited). Zewnętrzni dostawcy, w tym Google, wykorzystują pliki cookie (m.in. reklamowe pliki cookie Google) do wyświetlania reklam na podstawie wcześniejszych wizyt użytkownika w tym serwisie lub w innych witrynach internetowych.</li>
  <li><strong>Zarządzanie zgodą i rezygnacja z personalizacji reklam:</strong> Przy pierwszej wizycie z obszaru EOG/UK możesz wybrać preferencje zgody w banerze CMP. W dowolnym momencie możesz wyłączyć personalizację reklam Google w <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Ustawieniach reklam Google</a>, zapoznać się z tym, <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">jak Google wykorzystuje dane i pliki cookie w reklamach</a>, lub zrezygnować z reklam spersonalizowanych dostawców zewnętrznych na <a href="https://www.youronlinechoices.eu/" target="_blank" rel="noopener noreferrer">youronlinechoices.eu</a> oraz <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">aboutads.info</a>.</li>
  <li><strong>Analityka ruchu (Google Tag Manager i Google Analytics 4):</strong> Serwis korzysta z <strong>Google Tag Manager</strong> (<code>GTM-MB9KRK4Z</code>) oraz <strong>Google Analytics 4</strong> (<code>G-HM6F8YX41V</code>) do mierzenia zagregowanego ruchu i podstawowych interakcji z interfejsem (np. kliknięcie Demo, pobranie karty <code>[re:auto]</code>, użycie kalkulatora, dodanie wpisu tankowania lub eksport backupu bez treści danych). Narzędzia te <strong>nie mają dostępu do zawartości plików CSV</strong>, adresów ani numerów VIN wgranych lokalnie w kokpicie.</li>
  <li><strong>Aktywne linki polecające i wsparcie projektu:</strong> W polskiej wersji serwisu umieszczamy wyraźnie oznaczony link polecający do porównywarki OC/AC <strong>Mubi</strong> (atrybut <code>rel="sponsored"</code>, etykieta „Link polecający”) oraz dobrowolny link wsparcia twórcy w serwisie <strong>buycoffee.to</strong> (<code>buycoffee.to/autostats</code>). Kliknięcie przenosi do zewnętrznego serwisu działającego według własnej polityki prywatności.</li>
  <li><strong>Czcionki (self-hosted) i Mapy:</strong> Kroje pisma <code>IBM Plex Sans</code> i <code>JetBrains Mono</code> (pliki <code>.woff2</code>) są hostowane lokalnie bezpośrednio z domeny <code>myautostats.com</code> — przeglądarka nie pobiera ich z serwerów Google Fonts. Linki do Google Maps otwierają się w nowej karcie dopiero po świadomym kliknięciu przez użytkownika.</li>
</ul>

<h2>3. Administrator danych i prawa użytkownika (RODO)</h2>
<p>Właścicielem serwisu <strong>MyAutoStats</strong> jest <strong>Wojciech Latacz</strong> (<a href="mailto:info@myautostats.com">info@myautostats.com</a>). Ponieważ serwis nie wymaga zakładania konta ani nie zbiera plików CSV na serwerze, jedynymi danymi osobowymi, jakie możesz przekazać bezpośrednio administratorowi, są dane zawarte w korespondencji e-mail (przetwarzane wyłącznie w celu udzielenia odpowiedzi lub dodania obsługi zgłoszonego formatu CSV). Masz prawo żądać dostępu do korespondencji, jej sprostowania lub usunięcia, pisząc na adres <a href="mailto:info@myautostats.com">info@myautostats.com</a>.</p>

<h2>4. Jak wyeksportować plik CSV (MyToyota / Lexus Link+ / Volvo / inne)?</h2>
<ol>
  <li>Otwórz aplikację <strong>MyToyota</strong> lub <strong>Lexus Link+</strong> na telefonie (w <strong>Volvo Cars</strong> wyeksportuj dziennik podróży do CSV).</li>
  <li>Przewiń w dół do sekcji <strong>„Przewodnik jazdy hybrydowej”</strong> i kliknij <strong>„Szczegóły”</strong>.</li>
  <li>Kliknij ikonę <strong>pobierania</strong> w prawym górnym rogu, wybierz <strong>zakres dat</strong> i kliknij <strong>„Eksportuj do Excela”</strong>.</li>
  <li>Przeciągnij zapisany plik <code>.csv</code> na stronę startową MyAutoStats — możesz dodać kilka plików naraz (duplikaty zostaną automatycznie scalone z zachowaniem wyższej precyzji). Dla innych marek możesz użyć ręcznego <strong>mappera kolumn CSV</strong> bezpośrednio w kokpicie.</li>
</ol>

<h2>5. Metodologia obliczeń, sklejanie postojów i eksporty</h2>
<ul>
  <li><strong>Ważone spalanie dystansem:</strong> Średnie spalanie liczone jest zawsze jako suma spalonych litrów podzielona przez łączny dystans (<code>ΣL / Σkm × 100</code>), a nie błędna średnia arytmetyczna przejazdów.</li>
  <li><strong>Sklejanie krótkich postojów:</strong> W pasku filtrów możesz włączyć łączenie odcinków rozdzielonych krótką przerwą (≤ 5, 10, 15 lub 30 min, opcjonalnie z warunkiem tego samego rejonu). Kilometry i litry sumują się, a czas postoju nie zaniża średniej prędkości jazdy.</li>
  <li><strong>Roczna karta podsumowania ([re:auto] PNG) i eksporty:</strong> Moduł <strong>[re:auto]</strong> generuje pionową kartę 1080 × 1350 px (4:5) bez ulic, VIN i dat. Z menu eksportu zapiszesz też widok do PDF, wygenerujesz kartę 1200×740 PNG, wyeksportujesz przefiltrowane przejazdy i raport miesięczny do Excela (<code>.csv</code> z ochroną przed CSV Formula Injection), zapiszesz pełny lokalny backup <code>.json</code> albo skopiujesz podsumowanie tekstowe.</li>
</ul>

<h2>6. Kontakt, regulamin i dodatkowe informacje</h2>
<p>Więcej o celu projektu i metodologii przeczytasz na stronie <a href="/pl/o-projekcie/">O projekcie</a>, zasady korzystania z serwisu i zastrzeżenia prawne znajdziesz w <a href="/pl/regulamin/">Regulaminie</a>, a bezpośrednie dane kontaktowe i instrukcję przesyłania plików CSV z innych marek w zakładce <a href="/pl/kontakt/">Kontakt</a>.</p>
"""
    },
    "en": {
        "title": "Privacy Policy, Cookies & User Guide — MyAutoStats",
        "meta_desc": "MyAutoStats privacy & cookie policy (GDPR, GA4, AdSense): 100% local CSV processing, refuel log, JSON backup, self-hosted fonts, and user guide.",
        "h1": "Privacy Policy, Cookies & Guide",
        "lead": "How MyAutoStats protects your CSV trip logs (100% local browser processing), how cookies, analytics, and external links work, and how fuel metrics are computed.",
        "body_html": """
<p class="art-updated"><strong>Last updated:</strong> December 24, 2026</p>

<h2>1. CSV Trip Data Privacy (100% Local Browser Processing)</h2>
<ul>
  <li><strong>Zero server uploads of your CSV files:</strong> Every <code>.csv</code> file you load into <strong>MyAutoStats</strong> is parsed and analyzed strictly inside your browser memory (<code>FileReader</code>). Neither the author nor any backend server ever receives, stores, or transmits your CSV files, street addresses, VINs, or trip statistics. (The standalone offline bundle <code>myautostats.html</code> additionally enforces <code>connect-src 'none'</code>).</li>
  <li><strong>Local storage (<code>IndexedDB</code> + <code>localStorage</code>), Refuel Log &amp; JSON backup:</strong> Imported CSV files (<code>files</code>), tank-to-tank refuel entries (<code>refuels</code>), and stop-stitching rules, profiles, units, currency, language, and theme preferences (<code>settings</code>) stay strictly on your device. Exporting or restoring a full <code>.json</code> backup runs solely between your browser and your local disk. Clicking <strong>“Clear CSV”</strong> permanently deletes local records from <code>IndexedDB</code> immediately. <strong>“Try Demo”</strong> generates synthetic trips in RAM only.</li>
  <li><strong>Service Worker (PWA):</strong> On the live website, the Service Worker caches <em>only</em> the static app shell (core view HTML, CSS, JS, self-hosted fonts, and icons). It never caches user <code>.csv</code> files, <code>.json</code> backups, <code>IndexedDB</code> data, or third-party requests.</li>
  <li><strong>“Hide addresses” mode &amp; automatic annual card privacy:</strong> Enabling “Hide addresses” masks streets, house numbers, postal codes, and 17-character VINs down to city names. The annual <strong>[re:auto]</strong> PNG card enforces privacy automatically — it never displays street addresses, house numbers, VINs, or record/streak dates.</li>
</ul>

<h2>2. Cookies, Google AdSense, Analytics &amp; External Links (GDPR)</h2>
<ul>
  <li><strong>Google AdSense &amp; advertising cookies:</strong> Selected editorial pages on this website may display ads served by <strong>Google AdSense</strong> (Google Ireland Limited). Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites on the Internet.</li>
  <li><strong>Consent management &amp; opting out of personalized ads:</strong> Visitors from the EEA/UK can manage consent preferences via the CMP banner. You can opt out of personalized advertising at any time via <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>, read <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">how Google uses cookies and data in advertising</a>, or manage third-party vendor cookies at <a href="https://www.youronlinechoices.eu/" target="_blank" rel="noopener noreferrer">youronlinechoices.eu</a> and <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">aboutads.info</a>.</li>
  <li><strong>Traffic analytics (Google Tag Manager &amp; Google Analytics 4):</strong> This site uses <strong>Google Tag Manager</strong> (<code>GTM-MB9KRK4Z</code>) and <strong>Google Analytics 4</strong> (<code>G-HM6F8YX41V</code>) to measure aggregate traffic and basic UI interactions (e.g., Demo clicks, <code>[re:auto]</code> card downloads, calculator usage, refuel log or backup actions without payload contents). Neither tool has <strong>any access to local CSV files</strong>, street addresses, or VINs loaded inside the browser cockpit.</li>
  <li><strong>Active referral &amp; support links:</strong> Optional creator support links point to <strong>buycoffee.to</strong> (<code>buycoffee.to/autostats</code>). Outbound referral links marked with <code>rel="sponsored"</code> appear only on selected localized pages (currently the Polish OC/AC insurance comparison via Mubi on <code>/pl/</code>). External websites operate under their own privacy policies.</li>
  <li><strong>Self-hosted fonts &amp; Google Maps:</strong> Typography (<code>IBM Plex Sans</code>, <code>JetBrains Mono</code> variable <code>.woff2</code> files) is self-hosted directly from <code>myautostats.com</code> — your browser makes no requests to Google Fonts. Google Maps links open in a new tab only when you click a “Maps” button.</li>
</ul>

<h2>3. Data Controller &amp; Your Rights (GDPR)</h2>
<p><strong>MyAutoStats</strong> is operated by <strong>Wojciech Latacz</strong> (<a href="mailto:info@myautostats.com">info@myautostats.com</a>). Because the site requires no account and never uploads your CSV files to any server, the only personal data you may share directly is email correspondence (processed solely to reply to your inquiry or add support for a submitted car brand CSV format). You may request access to, correction of, or deletion of your correspondence at any time by emailing <a href="mailto:info@myautostats.com">info@myautostats.com</a>.</p>

<h2>4. How to Export Your CSV (MyToyota / Lexus Link+ / Volvo / Other)</h2>
<ol>
  <li>Open the <strong>MyToyota</strong> or <strong>Lexus Link+</strong> app on your phone (for <strong>Volvo Cars</strong>, export your driving journal as CSV).</li>
  <li>Scroll down to <strong>“Hybrid Coaching”</strong> and tap <strong>“Details”</strong>.</li>
  <li>Tap the <strong>download icon</strong> in the top-right corner, select a <strong>date range</strong>, and tap <strong>“Export to Excel”</strong>.</li>
  <li>Drag and drop the saved <code>.csv</code> file into MyAutoStats — overlapping trips are automatically deduplicated while preserving higher decimal precision. For other car apps, use the built-in <strong>Universal CSV Mapper</strong> directly inside the cockpit.</li>
</ol>

<h2>5. Methodology, Stop Stitching &amp; Exports</h2>
<ul>
  <li><strong>Distance-weighted fuel economy:</strong> Average fuel consumption is always computed as total liters divided by total distance (<code>ΣL / Σkm × 100</code>), avoiding misleading unweighted trip averages.</li>
  <li><strong>Stop stitching:</strong> Combine trip segments separated by short stops (≤ 5, 10, 15, or 30 min, optionally requiring the same stop area). Kilometers and liters sum accurately while idle stop time never drags down your average driving speed.</li>
  <li><strong>Annual Summary Card ([re:auto] PNG) &amp; exports:</strong> The <strong>[re:auto]</strong> module generates a vertical 1080 × 1350 px (4:5) shareable card with zero street addresses, VINs, or dates. You can also print/save to PDF, export a 1200×740 PNG card, export filtered trips and monthly summaries to Excel (<code>.csv</code> with CSV Formula Injection protection), save a full local <code>.json</code> backup, or copy a text summary.</li>
</ul>

<h2>6. About, Terms &amp; Contact</h2>
<p>Learn more about the project background and methodology on our <a href="/en/about/">About page</a>, review usage rules and trademark disclaimers in our <a href="/en/terms/">Terms of Use</a>, or reach out with questions and sample CSV files from other car brands via our <a href="/en/contact/">Contact page</a>.</p>
"""
    }
}

ABOUT_PAGES = {
    "pl": {
        "title": "O projekcie i metodologii — MyAutoStats",
        "meta_desc": "Cel powstania MyAutoStats, autor (Wojciech Latacz), metodologia ważonego spalania z CSV i zasady niezależnych raportów telemetrycznych.",
        "h1": "O projekcie MyAutoStats",
        "lead": "Niezależny kokpit telemetrii samochodowej w przeglądarce i baza raportów opartych na prawdziwych, długoterminowych logach przejazdów — bez katalogowych obietnic WLTP.",
        "body_html": """
<h2>Dlaczego powstał MyAutoStats?</h2>
<p>Nowoczesne aplikacje samochodowe (takie jak MyToyota) rejestrują setki przejazdów z dokładnym czasem, dystansem i spalaniem, ale na ekranie telefonu pokazują jedynie uproszczoną listę pojedynczych odcinków. Gdy chcesz sprawdzić, <strong>ile naprawdę pali Twoje auto zimą w porównaniu z latem</strong>, ile kosztują krótkie 3-kilometrowe dojazdy na zimnym silniku albo jak wypada autostrada 120 vs 140 km/h — aplikacja producenta nie daje na to odpowiedzi.</p>
<p>Eksport do pliku CSV teoretycznie rozwiązuje problem, ale w praktyce wymaga ręcznego czyszczenia formatów dat, usuwania duplikatów z nakładających się miesięcy, łączenia tras przerwanych krótkim postojem na stacji i liczenia średniej ważonej dystansem zamiast błędnej średniej arytmetycznej. <strong>MyAutoStats</strong> automatyzuje cały ten proces w 1 sekundę, całkowicie lokalnie na urządzeniu kierowcy.</p>

<h2>Zasady redakcyjne</h2>
<p>Sposób liczenia (średnia ważona dystansem, sklejanie postojów, deduplikacja plików) opisuję szczegółowo w sekcji poniżej. Tutaj — zasady, którymi kieruję się, publikując raporty:</p>
<ul>
  <li><strong>Dane pierwotne zamiast domysłów:</strong> Raporty w sekcji <a href="/pl/analizy/">Analizy i raporty</a> powstają na podstawie realnych, wielomiesięcznych logów CSV (tysiące przejechanych kilometrów), z jawnie podaną próbą, zakresem dat i metodą obliczeń, którą każdy kierowca może zweryfikować na własnych danych.</li>
  <li><strong>Jawna próba i ograniczenia:</strong> Każdy raport podaje model auta, liczbę tras i zakres dat. Wskazuję też ograniczenia: spalanie pochodzi z komputera pokładowego (zwykle o kilka procent niższe niż z dystrybutora), a eksport z MyToyota nie zawiera temperatury zewnętrznej.</li>
  <li><strong>Studium przypadku, nie statystyka rynku:</strong> Większość analiz opisuje jedno auto — moją Toyotę Corollę Hybrid kombi 2024. To realne dane, ale wnioski warto traktować jako punkt odniesienia, a nie średnią dla wszystkich hybryd. Dlatego zachęcam do sprawdzenia własnego pliku w kokpicie.</li>
  <li><strong>Poprawki:</strong> Gdy znajdę błąd w liczbach albo ktoś mi go zgłosi (<a href="/pl/kontakt/">Kontakt</a>), poprawiam artykuł i aktualizuję datę w jego nagłówku („Aktualizacja”).</li>
</ul>

<h2>Kto tworzy MyAutoStats?</h2>
<p>Autorem i opiekunem serwisu jest <strong>Wojciech Latacz</strong> — na co dzień pracujący w branży IT przy dostarczaniu wysokiej jakości oprogramowania, twórca strony domowej <a href="https://latacz.online" target="_blank" rel="noopener noreferrer">latacz.online</a> oraz otwartych narzędzi analitycznych. Projekt jest rozwijany niezależnie, bez powiązań z żadnym producentem samochodów ani koncernem paliwowym.</p>

<h2>Obsługiwane marki i rozwój projektu</h2>
<p>Obecnie kokpit obsługuje od ręki eksporty CSV z aplikacji <strong>MyToyota</strong>, <strong>Lexus Link+</strong> (wspólny format Toyoty/Lexusa — hybrydy i wersje spalinowe) oraz <strong>Volvo Cars</strong> (PHEV/EV/ICE, w tym zużycie energii <code>kWh/100 km</code> i licznik kilometrów). Pracujemy nad rozszerzeniem parserów o kolejne marki (m.in. Skoda, VW, Hyundai, Kia, BMW, Renault, Ford). Jeśli Twoja aplikacja samochodowa eksportuje historię jazd do CSV lub Excela — zajrzyj na stronę <a href="/pl/kontakt/">Kontakt</a> i podeślij przykładowy, zanonimizowany plik.</p>

<h2>Przejrzystość finansowania</h2>
<p>Korzystanie z kokpitu MyAutoStats oraz wszystkich raportów jest w 100% darmowe i nie wymaga rejestracji. Koszty domeny, hostingu i czasu poświęconego na rozwój pokrywane są z wyraźnie oznaczonych linków polecających, dobrowolnego wsparcia czytelników oraz reklam na wybranych stronach redakcyjnych (zgodnie z <a href="/pl/prywatnosc/">Polityką prywatności</a>).</p>
<div class="support-callout">
  <div class="support-callout-copy"><strong>Podoba Ci się MyAutoStats?</strong> Jeśli kokpit lub raporty spalania pomogły Ci lepiej zrozumieć koszty jazdy Twoim autem, możesz symbolicznie dorzucić się na utrzymanie projektu.</div>
  <div class="support-callout-actions">
    <a class="support-btn support-btn-primary" href="https://buycoffee.to/autostats" target="_blank" rel="noopener noreferrer"><svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg><span>Wesprzyj projekt · postaw kawę</span><span aria-hidden="true">↗</span></a>
  </div>
</div>
"""
    },
    "en": {
        "title": "About & Methodology — MyAutoStats",
        "meta_desc": "Learn why MyAutoStats was built, meet the author (Wojciech Latacz), and read our methodology for distance-weighted fuel telemetry and independent CSV studies.",
        "h1": "About MyAutoStats",
        "lead": "An independent browser-based car telemetry cockpit and data-driven fuel economy publication built on real-world trip logs rather than WLTP brochure claims.",
        "body_html": """
<h2>Why MyAutoStats Exists</h2>
<p>Modern connected-car apps (such as MyToyota) log hundreds of individual trips with timestamps, distance, and fuel consumption, yet on a phone screen they only surface a basic list of journeys. When you want to answer practical questions — <strong>how much more fuel your car burns in winter vs. summer</strong>, what short 3 km cold-start errands truly cost, or how highway speeds affect real-world consumption — manufacturer apps fall short.</p>
<p>Exporting to CSV gives you the raw numbers, but analyzing them manually means fixing locale date formats, deduplicating overlapping monthly exports, stitching journeys split by brief fuel stops, and calculating true distance-weighted fuel economy instead of misleading arithmetic averages. <strong>MyAutoStats</strong> automates all of that in 1 second, strictly inside your browser.</p>

<h2>Editorial Standards</h2>
<p>How the numbers are computed (distance-weighted averages, stop stitching, file deduplication) is explained in detail in the section below. Here are the rules I follow when publishing reports:</p>
<ul>
  <li><strong>Primary data over brochure estimates:</strong> Every study in our <a href="/en/insights/">Telemetry Insights</a> is built on real multi-month CSV logs (thousands of kilometres) and discloses its sample size, date span, and calculation method, so any driver can reproduce the metrics on their own files.</li>
  <li><strong>Disclosed sample and limits:</strong> Each report states the car model, the number of trips, and the date range. I also point out the limits: consumption comes from the on-board computer (usually a few percent lower than at the pump), and the MyToyota export has no outside temperature.</li>
  <li><strong>A case study, not a market statistic:</strong> Most studies describe a single car — my 2024 Toyota Corolla Hybrid Touring Sports. The data is real, but treat the conclusions as a reference point rather than an average for all hybrids. That is why I encourage you to check your own file in the cockpit.</li>
  <li><strong>Corrections:</strong> When I find an error in the numbers, or someone reports one (<a href="/en/contact/">Contact</a>), I fix the article and update the date in its header (“Updated”).</li>
</ul>

<h2>Who Builds MyAutoStats?</h2>
<p>MyAutoStats is created and maintained by <strong>Wojciech Latacz</strong> — a software quality professional and independent developer behind <a href="https://latacz.online" target="_blank" rel="noopener noreferrer">latacz.online</a>. The project is fully independent and not affiliated with any automaker or fuel company.</p>

<h2>Supported Brands &amp; Roadmap</h2>
<p>Out of the box, MyAutoStats parses CSV exports from <strong>MyToyota</strong>, <strong>Lexus Link+</strong> (shared Toyota/Lexus format, hybrid and conventional), and <strong>Volvo Cars</strong> (PHEV/EV/ICE including <code>kWh/100 km</code> and odometer tracking). We actively expand support for additional connected-car formats (such as Skoda, VW, Hyundai, Kia, BMW, Renault, and Ford). If your car app exports trip history to CSV or Excel, visit our <a href="/en/contact/">Contact page</a> to share an anonymized sample file.</p>

<h2>Funding &amp; Transparency</h2>
<p>The MyAutoStats cockpit and all telemetry reports are 100% free with no login wall. Hosting, domain, and development costs are supported by clearly labeled editorial ads, voluntary reader support, and clearly disclosed referral links (see our <a href="/en/privacy/">Privacy Policy</a>).</p>
<div class="support-callout">
  <div class="support-callout-copy"><strong>Enjoying MyAutoStats?</strong> If the cockpit or telemetry studies helped you understand your real-world fuel economy, you can leave a voluntary tip to support hosting and new brand parsers.</div>
  <div class="support-callout-actions">
    <a class="support-btn support-btn-primary" href="https://buycoffee.to/autostats" target="_blank" rel="noopener noreferrer"><svg class="ico ico-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg><span>Support project · buy a coffee</span><span aria-hidden="true">↗</span></a>
  </div>
</div>
"""
    }
}

CONTACT_PAGES = {
    "pl": {
        "title": "Kontakt i zgłaszanie nowych marek CSV — MyAutoStats",
        "meta_desc": "Skontaktuj się z autorem MyAutoStats (info@myautostats.com): wyślij przykładowy plik CSV innej marki auta, zgłoś błąd lub zadaj pytanie o analizy spalania.",
        "h1": "Kontakt",
        "lead": "Masz pytanie o działanie kokpitu, raporty spalania albo chcesz dodać obsługę plików CSV z innej marki samochodu? Napisz bezpośrednio.",
        "body_html": """
<h2>Bezpośredni kontakt</h2>
<ul>
  <li><strong>E-mail:</strong> <a href="mailto:info@myautostats.com">info@myautostats.com</a> (najszybsza droga — zwykle odpowiadam w ciągu 1–2 dni roboczych)</li>
  <li><strong>Autor:</strong> Wojciech Latacz — <a href="https://latacz.online" target="_blank" rel="noopener noreferrer">latacz.online</a></li>
  <li><strong>Profile:</strong> <a href="https://www.linkedin.com/in/wlatacz" target="_blank" rel="noopener noreferrer">LinkedIn</a> · <a href="https://github.com/wojtaczu" target="_blank" rel="noopener noreferrer">GitHub</a></li>
</ul>

<h2>Chcesz dodać obsługę innej marki samochodu?</h2>
<p>Jeśli aplikacja Twojego auta (np. MyŠkoda, Volkswagen, Bluelink Hyundai, Kia Connect, My BMW, My Renault, FordPass itp.) pozwala wyeksportować historię przejazdów do pliku <strong>CSV</strong> lub <strong>Excel (.xlsx)</strong>, możesz pomóc dodać jej obsługę do MyAutoStats:</p>
<ol>
  <li>Otwórz wyeksportowany plik w edytorze tekstu lub arkuszu kalkulacyjnym.</li>
  <li>Zostaw <strong>wiersz nagłówków oraz 10–20 przykładowych wierszy</strong> — możesz dowolnie zamienić nazwy ulic/adresy na fikcyjne (np. „ul. Przykładowa 1, Warszawa”) oraz usunąć numer VIN. Ważne jest tylko zachowanie oryginalnej struktury kolumn, formatu dat i separatorów.</li>
  <li>Wyślij taki zanonimizowany plik na <a href="mailto:info@myautostats.com?subject=MyAutoStats%20-%20przyk%C5%82adowy%20plik%20CSV%20innej%20marki">info@myautostats.com</a> z informacją o marce, modelu i nazwie aplikacji.</li>
</ol>

<h2>W jakich innych sprawach warto napisać?</h2>
<ul>
  <li><strong>Błąd w parsowaniu pliku CSV:</strong> Jeśli Twój plik z MyToyota (np. w innej wersji językowej aplikacji) nie wczytuje się poprawnie lub pokazuje nietypowe wartości, opisz krótko problem i dołącz 2–3 zanonimizowane wiersze z nagłówkiem.</li>
  <li><strong>Pytania o metodologię i raporty:</strong> Uwagi merytoryczne do analiz spalania z sekcji <a href="/pl/analizy/">Analizy i raporty</a> oraz pomysły na kolejne badania na twardych danych.</li>
  <li><strong>Prywatność i RODO:</strong> Wszelkie pytania dotyczące zasad przetwarzania danych opisanych w <a href="/pl/prywatnosc/">Polityce prywatności</a>.</li>
</ul>
"""
    },
    "en": {
        "title": "Contact & Submit New Car Brand CSV Formats — MyAutoStats",
        "meta_desc": "Contact MyAutoStats (info@myautostats.com): share a sample CSV from another car brand, report a bug, or ask about telemetry studies.",
        "h1": "Contact",
        "lead": "Have a question about the cockpit, our fuel telemetry studies, or want us to add CSV support for another car brand? Reach out directly.",
        "body_html": """
<h2>Direct Contact</h2>
<ul>
  <li><strong>Email:</strong> <a href="mailto:info@myautostats.com">info@myautostats.com</a> (fastest channel — typical reply within 1–2 business days)</li>
  <li><strong>Author:</strong> Wojciech Latacz — <a href="https://latacz.online" target="_blank" rel="noopener noreferrer">latacz.online</a></li>
  <li><strong>Profiles:</strong> <a href="https://www.linkedin.com/in/wlatacz" target="_blank" rel="noopener noreferrer">LinkedIn</a> · <a href="https://github.com/wojtaczu" target="_blank" rel="noopener noreferrer">GitHub</a></li>
</ul>

<h2>Want to Add Support for Another Car Brand?</h2>
<p>If your connected-car app (such as MyŠkoda, Volkswagen, Hyundai Bluelink, Kia Connect, My BMW, My Renault, or FordPass) lets you export trip history to <strong>CSV</strong> or <strong>Excel (.xlsx)</strong>, you can help us add a dedicated parser to MyAutoStats:</p>
<ol>
  <li>Open your exported file in a text editor or spreadsheet.</li>
  <li>Keep the <strong>header row and 10–20 sample rows</strong> — feel free to replace street addresses with dummy text (e.g. “Sample St 1, City”) and remove any VIN. Only the original column structure, date formats, and delimiters matter.</li>
  <li>Email the anonymized sample to <a href="mailto:info@myautostats.com?subject=MyAutoStats%20-%20sample%20CSV%20for%20another%20brand">info@myautostats.com</a> along with the car brand and app name.</li>
</ol>

<h2>Other Inquiries</h2>
<ul>
  <li><strong>CSV parsing issues:</strong> If your MyToyota export (e.g. from another app locale) fails to import cleanly, describe the issue and include the header plus 2–3 anonymized sample rows.</li>
  <li><strong>Telemetry studies &amp; methodology:</strong> Feedback on any report in our <a href="/en/insights/">Insights</a> section or suggestions for future data-driven studies.</li>
  <li><strong>Privacy &amp; GDPR:</strong> Any questions regarding our <a href="/en/privacy/">Privacy Policy</a>.</li>
</ul>
"""
    }
}

LANDING_EDITORIAL = {
    "pl": {
        "eyebrow": "METODOLOGIA I MOŻLIWOŚCI KOKPITU",
        "title": "Co dokładnie liczy MyAutoStats — i dlaczego wynik różni się od zwykłej średniej?",
        "intro": "Aplikacje producentów pokazują zwykle listę pojedynczych odcinków bez szerszego kontekstu. Poniżej znajdziesz wyjaśnienie kluczowych mechanizmów, dzięki którym surowy eksport CSV zamienia się w wiarygodny obraz realnego spalania i nawyków jazdy.",
        "cards": [
            {
                "title": "Średnia ważona dystansem (ΣL / Σkm × 100)",
                "body": "Zwykła średnia arytmetyczna w Excelu traktuje 2-kilometrowy podjazd na zimnym silniku (9,5 l/100 km) tak samo jak 180-kilometrową trasę (4,6 l/100 km), zawyżając wynik nawet o 0,8–1,2 l/100 km. MyAutoStats wylicza paliwo zużyte w każdym przejeździe osobno, sumuje litry i dzieli przez łączny dystans — dokładnie tak, jak przy pełnym tankowaniu pod korek."
            },
            {
                "title": "Sklejanie krótkich postojów (Stop Stitching)",
                "body": "Krótki postój na tankowanie, zakupy albo kawę na MOP-ie dzieli w logach aplikacji jedną podróż na dwa niezależne odcinki. W kokpicie możesz włączyć automatyczne sklejanie przerw (≤ 5, 10, 15 lub 30 minut, z opcjonalnym warunkiem tego samego rejonu), zachowując dokładną sumę kilometrów, litrów i realną średnią prędkość jazdy."
            },
            {
                "title": "Sezonowość, zimny start i najczęstsze korytarze",
                "body": "Po wgraniu kilku miesięcy historii zobaczysz twardy podział na miesiące, pory roku, dni tygodnia i godziny doby. Kokpit rozdziela trasy na przedziały dystansu (< 5 km, 5–15 km, 15–50 km, > 50 km), pokazując czarno na białym, ile paliwa pochłaniają krótkie miejskie odcinki, a ile drogi ekspresowe i autostrady."
            },
            {
                "title": "Łączenie wielu plików CSV i pełna prywatność",
                "body": "Możesz wrzucić jednocześnie kilka plików eksportu z nakładającymi się datami — duplikaty usuną się automatycznie, a silnik zachowa rekord o wyższej dokładności (2 miejsca po przecinku). Całe obliczenia odbywają się lokalnie w Twojej przeglądarce; tryb „Ukryj adresy” i karta roczna PNG pozwalają bezpiecznie dzielić się wynikami bez ujawniania adresu domu i VIN."
            }
        ],
        "faq_title": "Najczęstsze pytania o MyAutoStats (FAQ)",
        "faq": [
            {
                "q": "Czy moje pliki CSV i adresy przejazdów są wysyłane na jakiś serwer?",
                "a": "Nie. Wszystkie pliki CSV są odczytywane i przeliczane wyłącznie lokalnie w pamięci Twojej przeglądarki (FileReader). Dane zapisują się jedynie w lokalnej bazie IndexedDB na Twoim urządzeniu (pliki CSV, dziennik tankowań, zapamiętane profile mappera i ustawienia), a przycisk „Usuń CSV” / „Wyczyść bazę” usuwa je natychmiast."
            },
            {
                "q": "Dlaczego średnie spalanie w MyAutoStats różni się od zwykłej średniej w Excelu?",
                "a": "MyAutoStats liczy średnią ważoną dystansem (ΣL / Σkm × 100 — łączne litry podzielone przez łączne kilometry), natomiast zwykła funkcja ŚREDNIA() w Excelu daje identyczną wagę krótkim odcinkom 1 km i długim trasom 180 km. Średnia ważona odzwierciedla realne spalanie z dystrybutora."
            },
            {
                "q": "Czy mogę wgrać kilka plików CSV z różnych miesięcy naraz?",
                "a": "Tak. Możesz przeciągnąć wiele plików jednocześnie albo dogrywać kolejne przyciskiem „Dodaj CSV”. MyAutoStats automatycznie wykrywa nakładające się przejazdy, usuwa duplikaty i zachowuje wariant o wyższej precyzji zapisu (np. 2 miejsca po przecinku zamiast 1)."
            },
            {
                "q": "Jakie marki aut obsługuje kokpit? Czy działa z innymi niż Toyota?",
                "a": "Od ręki działają natywne parsery dla MyToyota, Lexus Link+ (hybrydy i spalinowe) oraz Volvo Cars (dziennik podróży PHEV/EV/ICE, w tym dual-fuel kWh/100 km). Dla dowolnej innej marki (VW, Škoda, Audi, BMW, Hyundai, Kia, Renault, Tesla, Spritmonitor, Fuelio) wbudowany jest Universal CSV Mapper — mapujesz kolumny raz i możesz zapamiętać schemat w przeglądarce."
            },
            {
                "q": "Jak działa sklejanie krótkich postojów (Stop Stitching)?",
                "a": "Krótki postój na tankowanie albo kawę dzieli w aplikacji auta jedną trasę na dwa wiersze. W panelu „Filtry” możesz wybrać sklejanie przerw (wyłączone, ≤ 5, 10, 15 lub 30 min — domyślnie ≤ 10 min) oraz warunek „Ten sam rejon postoju”. Kilometry i litry zawsze sumują się dokładnie, a średnia prędkość nie jest zaniżana."
            },
            {
                "q": "Jak porównać spalanie z komputera z dystrybutorem i policzyć CO₂?",
                "a": "W kokpicie służy do tego zakładka „Tankowania” (dziennik tankowań komputer vs dystrybutor). Wpisuj tankowania lokalnie (IndexedDB), żeby wyznaczyć błąd komputera pokładowego, opcjonalnie włączyć globalną korektę spalania (%) na wszystkich wykresach (automatyczną lub ręczną) oraz policzyć emisję CO₂ (Pb95/E10: 2,31 kg/L, Diesel: 2,68 kg/L, LPG: 1,61 kg/L)."
            },
            {
                "q": "Czy mogę zrobić kopię zapasową i przenieść dane na inny komputer?",
                "a": "Tak. W zakładce „Pliki i porównanie” znajdziesz sekcję „Backup i przenośność lokalnej bazy (.json)”. Jednym kliknięciem pobierzesz cały lokalny stan (pliki CSV, dziennik tankowań, zapamiętane profile CSV Mappera i ustawienia) i przywrócisz go w innej przeglądarce — bez chmury. Możesz też pobrać przypomnienie kalendarza .ics na za 90 dni."
            },
            {
                "q": "Jak zmienić jednostki (MPG UK/US, mile) i walutę?",
                "a": "W górnym pasku kokpitu kliknij przełącznik jednostek (l/100 · km). Przełączysz spalanie między l/100, MPG UK i MPG US, dystans między km i mi, walutę (PLN, EUR, GBP, USD) oraz wpiszesz opcjonalną cenę paliwa za litr. Do przeliczania km/l służy osobny kalkulator przelicznikowy."
            },
            {
                "q": "Co mogę wyeksportować z kokpitu po wgraniu plików?",
                "a": "Menu „Eksportuj” oferuje 5 opcji: Drukuj / Zapisz PDF (aktywna zakładka na jasnym tle), Karta statystyk PNG (offline), Przejazdy do Excela (.csv z ochroną przed CSV Formula Injection), Raport miesięczny (.csv) oraz Kopiuj podsumowanie tekstowe. Dodatkowo w zakładce „Pliki i porównanie” porównasz dwa pliki CSV obok siebie."
            },
            {
                "q": "Jak udostępnić wyniki bez adresu domu i numeru VIN?",
                "a": "W górnym pasku włącz „Ukryj adresy” — maskuje ulice, numery domów, kody pocztowe i 17-znakowy VIN (zostają same miasta). Roczna karta [re:auto] ma prywatność wymuszoną automatycznie (zero ulic, VIN i dokładnych dat) i dostępna jest w formacie 4:5 (1080×1350) oraz Story 9:16 (1080×1920), w 3 układach i 4 paletach."
            },
            {
                "q": "Nie mam pliku CSV — czy mogę bezpiecznie przetestować kokpit?",
                "a": "Tak. Kliknij „Zobacz Demo” na stronie głównej kokpitu. Zestaw fikcyjnych tras (również z krótkimi postojami) powstaje wyłącznie w pamięci RAM i jest odizolowany od zapisanych plików CSV oraz dziennika tankowań — znika po odświeżeniu strony."
            },
            {
                "q": "Jak wyeksportować dane z auta (MyToyota i EU Data Act)?",
                "a": "W MyToyota / Lexus Link+ wejdź w „Przewodnik jazdy hybrydowej” → „Szczegóły” → ikona pobierania → wybierz zakres dat i „Eksportuj do Excela”. W Volvo Cars pobierz dziennik podróży do CSV. Dla aut z UE (VW Group, BMW CarData, Toyota/Lexus, Volvo) masz też prawo do bezpłatnego eksportu danych w ramach EU Data Act (2023/2854) — opisy znajdziesz w sekcji Analizy."
            },
            {
                "q": "Czy MyAutoStats działa offline i można go zainstalować jako aplikację?",
                "a": "Tak. Witryna działa jako PWA („Zainstaluj aplikację” / „Dodaj do ekranu głównego”), a Service Worker buforuje wyłącznie powłokę aplikacji — nigdy nie zapisuje w cache Twoich plików CSV ani backupów .json. Dostępna jest też jednoplikowa wersja offline (myautostats.html) z twardą blokadą sieci connect-src 'none'."
            },
            {
                "q": "Czy są narzędzia dostępne bez wgrywania pliku CSV?",
                "a": "Tak — w sekcji Kalkulatory działa 6 darmowych narzędzi: opłacalność hybryda vs benzyna, 120 vs 140 km/h (czas vs koszt), przelicznik l/100 km ↔ MPG (UK/US) ↔ km/l + koszt trasy, TCO na 5 lat (5 napędów), błąd komputera vs dystrybutor oraz koszt zimy i krótkich tras. Każdy wynik można udostępnić linkiem."
            },
            {
                "q": "Czego nie zawiera eksport z MyToyota i jakie są ograniczenia raportów?",
                "a": "Plik CSV zapisuje przejazdy (daty, dystans, spalanie z komputera, adresy), ale nie zapisuje temperatury zewnętrznej ani trybu D/B — dlatego sezony wyznaczamy po miesiącach. Nasze studia CSV opisują konkretny samochód (Toyota Corolla Hybrid kombi 2024) jako studium przypadku, a nie średnią dla całego rynku."
            },
            {
                "q": "Czy MyAutoStats jest darmowy i z czego się utrzymuje?",
                "a": "Tak. Kokpit, [re:auto], kalkulatory i wszystkie raporty są darmowe i nie wymagają konta. Utrzymanie pokrywają wyraźnie oznaczone linki polecające (rel=\"sponsored\"), dobrowolne wsparcie czytelników (buycoffee.to) oraz reklamy na wybranych stronach redakcyjnych — nigdy w kokpicie CSV ani w [re:auto]."
            }
        ]
    },
    "en": {
        "eyebrow": "COCKPIT METHODOLOGY & CAPABILITIES",
        "title": "What MyAutoStats Actually Computes — and Why It Differs From a Simple Average",
        "intro": "Manufacturer apps usually show a plain list of trips without deeper analytical context. Below is how MyAutoStats transforms raw connected-car CSV exports into accurate fuel economy, seasonal, and route insights.",
        "cards": [
            {
                "title": "Distance-Weighted Fuel Economy (ΣL / Σkm × 100)",
                "body": "A simple spreadsheet average gives a 2 km cold-start errand (9.5 l/100 km) the exact same weight as a 180 km highway journey (4.6 l/100 km), inflating average fuel burn by 0.8–1.2 l/100 km. MyAutoStats calculates liters consumed per trip, sums total fuel, and divides by total distance — matching real pump-to-pump economics."
            },
            {
                "title": "Short-Stop Stitching",
                "body": "A quick 5-minute fuel or coffee stop splits one real journey into two rows in most car apps. In the cockpit you can enable automatic stop stitching (≤ 5, 10, 15, or 30 minutes, optionally requiring the same stop area), preserving exact distance and fuel totals without distorting average driving speed."
            },
            {
                "title": "Seasonality, Cold Starts & Frequent Corridors",
                "body": "Load several months of exports to uncover clear monthly trends, winter vs. summer deltas, weekday vs. weekend rhythm, and hourly driving patterns. Distance buckets (< 5 km, 5–15 km, 15–50 km, > 50 km) reveal how much fuel goes to short urban hops versus expressways."
            },
            {
                "title": "Multi-File Merging & Local-Only Privacy",
                "body": "Drop multiple overlapping CSV files at once — duplicates are merged automatically while keeping the higher-precision record (2 decimal places over rounded 1-decimal rows). All parsing runs locally inside your browser; “Hide addresses” mode and the annual PNG summary card keep your home street and VIN private."
            }
        ],
        "faq_title": "Frequently Asked Questions About MyAutoStats",
        "faq": [
            {
                "q": "Are my CSV files or trip addresses ever uploaded to a server?",
                "a": "No. Every CSV file is parsed and analyzed strictly inside your browser memory (FileReader). Files, refuel entries, saved CSV Mapper schemas, and preferences stay inside your device's local IndexedDB, and “Delete CSV” / “Clear database” wipes them immediately."
            },
            {
                "q": "Why does MyAutoStats differ from a plain Excel AVERAGE()?",
                "a": "MyAutoStats computes true distance-weighted fuel consumption (ΣL / Σkm × 100 — total liters divided by total kilometers), whereas a plain arithmetic average weights 1 km cold-start hops equally with 180 km road trips. Distance-weighted math matches real pump spending."
            },
            {
                "q": "Can I upload multiple CSV exports with overlapping date ranges?",
                "a": "Yes. Drop several CSV files at once or append newer months via “Add CSV”. Overlapping journeys are deduplicated automatically while keeping the higher-precision record (e.g. 2 decimals over 1)."
            },
            {
                "q": "Which car brands are supported? Does it work beyond Toyota?",
                "a": "Native parsers support MyToyota, Lexus Link+ (hybrid and conventional), and Volvo Cars (PHEV/EV/ICE driving journals, including dual-fuel kWh/100 km). For any other brand (VW, Škoda, Audi, BMW, Hyundai, Kia, Renault, Tesla, Spritmonitor, Fuelio), use the built-in Universal CSV Mapper and save your column layout locally."
            },
            {
                "q": "How does short-stop stitching work?",
                "a": "A quick fuel or coffee stop splits one real journey into two CSV rows. Inside “Filters”, pick a stitching gap (Off, ≤ 5, 10, 15, or 30 min — default ≤ 10 min) and toggle “Same stop area”. Distance and fuel totals remain exact while average speed stays realistic."
            },
            {
                "q": "How do I compare dashboard figures against pump receipts and calculate CO₂?",
                "a": "Open the “Fuel Log” tab. Add tank-to-tank fill-ups locally (IndexedDB) to compute on-board computer error, toggle global correction (%) across all charts (auto or manual), and track CO₂ emissions (Petrol/E10: 2.31 kg/L, Diesel: 2.68 kg/L, LPG: 1.61 kg/L)."
            },
            {
                "q": "Can I back up my data or move it to another computer?",
                "a": "Yes. Under “Files & compare”, click “Download backup (.json)” to export your entire local database (CSVs, refuel log, saved mapper profiles, and settings) as one portable file and restore it anywhere — zero cloud sync. You can also download a 90-day .ics calendar reminder."
            },
            {
                "q": "How do I switch units (MPG UK/US, miles) and currency?",
                "a": "Click the unit switcher (l/100 · km) in the top bar to switch between l/100, MPG UK, and MPG US, distance (km / mi), currency (PLN, EUR, GBP, USD), and optional fuel price per liter. For km/l conversions, use the dedicated converter calculator."
            },
            {
                "q": "What export formats are built into the cockpit?",
                "a": "The “Export” menu offers 5 options: Print / Save PDF (active tab on light background), Stats card PNG (offline), Trips to Excel (.csv with formula-injection protection), Monthly report (.csv), and Copy text summary. You can also compare two CSV files side by side under “Files & compare”."
            },
            {
                "q": "How can I share stats without revealing my home address or VIN?",
                "a": "Toggle “Hide addresses” in the top bar to mask street names, house numbers, postal codes, and 17-character VINs down to city names. The [re:auto] annual card enforces privacy automatically (zero streets, VINs, or exact dates) in both 4:5 (1080×1350) and Story 9:16 (1080×1920), with 3 layouts and 4 palettes."
            },
            {
                "q": "Can I try the cockpit safely without uploading my own CSV file?",
                "a": "Yes. Click “Try Demo” on the cockpit home page to generate synthetic trips (including split-stop trips) strictly in RAM. Demo mode stays isolated from your saved CSV files and refuel log and clears on refresh."
            },
            {
                "q": "How do I export data from my car (MyToyota & EU Data Act)?",
                "a": "In MyToyota / Lexus Link+, go to Hybrid Coaching → Details → download icon → pick a date range and “Export to Excel”. In Volvo Cars, export your Driving Journal to CSV. Under the EU Data Act (2023/2854), drivers in the EU can also request connected-car data free from VW Group, BMW CarData, Toyota/Lexus, and Volvo — see our Insights guides."
            },
            {
                "q": "Does MyAutoStats work offline and install as an app?",
                "a": "Yes. It works as a PWA (“Install app” / “Add to Home Screen”). The Service Worker caches only the app shell and never stores CSV files or .json backups. A standalone offline single-file bundle (myautostats.html) also enforces connect-src 'none'."
            },
            {
                "q": "Are there tools that work without uploading a CSV file?",
                "a": "Yes — the Calculators section hosts 6 free tools: hybrid vs. petrol break-even, 120 vs. 140 km/h (time vs. cost), l/100km ↔ MPG (UK/US) ↔ km/l + trip cost, 5-year TCO (5 powertrains), pump vs. dashboard error, and winter/short-trip cost. Every result generates a shareable URL."
            },
            {
                "q": "What does the MyToyota export omit, and what are the study limits?",
                "a": "It holds trips (times, distance, computer fuel burn, addresses) but omits outside temperature and gear-selector position (D/B), so seasons follow calendar months. Our CSV studies document one real car (2024 Toyota Corolla Hybrid Touring Sports) as a case study, not a market-wide average."
            },
            {
                "q": "Is MyAutoStats free, and how is it funded?",
                "a": "Yes. The cockpit, [re:auto], calculators, and all guides are free with no account required. Hosting is covered by clearly labeled referral links (rel=\"sponsored\"), voluntary reader support (buycoffee.to), and ads on selected editorial pages — never inside the CSV cockpit or [re:auto]."
            }
        ]
    }
}

WRAPPED_PAGES = {
    "pl": {
        "title": "[re:auto] — roczne podsumowanie auta — MyAutoStats",
        "meta_desc": "Wygeneruj [re:auto] z CSV (MyToyota, Lexus, Volvo) w 1 s: dystans w % Ziemi, ważone spalanie, archetyp kierowcy i rekordy — 100% lokalnie.",
        "eyebrow": "ROCZNE PODSUMOWANIE · 1080×1350 PNG · 100% LOKALNIE",
        "h1": "[re:auto] — Twój rok za kółkiem na jednej karcie",
        "lead": "Zamień surowy plik CSV z historii przejazdów w kokpitową kartę rocznego podsumowania z chronografem 360° (4:5). Zobacz swój archetyp kierowcy, spalone litry paliwa w każdym miesiącu, procent obwodu Ziemi, rekordy tras i najdłuższą serię dni — w 1 sekundę, 100% lokalnie w przeglądarce.",
        "drop_title": "Wgraj plik CSV i wygeneruj swój chronograf [re:auto]",
        "drop_sub": "Przeciągnij jeden lub kilka plików CSV (MyToyota, Lexus Link+, Volvo Cars) — duplikaty scalą się automatycznie",
        "btn_upload": "Wybierz pliki CSV",
        "btn_demo": "Podgląd Demo",
        "btn_clear": "Usuń CSV",
        "lbl_range": "Zakres",
        "range_year": "Ostatni rok",
        "range_12m": "Ostatnie 12 mies.",
        "lbl_layout": "Układ",
        "layout_telemetry": "Chronograf",
        "layout_ticket": "Licznik",
        "layout_poster": "Plakat",
        "lbl_metric": "Log 12M",
        "metric_liters": "Spalone (L)",
        "metric_km": "Dystans (km)",
        "lbl_units": "Jednostki",
        "lbl_style": "Paleta",
        "style_wrapped": "Neon",
        "style_dark": "Obsidian",
        "style_porsche": "Acid",
        "style_light": "Jasna",
        "btn_download": "Pobierz PNG (1080×1350)",
        "btn_copy": "Kopiuj obraz",
        "btn_share": "Udostępnij",
        "privacy_note": "Prywatność na karcie [re:auto]: przy najdłuższej i najczęstszej trasie pokazujemy wyłącznie miejscowości (Start → Meta) — nigdy dokładnych ulic, numerów domów, kodów pocztowych, numeru VIN ani konkretnych dat.",
        "blocks_eyebrow": "CO ZNAJDZIESZ NA KARCIE [RE:AUTO]?",
        "blocks_title": "6 bloków danych zaprojektowanych pod Instagram Stories, Facebooka i grupy motoryzacyjne",
        "blocks_intro": "Każdy element grafiki 1080 × 1350 px (format 4:5) jest generowany z Twoich realnych logów CSV po sklejeniu krótkich postojów i usunięciu duplikatów — bez katalogowych przybliżeń.",
        "blocks": [
            {
                "num": "01",
                "accent": "coral",
                "title": "Archetyp kierowcy i zakres roku",
                "desc": "Na podstawie godzin startów, udziału weekendów, mediany dystansu i średniej prędkości silnik przypisuje Ci jeden z 6 archetypów kierowcy oraz tytuł zakresu (np. [re:auto] 2026 lub ostatnie 12 miesięcy)."
            },
            {
                "num": "02",
                "accent": "amber",
                "title": "Chronograf 360° + Orbita Ziemi + Spalone Litry",
                "desc": "Centralna tarcza 360° z podziałką 60 kresek łączy przebieg, spalanie ważone (ΣL / Σkm × 100), łączne spalone paliwo (L i liczba baków) oraz świecący pierścień procentu obwodu Ziemi."
            },
            {
                "num": "03",
                "accent": "mint",
                "title": "Pasek telemetrii F1: l/100 i litry na każdy miesiąc",
                "desc": "Poziomy log 12 miesięcy pod chronografem pokazuje dokładne spalanie l/100 oraz spalone litry benzyny (L) lub dystans (km) dla każdego miesiąca, z wyróżnieniem najlepszego i najdroższego miesiąca."
            },
            {
                "num": "04",
                "accent": "cyan",
                "title": "Twoje rekordy roku (trasy Start → Meta)",
                "desc": "Najdłuższa i najczęstsza trasa roku z nazwą miejscowości startowej i docelowej (bez dokładnych adresów ulic) oraz rekord eco (najniższe spalanie na trasie ≥ 15 km)."
            },
            {
                "num": "05",
                "accent": "violet",
                "title": "Rytm tygodnia i najdłuższa seria dni",
                "desc": "Czytelny pasek proporcji kilometrów w dni robocze (pn–pt) vs weekendy (sob–nd) oraz najdłuższa nieprzerwana seria dni z rzędu za kółkiem (dni z przejazdem min. 0,5 km)."
            },
            {
                "num": "06",
                "accent": "pink",
                "title": "3 układy, 4 palety i zero wrażliwych adresów",
                "desc": "Wybierz Chronograf 360° (domyślny, z paskiem F1 l/100 + spalone L), Licznik lub Plakat w paletach Neon (kolor pod archetyp), Obsidian, Acid i Jasnej. Adresy ulic, kody pocztowe i VIN są zawsze ukryte."
            }
        ],
        "arch_eyebrow": "6 ARCHETYPÓW KIEROWCÓW",
        "arch_title": "Którym typem kierowcy jesteś według Twoich logów CSV?",
        "arch_intro": "Archetyp na karcie [re:auto] nie jest losowy — wyliczamy go deterministycznie z realnego rozkładu Twoich godzin jazdy, weekendów, długości odcinków i średniej prędkości.",
        "archetypes": [
            {"id": "night", "badge": "Nocny marek", "rule": "≥ 20% startów w godz. 22:00–04:59", "desc": "Często wracasz późno wieczorem lub ruszasz przed świtem, gdy drogi są puste, a płynna jazda sprzyja niskiemu spalaniu."},
            {"id": "weekend", "badge": "Weekendowy podróżnik", "rule": "≥ 45% dystansu w soboty i niedziele", "desc": "W tygodniu auto stoi częściej pod domem, a prawdziwe kilometry nabijasz na weekendowych wypadach i trasach za miasto."},
            {"id": "early", "badge": "Ranny ptaszek", "rule": "≥ 25% startów w godz. 05:00–07:59", "desc": "Regularne poranne wyjazdy do pracy lub w trasę przed porannym szczytem — najczęściej na zimnym silniku."},
            {"id": "urban", "badge": "Miejski sprinter", "rule": "Mediana trasy < 5 km i ≥ 15% km w odcinkach < 10 km", "desc": "Krótkie codzienne podjazdy po mieście, szkoła, zakupy i częste zimne starty — dokładnie tam, gdzie hybryda ma najwięcej pracy."},
            {"id": "highway", "badge": "Pożeracz tras", "rule": "≥ 75% km w trasach ≥ 50 km lub średnia ≥ 60 km/h", "desc": "Drogi ekspresowe, autostrady i długie przeloty między miastami dominują w Twoim rocznym bilansie kilometrów."},
            {"id": "daily", "badge": "Codzienny rytm", "rule": "Zrównoważony miks miasta, tras i pór dnia", "desc": "Wszechstronny profil kierowcy łączący codzienne dojazdy w tygodniu z regularnymi dłuższymi trasami przez cały rok."}
        ],
        "howto_title": "Jak wygenerować swoje [re:auto] w 60 sekund?",
        "howto_steps": [
            "Otwórz aplikację <strong>MyToyota</strong> na telefonie i wejdź w sekcję <strong>Przewodnik jazdy hybrydowej → Szczegóły</strong>.",
            "Kliknij ikonę pobierania w prawym górnym rogu, wybierz cały rok lub ostatnie 12 miesięcy i kliknij <strong>Eksportuj do Excela</strong> (zapisze się plik <code>.csv</code>).",
            "Wrzuć jeden lub kilka plików CSV w panel kokpitu na górze tej strony — wybierz układ (<strong>Chronograf</strong>, Licznik lub Plakat), paletę (<strong>Neon</strong>, Obsidian, Acid lub Jasną) i pobierz grafikę <strong>1080 × 1350 PNG</strong>.",
            "Jeździsz inną marką niż Toyota, Lexus czy Volvo (np. Skoda, VW, Hyundai, Kia, BMW, Renault)? Wyślij przykładowy, zanonimizowany plik CSV/Excel na <a href=\"mailto:info@myautostats.com?subject=MyAutoStats%20re%3Aauto%20-%20przyk%C5%82adowy%20CSV%20innej%20marki\">info@myautostats.com</a> — dodamy obsługę Twojej marki."
        ],
        "cta_cockpit_title": "Chcesz wejść głębiej niż jedna karta [re:auto]?",
        "cta_cockpit_sub": "Otwórz pełny kokpit MyAutoStats z interaktywnymi wykresami miesięcznymi, analizą zimny start vs trasa, porównywarką plików CSV i eksportem PDF/Excel.",
        "cta_cockpit_btn": "Otwórz pełny kokpit CSV →",
        "faq_title": "Najczęstsze pytania o [re:auto] (FAQ)",
        "faq": [
            {
                "q": "Jakie są minimalne wymagania, żeby wygenerować kartę [re:auto]?",
                "a": "Wybrany zakres musi zawierać co najmniej 30 przejazdów i 200 przejechanych kilometrów. Dodatkowo sekcja najlepszego i najgorszego miesiąca pojawia się, gdy w zakresie są co najmniej 2 pełne miesiące spełniające próg min. 200 km i 10 przejazdów."
            },
            {
                "q": "Czy mogę wrzucić kilka plików CSV, jeśli MyToyota nie eksportuje całego roku w jednym pliku?",
                "a": "Tak. Zaznacz lub przeciągnij kilka plików CSV naraz. Generator [re:auto] automatycznie złączy je w jedną historię, usunie nakładające się duplikaty i zachowa wyższą dokładność zapisu (2 miejsca po przecinku)."
            },
            {
                "q": "Czy grafika [re:auto] jest bezpieczna do wrzucenia na Facebooka, Instagrama lub forum?",
                "a": "Tak. Karta nigdy nie pokazuje dokładnych adresów ulic, numerów domów, kodów pocztowych, numeru rejestracyjnego, numeru VIN ani dokładnych dat pojedynczych przejazdów — przy najdłuższej i najczęstszej trasie wyświetla wyłącznie nazwy miejscowości (Start → Meta)."
            },
            {
                "q": "Czy moje dane trafiają na serwer przy generowaniu obrazu PNG?",
                "a": "Nie. Całe parsowanie CSV i rysowanie grafiki 1080 × 1350 px odbywa się lokalnie w Twojej przeglądarce za pomocą HTML5 Canvas. Pliki nigdy nie opuszczają Twojego urządzenia."
            },
            {
                "q": "Jakie układy i wersje kolorystyczne oferuje [re:auto]?",
                "a": "Do wyboru są 3 układy karty: Chronograf 360° (domyślny, z zegarem sezonowości i paskiem F1 pokazującym l/100 oraz spalone litry L lub km), Licznik (mechaniczny drogomierz) oraz Plakat — każdy w 4 paletach: Neon (kolory dobierane pod archetyp kierowcy), Obsidian, Acid i Jasna."
            },
            {
                "q": "Czy mogę wygenerować [re:auto] dla innego auta niż Toyota?",
                "a": "Tak — obecnie obsługujemy bezpośrednio pliki CSV z MyToyota, Lexus Link+ (Toyota i Lexus) oraz Volvo Cars. Jeśli masz eksport historii jazd z innej marki (Skoda, VW, Hyundai, Kia, BMW, Renault itp.), prześlij zanonimizowany plik na info@myautostats.com — rozwijamy obsługę kolejnych formatów."
            }
        ]
    },
    "en": {
        "title": "[re:auto] — Annual Driving Summary — MyAutoStats",
        "meta_desc": "Generate your [re:auto] Wrapped card from car CSV logs (Toyota, Lexus, Volvo) in 1 s: distance, weighted MPG, archetype & streaks — local.",
        "eyebrow": "ANNUAL RECAP · 1080×1350 PNG · 100% LOCAL",
        "h1": "[re:auto] — Your Year Behind the Wheel on One Card",
        "lead": "Turn your raw car trip-history CSV export into a dark-cockpit 360° Chronograph annual summary card (4:5). Discover your driver archetype, exact fuel burned per month (L & l/100), Earth orbit ring, personal records, and longest streak — in 1 second, 100% locally in your browser.",
        "drop_title": "Drop your CSV to generate your [re:auto] Chronograph",
        "drop_sub": "Upload one or multiple CSV files (MyToyota, Lexus Link+, Volvo Cars) — duplicates are merged automatically",
        "btn_upload": "Choose CSV files",
        "btn_demo": "Demo Preview",
        "btn_clear": "Clear CSV",
        "lbl_range": "Range",
        "range_year": "Latest Year",
        "range_12m": "Last 12 Months",
        "lbl_layout": "Layout",
        "layout_telemetry": "Chronograph",
        "layout_ticket": "Odometer",
        "layout_poster": "Poster",
        "lbl_metric": "12M Log",
        "metric_liters": "Burned (L)",
        "metric_km": "Distance (km)",
        "lbl_units": "Units",
        "lbl_style": "Palette",
        "style_wrapped": "Neon",
        "style_dark": "Obsidian",
        "style_porsche": "Acid",
        "style_light": "Light",
        "btn_download": "Download PNG (1080×1350)",
        "btn_copy": "Copy Image",
        "btn_share": "Share",
        "privacy_note": "Privacy on every [re:auto] card: longest and top routes show city-to-city names only (Start → Finish) — never street addresses, house numbers, postal codes, VINs, or exact dates.",
        "blocks_eyebrow": "WHAT IS INSIDE YOUR [RE:AUTO] CARD?",
        "blocks_title": "6 Data Blocks Crafted for Instagram Stories, Reddit, Facebook Groups & LinkedIn",
        "blocks_intro": "Every 1080 × 1350 px (4:5) graphic is rendered directly from your stitched, deduplicated trip logs — showing true distance-weighted numbers instead of brochure guesses.",
        "blocks": [
            {
                "num": "01",
                "accent": "coral",
                "title": "Driver Archetype & Year Header",
                "desc": "Based on departure hours, weekend distance share, median trip length, and weighted speed, the engine assigns one of 6 deterministic driver archetypes plus your date range."
            },
            {
                "num": "02",
                "accent": "amber",
                "title": "360° Chronograph + Earth Orbit + Total Liters",
                "desc": "A precision 60-tick radial dial unites your annual odometer, true distance-weighted fuel economy (ΣL / Σkm × 100), total burned fuel (L & full tanks), and a glowing Earth-circumference orbit ring."
            },
            {
                "num": "03",
                "accent": "mint",
                "title": "F1 12-Month Telemetry Strip (l/100 + Liters)",
                "desc": "A horizontal 12-month log directly below the dial shows exact l/100 and burned liters (L) or distance (km) for every month, highlighting your cleanest and peak-consumption months."
            },
            {
                "num": "04",
                "accent": "cyan",
                "title": "Personal Records (City-to-City Routes)",
                "desc": "Your longest trip and most frequent corridor of the year with city names only (zero street addresses), paired with your eco record (lowest fuel on a ≥ 15 km trip)."
            },
            {
                "num": "05",
                "accent": "violet",
                "title": "Weekly Rhythm & Longest Streak",
                "desc": "A clear weekday (Mon–Fri) vs. weekend (Sat–Sun) mileage split bar paired with your longest consecutive streak of driving days (days with ≥ 0.5 km logged)."
            },
            {
                "num": "06",
                "accent": "pink",
                "title": "3 Layouts, 4 Palettes & Privacy-First Footer",
                "desc": "Switch between 360° Chronograph (default, with F1 l/100 + burned L log), Odometer, and Poster in Neon (archetype-driven), Obsidian, Acid, or Light palettes. Streets, postal codes, and VINs are always stripped."
            }
        ],
        "arch_eyebrow": "6 DRIVER ARCHETYPES",
        "arch_title": "Which Driver Archetype Do Your CSV Logs Reveal?",
        "arch_intro": "Your [re:auto] badge is never random — it is computed deterministically from your real departure hours, weekend mileage, trip lengths, and average driving speed.",
        "archetypes": [
            {"id": "night", "badge": "Night Owl", "rule": "≥ 20% of trips starting 22:00–04:59", "desc": "You frequently drive late at night or before dawn on open roads where smooth cruising pays off in fuel economy."},
            {"id": "weekend", "badge": "Weekend Explorer", "rule": "≥ 45% of total km on Sat & Sun", "desc": "Your car rests more during the workweek and racks up serious mileage on Saturday and Sunday getaways."},
            {"id": "early", "badge": "Early Bird", "rule": "≥ 25% of trips starting 05:00–07:59", "desc": "Consistent early-morning departures ahead of rush hour — often putting cold-start efficiency to the test."},
            {"id": "urban", "badge": "Urban Sprinter", "rule": "Median trip < 5 km & ≥ 15% km in < 10 km hops", "desc": "Short daily errands, city commutes, and frequent stops — the exact environment where hybrids work hardest."},
            {"id": "highway", "badge": "Highway Cruiser", "rule": "≥ 75% km in trips ≥ 50 km or avg ≥ 60 km/h", "desc": "Expressways, motorways, and long intercity corridors dominate your annual distance total."},
            {"id": "daily", "badge": "Daily Rhythm", "rule": "Balanced mix of city trips, highways & hours", "desc": "A versatile all-rounder profile blending weekday commuting with regular longer road trips throughout the year."}
        ],
        "howto_title": "How to Generate Your [re:auto] Card in 60 Seconds",
        "howto_steps": [
            "Open the <strong>MyToyota</strong> app on your phone and navigate to <strong>Hybrid Coaching → Details</strong>.",
            "Tap the download icon in the top-right corner, select the full year or last 12 months, and tap <strong>Export to Excel</strong> (saves a <code>.csv</code> file).",
            "Drop one or more CSV files into the cockpit dropzone above, choose your layout (<strong>Chronograph</strong>, Odometer, or Poster) and palette (<strong>Neon</strong>, Obsidian, Acid, or Light), and download your <strong>1080 × 1350 PNG</strong> card.",
            "Drive another brand outside Toyota, Lexus & Volvo (Skoda, VW, Hyundai, Kia, BMW, Renault)? Send an anonymized sample CSV/Excel export to <a href=\"mailto:info@myautostats.com?subject=MyAutoStats%20re%3Aauto%20-%20sample%20CSV%20for%20another%20brand\">info@myautostats.com</a> so we can add support."
        ],
        "cta_cockpit_title": "Want to Go Deeper Than One [re:auto] Card?",
        "cta_cockpit_sub": "Open the full MyAutoStats cockpit with interactive monthly charts, cold-start vs. highway analysis, CSV file comparison, and PDF/Excel exports.",
        "cta_cockpit_btn": "Open Full CSV Cockpit →",
        "faq_title": "Frequently Asked Questions About [re:auto]",
        "faq": [
            {
                "q": "What are the minimum requirements to generate a [re:auto] card?",
                "a": "Your selected range must include at least 30 trips and 200 km driven. The best vs. worst month block appears automatically whenever at least 2 full months meet the minimum threshold of 200 km and 10 trips."
            },
            {
                "q": "Can I upload multiple CSV files if MyToyota splits my year across several exports?",
                "a": "Yes. Select or drag multiple CSV files at once — [re:auto] merges them into one timeline, deduplicates overlapping trips, and preserves higher decimal precision."
            },
            {
                "q": "Is the [re:auto] card safe to share publicly on social media?",
                "a": "Yes. No street addresses, house numbers, postal codes, license plates, VINs, or exact record dates ever appear — longest and top routes show city-to-city names only (Start → Finish)."
            },
            {
                "q": "Are my CSV files uploaded to a server to create the PNG?",
                "a": "No. Both CSV parsing and 1080 × 1350 px HTML5 Canvas rendering run 100% locally inside your browser. Your driving history never leaves your device."
            },
            {
                "q": "What card layouts and color palettes does [re:auto] support?",
                "a": "You can switch between 3 card layouts — 360° Chronograph (default, with radial seasonality dial and F1 monthly log showing l/100 + burned liters L or km), Odometer, and Poster — each in 4 palettes: Neon (auto-matched to your driver archetype), Obsidian, Acid, and Light."
            },
            {
                "q": "Can I create a [re:auto] card for a non-Toyota vehicle?",
                "a": "Yes — MyToyota, Lexus Link+ (Toyota and Lexus models), and Volvo Cars CSV exports all work out of the box. If your car app exports trip history to CSV or Excel, email an anonymized sample to info@myautostats.com so we can build a parser for your brand."
            }
        ]
    }
}

TERMS_PAGES = {
    "pl": {
        "title": "Regulamin i zastrzeżenia prawne — MyAutoStats",
        "meta_desc": "Zasady korzystania z MyAutoStats, niezależność wobec marek Toyota/Lexus, prawa autorskie i informacyjny charakter analiz spalania.",
        "h1": "Regulamin i zastrzeżenia prawne",
        "lead": "Zasady korzystania z darmowego kokpitu telemetrii CSV MyAutoStats, modułu [re:auto] oraz raportów publikowanych na myautostats.com.",
        "body_html": """
<h2>1. Charakter serwisu i dostępność</h2>
<p><strong>MyAutoStats</strong> (<a href="https://myautostats.com/pl/">myautostats.com</a>) to darmowy, niezależny serwis redakcyjny i narzędzie analityczne działające w przeglądarce internetowej, tworzone i utrzymywane przez <strong>Wojciecha Latacza</strong> (<a href="mailto:info@myautostats.com">info@myautostats.com</a>). Korzystanie ze strony, kokpitu CSV, generatora kart <strong>[re:auto]</strong> oraz wszystkich analiz nie wymaga zakładania konta ani podawania danych osobowych.</p>

<h2>2. Niezależność od producentów samochodów i znaki towarowe</h2>
<p><strong>MyAutoStats jest projektem całkowicie niezależnym</strong> i nie jest w żaden sposób powiązany, wspierany, licencjonowany ani autoryzowany przez Toyota Motor Corporation, Toyota Motor Poland ani żadnego innego producenta pojazdów lub dostawcę aplikacji samochodowych. Nazwy takie jak <strong>Toyota</strong>, <strong>MyToyota</strong>, <strong>Toyota Corolla</strong>, <strong>Lexus</strong> oraz nazwy innych marek wymienianych na stronie stanowią zastrzeżone znaki towarowe ich prawnych właścicieli i używane są wyłącznie w celach opisowych i informacyjnych (wskazanie kompatybilnego formatu eksportu plików CSV).</p>

<h2>3. Charakter informacyjny obliczeń i analiz</h2>
<ul>
  <li><strong>Dane wejściowe użytkownika:</strong> Kokpit oblicza statystyki (m.in. ważone spalanie, dystans, średnią prędkość, korytarze i sklejone przejazdy) wyłącznie na podstawie pliku CSV wgranego lokalnie przez użytkownika. Dokładność wyników zależy od jakości danych wyeksportowanych z aplikacji samochodu (która może różnić się od wskazań dystrybutora paliwa o ok. 0,1–0,3 l/100 km).</li>
  <li><strong>Raporty i artykuły na blogu:</strong> Opublikowane w sekcji <a href="/pl/analizy/">Analizy i raporty</a> zestawienia, wyliczenia kosztów paliwa i wnioski pochodzą z udokumentowanych, rzeczywistych przejazdów i mają charakter wyłącznie informacyjno-edukacyjny. Nie stanowią oficjalnych specyfikacji producentów, porad finansowych ani zaleceń serwisowych — w kwestiach technicznych i eksploatacyjnych należy kierować się instrukcją obsługi pojazdu.</li>
  <li><strong>Brak gwarancji ciągłości:</strong> Narzędzie udostępniane jest w formule „tak jak jest” (<em>as-is</em>). Dokładamy wszelkich starań, aby parsery i obliczenia były bezbłędne, jednak zmiany w formatach eksportu po stronie aplikacji producentów mogą wymagać aktualizacji parsera (błędy można zgłaszać przez stronę <a href="/pl/kontakt/">Kontakt</a>).</li>
</ul>

<h2>4. Własność danych użytkownika i prawa autorskie</h2>
<ul>
  <li><strong>Twoje pliki CSV należą wyłącznie do Ciebie:</strong> Wgrane pliki przetwarzane są lokalnie na urządzeniu użytkownika i nigdy nie są przesyłane na serwer serwisu. Wygenerowane przez Ciebie eksporty (PNG, PDF, CSV, karty [re:auto]) możesz dowolnie zapisywać i udostępniać.</li>
  <li><strong>Treści redakcyjne i kod serwisu:</strong> Teksty analiz, autorskie zestawienia tabelaryczne, grafiki oraz kod aplikacji stanowią własność intelektualną autora serwisu. Cytowanie fragmentów analiz i danych statystycznych jest dozwolone z podaniem źródła oraz linku do oryginalnego raportu na <code>myautostats.com</code>.</li>
</ul>

<h2>5. Reklamy, linki polecające i serwisy zewnętrzne</h2>
<p>Utrzymanie serwisu wspierane jest przez reklamy Google AdSense na wybranych podstronach redakcyjnych, wyraźnie oznaczone linki polecające (z atrybutem <code>rel="sponsored"</code>) oraz dobrowolne wsparcie czytelników. Kliknięcie linku prowadzącego poza domenę <code>myautostats.com</code> przenosi do zewnętrznego serwisu działającego na własnych zasadach i według własnej polityki prywatności.</p>

<h2>6. Prywatność, pliki cookie i kontakt</h2>
<p>Szczegółowe informacje o 100% lokalnym przetwarzaniu plików CSV, plikach cookie, RODO i reklamach opisaliśmy w <a href="/pl/prywatnosc/">Polityce prywatności</a>. W sprawach dotyczących regulaminu, praw autorskich lub zgłoszeń technicznych napisz na <a href="mailto:info@myautostats.com">info@myautostats.com</a> lub odwiedź stronę <a href="/pl/kontakt/">Kontakt</a>.</p>
"""
    },
    "en": {
        "title": "Terms of Use & Legal Disclaimer — MyAutoStats",
        "meta_desc": "MyAutoStats terms of use, Toyota/Lexus trademark disclaimer, copyright notice, and informational nature of fuel telemetry studies.",
        "h1": "Terms of Use & Disclaimer",
        "lead": "Usage rules, trademark independence notice, and informational disclaimers for the MyAutoStats browser cockpit, [re:auto], and telemetry studies on myautostats.com.",
        "body_html": """
<h2>1. Nature of the Service</h2>
<p><strong>MyAutoStats</strong> (<a href="https://myautostats.com/en/">myautostats.com</a>) is a free, independent editorial publication and browser-based car telemetry analyzer created and maintained by <strong>Wojciech Latacz</strong> (<a href="mailto:info@myautostats.com">info@myautostats.com</a>). Using the CSV cockpit, the <strong>[re:auto]</strong> annual summary generator, and reading published reports requires no account registration.</p>

<h2>2. Trademark &amp; Automaker Independence Disclaimer</h2>
<p><strong>MyAutoStats is an independent project</strong> and is not affiliated with, endorsed by, sponsored by, or officially connected to Toyota Motor Corporation or any other vehicle manufacturer or connected-car app provider. Names such as <strong>Toyota</strong>, <strong>MyToyota</strong>, <strong>Toyota Corolla</strong>, <strong>Lexus</strong>, and other car brand names mentioned on this site are registered trademarks of their respective owners and are used strictly for descriptive and interoperability purposes (identifying supported CSV export formats).</p>

<h2>3. Informational Purpose &amp; Accuracy Disclaimer</h2>
<ul>
  <li><strong>User-supplied CSV files:</strong> All cockpit metrics (distance-weighted fuel economy, total distance, average speed, corridors, and stitched trips) are calculated directly from the CSV files loaded locally by the user. Accuracy depends on the source data exported by your vehicle's app, which may differ slightly from pump-to-pump refueling measurements (typically ~0.1–0.3 l/100 km).</li>
  <li><strong>Editorial reports &amp; guides:</strong> Articles published in our <a href="/en/insights/">Insights</a> section reflect documented real-world trip logs and are provided strictly for informational and educational purposes. They do not constitute official automaker specifications, financial advice, or vehicle maintenance instructions — always consult your vehicle's owner manual.</li>
  <li><strong>As-is availability:</strong> The tool is provided on an “as-is” basis without warranties of uninterrupted operation. Third-party connected-car app updates may occasionally change CSV export formats; if you encounter a parsing error, please report it via our <a href="/en/contact/">Contact page</a>.</li>
</ul>

<h2>4. User Data Ownership &amp; Intellectual Property</h2>
<ul>
  <li><strong>You own your CSV data:</strong> All uploaded files stay strictly on your device and are never transmitted to our servers. You are free to save and share any PNG, PDF, CSV, or [re:auto] cards you generate from your own trips.</li>
  <li><strong>Editorial content &amp; software:</strong> Original telemetry studies, tables, guides, and application source code are the intellectual property of the site author. Quoting data points or short excerpts is welcome with clear attribution and a link back to the original page on <code>myautostats.com</code>.</li>
</ul>

<h2>5. Advertising, Affiliate Links &amp; External Websites</h2>
<p>Operating costs are supported by Google AdSense on selected editorial pages, clearly labeled referral links (marked with <code>rel="sponsored"</code>), and voluntary reader support. External websites linked from <code>myautostats.com</code> operate under their own terms and privacy policies.</p>

<h2>6. Privacy, Cookies &amp; Contact</h2>
<p>For full details on local-only CSV processing, GDPR, cookies, and Google AdSense, please read our <a href="/en/privacy/">Privacy Policy</a>. Questions regarding these terms, copyrights, or technical issues can be sent to <a href="mailto:info@myautostats.com">info@myautostats.com</a> or via our <a href="/en/contact/">Contact page</a>.</p>
"""
    }
}

LANDING_OVERVIEW = {
    "pl": {
        "eyebrow": "TELEMETRIA NA TWARDYCH DANYCH · CO ZNAJDZIESZ W SERWISIE",
        "title": "Od surowego pliku CSV z auta do konkretnych wniosków o spalaniu",
        "intro": "MyAutoStats łączy darmowy kokpit analityczny w przeglądarce z bazą niezależnych raportów opracowanych na bazie ponad 16 000 km udokumentowanych przejazdów. Zamiast zgadywać po pojedynczych screenach z komputera pokładowego, możesz zmierzyć realny wpływ zimy, krótkich odcinków i prędkości autostradowej na własny budżet paliwowy.",
        "cards": [
            {
                "title": "Prawdziwy obraz spalania — nie pojedynczy rekord",
                "body": "W sieci łatwo zobaczyć zrzut ekranu z wynikiem 3,4 l/100 km z jednego sprzyjającego zjazdu. W naszej <a href=\"/pl/analizy/spalanie-hybrydy-ponizej-4-litrow-facebook-vs-rzeczywistosc-csv/\">analizie 527 realnych tras CSV</a> sprawdziliśmy pełny rozkład wyników: jak często hybryda schodzi poniżej 4 l/100 km, a ile wynosi roczna średnia ważona dystansem (ΣL / Σkm × 100)."
            },
            {
                "title": "Zima, ogrzewanie kabiny i krótkie trasy < 3 km",
                "body": "Największa różnica między katalogiem WLTP a rzeczywistością powstaje na pierwszych kilometrach po zimnym rozruchu. W raportach <a href=\"/pl/analizy/spalanie-hybrydy-zima-vs-lato/\">Zima vs Lato</a> oraz <a href=\"/pl/analizy/krotkie-trasy-zimny-silnik-spalanie-hybrydy/\">Krótkie trasy i zimny silnik</a> pokazujemy w litrach i złotówkach, ile realnie kosztuje dogrzewanie silnika i kabiny."
            },
            {
                "title": "Prędkość a zużycie paliwa: krzywa U i autostrada",
                "body": "Hybryda najoszczędniej pracuje poza skrajnościami — zarówno pełzanie w korku, jak i jazda 140 km/h podnoszą zużycie paliwa. Zobacz empiryczną <a href=\"/pl/analizy/przy-jakiej-predkosci-hybryda-pali-najmniej-krzywa-u-csv/\">krzywą U prędkości z danych CSV</a> oraz test <a href=\"/pl/analizy/spalanie-toyota-corolla-hybrid-autostrada-120-vs-140/\">autostrady 120 vs 140 km/h</a>."
            },
            {
                "title": "Kokpit, roczne podsumowanie [re:auto] i pełna przejrzystość",
                "body": "Wszystkie obliczenia z naszych artykułów odtworzysz w 1 sekundę na własnym pliku CSV — albo jednym kliknięciem w trybie Demo. Sprawdź też moduł <a href=\"/pl/re-auto/\">[re:auto]</a> (roczna karta statystyk PNG bez adresów i VIN), szczegółową <a href=\"/pl/o-projekcie/\">metodologię projektu</a> oraz <a href=\"/pl/faq/\">odpowiedzi w FAQ</a>."
            },
            {
                "title": "Błąd =ŚREDNIA() w Excelu i różnica komputer vs dystrybutor",
                "body": "Na realnym pliku 501 tras (9 966 km) zwykła funkcja <code>=ŚREDNIA()</code> zawyżyła spalanie o <strong>+2,47 l/100 km (+47,9%)</strong>. Zobacz <a href=\"/pl/analizy/srednia-arytmetyczna-vs-wazona-spalanie-blad-excela/\">dowód i gotowe formuły Excela</a> oraz poradnik <a href=\"/pl/analizy/komputer-pokladowy-vs-dystrybutor-blad-spalania/\">kalibracji błędu komputera wobec dystrybutora</a>."
            },
            {
                "title": "WLTP vs EPA oraz wpływ boxu dachowego, klimatyzacji i opon",
                "body": "Zastanawiasz się, jak przeliczyć katalog WLTP na realny rachunek ze stacji albo ile paliwa dokłada box dachowy przy 130 km/h? Przeczytaj <a href=\"/pl/analizy/wltp-vs-epa-vs-realne-spalanie-jak-czytac-katalogi/\">przewodnik WLTP vs EPA</a> oraz zestawienie <a href=\"/pl/analizy/klimatyzacja-opony-zimowe-box-dachowy-wplyw-na-spalanie/\">wpływu klimatyzacji, opon i boxu dachowego</a>."
            }
        ]
    },
    "en": {
        "eyebrow": "REAL-WORLD CAR TELEMETRY · WHAT YOU CAN EXPLORE",
        "title": "Turn Raw Connected-Car CSV Logs Into Clear Fuel Economy Insights",
        "intro": "MyAutoStats pairs a 100% local browser analytics cockpit with an independent library of empirical fuel economy studies grounded in over 16,000 km of trip-by-trip logs. Instead of relying on cherry-picked dashboard screenshots or WLTP brochure claims, you can quantify how winter, cold starts, and highway speeds truly affect your fuel bill.",
        "cards": [
            {
                "title": "Full Fuel Distribution — Not Cherry-Picked Screenshots",
                "body": "Social media feeds celebrate a single 3.4 l/100 km downhill trip while hiding cold mornings. In our <a href=\"/en/insights/hybrid-under-4-liters-facebook-vs-reality-527-trips-csv/\">527-trip CSV distribution study</a>, we measure how often a hybrid genuinely drops below 4 l/100 km versus its true annual distance-weighted average (ΣL / Σkm × 100)."
            },
            {
                "title": "Winter Heating Penalties & Short Cold-Start Errands",
                "body": "The widest gap between lab ratings and real-world pumps happens in the first few kilometers after a cold soak. Read our <a href=\"/en/insights/hybrid-winter-vs-summer-fuel-consumption/\">Winter vs. Summer study</a> and <a href=\"/en/insights/short-trips-cold-engine-hybrid-mpg/\">Short Trips &amp; Cold Engine breakdown</a> to see the exact liters spent warming up engine and cabin."
            },
            {
                "title": "Speed vs. Efficiency: Empirical U-Curve & Motorways",
                "body": "Hybrids suffer at both ends of the speed spectrum — crawling stop-and-go congestion and high-speed motorway cruising both push consumption up. Explore our <a href=\"/en/insights/what-speed-gives-best-hybrid-fuel-economy-u-curve-csv/\">empirical speed U-curve analysis</a> and <a href=\"/en/insights/toyota-corolla-hybrid-highway-fuel-consumption-120-vs-140/\">highway 120 vs. 140 km/h test</a>."
            },
            {
                "title": "Interactive Cockpit, [re:auto] Cards & Open Methodology",
                "body": "You can reproduce every metric from our published studies on your own CSV export in 1 second — or explore instantly with Try Demo. Check out <a href=\"/en/re-auto/\">[re:auto]</a> for privacy-safe annual PNG driving cards, our <a href=\"/en/about/\">methodology &amp; About page</a>, and the <a href=\"/en/faq/\">FAQ</a>."
            },
            {
                "title": "The Excel =AVERAGE() Trap & Dash vs. Pump Accuracy",
                "body": "On a real 501-trip CSV log (9,966 km), plain <code>=AVERAGE()</code> inflated consumption by <strong>+2.47 l/100 km (+47.9%)</strong>. Read our <a href=\"/en/insights/arithmetic-vs-distance-weighted-fuel-economy-mistake/\">distance-weighted formula guide</a> and <a href=\"/en/insights/on-board-computer-vs-fuel-pump-mpg-accuracy/\">on-board computer vs. fuel pump calibration guide</a>."
            },
            {
                "title": "WLTP vs. EPA Ratings & Roof Box, A/C and Tire Penalties",
                "body": "Need to translate EU WLTP brochure figures into realistic annual costs or quantify roof-box drag at 130 km/h? Explore our <a href=\"/en/insights/wltp-vs-epa-vs-real-world-fuel-consumption-guide/\">WLTP vs. EPA guide</a> and <a href=\"/en/insights/ac-winter-tires-roof-box-fuel-consumption-impact/\">measured A/C, tire, and cargo drag breakdown</a>."
            }
        ]
    }
}


# ---------------------------------------------------------------------------
# Post-processing: "Sources" boxes (external links verified to respond with HTTP 200
# on 2026-12-19; spritmonitor.de answers 403 to scripts but is a public site)
# and extra SVG charts. Kept out of the long body_html strings for easier maintenance.
# ---------------------------------------------------------------------------
_EXT_LINKS = {
    "wltp": {
        "url": "https://www.wltpfacts.eu/",
        "pl": "WLTP Facts — jak mierzone jest katalogowe zużycie paliwa (procedura WLTP)",
        "en": "WLTP Facts — how official fuel-consumption figures are measured (WLTP procedure)",
    },
    "adac": {
        "url": "https://www.adac.de/rund-ums-fahrzeug/tests/ecotest/",
        "pl": "ADAC Ecotest — niezależne pomiary zużycia paliwa (w tym cykl autostradowy 130 km/h)",
        "en": "ADAC Ecotest — independent fuel consumption testing (including a 130 km/h motorway cycle)",
    },
    "spritmonitor": {
        "url": "https://www.spritmonitor.de/en/",
        "pl": "Spritmonitor.de — baza spalania zgłaszanego przez właścicieli (do porównania z innymi autami)",
        "en": "Spritmonitor.de — owner-reported real-world fuel consumption database (for comparison with other cars)",
    },
    "epetrol": {
        "url": "https://www.e-petrol.pl/notowania/rynek-krajowy/ceny-paliw",
        "pl": "e-petrol.pl — aktualne średnie ceny paliw w Polsce (do przeliczeń kosztów)",
        "en": "e-petrol.pl — current average fuel prices in Poland (for the cost calculations)",
    },
    "regen": {
        "url": {
            "pl": "https://pl.wikipedia.org/wiki/Hamowanie_odzyskowe",
            "en": "https://en.wikipedia.org/wiki/Regenerative_brake",
        },
        "pl": "Wikipedia — hamowanie odzyskowe (jak hybryda odzyskuje energię przy hamowaniu)",
        "en": "Wikipedia — regenerative braking (how a hybrid recovers energy when slowing down)",
    },
    "hsd": {
        "url": {
            "pl": "https://pl.wikipedia.org/wiki/Hybrid_Synergy_Drive",
            "en": "https://en.wikipedia.org/wiki/Hybrid_Synergy_Drive",
        },
        "pl": "Wikipedia — Hybrid Synergy Drive (układ hybrydowy stosowany w Toyotach)",
        "en": "Wikipedia — Hybrid Synergy Drive (the hybrid system used in Toyota hybrids)",
    },
    "eu_data_act": {
        "url": {
            "pl": "https://eur-lex.europa.eu/legal-content/PL/TXT/?uri=CELEX:32023R2854",
            "en": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023R2854",
        },
        "pl": "EUR-Lex — Rozporządzenie (UE) 2023/2854 (EU Data Act, tekst oficjalny)",
        "en": "EUR-Lex — Regulation (EU) 2023/2854 (EU Data Act, official text)",
    },
    "vw_data_act": {
        "url": "https://eu-data-act.vwgroup-datahub.com/",
        "pl": "Volkswagen Group EU Data Act Portal — oficjalny portal dostępu do danych pojazdów (VW, Škoda, Audi, SEAT, Cupra)",
        "en": "Volkswagen Group EU Data Act Portal — official vehicle data access portal (VW, Škoda, Audi, SEAT, Cupra)",
    },
    "bmw_cardata": {
        "url": "https://bmw-cardata.bmwgroup.com/customer/public/home",
        "pl": "BMW CarData — oficjalny portal klienta i dokumentacja danych telematycznych BMW Group",
        "en": "BMW CarData — official BMW Group customer portal and telematics documentation",
    },
    "toyota_eda": {
        "url": "https://eda.toyota-europe.com/",
        "pl": "Toyota Motor Europe — portal EDA / My Data Act (Toyota i Lexus)",
        "en": "Toyota Motor Europe — EDA / My Data Act portal (Toyota & Lexus)",
    },
    "volvo_data_portal": {
        "url": "https://data.volvocars.com/",
        "pl": "Volvo Data Portal — oficjalny portal danych pojazdu dla właścicieli (Volvo ID)",
        "en": "Volvo Data Portal — official vehicle data portal for owners (Volvo ID)",
    },
    "volvo_dev_portal": {
        "url": "https://developer.volvocars.com/",
        "pl": "Volvo Cars Developer Portal — dokumentacja API dla upoważnionych odbiorców danych",
        "en": "Volvo Cars Developer Portal — API documentation for authorized data recipients",
    },
    "fuelio": {
        "url": "https://fuel.io/",
        "pl": "Fuelio (Sygic) — oficjalna strona aplikacji do dziennika tankowań i kosztów paliwa",
        "en": "Fuelio (Sygic) — official website for the fill-up log and fuel-cost app",
    },
    "biznes_vat26": {
        "url": "https://www.biznes.gov.pl/pl/portal/ou862",
        "pl": "Biznes.gov.pl — Informacja o pojazdach wykorzystywanych wyłącznie do działalności gospodarczej (VAT-26)",
        "en": "Biznes.gov.pl — VAT-26 vehicle filing guide (Poland)",
    },
    "irs_mileage": {
        "url": "https://www.irs.gov/tax-professionals/standard-mileage-rates",
        "pl": "IRS — oficjalne stawki standard mileage rates (USA, 2026)",
        "en": "IRS — Standard Mileage Rates (official 2026 US rates)",
    },
    "irs_pub463": {
        "url": "https://www.irs.gov/publications/p463",
        "pl": "IRS Publication 463 — wymagania dla dziennika przejazdów (Travel, Gift, and Car Expenses)",
        "en": "IRS Publication 463 — Travel, Gift, and Car Expenses (mileage log requirements)",
    },
    "hmrc_mileage": {
        "url": "https://www.gov.uk/expenses-and-benefits-business-travel-mileage/rules-for-tax",
        "pl": "GOV.UK / HMRC — zasady i stawki rozliczania przebiegu służbowego (UK)",
        "en": "GOV.UK / HMRC — Expenses and benefits: business travel mileage rules and rates",
    },
}

_SOURCES_TEXT = {
    "pl": {
        "study": (
            "Źródła i dalsza lektura",
            "Liczby w tym artykule pochodzą z moich własnych logów CSV; poniższe linki to materiały uzupełniające.",
        ),
        "guide": (
            "Źródła i dokumentacja",
            "Materiał oparto na oficjalnych portalach, aktach prawnych i publicznej dokumentacji technicznej:",
        ),
    },
    "en": {
        "study": (
            "Sources & further reading",
            "The figures in this article come from my own CSV logs; the links below are supplementary material.",
        ),
        "guide": (
            "Sources & documentation",
            "This guide references official portals, legislation, and public technical documentation:",
        ),
    },
}

_SOURCES_BY_ARTICLE = {
    "hybrid-vs-petrol-real-fuel-cost-break-even": ["epetrol", "wltp"],
    "hybrid-winter-heating-idling-guide": ["hsd"],
    "corolla-hybrid-speed-u-curve-slow-traffic-vs-highway": ["wltp", "adac"],
    "corolla-hybrid-under-4l-reality-vs-facebook": ["spritmonitor", "wltp"],
    "how-to-drive-a-hybrid-guide": ["regen", "hsd"],
    "corolla-hybrid-mountains-and-b-mode": ["regen", "hsd"],
    "corolla-hybrid-annual-fuel-cost": ["epetrol", "spritmonitor"],
    "corolla-hybrid-highway-120-vs-140": ["adac", "wltp"],
    "hybrid-winter-vs-summer": ["wltp", "hsd"],
    "eu-data-act-car-data-download-guide": [
        "eu_data_act",
        "vw_data_act",
        "bmw_cardata",
        "toyota_eda",
        "volvo_data_portal",
    ],
    "eu-data-act-vw-group-skoda-audi-cupra-guide": ["eu_data_act", "vw_data_act"],
    "eu-data-act-bmw-cardata-guide": ["eu_data_act", "bmw_cardata"],
    "eu-data-act-toyota-lexus-volvo-guide": [
        "eu_data_act",
        "toyota_eda",
        "volvo_data_portal",
        "volvo_dev_portal",
    ],
    "volvo-cars-csv-phev-ev-dual-fuel-guide": [
        "volvo_data_portal",
        "volvo_dev_portal",
        "wltp",
    ],
    "spritmonitor-fuelio-vs-excel-vs-local-cockpit": ["spritmonitor", "fuelio"],
    "car-app-csv-mileage-log-guide": {
        "pl": ["biznes_vat26", "toyota_eda", "volvo_data_portal"],
        "en": ["irs_mileage", "irs_pub463", "hmrc_mileage", "toyota_eda", "volvo_data_portal"],
    },
}


def _sources_box(lang, keys, is_csv_study=True):
    kind = "study" if is_csv_study else "guide"
    title, note = _SOURCES_TEXT[lang][kind]
    items = []
    for k in keys:
        d = _EXT_LINKS[k]
        url = d["url"][lang] if isinstance(d["url"], dict) else d["url"]
        items.append(
            f'    <li><a href="{url}" target="_blank" rel="noopener noreferrer">{d[lang]}</a></li>'
        )
    return (
        '\n<div class="method-box">\n'
        f'  <div class="method-box-title">{title}</div>\n'
        f"  <p style=\"margin:6px 0 4px\">{note}</p>\n"
        '  <ul style="margin:6px 0 0;padding-left:18px">\n'
        + "\n".join(items)
        + "\n  </ul>\n</div>\n"
    )


def _num(v, lang, d=1):
    s = f"{v:.{d}f}"
    return s.replace(".", ",") if lang == "pl" else s


def _chart_under4(lang):
    pl = lang == "pl"
    raw = [
        ("do 3,5", 1.1, "var(--grn)"),
        ("3,6–3,9", 5.4, "var(--grn)"),
        ("4,0–4,9", 36.4, "var(--blu)"),
        ("5,0–5,9", 44.6, "var(--blu)"),
        ("6,0–6,9", 9.0, "var(--ylw)"),
        ("7,0–7,9", 1.1, "var(--ylw)"),
        ("8,0+", 2.3, "var(--accent)"),
    ]
    left, right, top, base, ymax = 64, 660, 34, 236, 50
    slot = (right - left) / len(raw)
    bw = 54
    k = (base - top) / ymax
    out = []
    for g in range(0, 51, 10):
        y = base - g * k
        stroke = "var(--brd-strong)" if g == 0 else "var(--brd)"
        dash = "" if g == 0 else ' stroke-dasharray="3 4"'
        out.append(f'<line x1="{left}" y1="{y:.1f}" x2="{right}" y2="{y:.1f}" stroke="{stroke}"{dash}/>')
        out.append(f'<text x="{left - 8}" y="{y + 4:.1f}" text-anchor="end" font-size="10" fill="var(--mu)">{g}%</text>')
    for i, (lbl, v, col) in enumerate(raw):
        x = left + i * slot + (slot - bw) / 2
        h = v * k
        y = base - h
        label = lbl if pl else lbl.replace(",", ".").replace("do ", "≤")
        out.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{bw}" height="{h:.1f}" rx="3" fill="{col}"/>')
        out.append(
            f'<text x="{x + bw / 2:.1f}" y="{y - 6:.1f}" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--tx)">{_num(v, lang)}%</text>'
        )
        out.append(
            f'<text x="{x + bw / 2:.1f}" y="254" text-anchor="middle" font-size="10.5" fill="var(--tx2)">{label}</text>'
        )
    axis = (
        "Spalanie z komputera pokładowego, l/100 km (każdy słupek = udział przejechanych kilometrów)"
        if pl
        else "Trip-computer consumption, l/100 km (each bar = share of kilometres driven)"
    )
    out.append(f'<text x="{(left + right) / 2:.0f}" y="276" text-anchor="middle" font-size="10.5" fill="var(--mu)">{axis}</text>')
    title = (
        "Rozkład przejechanych kilometrów wg spalania (391 tras od 3 km)"
        if pl
        else "Share of kilometres driven by consumption band (391 trips of 3 km or more)"
    )
    aria = (
        "Histogram: 81% kilometrów w przedziale 4,0–5,9 l/100 km, tylko 6,5% poniżej 4,0 l i 2,3% powyżej 8,0 l"
        if pl
        else "Histogram: 81% of kilometres between 4.0 and 5.9 l/100 km, only 6.5% below 4.0 and 2.3% above 8.0"
    )
    return (
        '<div class="data-box">\n'
        f'  <div class="data-box-title">{title}</div>\n'
        f'  <svg viewBox="0 0 680 284" role="img" aria-label="{aria}" '
        'style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">\n    '
        + "\n    ".join(out)
        + "\n  </svg>\n</div>\n"
    )


def _chart_mountains(lang):
    pl = lang == "pl"
    pairs = [
        ("Zawoja ↔ Zubrzyca Górna", 8.8, 1.1, 4.88),
        ("Szklarska P. ↔ Piechowice", 9.6, 1.2, 5.44),
        ("Szklarska P. ↔ Chromiec", 6.8, 4.1, 5.54),
        ("Szklarska P. – lokalnie" if pl else "Szklarska P. – local", 8.2, 2.5, 5.95),
    ]
    x0, scale, y_top, gh = 210, 44, 48, 58
    out = []
    plot_bottom = y_top + len(pairs) * gh - 8
    for g in range(0, 11, 2):
        x = x0 + g * scale
        stroke = "var(--brd-strong)" if g == 0 else "var(--brd)"
        dash = "" if g == 0 else ' stroke-dasharray="3 4"'
        out.append(f'<line x1="{x}" y1="36" x2="{x}" y2="{plot_bottom}" stroke="{stroke}"{dash}/>')
        out.append(f'<text x="{x}" y="{plot_bottom + 16}" text-anchor="middle" font-size="10" fill="var(--mu)">{g}</text>')
    for i, (name, up, down, bal) in enumerate(pairs):
        y = y_top + i * gh
        out.append(f'<text x="{x0 - 10}" y="{y + 16}" text-anchor="end" font-size="11.5" font-weight="700" fill="var(--tx)">{name}</text>')
        bal_txt = (f"bilans {_num(bal, lang, 2)} l/100" if pl else f"round trip {_num(bal, lang, 2)} l/100")
        out.append(f'<text x="{x0 - 10}" y="{y + 31}" text-anchor="end" font-size="10" fill="var(--mu)">{bal_txt}</text>')
        out.append(f'<rect x="{x0}" y="{y}" width="{up * scale:.1f}" height="17" rx="3" fill="var(--accent)"/>')
        out.append(f'<text x="{x0 + up * scale + 6:.1f}" y="{y + 13}" font-size="11" font-weight="700" fill="var(--accent)">{_num(up, lang)}</text>')
        out.append(f'<rect x="{x0}" y="{y + 20}" width="{down * scale:.1f}" height="17" rx="3" fill="var(--grn)"/>')
        out.append(f'<text x="{x0 + down * scale + 6:.1f}" y="{y + 33}" font-size="11" font-weight="700" fill="var(--grn)">{_num(down, lang)}</text>')
    lg_up = "pod górę / tam" if pl else "uphill / outbound"
    lg_dn = "z góry / powrót" if pl else "downhill / return"
    out.append(f'<rect x="{x0}" y="10" width="11" height="11" rx="2" fill="var(--accent)"/><text x="{x0 + 17}" y="20" font-size="10.5" fill="var(--tx2)">{lg_up}</text>')
    out.append(f'<rect x="{x0 + 150}" y="10" width="11" height="11" rx="2" fill="var(--grn)"/><text x="{x0 + 167}" y="20" font-size="10.5" fill="var(--tx2)">{lg_dn}</text>')
    axis = "Spalanie z komputera pokładowego, l/100 km" if pl else "Trip-computer consumption, l/100 km"
    out.append(f'<text x="{x0 + 5 * scale}" y="{plot_bottom + 33}" text-anchor="middle" font-size="10.5" fill="var(--mu)">{axis}</text>')
    title = (
        "Ten sam odcinek w obie strony: pod górę kontra z góry (4 pary przejazdów)"
        if pl
        else "Same road, both ways: uphill vs. downhill (4 trip pairs)"
    )
    aria = (
        "Wykres słupkowy: podjazdy 6,8–9,6 l/100 km, zjazdy 1,1–4,1 l/100 km na tych samych czterech trasach"
        if pl
        else "Bar chart: uphill legs 6.8–9.6 l/100 km, downhill legs 1.1–4.1 l/100 km on the same four routes"
    )
    height = plot_bottom + 44
    return (
        '<div class="data-box">\n'
        f'  <div class="data-box-title">{title}</div>\n'
        f'  <svg viewBox="0 0 680 {height}" role="img" aria-label="{aria}" '
        'style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">\n    '
        + "\n    ".join(out)
        + "\n  </svg>\n</div>\n"
    )


_CHART_REPLACEMENTS = {
    ("corolla-hybrid-under-4l-reality-vs-facebook", "pl"): (
        _chart_under4,
        r'<div class="data-box">\s*<div class="data-box-title">Jak rozłożyły się kilometry przez cały rok \(trasy od 3 km\)</div>.*?</div>(?=\s*<p>Wystarczy rzut oka)',
    ),
    ("corolla-hybrid-under-4l-reality-vs-facebook", "en"): (
        _chart_under4,
        r'<div class="data-box">\s*<div class="data-box-title">Share of yearly distance by fuel bracket \(trips 3 km\+\)</div>.*?</div>(?=\s*<p>That chart explains)',
    ),
}

def _chart_hybrid_gauge(lang):
    pl = lang == "pl"
    title = (
        "Schemat stref wskaźnika mocy hybrydy (CHG / ECO / PWR) i ich rola w oszczędnej jeździe"
        if pl
        else "Toyota Hybrid Power Meter zones (CHG / ECO / PWR) and how to use each band"
    )
    aria = (
        "Schemat 4 stref wskaźnika hybrydy: CHG odzysk energii, dolne ECO jazda EV, górne ECO płynne przyspieszanie, PWR pełna moc"
        if pl
        else "Diagram of 4 hybrid power meter zones: CHG regeneration, lower ECO EV glide, upper ECO brisk acceleration, PWR full power"
    )
    zones = [
        ("CHG", 24, 150, "var(--blu)", "Odzysk energii" if pl else "Regen braking", "Delikatne, wczesne hamowanie" if pl else "Early, smooth braking"),
        ("ECO · EV", 184, 154, "var(--grn)", "Toczenie / EV" if pl else "EV glide / cruise", "Utrzymywanie prędkości" if pl else "Holding steady speed"),
        ("ECO · MAX", 348, 160, "var(--ylw)", "Sprawne ruszanie" if pl else "Brisk acceleration", "Silnik w optymalnym punkcie" if pl else "Engine in sweet spot"),
        ("PWR", 518, 138, "var(--accent)", "Wyprzedzanie / górki" if pl else "Overtaking / hills", "Krótko, gdy trzeba mocy" if pl else "Short bursts when needed"),
    ]
    out = []
    for tag, x, w, col, sub1, sub2 in zones:
        out.append(f'<rect x="{x}" y="30" width="{w}" height="48" rx="6" fill="{col}" fill-opacity="0.18" stroke="{col}" stroke-width="2"/>')
        out.append(f'<text x="{x + w / 2:.1f}" y="60" text-anchor="middle" font-size="14" font-weight="700" fill="{col}">{tag}</text>')
        out.append(f'<text x="{x + w / 2:.1f}" y="102" text-anchor="middle" font-size="11" font-weight="700" fill="var(--tx)">{sub1}</text>')
        out.append(f'<text x="{x + w / 2:.1f}" y="120" text-anchor="middle" font-size="10" fill="var(--mu)">{sub2}</text>')
    foot = (
        "Zasada Pulse &amp; Glide: rozpędź się sprawnie w górnym ECO, potem lekko odpuść gaz i utrzymuj tempo w strefie ECO·EV."
        if pl
        else "Pulse &amp; Glide rule: accelerate briskly in upper ECO, then ease off slightly to cruise smoothly in ECO·EV."
    )
    out.append(f'<text x="340" y="150" text-anchor="middle" font-size="10.5" fill="var(--tx2)">{foot}</text>')
    return (
        '<div class="data-box">\n'
        f'  <div class="data-box-title">{title}</div>\n'
        f'  <svg viewBox="0 0 680 166" role="img" aria-label="{aria}" '
        'style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">\n    '
        + "\n    ".join(out)
        + "\n  </svg>\n</div>\n"
    )


def _chart_highway_bands(lang):
    pl = lang == "pl"
    title = (
        "Letnie trasy szybkiego ruchu wg średniego tempa przejazdu (średnia ważona + rozpiętość)"
        if pl
        else "Summer highway trips by average pace bracket (weighted mean + min–max range)"
    )
    aria = (
        "Wykres słupkowy spalania w trasie: 70–90 km/h 4,69 l/100, 90–105 km/h 5,27 l/100, 105–114 km/h 5,54 l/100"
        if pl
        else "Bar chart of highway consumption: 70–90 km/h 4.69 l/100, 90–105 km/h 5.27 l/100, 105–114 km/h 5.54 l/100"
    )
    rows = [
        ("70–90 km/h (8 tras · 989 km)" if pl else "70–90 km/h (8 trips · 989 km)", 4.69, "4,1–5,3" if pl else "4.1–5.3", "var(--grn)"),
        ("90–105 km/h (13 tras · 2 373 km)" if pl else "90–105 km/h (13 trips · 2,373 km)", 5.27, "4,8–5,9" if pl else "4.8–5.9", "var(--blu)"),
        ("105–114 km/h (3 trasy · 709 km)" if pl else "105–114 km/h (3 trips · 709 km)", 5.54, "5,2–5,9" if pl else "5.2–5.9", "var(--accent)"),
    ]
    x0, scale, y0, step = 235, 58, 30, 50
    out = []
    for g in range(0, 7, 1):
        x = x0 + g * scale
        stroke = "var(--brd-strong)" if g == 0 else "var(--brd)"
        dash = "" if g == 0 else ' stroke-dasharray="3 4"'
        out.append(f'<line x1="{x}" y1="20" x2="{x}" y2="176" stroke="{stroke}"{dash}/>')
        out.append(f'<text x="{x}" y="194" text-anchor="middle" font-size="10" fill="var(--mu)">{g}</text>')
    for i, (lbl, val, rng, col) in enumerate(rows):
        y = y0 + i * step
        w = val * scale
        out.append(f'<text x="{x0 - 10}" y="{y + 18}" text-anchor="end" font-size="11" font-weight="600" fill="var(--tx)">{lbl}</text>')
        out.append(f'<rect x="{x0}" y="{y}" width="{w:.1f}" height="26" rx="4" fill="{col}"/>')
        out.append(f'<text x="{x0 + w + 8:.1f}" y="{y + 17}" font-size="11.5" font-weight="700" fill="{col}">{_num(val, lang, 2)} l</text>')
        out.append(f'<text x="{x0 + w + 64:.1f}" y="{y + 17}" font-size="10" fill="var(--mu)">({rng})</text>')
    axis = "Spalanie ważone z komputera pokładowego, l/100 km (w nawiasie rozpiętość od–do)" if pl else "Weighted trip-computer consumption, l/100 km (min–max range in brackets)"
    out.append(f'<text x="{x0 + 3 * scale}" y="214" text-anchor="middle" font-size="10.5" fill="var(--mu)">{axis}</text>')
    return (
        '<div class="data-box">\n'
        f'  <div class="data-box-title">{title}</div>\n'
        f'  <svg viewBox="0 0 680 224" role="img" aria-label="{aria}" '
        'style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">\n    '
        + "\n    ".join(out)
        + "\n  </svg>\n</div>\n"
    )


def _chart_breakeven_payback(lang):
    pl = lang == "pl"
    title = (
        "Po ilu tys. km zwraca się dopłata 10 000 zł do hybrydy (przy 6,20 zł/l)?"
        if pl
        else "Kilometres needed to pay back a 10,000 PLN / €2,300 hybrid premium on fuel alone"
    )
    aria = (
        "Wykres progu zwrotu hybrydy: miasto 64,5 tys. km (4,3 roku), mieszany 100,8 tys. km (6,7 roku), trasy szybkie 146,6 tys. km (9,8 roku)"
        if pl
        else "Break-even distance chart: city 64.5k km (4.3 yr), mixed 100.8k km (6.7 yr), highway 146.6k km (9.8 yr)"
    )
    rows = [
        ("Głównie miasto (−2,5 l/100)" if pl else "Mostly city (−2.5 l/100)", 64.5, "4,3 roku @ 15k/rok" if pl else "4.3 yrs @ 15k/yr", "var(--grn)"),
        ("Jazda mieszana (−1,6 l/100)" if pl else "Mixed driving (−1.6 l/100)", 100.8, "6,7 roku @ 15k/rok" if pl else "6.7 yrs @ 15k/yr", "var(--blu)"),
        ("Trasy szybkie (−1,1 l/100)" if pl else "Mostly highway (−1.1 l/100)", 146.6, "9,8 roku @ 15k/rok" if pl else "9.8 yrs @ 15k/yr", "var(--accent)"),
    ]
    x0, scale, y0, step = 195, 2.35, 30, 50
    out = []
    for g in (0, 50, 100, 150):
        x = x0 + g * scale
        stroke = "var(--brd-strong)" if g == 0 else "var(--brd)"
        dash = "" if g == 0 else ' stroke-dasharray="3 4"'
        out.append(f'<line x1="{x:.1f}" y1="20" x2="{x:.1f}" y2="176" stroke="{stroke}"{dash}/>')
        out.append(f'<text x="{x:.1f}" y="194" text-anchor="middle" font-size="10" fill="var(--mu)">{g}k km</text>')
    for i, (lbl, val, sub, col) in enumerate(rows):
        y = y0 + i * step
        w = val * scale
        out.append(f'<text x="{x0 - 10}" y="{y + 18}" text-anchor="end" font-size="11" font-weight="600" fill="var(--tx)">{lbl}</text>')
        out.append(f'<rect x="{x0}" y="{y}" width="{w:.1f}" height="26" rx="4" fill="{col}"/>')
        out.append(f'<text x="{x0 + w + 8:.1f}" y="{y + 13}" font-size="11.5" font-weight="700" fill="{col}">{_num(val, lang)}k km</text>')
        out.append(f'<text x="{x0 + w + 8:.1f}" y="{y + 26}" font-size="9.5" fill="var(--mu)">{sub}</text>')
    axis = "Przebieg do zwrotu z samych oszczędności na paliwie (bez uwzględnienia wyższej ceny odsprzedaży)" if pl else "Distance to break even on fuel savings alone (before higher hybrid resale value)"
    out.append(f'<text x="{x0 + 75 * scale:.1f}" y="214" text-anchor="middle" font-size="10" fill="var(--mu)">{axis}</text>')
    return (
        '<div class="data-box">\n'
        f'  <div class="data-box-title">{title}</div>\n'
        f'  <svg viewBox="0 0 680 224" role="img" aria-label="{aria}" '
        'style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">\n    '
        + "\n    ".join(out)
        + "\n  </svg>\n</div>\n"
    )


def _chart_mytoyota_pipeline(lang):
    pl = lang == "pl"
    title = (
        "Jak surowy plik CSV z MyToyota zamienia się w pełną analizę (100% lokalnie w przeglądarce)"
        if pl
        else "How a raw MyToyota CSV export turns into full telemetry analytics (100% browser-local)"
    )
    aria = (
        "Schemat przepływu danych: eksport CSV MyToyota -> deduplikacja i sklejanie postojów -> ważone spalanie ΣL/Σkm -> wykresy i eksport PNG/PDF"
        if pl
        else "Data flow diagram: MyToyota CSV export -> deduplication & stop stitching -> weighted ΣL/Σkm -> charts & PNG/PDF export"
    )
    steps = [
        ("01", "Eksport CSV" if pl else "CSV Export", "1 lub wiele plików" if pl else "1 or many files", "var(--blu)"),
        ("02", "Czyszczenie" if pl else "Local Engine", "Deduplikacja + postoje" if pl else "Dedup + stop stitch", "var(--ylw)"),
        ("03", "Ważenie" if pl else "True Math", "ΣL / Σkm × 100" if pl else "ΣL / Σkm × 100", "var(--grn)"),
        ("04", "Raporty" if pl else "Insights", "Sezony · trasy · PNG" if pl else "Seasons · routes · PNG", "var(--accent)"),
    ]
    out = []
    bw, gap, x_start = 144, 18, 25
    for i, (num, head, sub, col) in enumerate(steps):
        x = x_start + i * (bw + gap)
        out.append(f'<rect x="{x}" y="26" width="{bw}" height="86" rx="10" fill="var(--bg2, #F6F4EE)" stroke="{col}" stroke-width="1.8"/>')
        out.append(f'<text x="{x + 12}" y="48" font-size="10.5" font-weight="700" fill="{col}">STEP {num}</text>')
        out.append(f'<text x="{x + 12}" y="72" font-size="13" font-weight="700" fill="var(--tx)">{head}</text>')
        out.append(f'<text x="{x + 12}" y="94" font-size="10.5" fill="var(--mu)">{sub}</text>')
        if i < len(steps) - 1:
            ax = x + bw + 4
            out.append(f'<text x="{ax}" y="74" font-size="15" font-weight="700" fill="var(--mu)">→</text>')
    foot = (
        "Zero wysyłki na serwer — pliki przetwarzane są wyłącznie w pamięci RAM i lokalnym IndexedDB."
        if pl
        else "Zero server uploads — all parsing runs strictly inside local browser RAM and IndexedDB."
    )
    out.append(f'<text x="340" y="138" text-anchor="middle" font-size="10.5" fill="var(--mu)">{foot}</text>')
    return (
        '<div class="data-box">\n'
        f'  <div class="data-box-title">{title}</div>\n'
        f'  <svg viewBox="0 0 680 154" role="img" aria-label="{aria}" '
        'style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">\n    '
        + "\n    ".join(out)
        + "\n  </svg>\n</div>\n"
    )


def _chart_reauto_blocks(lang):
    pl = lang == "pl"
    title = (
        "Architektura rocznej karty [re:auto] (1080×1350 PNG · 6 bloków bez adresów i VIN)"
        if pl
        else "Anatomy of a [re:auto] annual card (1080×1350 PNG · 6 privacy-safe blocks)"
    )
    aria = (
        "Schemat 6 bloków karty re:auto: archetyp kierowcy, chronograf 360 stopni, pasek 12 miesięcy, rekordy miast, rytm jazdy, eksport bez danych osobowych"
        if pl
        else "Diagram of the 6 re:auto card blocks: driver archetype, 360 chronograph, 12-month strip, city-only records, driving rhythm, zero-PII PNG export"
    )
    blocks = [
        ("01", "Archetyp kierowcy" if pl else "Driver Archetype", "6 profili z logów" if pl else "6 profiles from logs", "var(--accent)"),
        ("02", "Chronograf 360°" if pl else "360° Chronograph", "km · l/100 · % Ziemi" if pl else "km · l/100 · % Earth", "var(--ylw)"),
        ("03", "Pasek 12M (F1)" if pl else "12M F1 Strip", "l/100 i litry/mies." if pl else "l/100 & liters/mo", "var(--grn)"),
        ("04", "Rekordy tras" if pl else "Route Records", "tylko miasta (Start→Meta)" if pl else "cities only (no streets)", "var(--blu)"),
        ("05", "Rytm jazdy" if pl else "Driving Rhythm", "pn–pt vs weekend · seria" if pl else "weekday vs wknd · streak", "var(--accent)"),
        ("06", "Prywatność 100%" if pl else "100% Privacy", "zero ulic, dat i VIN" if pl else "zero streets, dates, VIN", "var(--grn)"),
    ]
    out = []
    bw, bh, gx, gy = 204, 62, 16, 14
    for i, (num, head, sub, col) in enumerate(blocks):
        col_i = i % 3
        row_i = i // 3
        x = 18 + col_i * (bw + gx)
        y = 18 + row_i * (bh + gy)
        out.append(f'<rect x="{x}" y="{y}" width="{bw}" height="{bh}" rx="9" fill="var(--bg2, #F6F4EE)" stroke="{col}" stroke-width="1.6"/>')
        out.append(f'<text x="{x + 12}" y="{y + 24}" font-size="11" font-weight="700" fill="{col}">{num} · {head}</text>')
        out.append(f'<text x="{x + 12}" y="{y + 46}" font-size="10.5" fill="var(--mu)">{sub}</text>')
    return (
        '<div class="data-box">\n'
        f'  <div class="data-box-title">{title}</div>\n'
        f'  <svg viewBox="0 0 680 172" role="img" aria-label="{aria}" '
        'style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">\n    '
        + "\n    ".join(out)
        + "\n  </svg>\n</div>\n"
    )


_CHART_ANCHORS = {
    ("corolla-hybrid-mountains-and-b-mode", "pl"): (
        _chart_mountains,
        "<h2>3. Co to jest bieg B w hybrydzie Toyoty? (Prosty poradnik)</h2>",
    ),
    ("corolla-hybrid-mountains-and-b-mode", "en"): (
        _chart_mountains,
        "<h2>3. What Is Gear B on a Toyota Hybrid? (Plain-English Guide)</h2>",
    ),
    ("how-to-drive-a-hybrid-guide", "pl"): (
        _chart_hybrid_gauge,
        "<h2>3. Hamowanie w hybrydzie: tu naprawdę „zarabia się” prąd</h2>",
    ),
    ("how-to-drive-a-hybrid-guide", "en"): (
        _chart_hybrid_gauge,
        "<h2>3. Braking in a Hybrid: Where You Actually Recover Energy</h2>",
    ),
    ("corolla-hybrid-highway-120-vs-140", "pl"): (
        _chart_highway_bands,
        "<h2>2. Sześć prawdziwych tras: ile zmienia pogoda, wiatr i zima?</h2>",
    ),
    ("corolla-hybrid-highway-120-vs-140", "en"): (
        _chart_highway_bands,
        "<h2>2. Six Real Journeys: How Much Do Wind, Weather, and Winter Change?</h2>",
    ),
    ("hybrid-vs-petrol-real-fuel-cost-break-even", "pl"): (
        _chart_breakeven_payback,
        "<h2>4. A jeśli benzyna zdrożeje do 7,00 albo 7,50 zł?</h2>",
    ),
    ("hybrid-vs-petrol-real-fuel-cost-break-even", "en"): (
        _chart_breakeven_payback,
        "<h2>4. What if fuel prices go up or down?</h2>",
    ),
    ("mytoyota-hybrid-coaching-guide", "pl"): (
        _chart_mytoyota_pipeline,
        "<h2>4. Jak wyciągnąć z danych MyToyota maksimum (w 1 minutę, bez konta)</h2>",
    ),
    ("mytoyota-hybrid-coaching-guide", "en"): (
        _chart_mytoyota_pipeline,
        "<h2>4. Getting the Most Out of Your MyToyota Data in 60 Seconds</h2>",
    ),
    ("re-auto-annual-driving-summary", "pl"): (
        _chart_reauto_blocks,
        "<h2>3. Jak działają 6 archetypów kierowców w [re:auto]?</h2>",
    ),
    ("re-auto-annual-driving-summary", "en"): (
        _chart_reauto_blocks,
        "<h2>3. How the 6 Driver Archetypes Are Calculated</h2>",
    ),
}

import re as _re

for _art in ARTICLES:
    for _lang in ("pl", "en"):
        _loc = _art[_lang]
        _rep = _CHART_REPLACEMENTS.get((_art["id"], _lang))
        if _rep:
            _fn, _pat = _rep
            _new_html, _cnt = _re.subn(_pat, lambda _m: _fn(_lang).strip(), _loc["body_html"], count=1, flags=_re.S)
            if _cnt != 1:
                raise RuntimeError(f"chart replacement pattern missing: {_art['id']} [{_lang}]")
            _loc["body_html"] = _new_html
        _spec = _CHART_ANCHORS.get((_art["id"], _lang))
        if _spec:
            _fn, _anchor = _spec
            if _anchor not in _loc["body_html"]:
                raise RuntimeError(f"chart anchor missing: {_art['id']} [{_lang}]")
            _loc["body_html"] = _loc["body_html"].replace(_anchor, _fn(_lang) + "\n" + _anchor, 1)
        _keys = _SOURCES_BY_ARTICLE.get(_art["id"])
        if isinstance(_keys, dict):
            _keys = _keys.get(_lang)
        if _keys:
            _loc["body_html"] = (
                _loc["body_html"].rstrip()
                + "\n"
                + _sources_box(_lang, _keys, is_csv_study=_art.get("is_csv_study", True))
            )
