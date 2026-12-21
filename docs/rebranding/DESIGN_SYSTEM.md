# DESIGN SYSTEM — MyAutoStats v2

System projektowy oparty wyłącznie o **CSS Custom Properties** (bez zewnętrznych frameworków CSS), w 100% kompatybilny z `build.py`, wersją offline (`dist/myautostats.html`), motywem ciemnym i jasnym oraz językami PL/EN.

---

## 1. Paleta kolorystyczna

Inspirowana architektoniczną powściągliwością Antimetal (ciepły grafit w trybie ciemnym, ciepły alabaster w trybie jasnym) + precyzyjnymi kolorami semantycznymi telemetrii samochodowej. **Zero dekoracyjnych gradientów w tle i na nagłówkach.**

### 1.1. Tryb ciemny — *Carbon Instrument* (domyślny)
| Token | Wartość | Zastosowanie | Kontrast vs tło |
|---|---|---|---|
| `--bg` | `#11100F` | Główne tło aplikacji (ciepły grafit, nie zimny granat) | — |
| `--surface-1` (`--card`) | `#181715` | Powierzchnia głównych paneli i kart | — |
| `--surface-2` (`--card2`) | `#201E1B` | Powierzchnie zagnieżdżone, paski narzędzi, inputy | — |
| `--surface-hover` | `#272521` | Stan hover wierszy tabeli i przycisków ghost | — |
| `--brd` | `rgba(244, 240, 232, 0.10)` | Włosowe linie podziału (`1px solid` / `1px dashed`) | — |
| `--brd-strong` | `rgba(244, 240, 232, 0.20)` | Aktywne obramowania kontrolek i kart | — |
| `--tx` | `#F4F2EE` | Główny tekst, liczby KPI, nagłówki | `16.4:1` (AAA) |
| `--tx2` | `#C7C3BC` | Tekst drugorzędny, opisy, etykiety | `10.1:1` (AAA) |
| `--mu` | `#8E8A82` | Metadane, osie wykresów, placeholdery | `5.3:1` (AA) |
| `--accent` | `#E07A3B` | Główny akcent marki (ciepła terakota/bursztyn — nawiązanie do wskazówek zegarów i Antimetal) | `6.1:1` (AA) |
| `--accent-ink` | `#11100F` | Tekst na głównym przycisku CTA | `6.1:1` (AA) |
| `--accent-soft` | `rgba(224, 122, 59, 0.14)` | Delikatne podświetlenie aktywnego stanu | — |

### 1.2. Tryb jasny — *Alabaster Paper*
| Token | Wartość | Zastosowanie | Kontrast vs tło |
|---|---|---|---|
| `--bg` | `#F6F5F1` | Ciepłe, papierowe tło (mniejszy kontrast zmęczeniowy niż czyste `#FFF`) | — |
| `--surface-1` (`--card`) | `#FFFFFF` | Karty i główne kontenery danych | — |
| `--surface-2` (`--card2`) | `#EFECE6` | Paski narzędzi, inputy, tła podrzędne | — |
| `--surface-hover` | `#E7E3DB` | Hover na wierszach i przyciskach | — |
| `--brd` | `rgba(26, 22, 20, 0.10)` | Włosowe linie podziału | — |
| `--brd-strong` | `rgba(26, 22, 20, 0.22)` | Obramowania aktywne | — |
| `--tx` | `#1A1614` | Główny tekst i liczby (ciepła czerń) | `16.8:1` (AAA) |
| `--tx2` | `#4A4540` | Tekst drugorzędny | `8.9:1` (AAA) |
| `--mu` | `#6E6860` | Metadane i osie wykresów | `5.1:1` (AA) |
| `--accent` | `#C85A1E` | Główny akcent marki w trybie jasnym | `4.7:1` (AA) |
| `--accent-ink` | `#FFFFFF` | Tekst na głównym przycisku CTA | `4.7:1` (AA) |
| `--accent-soft` | `rgba(200, 90, 30, 0.10)` | Podświetlenie aktywnego stanu | — |

### 1.3. Kolory semantyczne danych (spalanie i stany)
Kolory semantyczne są **wyłącznie** dla danych i alertów — nigdy jako przypadkowa dekoracja:
- **Eco (`< 5.5 l/100`) / Sukces**: Dark `#34C77B`, Light `#15803D`
- **Średnie (`5.5–8.0 l/100`) / Ostrzeżenie**: Dark `#EAB308`, Light `#B45309`
- **Wysokie (`> 8.0 l/100`) / Błąd**: Dark `#F05252`, Light `#DC2626`
- **Sezon chłodny / Seria porównawcza B**: Dark `#60A5FA`, Light `#2563EB`
- **Skala heatmapy (5 dyskretnych poziomów)**: od `--hm-0` (tło komórki) przez 4 czytelne stopnie nasycenia akcentu (`--hm-1`..`--hm-4`), gwarantujące odróżnialność bez „świecącej" tęczy.

