# DEAD CODE REPORT — MyAutoStats

Klasyfikacja wszystkich wykrytych kandydatów z podziałem na 5 kategorii wymaganych w Sekcji 6 `MASTER PROMPT 03`. Elementy z Kategorii 1 zostały bezpiecznie usunięte i przetestowane w Partiach 1–2 na branchu `maintenance/code-cleanup`.

---

## Kategoria 1: Kod jednoznacznie nieużywany (`TESTED` — usunięty w Partiach 1–2)

### JavaScript
| Plik | Element | Dowód nieużywania | Status |
|---|---|---|---|
| `src/js/app.js` | `toggleSettingsMenu()`, `closeSettingsMenu()` + eksporty w `NS.app` + odwołania w `click` (`#settingsWrap`), `keydown` (`Escape`) i `openYearCardModal()` | Menu zębatki (`#settingsWrap`, `#settingsMenu`) zostało całkowicie usunięte z `src/index.html` na życzenie użytkownika. | `TESTED` |
| `src/js/app.js` | 4 wywołania `set('i-set-theme-lbl'...)`, `set('i-set-lang-lbl'...)`, `set('i-set-hints-lbl'...)`, `set('i-set-help-lbl'...)` w `applyI18nToDOM()` | Żadne z tych 4 ID nie istnieje w `src/index.html`. | `TESTED` |
| `src/js/i18n.js` | Klucze `setThemeLbl`, `setLangLbl`, `setHintsLbl` (PL i EN) | Używane wyłącznie przez powyższe usunięte ID menu zębatki. | `TESTED` |
| `src/js/i18n.js` | Klucze `pvFuel`, `pvEco`, `pvDist`, `pvTrips`, `pvTripsUnit`, `pvLiters`, `pvMonthly` (PL i EN) | Pozostałość po usuniętej dawno karcie podglądu na landing page'u (`0` wystąpień w HTML/JS/Python). | `TESTED` |
| `src/js/i18n.js` | Klucz `tripsUnit` (PL i EN) | Wszystkie wywołania zostały zastąpione dynamiczną odmianą `NS.utils.pluralTrips(n, lang)` (`0` wystąpień poza `i18n.js`). | `TESTED` |

### CSS
| Plik | Selektory / Zmienne | Dowód nieużywania | Status |
|---|---|---|---|
| `src/css/rebrand.css` | `.settings-wrap`, `.settings-menu`, `.settings-menu.open`, `.settings-row`, `.settings-item`, `.settings-divider` | `0` wystąpień w HTML/JS/Python po usunięciu menu zębatki. | `TESTED` |
| `src/css/rebrand.css` | Zduplikowany blok `.landing-mail, .help-mail-link` wewnątrz `@media (max-width: 768px)` (linie ~1112–1124) | Identyczny blok istnieje już globalnie w linii ~228. | `TESTED` |
| `src/css/components.css` | `.gring` (4 reguły) | Zastąpione przez SVG Arc Gauge (`.kpi-arc-svg`) w `overview.js` (`0` użyć w HTML/JS). | `TESTED` |
| `src/css/components.css` | `.landing-preview`, `.preview-*` oraz `.pv-*` (cały blok starego mockupu landing page'a + 2 reguły w `@media`) | Stary mockup podglądu na ekranie startowym (`0` użyć w HTML/JS/Python). | `TESTED` |
| `src/css/theme.css` | 14 zmiennych CSS: `--accent2`, `--cream`, `--cyn`, `--dk`, `--faint`, `--glass-inset`, `--gold-glow`, `--r-island`, `--r-lg`, `--r-md`, `--r-pill`, `--r-sm`, `--r-xs`, `--rdk` | `0` wywołań `var(--...)` w żadnym pliku CSS, JS ani HTML. | `TESTED` |

---

## Kategoria 2: Kod prawdopodobnie nieużywany (`SUSPECTED` — wymaga decyzji właściciela)

| Lokalizacja | Element | Uwagi | Status |
|---|---|---|---|
| Katalog główny | `roadlytics-1.png`, `roadlytics-2.png`, `roadlytics-3.png` | Stare zrzuty ekranu sprzed rebrandingu (nie używane przez `build.py`). | `SUSPECTED` |
| Katalog główny | `xxxsample_pełne_2024_2025.csv` | Wygląda na roboczą kopię `sample_pełne_2024_2025.csv`. | `SUSPECTED` |
| `src/js/core/year-card.js` | `yearCardPluralPlDzien` | Eksportowana i testowana w `tests/test_core.js`, w `yearCardDrawCanvas` użyto bezpośredniego `data.streakDays === 1 ? '1 dzień' : ...`. Zostawić (testy + spójność API). | `DEFERRED` |

---

## Kategoria 3: Kod wykorzystywany dynamicznie (NIE USUWAĆ!)

- Wszystkie funkcje wywoływane przez atrybuty `data-onclick` / `data-onchange` / `data-oninput` / `data-onfocus` / `data-onkeydown` w `src/index.html` i szablonach widoków (`Roadlytics.app.*`, `Roadlytics.views.*`).
- Klasy CSS dodawane dynamicznie w JS: `.open`, `.on`, `.active`, `.show`, `.over`, `.sorted`, `.is-peak`, `.hasdata`, `.hint-mode`, `.modal-open`, `.trip-row`, `.seg-row`, `.ft-line-anim`, `.ft-crosshair`, `.mbars-threshold`, `.yc-empty.show`.
- Atrybut `html[data-theme="dark"]` i `html[data-theme="light"]`, `data-articles-lang`, `data-pl-only`, `data-blog-link`, `data-priv-link`.

---

## Kategoria 4: Kod wykorzystywany w trybach specjalnych (NIE USUWAĆ!)

- **Tryb Demo**: `buildDemoCSV()`, `loadDemoData()`, `#demo-badge`.
- **Tryb Debug karty rocznej**: `yearCardMaybeDebugLog()` (`?cardDebug=1`).
- **Tryb offline single-file (`dist/myautostats.html`)**: znaczniki `<!-- BUILD:CSS -->`, `<!-- BUILD:JS -->`, `<!-- BUILD:SEO_HEAD -->`, `<!-- BUILD:TOP_BLOG_LINK -->`, `<!-- BUILD:ARTICLES_PREVIEW -->`, `<!-- BUILD:FOOTER_SITE_LINKS -->`.
- **Tryb druku (`@media print` i `.no-print`)**: eksport PDF przez `window.print()`.
- **Fallback w pamięci RAM (`memoryFallback`)** w `src/js/storage/db.js`: używany w trybie incognito bez dostępu do IndexedDB.

---

## Kategoria 5: Kod przydatny dla przyszłego rozwoju (NIE USUWAĆ!)

- `YEAR_CARD_CONFIG` i wszystkie funkcje `yearCard*` w `src/js/core/year-card.js` (kalibracja progów archetypów).
- `NS.merge.compareFiles` i `compareTwoDiskFiles` (porównywarka plików).
- `NS.utils.maskFileName` i `sanitizeAddressForGoogleMaps` (prywatność i oczyszczanie adresów HERE Maps).
- `tests/test_core.js` — cały zestaw 159 testów jednostkowych.
