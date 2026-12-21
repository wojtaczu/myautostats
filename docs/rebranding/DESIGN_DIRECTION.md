# DESIGN DIRECTION — MyAutoStats

## 1. Analiza wszystkich inspiracji z `notatki.txt`

Poniżej znajduje się krytyczna analiza każdego źródła z pliku referencyjnego — z wyraźnym rozróżnieniem co przenosimy, co adaptujemy, co odrzucamy oraz gdzie nie było możliwe bezpośrednie obejrzenie strony.

### 1.1. Refero — wybrany projekt (`448e303d-7d89-4c38-ab62-bfe5bac45d92` / **Antimetal**) — *główna inspiracja*
- **Charakter źródła**: wysokokunsztowy, edytorsko-techniczny interfejs przypominający precyzyjny instrument pomiarowy i dziennik badawczy. Zbudowany na ciepłej, niemal achromatycznej bazie (głęboki grafit/ciepła czerń `#1A1614` vs ciepły papier `#FAFAF7`), wyrazistej hierarchii typograficznej, monospaced etykietach metadanych (`UPPERCASE` z szerokim trackingiem), włosowych i przerywanych liniach podziału (`1px dashed`), minimalnych cieniach i oszczędnym, ostrym akcencie (np. ciepły bursztyn/terakota `#D77435` lub przygaszona zieleń).
- **Co warto wykorzystać**:
  - **Powściągliwość kolorystyczną**: odejście od neonowego cyber-cyjanu i gradientowych poświat na rzecz spokojnych, architektonicznych powierzchni (ciepły grafit w Dark Mode, ciepły alabaster/papier w Light Mode), dzięki czemu **kolor semantyczny danych** (spalanie Eco / Średnie / Wysokie) natychmiast przyciąga wzrok.
  - **Typografię i metadane mono**: indeksowane, techniczne etykiety sekcji (np. `01 · PRZEGLĄD`, `WAŻONE SPALANIE`), cyfry tabelaryczne (`font-variant-numeric: tabular-nums`), brak sztucznego „krzyku" wielkimi literami w tytułach kart.
  - **Strukturę bez nadmiaru kart**: przerywane i cienkie linie podziału (`1px solid` / `1px dashed`) zastępujące zagnieżdżone karty-w-kartach.
  - **Wyraźną hierarchię przycisków**: kontrastowy, pewny przycisk główny (pill lub precyzyjny zaokrąglony prostokąt) kontra minimalistyczne akcje drugorzędne z subtelnym obramowaniem.
- **Co adaptujemy**:
  - Antimetal używa szeryfowego fontu *Signifier* do marketingowych nagłówków. W MyAutoStats to narzędzie analityczne — szeryf może działać świetnie w edytorskim tytule landing page'a i bloga (lub jako opcjonalny kontrast), ale w samym kokpicie telemetrycznym lepiej sprawdzi się **precyzyjny neo-grotesk + techniczny mono** (większa czytelność małych etykiet i polskich znaków diakrytycznych `ą ć ę ł ń ó ś ź ż`).
- **Co nie pasuje**:
  - Płaskie, 0px przyciski „ghost" z Antimetal mogą na ekranach dotykowych (smartfon) słabo komunikować interaktywność — w kokpicie utrzymamy spójny, subtelny promień (`6–8px` dla kontrolek, `9999px` dla głównych CTA i pigułek filtrów).
- **Przełożenie na MyAutoStats**: nowa paleta bazowa (Carbon/Warm Graphite + Alabaster Paper), odchudzony pasek nawigacji w stylu „precision instrument bar", płaskie karty z wyraźnymi włosowymi krawędziami i przerywanymi separatorami wewnętrznymi.

