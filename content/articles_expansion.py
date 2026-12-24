"""Expansion pack of 4 deeply researched bilingual (PL + EN) fuel-economy & CSV methodology articles for MyAutoStats."""


def _svg_pump_calibration(lang: str) -> str:
    pl = lang == "pl"
    title = (
        "Błąd pomiaru z dystrybutora (±2 L na odbiciu pistoletu) a liczba kolejnych tankowań"
        if pl
        else "Pump-nozzle measurement noise (±2 L shutoff variance) vs. consecutive full tanks"
    )
    aria = (
        "Wykres spadku niepewności pomiaru spalania z ±0,40 l/100 przy 1 tankowaniu do ±0,08 l/100 przy 5 tankowaniach"
        if pl
        else "Chart showing fuel-pump measurement error shrinking from ±0.40 l/100 on 1 tank to ±0.08 l/100 across 5 tanks"
    )
    bars = [
        ("1 bak (500 km)" if pl else "1 tank (500 km)", 0.40, "var(--accent)"),
        ("2 baki (1 000 km)" if pl else "2 tanks (1,000 km)", 0.20, "var(--ylw)"),
        ("3 baki (1 500 km)" if pl else "3 tanks (1,500 km)", 0.13, "var(--blu)"),
        ("4 baki (2 000 km)" if pl else "4 tanks (2,000 km)", 0.10, "var(--grn)"),
        ("5 baków (2 500 km)" if pl else "5 tanks (2,500 km)", 0.08, "var(--grn)"),
    ]
    x0, scale, y0, step = 165, 1020, 34, 42
    parts = []
    for g in (0.0, 0.1, 0.2, 0.3, 0.4):
        x = x0 + g * scale
        stroke = "var(--brd-strong)" if g == 0 else "var(--brd)"
        dash = "" if g == 0 else ' stroke-dasharray="3 4"'
        lbl = f"±{g:.1f}".replace(".", ",") if pl else f"±{g:.1f}"
        parts.append(f'<line x1="{x:.1f}" y1="22" x2="{x:.1f}" y2="240" stroke="{stroke}"{dash}/>')
        parts.append(f'<text x="{x:.1f}" y="258" text-anchor="middle" font-size="10" fill="var(--mu)">{lbl}</text>')
    for i, (name, val, col) in enumerate(bars):
        y = y0 + i * step
        w = val * scale
        vtxt = f"±{val:.2f} l/100".replace(".", ",") if pl else f"±{val:.2f} l/100"
        parts.append(f'<text x="{x0 - 10}" y="{y + 17}" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--tx)">{name}</text>')
        parts.append(f'<rect x="{x0}" y="{y}" width="{w:.1f}" height="24" rx="4" fill="{col}"/>')
        parts.append(f'<text x="{x0 + w + 8:.1f}" y="{y + 16}" font-size="11.5" font-weight="700" fill="{col}">{vtxt}</text>')
    axis = "Maksymalny błąd od różnicy odbicia pistoletu (±2 L), l/100 km" if pl else "Potential error from ±2 L nozzle shutoff variance, l/100 km"
    parts.append(f'<text x="{x0 + 204}" y="276" text-anchor="middle" font-size="10.5" fill="var(--mu)">{axis}</text>')
    return (
        '<div class="data-box">\n'
        f'  <div class="data-box-title">{title}</div>\n'
        f'  <svg viewBox="0 0 680 286" role="img" aria-label="{aria}" '
        'style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">\n    '
        + "\n    ".join(parts)
        + "\n  </svg>\n</div>\n"
    )


def _svg_weighted_vs_arith(lang: str) -> str:
    pl = lang == "pl"
    title = (
        "Ten sam plik MyToyota CSV (501 tras · 9 966 km): 3 sposoby policzenia „średniej”"
        if pl
        else "Same MyToyota CSV file (501 trips · 9,966 km): 3 ways to compute the “average”"
    )
    aria = (
        "Porównanie na realnym pliku CSV: średnia arytmetyczna 7,62 l/100 km, mediana 5,50 l/100 km, prawdziwa średnia ważona 5,16 l/100 km"
        if pl
        else "Comparison on real CSV file: arithmetic mean 7.62 l/100 km, median 5.50 l/100 km, true distance-weighted average 5.16 l/100 km"
    )
    bars = [
        ("=ŚREDNIA() w Excelu (błąd +47,9%)" if pl else "=AVERAGE() in Excel (+47.9% error)", 7.62, "var(--accent)"),
        ("Mediana pojedynczych tras" if pl else "Median of individual trips", 5.50, "var(--ylw)"),
        ("Średnia ważona ΣL / Σkm × 100" if pl else "Distance-weighted ΣL / Σkm × 100", 5.16, "var(--grn)"),
    ]
    x0, scale, y0, step = 250, 44, 34, 52
    parts = []
    for g in (0, 2, 4, 6, 8):
        x = x0 + g * scale
        stroke = "var(--brd-strong)" if g == 0 else "var(--brd)"
        dash = "" if g == 0 else ' stroke-dasharray="3 4"'
        parts.append(f'<line x1="{x}" y1="22" x2="{x}" y2="188" stroke="{stroke}"{dash}/>')
        parts.append(f'<text x="{x}" y="206" text-anchor="middle" font-size="10" fill="var(--mu)">{g}</text>')
    for i, (name, val, col) in enumerate(bars):
        y = y0 + i * step
        w = val * scale
        vtxt = f"{val:.2f} l/100".replace(".", ",") if pl else f"{val:.2f} l/100"
        parts.append(f'<text x="{x0 - 10}" y="{y + 20}" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--tx)">{name}</text>')
        parts.append(f'<rect x="{x0}" y="{y}" width="{w:.1f}" height="28" rx="4" fill="{col}"/>')
        parts.append(f'<text x="{x0 + w + 8:.1f}" y="{y + 19}" font-size="12" font-weight="700" fill="{col}">{vtxt}</text>')
    axis = "Wynik w l/100 km na tym samym pliku 501 realnych tras (513,75 L / 9 966 km)" if pl else "Result in l/100 km on the exact same 501 real trips (513.75 L / 9,966 km)"
    parts.append(f'<text x="{x0 + 176}" y="226" text-anchor="middle" font-size="10.5" fill="var(--mu)">{axis}</text>')
    return (
        '<div class="data-box">\n'
        f'  <div class="data-box-title">{title}</div>\n'
        f'  <svg viewBox="0 0 680 236" role="img" aria-label="{aria}" '
        'style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">\n    '
        + "\n    ".join(parts)
        + "\n  </svg>\n</div>\n"
    )


def _svg_wltp_gap(lang: str) -> str:
    pl = lang == "pl"
    title = (
        "Katalog WLTP kontra typowe spalanie całoroczne na drodze (przykłady wg napędu)"
        if pl
        else "Official WLTP brochure rating vs. realistic year-round road consumption by powertrain"
    )
    aria = (
        "Porównanie katalogu WLTP z realnym spalaniem na drodze dla benzyny, hybrydy HEV, diesla i nieładowanego PHEV"
        if pl
        else "Comparison of WLTP rating vs real-world fuel use for petrol ICE, full hybrid HEV, diesel, and rarely charged PHEV"
    )
    rows = [
        ("Benzyna turbo (ICE)" if pl else "Turbo petrol (ICE)", 6.0, 7.3),
        ("Pełna hybryda (HEV)" if pl else "Full hybrid (HEV)", 4.6, 5.4),
        ("Diesel (TDI / dCi)" if pl else "Diesel", 5.0, 6.0),
        ("PHEV (bez ładowania)" if pl else "PHEV (rarely charged)", 1.3, 6.5),
    ]
    x0, scale, y0, step = 185, 52, 46, 54
    parts = []
    lg1 = "Katalog WLTP" if pl else "WLTP brochure"
    lg2 = "Realna droga (cały rok)" if pl else "Real road (year-round)"
    parts.append(f'<rect x="{x0}" y="10" width="11" height="11" rx="2" fill="var(--blu)"/><text x="{x0 + 17}" y="20" font-size="10.5" fill="var(--tx2)">{lg1}</text>')
    parts.append(f'<rect x="{x0 + 150}" y="10" width="11" height="11" rx="2" fill="var(--accent)"/><text x="{x0 + 167}" y="20" font-size="10.5" fill="var(--tx2)">{lg2}</text>')
    bottom = y0 + len(rows) * step - 8
    for g in (0, 2, 4, 6, 8):
        x = x0 + g * scale
        stroke = "var(--brd-strong)" if g == 0 else "var(--brd)"
        dash = "" if g == 0 else ' stroke-dasharray="3 4"'
        parts.append(f'<line x1="{x}" y1="34" x2="{x}" y2="{bottom}" stroke="{stroke}"{dash}/>')
        parts.append(f'<text x="{x}" y="{bottom + 16}" text-anchor="middle" font-size="10" fill="var(--mu)">{g}</text>')
    for i, (name, wltp, real) in enumerate(rows):
        y = y0 + i * step
        w1 = f"{wltp:.1f}".replace(".", ",") if pl else f"{wltp:.1f}"
        w2 = f"{real:.1f}".replace(".", ",") if pl else f"{real:.1f}"
        parts.append(f'<text x="{x0 - 10}" y="{y + 22}" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--tx)">{name}</text>')
        parts.append(f'<rect x="{x0}" y="{y}" width="{wltp * scale:.1f}" height="16" rx="3" fill="var(--blu)"/>')
        parts.append(f'<text x="{x0 + wltp * scale + 6:.1f}" y="{y + 12}" font-size="10.5" font-weight="700" fill="var(--blu)">{w1} l</text>')
        parts.append(f'<rect x="{x0}" y="{y + 19}" width="{real * scale:.1f}" height="16" rx="3" fill="var(--accent)"/>')
        parts.append(f'<text x="{x0 + real * scale + 6:.1f}" y="{y + 31}" font-size="10.5" font-weight="700" fill="var(--accent)">{w2} l</text>')
    axis = "Zużycie paliwa, l/100 km" if pl else "Fuel consumption, l/100 km"
    parts.append(f'<text x="{x0 + 4 * scale}" y="{bottom + 34}" text-anchor="middle" font-size="10.5" fill="var(--mu)">{axis}</text>')
    return (
        '<div class="data-box">\n'
        f'  <div class="data-box-title">{title}</div>\n'
        f'  <svg viewBox="0 0 680 {bottom + 44}" role="img" aria-label="{aria}" '
        'style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">\n    '
        + "\n    ".join(parts)
        + "\n  </svg>\n</div>\n"
    )


def _svg_drag_factors(lang: str) -> str:
    pl = lang == "pl"
    title = (
        "Typowy dodatkowy koszt paliwa (środek przedziału z pomiarów ADAC / US DOE, l/100 km)"
        if pl
        else "Typical extra fuel penalty (midpoint of ADAC / US DOE test ranges, l/100 km)"
    )
    aria = (
        "Wykres słupkowy dodatkowego spalania: rowery na dachu +2,1 l, box dachowy +1,6 l, klimatyzacja w korku +0,7 l, puste belki +0,45 l, opony zimowe +0,3 l, niskie ciśnienie +0,25 l"
        if pl
        else "Bar chart of extra fuel consumption: roof bikes +2.1 l, roof box +1.6 l, hot-city A/C +0.7 l, empty crossbars +0.45 l, winter tires +0.3 l, low tire pressure +0.25 l"
    )
    bars = [
        ("Rowery na dachu (130 km/h)" if pl else "Roof-mounted bikes (130 km/h)", 2.10, "var(--accent)"),
        ("Box dachowy (130 km/h)" if pl else "Roof cargo box (130 km/h)", 1.60, "var(--accent)"),
        ("Klimatyzacja (miasto / upał)" if pl else "A/C in hot city traffic", 0.70, "var(--ylw)"),
        ("Puste belki dachowe (trasa)" if pl else "Empty roof crossbars (hwy)", 0.45, "var(--ylw)"),
        ("Opony zimowe vs letnie" if pl else "Winter vs. summer tires", 0.30, "var(--blu)"),
        ("Ciśnienie −0,5 bar" if pl else "Tire pressure −0.5 bar", 0.25, "var(--grn)"),
    ]
    x0, scale, y0, step = 220, 155, 30, 38
    parts = []
    bottom = y0 + len(bars) * step - 6
    for g in (0.0, 0.5, 1.0, 1.5, 2.0, 2.5):
        x = x0 + g * scale
        stroke = "var(--brd-strong)" if g == 0 else "var(--brd)"
        dash = "" if g == 0 else ' stroke-dasharray="3 4"'
        glbl = f"+{g:.1f}".replace(".", ",") if pl else f"+{g:.1f}"
        parts.append(f'<line x1="{x:.1f}" y1="20" x2="{x:.1f}" y2="{bottom}" stroke="{stroke}"{dash}/>')
        parts.append(f'<text x="{x:.1f}" y="{bottom + 16}" text-anchor="middle" font-size="10" fill="var(--mu)">{glbl}</text>')
    for i, (name, val, col) in enumerate(bars):
        y = y0 + i * step
        w = val * scale
        vtxt = f"+{val:.2f} l/100".replace(".", ",") if pl else f"+{val:.2f} l/100"
        parts.append(f'<text x="{x0 - 10}" y="{y + 16}" text-anchor="end" font-size="11.5" font-weight="600" fill="var(--tx)">{name}</text>')
        parts.append(f'<rect x="{x0}" y="{y}" width="{w:.1f}" height="22" rx="4" fill="{col}"/>')
        parts.append(f'<text x="{x0 + w + 7:.1f}" y="{y + 15}" font-size="11" font-weight="700" fill="{col}">{vtxt}</text>')
    axis = "Dodatkowe zużycie paliwa, l/100 km" if pl else "Additional fuel consumption, l/100 km"
    parts.append(f'<text x="{x0 + 1.25 * scale:.1f}" y="{bottom + 34}" text-anchor="middle" font-size="10.5" fill="var(--mu)">{axis}</text>')
    return (
        '<div class="data-box">\n'
        f'  <div class="data-box-title">{title}</div>\n'
        f'  <svg viewBox="0 0 680 {bottom + 44}" role="img" aria-label="{aria}" '
        'style="width:100%;height:auto;display:block;font-family:var(--font-mono),monospace">\n    '
        + "\n    ".join(parts)
        + "\n  </svg>\n</div>\n"
    )