*(Uwaga dla użytkownika w `DECISION_LOG.md`: możemy wybrać jako akcent marki **Ciepłą Terakotę/Bursztyn `#E07A3B`** w stylu Antimetal lub **Techniczny Szmaragd/Teal `#10B981`/`#0D9488`** bardziej kojarzony z hybrydową ekologią — do zatwierdzenia przed implementacją.)*

---

## 2. Typografia

### 2.1. Zestaw krojów (z pełnymi polskimi znakami diakrytycznymi i bezpiecznym fallbackiem offline)
- **Interfejs i nagłówki (`--font-sans`)**: `'Plus Jakarta Sans'` lub pozostanie przy `'DM Sans'` (z lekkim `letter-spacing: -0.02em` na nagłówkach) — rekomendacja: **pozostać przy `DM Sans`** (już ładowany w `index.html`, świetne polskie znaki, zero narzutu) + **opcjonalny akcent edytorski** `'Newsreader'` / `'Instrument Serif'` wyłącznie na główny nagłówek landing page'a i bloga (lub spójny `DM Sans` 500/600 w całej aplikacji dla maksymalnej lekkości i 100% spójności z Canvasem).
- **Dane liczbowe, metadane i etykiety techniczne (`--font-mono`)**: `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`.
- **Rezygnacja z `Bebas Neue`**: wąski, wyłącznie wielkoliterowy `Bebas Neue` sprawia problemy z polskimi znakami, źle skaluje się w małych rozmiarach i daje efekt „plakatu sportowego" zamiast precyzyjnego instrumentu. Zastępujemy go **`DM Sans` (weight 600–700) + `tabular-nums`** dla nagłówków oraz **`JetBrains Mono` (weight 600–700)** dla dużych liczb telemetrycznych i odometru.
  - **Korzyść wydajnościowa**: o 1 plik fontu z Google Fonts mniej do pobrania i 100% spójność z Canvasem karty rocznej (`REQ-M34`).

### 2.2. Skala typograficzna (minimalna czytelność ≥ 11px w UI, ≥ 22px na karcie PNG)
| Rola | Rozmiar | Waga | Krój | Interlinia / Tracking |
|---|---|---|---|---|
| Hero H1 (Landing) | `clamp(32px, 5vw, 52px)` | 600 | Sans | `1.08` / `-0.03em` |
| Liczba KPI główna (Odometer / Hero metric) | `clamp(28px, 4vw, 40px)` | 600 | Mono (`tabular-nums`) | `1.05` / `-0.02em` |
| Liczba KPI w karcie | `26px` (mobile `22px`) | 600 | Mono (`tabular-nums`) | `1.1` / `-0.02em` |
| Tytuł sekcji / karty | `14px` | 600 | Sans | `1.3` / `-0.01em` |
| Etykieta techniczna / kolumna tabeli | `11px` | 500 | Mono (`uppercase`) | `1.2` / `+0.06em` |
| Treść podstawowa / tabela | `13px` | 400 | Sans / Mono dla liczb | `1.45` |
| Podpis pomocniczy / oś wykresu | `11px` (nigdy `< 10px`!) | 400 | Mono | `1.3` |

---

## 3. Siatka, odstępy i kształty

- **Skala odstępów**: siatka bazowa `4px` (`4, 8, 12, 16, 20, 24, 32, 48px`).
- **Maksymalna szerokość kontenera**: `1240px` (padding poziomy `24px` desktop, `16px` tablet, `12px` mobile).
- **Promienie zaokrąglenia (ograniczona, spójna drabina)**:
  - `--r-sm: 6px` — inputy, przyciski drugorzędne, komórki heatmapy (`3px`), badge.
  - `--r-md: 10px` — karty, panele, dropdowny, modale (`14px`).
  - `--r-pill: 9999px` — główne przyciski CTA, chipy filtrów, przełączniki segmentowe.
- **Elewacja i obramowania**:
  - Zamiast ciężkich `box-shadow` i gradientów na kartach: płaskie powierzchnie z `1px solid var(--brd)` oraz wewnętrzne podziały `1px dashed var(--brd)`.
  - Cień zarezerwowany **wyłącznie** dla warstw pływających (tooltipy, dropdowny, modale, sticky bottom nav).

---

## 4. Komponenty i interakcje

