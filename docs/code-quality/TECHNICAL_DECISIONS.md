# TECHNICAL DECISIONS — Codebase Cleanup & Refactoring

| ID | Decyzja | Status | Uzasadnienie |
|---|---|---|---|
| `CQ-01` | Nie scalać siłowo `components.css` (3 518 linii) i `rebrand.css` w jeden przepisany plik. | `DEFERRED` | Masowe przepisywanie 3 500 linii CSS dla zaoszczędzenia kilkunastu KB niesie wysokie ryzyko regresji w widoku druku (`@media print`), modalu pomocy, porównywarce i podstronach bloga. Zamiast tego usuwamy wyłącznie jednoznacznie martwe bloki (`.pv-*`, `.gring`, `.settings-*`, duplikat `.landing-mail`). |
| `CQ-02` | Nie zmieniać algorytmu serii dni w `stats.js:313` bez osobnej zgody właściciela. | `DEFERRED` | Sekcja 10 zabrania zmiany algorytmów statystyk bez wyraźnej akceptacji. `year-card.js` już używa `Date.UTC` dla 100% odporności na DST. |
| `CQ-03` | Zachować rozdzielenie helperów Canvas między `export.js` (`drawSummaryCard`) a `year-card.js` (`yearCardDrawCanvas`). | `DEFERRED` | Oba moduły działają niezależnie i są objęte osobnymi testami jednostkowymi; brak korzyści z tworzenia sztucznej wspólnej warstwy abstrakcji. |
| `CQ-04` | Zachować `yearCardPluralPlDzien` w `year-card.js`. | `DEFERRED` | Jest częścią publicznego API `NS.yearCard` i jest bezpośrednio pokryta testem jednostkowym w `tests/test_core.js`. |
| `CQ-05` | Nie usuwać plików roboczych (`roadlytics-*.png`, `xxxsample_*.csv`) z katalogu głównego bez wyraźnej decyzji użytkownika. | `DEFERRED` | Nie są włączane do `dist/`, a mogą służyć użytkownikowi jako archiwum testowe. |