### 1.2. Impeccable (`impeccable.style/#slop`, `pbakaus/impeccable`) oraz Impeccable Gallery (`01-observability`)
- **Charakter źródła**: słownik projektowy i deterministyczny audyt anty-AI-slop; w galerii `01-observability` (case study *Tortuga*) pokazano interfejs telemetryczny dla inżynierów — konkretny, techniczny, bez marketingowej waty.
- **Co warto wykorzystać**:
  - Zasady eliminacji AI slopu: zero przypadkowych gradientów na tekście i przyciskach, zero zagnieżdżonych kart, zero „pływających kafelków z ikonką" nad każdym nagłówkiem, wysoki kontrast tekstów na każdym tle.
  - Styl „blunt & technical" z `01-observability`: dane na pierwszym planie, zero ozdobników udających funkcjonalność, bezpośrednie pokazywanie realnych metryk zamiast ogólników.
- **Przełożenie na MyAutoStats**: uproszczenie hero na ekranie startowym, usunięcie gradientu z `MY AUTO STATS`, usunięcie zbędnych cieni i poświat glow, spójna gęstość danych na kartach KPI i w zakładce Analizy.

### 1.3. Hallmark (`usehallmark.com/themes/studio/`, `Nutlope/hallmark`)
- **Charakter źródła**: system art direction stawiający na „built from the job" (układ wynika z zadania, nie z szablonu SaaS) oraz rygorystyczny linter `sloplint`.
- **Co warto wykorzystać**:
  - Zakaz kolorowania pojedynczego słowa w nagłówku (likwidacja kolorowego `AUTO` w `MY AUTO STATS`).
  - Zakaz wstawiania „eyebrow pill" nad każdą sekcją.
  - Układ zaprojektowany pod konkretne zadanie: szybkie wrzucenie CSV → natychmiastowe zrozumienie spalania i kosztów/nawyków → udostępnienie rocznej karty.
- **Przełożenie na MyAutoStats**: przejrzysty, jednobarwny wordmark z subtelnym technicznym sygnetem, redukcja etykiet dekoracyjnych, uporządkowanie ekranu startowego tak, by dropzone i tryb Demo były niekwestionowanym centrum akcji.

### 1.4. Taste Skill (`tasteskill.dev`, `Leonxlnx/taste-skill`)
- **Charakter źródła**: dyscyplina pracy z referencjami wizualnymi oraz obowiązkowa kontrola jakości w przeglądarce na wielu szerokościach (desktop / tablet / mobile) przed zakończeniem zadania.
- **Co warto wykorzystać**:
  - Zdefiniowanie sztywnego arkusza tokenów i proporcji przed pisaniem CSS.
  - Obowiązkowa checklista QA po wdrożeniu na breakpointach `375px` (iPhone), `768px` (tablet), `1280px` i `1440px` (desktop) w obu motywach i obu językach.

### 1.5. Archify (`archify.si`, `tt-a1i/archify`)
- **Charakter źródła**: bez-zależnościowe, interaktywne diagramy i wyjaśnienia w czystym inline SVG działające w 100% lokalnie w obu motywach.
- **Co warto wykorzystać**:
  - Sposób prezentacji logiki technicznej (np. jak działa *sklejanie postojów* albo *ważone spalanie*) w modalu Instrukcji oraz na ekranie startowym — zamiast ściany tekstu można użyć prostego, czystego schematu inline SVG (0 KB bibliotek, 100% CSP).
- **Co nie pasuje**:
  - Rozbudowany edytor zoom/pan/video-story z Archify jest zbędny w MyAutoStats.

### 1.6. getdesign.md (`manufacturing-company-website-template` i `coffee-shop-website-template`)
- **Status dostępu (uczciwa informacja)**: **nie miałem bezpośredniego dostępu wizualnego do treści tych dwóch konkretnych podstron szablonów** (wyszukiwanie zwróciło jedynie ogólne informacje o katalogu `getdesign.md` jako repozytorium plików `DESIGN.md`, bez podglądu tych dwóch URL-i). Nie udaję, że je przeanalizowałem.
- **Co wiemy z notatek użytkownika**: przy *Manufacturing* zanotowałeś „spoko czcionki", a przy *Coffee Shop* „spoko design - fajne techniczne pokazanie".
- **Rekomendacja**: jeśli chcesz, aby konkretne kroje pisma lub układ sekcji technicznej z tych dwóch szablonów zostały bezpośrednio uwzględnione, prześlij po 1 zrzucie ekranu z obu stron — natychmiast dopasujemy typografię i detale przed etapem implementacji.

