# VISUALIZATION PLAN — MyAutoStats

## 1. Werdykt architektoniczny: Recharts vs własne komponenty SVG / CSS / Canvas

### Analiza Recharts (`https://github.com/recharts/recharts`)
- **Czym jest**: świetna biblioteka wykresów zbudowana na **React + D3**.
- **Dlaczego NIE rekomendujemy jej wdrożenia w MyAutoStats**:
  1. **Brak Reacta w repozytorium**: obecna aplikacja to 100% czysty Vanilla JS bez `package.json`, bez npm i bez bundlera JS (`build.py` łączy i minifikuje pliki JS bezpośrednio).
  2. **Ogromny narzut rozmiaru**: dodanie `react` + `react-dom` + `recharts` + submodułów `d3` zwiększyłoby rozmiar aplikacji o ok. **180–260 KB zminifikowanego JS** (obecnie cała aplikacja ma 213 KB nieskompresowanego JS!). Wersja offline `dist/myautostats.html` spuchłaby z ~329 KB do ~600 KB+.
  3. **Ryzyko regresji i koszt migracji**: wprowadzenie Reacta dla samych wykresów w aplikacji sterowanej imperatywnym DOM (`innerHTML`) tworzy hybrydę trudną w utrzymaniu i narusza zasadę „nie przepisuj aplikacji od nowa" oraz „brak nieuzasadnionego wzrostu zależności".
- **Rekomendowana alternatywa**: **rozbudowa istniejącej warstwy Zero-Dependency Vanilla SVG + CSS + Canvas 2D**. Daje 100% kontroli nad estetyką (styl Antimetal / Impeccable), 0 KB zewnętrznych zależności, pełną zgodność z `CSP: connect-src 'none'`, błyskawiczny rendering na telefonie i pełną możliwość implementacji wzorców interakcji znanych z Recharts (crosshair, linie progu, płynne tooltipy, responsywne `viewBox`).

---

## 2. Krytyczna ocena wszystkich 20 propozycji wykresów i animacji z `notatki.txt`

Każda z 20 propozycji została oceniona pod kątem **danych samochodowych MyToyota CSV**, korzyści poznawczej dla kierowcy, wpływu na wydajność oraz zasadności animacji.

