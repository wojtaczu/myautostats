(function (root) {
  'use strict';

  const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});

  function getLang() {
    const htmlLang = (document.documentElement && document.documentElement.lang) || 'pl';
    return htmlLang.toLowerCase().startsWith('en') ? 'en' : 'pl';
  }

  function buildFullYearDemoTrips() {
    const lines = ['Wyjazd;Data wyjazdu;Cel;Data przyjazdu;Dystans (km);Średnie zużycie paliwa (l/100 km);Kategoria'];
    const pad = n => String(n).padStart(2, '0');
    const year = 2026;
    const seasonalFuel = [5.65, 5.48, 5.05, 4.72, 4.46, 4.28, 4.22, 4.31, 4.58, 4.88, 5.26, 5.58];
    const routes = [
      { from: 'Marszałkowska 10, Warszawa', to: 'Puławska 145, Warszawa', d: 14.4, mins: 26, fDelta: 0.15, h: 8 },
      { from: 'Puławska 145, Warszawa', to: 'Marszałkowska 10, Warszawa', d: 14.8, mins: 29, fDelta: 0.25, h: 17 },
      { from: 'Marszałkowska 10, Warszawa', to: 'Al. Jerozolimskie 179, Warszawa', d: 9.2, mins: 19, fDelta: 0.45, h: 12 },
      { from: 'Marszałkowska 10, Warszawa', to: 'Rynek 1, Kazimierz Dolny', d: 142.6, mins: 118, fDelta: -0.35, h: 9 },
      { from: 'Marszałkowska 10, Warszawa', to: 'Długa 28, Gdańsk', d: 338.4, mins: 224, fDelta: 0.55, h: 7 },
      { from: 'Marszałkowska 10, Warszawa', to: 'Krupówki 12, Zakopane', d: 396.2, mins: 278, fDelta: 0.40, h: 6 }
    ];

    for (let m = 0; m < 12; m++) {
      const daysInMo = new Date(year, m + 1, 0).getDate();
      const baseFuel = seasonalFuel[m];
      for (let day = 1; day <= daysInMo; day++) {
        // Create realistic driving days including a 14-day streak in July
        const inStreak = m === 6 && day >= 4 && day <= 17;
        if (!inStreak && (day + m) % 3 === 0) continue;

        const dtObj = new Date(year, m, day);
        const dow = dtObj.getDay();
        const isWeekend = dow === 0 || dow === 6;

        let chosen = [];
        if (m === 7 && day === 15) {
          chosen = [routes[5]]; // Long summer trip (longest trip record)
        } else if (m === 5 && day === 12) {
          chosen = [{ from: 'Marszałkowska 10, Warszawa', to: 'Rynek 1, Pułtusk', d: 64.2, mins: 68, fDelta: -0.92, h: 10 }]; // Eco record
        } else if (m === 3 && day === 9) {
          chosen = [{ from: 'Marszałkowska 10, Warszawa', to: 'Świętokrzyska 20, Warszawa', d: 0.85, mins: 4, fDelta: 2.1, h: 11, exact: true }]; // Shortest trip record
        } else if (isWeekend && day % 2 === 0) {
          chosen = [routes[3]];
        } else if (isWeekend) {
          chosen = [routes[2]];
        } else {
          chosen = [routes[0], routes[1]];
        }

        chosen.forEach((r, idx) => {
          const hh = r.h + (idx === 1 ? 0 : (day % 2));
          const mm = (day * 7 + m * 5) % 45;
          const start = new Date(year, m, day, hh, mm, 0);
          const end = new Date(start.getTime() + r.mins * 60000);
          const dist = r.exact ? r.d : Math.max(2.1, r.d + ((day % 5) - 2) * 0.35);
          const fuel = Math.max(3.2, baseFuel + r.fDelta + ((day % 4) - 1.5) * 0.12);
          const fmt = d => {
            const offMin = -d.getTimezoneOffset();
            const sign = offMin >= 0 ? '+' : '-';
            const absMin = Math.abs(offMin);
            const tz = `${sign}${pad(Math.floor(absMin / 60))}:${pad(absMin % 60)}`;
            return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00${tz}`;
          };
          lines.push(
            `"${r.from}";"${fmt(start)}";"${r.to}";"${fmt(end)}";"${dist.toFixed(2).replace('.', ',')}";"${fuel.toFixed(2).replace('.', ',')}";"Prywatne"`
          );
        });
      }
    }

    const parsed = NS.csvParser.parseToyotaCSV(lines.join('\n'), 'demo_wrapped_2026.csv');
    return NS.stitch.stitchTrips(parsed.trips, { enabled: true, maxGapMinutes: 10, requireSameArea: true }).trips;
  }

  function initWrappedPage() {
    const canvas = document.getElementById('wrapped-canvas');
    if (!canvas || !NS.yearCard || !NS.csvParser) return;

    const REAUTO_THEME_KEY = 'myautostats_reauto_theme';
    const REAUTO_DARK_THEME_KEY = 'myautostats_reauto_dark_theme';

    function isValidTheme(t) {
      return t === 'wrapped' || t === 'dark' || t === 'porsche' || t === 'light';
    }

    let savedTheme = null;
    let savedDarkTheme = null;
    try {
      savedTheme = localStorage.getItem(REAUTO_THEME_KEY);
      savedDarkTheme = localStorage.getItem(REAUTO_DARK_THEME_KEY);
    } catch (_) {}
    const initialDarkTheme = (savedDarkTheme && savedDarkTheme !== 'light' && isValidTheme(savedDarkTheme))
      ? savedDarkTheme
      : 'wrapped';
    const initialTheme = isValidTheme(savedTheme) ? savedTheme : initialDarkTheme;

    const lang = getLang();
    const isEn = lang === 'en';
    const state = {
      isDemo: true,
      hasSavedFiles: false,
      fileCount: 0,
      trips: buildFullYearDemoTrips(),
      preset: 'year',
      theme: initialTheme,
      lastDarkTheme: initialTheme !== 'light' ? initialTheme : initialDarkTheme,
      layout: 'telemetry',
      stripMetric: 'liters',
      aspect: 'feed',
      cardData: null
    };

    const statusEl = document.getElementById('wrapped-status');
    const errEl = document.getElementById('wrapped-err');
    const dropz = document.getElementById('wrapped-dropz');
    const finput = document.getElementById('wrapped-finput');
    const btnDemo = document.getElementById('wrapped-btn-demo');
    const btnClear = document.getElementById('wrapped-btn-clear');
    const btnDownload = document.getElementById('wrapped-btn-download');
    const btnCopy = document.getElementById('wrapped-btn-copy');
    const btnShare = document.getElementById('wrapped-btn-share');
    const btnCaption = document.getElementById('wrapped-btn-caption');
    const toastEl = document.getElementById('wrapped-toast');

    let toastTimer = null;
    function showToast(msg) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
    }

    function setError(msg) {
      if (!errEl) return;
      if (!msg) {
        errEl.style.display = 'none';
        errEl.textContent = '';
      } else {
        errEl.style.display = 'block';
        errEl.textContent = msg;
      }
    }

    function updateStatus() {
      if (btnClear) {
        btnClear.style.display = (!state.isDemo || state.hasSavedFiles) ? 'inline-flex' : 'none';
      }
      if (!statusEl) return;
      if (state.isDemo) {
        statusEl.textContent = isEn
          ? 'Live Demo Preview · Upload your CSV to generate your personal [re:auto] card'
          : 'Podgląd Demo · Wgraj swój plik CSV, aby wygenerować własną kartę [re:auto]';
        statusEl.dataset.mode = 'demo';
      } else {
        const n = state.trips.length;
        statusEl.textContent = isEn
          ? `Your CSV data loaded (${state.fileCount} file${state.fileCount === 1 ? '' : 's'} · ${n} trips · 100% local)`
          : `Twoje dane CSV (${state.fileCount} ${state.fileCount === 1 ? 'plik' : 'pliki'} · ${n} tras · 100% lokalnie)`;
        statusEl.dataset.mode = 'user';
      }
    }

    function syncPresetPills() {
      document.querySelectorAll('[data-wrapped-preset]').forEach(b => {
        b.classList.toggle('on', b.dataset.wrappedPreset === state.preset);
      });
    }

    function syncThemePills() {
      document.querySelectorAll('[data-wrapped-theme]').forEach(b => {
        b.classList.toggle('on', b.dataset.wrappedTheme === state.theme);
      });
    }

    function syncHtmlTheme() {
      if (!document.documentElement) return;
      document.documentElement.setAttribute('data-theme', state.theme === 'light' ? 'light' : 'dark');
    }

    function saveReautoTheme() {
      try {
        localStorage.setItem(REAUTO_THEME_KEY, state.theme);
        localStorage.setItem(REAUTO_DARK_THEME_KEY, state.lastDarkTheme);
      } catch (_) {}
    }

    function setCardTheme(nextTheme, opts) {
      const options = opts || {};
      const resolved = isValidTheme(nextTheme) ? nextTheme : 'wrapped';
      if (resolved !== 'light') {
        state.lastDarkTheme = resolved;
      }
      state.theme = resolved;
      syncThemePills();
      syncHtmlTheme();
      if (options.persist !== false) {
        saveReautoTheme();
      }
      if (options.render !== false) {
        return render();
      }
      return Promise.resolve(true);
    }

    function scrollToGeneratedCard() {
      const target = document.querySelector('.wrapped-canvas-frame') || canvas;
      if (target && typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (target && target.classList) {
        target.classList.remove('just-generated');
        void target.offsetWidth;
        target.classList.add('just-generated');
        setTimeout(() => target.classList.remove('just-generated'), 1200);
      }
    }

    function syncPageAtmosphere(activeKey) {
      if (!document.body || !document.body.dataset) return;
      document.body.dataset.cardTheme = state.theme || 'wrapped';
      document.body.dataset.activeArch = activeKey || 'weekend';
      const stripGroup = document.getElementById('wrapped-strip-group');
      if (stripGroup) {
        stripGroup.style.display = state.layout === 'telemetry' ? '' : 'none';
      }
    }

    function syncActiveArchetype(data) {
      const idMap = {
        night_owl: 'night',
        weekend_explorer: 'weekend',
        early_bird: 'early',
        urban_sprinter: 'urban',
        highway_cruiser: 'highway',
        daily_rhythm: 'daily'
      };
      const rawId = data && data.archetype ? data.archetype.id : '';
      const activeKey = idMap[rawId] || '';
      const label = data && data.archetype ? data.archetype.label : '';
      document.querySelectorAll('.wrapped-arch-card[data-arch]').forEach(card => {
        card.classList.toggle('is-active', Boolean(activeKey && card.dataset.arch === activeKey));
      });
      syncPageAtmosphere(activeKey);
      const liveEl = document.getElementById('wrapped-live-arch');
      if (liveEl) {
        if (label) {
          liveEl.textContent = label;
          liveEl.style.display = 'inline-block';
        } else {
          liveEl.textContent = '';
          liveEl.style.display = 'none';
        }
      }
    }

    function syncUnitPills() {
      const u = NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km' };
      document.querySelectorAll('[data-wrapped-fuel-unit]').forEach(b => {
        b.classList.toggle('on', b.dataset.wrappedFuelUnit === u.fuelUnit);
      });
      document.querySelectorAll('[data-wrapped-dist-unit]').forEach(b => {
        b.classList.toggle('on', b.dataset.wrappedDistUnit === u.distUnit);
      });
      const kmMetricBtn = document.querySelector('[data-wrapped-metric="km"]');
      if (kmMetricBtn) {
        kmMetricBtn.textContent = u.distUnit === 'mi'
          ? (isEn ? 'Distance (mi)' : 'Dystans (mi)')
          : (isEn ? 'Distance (km)' : 'Dystans (km)');
      }
      const litMetricBtn = document.querySelector('[data-wrapped-metric="liters"]');
      if (litMetricBtn) {
        const isGal = u.fuelUnit === 'mpg_uk' || u.fuelUnit === 'mpg_us';
        litMetricBtn.textContent = isGal
          ? (isEn ? 'Burned (gal)' : 'Spalone (gal)')
          : (isEn ? 'Burned (L)' : 'Spalone (L)');
      }
    }

    function updateSupportStrip(data) {
      const stripEl = document.getElementById('wrapped-support-strip');
      const txtEl = document.getElementById('wrapped-support-text');
      const btnTxtEl = document.getElementById('wrapped-support-btn-txt');
      if (!txtEl) return;
      if (!state.isDemo && data && data.eligible) {
        const u = NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km' };
        const dLbl = NS.utils && NS.utils.distUnitLabel ? NS.utils.distUnitLabel(u.distUnit) : 'km';
        const fmtInt = n => Math.round(n).toLocaleString(isEn ? 'en-US' : 'pl-PL').replace(/\s/g, '\u00A0');
        const distVal = NS.utils && NS.utils.convertDist ? NS.utils.convertDist(data.totalDist || 0, u.distUnit) : (data.totalDist || 0);
        const distStr = fmtInt(distVal);
        const count = data.tripCount || 0;
        const tripsWord = NS.utils && NS.utils.pluralTrips ? NS.utils.pluralTrips(count, lang) : (isEn ? (count === 1 ? 'trip' : 'trips') : 'przejazdów');
        const tripsStr = `${fmtInt(count)}\u00A0${tripsWord}`;
        txtEl.textContent = isEn
          ? `Your [re:auto] card crunched ${distStr}\u00A0${dLbl} and ${tripsStr} — buy a coffee.`
          : `Policzyliśmy Ci ${distStr}\u00A0${dLbl} i ${tripsStr} na karcie [re:auto] — postaw kawę.`;
        if (btnTxtEl) btnTxtEl.textContent = isEn ? 'Buy a coffee' : 'Postaw kawę';
        if (stripEl) stripEl.classList.add('is-personal');
      } else {
        txtEl.textContent = isEn
          ? 'Like your card? Upload your CSV — MyAutoStats is 100% free.'
          : 'Podoba Ci się karta? Wgraj swój CSV — projekt jest w 100% darmowy.';
        if (btnTxtEl) btnTxtEl.textContent = isEn ? 'Support project · buy a coffee' : 'Wesprzyj projekt · postaw kawę';
        if (stripEl) stripEl.classList.remove('is-personal', 'is-highlight');
      }
    }

    async function render(options) {
      const opts = options || {};
      setError('');
      syncUnitPills();
      let filtered = NS.yearCard.yearCardFilterByRange(state.trips, state.preset, { hideShortMoves: false });
      let data = NS.yearCard.yearCardComputeData(filtered, state.preset, lang);

      // If uploading/restoring user data and 'year' has < 30 trips, auto-try '12m' so card generates cleanly
      if (opts.autoFallback && (!data || !data.eligible) && state.preset === 'year') {
        const altFiltered = NS.yearCard.yearCardFilterByRange(state.trips, '12m', { hideShortMoves: false });
        const altData = NS.yearCard.yearCardComputeData(altFiltered, '12m', lang);
        if (altData && altData.eligible) {
          state.preset = '12m';
          syncPresetPills();
          filtered = altFiltered;
          data = altData;
        }
      }

      state.cardData = data;
      updateStatus();
      updateSupportStrip(data);
      syncActiveArchetype(data && data.eligible ? data : null);

      if (!data || !data.eligible) {
        const count = data ? data.tripCount : 0;
        const dist = data ? Math.round(data.totalDist || 0) : 0;
        if (!state.isDemo && canvas && canvas.getContext) {
          const ctx = canvas.getContext('2d');
          if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
        setError(
          isEn
            ? `Not enough trips in this range (${count} trips, ${dist} km). At least 30 trips and 200 km are required to build a [re:auto] card.`
            : `Za mało danych w wybranym zakresie (${count} tras, ${dist} km). Do wygenerowania karty [re:auto] potrzeba min. 30 tras i 200 km.`
        );
        if (opts.scrollOnDone && errEl && typeof errEl.scrollIntoView === 'function') {
          errEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return false;
      }

      if (state.aspect === 'story') {
        const off = document.createElement('canvas');
        off.width = 1080;
        off.height = 1350;
        await NS.yearCard.yearCardDrawCanvas(off, data, state.theme, state.layout, {
          isDemo: state.isDemo,
          stripMetric: state.stripMetric,
          units: NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : undefined
        });
        canvas.width = 1080;
        canvas.height = 1920;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const isLightCard = state.theme === 'light';
          const isWrappedCard = state.theme === 'wrapped';
          if (isWrappedCard) {
            const g = ctx.createLinearGradient(0, 0, 1080, 1920);
            g.addColorStop(0, '#0b071d');
            g.addColorStop(0.55, '#180d36');
            g.addColorStop(1, '#0d1a2e');
            ctx.fillStyle = g;
          } else {
            ctx.fillStyle = isLightCard ? '#EAE8E1' : '#0B0F14';
          }
          ctx.fillRect(0, 0, 1080, 1920);

          const fgMain = isLightCard ? '#1C1917' : '#F5F5F4';
          const fgSub = isLightCard ? '#57534E' : '#A8A29E';
          const accentCol = isWrappedCard ? '#FF4D7D' : '#C84B28';
          const mono = '"JetBrains Mono", ui-monospace, monospace';
          const sans = '"IBM Plex Sans", system-ui, sans-serif';

          // Top safe-zone header (below IG/TikTok top UI)
          ctx.textAlign = 'center';
          ctx.font = `700 24px ${mono}`;
          ctx.fillStyle = accentCol;
          ctx.fillText(isEn ? '[RE:AUTO] · MY YEAR IN DRIVING' : '[RE:AUTO] · MÓJ ROK ZA KIEROWNICĄ', 540, 212);

          // Centered 4:5 card scaled neatly into Story frame
          const cardW = 940;
          const cardH = Math.round(cardW * (1350 / 1080)); // 1175
          const cardX = Math.round((1080 - cardW) / 2); // 70
          const cardY = 252;
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(cardX, cardY, cardW, cardH, 28);
          ctx.clip();
          ctx.drawImage(off, cardX, cardY, cardW, cardH);
          ctx.restore();
          ctx.strokeStyle = isLightCard ? 'rgba(28,25,23,0.16)' : 'rgba(255,255,255,0.16)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(cardX, cardY, cardW, cardH, 28);
          ctx.stroke();

          // Bottom safe-zone CTA (above IG/TikTok reply bar)
          ctx.font = `700 32px ${mono}`;
          ctx.fillStyle = fgMain;
          ctx.fillText(isEn ? 'myautostats.com/en/re-auto' : 'myautostats.com/pl/re-auto', 540, 1510);
          ctx.font = `500 22px ${sans}`;
          ctx.fillStyle = fgSub;
          ctx.fillText(
            isEn ? 'Generate yours from CSV · 100% local in browser' : 'Wygeneruj swoją kartę z CSV · 100% lokalnie',
            540,
            1554
          );
          ctx.textAlign = 'left';
        }
      } else {
        canvas.width = 1080;
        canvas.height = 1350;
        await NS.yearCard.yearCardDrawCanvas(canvas, data, state.theme, state.layout, {
          isDemo: state.isDemo,
          stripMetric: state.stripMetric,
          units: NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : undefined
        });
      }
      if (opts.scrollOnDone) scrollToGeneratedCard();
      return true;
    }

    function trackEvent(name, data) {
      try {
        if (typeof window !== 'undefined' && Array.isArray(window.dataLayer)) {
          window.dataLayer.push(Object.assign({ event: name }, data && typeof data === 'object' ? data : {}));
        }
      } catch (_) {}
    }

    async function handleFiles(fileList) {
      const files = Array.from(fileList || []).filter(f => f && f.name.toLowerCase().endsWith('.csv'));
      if (!files.length) {
        trackEvent('csv_upload_err', { source: 're-auto', reason: 'not_csv' });
        setError(isEn ? 'Please select one or more .csv files.' : 'Wybierz jeden lub kilka plików .csv.');
        return;
      }
      try {
        const existingSaved = (NS.db && typeof NS.db.getAllFiles === 'function') ? (await NS.db.getAllFiles()) : [];
        const byId = new Map();
        const brandsSet = new Set();
        for (const rec of existingSaved) {
          if (!rec || !rec.rawText) continue;
          const parsedSaved = NS.csvParser.parseCSV(rec.rawText, rec.name);
          if (parsedSaved.trips.length) {
            brandsSet.add(parsedSaved.brand || 'unknown');
            byId.set(rec.id, { id: rec.id, name: rec.name, size: rec.size, addedAt: rec.addedAt, rawText: rec.rawText, trips: parsedSaved.trips });
          }
        }
        let addedAny = false;
        for (let i = 0; i < files.length; i++) {
          const f = files[i];
          const text = await f.text();
          const parsed = NS.csvParser.parseCSV(text, f.name);
          if (parsed.trips.length) {
            addedAny = true;
            brandsSet.add(parsed.brand || 'unknown');
            const match = existingSaved.find(rec => rec.name === f.name && rec.size === f.size);
            const id = match ? match.id : `${Date.now()}_${i}_${Math.random().toString(36).slice(2, 7)}`;
            const rec = { id, name: f.name, size: f.size, addedAt: Date.now(), rawText: text, trips: parsed.trips };
            byId.set(id, rec);
            if (NS.db && typeof NS.db.saveFile === 'function') {
              await NS.db.saveFile({ id: rec.id, name: rec.name, size: rec.size, addedAt: rec.addedAt, rawText: rec.rawText });
            }
          }
        }
        if (!addedAny) {
          trackEvent('csv_upload_err', { source: 're-auto', reason: 'no_trips' });
          setError(
            isEn
              ? 'No valid trip rows found in the selected CSV. Supported formats: MyToyota, Lexus Link+, and Volvo Cars (or email us a sample from another brand).'
              : 'Nie znaleziono poprawnych wierszy przejazdów w wybranym CSV. Obsługiwane formaty: MyToyota, Lexus Link+ oraz Volvo Cars (albo podeślij plik z innej marki na info@myautostats.com).'
          );
          if (errEl && typeof errEl.scrollIntoView === 'function') {
            errEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
          return;
        }
        const records = Array.from(byId.values());
        const merged = NS.merge.mergeFileRecords(records);
        const settings = (NS.db && typeof NS.db.getSettings === 'function') ? await NS.db.getSettings() : {};
        const stitchOpts = Object.assign({ enabled: true, maxGapMinutes: 10, requireSameArea: true }, settings.stitchOptions || {});
        const stitched = NS.stitch.stitchTrips(merged.trips, stitchOpts);
        state.isDemo = false;
        state.hasSavedFiles = true;
        state.fileCount = records.length;
        state.trips = stitched.trips;
        const ok = await render({ autoFallback: true, scrollOnDone: true });
        if (ok) {
          const bLabel = brandsSet.size === 1 ? Array.from(brandsSet)[0] : 'mixed';
          trackEvent('csv_upload_ok', { source: 're-auto', brand: bLabel, files: records.length });
          showToast(isEn ? 'Your [re:auto] card is ready!' : 'Twoja karta [re:auto] jest gotowa!');
        }
      } catch (e) {
        trackEvent('csv_upload_err', { source: 're-auto', reason: 'read_error' });
        setError(isEn ? `Could not read CSV file: ${e.message}` : `Nie udało się odczytać pliku CSV: ${e.message}`);
      } finally {
        if (finput) finput.value = '';
      }
    }

    if (finput) {
      finput.addEventListener('change', e => {
        if (e.target.files && e.target.files.length) handleFiles(e.target.files);
      });
    }

    if (dropz) {
      dropz.addEventListener('click', e => {
        if (e.target && e.target.closest && e.target.closest('label, button, input, a')) return;
        if (finput) finput.click();
      });
      ['dragenter', 'dragover'].forEach(ev => {
        dropz.addEventListener(ev, e => {
          e.preventDefault();
          dropz.classList.add('ov');
        });
      });
      ['dragleave', 'drop'].forEach(ev => {
        dropz.addEventListener(ev, e => {
          e.preventDefault();
          dropz.classList.remove('ov');
        });
      });
      dropz.addEventListener('drop', e => {
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
          handleFiles(e.dataTransfer.files);
        }
      });
    }

    // Also allow dropping a CSV file anywhere on the [re:auto] page
    document.addEventListener('dragover', e => {
      if (e.dataTransfer && e.dataTransfer.types && Array.from(e.dataTransfer.types).includes('Files')) {
        e.preventDefault();
      }
    });
    document.addEventListener('drop', e => {
      if (dropz && dropz.contains(e.target)) return;
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        e.preventDefault();
        handleFiles(e.dataTransfer.files);
      }
    });

    if (btnDemo) {
      btnDemo.addEventListener('click', async () => {
        state.isDemo = true;
        state.fileCount = 0;
        state.trips = buildFullYearDemoTrips();
        trackEvent('demo_start', { source: 're-auto' });
        await render();
        showToast(isEn ? 'Demo preview loaded' : 'Załadowano podgląd Demo');
      });
    }

    if (btnClear) {
      btnClear.addEventListener('click', async () => {
        try {
          if (NS.db && typeof NS.db.clearFiles === 'function') {
            await NS.db.clearFiles();
          }
        } catch (_) {}
        state.isDemo = true;
        state.hasSavedFiles = false;
        state.fileCount = 0;
        state.trips = buildFullYearDemoTrips();
        state.preset = 'year';
        syncPresetPills();
        if (finput) finput.value = '';
        await render();
        showToast(isEn ? 'Saved CSV files cleared — Demo preview restored' : 'Usunięto pliki CSV — przywrócono podgląd Demo');
      });
    }

    document.querySelectorAll('[data-wrapped-preset]').forEach(btn => {
      btn.addEventListener('click', async () => {
        state.preset = btn.dataset.wrappedPreset;
        document.querySelectorAll('[data-wrapped-preset]').forEach(b => b.classList.toggle('on', b === btn));
        await render();
      });
    });

    document.querySelectorAll('[data-wrapped-theme]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await setCardTheme(btn.dataset.wrappedTheme);
      });
    });

    document.querySelectorAll('[data-wrapped-layout]').forEach(btn => {
      btn.addEventListener('click', async () => {
        state.layout = btn.dataset.wrappedLayout;
        document.querySelectorAll('[data-wrapped-layout]').forEach(b => b.classList.toggle('on', b === btn));
        await render();
      });
    });

    document.querySelectorAll('[data-wrapped-metric]').forEach(btn => {
      btn.addEventListener('click', async () => {
        state.stripMetric = btn.dataset.wrappedMetric;
        document.querySelectorAll('[data-wrapped-metric]').forEach(b => b.classList.toggle('on', b === btn));
        await render();
      });
    });

    document.querySelectorAll('[data-wrapped-fuel-unit]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!NS.utils || !NS.utils.setUnits) return;
        const fu = btn.dataset.wrappedFuelUnit;
        const nextDist = fu === 'l100' ? 'km' : 'mi';
        NS.utils.setUnits({ fuelUnit: fu, distUnit: nextDist });
        syncUnitPills();
        await render();
      });
    });

    document.querySelectorAll('[data-wrapped-dist-unit]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!NS.utils || !NS.utils.setUnits) return;
        NS.utils.setUnits({ distUnit: btn.dataset.wrappedDistUnit });
        syncUnitPills();
        await render();
      });
    });

    document.querySelectorAll('[data-wrapped-aspect]').forEach(btn => {
      btn.addEventListener('click', async () => {
        state.aspect = btn.dataset.wrappedAspect === 'story' ? 'story' : 'feed';
        document.querySelectorAll('[data-wrapped-aspect]').forEach(b => b.classList.toggle('on', b === btn));
        if (btnDownload) {
          btnDownload.textContent = state.aspect === 'story'
            ? (isEn ? 'Download PNG (1080×1920)' : 'Pobierz PNG (1080×1920)')
            : (isEn ? 'Download PNG (1080×1350)' : 'Pobierz PNG (1080×1350)');
        }
        await render();
      });
    });

    function buildShareCaption(d) {
      const u = NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km' };
      const distVal = NS.utils && NS.utils.convertDistance ? NS.utils.convertDistance(d.totalDist || 0, u.distUnit) : (d.totalDist || 0);
      const distTxt = Math.round(distVal).toLocaleString(isEn ? 'en-US' : 'pl-PL');
      const dUnit = u.distUnit === 'mi' ? 'mi' : 'km';
      const fTxt = d.weightedFuel > 0
        ? (NS.utils && NS.utils.formatFuel ? NS.utils.formatFuel(d.weightedFuel, u.fuelUnit) : `${d.weightedFuel.toFixed(2).replace(isEn ? '.' : ',', isEn ? '.' : ',')} l/100km`)
        : '';
      const arch = d.archetype && d.archetype.label ? d.archetype.label : '';
      const shareUrl = `https://myautostats.com/${isEn ? 'en' : 'pl'}/re-auto/?utm_source=reauto_share&utm_medium=social`;
      if (isEn) {
        return [
          `My [re:auto] driving year in numbers${state.isDemo ? ' (demo)' : ''}:`,
          `• ${distTxt} ${dUnit} across ${d.tripCount} trips`,
          fTxt ? `• Distance-weighted fuel: ${fTxt}` : '',
          arch ? `• Archetype: ${arch}` : '',
          d.streakDays > 1 ? `• Best streak: ${d.streakDays} days` : '',
          `Zero streets, VINs, or dates — generated 100% locally in browser: ${shareUrl}`
        ].filter(Boolean).join('\n');
      }
      return [
        `Moje [re:auto] — podsumowanie jazdy z CSV${state.isDemo ? ' (demo)' : ''}:`,
        `• ${distTxt} ${dUnit} w ${d.tripCount} przejazdach`,
        fTxt ? `• Średnie spalanie (ważone dystansem): ${fTxt}` : '',
        arch ? `• Archetyp kierowcy: ${arch}` : '',
        d.streakDays > 1 ? `• Najdłuższa seria dni: ${d.streakDays}` : '',
        `Bez ulic, VIN i dat — wygenerowane 100% lokalnie w przeglądarce: ${shareUrl}`
      ].filter(Boolean).join('\n');
    }

    function copyCaptionText(text) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
      }
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        return Promise.resolve(Boolean(ok));
      } catch (_) {
        return Promise.resolve(false);
      }
    }

    if (btnDownload) {
      btnDownload.addEventListener('click', async () => {
        if (!state.cardData || !state.cardData.eligible) return;
        const blob = await NS.yearCard.yearCardCanvasToBlob(canvas);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const aspectSuffix = state.aspect === 'story' ? '-story-9x16' : '';
        a.download = `myautostats-re-auto-${state.cardData.slug}${aspectSuffix}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        trackEvent('reauto_download_png', {
          preset: state.preset,
          theme: state.theme,
          layout: state.layout,
          aspect: state.aspect,
          demo: state.isDemo
        });
        if (!state.isDemo) {
          const stripEl = document.getElementById('wrapped-support-strip');
          if (stripEl) stripEl.classList.add('is-highlight');
        }
        showToast(isEn ? '[re:auto] PNG downloaded!' : 'Zapisano kartę [re:auto] PNG!');
      });
    }

    if (btnCopy) {
      btnCopy.addEventListener('click', async () => {
        if (!state.cardData || !state.cardData.eligible) return;
        try {
          if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
            const blob = await NS.yearCard.yearCardCanvasToBlob(canvas);
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
            showToast(isEn ? 'Image copied to clipboard!' : 'Skopiowano obraz do schowka!');
            return;
          }
          showToast(isEn ? 'Clipboard image copy not supported here — use Download PNG' : 'Ta przeglądarka nie obsługuje kopiowania PNG — użyj Pobierz PNG');
        } catch (_) {
          showToast(isEn ? 'Could not copy — use Download PNG' : 'Nie udało się skopiować — użyj Pobierz PNG');
        }
      });
    }

    if (btnShare) {
      btnShare.addEventListener('click', async () => {
        if (!state.cardData || !state.cardData.eligible) return;
        try {
          const blob = await NS.yearCard.yearCardCanvasToBlob(canvas);
          const aspectSuffix = state.aspect === 'story' ? '-story-9x16' : '';
          const file = new File([blob], `myautostats-re-auto-${state.cardData.slug}${aspectSuffix}.png`, { type: 'image/png' });
          const caption = buildShareCaption(state.cardData);
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: String(state.cardData.title || '').replace(/^MyAutoStats/, '[re:auto]'),
              text: caption
            });
            trackEvent('reauto_share', { aspect: state.aspect, layout: state.layout, demo: state.isDemo });
            return;
          }
          if (btnDownload) btnDownload.click();
        } catch (_) {}
      });
    }

    if (btnCaption) {
      btnCaption.addEventListener('click', async () => {
        if (!state.cardData || !state.cardData.eligible) return;
        const caption = buildShareCaption(state.cardData);
        const ok = await copyCaptionText(caption);
        trackEvent('reauto_copy_caption', { aspect: state.aspect, demo: state.isDemo });
        showToast(
          ok
            ? (isEn ? 'Post caption copied — paste on FB / Reddit / X!' : 'Opis posta skopiowany — wklej na FB / Reddit / Wykop!')
            : (isEn ? 'Could not copy caption automatically' : 'Nie udało się skopiować opisu automatycznie')
        );
      });
    }

    async function restoreSavedFiles() {
      if (!NS.db || typeof NS.db.getAllFiles !== 'function') return;
      try {
        const saved = await NS.db.getAllFiles();
        if (!saved || !saved.length) return;
        const records = [];
        for (const rec of saved) {
          const parsed = NS.csvParser.parseCSV(rec.rawText, rec.name);
          if (parsed.trips.length) records.push({ id: rec.id, name: rec.name, trips: parsed.trips });
        }
        if (!records.length) return;
        const merged = NS.merge.mergeFileRecords(records);
        const settings = (typeof NS.db.getSettings === 'function') ? await NS.db.getSettings() : {};
        const stitchOpts = Object.assign({ enabled: true, maxGapMinutes: 10, requireSameArea: true }, settings.stitchOptions || {});
        const stitched = NS.stitch.stitchTrips(merged.trips, stitchOpts);
        if (stitched.trips.length) {
          state.isDemo = false;
          state.hasSavedFiles = true;
          state.fileCount = records.length;
          state.trips = stitched.trips;
          await render({ autoFallback: true });
        }
      } catch (_) {}
    }

    syncThemePills();
    syncHtmlTheme();

    if (typeof MutationObserver !== 'undefined' && document.documentElement) {
      const themeObserver = new MutationObserver(() => {
        const htmlTheme = document.documentElement.getAttribute('data-theme');
        if (htmlTheme === 'light' && state.theme !== 'light') {
          setCardTheme('light');
        } else if (htmlTheme === 'dark' && state.theme === 'light') {
          setCardTheme(state.lastDarkTheme || 'wrapped');
        }
      });
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme']
      });
    }

    render();
    restoreSavedFiles();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWrappedPage);
  } else {
    initWrappedPage();
  }
})(typeof window !== 'undefined' ? window : globalThis);
