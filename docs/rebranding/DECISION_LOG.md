# DECISION LOG — MyAutoStats Rebranding

Rejestr kluczowych decyzji projektowych i technicznych wraz z uzasadnieniem oraz listą pytań otwartych wymagających decyzji właściciela produktu przed rozpoczęciem etapu implementacji.

---

## 1. Rekomendowane decyzje architektoniczne i projektowe

### `DEC-01`: Odrzucenie Recharts na rzecz własnych komponentów Vanilla SVG + CSS + Canvas
- **Status**: Rekomendacja (do zatwierdzenia)
- **Kontekst**: W `notatki.txt` wskazano `recharts/recharts` jako inspirację dla wykresów.
- **Uzasadnienie**: Aplikacja działa w czystym Vanilla JS (0 zależności, brak npm/Reacta) i buduje samodzielny plik offline `dist/myautostats.html` z `CSP: connect-src 'none'`. Wprowadzenie React + Recharts + D3 zwiększyłoby wagę o ~180–260 KB i wymusiło przepisanie narzędzia budowania. Własne komponenty SVG/Canvas pozwalają osiągnąć ten sam poziom interakcji (crosshair, linie progu, sparklines, arc gauge) przy 0 KB narzutu.

### `DEC-02`: Krytyczna ocena przycisków „Udostępnij na socjale" (Sekcja B notatek)
- **Status**: Rekomendacja alternatywy (do zatwierdzenia)
- **Kontekst**: Pomysł dodania osobnych przycisków: *FB post, FB rolka, IG rolka, IG post, post na X, wysyłka print screena e-mailem*.
- **Analiza techniczna i UX**:
  - **Facebook i Instagram (posty i rolki)** z poziomu strony internetowej **nie udostępniają żadnego URL-a ani API**, które pozwalałoby otworzyć formularz posta/rolki z załączonym lokalnie wygenerowanym plikiem PNG (zwłaszcza przy `CSP: connect-src 'none'` i braku serwera!). Osobne przyciski „FB rolka / IG rolka / IG post" na WWW albo nie zadziałają, albo tylko pobiorą plik i otworzą pustą stronę główną FB/IG — co rozczaruje użytkowników.
  - **E-mail (`mailto:`)** w przeglądarce również nie potrafi załączyć pliku PNG (obsługuje tylko tekst w treści).
  - **X (Twitter)** pozwala przekazać wyłącznie tekst i link (`twitter.com/intent/tweet?text=...`), bez załącznika graficznego PNG.
- **Proponowana alternatywa (skuteczna i uczciwa wobec użytkownika)**:
  1. **Na smartfonie (główny cel!)**: jeden natywny przycisk **`Udostępnij`** oparty o **Web Share API (`navigator.share({ files: [pngFile] })`)** — otwiera natywny systemowy arkusz iOS/Android, w którym użytkownik jednym tapnięciem wybiera *Facebook (post/grupa/rolka)*, *Instagram (post/relacja/rolka)*, *X*, *Messenger*, *WhatsApp* lub *Poczta e-mail* z gotowym załączonym obrazem PNG!
  2. **Na desktopie** (gdzie `navigator.canShare({ files })` zazwyczaj nie działa): **`Pobierz PNG`** + opcjonalnie **`Kopiuj obraz`** (`navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])`), dzięki czemu użytkownik może wkleić kartę `Ctrl+V` / `Cmd+V` bezpośrednio w poście na Facebooku, na X lub w oknie maila (Gmail/Outlook)!
  3. **Opcjonalnie (Faza 2)**: przełącznik formatu w modalu karty rocznej `4:5 Post (1080×1350)` / `9:16 Rolka/Relacja (1080×1920)` — zamiast 6 niedziałających przycisków social media.

### `DEC-03`: Rezygnacja z `Bebas Neue` na rzecz `DM Sans` + `JetBrains Mono`
- **Status**: Rekomendacja (do zatwierdzenia)
- **Uzasadnienie**: `Bebas Neue` to wąski font wyłącznie wielkoliterowy o gorszej czytelności polskich znaków i charakterze „plakatu sportowego". Zestaw `DM Sans` (nagłówki + UI) + `JetBrains Mono` (`tabular-nums` dla danych i metadanych) wpisuje się w styl Antimetal/Impeccable, redukuje liczbę pobieranych fontów i gwarantuje 100% spójność między UI a Canvasem karty rocznej.

### `DEC-04`: Przywrócenie dolnej nawigacji mobilnej (`.mobile-bottom-nav`)
- **Status**: Rekomendacja (do zatwierdzenia)
- **Uzasadnienie**: Obecnie na telefonie sticky topbar z 2-kolumnową siatką zakładek zajmuje ~160–190 px wysokości ekranu. Przywrócenie dolnej nawigacji kciukowej (już obecnej w HTML) i odchudzenie górnego paska do 52 px uwalnia ponad 100 px na realne dane i radykalnie poprawia ergonomię obsługi jedną ręką.

