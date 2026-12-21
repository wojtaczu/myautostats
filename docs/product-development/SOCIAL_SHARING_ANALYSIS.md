# SOCIAL SHARING ANALYSIS — MyAutoStats (Sekcja 13)

Szczegółowa, krytyczna analiza 6 opcji udostępniania statystyk w mediach społecznościowych w kontekście **100% lokalnej aplikacji webowej z `CSP: connect-src 'none'`**.

---

## 1. Taksonomia mechanizmów udostępniania w przeglądarce

Zanim ocenimy każdą platformę, kluczowe jest rozróżnienie 5 zupełnie różnych mechanizmów:

| Mechanizm | Jak działa w MyAutoStats | Zgodny z `connect-src 'none'`? | Załącza lokalny PNG? |
|---|---|---|---|
| **A. Bezpośrednie udostępnianie pliku** (`Web Share API` — `navigator.share({ files })`) | Otwiera natywny arkusz udostępniania iOS/Android z wygenerowanym plikiem PNG. Użytkownik wybiera FB, IG, X, Mail itp. | **TAK** (100% lokalnie) | **TAK** |
| **B. Kopiowanie obrazu do schowka** (`ClipboardItem` `image/png`) | Kopiuje PNG w pamięci; użytkownik wkleja `Ctrl+V` / `Cmd+V` w oknie posta FB, X lub maila na desktopie. | **TAK** (100% lokalnie) | **TAK** (przez schowek) |
| **C. Generowanie grafiki pod format medium + pobranie** | Canvas rysuje kartę w docelowych proporcjach (np. `4:5` Feed lub `9:16` Stories/Reels) i pobiera lokalny PNG. | **TAK** (100% lokalnie) | **TAK** (plik na dysku/w galerii) |
| **D. Udostępnianie linku** (Web Intents: `sharer.php`, `twitter.com/intent/tweet`, `mailto:`) | Otwiera stronę platformy / klienta poczty z tekstem lub URL-em `myautostats.com`. | **TAK** (nawigacja `<a>`) | **NIE** (nigdy nie załącza lokalnego pliku PNG!) |
| **E. Automatyczna publikacja przez API platformy** | Aplikacja wysyła obraz na serwer i publikuje przez Graph API / X API w imieniu użytkownika. | **NIE** (wymaga backendu, OAuth, luzowania CSP i złamania obietnicy „zero serwera") | Tak (ale niszczy model prywatności) |

---

## 2. Szczegółowa analiza 6 opcji (7 pytań dla każdej)

### 2.1. Facebook Post (w tym grupy Facebooka)
1. **Bezpośrednio w przeglądarce?** Częściowo: **TAK na telefonie** przez natywny Web Share API (`navigator.share({ files })` → aplikacja Facebook → Post / Grupa). **NIE jako osobny przycisk „Opublikuj na FB" na desktopie** (`facebook.com/sharer/sharer.php` przyjmuje wyłącznie publiczny URL, nie plik PNG).
2. **Czy potrzebne API platformy?** Do auto-publikacji: Meta Graph API (i tak nie obsługuje publikacji do grup prywatnych od 2024 r. po wycofaniu Groups API). Do ręcznego udostępnienia przez Web Share: **NIE**.
3. **Logowanie użytkownika?** Przez API: tak (OAuth). Przez Web Share / pobranie: nie (użytkownik jest już zalogowany w aplikacji FB na telefonie).
4. **Czy potrzebny backend?** Przez API: tak (hostowanie obrazu + tokeny OAuth). Przez Web Share / pobranie: **NIE**.
5. **Wymagane formaty plików:** `PNG` lub `JPEG`, optymalnie `4:5` (`1080 × 1350 px`) — dokładnie taki jak nasza karta roczna.
6. **Ograniczenia techniczne i regulaminowe:** Meta wycofała Groups API (brak możliwości publikacji do grup z aplikacji zewnętrznych); silna kompresja JPEG wymaga płaskich kolorów i linii `≥ 2 px`.
7. **Najlepszy UX:** Na mobile: przycisk **`Udostępnij`** (Web Share API) → 2 tapnięcia i karta jest w grupie FB. Na desktopie: **`Pobierz PNG`** lub **`Kopiuj obraz`** (`Ctrl+V` w oknie posta).

### 2.2. Facebook Reel
1. **Bezpośrednio w przeglądarce?** **NIE** jako dedykowany link webowy (brak URL intentu dla FB Reels). Na smartfonie możliwy wyłącznie przepływ: Web Share API lub zapis do Galerii → dodanie jako Rolka w aplikacji Facebook.
2. **Czy potrzebne API platformy?** Do publikacji bezpośredniej: Meta Reels Publishing API (wymaga konta Strony/Creator, nie działa dla zwykłego profilu prywatnego!).
3. **Logowanie użytkownika?** Przez API: tak (OAuth + konto biznesowe/Strona).
4. **Czy potrzebny backend?** Przez API: tak (hosting pliku MP4 do pobrania przez serwery Meta).
5. **Wymagane formaty plików:** Pionowy `9:16` (`1080 × 1920 px`); dla prawdziwej Rolki docelowo **wideo MP4** (lub statyczny obraz `9:16` dodawany w edytorze Rolki w aplikacji FB).
6. **Ograniczenia techniczne i regulaminowe:** Przeglądarkowy eksport wideo MP4 wymagałby ciężkich bibliotek (np. FFmpeg.wasm ~25 MB lub MediaRecorder z niestabilnym wsparciem H.264/MP4 w Safari) — całkowite przeciwieństwo lekkiej aplikacji offline.
7. **Najlepszy UX:** **Nie dodawać przycisku „Facebook Reel"**. Zamiast tego opcjonalny wariant formatu grafiki **`9:16 (Relacja / Rolka)`** pobierany jako PNG lub udostępniany przez Web Share API.

### 2.3. Instagram Post
1. **Bezpośrednio w przeglądarce?** **NIE** na desktopie (Instagram nie ma webowego linku intentu z załącznikiem). Na telefonie: Web Share API przekazuje PNG do aplikacji Instagram (na Androidzie bezpośrednio do Feed/Stories; na iOS użytkownik częściej wybiera „Zapisz obrazek" z arkusza i otwiera IG).
2. **Czy potrzebne API platformy?** Do publikacji bezpośredniej: Instagram Graph API (działa **wyłącznie dla kont Business/Creator** podpiętych pod Stronę FB, nigdy dla kont osobistych!).
3. **Logowanie użytkownika?** Przez API: tak.
4. **Czy potrzebny backend?** Przez API: tak (Instagram pobiera obraz z publicznego URL-a HTTP!).
5. **Wymagane formaty plików:** `PNG` / `JPEG` `4:5` (`1080 × 1350 px`) — już spełnione przez kartę roczną.
6. **Ograniczenia techniczne i regulaminowe:** Zakaz publikacji przez API na prywatnych kontach; brak oficjalnego web intentu.
7. **Najlepszy UX:** Ten sam uniwersalny przepływ: **`Udostępnij`** (mobile) / **`Pobierz PNG`** (desktop).

### 2.4. Instagram Reel
1. **Bezpośrednio w przeglądarce?** **NIE** (identyczne ograniczenia jak FB Reel).
2. **Czy potrzebne API platformy?** Instagram Content Publishing API (tylko konta Business/Creator + publiczny URL pliku wideo).
3. **Logowanie użytkownika?** Przez API: tak.
4. **Czy potrzebny backend?** Przez API: tak.
5. **Wymagane formaty plików:** `9:16` (`1080 × 1920 px`), wideo MP4 lub obraz `9:16` importowany w aplikacji IG.
6. **Ograniczenia techniczne i regulaminowe:** Jak wyżej — brak API dla kont prywatnych, brak web intentu, duży narzut generowania MP4 w przeglądarce.
7. **Najlepszy UX:** **Nie dodawać osobnego przycisku „Instagram Reel"**; ewentualnie przełącznik proporcji **`4:5 Post` / `9:16 Relacja`** dla tej samej karty PNG.

### 2.5. Post na X (Twitter)
1. **Bezpośrednio w przeglądarce?** **Częściowo**: `https://x.com/intent/tweet?text=...` otwiera okno nowego posta z gotowym tekstem (np. krótkim podsumowaniem + `myautostats.com`), **ale NIE załącza pliku PNG**! Na telefonie pełny PNG załączy się przez Web Share API.
2. **Czy potrzebne API platformy?** Do publikacji z obrazem: X API v2 (płatny plan API + OAuth 2.0).
3. **Logowanie użytkownika?** Przez API: tak; przez web intent: użytkownik loguje się w X.
4. **Czy potrzebny backend?** Przez API: tak (klucze API + upload mediów).
5. **Wymagane formaty plików:** `PNG` `4:5` (`1080 × 1350`) lub `16:9` (`1200 × 675`) — X świetnie wyświetla `4:5` w pionie na telefonie.
6. **Ograniczenia techniczne i regulaminowe:** X API ma rygorystyczne limity i opłaty; web intent nie przyjmuje obrazów.
7. **Najlepszy UX:** Na mobile: **`Udostępnij`** (Web Share API z PNG). Na desktopie: **`Kopiuj obraz`** (wklejenie `Ctrl+V` w X) lub **`Pobierz PNG`**. Opcjonalny link „Otwórz X z gotowym opisem" ma sens tylko jako dodatek po skopiowaniu obrazu, inaczej użytkownik opublikuje sam tekst bez grafiki.

### 2.6. Wysyłka zrzutu ekranu przez e-mail
1. **Bezpośrednio w przeglądarce?** **NIE jako załącznik** w `mailto:` (protokół `mailto:` w HTML/przeglądarkach **nie obsługuje załączników plików** ze względów bezpieczeństwa). Na telefonie **TAK** przez Web Share API (wybór aplikacji Mail / Gmail z załączonym plikiem PNG).
2. **Czy potrzebne API platformy?** Do wysyłki z aplikacji bez klienta poczty: backend SMTP/Transactional Email (np. Resend/SendGrid) — co złamałoby zasadę „100% lokalnie, zero serwera".
3. **Logowanie użytkownika?** Nie (przy `mailto:` lub Web Share API).
4. **Czy potrzebny backend?** Do prawdziwego załącznika z WWW na desktopie: tak (niedopuszczalne ze względu na prywatność i `CSP: connect-src 'none'`).
5. **Wymagane formaty plików:** `PNG` (`1080 × 1350` lub istniejąca karta `1200 × 740`).
6. **Ograniczenia techniczne i regulaminowe:** Brak wsparcia załączników w `mailto:`; wysyłanie danych przez serwer podważyłoby zaufanie użytkowników do lokalności MyAutoStats.
7. **Najlepszy UX:** Na mobile: **`Udostępnij`** (Web Share API → Poczta/Gmail z załącznikiem PNG). Na desktopie: **`Kopiuj obraz`** (wklejenie `Ctrl+V` w treści maila w Gmail/Outlook/Apple Mail) + **`Pobierz PNG`**.

---

## 3. Podsumowanie: Rekomendowane MVP vs Opcje odłożone

### Rekomendowane MVP (100% lokalne, 0 backendu, 100% zgodne z CSP i obietnicą prywatności)
1. **`Pobierz PNG`** (`canvas.toBlob` → `<a download="myautostats-{rok}.png">` → `URL.revokeObjectURL`) — działa zawsze, na każdym urządzeniu i offline.
2. **`Udostępnij`** (`navigator.share({ files })` sprawdzane przez `navigator.canShare({ files })`, ukrywane gdy brak wsparcia) — na iOS i Androidzie jednym przyciskiem zastępuje wszystkie 6 platform (FB Post, FB Grupy, IG, X, Mail, WhatsApp, Messenger) z prawdziwym załącznikiem PNG.
3. **`Kopiuj obraz`** (`navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])`, ukrywany gdy brak wsparcia) — na desktopie pozwala jednym kliknięciem skopiować grafikę i wkleić ją `Ctrl+V` / `Cmd+V` prosto w poście na FB, X lub w e-mailu.

### Opcje warte rozważenia w Fazie 2 (po akceptacji)
1. **Przełącznik formatu w modalu karty rocznej**: `Post 4:5 (1080 × 1350)` / `Relacja 9:16 (1080 × 1920)` — bez backendu, daje natywną grafikę pod Stories i tło Rolki na FB/IG.
2. **Opcjonalny przycisk „Kopiuj gotowy opis posta"** — 2–3 zdania podsumowania bez danych osobowych do wklejenia obok obrazka na grupie FB lub X.

### Opcje zdecydowanie odrzucone / odłożone (`DEFERRED` po akceptacji)
- Osobne przyciski „Facebook Post / FB Rolka / IG Post / IG Rolka / E-mail" na desktopie (stwarzałyby fałszywą obietnicę automatycznego załączenia obrazka).
- Integracja z Meta Graph API / X API / serwerem wysyłki e-maili (wymaga backendu, OAuth, opłat API i niszczy kluczowy wyróżnik produktu: *100% lokalnie, zero serwera, `connect-src 'none'`*).