### 1.7. Recharts (`github.com/recharts/recharts`)
- **Status**: przeanalizowane technicznie.
- **Werdykt**: **nie pasuje do obecnej architektury MyAutoStats** (wymaga Reacta i D3, złamałoby lekki model bez-zależnościowego Vanilla JS + jednoplikowego `dist/myautostats.html`). Warto jednak zaadaptować **jakość interakcji** Recharts (crosshair tooltip, czyste siatki pomocnicze, linie referencyjne progu, czytelne osie) w naszych własnych, lekkich komponentach SVG. Szczegóły w `VISUALIZATION_PLAN.md` i `DECISION_LOG.md`.

---

## 2. Nowa osobowość marki MyAutoStats

| Wymiar | Obecny stan | Nowy kierunek („Precision Telemetry Instrument") |
|---|---|---|
| **Archetyp wizualny** | Cyber-HUD / generyczny dark-mode AI dashboard | **Precyzyjny instrument motoryzacyjno-analityczny** (jak nowoczesny komputer pokładowy klasy Porsche/Polestar połączony z czystością edytorską Antimetal) |
| **Ton komunikacji** | Techniczny, ale wizualnie „krzykliwy" (glow, gradienty, emoji) | **Rzeczowy, spokojny, pewny, bez hype'u** — liczby mówią same za siebie |
| **Relacja z kolorem** | Dekoracyjny cyjan + bursztyn obecny wszędzie | **Neutralna, ciepła baza (grafit / papier) + kolor zarezerwowany dla znaczenia danych** (spalanie, rekordy, aktywny stan) |
| **Gęstość i rytm** | Jednolita siatka identycznych kart | **Wyraźna hierarchia**: 1 bohater sekcji (np. KPI spalania / przebieg) + wspierające dane oddzielone włosowymi liniami |
| **Ikony** | Mix SVG + systemowe emoji | **100% spójny zestaw monochromatycznych ikon SVG** (stroke `1.75px`, z geometrią techniczną); zero losowych emoji w interfejsie |

---

## 3. Kluczowe zmiany koncepcyjne

1. **Nowy znak i wordmark**: czysty, jednobarwny napis `MyAutoStats` (bez sztucznego gradientu na „AUTO") z minimalistycznym geometrycznym sygnetem skali/tarczy + mały monospaced znacznik statusu (`LOCAL TELEMETRY`).
2. **Jednorzędowy, spokojny Topbar (Desktop)** + **przywrócona dolna nawigacja (Mobile)**:
   - Na desktopie: zwarta belka z logo, 4 zakładkami i maksymalnie 3–4 czytelnymi akcjami (`+ CSV`, `MyAutoStats {rok}`, `Eksport`, menu/ustawienia skupiające motyw, język, maskowanie adresów, pomoc i reset). Koniec z przeładowanym dwurzędowym paskiem.
   - Na mobile: minimalny górny pasek (Logo + `MyAutoStats {rok}` / `+` + menu) oraz **przywrócona, wygodna dolna nawigacja kciukowa** (4 zakładki z dotykowymi polami ≥ 48px i bezpiecznym marginesem `env(safe-area-inset-bottom)`).
3. **Karta roczna `MyAutoStats {rok}` jako wizytówka produktu**:
   - Zaprojektowana w tym samym języku co nowy rebranding (płaskie, wyraziste bloki, wysoki kontrast, zero subtelnych gradientów psujących kompresję Facebooka, typografia o dużej skali `96–120 px` dla kluczowych liczb), w pełni zgodna ze wszystkimi 6 blokami i zasadami prywatności z `notatki.txt`.
4. **Spójność z Blogiem i podstronami SEO**:
   - Te same tokeny kolorów, typografii i linii podziału w `blog.css`, dzięki czemu przejście z artykułu do aplikacji wygląda jak jeden, dojrzały produkt.