### `DEC-05`: Definicja „aktywnego filtra dat" w karcie rocznej (`REQ-M08`)
- **Status**: Założenie do potwierdzenia
- **Szczegóły**: Zgodnie z sekcją `## 1` notatek za „zakres dat" uznajemy:
  - presety dat (`30 dni`, `90 dni`, `Ten rok` — wszystkie poza `Wszystko`),
  - pola `Od` (`dateFrom`) i `Do` (`dateTo`),
  - zaznaczone podzbiory `Rok` (`years`) lub `Miesiąc` (`months`).
- Ignorujemy: `distBucket`, `fuelTier`, `dows` (dzień tygodnia) oraz **wyszukiwarkę tekstową (`search`)** — aby karta roczna zawsze odzwierciedlała cały okres jazdy, a nie pojedynczą wyszukaną ulicę.
- Respektujemy: `hideShortMoves` (`Ukryj < 0,5 km`) oraz `stitchOptions` (sklejanie postojów).

### `DEC-06`: Naprawa wykrytych błędów technicznych przy okazji rebrandingu
- **Status**: Zaplanowane
- **Szczegóły**:
  1. Naprawa `NS.db.saveSettings` → `NS.db.saveSetting('hintsEnabled', next)` w `app.js:1206` (obecnie rzuca błąd w konsoli przy kliknięciu przycisku dymków).
  2. Zapisywanie wybranego motywu (`dark`/`light`) w IndexedDB, aby odświeżenie strony nie resetowało motywu jasnego z powrotem na ciemny.

---

## 2. Pytania wymagające decyzji użytkownika przed rozpoczęciem implementacji

1. **Kolor akcentu marki (Dark & Light)**:
   - **Opcja A (Rekomendowana — najbliższa Refero/Antimetal)**: ciepła **Terakota / Bursztyn** (`#E07A3B` Dark / `#C85A1E` Light) na bazie ciepłego grafitu (`#11100F`) i papierowego alabastru (`#F6F5F1`).
   - **Opcja B (bardziej „hybrydowo-ekologiczna")**: techniczny **Szmaragd / Petroleum Teal** (`#14B8A6` Dark / `#0F766E` Light) na tej samej neutralnej, ciepłej bazie.
2. **Typografia nagłówków na ekranie startowym i blogu**:
   - **Opcja A (Rekomendowana)**: czysty duet **`DM Sans` + `JetBrains Mono`** w całej aplikacji (maksymalna techniczna spójność i lekkość).
   - **Opcja B (bardziej edytorska jak Antimetal)**: dodanie szeryfu (np. `Newsreader` z pełnymi polskimi znakami) **wyłącznie** dla H1 na ekranie startowym i tytułów artykułów na blogu, przy zachowaniu `DM Sans + JetBrains Mono` w kokpicie.
3. **Przyciski udostępniania social media (Sekcja B)**:
   - Czy akceptujesz rekomendację `DEC-02`: **Web Share API (`Udostępnij`)** na mobile + **`Pobierz PNG`** + **`Kopiuj obraz`** na desktopie (zamiast osobnych przycisków FB/IG/Rolka/X/Email, które w przeglądarce nie załączą pliku PNG)?
   - Czy chcesz dodać w przyszłości (lub od razu) przełącznik formatu `4:5 Post (1080×1350)` vs `9:16 Rolka/Stories (1080×1920)`?
4. **Wykresy Fazy 2 (`YoY Ghost Overlay`, `Scatter + Trendline`, `Spotlight Multi-Line`)**:
   - Czy wdrażamy je w drugiej iteracji po ukończeniu rebrandingu + karty rocznej `MyAutoStats {rok}`, czy któreś z nich jest dla Ciebie priorytetem już w Fazie 1?
5. **Szablony `getdesign.md` (`manufacturing` i `coffee-shop`)**:
   - Ponieważ nie miałem bezpośredniego podglądu graficznego tych dwóch stron, czy chcesz przesłać po 1 zrzucie ekranu, jeśli jest tam konkretny detal typograficzny lub techniczny, który koniecznie mamy przenieść?
6. **Kolejność prac w Etapie 7**:
   - Czy wolisz najpierw wdrożyć **nową kartę roczną `MyAutoStats {rok}` (MUST HAVE)** już w nowym Design Systemie, a równolegle/zaraz potem odświeżyć wszystkie 4 zakładki i landing page — czy całość w jednej spójnej iteracji zgodnie z `IMPLEMENTATION_PLAN.md`?