| # | Propozycja | Werdykt | Gdzie ma zastosowanie | Jakie dane prezentuje | Korzyść dla użytkownika | Animacja? | Wpływ na wydajność |
|---|---|---|---|---|---|---|---|
| **01** | **KPI Count-Up** | **WARUNKOWO TAK** | Karty KPI w Przeglądzie (`#kgrid`) | Dystans, liczba tras, litry, spalanie | Przyjemne „ożywienie" pierwszego załadowania pliku CSV. **Uwaga**: wyłączyć przy zmianie filtrów (żeby nie opóźniać szybkiego klikania) i przy `prefers-reduced-motion`. | Krótka: `450 ms` ease-out tylko przy imporcie/wejściu | Minimalny (`requestAnimationFrame` dla 4–5 liczb) |
| **02** | **Split-Flap Odometer** | **ADAPTOWAĆ** | Hero dystansu (`.odo-hero`) | Łączny przebieg (km) | Aplikacja już ma `.odo-tiles`. Zamiast ciężkiej animacji 3D flip na każdą zmianę filtra — statyczny, kunsztowny odometr w stylu mechanicznym (cyfry `tabular-nums`, delikatna kreska podziału) + subtelne przesunięcie przy pierwszym ładowaniu. | Subtelna (tylko na start, nie przy filtrach) | Minimalny (CSS transform) |
| **03** | **KPI + Sparkline** | **ZDECYDOWANIE TAK** | Karty KPI „Ważone spalanie" i „Przejazdy/Dystans" | Miesięczny trend spalania / km (ostatnie 6–12 mies.) | Kierowca od razu widzi kierunek trendu (czy spalanie spada latem, czy rośnie zimą) bez przewijania do zakładki Analizy. **Bez** pulsującej kropki (unikanie AI slopu). | Nie wymaga (statyczny czysty SVG) | Pomijalny (inline SVG < 10 punktów) |
| **04** | **Arc Gauge Sweep** | **ZDECYDOWANIE TAK** | Karta KPI „Ważone spalanie" + karty tras w Przejazdach (`makeRouteCardSvg`) | Ważone spalanie w skali hybrydowej (`3.0–9.0 l/100`) | Zastępuje płaski CSS `conic-gradient` (`.gring`) wyraźnym półkolistym wskaźnikiem z czytelną skalą progów (Eco/Śr/Wys). | Lekki sweep `400 ms` przy pierwszym renderze (`stroke-dashoffset`) | Bardzo niski (czysty SVG) |
| **05** | **Segmented Ratio Bar** | **ZDECYDOWANIE TAK** | Przegląd (`#fgrid`: Eco/Śr/Wys) + Karta roczna PNG (`pn–pt` vs `weekend`) | Udział % dystansu w progach spalania oraz podział dni roboczych vs weekend | Już istnieje i świetnie działa; ulepszenie o wyraźne proporcje, lepsze etykiety i spójną legendę pod spodem. | Płynne `transition: width 250ms` przy zmianie filtrów | Pomijalny (CSS flex) |
| **06** | **Staggered Bar Rise** | **ADAPTOWAĆ** | Aktywność miesięczna (`#mbars`), Godziny (`#hbars`), Dni (`#dbars`) | Km / l/100 / liczba jazd w czasie | Wyróżnienie słupka szczytowego (peak bar) + czytelna etykieta wartości to świetna pomoc poznawcza. **Odrzucamy** 60 ms stagger (dla 24 godzin to 1,44 s czekania — irytujące!). Jeśli animacja, to szybka (`15 ms` max lub wspólne `220 ms`). | Minimalna lub brak przy zmianie filtrów | Niski |
| **07** | **Threshold Target Bar** | **ZDECYDOWANIE TAK** | Aktywność miesięczna w trybie `l/100` (`#mbars`) | Miesięczne ważone spalanie vs średnia roczna / próg Eco (`5.5 l/100`) | Natychmiast pokazuje, które miesiące (np. zimowe) przekroczyły średnią ważoną kierowcy. Bardzo wysoka wartość praktyczna. | Nie wymaga (przerywana linia SVG/CSS) | Pomijalny |
| **08** | **Bar Chart Race** | **NIE REKOMENDOWANE** | Brak naturalnego zastosowania | Ew. ranking tras w czasie | Wygląda efektownie w wideo na YouTube, ale w narzędziu analitycznym utrudnia odczyt, wymaga odtwarzania w czasie i mocno obciąża CPU na telefonie. | — | Wysoki (nieuzasadniony) |
| **09** | **YoY Ghost Overlay** | **REKOMENDOWANE (Faza 2)** | Aktywność miesięczna (`#mbars`), gdy baza obejmuje `≥ 2` lata | Porównanie tego samego miesiąca rok do roku (np. 2025 jako przerywany kontur pod 2026) | Jedna z najcenniejszych funkcji dla długoletnich użytkowników MyToyota: widać od razu, czy tej zimy auto paliło mniej niż rok temu. | Nie wymaga | Niski |
| **10** | **Stacked Bar Build** | **WARUNKOWO TAK (Faza 2)** | Opcjonalny widok w Aktywności miesięcznej | Miesięczny dystans rozbity na Eco / Średnie / Wysokie spalanie (lub trasy krótkie vs długie) | Pokazuje nie tylko ile km przejechano, ale jakiej „jakości" były to kilometry w danym miesiącu. | Subtelne podświetlenie warstwy na hover | Niski |
| **11** | **Path Draw Line** | **TAK (subtelnie)** | Zakładka Analizy — Trend ważonego spalania (`#fueltrend-svg`) | Miesięczne ważone spalanie w czasie | Eleganckie wejście wykresu liniowego bez przeładowania. Gradient pod linią bardzo subtelny (lub całkowita rezygnacja na rzecz czystej linii i siatki w stylu Antimetal). | Jednorazowy `stroke-dashoffset` `500 ms` przy wejściu w zakładkę | Bardzo niski |
| **12** | **Spotlight Multi-Line** | **WARUNKOWO TAK (Faza 2)** | Zakładka Pliki i porównanie (lub Trend spalania wieloletni) | Krzywe spalania z różnych lat / plików (aktywna linia pogrubiona, reszta wygaszona) | Świetne do porównywania 2 sezonów/lat na jednej osi miesięcy (Sty–Gru). | Płynna zmiana `opacity` (`150 ms`) | Niski |
| **13** | **Crosshair Tooltip** | **ZDECYDOWANIE TAK** | Zakładka Analizy — Trend ważonego spalania (`#fueltrend-svg`) | Dokładne wartości miesiąca (l/100, km, litry, liczba jazd) | **Największy skok jakości UX**: nie trzeba trafiać kursorem ani palcem w 4,5-pikselową kropkę! Pionowa linia automatycznie przyciąga (snap) do najbliższego punktu, także przy przesuwaniu palcem na smartfonie. | Płynne śledzenie wskaźnika | Bardzo niski (1 listener pointer) |
| **14** | **Waterfall Bridge** | **NIE REKOMENDOWANE TERAZ** | Teoretycznie: dekompozycja różnicy spalania zima vs lato | Wpływ czynników na spalanie | Wymagałoby modelu regresji/dekompozycji nieistniejącego w `stats.js` (zakaz arbitralnej zmiany algorytmów). Bez twardego modelu statystycznego byłoby mylące. | — | Niski, ale wysokie ryzyko merytoryczne |
| **15** | **Live Pulse Stream** | **ODRZUCONE** | Brak | Brak (aplikacja działa na historycznych plikach CSV, nie na strumieniu OBD-II live) | Sztucznie przewijający się oscyloskop na statycznych danych to definicja AI slopu i marnotrawstwo baterii. | — | Średni/wysoki (ciągłe repainting) |
| **16** | **Donut Arc Fill** | **ALTERNATYWA: Ratio Bar** | Teoretycznie: udział progów spalania | Eco / Śr / Wys | Pasek proporcji (`Segmented Ratio Bar`) zajmuje mniej miejsca w pionie na telefonie i jest łatwiejszy do porównania wzrokiem niż wycinki koła. | — | Niski |
| **17** | **Activity Heatmap** | **ZDECYDOWANIE TAK (ulepszenie)** | Zakładka Analizy: Heatmapa 24h×7dni (`#heatmap`) + Kalendarz (`#calheat`) | Intensywność jazd (liczba tras / km dziennie) | Przejście z ciągłego koloru `rgba` (czasem mylącego) na **5 wyraźnych, dyskretnych progów kolorystycznych** + wygodny podgląd na dotyku na mobile. Bez zbędnej fali animacji kaskadowej przy każdej zmianie filtra. | Brak fali (natychmiastowy render) | Niski |
| **18** | **Scatter + Trendline** | **WARUNKOWO TAK (Faza 2)** | Zakładka Analizy (jako uzupełnienie koszyków długości i prędkości) | Każda trasa jako punkt `(dystans km, spalanie l/100)` + linia trendu | Doskonale wizualizuje fizykę hybrydy: krótkie trasy na zimnym silniku mają duży rozrzut i wysokie spalanie, długie stabilizują się nisko. **Wymóg wydajności**: dla `> 1000` tras renderować na `<canvas>` lub z próbkowaniem, aby nie dusić DOM setkami węzłów SVG. | Brak ciężkiej animacji punktów | Średni (wymaga Canvas przy dużych bazach) |
| **19** | **Conversion Funnel** | **ODRZUCONE** | Brak | Brak (brak lejka konwersji w telemetrii jazdy) | Nie pasuje domenowo do danych samochodowych. | — | — |
| **20** | **Radar Polygon Morph** | **ODRZUCONE** | Teoretycznie: profil kierowcy | Różne jednostki (km, l/100, km/h) | Wykresy radarowe zniekształcają percepcję (pole powierzchni rośnie kwadratowo) i nie nadają się do mieszania różnych jednostek. Archetyp kierowcy w karcie rocznej jest dużo czytelniejszy tekstowo + liczbowo. | — | — |