EXPANSION_ARTICLES = [
    # ──────────────────────────────────────────────────────────────────────────
    # 1. On-board computer vs. fuel pump accuracy (PL + EN)
    # ──────────────────────────────────────────────────────────────────────────
    {
        "id": "on-board-computer-vs-fuel-pump-mpg-accuracy",
        "is_csv_study": False,
        "published": "2026-12-23",
        "updated": "2026-12-24",
        "tags": ["koszty-paliwa", "spalanie-hybrydy", "poradnik-csv"],
        "pl": {
            "slug": "komputer-pokladowy-vs-dystrybutor-blad-spalania",
            "tag": "Metodologia i pomiary",
            "read_time": "8 min czytania",
            "sample_label": "Analiza techniczna: <strong>błąd ECU (+3% do +8%) · fizyka wtrysku · protokół kalibracji 4 tankowań</strong>",
            "seo_title": "Komputer pokładowy vs dystrybutor: skąd błąd 3–8% spalania? — MyAutoStats",
            "title": "Spalanie z komputera pokładowego vs dystrybutor (tankowanie pod korek): skąd bierze się błąd 3–8% i jak go skalibrować?",
            "meta_desc": "Dlaczego spalanie z komputera i aplikacji (np. MyToyota) jest zwykle o 3–8% niższe niż przy dystrybutorze? 5 przyczyn technicznych, wpływ na budżet i protokół kalibracji.",
            "lead": "Każdy kierowca, który choć raz podzielił litry z paragonu ze stacji przez kilometry z licznika, zauważył to samo: komputer pokładowy (i eksport CSV z aplikacji auta) niemal zawsze wygląda o 0,15–0,40 l/100 km lepiej niż rzeczywistość przy dystrybutorze. Nie jest to spisek jednej marki, tylko efekt sposobu szacowania paliwa przez sterownik silnika, temperatury benzyny i tolerancji opon. Wyjaśniamy dokładnie, skąd bierze się ta różnica, kiedy oznacza usterkę i jak w 4 tankowania wyznaczyć własny współczynnik korekty.",
            "body_html": f"""
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Typowe zaniżenie komputera</span>
    <span class="rkpi-val" style="color:var(--accent)">+3% do +6%</span>
    <span class="rkpi-sub">zwykle +0,15 do +0,35 l/100 km w autach osobowych</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Różnica na 15 tys. km/rok</span>
    <span class="rkpi-val" style="color:var(--gold)">+233–372 zł</span>
    <span class="rkpi-sub">przy spalaniu 5,0 l i błędzie +5% do +8% (6,20 zł/l)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Pewna kalibracja własna</span>
    <span class="rkpi-val" style="color:var(--grn)">3–5 tankowań</span>
    <span class="rkpi-sub">min. 1 500–2 500 km eliminuje błąd odbicia pistoletu</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Najważniejsze wnioski w skrócie</div>
  <ul>
    <li><strong>Samochód nie ma fizycznego przepływomierza jak dystrybutor:</strong> sterownik ECU szacuje zużycie pośrednio — z czasu otwarcia wtryskiwaczy i ciśnienia na listwie paliwowej (oraz przepływu powietrza MAF). Drobne tolerancje kumulują się do 3–8%.</li>
    <li><strong>Pojedyncze tankowanie pod korek bywa mniej dokładne niż komputer:</strong> różny kąt podjazdu, pienienie paliwa oraz czułość pistoletu łatwo wprowadzają ±1,5–2,5 litra błędu na jednym baku (czyli ±0,30–0,40 l/100 km!).</li>
    <li><strong>Rzetelny pomiar wymaga zsumowania kilku kolejnych pełnych tankowań:</strong> dopiero na dystansie 2 000–2 500 km (4–5 baków) błędy pistoletu znoszą się wzajemnie i dostajesz wiarygodny mnożnik korekty dla swojego egzemplarza.</li>
    <li><strong>Do porównań „zima vs lato” lub „120 vs 140 km/h” komputer w zupełności wystarcza:</strong> ponieważ błąd jest w dużej mierze systematyczny, relacje procentowe w plikach CSV pozostają bardzo stabilne.</li>
  </ul>
</div>

<h2>1. Pięć technicznych przyczyn różnicy między komputerem a dystrybutorem</h2>
<p>Dystrybutor na stacji paliw podlega obowiązkowej legalizacji metrologicznej (w Unii Europejskiej maksymalny dopuszczalny błąd objętościowy wynosi zwykle ±0,5%, a w praktyce dystrybutory mieszczą się często w ±0,2%). Samochód mierzy paliwo w zupełnie inny sposób — nie ma w przewodzie paliwowym certyfikowanej turbiny pomiarowej:</p>
<ol>
  <li><strong>Szacowanie z impulsów wtryskiwaczy (ECU / OBD-II):</strong> sterownik silnika zlicza tysiące cykli otwarcia wtryskiwaczy na minutę, mnożąc czas otwarcia (w milisekundach) przez zakładaną wydajność wtryskiwacza przy bieżącym ciśnieniu na listwie. Nawet 2–3% tolerancji fabrycznej, minimalne osady na końcówkach wtryskiwaczy czy wahania napięcia akumulatora (zmieniające czas reakcji cewki wtryskiwacza) przesuwają obliczoną dawkę względem rzeczywistości.</li>
  <li><strong>Rozszerzalność cieplna paliwa:</strong> benzyna rozszerza się objętościowo o około <strong>0,10% na każdy 1°C</strong> (olej napędowy o ok. 0,08%/°C). Paliwo przechowywane w podziemnych zbiornikach stacji ma stabilne 8–12°C, podczas gdy w nagrzanej komorze silnika i układzie zasilania potrafi osiągać 35–40°C. Sama różnica temperatur potrafi zmienić objętość paliwa o 2–3%.</li>
  <li><strong>Obwód toczenia kół (zużycie bieżnika i zmiana opon):</strong> drogomierz liczy obroty kół i przelicza je na kilometry według zaprogramowanego obwodu nominalnego. Starcie bieżnika o 5 mm zmniejsza promień koła o ok. 1,5%, a przejście z letnich kół 17" na zimowe 16" (albo na inny profil opony) często zmienia wskazanie przebiegu o kolejne 1–2%. Przekłamany dystans w mianowniku natychmiast przesuwa wynik <code>l/100 km</code>.</li>
  <li><strong>Zimny start, faza wzbogacania i krótkie cykle pracy:</strong> przy bardzo małych dawkach paliwa (bieg jałowy, dogrzewanie katalizatora, krótkie doładowywanie baterii w hybrydzie zimą) wtryskiwacz pracuje w najmniej liniowym fragmencie charakterystyki otwarcia, gdzie błąd estymacji ECU jest najwyższy.</li>
  <li><strong>Systematyczny margines kalibracyjny producentów:</strong> niezależne pomiary <a href="https://www.adac.de/rund-ums-fahrzeug/autokatalog/ecotest/" target="_blank" rel="noopener noreferrer">ADAC Ecotest</a> oraz masowe porównania paragonów z komputerem w bazie <a href="https://www.spritmonitor.de/en/" target="_blank" rel="noopener noreferrer">Spritmonitor</a> potwierdzają, że zdecydowana większość aut osobowych zaniża spalanie na zegarach o 2–7%, a egzemplarze zawyżające wskazanie są absolutną rzadkością.</li>
</ol>

<h2>2. Dlaczego jedno tankowanie pod korek potrafi zmylić bardziej niż komputer?</h2>
<p>Wielu kierowców porównuje komputer z jednym paragonem ze stacji i dziwi się, że raz wyszło „+0,9 l różnicy”, a tydzień później komputer okazał się wyższy niż dystrybutor. Powód jest prosty: <strong>brak powtarzalności momentu odbicia pistoletu</strong>. Różna prędkość przepływu, inne pienienie paliwa (szczególnie diesla), temperatura i lekkie nachylenie stanowiska na stacji łatwo powodują różnicę <strong>±2 litrów</strong> w tym, kiedy pistolet kliknie po raz pierwszy.</p>
<p>Na pojedynczym baku o zasięgu 500 km błąd ±2 litrów przekłada się na aż <strong>±0,40 l/100 km</strong> czystego szumu pomiarowego! Jeśli jednak zsumujesz 4 albo 5 kolejnych pełnych tankowań (2 000–2 500 km), błąd odbicia występuje wyłącznie na pierwszym i ostatnim tankowaniu — więc jego wpływ dzieli się przez cały zsumowany dystans i spada poniżej <strong>±0,08–0,10 l/100 km</strong>.</p>

{_svg_pump_calibration("pl")}

<h2>3. Ile ten błąd naprawdę kosztuje w skali roku?</h2>
<p>Sprawdźmy na konkretnych złotówkach, jak zaniżenie wskazań komputera (przy średniej z aplikacji <strong>5,0 l/100 km</strong> oraz cenie benzyny <strong>6,20 zł/l</strong>) przekłada się na realny budżet roczny:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Błąd komputera vs dystrybutor</th>
        <th class="num">Realne spalanie</th>
        <th class="num">Dopłata na 10 tys. km</th>
        <th class="num">Dopłata na 15 tys. km</th>
        <th class="num">Dopłata na 25 tys. km</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>+3%</strong> (bardzo precyzyjny egzemplarz)</td>
        <td class="num">5,15 l/100 km</td>
        <td class="num">+93 zł / rok</td>
        <td class="num">+140 zł / rok</td>
        <td class="num">+233 zł / rok</td>
      </tr>
      <tr class="row-hi">
        <td><strong>+5%</strong> (typowy wynik aut osobowych)</td>
        <td class="num"><strong>5,25 l/100 km</strong></td>
        <td class="num"><strong>+155 zł / rok</strong></td>
        <td class="num"><strong>+233 zł / rok</strong></td>
        <td class="num"><strong>+388 zł / rok</strong></td>
      </tr>
      <tr class="row-warn">
        <td><strong>+8%</strong> (duży optymizm komputera)</td>
        <td class="num">5,40 l/100 km</td>
        <td class="num">+248 zł / rok</td>
        <td class="num">+372 zł / rok</td>
        <td class="num">+620 zł / rok</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>4. Protokół kalibracji w 4 tankowaniach (przykład krok po kroku)</h2>
<p>Żeby nie notować każdego paragonu przez resztę życia auta, wystarczy raz wyznaczyć stały mnożnik korekty na odcinku ok. 2 000 km:</p>
<ol>
  <li><strong>Tankowanie zerowe (punkt startu):</strong> zatankuj do pierwszego odbicia pistoletu (nie dolewaj „pod sam korek po szyjkę”, bo to szkodzi filtrowi oparów EVAP i psuje powtarzalność). Zapisz datę oraz przebieg <code>km_start</code>. Litry z tego paragonu nie wchodzą do sumy.</li>
  <li><strong>Kolejne 4 pełne tankowania:</strong> tankuj najlepiej na tej samej stacji i tym samym dystrybutorze do pierwszego odbicia. Zapisuj litry z paragonów.</li>
  <li><strong>Przykładowe wyliczenie:</strong> przy <code>km_start = 24 000 km</code> i <code>km_koniec = 26 140 km</code> (przejechane <code>2 140 km</code>) cztery paragony dały łącznie <code>116,42 L</code>. Realne spalanie z dystrybutora to <code>116,42 / 2 140 × 100 = 5,44 l/100 km</code>.</li>
  <li><strong>Porównanie z plikiem CSV:</strong> ustaw ten sam zakres dat w kokpicie MyAutoStats. Jeśli ważone spalanie z CSV wynosi <code>5,17 l/100 km</code>, Twój mnożnik korekty to <code>5,44 / 5,17 = 1,052</code> (czyli <strong>+5,2%</strong>).</li>
</ol>

<h2>5. Kiedy rozjazd między komputerem a dystrybutorem oznacza usterkę?</h2>
<p>Stały błąd rzędu +3% do +6% jest całkowicie normalny i nie wymaga wizyty w serwisie. Warto jednak zareagować, jeśli rozjazd <strong>nagle wzrośnie powyżej 10–12%</strong> względem wcześniej zmierzonej normy tego samego auta — takie objawy potrafią wskazywać na:</p>
<ul>
  <li><strong>Nieszczelny lub lejący wtryskiwacz</strong> (paliwo trafia do cylindra w ilości większej niż zakłada impuls ECU),</li>
  <li><strong>Błędny odczyt przepływomierza MAF lub sondy lambda</strong> (zaburzone korekty paliwowe LTFT/STFT),</li>
  <li><strong>Drobny wyciek w układzie paliwowym lub nieszczelność układu EVAP</strong> (paliwo ubywa ze zbiornika mimo braku przepływu przez wtryskiwacze),</li>
  <li><strong>Nieprawidłowy rozmiar kół/opon</strong> po wymianie sezonowej (rozjazd drogomierza względem GPS o ponad 3–4%).</li>
</ul>

<div class="signal-box">
  <div class="signal-box-title">Praktyczna zasada do budżetu paliwowego</div>
  Po wyznaczeniu mnożnika raz (zwykle <code>1,04–1,06</code>) możesz mnożyć przez niego roczne statystyki z pliku CSV bez zbierania paragonów przez cały rok. W naszym <a href="../roczny-koszt-paliwa-toyota-corolla-hybrid-10-tys-km/">rocznym zestawieniu kosztów paliwa</a> oraz kalkulatorze <a href="../hybryda-czy-benzyna-realne-koszty-paliwa-punkt-zwrotu/">Hybryda czy benzyna</a> dodajemy z tego powodu jawny bufor <strong>+5%</strong>.
</div>

<div class="method-box">
  <div class="method-box-title">Źródła i literatura techniczna</div>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><a href="https://www.adac.de/rund-ums-fahrzeug/autokatalog/ecotest/" target="_blank" rel="noopener noreferrer">ADAC Ecotest — metodologia pomiaru rzeczywistego zużycia paliwa</a></li>
    <li><a href="https://www.spritmonitor.de/en/" target="_blank" rel="noopener noreferrer">Spritmonitor — baza rzeczywistego spalania z paragonów paliwowych kierowców</a></li>
    <li><a href="https://www.eea.europa.eu/en" target="_blank" rel="noopener noreferrer">European Environment Agency (EEA) — dane OBFCM o realnym zużyciu paliwa w UE</a></li>
  </ul>
</div>
""",
            "faq": [
                {
                    "q": "O ile procent komputer pokładowy zaniża spalanie?",
                    "a": "W większości współczesnych aut osobowych komputer pokładowy zaniża rzeczywiste spalanie z dystrybutora o ok. 3% do 6% (czyli ok. 0,15–0,35 l/100 km przy spalaniu w okolicach 5–6 l/100 km). Zdarzają się jednak modele z odchyłką 1–2% oraz takie przekraczające 8%."
                },
                {
                    "q": "Czy aplikacja MyToyota pokazuje spalanie z dystrybutora czy z komputera?",
                    "a": "Wszystkie aplikacje producentów pobierają zużycie paliwa z komputera pokładowego (ECU) pojazdu, więc podlegają tej samej kilkuprocentowej odchyłce względem dystrybutora."
                },
                {
                    "q": "Dlaczego pomiar z jednego tankowania pod korek bywa niedokładny?",
                    "a": "Różne pistolety na stacjach odbijają w innym momencie (pienienie paliwa, pochylenie auta, temperatura). Różnica zaledwie 2 litrów na dystansie 500 km zmienia obliczone spalanie aż o 0,40 l/100 km. Dopiero suma z 4–5 tankowań zmniejsza ten błąd poniżej 0,08–0,10 l/100 km."
                },
                {
                    "q": "Czy warto dolewać paliwo po pierwszym odbiciu pistoletu, żeby pomiar był dokładniejszy?",
                    "a": "Nie — dolewanie pod sam korek po kolejnych kliknięciach może zalać filtr węgla aktywnego (EVAP) w układzie odpowietrzania baku, a i tak nie poprawia powtarzalności. Najbezpieczniej i najbardziej powtarzalnie jest zawsze kończyć na pierwszym odbiciu."
                }
            ]
        },
        "en": {
            "slug": "on-board-computer-vs-fuel-pump-mpg-accuracy",
            "tag": "Methodology & Accuracy",
            "read_time": "8 min read",
            "sample_label": "Technical guide: <strong>ECU optimism (+3% to +8%) · injector physics · 4-tank calibration protocol</strong>",
            "seo_title": "On-Board Computer vs. Fuel Pump MPG Accuracy (3–8% Gap Explained) — MyAutoStats",
            "title": "On-Board Computer vs. Fuel Pump Accuracy: Why Dash & App MPG Reads 3–8% Optimistic (and How to Calibrate It)",
            "meta_desc": "Why do car dashboards and connected-car CSV logs almost always report 3–8% lower fuel consumption than pump receipts? Five technical causes, nozzle noise math, and calibration guide.",
            "lead": "Almost every driver who has divided gas-station receipts by odometer distance has noticed the same pattern: the dashboard cluster—and the CSV exported from connected-car apps—almost always looks 0.15 to 0.40 l/100 km better than reality at the pump. It is not unique to one automaker; it stems from how ECUs model injector flow, fuel temperature expansion, and tire rolling circumference. Here is why the gap exists, when a sudden jump points to a fault, and how to calibrate your own car in four fill-ups.",
            "body_html": f"""
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Typical ECU optimism</span>
    <span class="rkpi-val" style="color:var(--accent)">+3% to +6%</span>
    <span class="rkpi-sub">usually +0.15 to +0.35 l/100 km on passenger cars</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Annual impact (15k km)</span>
    <span class="rkpi-val" style="color:var(--gold)">+38 to +60 L</span>
    <span class="rkpi-sub">at 5.0 l/100 km dash avg with +5% to +8% pump gap</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Reliable calibration</span>
    <span class="rkpi-val" style="color:var(--grn)">3–5 full tanks</span>
    <span class="rkpi-sub">1,500–2,500 km averages out nozzle shutoff error</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Key Takeaways at a Glance</div>
  <ul>
    <li><strong>Cars do not carry a certified flowmeter like a fuel pump:</strong> the engine control unit (ECU) estimates volume indirectly from injector pulse width, rail pressure, and airflow sensors. Small tolerances accumulate to 3–8%.</li>
    <li><strong>A single tank fill-up can be noisier than the dashboard:</strong> pump shutoff sensitivity, fuel foaming, and forecourt slope easily add ±1.5–2.5 L of variance on one tank (±0.30–0.40 l/100 km).</li>
    <li><strong>Cumulative multi-tank tracking cancels nozzle noise:</strong> summing 4–5 consecutive full fill-ups (2,000–2,500 km) drives shutoff uncertainty below ±0.10 l/100 km and yields a rock-solid correction factor.</li>
    <li><strong>Relative trends in CSV logs stay reliable:</strong> because ECU bias is largely systematic, winter vs. summer deltas and 120 vs. 140 km/h comparisons remain trustworthy without pump receipts.</li>
  </ul>
</div>

<h2>1. Five Technical Reasons Dashboards Differ From the Pump</h2>
<p>Commercial fuel dispensers are legally verified metrology instruments (typically held within ±0.5% volumetric tolerance in the EU and US). Your vehicle estimates fuel usage through a completely indirect chain:</p>
<ol>
  <li><strong>Injector pulse-width modeling (ECU / OBD-II):</strong> the ECU counts thousands of millisecond-level injector openings per minute, multiplying open duration by a nominal flow rate at current fuel-rail pressure. Manufacturing scatter (±2–3%), minor injector tip deposits, and voltage variations affecting injector dead-time all shift estimated volume.</li>
  <li><strong>Thermal expansion of fuel:</strong> gasoline expands by roughly <strong>0.10% per 1°C</strong> (~0.08%/°C for diesel). Underground station storage tanks sit near 8–12°C, while fuel circulating near a hot engine bay easily reaches 35–40°C—creating a 2–3% volumetric divergence on its own.</li>
  <li><strong>Tire rolling circumference and tread wear:</strong> odometers count wheel revolutions against a factory nominal circumference. Losing 5 mm of tread shrinks wheel radius by ~1.5%, and switching from 17" summer wheels to 16" winter wheels can shift recorded distance by another 1–2%, directly skewing computed <code>l/100 km</code> or MPG.</li>
  <li><strong>Cold starts, enrichment, and low-load idling:</strong> very small fuel doses during warm-up and winter hybrid recharge cycles fall in the least linear region of an injector's flow curve, where ECU estimation error peaks.</li>
  <li><strong>Systematic factory calibration bias:</strong> independent testing (<a href="https://www.adac.de/rund-ums-fahrzeug/autokatalog/ecotest/" target="_blank" rel="noopener noreferrer">ADAC Ecotest</a>) and crowdsourced receipt tracking (<a href="https://www.spritmonitor.de/en/" target="_blank" rel="noopener noreferrer">Spritmonitor</a>) consistently show most passenger cars reading 2–7% optimistically on the cluster, whereas pessimistic dashboards are rare.</li>
</ol>

<h2>2. Why a Single Fill-Up Misleads More Than the Trip Computer</h2>
<p>Drivers who check a single receipt often see erratic swings: “+0.9 l/100 km worse” one week and “better than the dash” the next. The culprit is <strong>inconsistent nozzle shutoff</strong>. Flow rate, foaming, temperature, and forecourt tilt easily shift the first automatic click by <strong>±2 liters</strong>.</p>
<p>Over a single 500 km tank, ±2 liters creates <strong>±0.40 l/100 km</strong> of pure measurement noise. Sum 4 or 5 consecutive full fill-ups (2,000–2,500 km), however, and shutoff variance only enters at the very first and very last fill—shrinking its impact below <strong>±0.08–0.10 l/100 km</strong>.</p>

{_svg_pump_calibration("en")}

<h2>3. Annual Cost Impact of a 3–8% Optimistic Computer</h2>
<p>Assuming your car app reports a weighted average of <strong>5.0 l/100 km</strong> and fuel costs <strong>€1.55 / L</strong>, here is what the pump gap adds to your annual bill:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Computer vs. Pump Gap</th>
        <th class="num">True Pump Rate</th>
        <th class="num">Extra at 10,000 km</th>
        <th class="num">Extra at 15,000 km</th>
        <th class="num">Extra at 25,000 km</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>+3%</strong> (very accurate ECU)</td>
        <td class="num">5.15 l/100 km</td>
        <td class="num">+15 L (€23)</td>
        <td class="num">+22.5 L (€35)</td>
        <td class="num">+37.5 L (€58)</td>
      </tr>
      <tr class="row-hi">
        <td><strong>+5%</strong> (typical passenger car)</td>
        <td class="num"><strong>5.25 l/100 km</strong></td>
        <td class="num"><strong>+25 L (€39)</strong></td>
        <td class="num"><strong>+37.5 L (€58)</strong></td>
        <td class="num"><strong>+62.5 L (€97)</strong></td>
      </tr>
      <tr class="row-warn">
        <td><strong>+8%</strong> (optimistic cluster)</td>
        <td class="num">5.40 l/100 km</td>
        <td class="num">+40 L (€62)</td>
        <td class="num">+60 L (€93)</td>
        <td class="num">+100 L (€155)</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>4. A Worked 4-Tank Calibration Protocol</h2>
<ol>
  <li><strong>Zero-point fill:</strong> fill to the first automatic click (do not top off past the click—it risks flooding the EVAP charcoal canister and hurts repeatability). Log the date and exact odometer (<code>km_start</code>). Exclude this first receipt's liters.</li>
  <li><strong>Log 4 consecutive full tanks:</strong> use the same station/pump if convenient, stopping at the first click each time and summing receipt liters.</li>
  <li><strong>Worked example:</strong> from <code>km_start = 24,000 km</code> to <code>km_end = 26,140 km</code> (<code>2,140 km</code> driven), four receipts total <code>116.42 L</code>. True pump consumption is <code>116.42 / 2,140 × 100 = 5.44 l/100 km</code>.</li>
  <li><strong>Match the exact dates in your CSV:</strong> filter MyAutoStats to the same window. If distance-weighted CSV consumption reads <code>5.17 l/100 km</code>, your car's personal correction multiplier is <code>5.44 / 5.17 = 1.052</code> (<strong>+5.2%</strong>).</li>
</ol>

<h2>5. When Does a Widening Pump Gap Signal a Mechanical Problem?</h2>
<p>A steady +3% to +6% offset is completely normal. Investigate, however, if your measured gap <strong>suddenly jumps past 10–12%</strong> compared with your car's previous baseline—common causes include a leaking/dripping injector, drifting MAF or O2 sensor fuel trims (LTFT), a minor EVAP/fuel-line leak, or mismatched replacement tire sizing skewing odometer distance by more than 3%.</p>

<div class="signal-box">
  <div class="signal-box-title">Practical Budgeting Rule</div>
  Once you measure your car's multiplier across 4 tanks (typically <code>1.04–1.06</code>), apply it to annual CSV reports without saving every receipt forever. That is why our <a href="../toyota-corolla-hybrid-annual-fuel-cost-10000-km/">annual fuel cost report</a> and <a href="../hybrid-vs-gas-real-fuel-cost-break-even/">hybrid vs. gas break-even study</a> add an explicit <strong>+5%</strong> pump buffer.
</div>

<div class="method-box">
  <div class="method-box-title">Sources &amp; Further Reading</div>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><a href="https://www.adac.de/rund-ums-fahrzeug/autokatalog/ecotest/" target="_blank" rel="noopener noreferrer">ADAC Ecotest — independent real-world fuel measurement protocol</a></li>
    <li><a href="https://www.spritmonitor.de/en/" target="_blank" rel="noopener noreferrer">Spritmonitor — driver-logged fuel receipt database</a></li>
    <li><a href="https://www.eea.europa.eu/en" target="_blank" rel="noopener noreferrer">European Environment Agency (EEA) — EU on-board fuel consumption monitoring (OBFCM)</a></li>
  </ul>
</div>
""",
            "faq": [
                {
                    "q": "How much do car trip computers typically under-report fuel consumption?",
                    "a": "Most modern passenger cars read 3% to 6% optimistically compared with pump receipts (roughly 0.15–0.35 l/100 km on a 5–6 l/100 km car), though individual models range from near 1% up to 8%."
                },
                {
                    "q": "Do connected-car apps show pump or ECU figures?",
                    "a": "Automaker mobile apps pull telemetry directly from the vehicle's ECU, so they inherit the same 3–6% optimism seen on the dashboard."
                },
                {
                    "q": "Why is a single tank-to-tank calculation unreliable?",
                    "a": "Pump auto-shutoff variance of just 2 liters over a 500 km tank shifts your calculated consumption by 0.40 l/100 km. Summing 4–5 consecutive fill-ups shrinks that measurement noise below 0.10 l/100 km."
                },
                {
                    "q": "Should I top off past the first click for a more accurate test?",
                    "a": "No—overfilling past the first click can saturate the EVAP charcoal canister and still varies between nozzles. Stopping cleanly at the first click every time is safer and more repeatable."
                }
            ]
        }
    },

    # ──────────────────────────────────────────────────────────────────────────
    # 2. Arithmetic vs. Distance-Weighted Fuel Economy — REAL 501-trip CSV audit!
    # ──────────────────────────────────────────────────────────────────────────
    {
        "id": "arithmetic-vs-distance-weighted-fuel-economy-mistake",
        "is_csv_study": True,
        "published": "2026-12-23",
        "updated": "2026-12-24",
        "temporal_coverage": "2025-12/2026-11",
        "tags": ["poradnik-csv", "koszty-paliwa", "mytoyota-csv"],
        "pl": {
            "slug": "srednia-arytmetyczna-vs-wazona-spalanie-blad-excela",
            "tag": "Matematyka CSV",
            "read_time": "8 min czytania",
            "sample_label": "Audyt realnego pliku CSV: <strong>501 tras (9 966 km · 513,75 L)</strong> · porównanie <code>=ŚREDNIA()</code> vs <code>ΣL / Σkm × 100</code>",
            "seo_title": "Średnia arytmetyczna vs ważona spalania w Excelu (+47,9% błędu!) — MyAutoStats",
            "title": "Średnia arytmetyczna vs ważona dystansem (ΣL / Σkm × 100): jak funkcja =ŚREDNIA() w Excelu zawyżyła spalanie o +2,47 l na realnym pliku CSV",
            "meta_desc": "Sprawdziliśmy 501 realnych przejazdów z pliku MyToyota CSV (9 966 km): =ŚREDNIA() daje 7,62 l/100 km, a prawdziwa średnia ważona tylko 5,16 l/100 km (+47,9% błędu!). Gotowe formuły do Excela.",
            "lead": "Otwierasz wyeksportowany plik CSV z przejazdów, zaznaczasz kolumnę „Zużycie paliwa (l/100 km)”, wpisujesz w Excelu =ŚREDNIA() i nagle widzisz przerażające 7,62 l/100 km — choć na stacji Twoje auto pali niewiele ponad 5 litrów. Sprawdziliśmy ten błąd na prawdziwym rocznym pliku MyToyota CSV (501 tras, 9 966 km): zwykła średnia arytmetyczna zawyżyła wynik aż o +2,47 l/100 km (+47,9%!), dopisując ponad 1 500 zł nieistniejących wydatków na paliwo. Niżej pełny dowód na liczbach i gotowe formuły.",
            "body_html": f"""
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Prawdziwa średnia ważona</span>
    <span class="rkpi-val" style="color:var(--grn)">5,16 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">513,75 L / 9 966,0 km · zgodna z tankowaniem</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Błędna =ŚREDNIA() w Excelu</span>
    <span class="rkpi-val" style="color:var(--accent)">7,62 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">błąd +2,47 l/100 km (+47,9% zawyżenia!)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">„Widmowy” koszt paliwa</span>
    <span class="rkpi-val" style="color:var(--gold)">+1 523 zł</span>
    <span class="rkpi-sub">+245,7 L nieistniejącego paliwa na 9 966 km</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Najważniejsze wnioski z audytu 501 tras CSV</div>
  <ul>
    <li><strong>Krótkie trasy poniżej 5 km stanowiły aż 47,3% wierszy w pliku, ale zaledwie 5,9% kilometrów:</strong> w funkcji <code>=ŚREDNIA()</code> te 237 krótkich odcinków (o średniej arytmetycznej 10,33 l/100 km!) dostało niemal połowę głosu, mimo że spaliło tylko 42,20 z 513,75 litra paliwa.</li>
    <li><strong>Długie trasy ≥ 50 km to tylko 10,8% wierszy, ale aż 66,1% całego dystansu:</strong> w zwykłej średniej arytmetycznej zostały niemal zagłuszone przez krótkie podjazdy po mieście.</li>
    <li><strong>Nawet mediana (5,50 l/100 km) nie rozwiązuje problemu:</strong> jest znacznie lepsza niż średnia arytmetyczna (7,62 l), ale nadal mija się z fizyką tankowania (5,16 l/100 km), bo ignoruje długości poszczególnych tras.</li>
    <li><strong>Jedna formuła w Excelu daje idealny wynik:</strong> <code>=SUMA.ILOCZYNÓW(B2:B502; C2:C502) / SUMA(B2:B502)</code> (po angielsku <code>SUMPRODUCT</code>).</li>
  </ul>
</div>

<h2>1. Audyt na prawdziwym rocznym pliku CSV (501 tras, 9 966 km)</h2>
<p>Zamiast ograniczać się do teorii, przeliczyliśmy dokładnie surowy roczny plik eksportu z aplikacji MyToyota (<code>01.12.2025 – 11.11.2026</code>, 501 kompletnych przejazdów z niezerowym spalaniem, łącznie <strong>9 966,0 km</strong> i <strong>513,75 L</strong> paliwa wg komputera pokładowego). Rozbicie na cztery przedziały dystansu pokazuje czarno na białym, skąd bierze się gigantyczny błąd funkcji <code>=ŚREDNIA()</code>:</p>

{_svg_weighted_vs_arith("pl")}

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Przedział dystansu</th>
        <th class="num">Liczba tras (% wierszy)</th>
        <th class="num">Dystans (% km)</th>
        <th class="num">Spalone paliwo</th>
        <th class="num">Śr. ważona</th>
        <th class="num">Błędna =ŚREDNIA()</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Poniżej 5 km</strong></td>
        <td class="num"><strong>237</strong> (47,3%)</td>
        <td class="num">586,6 km (<strong>5,9%</strong>)</td>
        <td class="num">42,20 L</td>
        <td class="num">7,19 l/100</td>
        <td class="num"><span class="tbl-pill bad">10,33 l/100</span></td>
      </tr>
      <tr>
        <td><strong>5 – 15 km</strong></td>
        <td class="num">152 (30,3%)</td>
        <td class="num">1 159,0 km (11,6%)</td>
        <td class="num">62,51 L</td>
        <td class="num">5,39 l/100</td>
        <td class="num">5,54 l/100</td>
      </tr>
      <tr>
        <td><strong>15 – 50 km</strong></td>
        <td class="num">58 (11,6%)</td>
        <td class="num">1 636,8 km (16,4%)</td>
        <td class="num">74,15 L</td>
        <td class="num">4,53 l/100</td>
        <td class="num">4,53 l/100</td>
      </tr>
      <tr class="row-hi">
        <td><strong>50 km i więcej</strong></td>
        <td class="num">54 (10,8%)</td>
        <td class="num"><strong>6 583,6 km (66,1%)</strong></td>
        <td class="num">334,90 L</td>
        <td class="num">5,09 l/100</td>
        <td class="num">4,93 l/100</td>
      </tr>
      <tr>
        <td><strong>CAŁY PLIK (501 tras)</strong></td>
        <td class="num"><strong>501 (100%)</strong></td>
        <td class="num"><strong>9 966,0 km (100%)</strong></td>
        <td class="num"><strong>513,75 L</strong></td>
        <td class="num"><span class="tbl-pill good">5,16 l/100</span></td>
        <td class="num"><span class="tbl-pill bad">7,62 l/100 (+47,9%)</span></td>
      </tr>
    </tbody>
  </table>
</div>

<p>Zwróć uwagę na paradoks w pierwszym wierszu: nawet wewnątrz samych tras <code>&lt; 5 km</code> zwykła średnia arytmetyczna (<strong>10,33 l/100 km</strong>) jest o ponad 3 litry wyższa niż średnia ważona (<strong>7,19 l/100 km</strong>), bo pojedyncze przeparkowania po 0,3–0,8 km potrafią zarejestrować 25–40 l/100 km i natychmiast wywracają zwykłą średnią!</p>

<h2>2. Intuicyjny przykład na 5 przejazdach (dla sprawdzenia w głowie)</h2>
<p>Jeśli chcesz wytłumaczyć ten mechanizm znajomemu w 15 sekund, pokaż prosty tydzień jazdy: cztery krótkie podjazdy (2–5 km) i jeden wyjazd 150 km:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Przejazd</th>
        <th class="num">Dystans (km)</th>
        <th class="num">Spalanie (l/100 km)</th>
        <th class="num">Spalone paliwo (L)</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>1. Sklep (zimny start)</td><td class="num">2,0 km</td><td class="num">10,50 l/100</td><td class="num">0,210 L</td></tr>
      <tr><td>2. Przedszkole</td><td class="num">3,0 km</td><td class="num">8,80 l/100</td><td class="num">0,264 L</td></tr>
      <tr><td>3. Dojazd do pracy</td><td class="num">5,0 km</td><td class="num">7,20 l/100</td><td class="num">0,360 L</td></tr>
      <tr><td>4. Powrót z pracy</td><td class="num">5,0 km</td><td class="num">5,10 l/100</td><td class="num">0,255 L</td></tr>
      <tr class="row-hi"><td>5. Wyjazd weekendowy</td><td class="num"><strong>150,0 km</strong></td><td class="num"><strong>4,50 l/100</strong></td><td class="num"><strong>6,750 L</strong></td></tr>
      <tr><td><strong>RAZEM (fizyka)</strong></td><td class="num"><strong>165,0 km</strong></td><td class="num"><span class="tbl-pill good">Ważona: 4,75 l/100</span></td><td class="num"><strong>7,839 L</strong></td></tr>
      <tr class="row-warn"><td><strong>Błędna =ŚREDNIA()</strong></td><td class="num">—</td><td class="num"><span class="tbl-pill bad">7,22 l/100 (+52%)</span></td><td class="num">Błąd: +2,47 l/100</td></tr>
    </tbody>
  </table>
</div>

<h2>3. Gotowe formuły do Excela i Google Sheets (l/100 km oraz MPG)</h2>
<p>Załóżmy, że w kolumnie <code>B</code> masz dystans (<code>B2:B502</code>), a w kolumnie <code>C</code> spalanie z pliku CSV (<code>C2:C502</code>):</p>
<ul>
  <li><strong>Polski Excel (l/100 km):</strong> <code>=SUMA.ILOCZYNÓW(B2:B502; C2:C502) / SUMA(B2:B502)</code></li>
  <li><strong>Angielski Excel / Google Sheets (l/100 km):</strong> <code>=SUMPRODUCT(B2:B502, C2:C502) / SUM(B2:B502)</code></li>
  <li><strong>Łączne spalone litry:</strong> <code>=SUMA.ILOCZYNÓW(B2:B502; C2:C502) / 100</code></li>
  <li><strong>Bezpieczna wersja z pustymi wierszami lub tekstem (<code>N/A</code>):</strong> dodaj kolumnę <code>D</code> z formułą <code>=JEŻELI(LICZBA(C2); B2*C2/100; 0)</code>, a średnią ważoną policz jako <code>=SUMA(D2:D502) / SUMA.JEŻELI(C2:C502; ">0"; B2:B502) * 100</code> — dokładnie tak robi silnik obliczeniowy MyAutoStats (w tym przy łączeniu nakładających się plików).</li>
  <li><strong>Uwaga dla jednostek MPG (USA/UK):</strong> w MPG paliwo stoi w mianowniku (mile na galon), więc zwykła średnia z MPG zaniża zużycie (zawyża wydajność)! Poprawna jest średnia harmoniczna: dla każdego wiersza policz zużyte galony <code>=B2/C2</code>, a potem podziel <code>=SUMA(mile) / SUMA(galony)</code>.</li>
</ul>

<h2>4. Jak sklejanie krótkich postojów i ukrywanie przejazdów &lt; 0,5 km zmienia wynik?</h2>
<ul>
  <li><strong>Sklejanie krótkich postojów (Stop Stitching):</strong> nie zmienia globalnej średniej ważonej, ponieważ łączne litry (<code>ΣL</code>) i łączne kilometry (<code>Σkm</code>) pozostają identyczne. Poprawia jednak statystyki tras (liczbę podróży, średnią długość odcinka oraz średnią prędkość).</li>
  <li><strong>Ukrywanie mikro-przejazdów (&lt; 0,5 km):</strong> w naszym pliku 501 tras mikro-manewry (wyjazd z garażu, przeparkowanie) potrafią mieć spalanie 20–40 l/100 km, ale ponieważ mają po 0,2–0,4 km, w średniej ważonej zmieniają wynik całego roku zaledwie o ~0,01–0,03 l/100 km — podczas gdy w błędnej średniej arytmetycznej psują wynik o ponad 1 litr!</li>
</ul>

<div class="signal-box">
  <div class="signal-box-title">Przelicz swój plik bez ręcznych formuł</div>
  Wgraj swój plik CSV do kokpitu <a href="../../">MyAutoStats</a> (albo kliknij <em>Zobacz Demo</em>) — silnik automatycznie liczy średnią ważoną <code>ΣL / Σkm × 100</code> dla każdego miesiąca, pory roku i przedziału dystansu. Zobacz też, ile kosztują krótkie odcinki na realnych danych w raporcie <a href="../krotkie-trasy-zimny-silnik-spalanie-hybrydy/">Krótkie trasy i zimny silnik</a>.
</div>
""",
            "faq": [
                {
                    "q": "Jak poprawnie policzyć średnie spalanie z pliku CSV w Excelu?",
                    "a": "Użyj średniej ważonej dystansem zamiast =ŚREDNIA(). W polskim Excelu wpisz =SUMA.ILOCZYNÓW(dystans; spalanie) / SUMA(dystans), a w Google Sheets / angielskim Excelu =SUMPRODUCT(distance, fuel_rate) / SUM(distance)."
                },
                {
                    "q": "Jak duży błąd daje zwykła funkcja =ŚREDNIA() na prawdziwym pliku MyToyota?",
                    "a": "Na naszym rzeczywistym rocznym pliku 501 przejazdów (9 966 km) zwykła średnia arytmetyczna dała 7,62 l/100 km zamiast prawdziwych 5,16 l/100 km — czyli aż +2,47 l/100 km (+47,9%) zawyżenia."
                },
                {
                    "q": "Czy mediana z kolumny spalania jest poprawną miarą kosztu paliwa?",
                    "a": "Nie — na tym samym pliku mediana wyniosła 5,50 l/100 km (wobec prawdziwych 5,16 l/100 km). Mediana opisuje „typowy pojedynczy przejazd”, ale nie pokazuje, ile litrów faktycznie spaliło auto na 100 przejechanych kilometrów."
                },
                {
                    "q": "Dlaczego przy jednostkach MPG trzeba liczyć średnią harmoniczną?",
                    "a": "Bo MPG to dystans dzielony przez paliwo (odwrotność l/100 km). Aby dostać prawdziwe średnie MPG z wielu tras, trzeba najpierw wyliczyć galony zużyte na każdą trasę (mile / MPG), a potem podzielić sumę mil przez sumę galonów."
                }
            ]
        },
        "en": {
            "slug": "arithmetic-vs-distance-weighted-fuel-economy-mistake",
            "tag": "CSV Math",
            "read_time": "8 min read",
            "sample_label": "Real CSV audit: <strong>501 trips (9,966 km · 513.75 L)</strong> · <code>=AVERAGE()</code> vs. <code>ΣL / Σkm × 100</code>",
            "seo_title": "Arithmetic vs. Distance-Weighted Fuel Economy (+47.9% Excel Error!) — MyAutoStats",
            "title": "Arithmetic vs. Distance-Weighted Fuel Economy (ΣL / Σkm × 100): How =AVERAGE() Inflated a Real CSV Log by +2.47 l/100 km",
            "meta_desc": "Audited on 501 real MyToyota CSV trips (9,966 km): =AVERAGE() returns 7.62 l/100 km while true distance-weighted consumption is 5.16 l/100 km (+47.9% error!). Exact Excel formulas inside.",
            "lead": "You export your car's trip history CSV, highlight the fuel-consumption column in Excel, type =AVERAGE(), and get a shocking 7.62 l/100 km—even though your car actually burns just over 5 liters. We audited this exact mistake on a real year-long MyToyota CSV file (501 trips, 9,966 km): plain arithmetic averaging inflated the result by +2.47 l/100 km (+47.9%!), inventing 245 liters of phantom fuel. Here is the full numerical proof and copy-paste spreadsheet formulas.",
            "body_html": f"""
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">True weighted average</span>
    <span class="rkpi-val" style="color:var(--grn)">5.16 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">513.75 L / 9,966.0 km · matches the pump</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Wrong =AVERAGE() in Excel</span>
    <span class="rkpi-val" style="color:var(--accent)">7.62 <small style="font-size:14px">l/100</small></span>
    <span class="rkpi-sub">+2.47 l/100 km error (+47.9% inflation!)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Phantom fuel invented</span>
    <span class="rkpi-val" style="color:var(--gold)">+245.7 L</span>
    <span class="rkpi-sub">~€381 of nonexistent fuel over 9,966 km</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Key Findings From Auditing 501 Real CSV Trips</div>
  <ul>
    <li><strong>Short trips under 5 km made up 47.3% of CSV rows, yet just 5.9% of total kilometers:</strong> under <code>=AVERAGE()</code>, those 237 short cold-start journeys (arithmetic mean 10.33 l/100 km!) received nearly half the weight even though they burned only 42.20 of 513.75 total liters.</li>
    <li><strong>Long drives ≥ 50 km were just 10.8% of rows, yet 66.1% of all distance driven:</strong> plain averaging nearly drowned them out behind short urban errands.</li>
    <li><strong>Even the median (5.50 l/100 km) misses true fuel economics:</strong> far better than 7.62 l, yet still off from actual fuel burned per 100 km (5.16 l/100 km) because it ignores trip length.</li>
    <li><strong>One spreadsheet formula fixes it permanently:</strong> <code>=SUMPRODUCT(B2:B502, C2:C502) / SUM(B2:B502)</code>.</li>
  </ul>
</div>

<h2>1. Real-World Proof on 501 MyToyota CSV Trips (9,966 km)</h2>
<p>Rather than arguing in the abstract, we calculated both metrics directly on a real annual MyToyota CSV export (<code>2025-12-01</code> to <code>2026-11-11</code>, 501 valid journeys with fuel &gt; 0, totaling <strong>9,966.0 km</strong> and <strong>513.75 L</strong>). Breaking the file into four distance brackets reveals exactly why <code>=AVERAGE()</code> explodes:</p>

{_svg_weighted_vs_arith("en")}

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Distance Bracket</th>
        <th class="num">Trips (% of rows)</th>
        <th class="num">Distance (% of km)</th>
        <th class="num">Fuel Burned</th>
        <th class="num">Weighted Avg</th>
        <th class="num">Wrong =AVERAGE()</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Under 5 km</strong></td>
        <td class="num"><strong>237</strong> (47.3%)</td>
        <td class="num">586.6 km (<strong>5.9%</strong>)</td>
        <td class="num">42.20 L</td>
        <td class="num">7.19 l/100</td>
        <td class="num"><span class="tbl-pill bad">10.33 l/100</span></td>
      </tr>
      <tr>
        <td><strong>5 – 15 km</strong></td>
        <td class="num">152 (30.3%)</td>
        <td class="num">1,159.0 km (11.6%)</td>
        <td class="num">62.51 L</td>
        <td class="num">5.39 l/100</td>
        <td class="num">5.54 l/100</td>
      </tr>
      <tr>
        <td><strong>15 – 50 km</strong></td>
        <td class="num">58 (11.6%)</td>
        <td class="num">1,636.8 km (16.4%)</td>
        <td class="num">74.15 L</td>
        <td class="num">4.53 l/100</td>
        <td class="num">4.53 l/100</td>
      </tr>
      <tr class="row-hi">
        <td><strong>50 km and up</strong></td>
        <td class="num">54 (10.8%)</td>
        <td class="num"><strong>6,583.6 km (66.1%)</strong></td>
        <td class="num">334.90 L</td>
        <td class="num">5.09 l/100</td>
        <td class="num">4.93 l/100</td>
      </tr>
      <tr>
        <td><strong>FULL FILE (501 trips)</strong></td>
        <td class="num"><strong>501 (100%)</strong></td>
        <td class="num"><strong>9,966.0 km (100%)</strong></td>
        <td class="num"><strong>513.75 L</strong></td>
        <td class="num"><span class="tbl-pill good">5.16 l/100</span></td>
        <td class="num"><span class="tbl-pill bad">7.62 l/100 (+47.9%)</span></td>
      </tr>
    </tbody>
  </table>
</div>

<p>Notice the paradox inside the very first row: even restricted strictly to trips <code>&lt; 5 km</code>, arithmetic averaging (<strong>10.33 l/100 km</strong>) overshoots true weighted consumption (<strong>7.19 l/100 km</strong>) by more than 3 liters because tiny 0.3–0.8 km garage/parking moves can log 25–40 l/100 km and wreck an unweighted average.</p>

<h2>2. Quick 5-Trip Mental Check</h2>
<p>Want a 15-second illustration you can verify in your head? Imagine four short errands (2–5 km) and one 150 km weekend trip:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Trip</th>
        <th class="num">Distance (km)</th>
        <th class="num">Rate (l/100 km)</th>
        <th class="num">Fuel Burned (L)</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>1. Grocery run (cold)</td><td class="num">2.0 km</td><td class="num">10.50 l/100</td><td class="num">0.210 L</td></tr>
      <tr><td>2. School drop-off</td><td class="num">3.0 km</td><td class="num">8.80 l/100</td><td class="num">0.264 L</td></tr>
      <tr><td>3. Morning commute</td><td class="num">5.0 km</td><td class="num">7.20 l/100</td><td class="num">0.360 L</td></tr>
      <tr><td>4. Evening return</td><td class="num">5.0 km</td><td class="num">5.10 l/100</td><td class="num">0.255 L</td></tr>
      <tr class="row-hi"><td>5. Weekend highway leg</td><td class="num"><strong>150.0 km</strong></td><td class="num"><strong>4.50 l/100</strong></td><td class="num"><strong>6.750 L</strong></td></tr>
      <tr><td><strong>TRUE TOTAL</strong></td><td class="num"><strong>165.0 km</strong></td><td class="num"><span class="tbl-pill good">Weighted: 4.75 l/100</span></td><td class="num"><strong>7.839 L</strong></td></tr>
      <tr class="row-warn"><td><strong>Wrong =AVERAGE()</strong></td><td class="num">—</td><td class="num"><span class="tbl-pill bad">7.22 l/100 (+52%)</span></td><td class="num">Error: +2.47 l/100</td></tr>
    </tbody>
  </table>
</div>

<h2>3. Exact Formulas for Excel &amp; Google Sheets (l/100 km &amp; MPG)</h2>
<p>Assuming column <code>B</code> contains trip distance (<code>B2:B502</code>) and column <code>C</code> contains fuel consumption (<code>C2:C502</code>):</p>
<ul>
  <li><strong>Distance-weighted l/100 km:</strong> <code>=SUMPRODUCT(B2:B502, C2:C502) / SUM(B2:B502)</code></li>
  <li><strong>Total liters burned:</strong> <code>=SUMPRODUCT(B2:B502, C2:C502) / 100</code></li>
  <li><strong>Bulletproof formula when some rows have blank or <code>N/A</code> fuel cells:</strong> add helper column <code>D</code> with <code>=IF(ISNUMBER(C2), B2*C2/100, 0)</code> and compute <code>=SUM(D2:D502) / SUMIF(C2:C502, ">0", B2:B502) * 100</code>—the exact logic built into MyAutoStats.</li>
  <li><strong>US/UK MPG note:</strong> because MPG puts fuel in the denominator, plain averaging produces the opposite bias (overstating efficiency). Compute gallons burned per trip (<code>=B2/C2</code>) and divide <code>=SUM(miles) / SUM(gallons)</code> (the harmonic mean).</li>
</ul>

<h2>4. How Stop-Stitching &amp; Hiding &lt; 0.5 km Moves Affect the Math</h2>
<ul>
  <li><strong>Stop-stitching:</strong> does <em>not</em> change global weighted fuel consumption—both <code>ΣL</code> and <code>Σkm</code> are strictly conserved—while cleaning up trip counts, median trip length, and average driving speed.</li>
  <li><strong>Filtering micro-moves (&lt; 0.5 km):</strong> short 0.2–0.4 km parking maneuvers can log 25–40 l/100 km, yet barely move a true weighted annual average (~0.01–0.03 l/100 km)—whereas they blow up an unweighted arithmetic average by over a full liter.</li>
</ul>

<div class="signal-box">
  <div class="signal-box-title">Skip Manual Spreadsheet Formulas</div>
  Drop your CSV export into the <a href="../../">MyAutoStats cockpit</a> (or click <em>Try Demo</em>) to compute exact <code>ΣL / Σkm × 100</code> averages across months, seasons, and distance buckets locally in 1 second. See also how short cold drives behave in <a href="../short-trips-cold-engine-hybrid-mpg/">Short Trips &amp; Cold Starts</a>.
</div>
""",
            "faq": [
                {
                    "q": "What is the right Excel formula for average fuel consumption from a CSV?",
                    "a": "Use =SUMPRODUCT(distance_range, rate_range) / SUM(distance_range) for l/100 km data so every trip is weighted by actual distance rather than row count."
                },
                {
                    "q": "How big is the =AVERAGE() error on a real MyToyota CSV file?",
                    "a": "On our audited 501-trip annual log (9,966 km), =AVERAGE() returned 7.62 l/100 km compared with true weighted consumption of 5.16 l/100 km—an inflation of +2.47 l/100 km (+47.9%)."
                },
                {
                    "q": "Is the median a valid substitute for distance-weighted fuel economy?",
                    "a": "No—on the same file the median was 5.50 l/100 km vs. 5.16 l/100 km actual. The median describes a typical single journey, not total liters burned per 100 km."
                },
                {
                    "q": "How do I average MPG values accurately?",
                    "a": "Compute gallons per trip (=miles / MPG), then divide total miles by total gallons (=SUM(miles) / SUM(gallons))."
                }
            ]
        }
    },

    # ──────────────────────────────────────────────────────────────────────────
    # 3. WLTP vs. EPA vs. Real-World Fuel Consumption (PL + EN)
    # ──────────────────────────────────────────────────────────────────────────
    {
        "id": "wltp-vs-epa-vs-real-world-fuel-consumption-guide",
        "is_csv_study": False,
        "published": "2026-12-22",
        "updated": "2026-12-24",
        "tags": ["koszty-paliwa", "autostrada", "spalanie-hybrydy"],
        "pl": {
            "slug": "wltp-vs-epa-vs-realne-spalanie-jak-czytac-katalogi",
            "tag": "Normy WLTP vs EPA",
            "read_time": "8 min czytania",
            "sample_label": "Analiza norm: <strong>4 fazy WLTP (UE) · 5 cykli EPA (USA) · dane flotowe EEA OBFCM · mnożniki</strong>",
            "seo_title": "WLTP vs EPA vs realne spalanie: jak czytać katalogi aut? — MyAutoStats",
            "title": "WLTP vs EPA vs realne spalanie na drodze: jak czytać katalogi producentów, żeby się nie rozczarować?",
            "meta_desc": "Dlaczego norma WLTP zaniża realne spalanie o 15–22%, a amerykańska EPA jest bliżej prawdy? 4 fazy WLTP, dane EEA OBFCM, pułapka PHEV i praktyczna tabela mnożników.",
            "lead": "Kiedy przeglądasz cennik nowego albo kilkuletniego samochodu, w tabeli zawsze świeci katalogowe spalanie WLTP — często o 1–2 litry niższe niż to, co potem widzisz na co dzień. Tymczasem ten sam model w USA z etykietą EPA ma liczby wyraźnie bliższe rzeczywistości. Wyjaśniamy dokładnie, jak zbudowane są 4 fazy WLTP, co pokazują masowe pomiary Europejskiej Agencji Środowiska (OBFCM) i jak w 10 sekund przeliczyć katalog WLTP na realny roczny rachunek ze stacji.",
            "body_html": f"""
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Luka WLTP vs droga (ICE)</span>
    <span class="rkpi-val" style="color:var(--accent)">+15% do +22%</span>
    <span class="rkpi-sub">wg raportów EEA OBFCM z aut w UE</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Warunki testu WLTP</span>
    <span class="rkpi-val" style="color:var(--gold)">23°C · bez AC</span>
    <span class="rkpi-sub">30 min · 23,25 km · śr. 46,5 km/h (brak zimy)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Amerykański test EPA</span>
    <span class="rkpi-val" style="color:var(--grn)">5 cykli</span>
    <span class="rkpi-sub">obejmuje −7°C, upał 35°C z AC i jazdę 129 km/h</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Najważniejsze wnioski w skrócie</div>
  <ul>
    <li><strong>WLTP to powtarzalny test laboratoryjny do porównywania aut, nie prognoza na cały rok:</strong> trwa 30 minut w stałej temperaturze 23°C, z wyłączoną klimatyzacją, bez bagażu i ze średnią prędkością zaledwie 46,5 km/h.</li>
    <li><strong>Amerykańska procedura EPA (5 cykli) znacznie lepiej oddaje życie:</strong> obejmuje mroźny rozruch przy −7°C (20°F), pracę klimatyzacji w upale 35°C (95°F) oraz bardziej dynamiczną jazdę autostradową do 129 km/h (80 mph).</li>
    <li><strong>Największa pułapka katalogowa to hybrydy plug-in (PHEV):</strong> raporty Komisji Europejskiej i EEA (OBFCM) pokazały, że nieładowane regularnie PHEV palą średnio 3–3,5× więcej niż wpisane w katalogu 1,2–1,5 l/100 km.</li>
    <li><strong>Prosta reguła przed zakupem:</strong> do katalogowego WLTP cyklu mieszanego dodaj <strong>+15–20%</strong> (dla klasycznej hybrydy <strong>+12–20%</strong>, a jeśli jeździsz głównie krótkie zimowe odcinki lub 140 km/h po autostradzie — <strong>+25–30%</strong>).</li>
  </ul>
</div>

<h2>1. WLTP kontra EPA — dokładne porównanie warunków testowych</h2>
<p>Wprowadzenie cyklu WLTP w Europie zastąpiło całkowicie nierealistyczny NEDC, ale wciąż pozostawiło dużą lukę wobec codziennej eksploatacji w polskim klimacie:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Parametr testu</th>
        <th>WLTP (Europa)</th>
        <th>EPA 5-cycle (USA)</th>
        <th>Rzeczywistość na drodze</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Temperatura otoczenia</strong></td>
        <td>23°C (stała w komorze)</td>
        <td>Od −7°C do +35°C (osobne cykle)</td>
        <td>Od −15°C zimą do +35°C latem</td>
      </tr>
      <tr>
        <td><strong>Klimatyzacja i ogrzewanie</strong></td>
        <td>Wyłączone</td>
        <td>Włączone w cyklu SC03 (35°C)</td>
        <td>Aktywne przez większość roku</td>
      </tr>
      <tr>
        <td><strong>Średnia / maks. prędkość</strong></td>
        <td>46,5 km/h / krótki szczyt 131 km/h</td>
        <td>Do 129 km/h (80 mph) z mocnym przyspieszaniem</td>
        <td>Polskie S/A często stałe 120–140 km/h</td>
      </tr>
      <tr>
        <td><strong>Czas i dystans cyklu</strong></td>
        <td>23,25 km (30 minut, 4 fazy)</td>
        <td>5 oddzielnych procedur korekcyjnych</td>
        <td>Dużo krótkich odcinków &lt; 5 km na zimno</td>
      </tr>
      <tr class="row-hi">
        <td><strong>Typowa zgodność z drogą</strong></td>
        <td>Zaniża realne o ok. 15–22% (ICE/HEV)</td>
        <td>Zbliżona (±5–10% od realnych paragonów)</td>
        <td>Punkt odniesienia: dystrybutor + logi CSV</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>2. Jak wyglądają 4 fazy WLTP — i dlaczego faza „autostradowa” myli?</h2>
<p>Pełny cykl WLTP (klasa 3b dla większości aut osobowych) składa się z czterech faz: <strong>Low</strong> (do 56,5 km/h — miasto), <strong>Medium</strong> (do 76,6 km/h — podmiejskie), <strong>High</strong> (do 97,4 km/h — drogi krajowe) oraz <strong>Extra-High</strong> (szczyt 131,3 km/h — trasy szybkie). Kluczowy haczyk tkwi w ostatniej fazie: samochód rozpędza się w okolice 131 km/h zaledwie na krótką chwilę, a <strong>średnia prędkość całej fazy Extra-High to tylko ok. 92 km/h</strong>.</p>
<p>W praktyce oznacza to, że polski kierowca jadący drogą ekspresową S7 albo autostradą A4 stałym tempem 120–140 km/h pokonuje znacznie wyższy opór aerodynamiczny (rosnący z kwadratem prędkości) niż w katalogowej fazie „Extra-High”. Dodatkowo w cennikach WLTP często widzisz przedział (np. <code>4,5 – 4,9 l/100 km</code>): niższa liczba dotyczy bazowej wersji na węższych oponach o niskich oporach toczenia, a wyższa — bogatszej konfiguracji na szerszych felgach 18" i z cięższym wyposażeniem.</p>

<h2>3. Co pokazują masowe dane OBFCM z milionów aut w Europie?</h2>
<p>Od 2021 roku każde nowe auto rejestrowane w UE musi mieć system <strong>OBFCM</strong> (On-Board Fuel Consumption Monitoring) zapisujący realne zużycie paliwa i przebieg. Raporty publikowane przez <a href="https://www.eea.europa.eu/en" target="_blank" rel="noopener noreferrer">Europejską Agencję Środowiska (EEA)</a> potwierdziły skalę rozbieżności w całej europejskiej flocie:</p>
<ul>
  <li><strong>Auta benzynowe i diesle (ICE):</strong> realne zużycie paliwa przekracza katalog WLTP średnio o <strong>18–24%</strong> (ok. +1,2–1,5 l/100 km).</li>
  <li><strong>Klasyczne hybrydy (HEV):</strong> w ciepłym półroczu poza autostradą potrafią zejść w okolice katalogu, ale całoroczna średnia z zimą i trasami szybkimi zwykle ląduje o <strong>12–20% wyżej</strong> niż WLTP (w naszym rocznym raporcie Corolli Hybrid: ok. 4,6 l WLTP vs ~5,4 l realnie przy dystrybutorze).</li>
  <li><strong>Hybrydy plug-in (PHEV):</strong> średnia luka w danych OBFCM wynosi <strong>3–3,5×</strong> wobec katalogu. Powód to tzw. <em>Utility Factor</em> — wzór WLTP zakłada, że 70–85% kilometrów przejedziesz na prądzie z gniazdka. Bez regularnego ładowania w domu lub pracy PHEV wozi 200–300 kg dodatkowej baterii i w trasie pali podobnie do zwykłej benzyny (6,0–7,5 l/100 km).</li>
</ul>

{_svg_wltp_gap("pl")}

<h2>4. Tabela przeliczenia WLTP na realny budżet paliwowy (15 tys. km/rok)</h2>
<p>Zobacz, jak trzy różne liczby z salonowego katalogu przekładają się na realny roczny wydatek przy przebiegu <strong>15 000 km/rok</strong> i cenie paliwa <strong>6,20 zł/l</strong>:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Typ napędu</th>
        <th class="num">Przykład WLTP</th>
        <th class="num">Realny mnożnik</th>
        <th class="num">Realne spalanie</th>
        <th class="num">Roczny koszt (15 tys. km)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Benzyna turbo (ICE)</strong></td>
        <td class="num">6,0 l/100</td>
        <td class="num">× 1,18 – 1,25</td>
        <td class="num"><strong>7,1 – 7,5 l/100</strong></td>
        <td class="num">6 600 – 6 975 zł</td>
      </tr>
      <tr class="row-hi">
        <td><strong>Pełna hybryda (HEV)</strong></td>
        <td class="num">4,6 l/100</td>
        <td class="num">× 1,12 – 1,22</td>
        <td class="num"><strong>5,2 – 5,6 l/100</strong></td>
        <td class="num">4 835 – 5 210 zł</td>
      </tr>
      <tr>
        <td><strong>Diesel (TDI / dCi)</strong></td>
        <td class="num">5,0 l/100</td>
        <td class="num">× 1,15 – 1,22</td>
        <td class="num"><strong>5,8 – 6,1 l/100</strong></td>
        <td class="num">5 395 – 5 675 zł</td>
      </tr>
      <tr class="row-warn">
        <td><strong>Plug-in Hybrid (PHEV)</strong></td>
        <td class="num">1,3 l/100</td>
        <td class="num">Zależy od kabla</td>
        <td class="num"><strong>2,0–3,5 l</strong> (ładowany) / <strong>6,5 l</strong> (bez kabla)</td>
        <td class="num">1 860–3 255 zł (+prąd) / ~6 045 zł</td>
      </tr>
    </tbody>
  </table>
</div>

<p>Chcesz zobaczyć, jak konkretne warunki drogowe zmieniają wynik wobec WLTP na realnych logach? Zajrzyj do analiz <a href="../spalanie-hybrydy-zima-vs-lato/">Zima vs lato (+16% w sezonie chłodnym)</a> oraz <a href="../spalanie-toyota-corolla-hybrid-autostrada-120-vs-140/">Autostrada 120 vs 140 km/h</a>.</p>

<div class="method-box">
  <div class="method-box-title">Źródła i oficjalne procedury</div>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><a href="https://www.wltpfacts.eu/" target="_blank" rel="noopener noreferrer">WLTP Facts — szczegółowy opis cyklu testowego WLTP w UE</a></li>
    <li><a href="https://www.fueleconomy.gov/" target="_blank" rel="noopener noreferrer">US EPA / FuelEconomy.gov — oficjalny portal norm i 5-cyklowego testu spalania EPA</a></li>
    <li><a href="https://www.eea.europa.eu/en" target="_blank" rel="noopener noreferrer">European Environment Agency — raporty OBFCM o różnicy między WLTP a realną jazdą</a></li>
  </ul>
</div>
""",
            "faq": [
                {
                    "q": "O ile realne spalanie jest wyższe od katalogowego WLTP?",
                    "a": "Według masowych danych europejskich OBFCM rzeczywiste spalanie aut benzynowych i diesli jest średnio o 15–24% wyższe od WLTP, a pełnych hybryd o ok. 12–20% w skali całego roku (z uwzględnieniem zimy i tras szybkich)."
                },
                {
                    "q": "Dlaczego amerykańskie wyniki EPA są bardziej realistyczne niż WLTP?",
                    "a": "Bo procedura EPA obejmuje 5 różnych cykli — w tym mroźny test przy −7°C, upał +35°C z włączoną klimatyzacją oraz szybszą jazdę autostradową do 129 km/h, podczas gdy WLTP odbywa się wyłącznie w 23°C bez klimatyzacji."
                },
                {
                    "q": "Dlaczego w katalogu WLTP jest podawany przedział (np. 4,5–4,9 l/100 km)?",
                    "a": "WLTP uwzględnia indywidualne wyposażenie auta: szersze opony, większe felgi, panoramiczny dach czy wyższa masa bogatszej wersji wyposażenia realnie podnoszą opory toczenia i aerodynamikę, stąd wyższa wartość na końcu przedziału."
                },
                {
                    "q": "Czy można w ogóle zejść poniżej spalania katalogowego WLTP?",
                    "a": "Tak — na pojedynczych, płynnych trasach poza miastem (60–85 km/h) w ciepłym sezonie bez klimatyzacji wiele aut, szczególnie hybryd, potrafi zejść poniżej WLTP. Trudno jednak utrzymać taki wynik jako średnią ważoną z pełnych 12 miesięcy."
                }
            ]
        },
        "en": {
            "slug": "wltp-vs-epa-vs-real-world-fuel-consumption-guide",
            "tag": "WLTP vs. EPA",
            "read_time": "8 min read",
            "sample_label": "Standards breakdown: <strong>4 WLTP phases (EU) · 5-cycle EPA (US) · EEA OBFCM fleet data · multipliers</strong>",
            "seo_title": "WLTP vs. EPA vs. Real-World Fuel Economy: How to Read Car Brochures — MyAutoStats",
            "title": "WLTP vs. EPA vs. Real-World Fuel Consumption: How to Translate Brochure Numbers Before Buying a Car",
            "meta_desc": "Why EU WLTP ratings understate real fuel consumption by 15–22% while US EPA sits closer to reality—WLTP phases, EEA OBFCM fleet data, PHEV traps, and real multipliers.",
            "lead": "Browse any European car spec sheet and the WLTP combined figure almost always looks 1 to 2 l/100 km better than what owners experience on real roads. Yet the exact same vehicle sold in North America carries an EPA label far closer to pump receipts. Here is how the four WLTP sub-phases actually work, what millions of EU fleet logs (OBFCM) reveal, and how to turn any WLTP brochure claim into an honest annual fuel budget.",
            "body_html": f"""
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Avg WLTP vs. road gap (ICE)</span>
    <span class="rkpi-val" style="color:var(--accent)">+15% to +22%</span>
    <span class="rkpi-sub">per EU EEA OBFCM real-world fleet data</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">WLTP lab conditions</span>
    <span class="rkpi-val" style="color:var(--gold)">23°C · A/C off</span>
    <span class="rkpi-sub">30 min · 23.25 km · 46.5 km/h avg (no winter)</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">US EPA test protocol</span>
    <span class="rkpi-val" style="color:var(--grn)">5 cycles</span>
    <span class="rkpi-sub">includes −7°C cold, 35°C A/C &amp; 80 mph highway</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Key Takeaways at a Glance</div>
  <ul>
    <li><strong>WLTP is a repeatable lab benchmark for comparing models, not a four-season forecast:</strong> it runs for 30 minutes at 23°C with A/C switched off, no cargo, and an average speed of just 46.5 km/h.</li>
    <li><strong>The US EPA 5-cycle test mirrors real driving far closer:</strong> it blends cold starts at −7°C (20°F), full air conditioning at 35°C (95°F), and brisk highway acceleration up to 129 km/h (80 mph).</li>
    <li><strong>Plug-in hybrids (PHEVs) show the widest brochure gap:</strong> European Environment Agency (OBFCM) fleet reports show real-world PHEV fuel burn averaging 3–3.5× official WLTP ratings when drivers do not charge daily.</li>
    <li><strong>Quick pre-purchase rule:</strong> add <strong>+15–20%</strong> to WLTP combined ratings for conventional ICE/diesel year-round budgeting (<strong>+12–20%</strong> for full hybrids, and <strong>+25–30%</strong> if you mostly run short winter errands or 130–140 km/h motorways).</li>
  </ul>
</div>

<h2>1. WLTP vs. EPA: Exact Lab Differences</h2>
<p>Replacing the outdated NEDC cycle with WLTP narrowed part of the gap, but lab-chamber assumptions still keep European brochure numbers optimistic:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Test Parameter</th>
        <th>WLTP (Europe)</th>
        <th>EPA 5-Cycle (USA)</th>
        <th>Real-World Driving</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Ambient temperature</strong></td>
        <td>23°C constant lab chamber</td>
        <td>−7°C to +35°C across sub-cycles</td>
        <td>−15°C winter frost to +35°C summer heat</td>
      </tr>
      <tr>
        <td><strong>A/C &amp; cabin heating</strong></td>
        <td>Off</td>
        <td>Active (SC03 35°C A/C cycle)</td>
        <td>Running most of the year</td>
      </tr>
      <tr>
        <td><strong>Average / peak speed</strong></td>
        <td>46.5 km/h / brief 131 km/h peak</td>
        <td>Up to 129 km/h (80 mph) aggressive loads</td>
        <td>Sustained 120–140 km/h European motorways</td>
      </tr>
      <tr>
        <td><strong>Cycle length</strong></td>
        <td>23.25 km (30 minutes, 4 phases)</td>
        <td>5 blended correction schedules</td>
        <td>Frequent &lt; 5 km cold-engine errands</td>
      </tr>
      <tr class="row-hi">
        <td><strong>Real-world alignment</strong></td>
        <td>Understates road use by ~15–22%</td>
        <td>Close (±5–10% of real receipts)</td>
        <td>Ground truth: pump receipts &amp; CSV logs</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>2. Inside the Four WLTP Phases — Why “Extra-High” Misleads Motorway Drivers</h2>
<p>A Class 3b WLTP cycle spans four phases: <strong>Low</strong> (up to 56.5 km/h), <strong>Medium</strong> (up to 76.6 km/h), <strong>High</strong> (up to 97.4 km/h), and <strong>Extra-High</strong> (brief peak at 131.3 km/h). The catch sits in that final phase: the vehicle touches 131 km/h only briefly, leaving the <strong>average Extra-High speed near 92 km/h</strong>.</p>
<p>Cruising steadily at 120–140 km/h on a European motorway generates far more aerodynamic drag (scaling with speed squared) than WLTP's Extra-High profile. Also pay attention to WLTP ranges in brochures (e.g. <code>4.5–4.9 l/100 km</code>): the lower number belongs to the lightest base trim on narrow low-rolling-resistance tires, while larger 18" wheels and heavier option packs push real consumption toward the top end.</p>

<h2>3. What EU OBFCM Fleet Data Reveals</h2>
<p>Since 2021, every new car registered in the EU logs real-world fuel burn via mandatory <strong>OBFCM</strong> (On-Board Fuel Consumption Monitoring). Aggregate reports published by the <a href="https://www.eea.europa.eu/en" target="_blank" rel="noopener noreferrer">European Environment Agency (EEA)</a> across hundreds of thousands of cars confirm clear patterns:</p>
<ul>
  <li><strong>Petrol &amp; diesel ICE cars:</strong> real consumption averages <strong>18–24% above WLTP</strong> (~1.2–1.5 l/100 km higher in daily use).</li>
  <li><strong>Full hybrids (HEV):</strong> can match WLTP on warm suburban commutes, but full-year weighted consumption with winter heating and highways typically lands <strong>12–20% higher</strong> (in our year-long Corolla Hybrid log: ~4.6 l WLTP vs. ~5.4 l real pump average).</li>
  <li><strong>Plug-in hybrids (PHEV):</strong> OBFCM fleet averages run <strong>3–3.5× higher</strong> than WLTP lab ratings because the official Utility Factor assumes 70–85% electric driving. Without regular home/work charging, a PHEV hauls 200–300 kg of extra battery hardware on petrol alone (6.0–7.5 l/100 km).</li>
</ul>

{_svg_wltp_gap("en")}

<h2>4. Turning WLTP Into a Real Annual Budget (15,000 km/yr)</h2>
<p>Here is how four brochure ratings translate into real annual fuel spending at <strong>15,000 km/yr</strong> and <strong>€1.55 / L</strong>:</p>

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Powertrain</th>
        <th class="num">Example WLTP</th>
        <th class="num">Real Multiplier</th>
        <th class="num">Realistic Road Range</th>
        <th class="num">Annual Fuel Bill (15k km)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Turbo petrol (ICE)</strong></td>
        <td class="num">6.0 l/100</td>
        <td class="num">× 1.18 – 1.25</td>
        <td class="num"><strong>7.1 – 7.5 l/100</strong></td>
        <td class="num">€1,650 – €1,745</td>
      </tr>
      <tr class="row-hi">
        <td><strong>Full hybrid (HEV)</strong></td>
        <td class="num">4.6 l/100</td>
        <td class="num">× 1.12 – 1.22</td>
        <td class="num"><strong>5.2 – 5.6 l/100</strong></td>
        <td class="num">€1,210 – €1,300</td>
      </tr>
      <tr>
        <td><strong>Diesel</strong></td>
        <td class="num">5.0 l/100</td>
        <td class="num">× 1.15 – 1.22</td>
        <td class="num"><strong>5.8 – 6.1 l/100</strong></td>
        <td class="num">€1,350 – €1,420</td>
      </tr>
      <tr class="row-warn">
        <td><strong>Plug-in hybrid (PHEV)</strong></td>
        <td class="num">1.3 l/100</td>
        <td class="num">Depends on plug-in</td>
        <td class="num"><strong>2.0–3.5 l</strong> (charged) / <strong>6.5 l</strong> (uncharged)</td>
        <td class="num">€465–€815 (+kWh) / ~€1,510</td>
      </tr>
    </tbody>
  </table>
</div>

<p>To see how real-world conditions widen the gap in practice, compare our empirical reports on <a href="../hybrid-winter-vs-summer-fuel-consumption/">Winter vs. Summer (+16% cold-season penalty)</a> and <a href="../toyota-corolla-hybrid-highway-fuel-consumption-120-vs-140/">Highway 120 vs. 140 km/h</a>.</p>

<div class="method-box">
  <div class="method-box-title">Sources &amp; Official Test Schedules</div>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><a href="https://www.wltpfacts.eu/" target="_blank" rel="noopener noreferrer">WLTP Facts — official overview of European WLTP test parameters</a></li>
    <li><a href="https://www.fueleconomy.gov/" target="_blank" rel="noopener noreferrer">US EPA / FuelEconomy.gov — official portal for EPA 5-cycle fuel economy testing</a></li>
    <li><a href="https://www.eea.europa.eu/en" target="_blank" rel="noopener noreferrer">European Environment Agency (EEA) — real-world OBFCM fleet reports</a></li>
  </ul>
</div>
""",
            "faq": [
                {
                    "q": "How much higher is real-world fuel consumption than WLTP?",
                    "a": "EU OBFCM fleet data shows conventional petrol and diesel cars averaging 15–24% above WLTP combined ratings, while full hybrids typically average 12–20% higher across all four seasons."
                },
                {
                    "q": "Why are US EPA fuel ratings more realistic than EU WLTP?",
                    "a": "EPA's 5-cycle methodology explicitly tests cold −7°C starts, hot 35°C A/C load, and faster 80 mph highway driving, whereas WLTP runs in a 23°C chamber with A/C off."
                },
                {
                    "q": "Why do WLTP brochures list a min–max range like 4.5–4.9 l/100 km?",
                    "a": "WLTP accounts for trim weight, wider tires, larger wheels, and optional equipment—heavier trims with wider wheels sit near the upper end of the published range."
                },
                {
                    "q": "Can you ever beat the official WLTP rating in real driving?",
                    "a": "Yes—on warm, steady 60–85 km/h rural drives without heavy A/C or hills, modern hybrids frequently dip below WLTP. Sustaining it as a 12-month distance-weighted average is much harder."
                }
            ]
        }
    },

    # ──────────────────────────────────────────────────────────────────────────
    # 4. Impact of A/C, Winter Tires, Tire Pressure & Roof Box (PL + EN)
    # ──────────────────────────────────────────────────────────────────────────
    {
        "id": "ac-winter-tires-roof-box-fuel-consumption-impact",
        "is_csv_study": False,
        "published": "2026-12-22",
        "updated": "2026-12-24",
        "tags": ["zima", "autostrada", "koszty-paliwa"],
        "pl": {
            "slug": "klimatyzacja-opony-zimowe-box-dachowy-wplyw-na-spalanie",
            "tag": "Czynniki spalania",
            "read_time": "8 min czytania",
            "sample_label": "Przegląd pomiarów inżynierskich: <strong>ADAC · US DOE · fizyka oporów v² · etykiety opon A–E</strong>",
            "seo_title": "Klimatyzacja, opony zimowe i box dachowy a spalanie — realne pomiary — MyAutoStats",
            "title": "Ile naprawdę dokładają klimatyzacja, opony zimowe, niskie ciśnienie i box dachowy do spalania? Przegląd pomiarów i koszt na 1 000 km",
            "meta_desc": "Konkretne liczby z pomiarów ADAC i US DOE: ile paliwa zużywa klimatyzacja, otwarte okna, niedopompowane opony, klasy opon A–E, opony zimowe oraz box dachowy przy 130 km/h.",
            "lead": "Kierowcy często obwiniają o wyższe spalanie sam silnik albo jakość paliwa na stacji, podczas gdy ogromną część różnicy generuje dodatkowy opór aerodynamiczny, opory toczenia i odbiorniki pokładowe. Zestawiliśmy wyniki niezależnych pomiarów (ADAC, US Department of Energy) dla sześciu codziennych czynników — z wyjaśnieniem fizyki, etykiet oporów toczenia opon oraz przeliczeniem na realne litry i złotówki.",
            "body_html": f"""
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Box dachowy (130 km/h)</span>
    <span class="rkpi-val" style="color:var(--accent)">+1,2 do +2,0 l</span>
    <span class="rkpi-sub">+18% do +30% spalania na autostradzie</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Klimatyzacja (miasto / trasa)</span>
    <span class="rkpi-val" style="color:var(--gold)">+0,3 do +1,0 l</span>
    <span class="rkpi-sub">najwięcej w korku w upale; na trasie ok. +0,3–0,4 l</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Niskie ciśnienie (−0,5 bar)</span>
    <span class="rkpi-val" style="color:var(--grn)">+0,2 do +0,3 l</span>
    <span class="rkpi-sub">+3–4% spalania + szybsze zużycie bieżnika</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Najważniejsze wnioski w skrócie</div>
  <ul>
    <li><strong>Aerodynamika na dachu przebija wszystko inne:</strong> box dachowy lub rowery na dachu podnoszą spalanie przy 130 km/h o <strong>1,2–2,8 l/100 km</strong> (opór powietrza rośnie z kwadratem prędkości). Nawet puste belki zostawione na relingach po urlopie dokładają ok. 0,3–0,6 l/100 km!</li>
    <li><strong>Klimatyzacja kontra otwarte okna — punkt graniczny to ok. 70–80 km/h:</strong> w wolnym mieście otwarte okna są oszczędniejsze, ale na drodze krajowej i autostradzie turbulencje przez uchylone szyby kosztują więcej paliwa niż nowoczesna sprężarka klimatyzacji.</li>
    <li><strong>Spadek ciśnienia w oponach o 0,5 bar to cichy podatek na każdym kilometrze:</strong> spadek temperatury z +20°C do 0°C samoczynnie obniża ciśnienie w oponach o ~0,15–0,20 bar — comiesięczna kontrola na zimno to darmowa oszczędność.</li>
    <li><strong>Klasa oporu toczenia opony (etykieta UE A vs E) ma większe znaczenie niż wielu sądzi:</strong> różnica między klasą A a E to ok. <strong>0,4–0,6 l/100 km</strong> — w trakcie życia kompletu (40 000 km) oznacza to ponad 1 000 zł różnicy w paliwie.</li>
  </ul>
</div>

<h2>1. Sześć codziennych obciążeń — ile kosztują na każde 1 000 km?</h2>
<p>Poniższe przedziały pochodzą z kontrolowanych testów drogowych i pomiarów laboratoryjnych (<a href="https://www.adac.de/" target="_blank" rel="noopener noreferrer">ADAC</a>, <a href="https://www.fueleconomy.gov/" target="_blank" rel="noopener noreferrer">US Department of Energy</a>). Koszt przeliczono dla ceny benzyny <strong>6,20 zł/l</strong>:</p>

{_svg_drag_factors("pl")}

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Czynnik / obciążenie</th>
        <th class="num">Wpływ na spalanie</th>
        <th class="num">Koszt na 1 000 km (6,20 zł/l)</th>
        <th>Kiedy efekt jest największy?</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Rowery na dachu (2–3 szt.)</strong></td>
        <td class="num"><span class="tbl-pill bad">+1,5 – 2,8 l/100</span></td>
        <td class="num"><strong>+93 – 174 zł</strong></td>
        <td>Autostrada 120–130 km/h (ogromny opór czołowy)</td>
      </tr>
      <tr class="row-warn">
        <td><strong>Box dachowy (130 km/h)</strong></td>
        <td class="num"><span class="tbl-pill bad">+1,2 – 2,0 l/100</span></td>
        <td class="num"><strong>+74 – 124 zł</strong></td>
        <td>Prędkości powyżej 100 km/h (przy 90 km/h ok. +0,6–0,9 l)</td>
      </tr>
      <tr>
        <td><strong>Klimatyzacja w upale (auto)</strong></td>
        <td class="num"><span class="tbl-pill mid">+0,3 – 1,0 l/100</span></td>
        <td class="num">+19 – 62 zł</td>
        <td>Korek i start w nagrzanym aucie (+1,0 l); w trasie ~+0,3–0,4 l</td>
      </tr>
      <tr>
        <td><strong>Puste belki dachowe (relingi)</strong></td>
        <td class="num"><span class="tbl-pill mid">+0,3 – 0,6 l/100</span></td>
        <td class="num">+19 – 37 zł</td>
        <td>Jazda powyżej 100 km/h (łatwe do uniknięcia po demontażu)</td>
      </tr>
      <tr>
        <td><strong>Opony zimowe vs letnie</strong></td>
        <td class="num"><span class="tbl-pill good">+0,2 – 0,4 l/100</span></td>
        <td class="num">+12 – 25 zł</td>
        <td>Wyższe opory toczenia miękkiej mieszanki + gęste lamele</td>
      </tr>
      <tr>
        <td><strong>Za niskie ciśnienie (−0,5 bar)</strong></td>
        <td class="num"><span class="tbl-pill good">+0,2 – 0,3 l/100</span></td>
        <td class="num">+12 – 19 zł</td>
        <td>Stała strata w mieście i w trasie + dłuższa droga hamowania</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>2. Dwie siły oporu: dlaczego w mieście rządzi masa i opony, a na autostradzie kształt auta?</h2>
<p>Całkowity opór ruchu samochodu przy stałej prędkości na płaskiej drodze to suma dwóch składników:</p>
<ul>
  <li><strong>Opory toczenia opon</strong> (zależne od masy auta, ciśnienia i mieszanki bieżnika) — dominują przy prędkościach miejskich <strong>poniżej 60–70 km/h</strong>. Dlatego w mieście największy sens ma dbanie o ciśnienie opon i niewożenie zbędnego balastu w bagażniku (każde dodatkowe 100 kg w ruchu miejskim to ok. +0,3–0,4 l/100 km).</li>
  <li><strong>Opór aerodynamiczny</strong> (proporcjonalny do powierzchni czołowej, współczynnika <code>Cx</code> i <strong>kwadratu prędkości <code>v²</code></strong>; moc potrzebna do jego pokonania rośnie jak <code>v³</code>) — przejmuje kontrolę powyżej <strong>90 km/h</strong>. Dlatego box dachowy jest niemal nieodczuwalny przy 60 km/h, ale przy 130 km/h potrafi dołożyć 1,5–2,0 l/100 km. Jeśli wozisz rowery kilka razy w roku, <strong>platforma na hak holowniczy</strong> schowana w cieniu aerodynamicznym nadwozia zużywa ok. połowy dodatkowego paliwa w porównaniu z uchwytami na dachu.</li>
</ul>

<h2>3. Klimatyzacja w hybrydzie vs zwykłym aucie benzynowym oraz odbiorniki prądu</h2>
<p>W klasycznym silniku spalinowym sprężarka A/C napędzana jest paskiem bezpośrednio z wału silnika. W pełnych hybrydach pracuje <strong>sprężarka elektryczna zasilana z baterii HV</strong> — dzięki czemu auto może chłodzić kabinę na światłach w ciszy, bez jałowego spalania benzyny (dopóki poziom baterii nie wymusi doładowania). Największy pobór występuje przez pierwsze 5–10 minut schładzania nagrzanego do 50°C wnętrza: krótkie przewietrzenie auta przez otwarte drzwi przez 30 sekund realnie oszczędza energię.</p>
<p>A co z elektrycznymi dodatkami zimą? <strong>Podgrzewanie foteli i kierownicy</strong> pobiera stosunkowo niewiele energii (zwykle ~100–200 W na komplet, czyli ok. 0,05–0,10 l/100 km), a pozwala obniżyć temperaturę nawiewu kabiny o 2–3°C — co w hybrydzie zimą potrafi <strong>zmniejszyć</strong> spalanie, bo silnik spalinowy rzadziej włącza się wyłącznie dla ogrzewania nagrzewnicy! Osobno policzyliśmy to na 117 zimowych trasach w analizie <a href="../hybryda-zima-ogrzewanie-silnik-na-postoju-spalanie-csv/">Hybryda zimą: ile kosztuje ogrzewanie</a>.</p>

<h2>4. Opony: ciśnienie a temperatura oraz etykiety oporu toczenia A–E</h2>
<p>Prawo gazów doskonałych działa w każdej oponie: <strong>każdy spadek temperatury otoczenia o 10°C obniża ciśnienie w oponie o ok. 0,07–0,10 bar</strong>. Oznacza to, że koła napompowane poprawnie przy +22°C latem (np. 2,3 bar) mogą mieć przy −5°C zimą już zaledwie ok. 2,05 bar — dokładnie na granicy zauważalnego wzrostu spalania i szybszego ścierania barków opony.</p>
<p>Przy zakupie nowych opon warto też zerknąć na unijną etykietę efektywności paliwowej (klasy od <strong>A</strong> do <strong>E</strong>). Każda klasa w dół to ok. <strong>0,10–0,15 l/100 km</strong> więcej. Komplet opon klasy B zamiast klasy E potrafi na dystansie 40 000 km zaoszczędzić ok. 160–220 litrów paliwa (ponad 1 000 zł) — często więcej niż wynosi różnica w cenie samych opon!</p>

<div class="signal-box">
  <div class="signal-box-title">Zmierz realny efekt boxu lub opon na własnych trasach</div>
  Po powrocie z urlopu z boxem albo po zmianie opon na zimowe wgraj eksport CSV do <a href="../../">kokpitu MyAutoStats</a> i porównaj powtarzalne korytarze w zakładce <em>Przejazdy i trasy</em>. Zobacz też, jak sama prędkość kształtuje spalanie w analizie <a href="../przy-jakiej-predkosci-hybryda-pali-najmniej-krzywa-u-csv/">Krzywa U prędkości</a>.
</div>

<div class="method-box">
  <div class="method-box-title">Źródła pomiarowe</div>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><a href="https://www.adac.de/" target="_blank" rel="noopener noreferrer">ADAC — testy zużycia paliwa i oporów aerodynamicznych</a></li>
    <li><a href="https://www.fueleconomy.gov/" target="_blank" rel="noopener noreferrer">US Department of Energy (FuelEconomy.gov) — oficjalne poradniki wpływu klimatyzacji, oporów aerodynamicznych i ciśnienia opon</a></li>
  </ul>
</div>
""",
            "faq": [
                {
                    "q": "Co zużywa więcej paliwa: klimatyzacja czy otwarte okna?",
                    "a": "Do ok. 70–80 km/h otwarte okna zużywają zwykle mniej paliwa niż klimatyzacja. Powyżej 80–90 km/h zaburzenie aerodynamiki przez otwarte szyby powoduje większy opór niż praca nowoczesnej sprężarki A/C."
                },
                {
                    "q": "Czy puste belki bagażnika dachowego zwiększają spalanie?",
                    "a": "Tak — testy ADAC pokazują, że same poprzeczki dachowe bez boxu zwiększają spalanie przy prędkościach autostradowych o ok. 0,3–0,6 l/100 km (5–10%). Warto je zdemontować od razu po powrocie z wyjazdu."
                },
                {
                    "q": "Jak często sprawdzać ciśnienie w oponach, żeby nie przepłacać za paliwo?",
                    "a": "Przynajmniej raz w miesiącu na zimnych oponach oraz obowiązkowo przy każdej dużej zmianie temperatury (spadek temperatury o 10°C obniża ciśnienie w oponie o ok. 0,07–0,10 bar)."
                },
                {
                    "q": "Czy podgrzewane fotele zimą mocno zwiększają spalanie?",
                    "a": "Nie — pobierają tylko ok. 100–200 W (ok. 0,05–0,10 l/100 km), a w hybrydach pozwalają ustawić niższą temperaturę ogrzewania kabiny, co często zmniejsza całkowite spalanie zimą."
                }
            ]
        },
        "en": {
            "slug": "ac-winter-tires-roof-box-fuel-consumption-impact",
            "tag": "Fuel Economy Factors",
            "read_time": "8 min read",
            "sample_label": "Engineering synthesis: <strong>ADAC · US DOE · v² drag physics · EU tire classes A–E</strong>",
            "seo_title": "How Much Fuel Do A/C, Winter Tires & Roof Boxes Actually Add? — MyAutoStats",
            "title": "How Much Fuel Do A/C, Winter Tires, Low Tire Pressure & a Roof Box Really Add? Test Data & Cost per 1,000 km",
            "meta_desc": "Measured ADAC and US DOE fuel penalties for air conditioning, open windows, underinflated tires, EU tire classes A–E, winter tires, and roof boxes at 130 km/h.",
            "lead": "Drivers often blame fuel quality or engine wear for a jump in consumption when a huge share of real-world variance comes from aerodynamic drag, rolling resistance, and accessory loads. We compiled independent engineering measurements (ADAC, US Department of Energy) across six everyday factors—complete with speed-squared physics, tire label economics, and real cost per 1,000 km.",
            "body_html": f"""
<div class="report-kpis">
  <div class="rkpi">
    <span class="rkpi-lbl">Roof box at 130 km/h</span>
    <span class="rkpi-val" style="color:var(--accent)">+1.2 to +2.0 L</span>
    <span class="rkpi-sub">+18% to +30% highway fuel penalty</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Air conditioning (city / hwy)</span>
    <span class="rkpi-val" style="color:var(--gold)">+0.3 to +1.0 L</span>
    <span class="rkpi-sub">highest in hot stop-and-go; ~0.3–0.4 L cruising</span>
  </div>
  <div class="rkpi">
    <span class="rkpi-lbl">Low tire pressure (−0.5 bar)</span>
    <span class="rkpi-val" style="color:var(--grn)">+0.2 to +0.3 L</span>
    <span class="rkpi-sub">+3–4% fuel burn + faster shoulder wear</span>
  </div>
</div>

<div class="key-findings">
  <div class="key-findings-title">Key Takeaways at a Glance</div>
  <ul>
    <li><strong>Roof aerodynamics dwarf every other accessory:</strong> a roof cargo box or roof-mounted bikes add <strong>1.2–2.8 l/100 km</strong> at 130 km/h because aerodynamic drag scales with speed squared. Even empty crossbars left on after a trip burn an extra 0.3–0.6 l/100 km at motorway speeds.</li>
    <li><strong>A/C vs. open windows crossover sits near 70–80 km/h (~45–50 mph):</strong> below that speed, open windows save fuel; at highway pace, cabin air turbulence costs more than a modern A/C compressor.</li>
    <li><strong>Underinflated tires (−0.5 bar / −7 psi) quietly tax every kilometer:</strong> dropping from 20°C to 0°C lowers tire pressure naturally by ~0.15–0.20 bar—monthly cold checks are the easiest free MPG gain.</li>
    <li><strong>EU tire rolling-resistance grades (A vs. E) add up fast:</strong> each grade step costs ~0.10–0.15 l/100 km, so A-rated vs. E-rated rubber differs by ~0.4–0.6 l/100 km—worth €250–€370 over a 40,000 km tire life.</li>
  </ul>
</div>

<h2>1. Six Everyday Load Factors — Measured Penalty per 1,000 km</h2>
<p>Ranges below reflect controlled road and wind-tunnel tests published by <a href="https://www.adac.de/" target="_blank" rel="noopener noreferrer">ADAC</a> and the <a href="https://www.fueleconomy.gov/" target="_blank" rel="noopener noreferrer">US Department of Energy</a>, with cost calculated at <strong>€1.55 / L</strong>:</p>

{_svg_drag_factors("en")}

<div class="data-table-wrap">
  <table class="data-table">
    <thead>
      <tr>
        <th>Load Factor</th>
        <th class="num">Fuel Penalty</th>
        <th class="num">Extra Cost / 1,000 km</th>
        <th>Where It Hurts Most</th>
      </tr>
    </thead>
    <tbody>
      <tr class="row-warn">
        <td><strong>Roof-mounted bicycles (2–3)</strong></td>
        <td class="num"><span class="tbl-pill bad">+1.5 – 2.8 l/100</span></td>
        <td class="num"><strong>+€23 – €43</strong></td>
        <td>120–130 km/h motorways (severe frontal drag)</td>
      </tr>
      <tr class="row-warn">
        <td><strong>Roof cargo box (130 km/h)</strong></td>
        <td class="num"><span class="tbl-pill bad">+1.2 – 2.0 l/100</span></td>
        <td class="num"><strong>+€19 – €31</strong></td>
        <td>Speeds above 100 km/h (~+0.6–0.9 l at 90 km/h)</td>
      </tr>
      <tr>
        <td><strong>Air conditioning (hot weather)</strong></td>
        <td class="num"><span class="tbl-pill mid">+0.3 – 1.0 l/100</span></td>
        <td class="num">+€5 – €16</td>
        <td>Hot urban traffic &amp; initial cool-down; ~+0.3–0.4 l cruising</td>
      </tr>
      <tr>
        <td><strong>Empty roof crossbars</strong></td>
        <td class="num"><span class="tbl-pill mid">+0.3 – 0.6 l/100</span></td>
        <td class="num">+€5 – €9</td>
        <td>Sustained speeds above 100 km/h (easy to remove)</td>
      </tr>
      <tr>
        <td><strong>Winter vs. summer tires</strong></td>
        <td class="num"><span class="tbl-pill good">+0.2 – 0.4 l/100</span></td>
        <td class="num">+€3 – €6</td>
        <td>Higher rolling resistance from softer siped tread</td>
      </tr>
      <tr>
        <td><strong>Low tire pressure (−0.5 bar)</strong></td>
        <td class="num"><span class="tbl-pill good">+0.2 – 0.3 l/100</span></td>
        <td class="num">+€3 – €5</td>
        <td>Continuous city + highway drag &amp; longer braking</td>
      </tr>
    </tbody>
  </table>
</div>

<h2>2. Rolling Resistance vs. Aerodynamic Drag: Why Speed Changes Everything</h2>
<p>Steady-speed road load splits into two competing forces:</p>
<ul>
  <li><strong>Tire rolling resistance</strong> (driven by vehicle weight, tire pressure, and tread compound) dominates urban driving <strong>below 60–70 km/h</strong>. Carrying an extra 100 kg of unnecessary trunk cargo costs roughly +0.3–0.4 l/100 km in stop-and-go traffic.</li>
  <li><strong>Aerodynamic drag</strong> (proportional to frontal area, drag coefficient <code>Cd</code>, and <strong>speed squared <code>v²</code></strong>, with power rising as <code>v³</code>) takes over above <strong>90 km/h</strong>. That is why a roof box barely registers at 60 km/h yet adds 1.5–2.0 l/100 km at 130 km/h. If you haul bikes regularly, a <strong>tow-bar (hitch) rack</strong> tucked behind the car's wake burns roughly half the extra fuel of roof carriers.</li>
</ul>

<h2>3. Hybrid Electric A/C vs. Belt-Driven Compressors &amp; Winter Heated Seats</h2>
<p>Conventional combustion cars drive the A/C compressor via an engine belt. Full hybrids use an <strong>electric scroll compressor powered by the high-voltage battery</strong>, cooling the cabin silently at red lights until battery charge drops enough to trigger a brief engine cycle. Venting a 50°C heat-soaked cabin with open doors for 30 seconds before turning on <code>AUTO</code> saves the sharpest initial draw.</p>
<p>In winter, <strong>heated seats and steering wheels</strong> draw only ~100–200 W (~0.05–0.10 l/100 km) while letting you lower cabin climate settings by 2–3°C—which in hybrids actually <em>reduces</em> total winter fuel use by keeping the combustion engine from idling purely for cabin heat. See our 117-trip empirical breakdown in <a href="../hybrid-in-winter-heating-engine-idling-fuel-consumption-csv/">Winter Cabin Heating &amp; Idling</a>.</p>

<h2>4. Tire Pressure vs. Temperature &amp; EU Rolling-Resistance Labels (A–E)</h2>
<p>Every <strong>10°C drop in ambient temperature lowers tire pressure by ~0.07–0.10 bar (1–1.5 psi)</strong>. Tires inflated accurately to 2.3 bar at 22°C in summer drop to ~2.05 bar at −5°C in winter—enough to raise rolling resistance and accelerate shoulder wear. When buying replacement rubber, each step on the EU fuel-efficiency label (A through E) adds roughly <strong>0.10–0.15 l/100 km</strong>, meaning B-rated tires can save 160–220 liters of fuel over a 40,000 km lifespan compared with E-rated tires.</p>

<div class="signal-box">
  <div class="signal-box-title">Measure the Real Impact on Your Own Car</div>
  After a roof-box road trip or seasonal tire swap, load your CSV export into the <a href="../../">MyAutoStats cockpit</a> and compare identical corridors in <em>Trips &amp; Routes</em>. Also see our data study on <a href="../what-speed-gives-best-hybrid-fuel-economy-u-curve-csv/">Speed vs. Fuel U-Curve</a>.
</div>

<div class="method-box">
  <div class="method-box-title">Engineering Sources</div>
  <ul style="margin:6px 0 0;padding-left:18px">
    <li><a href="https://www.adac.de/" target="_blank" rel="noopener noreferrer">ADAC — fuel consumption &amp; aerodynamic drag test guides</a></li>
    <li><a href="https://www.fueleconomy.gov/" target="_blank" rel="noopener noreferrer">US Department of Energy (FuelEconomy.gov) — official guides on A/C, cargo drag &amp; tire pressure</a></li>
  </ul>
</div>
""",
            "faq": [
                {
                    "q": "Does A/C or driving with windows open use more fuel?",
                    "a": "Below roughly 70–80 km/h (45–50 mph), open windows generally burn less fuel than A/C. Above highway speeds of 80–90 km/h, open-window aerodynamic drag costs more fuel than a modern A/C compressor."
                },
                {
                    "q": "Do empty roof crossbars really increase fuel consumption?",
                    "a": "Yes—ADAC road tests show empty crossbars adding roughly 0.3–0.6 l/100 km (5–10%) at highway speeds. Removing them between trips is an easy savings."
                },
                {
                    "q": "How often should I check tire pressure for best fuel economy?",
                    "a": "Check pressures at least once a month when tires are cold, and always after sharp seasonal temperature drops (every 10°C drop lowers tire pressure by ~0.07–0.10 bar / 1–1.5 psi)."
                },
                {
                    "q": "Do heated seats significantly hurt fuel economy in winter?",
                    "a": "No—they draw only ~100–200 W (~0.05–0.10 l/100 km), and in hybrids they let you run a lower cabin heater target, often reducing total winter fuel burn."
                }
            ]
        }
    }
]
