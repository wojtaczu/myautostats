# DEPENDENCY AUDIT — MyAutoStats

## 1. Zależności runtime (aplikacja klienta)

| Zależność | Typ | Źródło | Rozmiar | Ocena i status |
|---|---|---|---|---|
| **Brak bibliotek JS** (0 zależności npm/CDN) | Runtime JS | 100% własny Vanilla JS | 0 KB zewn. | **Optymalny stan** — nie dodawać frameworków ani bibliotek wykresów. |
| **Google Fonts** (`Noto Serif`, `Geist`, `Geist Mono`) | Typografia CSS | `fonts.googleapis.com` / `fonts.gstatic.com` | ~45–70 KB (WOFF2, ładowane asynchronicznie z fallbackiem systemowym) | `APPROVED` — działa z pełnymi polskimi znakami, bezpieczny fallback offline. |

## 2. Zależności opcjonalne (wyłącznie na serwerze WWW via `site_config.json`)

| Usługa | Konfiguracja | Obecność w wersji offline (`myautostats.html`) | Uwagi |
|---|---|---|---|
| **Umami Analytics** (`cloud.umami.is`) | `site_config.json:umamiWebsiteId` | Brak (wykluczone) | Lekka analityka odwiedzin stron; nie otrzymuje danych CSV. |
| **Google Tag Manager** (`GTM-MB9KRK4Z`) | `site_config.json:gtmId` | Brak (wykluczone) | Zarządzane przez właściciela serwisu. |
| **Google AdSense** (`ca-pub-6500847782092181`) | `site_config.json:adsenseClientId` | Brak (wykluczone) | Monetyzacja podstron redakcyjnych/bloga. |

## 3. Narzędzia budowania i testów (lokalne deweloperskie)

| Narzędzie | Wersja w środowisku | Użycie | Status |
|---|---|---|---|
| **Python 3** (`/usr/bin/python3`) | Standard Library only (zero `pip`!) | `build.py` (minifikacja CSS/JS, generowanie SEO/bloga/single-file) | `APPROVED` |
| **JavaScriptCore (`jsc`)** | Wbudowany w macOS | Uruchamianie `tests/test_core.js` (159 testów w < 0.3 s) | `APPROVED` |

## 4. Werdykt

Repozytorium ma **wzorcowy, zerowy profil zależności** — nie ma żadnych zbędnych, przestarzałych ani powielonych bibliotek do usuwania lub aktualizowania.
