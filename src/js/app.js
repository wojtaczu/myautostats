(function (root) {
  'use strict';

  const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});

  const appState = {
    files: [], // [{ id, name, size, addedAt, rawText, trips }]
    mergeSummary: null,
    mergedRawTrips: [],
    stitchOptions: {
      enabled: true,
      maxGapMinutes: 10,
      requireSameArea: true
    },
    addressMode: 'exact', // 'exact' | 'grouped'
    stitchedTrips: [],
    stitchStats: null,
    filterState: NS.filters.createDefaultFilterState(),
    filteredTrips: [],
    activeStats: null,
    activeTab: 'ov',
    searchSuggestions: [],
    searchActiveIdx: -1,
    theme: 'light',
    isDemo: false,
    yearCardPreset: 'year',
    yearCardData: null,
    lastImportCounts: null,
    pendingMapperFile: null,
    mapperState: null,
    refuels: [],
    applyFuelCorrection: false,
    manualCorrPct: null,
    fuelType: 'petrol'
  };

  function applyTheme(theme) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    appState.theme = resolved;
    document.documentElement.setAttribute('data-theme', resolved);
    try { localStorage.setItem('myautostats_theme', resolved); } catch (_) {}
  }

  function toggleTheme() {
    const next = appState.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    NS.db.saveSetting('theme', next);
    if (appState.activeStats && NS.views && NS.views.analytics) {
      NS.views.analytics.renderAnalytics(appState.filteredTrips, appState.activeStats, { addressMode: appState.addressMode });
    }
    if (document.getElementById('year-card-modal')?.classList.contains('open')) {
      renderYearCardModal();
    }
  }

  function syncPrivacyMaskUI() {
    const isMasked = appState.addressMode === 'masked';
    const { t } = NS.i18n;
    const lbl = isMasked ? t('btnMaskOn') : t('btnMaskOff');
    const tip = t('btnMaskTip');
    const btn = document.getElementById('privacy-mask-btn');
    const mobBtn = document.getElementById('mob-privacy-btn');
    const span = document.getElementById('i-btn-mask');
    const mobSpan = document.getElementById('i-mob-mask');
    if (btn) {
      btn.classList.toggle('on', isMasked);
      btn.title = tip;
      btn.setAttribute('aria-pressed', String(isMasked));
    }
    if (mobBtn) {
      mobBtn.classList.toggle('on', isMasked);
      mobBtn.setAttribute('aria-pressed', String(isMasked));
    }
    if (span) span.textContent = lbl;
    if (mobSpan) mobSpan.textContent = lbl;
  }

  function trackEvent(name, data) {
    try {
      if (typeof window !== 'undefined' && Array.isArray(window.dataLayer)) {
        window.dataLayer.push(Object.assign({ event: name }, data && typeof data === 'object' ? data : {}));
      }
    } catch (_) {}
  }

  function togglePrivacyMask() {
    const nextMasked = appState.addressMode !== 'masked';
    appState.addressMode = nextMasked ? 'masked' : 'exact';
    NS.db.saveSetting('privacyMask', nextMasked);
    trackEvent('privacy_mask_toggle', { enabled: nextMasked });
    syncPrivacyMaskUI();
    closeSearchSuggest();
    if (appState.files.length) {
      applyFiltersAndRender();
    }
    const lang = NS.i18n.getLang();
    NS.ui.showToast(
      nextMasked ? '🕵️' : '👁️',
      nextMasked
        ? (lang === 'pl' ? 'Tryb do screenów włączony: ukryto ulice, numery i VIN' : 'Privacy mode on: streets, numbers & VINs hidden')
        : (lang === 'pl' ? 'Przywrócono pełne adresy' : 'Full addresses restored'),
      2800
    );
  }

  function toggleMobileMenu() {
    document.getElementById('mob-menu')?.classList.toggle('open');
  }

  function closeMobileMenu() {
    document.getElementById('mob-menu')?.classList.remove('open');
  }

  function toggleFilterDrawer() {
    const drawer = document.getElementById('f-drawer');
    const btn = document.getElementById('f-drawer-btn');
    if (drawer) {
      const open = drawer.classList.toggle('open');
      if (btn) {
        btn.classList.toggle('on', open);
        btn.setAttribute('aria-expanded', String(open));
      }
    }
  }

  function showImportStatus(msg) {
    const bar = document.getElementById('csv-import-status');
    const txt = document.getElementById('csv-import-status-txt');
    if (!bar || !txt) return;
    txt.textContent = msg;
    bar.classList.add('show');
  }

  function hideImportStatus() {
    document.getElementById('csv-import-status')?.classList.remove('show');
  }

  function buildDemoCSV() {
    const header = 'Wyjazd;;Cel;;Przejechany dystans (km);Zużycie paliwa (l/100km);Kategoria podróży';
    const places = {
      home: 'ul. Lipowa 12, 32-020 Wieliczka, województwo małopolskie, Polska',
      bakery: 'ul. Słowackiego 4, 32-020 Wieliczka, województwo małopolskie, Polska',
      parcel: 'ul. Dembowskiego 22, 32-020 Wieliczka, województwo małopolskie, Polska',
      work: 'Aleja Pokoju 44, 31-564 Kraków, województwo małopolskie, Polska',
      shop: 'ul. Zakopiańska 62, 30-418 Kraków, województwo małopolskie, Polska',
      gym: 'ul. Pawia 18, 31-154 Kraków, województwo małopolskie, Polska',
      station: 'ul. Wielicka 88, 30-552 Kraków, województwo małopolskie, Polska',
      parents: 'ul. Chorzowska 107, 40-101 Katowice, województwo śląskie, Polska',
      sea: 'Aleja Grunwaldzka 211, 80-266 Gdańsk, województwo pomorskie, Polska',
      lake: 'ul. Krupówki 28, 34-500 Zakopane, województwo małopolskie, Polska'
    };
    const fmtIso = d => {
      const p = n => String(n).padStart(2, '0');
      const offMin = -d.getTimezoneOffset();
      const sign = offMin >= 0 ? '+' : '-';
      const absMin = Math.abs(offMin);
      const tz = `${sign}${p(Math.floor(absMin / 60))}:${p(absMin % 60)}`;
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:00.000${tz}`;
    };
    const fmtNum = n => n.toFixed(1).replace('.', ',');
    const rows = [header];
    const now = new Date();
    const startYear = now.getFullYear();
    const startMonth = now.getMonth() - 7;

    let seed = 42;
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const addTrip = (from, to, startD, durMin, dist, fuel) => {
      const endD = new Date(startD.getTime() + durMin * 60000);
      rows.push(`${from};${fmtIso(startD)};${to};${fmtIso(endD)};${fmtNum(dist)};${fmtNum(fuel)};Prywatne`);
    };

    for (let mOff = 0; mOff < 8; mOff++) {
      const ref = new Date(startYear, startMonth + mOff, 1);
      const yr = ref.getFullYear();
      const mo = ref.getMonth();
      const isCold = mo <= 2 || mo >= 10;
      const coldPenalty = isCold ? 0.9 : 0;

      for (let day = 2; day <= 27; day += 2) {
        const d = new Date(yr, mo, day, 7, 35 + Math.floor(rnd() * 25));
        const dow = d.getDay();
        if (dow >= 1 && dow <= 5) {
          addTrip(places.home, places.work, d, 29 + Math.floor(rnd() * 14), 18.4 + rnd() * 1.4, 4.4 + coldPenalty + rnd() * 0.9);
          const back = new Date(yr, mo, day, 16, 20 + Math.floor(rnd() * 35));
          if (day % 6 === 0) {
            // Two-segment return with 6 min fuel stop (demonstrates stitching!)
            addTrip(places.work, places.station, back, 16, 9.8, 5.1 + coldPenalty + rnd() * 0.7);
            const leg2 = new Date(back.getTime() + 22 * 60000);
            addTrip(places.station, places.home, leg2, 13, 8.9, 4.2 + coldPenalty + rnd() * 0.6);
          } else {
            addTrip(places.work, places.home, back, 26 + Math.floor(rnd() * 12), 18.6 + rnd() * 1.1, 4.6 + coldPenalty + rnd() * 0.8);
          }
          if (day % 4 === 0) {
            const eve = new Date(yr, mo, day, 19, 10);
            addTrip(places.home, places.shop, eve, 14, 7.6, 5.8 + coldPenalty + rnd() * 1.1);
            addTrip(places.shop, places.home, new Date(eve.getTime() + 55 * 60000), 13, 7.5, 4.7 + coldPenalty + rnd() * 0.8);
          }
          if (day % 6 === 2) {
            const sh = new Date(yr, mo, day, 20, 5);
            const d1 = 1.1 + rnd() * 1.3;
            addTrip(places.home, places.bakery, sh, 6, d1, 9.2 + coldPenalty * 2.2 + rnd() * 2.4);
            addTrip(places.bakery, places.home, new Date(sh.getTime() + 28 * 60000), 5, d1 + 0.1, 6.4 + coldPenalty * 1.1 + rnd() * 1.2);
          }
        } else if (day === 12 || day === 24) {
          const w1 = new Date(yr, mo, day, 10, 15);
          addTrip(places.home, places.gym, w1, 20, 11.4, 4.9 + coldPenalty + rnd() * 0.7);
          addTrip(places.gym, places.home, new Date(w1.getTime() + 95 * 60000), 19, 11.2, 4.5 + coldPenalty + rnd() * 0.6);
        } else if (day === 6 || day === 18) {
          const p1 = new Date(yr, mo, day, 11, 10);
          addTrip(places.home, places.parcel, p1, 7, 2.1 + rnd() * 0.6, 8.6 + coldPenalty * 1.8 + rnd() * 1.7);
          addTrip(places.parcel, places.home, new Date(p1.getTime() + 35 * 60000), 6, 2.2 + rnd() * 0.5, 5.9 + coldPenalty * 0.9 + rnd() * 1.1);
        }
      }

      // Monthly highway trip
      if (mOff % 2 === 0) {
        const hw = new Date(yr, mo, 15, 9, 0);
        addTrip(places.home, places.parents, hw, 102, 142.5, 5.9 + coldPenalty * 0.6);
        addTrip(places.parents, places.home, new Date(yr, mo, 16, 17, 15), 98, 143.1, 5.7 + coldPenalty * 0.6);
      } else if (mOff === 3) {
        const vac = new Date(yr, mo, 19, 7, 30);
        addTrip(places.home, places.sea, vac, 215, 344.2, 6.4);
        addTrip(places.sea, places.home, new Date(yr, mo, 22, 14, 40), 220, 346.0, 6.2);
      } else if (mOff === 5) {
        const lk = new Date(yr, mo, 10, 8, 20);
        addTrip(places.home, places.lake, lk, 185, 258.4, 5.3);
        addTrip(places.lake, places.home, new Date(yr, mo, 12, 16, 0), 180, 257.9, 5.1);
      }
    }
    return rows.join('\n');
  }

  function loadDemoData() {
    const rawText = buildDemoCSV();
    const parsed = NS.csvParser.parseToyotaCSV(rawText, 'demo_mytoyota_2026.csv');
    appState.isDemo = true;
    trackEvent('demo_start', { source: 'app' });
    appState.mergeSummary = null;
    appState.files = [{
      id: 'demo_dataset',
      name: 'demo_mytoyota_2026.csv',
      size: rawText.length,
      addedAt: Date.now(),
      rawText,
      trips: parsed.trips
    }];
    resetFilterControlsQuiet();
    showAppView();
    goTab('ov');
    recomputeAll(true);
    const demoBadge = document.getElementById('demo-badge');
    if (demoBadge) demoBadge.style.display = 'inline-block';
    if (typeof window !== 'undefined' && window.scrollTo) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    NS.ui.showToast('⚡', NS.i18n.getLang() === 'pl'
      ? `Tryb Demo aktywny (${parsed.trips.length} przykładowych tras)`
      : `Demo mode active (${parsed.trips.length} sample trips)`, 3800);
  }

  function getFiles() {
    return appState.files;
  }

  function parseStoredFileRecord(rec) {
    let parsed = null;
    if (rec && rec.mapperMapping && NS.csvMapper) {
      parsed = NS.csvMapper.parseMappedCSV(rec.rawText, rec.mapperMapping, rec.name);
    }
    if (!parsed || !parsed.trips || !parsed.trips.length) {
      parsed = NS.csvParser.parseCSV(rec.rawText, rec.name);
    }
    if ((!parsed.trips || !parsed.trips.length) && NS.csvMapper) {
      const insp = NS.csvMapper.inspectCSV(rec.rawText);
      if (insp.matchedProfile && insp.matchedProfile.mapping) {
        parsed = NS.csvMapper.parseMappedCSV(rec.rawText, insp.matchedProfile.mapping, rec.name);
      }
    }
    return { ...rec, brand: parsed.brand, trips: parsed.trips };
  }

  async function init() {
    // Always bind UI listeners synchronously BEFORE any async IndexedDB access
    // so blocked/upgrading DB tabs can never freeze top-menu buttons or CSV upload.
    NS.ui.bindTooltips(document.body);
    bindGlobalEvents();
    registerServiceWorker();

    let savedTheme = null;
    try { savedTheme = localStorage.getItem('myautostats_theme'); } catch (_) {}
    if (savedTheme === 'light' || savedTheme === 'dark') {
      applyTheme(savedTheme);
    }
    const htmlDataset = document.documentElement ? document.documentElement.dataset : null;
    const initLang = (htmlDataset && htmlDataset.initialLang) || root.__INITIAL_LANG__;
    if (initLang) {
      NS.i18n.setLang(initLang);
    }
    syncPrivacyMaskUI();
    syncHintsUI();
    syncUnitUI();

    let settings = {};
    try {
      settings = (await NS.db.getSettings()) || {};
    } catch (_) {
      settings = {};
    }
    const resolvedTheme = savedTheme === 'light' || savedTheme === 'dark'
      ? savedTheme
      : (settings.theme === 'dark' ? 'dark' : 'light');
    applyTheme(resolvedTheme);
    if (initLang) {
      NS.i18n.setLang(initLang);
    } else if (settings.lang) {
      NS.i18n.setLang(settings.lang);
    } else if (htmlDataset && htmlDataset.multipage === 'true' && typeof navigator !== 'undefined' && navigator.language) {
      NS.i18n.setLang(navigator.language.toLowerCase().startsWith('pl') ? 'pl' : 'en');
    }
    const activeLang = NS.i18n.getLang();
    document.documentElement.lang = activeLang;
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.classList.toggle('on', btn.dataset.lang === activeLang);
    });
    if (settings.stitchOptions) {
      appState.stitchOptions = Object.assign(appState.stitchOptions, settings.stitchOptions);
    }
    if (settings.privacyMask) {
      appState.addressMode = 'masked';
    }
    if (settings.applyFuelCorrection) appState.applyFuelCorrection = true;
    if (settings.manualCorrPct !== undefined && settings.manualCorrPct !== null && settings.manualCorrPct !== '') {
      appState.manualCorrPct = Number(settings.manualCorrPct);
    }
    if (settings.fuelType === 'diesel' || settings.fuelType === 'lpg' || settings.fuelType === 'petrol') {
      appState.fuelType = settings.fuelType;
    }
    NS.ui.setHintsEnabled(settings.hintsEnabled !== false);
    if (NS.db && typeof NS.db.getAllRefuels === 'function') {
      try {
        appState.refuels = await NS.db.getAllRefuels();
      } catch (_) {
        appState.refuels = [];
      }
    }

    syncSettingsControls();
    applyI18nToDOM();
    syncPrivacyMaskUI();
    syncHintsUI();
    syncUnitUI();

    if (NS.db && typeof NS.db.isBlocked === 'function' && NS.db.isBlocked()) {
      NS.ui.showToast('⚠️', activeLang === 'pl'
        ? 'Zamknij starszą kartę MyAutoStats, aby odblokować zapis w przeglądarce (teraz działa tryb RAM).'
        : 'Close an older MyAutoStats tab to finish upgrading local storage (using temporary RAM mode).', 6000);
    }

    // Restore files from IndexedDB
    let savedFiles = [];
    try {
      savedFiles = await NS.db.getAllFiles();
    } catch (_) {
      savedFiles = [];
    }
    if (savedFiles && savedFiles.length) {
      appState.files = savedFiles.map(parseStoredFileRecord).filter(f => f.trips.length > 0);

      if (appState.files.length) {
        showAppView();
        goTab('ov');
        recomputeAll(true);
        return;
      }
    }

    showUploadView();
  }

  function registerServiceWorker() {
    try {
      if (
        typeof navigator !== 'undefined' &&
        'serviceWorker' in navigator &&
        document.documentElement &&
        document.documentElement.dataset &&
        document.documentElement.dataset.multipage === 'true' &&
        (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
      ) {
        navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
        window.addEventListener('appinstalled', () => {
          trackEvent('pwa_install', { source: 'app' });
        });
      }
    } catch (_) {}
  }

  let globalEventsBound = false;

  function parseDeclArg(raw, el, event) {
    const s = raw.trim();
    if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
      return s.slice(1, -1);
    }
    if (s === 'true') return true;
    if (s === 'false') return false;
    if (s === 'event') return event;
    if (s === 'this') return el;
    if (s === 'this.value') return el.value;
    if (s === 'this.checked') return Boolean(el.checked);
    if (s.startsWith('this.dataset.')) {
      const key = s.slice('this.dataset.'.length);
      return el.dataset ? el.dataset[key] : undefined;
    }
    if (/^-?\d+(?:\.\d+)?$/.test(s)) return Number(s);
    return s;
  }

  function splitDeclArgs(argsStr) {
    const res = [];
    let cur = '';
    let inQuote = null;
    for (let i = 0; i < argsStr.length; i++) {
      const ch = argsStr[i];
      if (inQuote) {
        cur += ch;
        if (ch === inQuote && argsStr[i - 1] !== '\\') inQuote = null;
      } else if (ch === "'" || ch === '"') {
        inQuote = ch;
        cur += ch;
      } else if (ch === ',') {
        res.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim() !== '') res.push(cur);
    return res;
  }

  function runDeclarativeExpr(expr, el, event) {
    let stopped = false;
    const stmts = expr.split(';').map(s => s.trim()).filter(Boolean);
    for (let stmt of stmts) {
      if (stmt.startsWith('if (event.target === this)')) {
        if (event.target !== el) continue;
        stmt = stmt.slice('if (event.target === this)'.length).trim();
      }
      if (stmt === 'event.stopPropagation()') {
        if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
        stopped = true;
        continue;
      }
      const clickMatch = stmt.match(/^document\.getElementById\(['"]([^'"]+)['"]\)\.click\(\)$/);
      if (clickMatch) {
        document.getElementById(clickMatch[1])?.click();
        continue;
      }
      const callMatch = stmt.match(/^(?:MyAutoStats|Roadlytics)\.([A-Za-z0-9_.]+)\((.*)\)$/);
      if (callMatch) {
        const pathParts = callMatch[1].split('.');
        let ctx = root.MyAutoStats || root.Roadlytics;
        let fn = ctx;
        for (let i = 0; i < pathParts.length; i++) {
          ctx = fn;
          fn = fn ? fn[pathParts[i]] : undefined;
        }
        if (typeof fn === 'function') {
          const rawArgs = callMatch[2].trim() ? splitDeclArgs(callMatch[2]) : [];
          const args = rawArgs.map(a => parseDeclArg(a, el, event));
          fn.apply(ctx, args);
        }
      }
    }
    return stopped;
  }

  function bindDeclarativeEvents() {
    if (typeof document === 'undefined' || typeof document.addEventListener !== 'function') return;
    const bindings = [
      ['click', 'data-onclick'],
      ['change', 'data-onchange'],
      ['input', 'data-oninput'],
      ['keydown', 'data-onkeydown'],
      ['focusin', 'data-onfocus'],
      ['submit', 'data-onsubmit']
    ];
    for (const [evName, attrName] of bindings) {
      document.addEventListener(evName, e => {
        let node = e && e.target;
        if (node && node.nodeType && node.nodeType !== 1) node = node.parentElement;
        while (node && node !== document) {
          const expr = typeof node.getAttribute === 'function' ? node.getAttribute(attrName) : null;
          if (expr) {
            const stopped = runDeclarativeExpr(expr, node, e);
            if (stopped) break;
          }
          node = node.parentElement;
        }
      });
    }
  }

  function bindGlobalEvents() {
    if (globalEventsBound) return;
    globalEventsBound = true;
    bindDeclarativeEvents();

    document.addEventListener('click', e => {
      const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      const href = a.getAttribute('href') || '';
      const lang = NS.i18n.getLang();
      const loc = a.getAttribute('data-cta-loc') || '';
      const partner = a.getAttribute('data-affiliate-partner') || '';
      const payload = loc ? { source: 'app', lang, loc } : { source: 'app', lang };
      if (partner) {
        const affPayload = loc ? { source: 'app', lang, partner, loc } : { source: 'app', lang, partner };
        trackEvent('outbound_affiliate', affPayload);
      } else if (href.indexOf('mubi.pl') !== -1) trackEvent('outbound_mubi', payload);
      else if (href.indexOf('buycoffee.to') !== -1) trackEvent('outbound_coffee', payload);
    });

    const finput = document.getElementById('finput');
    const finputAdd = document.getElementById('finput-add');
    const finputCmp = document.getElementById('finput-cmp');
    const finputBackup = document.getElementById('finput-backup');
    const dz = document.getElementById('dropz');

    if (finput) finput.addEventListener('change', e => handleFilesUpload(e.target.files));
    if (finputAdd) finputAdd.addEventListener('change', e => handleFilesUpload(e.target.files));
    if (finputBackup) finputBackup.addEventListener('change', e => {
      importJsonBackupFile(e.target.files && e.target.files[0]);
      e.target.value = '';
    });
    if (finputCmp) finputCmp.addEventListener('change', e => {
      NS.views.compare.compareTwoDiskFiles(e.target.files);
      e.target.value = '';
    });

    if (dz) {
      dz.addEventListener('click', e => {
        if (e.target && e.target.closest && e.target.closest('label, button, input')) return;
        document.getElementById('finput')?.click();
      });
      dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('ov'); });
      dz.addEventListener('dragleave', () => dz.classList.remove('ov'));
      dz.addEventListener('drop', e => {
        e.preventDefault();
        dz.classList.remove('ov');
        handleFilesUpload(e.dataTransfer.files);
      });
    }

    // Global drag & drop when inside the cockpit (#app) so dropping a CSV from any view works
    let globalDragDepth = 0;
    const isFileDrag = e => {
      const types = e && e.dataTransfer && e.dataTransfer.types;
      return Boolean(types && Array.from(types).includes('Files'));
    };
    const isAppVisible = () => {
      const appEl = document.getElementById('app');
      return Boolean(appEl && appEl.style.display !== 'none' && getComputedStyle(appEl).display !== 'none');
    };
    const setGlobalDropOverlay = show => {
      const ov = document.getElementById('global-drop-overlay');
      if (ov) ov.classList.toggle('show', Boolean(show));
    };
    document.addEventListener('dragenter', e => {
      if (!isAppVisible() || !isFileDrag(e)) return;
      e.preventDefault();
      globalDragDepth++;
      setGlobalDropOverlay(true);
    });
    document.addEventListener('dragover', e => {
      if (!isAppVisible() || !isFileDrag(e)) return;
      e.preventDefault();
    });
    document.addEventListener('dragleave', e => {
      if (!isAppVisible() || !isFileDrag(e)) return;
      globalDragDepth = Math.max(0, globalDragDepth - 1);
      if (globalDragDepth === 0) setGlobalDropOverlay(false);
    });
    document.addEventListener('drop', e => {
      if (!isAppVisible() || !isFileDrag(e)) return;
      e.preventDefault();
      globalDragDepth = 0;
      setGlobalDropOverlay(false);
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
        handleFilesUpload(e.dataTransfer.files);
      }
    });

    // Keyboard activation (Enter / Space) on <label role="button" for="..."> upload controls
    document.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const el = e.target;
      if (el && el.tagName === 'LABEL' && el.getAttribute('role') === 'button' && el.htmlFor) {
        e.preventDefault();
        document.getElementById(el.htmlFor)?.click();
      }
    });

    document.addEventListener('click', e => {
      const wrap = document.getElementById('expWrap');
      if (wrap && !wrap.contains(e.target)) {
        document.getElementById('expMenu')?.classList.remove('open');
      }
      const uWrap = document.getElementById('unitWrap');
      if (uWrap && !uWrap.contains(e.target)) {
        document.getElementById('unitMenu')?.classList.remove('open');
        document.getElementById('unitBtn')?.setAttribute('aria-expanded', 'false');
      }
      const sWrap = document.getElementById('searchWrap');
      if (sWrap && !sWrap.contains(e.target)) {
        closeSearchSuggest();
      }
      const mobMenu = document.getElementById('mob-menu');
      const mobBtn = document.getElementById('mob-menu-btn');
      if (mobMenu && mobMenu.classList.contains('open') && !mobMenu.contains(e.target) && (!mobBtn || !mobBtn.contains(e.target))) {
        closeMobileMenu();
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closeHelpModal();
        closeYearCardModal();
        closeCsvMapper();
        closeMobileMenu();
        document.getElementById('expMenu')?.classList.remove('open');
        document.getElementById('unitMenu')?.classList.remove('open');
        document.getElementById('unitBtn')?.setAttribute('aria-expanded', 'false');
      }
    });
  }

  function syncUploadSavedBanner() {
    const banner = document.getElementById('upload-saved-banner');
    const txt = document.getElementById('upload-saved-txt');
    if (!banner || !txt) return;
    if (!appState.files.length || appState.isDemo) {
      banner.style.display = 'none';
      return;
    }
    const lang = NS.i18n.getLang();
    const nFiles = appState.files.length;
    const nTrips = appState.stitchedTrips ? appState.stitchedTrips.length : 0;
    let rangeStr = '';
    if (appState.stitchedTrips && appState.stitchedTrips.length) {
      const minMs = Math.min(...appState.stitchedTrips.map(t => t.fromMs));
      const maxMs = Math.max(...appState.stitchedTrips.map(t => t.fromMs));
      const fmtYM = ms => {
        const d = new Date(ms);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      };
      rangeStr = ` · ${fmtYM(minMs)} – ${fmtYM(maxMs)}`;
    }
    if (lang === 'pl') {
      const fWord = nFiles === 1 ? 'plik CSV' : (nFiles < 5 ? 'pliki CSV' : 'plików CSV');
      txt.innerHTML = `W pamięci przeglądarki masz już <strong>${nFiles} ${fWord}</strong> (${nTrips} tras${rangeStr}). Wgranie kolejnego pliku <strong>dołączy</strong> go do obecnej bazy.`;
    } else {
      const fWord = nFiles === 1 ? 'CSV file' : 'CSV files';
      txt.innerHTML = `You already have <strong>${nFiles} ${fWord}</strong> saved locally (${nTrips} trips${rangeStr}). Uploading another file will <strong>append</strong> it to your current database.`;
    }
    const backBtn = document.getElementById('i-btn-back-cockpit');
    if (backBtn) backBtn.textContent = lang === 'pl' ? 'Wróć do kokpitu →' : 'Back to cockpit →';
    const clrBtn = document.getElementById('i-btn-clear-upload');
    if (clrBtn) clrBtn.textContent = lang === 'pl' ? 'Wyczyść bazę' : 'Clear database';
    banner.style.display = 'flex';
  }

  function showUploadView() {
    const up = document.getElementById('upload');
    const app = document.getElementById('app');
    if (up) { up.style.display = 'flex'; up.removeAttribute('aria-hidden'); }
    if (app) { app.style.display = 'none'; app.setAttribute('aria-hidden', 'true'); }
    syncUploadSavedBanner();
    if (typeof window !== 'undefined' && window.scrollTo) window.scrollTo(0, 0);
  }

  function showAppView() {
    const up = document.getElementById('upload');
    const app = document.getElementById('app');
    if (up) { up.style.display = 'none'; up.setAttribute('aria-hidden', 'true'); }
    if (app) { app.style.display = 'block'; app.removeAttribute('aria-hidden'); }
  }

  function formatImportStatusMsg(newAdded, skippedDups, lang) {
    if (lang === 'pl') {
      const plNew = (n) => {
        if (n === 1) return 'nowy przejazd';
        const m10 = n % 10, m100 = n % 100;
        if (m10 >= 2 && m10 <= 4 && !(m100 >= 12 && m100 <= 14)) return 'nowe przejazdy';
        return 'nowych przejazdów';
      };
      const plDup = (n) => {
        if (n === 1) return 'duplikat';
        const m10 = n % 10, m100 = n % 100;
        if (m10 >= 2 && m10 <= 4 && !(m100 >= 12 && m100 <= 14)) return 'duplikaty';
        return 'duplikatów';
      };
      return `Dodano ${newAdded} ${plNew(newAdded)}, pominięto ${skippedDups} ${plDup(skippedDups)}`;
    }
    return `Added ${newAdded} new ${newAdded === 1 ? 'trip' : 'trips'}, skipped ${skippedDups} ${skippedDups === 1 ? 'duplicate' : 'duplicates'}`;
  }

  function showUploadError(title, desc, hint, showMapperBtn) {
    const box = document.getElementById('upload-err');
    if (!box) return;
    document.getElementById('uerr-title-txt').textContent = title;
    document.getElementById('uerr-desc-txt').textContent = desc;
    const h = document.getElementById('uerr-hint-txt');
    h.textContent = hint || '';
    h.style.display = hint ? 'block' : 'none';
    const mb = document.getElementById('uerr-mapper-btn');
    if (mb) {
      mb.style.display = showMapperBtn ? 'inline-flex' : 'none';
      mb.textContent = NS.i18n.getLang() === 'pl' ? 'Mapuj kolumny ręcznie →' : 'Map CSV columns manually →';
    }
    box.style.display = 'flex';
  }

  function hideUploadError() {
    const box = document.getElementById('upload-err');
    if (box) box.style.display = 'none';
  }

  async function handleFilesUpload(fileList) {
    hideUploadError();
    if (!fileList || !fileList.length) return;

    const filesArr = Array.from(fileList);
    const loading = document.getElementById('loading');
    if (loading) loading.style.display = 'flex';

    const parsedBatch = [];
    let uploadedRawRows = 0;
    let lastError = null;
    let lastErrorCode = 'unknown';
    const wasDemo = appState.isDemo;
    const prevUnique = wasDemo ? 0 : (appState.mergeSummary ? appState.mergeSummary.uniqueCount : 0);

    try {
      for (const file of filesArr) {
        const ext = file.name.split('.').pop().toLowerCase();
        if (ext !== 'csv') {
          lastError = NS.i18n.getLang() === 'pl'
            ? `Plik "${file.name}" nie ma rozszerzenia .csv.`
            : `File "${file.name}" is not a .csv file.`;
          lastErrorCode = 'not_csv';
          continue;
        }
        if (file.size > 20 * 1024 * 1024) {
          lastError = NS.i18n.getLang() === 'pl'
            ? `Plik "${file.name}" jest większy niż 20 MB.`
            : `File "${file.name}" exceeds 20 MB.`;
          lastErrorCode = 'too_large';
          continue;
        }

        const rawText = await new Promise((res, rej) => {
          const reader = new FileReader();
          reader.onload = e => res(e.target.result);
          reader.onerror = () => rej(new Error(NS.i18n.getLang() === 'pl'
            ? `Błąd odczytu pliku "${file.name}".`
            : `Failed to read file "${file.name}".`));
          reader.readAsText(file, 'UTF-8');
        });

        let parsed = NS.csvParser.parseCSV(rawText, file.name);
        let mapperMapping = null;
        if ((!parsed.trips || !parsed.trips.length) && NS.csvMapper) {
          const insp = NS.csvMapper.inspectCSV(rawText);
          if (insp.matchedProfile && insp.matchedProfile.mapping) {
            const mp = NS.csvMapper.parseMappedCSV(rawText, insp.matchedProfile.mapping, file.name);
            if (mp.trips.length) {
              parsed = mp;
              mapperMapping = insp.matchedProfile.mapping;
            }
          }
          if (!parsed.trips.length && insp.headerCells.length >= 2 && insp.rows.length > 0) {
            appState.pendingMapperFile = { file, rawText };
            lastErrorCode = 'unrecognized_format';
            lastError = NS.i18n.getLang() === 'pl'
              ? `Nie rozpoznano automatycznie układu kolumn w "${file.name}". Możesz ręcznie wskazać kolumny w mapowaniu CSV.`
              : `Could not auto-detect columns in "${file.name}". You can map the columns manually in the CSV Mapper.`;
            continue;
          }
        }
        if (!parsed.trips.length) {
          lastError = NS.i18n.getLang() === 'pl'
            ? `Nie znaleziono prawidłowych przejazdów (MyToyota / Lexus Link+ / Volvo Cars) w "${file.name}".`
            : `No valid trips (MyToyota / Lexus Link+ / Volvo Cars) found in "${file.name}".`;
          lastErrorCode = 'no_trips';
          continue;
        }

        parsedBatch.push({ file, rawText, brand: parsed.brand, trips: parsed.trips, mapperMapping });
        uploadedRawRows += parsed.trips.length;
      }

      if (parsedBatch.length > 0) {
        if (wasDemo) {
          appState.isDemo = false;
          appState.files = [];
          appState.mergeSummary = null;
          const demoBadge = document.getElementById('demo-badge');
          if (demoBadge) demoBadge.style.display = 'none';
        }

        for (const item of parsedBatch) {
          const { file, rawText, trips, mapperMapping } = item;
          const existingIdx = appState.files.findIndex(f => f.name === file.name && f.size === file.size);
          const id = existingIdx >= 0 ? appState.files[existingIdx].id : `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
          const record = {
            id,
            name: file.name,
            size: file.size,
            addedAt: Date.now(),
            rawText,
            trips,
            mapperMapping: mapperMapping || undefined
          };

          if (existingIdx >= 0) appState.files[existingIdx] = record;
          else appState.files.push(record);

          await NS.db.saveFile({
            id: record.id,
            name: record.name,
            size: record.size,
            addedAt: record.addedAt,
            rawText: record.rawText,
            mapperMapping: record.mapperMapping
          });
        }
      }
    } catch (err) {
      lastError = err && err.message ? err.message : String(err);
      lastErrorCode = 'read_error';
    } finally {
      if (loading) loading.style.display = 'none';

      const fi = document.getElementById('finput');
      const fia = document.getElementById('finput-add');
      if (fi) fi.value = '';
      if (fia) fia.value = '';
    }

    const addedCount = parsedBatch.length;
    if (!addedCount) {
      if (lastErrorCode === 'unrecognized_format' && appState.pendingMapperFile && NS.csvMapper) {
        if (!appState.files.length) {
          showUploadError(
            NS.i18n.getLang() === 'pl' ? 'Niestandardowy format CSV' : 'Custom CSV format',
            lastError,
            '',
            true
          );
        }
        openCsvMapper(appState.pendingMapperFile.file, appState.pendingMapperFile.rawText);
        return;
      }
      trackEvent('csv_upload_err', { source: 'app', reason: lastErrorCode });
      const errMsg = lastError || (NS.i18n.getLang() === 'pl'
        ? 'Sprawdź czy plik pochodzi z MyToyota / Lexus Link+ (Przejazdy → Eksportuj do Excela) albo Volvo Cars (Dziennik podróży → CSV).'
        : 'Make sure the file is exported from MyToyota / Lexus Link+ (Trips → Export to Excel) or Volvo Cars (Driving journal → CSV).');
      if (!appState.files.length) {
        showUploadError(
          NS.i18n.getLang() === 'pl' ? 'Nie wczytano danych' : 'Failed to load CSV',
          errMsg,
          '',
          Boolean(appState.pendingMapperFile)
        );
      }
      NS.ui.showToast('⚠️', errMsg, 4500);
      return;
    }

    // Reset active filters so the newly uploaded CSV trips are always immediately visible
    resetFilterControlsQuiet();
    showAppView();
    goTab('ov');
    recomputeAll(true);

    const nowUnique = appState.mergeSummary ? appState.mergeSummary.uniqueCount : 0;
    const newAdded = Math.max(0, nowUnique - prevUnique);
    const skippedDups = Math.max(0, uploadedRawRows - newAdded);
    appState.lastImportCounts = { newAdded, skippedDups };
    const msg = formatImportStatusMsg(newAdded, skippedDups, NS.i18n.getLang());
    showImportStatus(msg);
    NS.ui.showToast('✅', msg, 4500);
    const batchBrands = new Set(parsedBatch.map(it => it.brand || 'unknown'));
    const batchBrand = batchBrands.size === 1 ? Array.from(batchBrands)[0] : 'mixed';
    trackEvent('csv_upload_ok', { source: 'app', brand: batchBrand, files: addedCount });

    if (typeof window !== 'undefined' && window.scrollTo) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (lastErrorCode === 'unrecognized_format' && appState.pendingMapperFile && NS.csvMapper) {
      openCsvMapper(appState.pendingMapperFile.file, appState.pendingMapperFile.rawText);
    }
  }

  async function removeFile(fileId) {
    appState.files = appState.files.filter(f => f.id !== fileId);
    await NS.db.deleteFile(fileId);
    if (!appState.files.length) {
      appState.mergeSummary = null;
      appState.mergedRawTrips = [];
      appState.stitchedTrips = [];
      showUploadView();
      return;
    }
    recomputeAll(true);
    NS.ui.showToast('🗑️', NS.i18n.getLang() === 'pl' ? 'Plik usunięty z bazy' : 'File removed');
  }

  async function clearAllDatabase() {
    appState.isDemo = false;
    const demoBadge = document.getElementById('demo-badge');
    if (demoBadge) demoBadge.style.display = 'none';
    appState.files = [];
    appState.refuels = [];
    appState.applyFuelCorrection = false;
    appState.manualCorrPct = null;
    appState.mergeSummary = null;
    appState.mergedRawTrips = [];
    appState.stitchedTrips = [];
    appState.filterState = NS.filters.createDefaultFilterState();
    await Promise.all([
      NS.db.clearFiles(),
      NS.db.clearRefuels(),
      NS.db.saveSetting('applyFuelCorrection', false),
      NS.db.saveSetting('manualCorrPct', '')
    ]);
    updateTopbarAndBadges();
    showUploadView();
  }

  function recomputeAll(rebuildAdvOptions) {
    // 1. Merge & deduplicate across all files
    const merged = NS.merge.mergeFileRecords(appState.files);
    appState.mergedRawTrips = merged.trips;
    appState.mergeSummary = merged.summary;

    // 2. Stitch fragmented stops
    const stitched = NS.stitch.stitchTrips(appState.mergedRawTrips, appState.stitchOptions);
    appState.stitchedTrips = stitched.trips;
    appState.stitchStats = stitched.stats;

    if (rebuildAdvOptions) {
      buildAdvancedFilterCheckboxes(appState.stitchedTrips);
    }

    // 3. Apply unified global filters
    syncYearCardButton();
    applyFiltersAndRender();
  }

  function getActiveFuelCorrectionFactor() {
    if (!appState.applyFuelCorrection || appState.isDemo) return 1;
    if (appState.manualCorrPct !== null && Number.isFinite(appState.manualCorrPct)) {
      return Math.max(0.7, Math.min(1.4, 1 + appState.manualCorrPct / 100));
    }
    if (NS.views && NS.views.fuelLog && typeof NS.views.fuelLog.computeFuelLogSummary === 'function') {
      return NS.views.fuelLog.computeFuelLogSummary(appState.refuels, appState.stitchedTrips, { fuelType: appState.fuelType }).correctionFactor;
    }
    return 1;
  }

  function applyFiltersAndRender() {
    appState.filteredTrips = NS.filters.applyGlobalFilters(appState.stitchedTrips, appState.filterState);
    const corrFactor = getActiveFuelCorrectionFactor();
    const displayTrips = (corrFactor !== 1 && NS.stats.applyFuelCorrection)
      ? NS.stats.applyFuelCorrection(appState.filteredTrips, corrFactor)
      : appState.filteredTrips;
    appState.activeStats = NS.stats.computeStats(appState.filteredTrips, {
      addressMode: appState.addressMode,
      fuelCorrectionFactor: corrFactor,
      fuelType: appState.fuelType
    });

    updateTopbarAndBadges();
    updateStitchUI();
    updateFilterUI();

    const visibleRefuels = appState.isDemo ? [] : appState.refuels;
    const opts = { addressMode: appState.addressMode, units: NS.utils.getUnits(), isDemo: appState.isDemo, refuelsCount: visibleRefuels.length };
    NS.views.overview.renderOverview(displayTrips, appState.activeStats, opts);
    NS.views.trips.renderTripsTable(displayTrips, opts);
    NS.views.analytics.renderAnalytics(displayTrips, appState.activeStats, opts);
    NS.views.compare.renderFilesAndCompare(appState.files, appState.mergeSummary, opts);
    if (NS.views && NS.views.fuelLog && typeof NS.views.fuelLog.renderFuelLog === 'function') {
      NS.views.fuelLog.renderFuelLog(visibleRefuels, appState.stitchedTrips, appState.activeStats, {
        units: opts.units,
        fuelType: appState.fuelType,
        applyFuelCorrection: appState.isDemo ? false : appState.applyFuelCorrection,
        manualCorrPct: appState.isDemo ? null : appState.manualCorrPct
      });
    }
  }

  function updateTopbarAndBadges() {
    const s = appState.activeStats;
    const tsub = document.getElementById('tsub');
    if (tsub && s) {
      const u = NS.utils.getUnits();
      const dLbl = NS.utils.distUnitLabel(u.distUnit);
      const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
      const fDec = u.fuelUnit === 'l100' ? 2 : 1;
      tsub.textContent = `${s.count} ${NS.utils.pluralTrips(s.count, NS.i18n.getLang())} · ${NS.utils.convertDist(s.totalDist, u.distUnit).toFixed(0)} ${dLbl} · ${NS.utils.convertFuelEconNum(s.weightedFuel, fDec, u.fuelUnit)} ${fShort}`;
    }
    const bt = document.getElementById('badge-trips');
    const bf = document.getElementById('badge-files');
    const br = document.getElementById('badge-refuels');
    const mbt = document.getElementById('mob-badge-trips');
    const mbf = document.getElementById('mob-badge-files');
    const mbr = document.getElementById('mob-badge-refuels');
    const visibleRefuelCount = appState.isDemo ? 0 : appState.refuels.length;
    if (bt) bt.textContent = String(appState.filteredTrips.length);
    if (bf) bf.textContent = String(appState.files.length);
    if (br) br.textContent = String(visibleRefuelCount);
    if (mbt) mbt.textContent = String(appState.filteredTrips.length);
    if (mbf) mbf.textContent = String(appState.files.length);
    if (mbr) mbr.textContent = String(visibleRefuelCount);
  }

  function updateStitchUI() {
    const info = document.getElementById('stitch-pill-info');
    const areaWrap = document.getElementById('stitch-area-wrap');
    const st = appState.stitchStats;
    if (areaWrap) {
      areaWrap.style.display = appState.stitchOptions.enabled ? 'inline-flex' : 'none';
    }
    if (info && st) {
      if (appState.stitchOptions.enabled && st.stitchedGroups > 0) {
        const saved = st.rawCount - st.outputCount;
        info.style.display = 'inline-block';
        info.textContent = NS.i18n.getLang() === 'pl'
          ? `Sklejono ${st.mergedSegments} odc. → −${saved} postojów`
          : `Stitched ${st.mergedSegments} segs → −${saved} stops`;
      } else {
        info.style.display = 'none';
      }
    }
  }

  function syncSettingsControls() {
    const stitchSel = document.getElementById('stitch-select');
    const stitchAreaCb = document.getElementById('stitch-area-cb');
    if (stitchSel) {
      stitchSel.value = appState.stitchOptions.enabled ? String(appState.stitchOptions.maxGapMinutes) : 'off';
    }
    if (stitchAreaCb) stitchAreaCb.checked = Boolean(appState.stitchOptions.requireSameArea);
  }

  function onStitchSettingChange() {
    const val = document.getElementById('stitch-select')?.value;
    const areaCb = document.getElementById('stitch-area-cb');
    if (val === 'off') {
      appState.stitchOptions.enabled = false;
    } else {
      appState.stitchOptions.enabled = true;
      appState.stitchOptions.maxGapMinutes = parseInt(val, 10) || 10;
    }
    if (areaCb) appState.stitchOptions.requireSameArea = areaCb.checked;
    NS.db.saveSetting('stitchOptions', appState.stitchOptions);
    recomputeAll(true);
  }

  function buildAdvancedFilterCheckboxes(trips) {
    const lang = NS.i18n.getLang();
    const monthsLoc = NS.i18n.DICT[lang].months;
    const daysLoc = NS.i18n.DICT[lang].daysFull;

    const yCount = {}, mCount = {}, dCount = {};
    for (const t of trips) {
      const y = t.fromTime.getFullYear();
      const m = t.fromTime.getMonth();
      const d = t.fromTime.getDay();
      yCount[y] = (yCount[y] || 0) + 1;
      mCount[m] = (mCount[m] || 0) + 1;
      dCount[d] = (dCount[d] || 0) + 1;
    }

    const years = Object.keys(yCount).map(Number).sort((a, b) => b - a);
    const yEl = document.getElementById('cb-year');
    if (yEl) {
      yEl.innerHTML = years.map(y => {
        const chk = !appState.filterState.years || appState.filterState.years.has(y) ? 'checked' : '';
        return `<label class="cb-item">
          <input type="checkbox" value="${y}" ${chk} data-onchange="MyAutoStats.app.onAdvCbChange('years')">
          <span>${y}</span><span class="cb-count">${yCount[y]}</span>
        </label>`;
      }).join('');
    }

    const mEl = document.getElementById('cb-month');
    if (mEl) {
      mEl.innerHTML = Array.from({ length: 12 }, (_, m) => {
        const chk = !appState.filterState.months || appState.filterState.months.has(m) ? 'checked' : '';
        return `<label class="cb-item">
          <input type="checkbox" value="${m}" ${chk} data-onchange="MyAutoStats.app.onAdvCbChange('months')">
          <span>${monthsLoc[m]}</span><span class="cb-count">${mCount[m] || 0}</span>
        </label>`;
      }).join('');
    }

    const dEl = document.getElementById('cb-dow');
    if (dEl) {
      const dowOrder = [1, 2, 3, 4, 5, 6, 0];
      dEl.innerHTML = dowOrder.map(d => {
        const chk = !appState.filterState.dows || appState.filterState.dows.has(d) ? 'checked' : '';
        return `<label class="cb-item">
          <input type="checkbox" value="${d}" ${chk} data-onchange="MyAutoStats.app.onAdvCbChange('dows')">
          <span>${daysLoc[d]}</span><span class="cb-count">${dCount[d] || 0}</span>
        </label>`;
      }).join('');
    }

    // Set min/max on date pickers
    if (trips.length) {
      const sorted = [...trips].sort((a, b) => a.fromMs - b.fromMs);
      const minISO = NS.utils.toISODate(sorted[0].fromTime);
      const maxISO = NS.utils.toISODate(sorted[sorted.length - 1].fromTime);
      const df = document.getElementById('f-date-from');
      const dt = document.getElementById('f-date-to');
      if (df) { df.min = minISO; df.max = maxISO; }
      if (dt) { dt.min = minISO; dt.max = maxISO; }
    }
  }

  function onAdvCbChange(group) {
    const containerId = group === 'years' ? 'cb-year' : group === 'months' ? 'cb-month' : 'cb-dow';
    const cbs = Array.from(document.querySelectorAll(`#${containerId} input[type="checkbox"]`));
    const checkedVals = cbs.filter(c => c.checked).map(c => Number(c.value));
    appState.filterState[group] = checkedVals.length === cbs.length ? null : new Set(checkedVals);
    applyFiltersAndRender();
  }

  function selectAllAdvGroup(group, checkAll) {
    const containerId = group === 'years' ? 'cb-year' : group === 'months' ? 'cb-month' : 'cb-dow';
    document.querySelectorAll(`#${containerId} input[type="checkbox"]`).forEach(c => { c.checked = checkAll; });
    appState.filterState[group] = checkAll ? null : new Set();
    applyFiltersAndRender();
  }

  function onDateInputChange() {
    let from = document.getElementById('f-date-from')?.value || '';
    let to = document.getElementById('f-date-to')?.value || '';
    if (from && to && from > to) {
      [from, to] = [to, from];
      document.getElementById('f-date-from').value = from;
      document.getElementById('f-date-to').value = to;
    }
    appState.filterState.dateFrom = from;
    appState.filterState.dateTo = to;
    appState.filterState.preset = (from || to) ? 'custom' : 'all';
    document.querySelectorAll('[data-preset]').forEach(b => b.classList.remove('on'));
    applyFiltersAndRender();
  }

  function applyDatePreset(preset) {
    const trips = appState.stitchedTrips;
    const latestMs = trips.length ? Math.max(...trips.map(t => t.fromMs)) : Date.now();
    const latestDate = new Date(latestMs);
    let from = '';
    let to = '';

    if (preset === '30d') {
      const d = new Date(latestDate);
      d.setDate(d.getDate() - 30);
      from = NS.utils.toISODate(d);
      to = NS.utils.toISODate(latestDate);
    } else if (preset === '90d') {
      const d = new Date(latestDate);
      d.setDate(d.getDate() - 90);
      from = NS.utils.toISODate(d);
      to = NS.utils.toISODate(latestDate);
    } else if (preset === 'year') {
      const yr = latestDate.getFullYear();
      from = `${yr}-01-01`;
      to = NS.utils.toISODate(latestDate);
    }

    appState.filterState.dateFrom = from;
    appState.filterState.dateTo = to;
    appState.filterState.preset = preset || 'all';
    const df = document.getElementById('f-date-from');
    const dt = document.getElementById('f-date-to');
    if (df) df.value = from;
    if (dt) dt.value = to;

    document.querySelectorAll('[data-preset]').forEach(b => {
      b.classList.toggle('on', b.dataset.preset === preset);
    });
    applyFiltersAndRender();
  }

  function highlightSearchMatch(label, rawQuery) {
    const { escapeHtml } = NS.utils;
    const { tokenizeSearchQuery } = NS.filters;
    const tokens = tokenizeSearchQuery(rawQuery);
    const raw = String(label || '');
    if (!tokens.length || !raw) return escapeHtml(raw);

    const foldMap = { 'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ó': 'o', 'ś': 's', 'ź': 'z', 'ż': 'z' };
    const folded = raw.toLowerCase().replace(/[ąćęłńóśźż]/g, ch => foldMap[ch] || ch);
    if (folded.length !== raw.length) return escapeHtml(raw);

    const ranges = [];
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (!tok) continue;
      let idx = folded.indexOf(tok);
      while (idx !== -1) {
        ranges.push([idx, idx + tok.length]);
        idx = folded.indexOf(tok, idx + tok.length);
      }
    }
    if (!ranges.length) return escapeHtml(raw);

    ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
    const merged = [];
    for (let i = 0; i < ranges.length; i++) {
      const r = ranges[i];
      if (!merged.length || r[0] > merged[merged.length - 1][1]) {
        merged.push([r[0], r[1]]);
      } else if (r[1] > merged[merged.length - 1][1]) {
        merged[merged.length - 1][1] = r[1];
      }
    }

    let html = '';
    let cursor = 0;
    for (let i = 0; i < merged.length; i++) {
      const [start, end] = merged[i];
      if (start > cursor) html += escapeHtml(raw.slice(cursor, start));
      html += `<mark>${escapeHtml(raw.slice(start, end))}</mark>`;
      cursor = end;
    }
    if (cursor < raw.length) html += escapeHtml(raw.slice(cursor));
    return html;
  }

  function syncSearchInputUI() {
    const inp = document.getElementById('f-search');
    const clr = document.getElementById('search-clear-btn');
    if (clr) clr.style.display = inp && inp.value.trim() ? 'inline-flex' : 'none';
    if (inp) inp.classList.toggle('exact-lock', Boolean(appState.filterState.searchMatch));
  }

  function getSearchSuggestionBaseTrips() {
    const baseState = Object.assign({}, appState.filterState, { search: '', searchMatch: null });
    if (!NS.filters.isFilterActive(baseState)) return appState.stitchedTrips;
    return NS.filters.applyGlobalFilters(appState.stitchedTrips, baseState);
  }

  function renderSearchSuggestions(openBox) {
    const box = document.getElementById('searchSuggest');
    const inp = document.getElementById('f-search');
    syncSearchInputUI();
    if (!box || !inp) return;

    if (!openBox) {
      box.classList.remove('open');
      appState.searchActiveIdx = -1;
      return;
    }

    const q = inp.value || '';
    const baseTrips = getSearchSuggestionBaseTrips();
    const rawList = NS.filters.buildSearchSuggestions(baseTrips, q, 15);
    const list = appState.addressMode === 'masked'
      ? rawList.filter(item => item.kind === 'city')
      : rawList;
    appState.searchSuggestions = list;
    appState.searchActiveIdx = -1;

    if (!list.length) {
      box.innerHTML = '';
      box.classList.remove('open');
      return;
    }

    const lang = NS.i18n.getLang();
    const { escapeHtml } = NS.utils;
    const kindLabels = lang === 'pl'
      ? { street: 'Cała ulica', city: 'Miasto', address: 'Dokładny adres', zip: 'Kod' }
      : { street: 'Entire street', city: 'City', address: 'Exact address', zip: 'ZIP' };
    const hdText = q.trim()
      ? (lang === 'pl' ? 'Podpowiedzi z Twoich tras' : 'Suggestions from your trips')
      : (lang === 'pl' ? 'Najczęstsze miejsca' : 'Most visited places');
    const lockedNorm = appState.filterState.searchMatch ? appState.filterState.searchMatch.norm : '';

    box.innerHTML = `<div class="search-suggest-hd">${escapeHtml(hdText)}</div>` +
      list.map((item, idx) => {
        const isSel = lockedNorm && lockedNorm === item.norm;
        return `
        <button type="button" class="search-opt${isSel ? ' selected' : ''}" data-idx="${idx}" data-onclick="MyAutoStats.app.pickSearchSuggestion(${idx})">
          <span class="search-opt-main">
            <span class="search-opt-kind k-${escapeHtml(item.kind)}">${escapeHtml(kindLabels[item.kind] || '')}</span>
            <span class="search-opt-lbl">${highlightSearchMatch(item.label, q)}</span>
          </span>
          <span class="search-opt-cnt">${item.count}×</span>
        </button>`;
      }).join('');
    box.classList.add('open');
  }

  function closeSearchSuggest() {
    renderSearchSuggestions(false);
  }

  function syncActiveSuggestionClass() {
    const box = document.getElementById('searchSuggest');
    if (!box) return;
    box.querySelectorAll('.search-opt').forEach((el, idx) => {
      el.classList.toggle('active', idx === appState.searchActiveIdx);
    });
  }

  function onSearchFocus() {
    renderSearchSuggestions(true);
  }

  function onSearchInput() {
    appState.filterState.searchMatch = null;
    onFilterFieldChange();
    renderSearchSuggestions(true);
  }

  function onSearchKeyDown(e) {
    const list = appState.searchSuggestions || [];
    if (e.key === 'Escape') {
      closeSearchSuggest();
      return;
    }
    if (e.key === 'Enter' && appState.searchActiveIdx < 0) {
      closeSearchSuggest();
      return;
    }
    if (!list.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      appState.searchActiveIdx = (appState.searchActiveIdx + 1) % list.length;
      syncActiveSuggestionClass();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      appState.searchActiveIdx = appState.searchActiveIdx <= 0 ? list.length - 1 : appState.searchActiveIdx - 1;
      syncActiveSuggestionClass();
    } else if (e.key === 'Enter' && appState.searchActiveIdx >= 0) {
      e.preventDefault();
      pickSearchSuggestion(appState.searchActiveIdx);
    }
  }

  function pickSearchSuggestion(idx) {
    const item = (appState.searchSuggestions || [])[idx];
    const inp = document.getElementById('f-search');
    if (!item || !inp) return;
    inp.value = item.label;
    appState.filterState.searchMatch = {
      kind: item.kind,
      norm: item.norm,
      label: item.label
    };
    onFilterFieldChange();
    closeSearchSuggest();
  }

  function clearSearchInput() {
    const inp = document.getElementById('f-search');
    if (!inp) return;
    inp.value = '';
    appState.filterState.searchMatch = null;
    onFilterFieldChange();
    renderSearchSuggestions(true);
    inp.focus();
  }

  function openCorridorInTrips(labelA, labelB, isLoop) {
    const lang = NS.i18n.getLang();
    const localSuffix = lang === 'pl' ? ' (w mieście)' : ' (local)';
    const displayLabel = isLoop ? `${labelA}${localSuffix}` : `${labelA} ↔ ${labelB}`;
    const normA = NS.filters.normalizeSearchText(labelA);
    const normB = NS.filters.normalizeSearchText(isLoop ? labelA : labelB);
    const inp = document.getElementById('f-search');
    if (inp) inp.value = displayLabel;
    appState.filterState.search = displayLabel;
    appState.filterState.searchMatch = {
      kind: 'corridor',
      norm: `${normA}__${normB}`,
      normA,
      normB,
      label: displayLabel
    };
    closeSearchSuggest();
    syncSearchInputUI();
    applyFiltersAndRender();
    goTab('tr');
    if (typeof window !== 'undefined' && window.scrollTo) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function onFilterFieldChange() {
    const val = document.getElementById('f-search')?.value || '';
    appState.filterState.search = val;
    if (
      appState.filterState.searchMatch &&
      NS.filters.normalizeSearchText(val) !== NS.filters.normalizeSearchText(appState.filterState.searchMatch.label || '')
    ) {
      appState.filterState.searchMatch = null;
    }
    appState.filterState.distBucket = document.getElementById('f-dist')?.value || 'all';
    appState.filterState.fuelTier = document.getElementById('f-fuel')?.value || 'all';
    syncSearchInputUI();
    applyFiltersAndRender();
  }

  function toggleAdvFilters() {
    const panel = document.getElementById('f-adv-panel');
    const btn = document.getElementById('f-adv-btn');
    if (panel) {
      const open = panel.classList.toggle('open');
      if (btn) btn.classList.toggle('on', open);
    }
  }

  function toggleHideShortMoves() {
    appState.filterState.hideShortMoves = !appState.filterState.hideShortMoves;
    applyFiltersAndRender();
  }

  function resetFilterControlsQuiet() {
    appState.filterState = NS.filters.createDefaultFilterState();
    const df = document.getElementById('f-date-from');
    const dt = document.getElementById('f-date-to');
    const sr = document.getElementById('f-search');
    const fd = document.getElementById('f-dist');
    const ff = document.getElementById('f-fuel');
    if (df) df.value = '';
    if (dt) dt.value = '';
    if (sr) sr.value = '';
    if (fd) fd.value = 'all';
    if (ff) ff.value = 'all';
    closeSearchSuggest();
    document.querySelectorAll('[data-preset]').forEach(b => b.classList.toggle('on', b.dataset.preset === 'all'));
  }

  function resetAllFilters() {
    resetFilterControlsQuiet();
    buildAdvancedFilterCheckboxes(appState.stitchedTrips);
    applyFiltersAndRender();
  }

  function removeFilterPill(kind) {
    const f = appState.filterState;
    if (kind === 'date') {
      f.dateFrom = '';
      f.dateTo = '';
      f.preset = 'all';
      const df = document.getElementById('f-date-from');
      const dt = document.getElementById('f-date-to');
      if (df) df.value = '';
      if (dt) dt.value = '';
      document.querySelectorAll('[data-preset]').forEach(b => b.classList.toggle('on', b.dataset.preset === 'all'));
    } else if (kind === 'dist') {
      f.distBucket = 'all';
      const fd = document.getElementById('f-dist');
      if (fd) fd.value = 'all';
    } else if (kind === 'fuel') {
      f.fuelTier = 'all';
      const ff = document.getElementById('f-fuel');
      if (ff) ff.value = 'all';
    } else if (kind === 'short') {
      f.hideShortMoves = false;
    } else if (kind === 'adv') {
      f.years = null;
      f.months = null;
      f.dows = null;
      buildAdvancedFilterCheckboxes(appState.stitchedTrips);
    } else if (kind === 'search') {
      clearSearchInput();
      return;
    } else if (kind === 'stitch') {
      appState.stitchOptions.enabled = false;
      syncSettingsControls();
      NS.db.saveSetting('stitchOptions', appState.stitchOptions);
      recomputeAll(true);
      return;
    } else if (kind === 'privacy') {
      appState.addressMode = 'exact';
      NS.db.saveSetting('privacyMask', false);
      syncPrivacyMaskUI();
    }
    applyFiltersAndRender();
  }

  function renderActiveFilterPills() {
    const box = document.getElementById('active-filter-pills');
    const countBadge = document.getElementById('f-active-count');
    const btnLbl = document.getElementById('i-btn-filters');
    const f = appState.filterState;
    const esc = NS.utils.escapeHtml;
    const pills = [];
    let drawerActiveCount = 0;

    if (appState.addressMode === 'masked') {
      pills.push(`<span class="active-pill pill-privacy">${esc(NS.i18n.t('pillPrivacy'))} <button type="button" data-onclick="MyAutoStats.app.removeFilterPill('privacy')" aria-label="Show addresses">✕</button></span>`);
    }

    if (f.dateFrom || f.dateTo) {
      if (f.preset === 'custom' || !f.preset) drawerActiveCount++;
      const range = `${f.dateFrom || '…'} – ${f.dateTo || '…'}`;
      pills.push(`<span class="active-pill">${esc(range)} <button type="button" data-onclick="MyAutoStats.app.removeFilterPill('date')" aria-label="Clear">✕</button></span>`);
    }
    if (f.distBucket && f.distBucket !== 'all') {
      drawerActiveCount++;
      const sel = document.getElementById('f-dist');
      const txt = sel && sel.selectedOptions && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : f.distBucket;
      pills.push(`<span class="active-pill">${esc(txt)} <button type="button" data-onclick="MyAutoStats.app.removeFilterPill('dist')" aria-label="Clear">✕</button></span>`);
    }
    if (f.fuelTier && f.fuelTier !== 'all') {
      drawerActiveCount++;
      const sel = document.getElementById('f-fuel');
      const txt = sel && sel.selectedOptions && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : f.fuelTier;
      pills.push(`<span class="active-pill">${esc(txt)} <button type="button" data-onclick="MyAutoStats.app.removeFilterPill('fuel')" aria-label="Clear">✕</button></span>`);
    }
    if (f.hideShortMoves) {
      drawerActiveCount++;
      pills.push(`<span class="active-pill">${esc(NS.i18n.t('hideShortMoves'))} <button type="button" data-onclick="MyAutoStats.app.removeFilterPill('short')" aria-label="Clear">✕</button></span>`);
    }
    if (f.years || f.months || f.dows) {
      drawerActiveCount++;
      pills.push(`<span class="active-pill">${esc(NS.i18n.t('advFilters'))} <button type="button" data-onclick="MyAutoStats.app.removeFilterPill('adv')" aria-label="Clear">✕</button></span>`);
    }

    if (btnLbl) {
      const baseLbl = NS.i18n.t('btnFilters');
      btnLbl.textContent = drawerActiveCount > 0 ? `${baseLbl} (${drawerActiveCount})` : baseLbl;
    }
    if (countBadge) {
      countBadge.style.display = 'none';
    }
    if (box) {
      box.innerHTML = pills.join('');
      box.style.display = pills.length ? 'flex' : 'none';
    }
  }

  function updateFilterUI() {
    const active = NS.filters.isFilterActive(appState.filterState);
    const shortBtn = document.getElementById('f-short-btn');
    if (shortBtn) shortBtn.classList.toggle('on', Boolean(appState.filterState.hideShortMoves));
    const clr = document.getElementById('f-clear-btn');
    if (clr) clr.style.display = active ? 'inline-flex' : 'none';

    const sum = document.getElementById('f-summary-txt');
    if (sum) {
      const total = appState.stitchedTrips.length;
      const shown = appState.filteredTrips.length;
      sum.textContent = active
        ? (NS.i18n.getLang() === 'pl' ? `${shown} z ${total} tras` : `${shown} of ${total} trips`)
        : `${total} ${NS.utils.pluralTrips(total, NS.i18n.getLang())}`;
    }
    renderActiveFilterPills();
  }

  function syncHintsUI() {
    const enabled = NS.ui.getHintsEnabled();
    const title = NS.i18n.t('hintsToggleTitle');
    document.querySelectorAll('.hints-toggle-btn').forEach(btn => {
      btn.classList.toggle('on', enabled);
      btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
      btn.title = title;
    });
  }

  function toggleHints() {
    const next = !NS.ui.getHintsEnabled();
    NS.ui.setHintsEnabled(next);
    syncHintsUI();
    NS.db.saveSetting('hintsEnabled', next);
    NS.ui.showToast(next ? '💬' : '🔇', NS.i18n.t(next ? 'hintsOnToast' : 'hintsOffToast'), 2200);
  }

  function goTab(id) {
    appState.activeTab = id;
    document.querySelectorAll('.tab').forEach(el => {
      const active = el.dataset.tab === id;
      el.classList.toggle('on', active);
      if (el.getAttribute('role') === 'tab') el.setAttribute('aria-selected', String(active));
    });
    document.querySelectorAll('.mob-tab').forEach(el => el.classList.toggle('on', el.dataset.tab === id));
    document.querySelectorAll('.panel').forEach(el => el.classList.toggle('on', el.id === `p-${id}`));
    closeMobileMenu();
    if (id === 'an' && NS.views && NS.views.analytics && typeof NS.views.analytics.resizeScatter === 'function') {
      requestAnimationFrame(() => NS.views.analytics.resizeScatter());
    }
    const appVisible = document.getElementById('app')?.style.display === 'block';
    if (appVisible) {
      trackEvent('cockpit_tab_view', { tab: id, isDemo: Boolean(appState.isDemo) });
    }
  }

  function isMultiPageSite() {
    const ds = document.documentElement ? document.documentElement.dataset : null;
    return Boolean((ds && ds.multipage === 'true') || root.__MULTIPAGE__);
  }

  function syncBlogLinks(lang) {
    const ds = document.documentElement ? document.documentElement.dataset : null;
    const depth = ds && ds.depth === '0' ? 0 : 1;
    const prefix = depth === 0 ? './' : '../';
    const multi = isMultiPageSite();
    const blogHref = multi
      ? (lang === 'en' ? `${prefix}en/insights/` : `${prefix}pl/analizy/`)
      : (lang === 'en' ? 'https://myautostats.com/en/insights/' : 'https://myautostats.com/pl/analizy/');
    const faqHref = multi
      ? (lang === 'en' ? `${prefix}en/faq/` : `${prefix}pl/faq/`)
      : (lang === 'en' ? 'https://myautostats.com/en/faq/' : 'https://myautostats.com/pl/faq/');
    const wrappedHref = multi
      ? (lang === 'en' ? `${prefix}en/re-auto/` : `${prefix}pl/re-auto/`)
      : (lang === 'en' ? 'https://myautostats.com/en/re-auto/' : 'https://myautostats.com/pl/re-auto/');
    const privHref = multi
      ? (lang === 'en' ? `${prefix}en/privacy/` : `${prefix}pl/prywatnosc/`)
      : (lang === 'en' ? 'https://myautostats.com/en/privacy/' : 'https://myautostats.com/pl/prywatnosc/');
    const guideHref = multi
      ? (lang === 'en' ? `${prefix}en/guide/` : `${prefix}pl/instrukcja/`)
      : (lang === 'en' ? 'https://myautostats.com/en/guide/' : 'https://myautostats.com/pl/instrukcja/');
    const aboutHref = multi
      ? (lang === 'en' ? `${prefix}en/about/` : `${prefix}pl/o-projekcie/`)
      : (lang === 'en' ? 'https://myautostats.com/en/about/' : 'https://myautostats.com/pl/o-projekcie/');
    const contactHref = multi
      ? (lang === 'en' ? `${prefix}en/contact/` : `${prefix}pl/kontakt/`)
      : (lang === 'en' ? 'https://myautostats.com/en/contact/' : 'https://myautostats.com/pl/kontakt/');
    const termsHref = multi
      ? (lang === 'en' ? `${prefix}en/terms/` : `${prefix}pl/regulamin/`)
      : (lang === 'en' ? 'https://myautostats.com/en/terms/' : 'https://myautostats.com/pl/regulamin/');
    const blogTxt = NS.i18n.t('tabBlog');
    const privTxt = lang === 'en' ? 'Privacy' : 'Prywatność';
    const guideTxt = lang === 'en' ? 'User guide' : 'Instrukcja';
    const aboutTxt = lang === 'en' ? 'About' : 'O projekcie';
    const contactTxt = lang === 'en' ? 'Contact' : 'Kontakt';
    const termsTxt = lang === 'en' ? 'Terms' : 'Regulamin';

    const blogTab = document.getElementById('tab-blog-link');
    if (blogTab) blogTab.setAttribute('href', blogHref);
    const faqTab = document.getElementById('tab-faq-link');
    if (faqTab) faqTab.setAttribute('href', faqHref);

    if (typeof document.querySelectorAll === 'function') {
      document.querySelectorAll('[data-blog-link]').forEach(el => el.setAttribute('href', blogHref));
      document.querySelectorAll('[data-faq-link]').forEach(el => el.setAttribute('href', faqHref));
      document.querySelectorAll('[data-blog-txt]').forEach(el => { el.textContent = blogTxt; });
      document.querySelectorAll('[data-wrapped-link]').forEach(el => el.setAttribute('href', wrappedHref));
      document.querySelectorAll('[data-priv-link]').forEach(el => el.setAttribute('href', privHref));
      document.querySelectorAll('[data-priv-txt]').forEach(el => { el.textContent = privTxt; });
      document.querySelectorAll('[data-guide-link]').forEach(el => el.setAttribute('href', guideHref));
      document.querySelectorAll('[data-guide-txt]').forEach(el => { el.textContent = guideTxt; });
      document.querySelectorAll('[data-about-link]').forEach(el => el.setAttribute('href', aboutHref));
      document.querySelectorAll('[data-about-txt]').forEach(el => { el.textContent = aboutTxt; });
      document.querySelectorAll('[data-contact-link]').forEach(el => el.setAttribute('href', contactHref));
      document.querySelectorAll('[data-contact-txt]').forEach(el => { el.textContent = contactTxt; });
      document.querySelectorAll('[data-terms-link]').forEach(el => el.setAttribute('href', termsHref));
      document.querySelectorAll('[data-terms-txt]').forEach(el => { el.textContent = termsTxt; });
      document.querySelectorAll('[data-articles-lang]').forEach(el => {
        el.style.display = el.dataset.articlesLang === lang ? 'flex' : 'none';
      });
      document.querySelectorAll('[data-pl-only]').forEach(el => {
        el.style.display = lang === 'pl' ? '' : 'none';
      });
    }
  }

  function switchLang(lang) {
    const ds = document.documentElement ? document.documentElement.dataset : null;
    const isSubdirLangPage = Boolean(ds && ds.depth === '1');
    const isRootLangPage = Boolean(ds && ds.depth === '0');
    if (isMultiPageSite() && !appState.files.length && typeof window !== 'undefined' && window.location) {
      if (isSubdirLangPage && NS.i18n.getLang() !== lang) {
        window.location.href = lang === 'en' ? '../en/' : '../pl/';
        return;
      }
      if (isRootLangPage && lang === 'en') {
        window.location.href = './en/';
        return;
      }
    }
    NS.i18n.setLang(lang);
    NS.db.saveSetting('lang', lang);
    document.documentElement.lang = lang;
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
    applyI18nToDOM();
    syncUnitUI();
    if (appState.files.length) {
      buildAdvancedFilterCheckboxes(appState.stitchedTrips);
      applyFiltersAndRender();
      if (document.getElementById('year-card-modal')?.classList.contains('open')) {
        renderYearCardModal();
      }
    }
  }

  function applyI18nToDOM() {
    const { t, DICT, getLang } = NS.i18n;
    const L = DICT[getLang()];
    const set = (id, val) => { const el = document.getElementById(id); if (el && el.textContent !== val) el.textContent = val; };

    set('i-bsub', t('appSub'));
    set('i-hero-title', t('heroTitle'));
    set('i-hero-lead', t('heroLead'));
    set('i-trust-1', t('trust1'));
    set('i-trust-2', t('trust2'));
    set('i-trust-3', t('trust3'));
    set('i-trust-4', t('trust4'));
    set('i-demo-btn-txt', t('demoBtn'));
    set('i-demo-hint', t('demoHint'));
    set('i-other-brands-title', t('otherBrandsTitle'));
    set('i-other-brands-desc', t('otherBrandsDesc'));
    set('i-other-brands-btn-txt', t('otherBrandsBtn'));
    const otherBrandsBtn = document.getElementById('i-other-brands-btn');
    if (otherBrandsBtn) otherBrandsBtn.setAttribute('href', t('otherBrandsMailto'));
    set('i-dtitle', t('uploadTitle'));
    set('i-dsub', t('uploadSub'));
    set('i-dbtn', t('uploadBtn'));
    set('i-dnote', t('uploadNote'));
    set('i-steps-title', t('stepsTitle'));
    const stepsList = document.getElementById('i-steps-list');
    if (stepsList) {
      const nextStepsHtml = L.steps.map((s, i) => `<div class="instr-step"><span class="instr-num">${String(i + 1).padStart(2, '0')}</span><span class="instr-txt">${s.text}</span></div>`).join('');
      if (stepsList.innerHTML.replace(/\s+/g, ' ').trim() !== nextStepsHtml.replace(/\s+/g, ' ').trim()) {
        stepsList.innerHTML = nextStepsHtml;
      }
    }
    set('i-loading', t('loading'));
    set('i-global-drop-title', getLang() === 'pl' ? 'Upuść pliki CSV (MyToyota / Lexus / Volvo)' : 'Drop CSV files (MyToyota / Lexus / Volvo)');
    set('i-global-drop-sub', getLang() === 'pl'
      ? 'Dane zostaną połączone lokalnie i od razu otworzą podsumowanie'
      : 'Data merges locally and jumps straight to your dashboard');

    set('i-btn-add', t('btnAddFiles'));
    set('i-btn-exp', t('btnExport'));
    set('i-btn-help-upload-txt', t('btnHelpUpload'));
    set('i-btn-support-top-txt', t('btnSupportTop'));
    const supportTopBtn = document.getElementById('i-btn-support-top');
    if (supportTopBtn) supportTopBtn.title = t('btnSupportTopTitle');
    set('i-mob-support', t('btnSupportMob'));
    set('i-footer-support-txt', t('btnSupportFull'));
    set('yc-support-txt', t('btnSupportFull'));
    set('i-support-badge', t('supportBadge'));
    set('i-support-title', t('supportTitle'));
    set('i-support-sub', t('supportSub'));
    set('i-support-btn-txt', t('btnSupportFull'));
    set('i-backup-ics-btn', getLang() === 'en' ? 'Remind in 90 days (.ics)' : 'Przypomnij za 90 dni (.ics)');
    const ovSupportBtn = document.getElementById('ov-support-btn');
    if (ovSupportBtn) ovSupportBtn.classList.toggle('support-btn-primary', getLang() === 'en');
    const ovSupportSlot = document.getElementById('ov-support-slot');
    if (ovSupportSlot) ovSupportSlot.setAttribute('aria-label', t('supportBadge'));
    const helpBtn = document.getElementById('i-btn-help');
    if (helpBtn) { helpBtn.title = t('btnHelp'); helpBtn.setAttribute('aria-label', t('btnHelp')); }
    const resetBtn = document.getElementById('i-btn-reset');
    if (resetBtn) { resetBtn.title = t('btnReset'); resetBtn.setAttribute('aria-label', t('btnReset')); }
    set('i-btn-reset-txt', t('btnResetShort'));
    syncPrivacyMaskUI();
    syncHintsUI();
    syncUploadSavedBanner();
    const importBar = document.getElementById('csv-import-status');
    if (importBar && importBar.classList.contains('show') && appState.lastImportCounts) {
      const impTxt = document.getElementById('csv-import-status-txt');
      if (impTxt) {
        impTxt.textContent = formatImportStatusMsg(
          appState.lastImportCounts.newAdded,
          appState.lastImportCounts.skippedDups,
          getLang()
        );
      }
    }
    // Also ensure mapper labels localize when switching language while open
    if (document.getElementById('csv-mapper-modal')?.classList.contains('open')) {
      syncMapperLabels();
      if (appState.mapperState) renderMapperPreview();
    }
    const tabFuelEl = document.getElementById('i-tab-fuel');
    if (tabFuelEl) tabFuelEl.textContent = getLang() === 'en' ? 'Fuel Log' : 'Tankowania';
    const upBakEl = document.getElementById('i-upload-backup-link');
    if (upBakEl) upBakEl.textContent = getLang() === 'en'
      ? 'Have a backup? Restore database (.json) →'
      : 'Masz plik backupu? Przywróć bazę (.json) →';
    const mtabFuelEl = document.getElementById('i-mtab-fuel');
    if (mtabFuelEl) mtabFuelEl.textContent = getLang() === 'en' ? 'Fuel' : 'Paliwo';
    const rfDateInp = document.getElementById('rf-date');
    if (rfDateInp && !rfDateInp.value) {
      const now = new Date();
      rfDateInp.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }
    const rfManualInp = document.getElementById('fuel-manual-corr');
    if (rfManualInp && appState.manualCorrPct !== null && Number.isFinite(appState.manualCorrPct) && document.activeElement !== rfManualInp) {
      rfManualInp.value = String(appState.manualCorrPct);
    }
    const mapperBtn = document.getElementById('uerr-mapper-btn');
    if (mapperBtn) {
      mapperBtn.textContent = getLang() === 'pl' ? 'Mapuj kolumny ręcznie →' : 'Map CSV columns manually →';
    }
    set('i-btn-filters', t('btnFilters'));
    set('i-mob-export-lbl', t('mobExportLbl'));
    set('i-mob-yearcard', t('mobYearCard'));
    set('i-mob-png', t('mobPng'));
    set('i-mob-pdf', t('mobPdf'));
    set('i-mob-csv', t('mobCsv'));
    set('i-mob-monthly', t('mobMonthly'));
    set('i-mob-copy', t('mobCopy'));
    set('i-mob-help', t('btnHelp'));
    set('i-mob-reset', t('btnReset'));
    set('yc-sub', t('ycSub'));
    set('yc-preset-12m', t('ycPreset12m'));
    set('yc-preset-active', t('ycPresetActive'));
    set('yc-download-txt', t('ycDownload'));
    set('yc-share-txt', t('ycShare'));
    set('yc-copy-txt', t('ycCopy'));
    set('yc-close-btn', t('ycClose'));
    set('yc-empty-title', t('ycEmptyTitle'));
    set('yc-empty-desc', t('ycEmptyDesc'));
    set('i-exp-png', t('expPng'));
    set('i-exp-png-sub', t('expPngSub'));
    set('i-exp-print', t('expPrint'));
    set('i-exp-print-sub', t('expPrintSub'));
    set('i-exp-csv', t('expCsv'));
    set('i-exp-csv-sub', t('expCsvSub'));
    set('i-exp-monthly', t('expMonthly'));
    set('i-exp-monthly-sub', t('expMonthlySub'));
    set('i-exp-share', t('expShare'));
    set('i-exp-share-sub', t('expShareSub'));

    set('i-tab-ov', t('tabOverview'));
    set('i-tab-tr', t('tabTrips'));
    set('i-tab-an', t('tabAnalytics'));
    set('i-tab-files', t('tabFiles'));
    set('i-tab-blog', t('tabBlog'));
    syncBlogLinks(getLang());
    set('i-mtab-ov', t('mtabOverview'));
    set('i-mtab-tr', t('mtabTrips'));
    set('i-mtab-an', t('mtabAnalytics'));
    set('i-mtab-files', t('mtabFiles'));

    set('i-stitch-lbl', t('stitchLabel'));
    set('i-stitch-off', t('stitchOff'));
    set('i-stitch-5', t('stitch5'));
    set('i-stitch-10', t('stitch10'));
    set('i-stitch-15', t('stitch15'));
    set('i-stitch-30', t('stitch30'));
    set('i-stitch-area', t('stitchArea'));

    set('i-f-from', t('filterDateFrom'));
    set('i-f-to', t('filterDateTo'));
    set('preset-all', t('presetAll'));
    set('preset-30', t('preset30'));
    set('preset-90', t('preset90'));
    set('preset-year', t('presetYear'));
    const sr = document.getElementById('f-search');
    if (sr) sr.placeholder = t('searchPlaceholder');

    set('i-dist-all', t('distAll'));
    set('i-dist-lt5', t('distLt5'));
    set('i-dist-5_20', t('dist5_20'));
    set('i-dist-20_50', t('dist20_50'));
    set('i-dist-gt50', t('distGt50'));
    set('i-fuel-all', t('fuelAll'));
    set('i-fuel-eco', t('fuelEco'));
    set('i-fuel-mid', t('fuelMid'));
    set('i-fuel-high', t('fuelHigh'));
    set('f-short-btn', t('hideShortMoves'));
    set('f-adv-btn', t('advFilters'));
    set('f-clear-btn', t('clearFilters'));
    set('i-adv-year', t('filterYear'));
    set('i-adv-month', t('filterMonth'));
    set('i-adv-dow', t('filterDow'));
    document.querySelectorAll('.f-adv-links span[data-act="all"]').forEach(el => { el.title = t('all'); });
    document.querySelectorAll('.f-adv-links span[data-act="none"]').forEach(el => { el.title = t('none'); });

    set('i-card-monthly', t('cardMonthly'));
    set('i-seg-m-count', t('segTrips'));
    set('i-card-fuel', t('cardFuel'));
    set('i-card-hours', t('cardHours'));
    set('i-seg-a-count', t('segTrips'));
    set('i-card-dow', t('cardDow'));
    set('i-card-corridors', t('cardCorridors'));
    set('i-btn-see-routes', t('seeAllRoutes'));
    set('i-card-freqroutes', t('cardFreqRoutes'));
    set('i-card-triplist', t('cardTripsList'));

    set('i-card-scatter', t('cardScatter'));
    set('i-seg-sc-log', t('scatterLog'));
    set('i-seg-sc-linear', t('scatterLinear'));
    set('i-card-heatmap', t('cardHeatmap'));
    set('i-card-calheat', t('cardCalHeat'));
    set('i-card-fueltrend', t('cardFuelTrend'));
    set('i-card-lenfuel', t('cardLenFuel'));
    set('i-card-spdfuel', t('cardSpdFuel'));
    set('i-card-records', t('cardRecords'));
    set('i-hm-less', t('hmLess'));
    set('i-hm-more', t('hmMore'));
    set('i-calhm-less', t('hmLess'));
    set('i-calhm-more', t('hmMore'));

    set('i-files-title', t('filesTitle'));
    set('i-files-add-btn', t('filesAddBtn'));
    set('i-compare-title', t('compareTitle'));
    set('i-compare-hint', t('compareHint'));
    set('i-compare-run-btn', t('compareRunBtn'));
    set('i-compare-drop-btn', t('compareDropBtn'));

    set('i-help-title', t('helpTitle'));
    set('i-help-sub', t('helpSub'));
    const helpBody = document.getElementById('help-modal-body');
    if (helpBody && Array.isArray(L.helpSections)) {
      const esc = NS.utils.escapeHtml;
      helpBody.innerHTML = L.helpSections.map(sec => `
        <div class="help-section${sec.highlight ? ' highlight' : ''}">
          <div class="help-sec-title">${esc(sec.title)}</div>
          <div class="help-items">
            ${sec.items.map(it => `
              <div class="help-item">
                <div class="help-item-lbl">${esc(it.lbl)}</div>
                <div class="help-item-desc">${esc(it.desc)}</div>
              </div>`).join('')}
          </div>
        </div>`).join('');
    }
  }

  function openHelpModal() {
    document.getElementById('help-modal')?.classList.add('open');
    document.documentElement?.classList.add('modal-open');
    document.body?.classList.add('modal-open');
    const body = document.getElementById('help-modal-body');
    if (body) body.scrollTop = 0;
  }

  function closeHelpModal() {
    document.getElementById('help-modal')?.classList.remove('open');
    document.documentElement?.classList.remove('modal-open');
    document.body?.classList.remove('modal-open');
  }

  function syncUnitUI() {
    if (!NS.utils || !NS.utils.getUnits) return;
    const u = NS.utils.getUnits();
    const isEn = NS.i18n.getLang() === 'en';
    const btnTxt = document.getElementById('unitBtnTxt');
    if (btnTxt) btnTxt.textContent = NS.utils.unitSummaryLabel(u);
    document.querySelectorAll('[data-fuel-unit]').forEach(b => {
      b.classList.toggle('on', b.dataset.fuelUnit === u.fuelUnit);
    });
    document.querySelectorAll('[data-dist-unit]').forEach(b => {
      b.classList.toggle('on', b.dataset.distUnit === u.distUnit);
    });
    document.querySelectorAll('[data-currency]').forEach(b => {
      b.classList.toggle('on', b.dataset.currency === u.currency);
    });
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setTxt('i-unit-fuel-lbl', isEn ? 'Fuel economy' : 'Spalanie');
    setTxt('i-unit-dist-lbl', isEn ? 'Distance' : 'Dystans');
    setTxt('i-unit-cur-lbl', isEn ? 'Currency' : 'Waluta');
    setTxt('i-mob-units-lbl', isEn ? 'Units & currency' : 'Jednostki i waluta');
    const volUnit = NS.utils.volUnitShort(u.fuelUnit);
    const curSym = NS.utils.currencySymbol(u.currency);
    setTxt('i-unit-price-lbl', isEn ? `Fuel price (opt. ${curSym}/${volUnit})` : `Cena paliwa (opc. ${curSym}/${volUnit})`);
    const priceInp = document.getElementById('unit-price-input');
    if (priceInp) {
      const savedPrice = u.fuelPrices && u.fuelPrices[u.currency];
      priceInp.value = savedPrice ? String(savedPrice) : '';
      const exPfx = isEn ? 'e.g.' : 'np.';
      priceInp.placeholder = u.currency === 'PLN'
        ? `${exPfx} 6.00`
        : (u.currency === 'GBP' ? `${exPfx} 1.45` : (u.currency === 'USD' ? `${exPfx} 3.50` : `${exPfx} 1.65`));
    }
  }

  function toggleUnitMenu() {
    const menu = document.getElementById('unitMenu');
    const btn = document.getElementById('unitBtn');
    if (!menu) return;
    document.getElementById('expMenu')?.classList.remove('open');
    const isOpen = menu.classList.toggle('open');
    if (btn) btn.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) syncUnitUI();
  }

  function setUnitOption(key, val) {
    if (!NS.utils || !NS.utils.setUnits) return;
    const patch = {};
    patch[key] = val;
    if (key === 'fuelUnit') {
      patch.distUnit = val === 'l100' ? 'km' : 'mi';
    }
    NS.utils.setUnits(patch);
    syncUnitUI();
    if (appState.files.length) {
      applyFiltersAndRender();
      if (document.getElementById('year-card-modal')?.classList.contains('open')) {
        renderYearCardModal();
      }
    } else if (NS.views && NS.views.fuelLog && typeof NS.views.fuelLog.renderFuelLog === 'function') {
      NS.views.fuelLog.renderFuelLog(appState.refuels, appState.stitchedTrips, appState.activeStats, {
        units: NS.utils.getUnits(),
        fuelType: appState.fuelType,
        applyFuelCorrection: appState.applyFuelCorrection,
        manualCorrPct: appState.manualCorrPct
      });
    }
  }

  function onFuelPriceInput(rawVal) {
    if (!NS.utils || !NS.utils.setUnits || !NS.utils.getUnits) return;
    const u = NS.utils.getUnits();
    const num = Number(String(rawVal || '').replace(',', '.'));
    const nextPrices = {};
    nextPrices[u.currency] = Number.isFinite(num) && num > 0 ? num : null;
    NS.utils.setUnits({ fuelPrices: nextPrices });
    if (appState.files.length) {
      const opts = { addressMode: appState.addressMode, units: NS.utils.getUnits(), isDemo: appState.isDemo };
      NS.views.overview.renderOverview(appState.filteredTrips, appState.activeStats, opts);
    }
  }

  function toggleExpMenu() {
    document.getElementById('unitMenu')?.classList.remove('open');
    document.getElementById('unitBtn')?.setAttribute('aria-expanded', 'false');
    document.getElementById('expMenu')?.classList.toggle('open');
  }

  function downloadTextFile(content, mimeType, filename) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportPNG() {
    document.getElementById('expMenu')?.classList.remove('open');
    const s = appState.activeStats;
    const lang = NS.i18n.getLang();
    if (!s || !s.count) {
      NS.ui.showToast('⚠️', lang === 'pl' ? 'Brak danych do eksportu' : 'No data to export');
      return;
    }
    try {
      const W = 1200;
      const H = 740;
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = W * scale;
      canvas.height = H * scale;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D unavailable');
      ctx.scale(scale, scale);

      const stLbl = appState.stitchOptions.enabled
        ? (lang === 'pl'
            ? `Sklejanie: ≤${appState.stitchOptions.maxGapMinutes} min`
            : `Stitched: ≤${appState.stitchOptions.maxGapMinutes} min`)
        : (lang === 'pl' ? 'Surowe odcinki' : 'Raw trips');

      NS.exp.drawSummaryCard(ctx, W, H, s, {
        lang,
        theme: appState.theme,
        addressMode: appState.addressMode,
        stitchLabel: stLbl,
        units: NS.utils.getUnits()
      });

      const a = document.createElement('a');
      a.download = `myautostats_card_${new Date().toISOString().slice(0, 10)}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
      NS.ui.showToast('🖼️', lang === 'pl' ? 'Zapisano kartę statystyk PNG' : 'Saved PNG summary card');
    } catch (err) {
      NS.ui.showToast('❌', err.message);
    }
  }

  function exportPrintPDF() {
    document.getElementById('expMenu')?.classList.remove('open');
    window.print();
  }

  function exportMergedCSV() {
    document.getElementById('expMenu')?.classList.remove('open');
    const lang = NS.i18n.getLang();
    const { csv, count } = NS.exp.buildTripsExcelCSV(appState.filteredTrips, lang, { addressMode: appState.addressMode, units: NS.utils.getUnits() });
    if (!count) {
      NS.ui.showToast('⚠️', lang === 'pl' ? 'Brak przejazdów do eksportu' : 'No trips to export');
      return;
    }
    const stamp = NS.utils.toISODate(new Date());
    downloadTextFile(csv, 'text/csv;charset=utf-8;', `myautostats_trips_${stamp}.csv`);
    NS.ui.showToast('📥', lang === 'pl' ? `Wyeksportowano ${count} tras do CSV` : `Exported ${count} trips to CSV`);
  }

  function exportMonthlyCSV() {
    document.getElementById('expMenu')?.classList.remove('open');
    const lang = NS.i18n.getLang();
    const { csv, count } = NS.exp.buildMonthlyExcelCSV(appState.activeStats, lang, { units: NS.utils.getUnits() });
    if (!count) {
      NS.ui.showToast('⚠️', lang === 'pl' ? 'Brak miesięcy do eksportu' : 'No months to export');
      return;
    }
    const stamp = NS.utils.toISODate(new Date());
    downloadTextFile(csv, 'text/csv;charset=utf-8;', `myautostats_monthly_${stamp}.csv`);
    NS.ui.showToast('📅', lang === 'pl' ? `Wyeksportowano ${count} mies. do CSV` : `Exported ${count} months to CSV`);
  }

  function fallbackCopyText(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  function copySummaryText() {
    document.getElementById('expMenu')?.classList.remove('open');
    const lang = NS.i18n.getLang();
    const text = NS.exp.buildClipboardSummary(appState.activeStats, lang, { units: NS.utils.getUnits() });
    if (!text) return;

    const onCopied = () => NS.ui.showToast('📋', lang === 'pl' ? 'Skopiowano podsumowanie!' : 'Summary copied!');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onCopied).catch(() => {
        if (fallbackCopyText(text)) onCopied();
      });
    } else if (fallbackCopyText(text)) {
      onCopied();
    }
  }

  function syncYearCardButton() {
    if (!NS.yearCard) return;
    const yr = NS.yearCard.yearCardGetLatestYear(appState.stitchedTrips);
    const btnTxt = document.getElementById('year-card-btn-txt');
    if (btnTxt) btnTxt.textContent = '[re:auto]';
    const presetYr = document.getElementById('yc-preset-year');
    if (presetYr) presetYr.textContent = String(yr);
    const ycTitle = document.getElementById('yc-title');
    if (ycTitle) ycTitle.textContent = `[re:auto] ${yr}`;
  }

  function openYearCardModal() {
    if (!NS.yearCard) return;
    closeMobileMenu();
    document.getElementById('expMenu')?.classList.remove('open');

    syncYearCardButton();
    appState.yearCardPreset = NS.yearCard.yearCardGetDefaultPreset(appState.stitchedTrips, appState.filterState);

    const modal = document.getElementById('year-card-modal');
    if (modal) modal.classList.add('open');
    document.documentElement?.classList.add('modal-open');
    document.body?.classList.add('modal-open');

    renderYearCardModal();
  }

  function closeYearCardModal() {
    document.getElementById('year-card-modal')?.classList.remove('open');
    document.documentElement?.classList.remove('modal-open');
    document.body?.classList.remove('modal-open');
  }

  function setYearCardPreset(preset) {
    if (preset === 'year' || preset === '12m' || preset === 'active') {
      appState.yearCardPreset = preset;
      renderYearCardModal();
    }
  }

  function canUseWebSharePng() {
    if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) return false;
    try {
      const dummy = new File([new Uint8Array([137, 80, 78, 71])], 'test.png', { type: 'image/png' });
      return Boolean(navigator.canShare({ files: [dummy] }));
    } catch (_) {
      return false;
    }
  }

  function canUseClipboardPng() {
    return Boolean(
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.write === 'function' &&
      typeof ClipboardItem !== 'undefined'
    );
  }

  async function renderYearCardModal() {
    if (!NS.yearCard) return;
    const lang = NS.i18n.getLang();
    const hasActive = NS.yearCard.yearCardHasActiveDateFilter(appState.filterState);

    const activeBtn = document.getElementById('yc-preset-active');
    if (activeBtn) activeBtn.style.display = hasActive ? '' : 'none';
    if (appState.yearCardPreset === 'active' && !hasActive) {
      appState.yearCardPreset = 'year';
    }

    document.querySelectorAll('#yc-presets .chip').forEach(btn => {
      btn.classList.toggle('on', btn.dataset.preset === appState.yearCardPreset);
    });

    const filtered = NS.yearCard.yearCardFilterByRange(
      appState.stitchedTrips,
      appState.yearCardPreset,
      appState.filterState
    );
    const data = NS.yearCard.yearCardComputeData(filtered, appState.yearCardPreset, lang);
    appState.yearCardData = data;

    const wrap = document.getElementById('yc-canvas-wrap');
    const empty = document.getElementById('yc-empty');
    const dlBtn = document.getElementById('yc-download-btn');
    const shareBtn = document.getElementById('yc-share-btn');
    const copyBtn = document.getElementById('yc-copy-btn');

    if (!data.eligible) {
      if (wrap) wrap.style.display = 'none';
      if (empty) empty.classList.add('show');
      if (dlBtn) dlBtn.style.display = 'none';
      if (shareBtn) shareBtn.style.display = 'none';
      if (copyBtn) copyBtn.style.display = 'none';
      return;
    }

    if (wrap) wrap.style.display = 'flex';
    if (empty) empty.classList.remove('show');
    if (dlBtn) dlBtn.style.display = '';
    if (shareBtn) shareBtn.style.display = canUseWebSharePng() ? '' : 'none';
    if (copyBtn) copyBtn.style.display = canUseClipboardPng() ? '' : 'none';

    NS.yearCard.yearCardMaybeDebugLog(data);
    const canvas = document.getElementById('year-card-canvas');
    await NS.yearCard.yearCardDrawCanvas(canvas, data, appState.theme, 'telemetry', { units: NS.utils.getUnits() });
  }

  async function downloadYearCardPNG() {
    const canvas = document.getElementById('year-card-canvas');
    const data = appState.yearCardData;
    if (!canvas || !data || !data.eligible) return;
    try {
      const blob = await NS.yearCard.yearCardCanvasToBlob(canvas);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `myautostats-${data.slug}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      NS.ui.showToast('check', NS.i18n.t('ycSavedToast'));
    } catch (err) {
      NS.ui.showToast('⚠️', err.message);
    }
  }

  async function shareYearCardPNG() {
    const canvas = document.getElementById('year-card-canvas');
    const data = appState.yearCardData;
    if (!canvas || !data || !data.eligible || !canUseWebSharePng()) return;
    try {
      const blob = await NS.yearCard.yearCardCanvasToBlob(canvas);
      const file = new File([blob], `myautostats-${data.slug}.png`, { type: 'image/png' });
      await navigator.share({
        files: [file],
        title: data.title
      });
    } catch (err) {
      if (err && err.name !== 'AbortError') {
        NS.ui.showToast('⚠️', err.message);
      }
    }
  }

  async function copyYearCardPNG() {
    const canvas = document.getElementById('year-card-canvas');
    const data = appState.yearCardData;
    if (!canvas || !data || !data.eligible || !canUseClipboardPng()) return;
    try {
      const blob = await NS.yearCard.yearCardCanvasToBlob(canvas);
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      NS.ui.showToast('check', NS.i18n.t('ycCopiedToast'));
    } catch (err) {
      NS.ui.showToast('⚠️', err.message);
    }
  }

  const MAPPER_FIELD_IDS = ['fromTime', 'dist', 'fuel', 'kwh', 'toTime', 'duration', 'fromAddr', 'toAddr', 'cat', 'odometer'];

  function syncMapperLabels() {
    const isEn = NS.i18n.getLang() === 'en';
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setTxt('mapper-title', isEn ? 'CSV Column Mapper (Any Car Brand / App)' : 'Mapowanie kolumn CSV (dowolna marka / aplikacja)');
    setTxt('mapper-sub', isEn
      ? 'Fuelio, Drivvo, Spritmonitor, Hyundai/Kia/VW scripts & EU Data Act exports — 100% local in your browser'
      : 'Fuelio, Drivvo, Spritmonitor, skrypty Hyundai/Kia/VW oraz eksporty EU Data Act — 100% lokalnie w przeglądarce');
    setTxt('mapper-delim-lbl', isEn ? 'Delimiter:' : 'Separator:');
    setTxt('ml-fromTime', isEn ? 'Start / trip date' : 'Data startu / przejazdu');
    setTxt('ml-dist', isEn ? 'Distance' : 'Dystans');
    setTxt('ml-fuel', isEn ? 'Fuel (optional)' : 'Paliwo (opcjonalnie)');
    setTxt('ml-kwh', isEn ? 'Electric energy (kWh)' : 'Energia kWh (PHEV/EV)');
    setTxt('ml-toTime', isEn ? 'End date' : 'Data zakończenia');
    setTxt('ml-duration', isEn ? 'Duration (HH:MM:SS)' : 'Czas trwania (HH:MM:SS)');
    setTxt('ml-fromAddr', isEn ? 'Start address / city' : 'Adres wyjazdu / miasto');
    setTxt('ml-toAddr', isEn ? 'End address' : 'Adres celu');
    setTxt('ml-cat', isEn ? 'Category / notes' : 'Kategoria / notatki');
    setTxt('ml-odometer', isEn ? 'Odometer' : 'Licznik (odometer)');
    setTxt('mapper-save-lbl', isEn ? 'Remember this column layout in browser' : 'Zapamiętaj ten układ kolumn w przeglądarce');
    setTxt('mapper-preview-lbl', isEn ? 'Preview of first 5 rows' : 'Podgląd pierwszych 5 wierszy');
    setTxt('mapper-privacy-note', isEn
      ? 'Your file and saved column layout stay strictly on this device (localStorage + IndexedDB). Zero server uploads.'
      : 'Plik oraz zapisany układ kolumn pozostają wyłącznie na Twoim urządzeniu (localStorage + IndexedDB). Zero wysyłki na serwer.');
    setTxt('mapper-cancel-btn', isEn ? 'Cancel' : 'Anuluj');
    setTxt('mapper-apply-btn', isEn ? 'Import mapped CSV →' : 'Importuj zmapowany CSV →');
    const lblInp = document.getElementById('mapper-profile-label');
    if (lblInp) lblInp.placeholder = isEn ? 'e.g. Fuelio / Skoda EU Data Act' : 'np. Fuelio / Skoda EU Data Act';
  }

  function populateMapperSelects(headerCells, mapping) {
    const noneLbl = NS.i18n.getLang() === 'en' ? '— none —' : '— brak —';
    const esc = NS.utils.escapeHtml;
    const optsHtml = `<option value="-1">${esc(noneLbl)}</option>` +
      headerCells.map((h, i) => `<option value="${i}">${i + 1}. ${esc(h || `(col ${i + 1})`)}</option>`).join('');
    MAPPER_FIELD_IDS.forEach(fid => {
      const sel = document.getElementById(`map-${fid}`);
      if (!sel) return;
      sel.innerHTML = optsHtml;
      const v = mapping[fid];
      sel.value = (Number.isInteger(v) && v >= 0 && v < headerCells.length) ? String(v) : '-1';
    });
    const distUnitSel = document.getElementById('map-distUnit');
    if (distUnitSel) distUnitSel.value = mapping.distUnit || 'km';
    const fuelModeSel = document.getElementById('map-fuelMode');
    if (fuelModeSel) fuelModeSel.value = mapping.fuelMode || 'l100';
  }

  function readMapperMappingFromDOM() {
    const delim = (appState.mapperState && appState.mapperState.delimiter) || ';';
    const m = { delimiter: delim };
    MAPPER_FIELD_IDS.forEach(fid => {
      const sel = document.getElementById(`map-${fid}`);
      m[fid] = sel ? Number(sel.value) : -1;
    });
    m.distUnit = document.getElementById('map-distUnit')?.value || 'km';
    m.fuelMode = document.getElementById('map-fuelMode')?.value || 'l100';
    return NS.csvMapper.sanitizeMapping(m);
  }

  function renderMapperPreview() {
    const st = appState.mapperState;
    if (!st || !NS.csvMapper) return;
    const mapping = readMapperMappingFromDOM();
    const isEn = NS.i18n.getLang() === 'en';
    const esc = NS.utils.escapeHtml;
    const sampleRows = st.insp.previewRows || [];
    const tbl = document.getElementById('mapper-preview-tbl');
    const badge = document.getElementById('mapper-preview-status');
    const applyBtn = document.getElementById('mapper-apply-btn');

    const activeCols = [
      { key: 'fromTime', lbl: isEn ? 'Date' : 'Data' },
      { key: 'dist', lbl: `${isEn ? 'Dist' : 'Dyst.'} (${mapping.distUnit})` },
      { key: 'fuel', lbl: isEn ? 'Fuel' : 'Paliwo' },
      { key: 'kwh', lbl: 'kWh' },
      { key: 'fromAddr', lbl: isEn ? 'From' : 'Wyjazd' },
      { key: 'toAddr', lbl: isEn ? 'To' : 'Cel' },
      { key: 'cat', lbl: isEn ? 'Cat' : 'Kat.' }
    ].filter(c => mapping[c.key] >= 0);

    const sampleCsv = [st.insp.headerCells.join(mapping.delimiter)]
      .concat(sampleRows.map(r => r.map(c => `"${String(c || '').replace(/"/g, '""')}"`).join(mapping.delimiter)))
      .join('\n');
    const previewParsed = NS.csvMapper.parseMappedCSV(sampleCsv, mapping, st.file.name);
    const validCount = previewParsed.trips.length;

    if (badge) {
      badge.textContent = `${validCount} / ${sampleRows.length} OK`;
      badge.className = `mapper-preview-badge ${validCount > 0 ? 'ok' : 'warn'}`;
    }
    if (applyBtn) applyBtn.disabled = validCount === 0;

    if (!tbl) return;
    if (!activeCols.length) {
      tbl.innerHTML = `<tbody><tr><td>${esc(isEn ? 'Select at least Start Date and Distance.' : 'Wybierz co najmniej Datę startu i Dystans.')}</td></tr></tbody>`;
      return;
    }
    const thead = `<thead><tr>${activeCols.map(c => `<th>${esc(c.lbl)}</th>`).join('')}</tr></thead>`;
    const tbody = `<tbody>${sampleRows.map(row => {
      const hasDate = mapping.fromTime >= 0 && Boolean(NS.csvMapper.parseFlexDate(row[mapping.fromTime]));
      const distVal = mapping.dist >= 0 ? NS.csvParser.parseUnitNum(row[mapping.dist]).value : NaN;
      const ok = hasDate && !Number.isNaN(distVal) && distVal >= 0;
      return `<tr class="${ok ? '' : 'is-bad'}">${activeCols.map(c => `<td>${esc(String(row[mapping[c.key]] ?? '—'))}</td>`).join('')}</tr>`;
    }).join('')}</tbody>`;
    tbl.innerHTML = thead + tbody;
  }

  function openCsvMapper(file, rawText, overrideDelimiter) {
    if (!NS.csvMapper || !file || !rawText) return;
    const insp = NS.csvMapper.inspectCSV(rawText, overrideDelimiter);
    const initialMapping = (insp.matchedProfile && insp.matchedProfile.mapping) || insp.guessed;
    appState.mapperState = { file, rawText, delimiter: insp.delimiter, insp };
    syncMapperLabels();
    const isEn = NS.i18n.getLang() === 'en';
    const fnEl = document.getElementById('mapper-file-name');
    if (fnEl) fnEl.textContent = file.name;
    const riEl = document.getElementById('mapper-rows-info');
    if (riEl) riEl.textContent = isEn
      ? `${insp.totalRows} data rows · ${insp.headerCells.length} columns`
      : `${insp.totalRows} wierszy danych · ${insp.headerCells.length} kolumn`;
    document.querySelectorAll('[data-mapper-delim]').forEach(btn => {
      const d = btn.dataset.mapperDelim === 'tab' ? '\t' : btn.dataset.mapperDelim;
      btn.classList.toggle('on', d === insp.delimiter);
    });
    const lblInp = document.getElementById('mapper-profile-label');
    if (lblInp) lblInp.value = (insp.matchedProfile && insp.matchedProfile.label) || '';
    const bhLbl = document.getElementById('ml-brandHint');
    if (bhLbl) bhLbl.textContent = isEn ? 'Brand / app (optional, anonymous stats only)' : 'Marka / aplikacja (opcjonalnie, tylko do statystyk)';
    const bhSel = document.getElementById('mapper-brand-hint');
    if (bhSel) {
      bhSel.value = '';
      if (bhSel.options[0]) bhSel.options[0].textContent = isEn ? 'Prefer not to say' : 'Nie chcę podawać';
      const lastOpt = bhSel.options[bhSel.options.length - 1];
      if (lastOpt && lastOpt.value === 'other') lastOpt.textContent = isEn ? 'Other brand / custom sheet' : 'Inna marka / własny arkusz';
    }
    populateMapperSelects(insp.headerCells, initialMapping);
    renderMapperPreview();
    document.getElementById('csv-mapper-modal')?.classList.add('open');
    trackEvent('csv_mapper_open', { source: 'app', cols: insp.headerCells.length });
  }

  function openMapperForLastFile() {
    if (appState.pendingMapperFile) {
      openCsvMapper(appState.pendingMapperFile.file, appState.pendingMapperFile.rawText);
    }
  }

  function setMapperDelimiter(token) {
    if (!appState.mapperState) return;
    const d = token === 'tab' ? '\t' : token;
    openCsvMapper(appState.mapperState.file, appState.mapperState.rawText, d);
  }

  function onMapperFieldChange() {
    renderMapperPreview();
  }

  function closeCsvMapper() {
    document.getElementById('csv-mapper-modal')?.classList.remove('open');
    appState.mapperState = null;
  }

  async function applyCsvMapper() {
    const st = appState.mapperState;
    if (!st || !NS.csvMapper) return;
    const mapping = readMapperMappingFromDOM();
    const parsed = NS.csvMapper.parseMappedCSV(st.rawText, mapping, st.file.name);
    const isEn = NS.i18n.getLang() === 'en';
    if (!parsed.trips.length) {
      NS.ui.showToast('⚠️', isEn ? 'No valid rows parsed with this mapping.' : 'Nie udało się sparsować żadnego wiersza przy tym mapowaniu.', 4000);
      return;
    }

    if (document.getElementById('mapper-save-cb')?.checked) {
      const label = document.getElementById('mapper-profile-label')?.value || st.file.name.replace(/\.csv$/i, '');
      NS.csvMapper.saveProfile(st.insp.headerCells, mapping, label);
    }

    const wasDemo = appState.isDemo;
    const prevUnique = wasDemo ? 0 : (appState.mergeSummary ? appState.mergeSummary.uniqueCount : 0);
    if (wasDemo) {
      appState.isDemo = false;
      appState.files = [];
      appState.mergeSummary = null;
      const demoBadge = document.getElementById('demo-badge');
      if (demoBadge) demoBadge.style.display = 'none';
    }

    const existingIdx = appState.files.findIndex(f => f.name === st.file.name && f.size === st.file.size);
    const id = existingIdx >= 0 ? appState.files[existingIdx].id : `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const record = {
      id,
      name: st.file.name,
      size: st.file.size,
      addedAt: Date.now(),
      rawText: st.rawText,
      trips: parsed.trips,
      mapperMapping: mapping
    };
    if (existingIdx >= 0) appState.files[existingIdx] = record;
    else appState.files.push(record);

    await NS.db.saveFile({
      id: record.id,
      name: record.name,
      size: record.size,
      addedAt: record.addedAt,
      rawText: record.rawText,
      mapperMapping: record.mapperMapping
    });

    const rawBh = document.getElementById('mapper-brand-hint')?.value || '';
    const allowedBh = ['vw_skoda', 'bmw', 'hyundai_kia', 'renault', 'ford', 'stellantis', 'spritmonitor_fuelio', 'tesla', 'other'];
    const brandHint = allowedBh.indexOf(rawBh) >= 0 ? rawBh : 'unspecified';
    closeCsvMapper();
    appState.pendingMapperFile = null;
    hideUploadError();
    resetFilterControlsQuiet();
    showAppView();
    goTab('ov');
    recomputeAll(true);

    const nowUnique = appState.mergeSummary ? appState.mergeSummary.uniqueCount : 0;
    const newAdded = Math.max(0, nowUnique - prevUnique);
    const skippedDups = Math.max(0, parsed.trips.length - newAdded);
    appState.lastImportCounts = { newAdded, skippedDups };
    const msg = formatImportStatusMsg(newAdded, skippedDups, NS.i18n.getLang());
    showImportStatus(msg);
    NS.ui.showToast('✅', msg, 4500);
    trackEvent('csv_mapper_ok', {
      source: 'app',
      distUnit: mapping.distUnit,
      fuelMode: mapping.fuelMode,
      hasFuel: mapping.fuel >= 0,
      hasKwh: mapping.kwh >= 0,
      brandHint
    });
    if (typeof window !== 'undefined' && window.scrollTo) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  async function addRefuelFromForm(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    const isEn = NS.i18n.getLang() === 'en';
    const u = NS.utils.getUnits();
    const dateVal = document.getElementById('rf-date')?.value || '';
    const rawVol = Number(String(document.getElementById('rf-liters')?.value || '').replace(',', '.'));
    if (!dateVal || !Number.isFinite(rawVol) || rawVol <= 0) {
      NS.ui.showToast('⚠️', isEn ? 'Enter a valid date and fuel volume.' : 'Podaj poprawną datę i ilość paliwa.', 3000);
      return;
    }
    // Convert entered volume to canonical liters (matching active unit switcher)
    const liters = u.fuelUnit === 'mpg_uk' ? rawVol * 4.54609 : (u.fuelUnit === 'mpg_us' ? rawVol * 3.785411784 : rawVol);
    const rawCostStr = String(document.getElementById('rf-cost')?.value || '').trim().replace(',', '.');
    const costVal = rawCostStr === '' ? null : Number(rawCostStr);
    const rawOdoStr = String(document.getElementById('rf-odo')?.value || '').trim().replace(',', '.');
    const odoVal = rawOdoStr === '' ? null : Number(rawOdoStr);
    const odoKm = (odoVal !== null && Number.isFinite(odoVal) && odoVal > 0)
      ? (u.distUnit === 'mi' ? odoVal * 1.609344 : odoVal)
      : null;
    const rawDistStr = String(document.getElementById('rf-dist')?.value || '').trim().replace(',', '.');
    const distVal = rawDistStr === '' ? null : Number(rawDistStr);
    const distKm = (distVal !== null && Number.isFinite(distVal) && distVal > 0)
      ? (u.distUnit === 'mi' ? distVal * 1.609344 : distVal)
      : null;
    const fullTank = Boolean(document.getElementById('rf-full')?.checked);
    const note = String(document.getElementById('rf-note')?.value || '').trim().slice(0, 60);

    const rec = {
      id: `rf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      date: dateVal,
      liters: Number(liters.toFixed(3)),
      cost: costVal !== null && Number.isFinite(costVal) && costVal >= 0 ? Number(costVal.toFixed(2)) : null,
      currency: u.currency,
      odo: odoKm !== null ? Number(odoKm.toFixed(1)) : null,
      dist: distKm !== null ? Number(distKm.toFixed(1)) : null,
      fullTank,
      note
    };
    appState.refuels.push(rec);
    await NS.db.saveRefuel(rec);
    ['rf-liters', 'rf-cost', 'rf-odo', 'rf-dist', 'rf-note'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
    trackEvent('fuel_log_add', { source: 'app', hasOdo: rec.odo !== null, fullTank });
    applyFiltersAndRender();
    NS.ui.showToast('✅', isEn ? 'Refuel saved locally' : 'Zapisano tankowanie lokalnie', 2400);
  }

  async function deleteRefuel(id) {
    if (!id) return;
    appState.refuels = appState.refuels.filter(r => r.id !== id);
    await NS.db.deleteRefuel(id);
    applyFiltersAndRender();
  }

  async function clearAllRefuels() {
    if (!appState.refuels.length) return;
    const isEn = NS.i18n.getLang() === 'en';
    if (typeof confirm === 'function' && !confirm(isEn ? 'Delete all saved refuels from this browser?' : 'Usunąć wszystkie zapisane tankowania z tej przeglądarki?')) return;
    appState.refuels = [];
    await NS.db.clearRefuels();
    applyFiltersAndRender();
    NS.ui.showToast('🗑️', isEn ? 'Refuel log cleared' : 'Wyczyszczono dziennik tankowań', 2400);
  }

  function onFuelCorrToggle(checked) {
    appState.applyFuelCorrection = Boolean(checked);
    NS.db.saveSetting('applyFuelCorrection', appState.applyFuelCorrection);
    trackEvent('fuel_corr_toggle', { source: 'app', enabled: appState.applyFuelCorrection });
    applyFiltersAndRender();
  }

  function onManualFuelCorrInput(rawVal) {
    const s = String(rawVal || '').trim().replace(',', '.');
    if (s === '') {
      appState.manualCorrPct = null;
      NS.db.saveSetting('manualCorrPct', null);
    } else {
      const n = Number(s);
      if (Number.isFinite(n) && n >= -30 && n <= 40) {
        appState.manualCorrPct = n;
        NS.db.saveSetting('manualCorrPct', n);
      }
    }
    applyFiltersAndRender();
  }

  function onFuelTypeChange(val) {
    if (val === 'petrol' || val === 'diesel' || val === 'lpg') {
      appState.fuelType = val;
      NS.db.saveSetting('fuelType', val);
      applyFiltersAndRender();
    }
  }

  async function exportJsonBackup() {
    const isEn = NS.i18n.getLang() === 'en';
    try {
      const payload = await NS.db.exportBackupData();
      const d = new Date();
      const dateTag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      downloadTextFile(JSON.stringify(payload, null, 2), 'application/json;charset=utf-8', `myautostats-backup-${dateTag}.json`);
      trackEvent('backup_export_json', {
        source: 'app',
        hasFiles: payload.files.length > 0,
        hasRefuels: payload.refuels.length > 0
      });
      NS.ui.showToast('💾', isEn
        ? `Backup exported (${payload.files.length} CSV, ${payload.refuels.length} refuels)`
        : `Zapisano backup (${payload.files.length} CSV, ${payload.refuels.length} tankowań)`, 3400);
    } catch (e) {
      NS.ui.showToast('⚠️', isEn ? `Backup failed: ${e.message}` : `Nie udało się zapisać backupu: ${e.message}`, 4000);
    }
  }

  function downloadReminderIcs() {
    const lang = NS.i18n.getLang();
    const isEn = lang === 'en';
    const pad2 = n => String(n).padStart(2, '0');
    const now = new Date();
    const dtStart = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
    const dtEnd = new Date(dtStart.getTime() + 24 * 60 * 60 * 1000);
    const fmtDate = d => `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}`;
    const fmtStamp = d => `${fmtDate(d)}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`;
    const url = `https://myautostats.com/${isEn ? 'en' : 'pl'}/?utm_source=calendar&utm_medium=retention`;
    const summary = isEn
      ? 'MyAutoStats: Export fresh car CSV & save JSON backup'
      : 'MyAutoStats: Zgraj nowy plik CSV i zrób backup JSON';
    const desc = isEn
      ? `Quarterly check-in: export your latest trip CSV from your car app (MyToyota / Lexus Link+ / Volvo Cars), drop it into MyAutoStats to track seasonal fuel trends, and save a local .json backup.\\n\\n${url}`
      : `Kwartalne przypomnienie: wyeksportuj świeży plik CSV z aplikacji auta (MyToyota / Lexus Link+ / Volvo Cars), wrzuć go do MyAutoStats (porównanie sezonów) i zapisz lokalny backup .json.\\n\\n${url}`;
    const uid = `myautostats-90d-${fmtDate(dtStart)}@myautostats.com`;
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//MyAutoStats//Retention Reminder//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${fmtStamp(now)}`,
      `DTSTART;VALUE=DATE:${fmtDate(dtStart)}`,
      `DTEND;VALUE=DATE:${fmtDate(dtEnd)}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${desc}`,
      `URL:${url}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${summary}`,
      'TRIGGER:PT9H',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
      ''
    ].join('\r\n');
    downloadTextFile(ics, 'text/calendar;charset=utf-8', `myautostats-reminder-${fmtDate(dtStart)}.ics`);
    trackEvent('reminder_ics_download', { lang });
    NS.ui.showToast('📅', isEn
      ? 'Calendar reminder (.ics) saved — import to Google / Apple Calendar'
      : 'Zapisano przypomnienie (.ics) — dodaj do Kalendarza Google / Apple', 4000);
  }

  async function importJsonBackupFile(file) {
    if (!file) return;
    const isEn = NS.i18n.getLang() === 'en';
    const mode = document.getElementById('backup-restore-mode')?.value === 'merge' ? 'merge' : 'replace';
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = await NS.db.importBackupData(parsed, { mode });
      const [settings, refuels, savedFiles] = await Promise.all([
        NS.db.getSettings(),
        NS.db.getAllRefuels(),
        NS.db.getAllFiles()
      ]);
      if (settings.stitchOptions) appState.stitchOptions = Object.assign(appState.stitchOptions, settings.stitchOptions);
      appState.addressMode = settings.privacyMask ? 'masked' : 'exact';
      appState.applyFuelCorrection = Boolean(settings.applyFuelCorrection);
      appState.manualCorrPct = (settings.manualCorrPct !== undefined && settings.manualCorrPct !== null && settings.manualCorrPct !== '')
        ? Number(settings.manualCorrPct)
        : null;
      if (settings.fuelType === 'diesel' || settings.fuelType === 'lpg' || settings.fuelType === 'petrol') {
        appState.fuelType = settings.fuelType;
      }
      if (settings.theme === 'dark' || settings.theme === 'light') applyTheme(settings.theme);
      appState.refuels = refuels;
      appState.isDemo = false;
      appState.files = savedFiles.map(parseStoredFileRecord).filter(f => f.trips.length > 0);
      syncSettingsControls();
      syncUnitUI();
      syncPrivacyMaskUI();
      if (appState.files.length) {
        hideUploadError();
        resetFilterControlsQuiet();
        showAppView();
        goTab('files');
        recomputeAll(true);
      } else {
        updateTopbarAndBadges();
        syncUploadSavedBanner();
      }
      trackEvent('backup_import_json', {
        source: 'app',
        mode,
        hasFiles: res.filesCount > 0,
        hasRefuels: res.refuelsCount > 0
      });
      NS.ui.showToast('✅', isEn
        ? `Restored ${res.filesCount} CSV, ${res.refuelsCount} refuels, ${res.profilesCount} mapper profiles`
        : `Przywrócono ${res.filesCount} CSV, ${res.refuelsCount} tankowań, ${res.profilesCount} profili mappera`, 4500);
    } catch (e) {
      NS.ui.showToast('⚠️', isEn ? `Invalid backup file: ${e.message}` : `Nieprawidłowy plik backupu: ${e.message}`, 4500);
    }
  }

  NS.app = {
    init,
    showUploadView,
    showAppView,
    getFiles,
    loadDemoData,
    removeFile,
    clearAllDatabase,
    onStitchSettingChange,
    onAdvCbChange,
    selectAllAdvGroup,
    onDateInputChange,
    applyDatePreset,
    onFilterFieldChange,
    onSearchFocus,
    onSearchInput,
    onSearchKeyDown,
    pickSearchSuggestion,
    clearSearchInput,
    openCorridorInTrips,
    toggleFilterDrawer,
    hideImportStatus,
    removeFilterPill,
    toggleAdvFilters,
    toggleHideShortMoves,
    resetAllFilters,
    goTab,
    switchLang,
    toggleTheme,
    toggleHints,
    togglePrivacyMask,
    toggleMobileMenu,
    closeMobileMenu,
    openHelpModal,
    closeHelpModal,
    openYearCardModal,
    closeYearCardModal,
    setYearCardPreset,
    downloadYearCardPNG,
    shareYearCardPNG,
    copyYearCardPNG,
    toggleUnitMenu,
    setUnitOption,
    onFuelPriceInput,
    openCsvMapper,
    openMapperForLastFile,
    setMapperDelimiter,
    onMapperFieldChange,
    closeCsvMapper,
    applyCsvMapper,
    addRefuelFromForm,
    deleteRefuel,
    clearAllRefuels,
    onFuelCorrToggle,
    onManualFuelCorrInput,
    onFuelTypeChange,
    exportJsonBackup,
    downloadReminderIcs,
    importJsonBackupFile,
    toggleExpMenu,
    exportPNG,
    exportPrintPDF,
    exportMergedCSV,
    exportMonthlyCSV,
    copySummaryText
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
