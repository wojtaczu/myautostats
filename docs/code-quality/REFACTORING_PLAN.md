# REFACTORING PLAN — MyAutoStats

Plan bezpiecznej refaktoryzacji podzielony na małe, niezależnie testowalne partie z priorytetami, oceną ryzyka regresji i złożonością. **Realizacja rozpocznie się dopiero po Twojej akceptacji (Etap 3).**

---

## Partia 0 — Przygotowanie kontroli wersji (opcjonalnie, rekomendowane)
- **Zakres**: inicjalizacja `git init`, commit stanu bazowego oraz utworzenie brancha `maintenance/code-cleanup` (obecnie w katalogu nie ma `.git`).
- **Priorytet**: `HIGH`
- **Ryzyko regresji**: Brak (nie zmienia plików aplikacji).
- **Złożoność**: Niska.

---

## Partia 1 — Usunięcie martwego kodu JS i osieroconych kluczy i18n (`AUD-01`, `AUD-02`, `AUD-05`)
- **Zakres**:
  1. `src/js/app.js`: usunięcie nieużywanych funkcji `toggleSettingsMenu`, `closeSettingsMenu`, ich eksportów z `NS.app`, sprawdzeń `#settingsWrap` w listenerach `click`/`keydown` oraz 4 martwych wywołań `set('i-set-*')` w `applyI18nToDOM()`.
  2. `src/js/i18n.js`: usunięcie 3 osieroconych kluczy ustawień (`setThemeLbl`, `setLangLbl`, `setHintsLbl`), 7 starych kluczy nieistniejącego podglądu (`pvFuel`, `pvEco`, `pvDist`, `pvTrips`, `pvTripsUnit`, `pvLiters`, `pvMonthly`) oraz zastąpionego `tripsUnit` (PL i EN).
- **Priorytet**: `HIGH`
- **Ryzyko regresji**: Bardzo niskie (0 użyć potwierdzonych w całym repozytorium).
- **Złożoność**: Niska.
- **Weryfikacja po partii**: `jsc tests/test_core.js` + `python3 build.py`.

---

## Partia 2 — Usunięcie potwierdzonego martwego CSS i nieużywanych zmiennych (`AUD-03`, `AUD-04`, `AUD-06`)
- **Zakres**:
  1. `src/css/rebrand.css`: usunięcie 11 martwych reguł `.settings-*` oraz zduplikowanego bloku `.landing-mail, .help-mail-link` w `@media (max-width: 768px)`.
  2. `src/css/components.css`: usunięcie 4 martwych reguł `.gring` oraz 19 martwych reguł `.landing-preview` / `.pv-*`.
  3. `src/css/theme.css`: usunięcie 14 nieużywanych zmiennych CSS (`--accent2`, `--cream`, `--cyn`, `--dk`, `--faint`, `--glass-inset`, `--gold-glow`, `--r-island`, `--r-lg`, `--r-md`, `--r-pill`, `--r-sm`, `--r-xs`, `--rdk`).
- **Priorytet**: `MEDIUM`
- **Ryzyko regresji**: Niskie (potwierdzone `0` użyć w HTML/JS/Python; nie dotykamy żadnych klas dynamicznych ani `@media print`).
- **Złożoność**: Niska.
- **Weryfikacja po partii**: `python3 build.py`, porównanie rozmiaru `dist/assets/style.css` przed i po.

---

## Partia 3 — Lekkie uproszczenie duplikacji w widokach (opcjonalna — `AUD-08`)
- **Zakres**:
  - Wydzielenie prostego helpera `NS.stats.summarizeSubset(trips)` zwracającego `{ count, totalDist, totalLiters, weightedFuel, totalDriveMs }` i użycie go w pasku podsumowania `src/js/views/trips.js` oraz panelu drill-down `src/js/views/analytics.js` (bez zmiany jakiegokolwiek wzoru obliczeniowego!).
- **Priorytet**: `LOW`
- **Ryzyko regresji**: Bardzo niskie.
- **Złożoność**: Niska.

---

## Elementy odłożone / celowo pozostawione bez zmian (`DEFERRED`)
- **`AUD-09`** (`stats.js:313` seria dni): pozostawione bez zmian do czasu osobnej zgody (zasada niezmieniania algorytmów statystyk bez akceptacji).
- **`AUD-10`** (pliki `roadlytics-*.png`, `xxxsample_*.csv` w katalogu głównym): pozostawione nietknięte — to pliki robocze właściciela.
- **Masowe scalanie `components.css` + `rebrand.css`** (`AUD-07`): odłożone, ponieważ pełne przepisywanie 3 500 linii `components.css` niesie nieproporcjonalnie wysokie ryzyko wizualnych regresji na podstronach i w `@media print`, podczas gdy obecny rozmiar zminifikowanego `style.css` jest już bardzo lekki.