---

## 3. Plan wdrożenia wizualizacji (podział na fazy)

### Faza 1 (w głównym rebrandingu — zero nowych zależności, największy zysk UX)
1. **Crosshair Tooltip** (mysz + dotyk) + **Path Draw Line** na `#fueltrend-svg`.
2. **Threshold Target Bar** (linia średniej ważonej) + wyróżnienie szczytu na miesięcznym wykresie `#mbars`.
3. **KPI + Sparkline** (mini-trend miesięczny pod głównymi KPI) + czysty **SVG Arc Gauge** dla ważonego spalania (zastępujący `.gring`).
4. **Segmented Ratio Bar** (ulepszenie `#fgrid` + rytm jazdy na karcie rocznej PNG).
5. **Activity Heatmap** — 5-stopniowa dyskretna skala kolorystyczna + obsługa dotyku.
6. **Mechaniczny Odometer** (odświeżenie `.odo-tiles`) + opcjonalny krótki **KPI Count-Up** przy pierwszym imporcie CSV (z `prefers-reduced-motion`).

### Faza 2 (rozszerzenia analityczne po akceptacji użytkownika)
1. **YoY Ghost Overlay** na wykresie miesięcznym (automatycznie dostępny, gdy w bazie są co najmniej 2 lata danych).
2. **Scatter + Trendline** (Dystans vs Spalanie) w zakładce Analizy (renderowany lekko na `<canvas>` dla baz >500 tras).
3. **Spotlight Multi-Line** w Porównywarce plików (porównanie miesięcznego spalania Plik A vs Plik B na wspólnym wykresie).