### 4.1. Przyciski (3 wyraźne poziomy)
1. **Primary CTA**: pełne tło `--tx` z tekstem `--bg` (wysoki kontrast w stylu Antimetal) lub `--accent` z `--accent-ink` dla wyróżnionej akcji `MyAutoStats {rok}`, promień `--r-pill`, wysokość `36px` desktop / `42px` mobile.
2. **Secondary / Outlined**: tło `transparent`, `1px solid var(--brd-strong)`, tekst `--tx`, promień `--r-sm`.
3. **Ghost / Icon**: brak ramki w spoczynku, tło `--surface-hover` na hover, minimalny obszar dotyku `40×40px` na mobile.
4. **Danger Ghost**: tekst `--mu`, na hover tekst `--red` i delikatna ramka — akcje destrukcyjne (`Usuń CSV`) schowane do menu ustawień, by nie prowokowały przypadkowego kliknięcia.

### 4.2. System ikon
- Wyłącznie **jednolite ikony inline SVG** (`16px` / `18px`, `stroke="currentColor"`, `stroke-width="1.75"`, `stroke-linecap="round"`, `stroke-linejoin="round"`).
- Pełne zastąpienie emoji (`☀️`, `❄️`, `🚀`, `🔥`, `🌿`, `⛽`, `💨`, `📍`, `🗺️`, `🏆`) lekkimi symbolami SVG w `overview.js`, `trips.js`, `analytics.js`, `ui-helpers.js`.

### 4.3. Stany puste, błędy i komunikaty
- **Empty state**: wyśrodkowana ikona SVG (24px, `--mu`), 1 konkretne zdanie wyjaśniające powód braku danych + przycisk akcji (np. „Wyczyść filtry").
- **Błąd importu CSV**: ramka `1px solid var(--red)`, tło `rgba(240,82,82,0.08)`, tytuł + przyczyna + wskazówka naprawcza (zachowuje istniejące `#uerr-title-txt`, `#uerr-desc-txt`, `#uerr-hint-txt`).
- **Stany karty rocznej**: gdy `< 30` tras lub `< 200 km`, czytelny komunikat w modalu z informacją o brakujących danych i sugerowaną akcją (np. zmiana zakresu na „Cały okres").

### 4.4. Mikrointerakcje i dostępność
- Szybkie, rzeczowe przejścia `140–180ms cubic-bezier(0.2, 0, 0, 1)`.
- Pełna obsługa `@media (prefers-reduced-motion: reduce)` wyłączająca animacje wejścia wykresów i liczników.
- Wyraźny `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }` na wszystkich elementach interaktywnych.

---

## 5. Architektura responsywna (Desktop / Tablet / Mobile)

| Breakpoint | Układ nawigacji | Karty KPI | Wykresy i tabele |
|---|---|---|---|
| **Desktop (`> 1024px`)** | Jednorzędowy sticky topbar (Logo + 4 zakładki + `MyAutoStats {rok}`, `+ CSV`, `Eksport`, `Więcej/Ustawienia`) | 1 pasek hero (Dystans) + 4–5 kart w rzędzie | 2 kolumny wykresów, pełna tabela 11 kolumn |
| **Tablet (`769–1024px`)** | Zwarty topbar, skrócone etykiety akcji | Siatka 2–3 kolumny | 1–2 kolumny wykresów, tabela z przewijaniem poziomym |
| **Mobile (`≤ 768px`)** | Minimalny topbar (52px: Logo + `MyAutoStats {rok}` + menu) + **przywrócony dolny pasek nawigacji** (4 zakładki, wysokość 60px + `safe-area-inset-bottom`) | Kompaktowy licznik + siatka 2×2 (czytelne liczby) | Wykresy 1-kolumnowe, dotykowy crosshair/tooltip, poziome słupki miesięczne, **kartowy widok wierszy przejazdów** na wąskich ekranach (`≤ 600px`) |

---

## 6. Specyfikacja wizualna karty rocznej PNG (`1080 × 1350 px`, 4:5)

Zoptymalizowana pod agresywną kompresję JPEG na Facebooku i czytelność na ekranie telefonu:
- **Płaskie, pełne kolory** (Dark: tło `#11100F`, karty `#1B1917`, ramki `2px` `#33302B`; Light: tło `#F6F5F1`, karty `#FFFFFF`, ramki `2px` `#D6D2C9`). Brak subtelnych gradientów i linii `< 2px`.
- **Marginesy zewnętrzne**: `64 px` z każdej strony (obszar roboczy `952 × 1222 px`).
- **Typografia Canvas**: `DM Sans` + `JetBrains Mono` (oczekiwanie na `document.fonts.ready`), rozmiary: główne liczby `96–112 px`, tytuły/etykiety `28–34 px`, stopka `22–24 px`.
- **Dynamiczny reflow bloków**: jeśli blok „Najlepszy vs najgorszy miesiąc" jest ukryty (np. < 2 pełnych miesięcy), pozostałe bloki automatycznie rozkładają się równomiernie w pionie bez pustej dziury.
