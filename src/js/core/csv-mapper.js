(function (root) {
  'use strict';

  const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});

  const PROFILES_KEY = 'myautostats_csv_profiles';
  const MAX_PROFILES = 25;
  const MI_TO_KM = 1.609344;
  const UK_MPG_FACTOR = 282.4809363;
  const US_MPG_FACTOR = 235.2145833;
  const US_GAL_L = 3.785411784;
  const UK_GAL_L = 4.54609;

  let memProfiles = {};

  function storageGet() {
    try {
      if (typeof localStorage === 'undefined' || !localStorage) return memProfiles;
      const raw = localStorage.getItem(PROFILES_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return memProfiles;
    }
  }

  function storageSet(obj) {
    memProfiles = Object.assign({}, obj);
    try {
      if (typeof localStorage !== 'undefined' && localStorage) {
        localStorage.setItem(PROFILES_KEY, JSON.stringify(memProfiles));
      }
    } catch (_) {}
  }

  function normalizeHeader(s) {
    return String(s || '')
      .replace(/^\uFEFF/, '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  function buildHeaderSignature(headerCells) {
    const norm = (headerCells || []).map(normalizeHeader).filter(Boolean).slice().sort();
    const joined = norm.join('|');
    let h = 5381;
    for (let i = 0; i < joined.length; i++) {
      h = ((h << 5) + h) ^ joined.charCodeAt(i);
    }
    return `sig_${(h >>> 0).toString(36)}_${norm.length}`;
  }

  function getProfiles() {
    return storageGet();
  }

  function saveProfile(headerCells, mapping, label) {
    if (!headerCells || !headerCells.length || !mapping) return null;
    const sig = buildHeaderSignature(headerCells);
    const all = Object.assign({}, storageGet());
    all[sig] = {
      sig,
      label: String(label || '').trim().slice(0, 60) || 'Custom CSV',
      headerCount: headerCells.length,
      savedAt: Date.now(),
      mapping: sanitizeMapping(mapping)
    };
    const keys = Object.keys(all);
    if (keys.length > MAX_PROFILES) {
      keys.sort((a, b) => (all[a].savedAt || 0) - (all[b].savedAt || 0));
      for (let i = 0; i < keys.length - MAX_PROFILES; i++) delete all[keys[i]];
    }
    storageSet(all);
    return all[sig];
  }

  function findProfile(headerCells) {
    if (!headerCells || !headerCells.length) return null;
    const sig = buildHeaderSignature(headerCells);
    const all = storageGet();
    return all[sig] || null;
  }

  function deleteProfile(sig) {
    const all = Object.assign({}, storageGet());
    if (all[sig]) {
      delete all[sig];
      storageSet(all);
      return true;
    }
    return false;
  }

  function sanitizeMapping(m) {
    const idx = v => {
      const n = Number(v);
      return Number.isInteger(n) && n >= 0 ? n : -1;
    };
    const distUnit = m.distUnit === 'mi' ? 'mi' : 'km';
    const validFuelModes = ['l100', 'liters', 'mpg_uk', 'mpg_us', 'gal_uk', 'gal_us'];
    const fuelMode = validFuelModes.includes(m.fuelMode) ? m.fuelMode : 'l100';
    return {
      delimiter: m.delimiter === ',' || m.delimiter === '\t' || m.delimiter === ';' ? m.delimiter : ';',
      fromTime: idx(m.fromTime),
      toTime: idx(m.toTime),
      duration: idx(m.duration),
      dist: idx(m.dist),
      distUnit,
      fuel: idx(m.fuel),
      fuelMode,
      kwh: idx(m.kwh),
      fromAddr: idx(m.fromAddr),
      toAddr: idx(m.toAddr),
      cat: idx(m.cat),
      odometer: idx(m.odometer)
    };
  }

  function detectBestDelimiter(sampleLine) {
    const line = String(sampleLine || '').replace(/^\uFEFF/, '');
    const counts = [
      { d: ';', n: (line.match(/;/g) || []).length },
      { d: ',', n: (line.match(/,/g) || []).length },
      { d: '\t', n: (line.match(/\t/g) || []).length }
    ];
    counts.sort((a, b) => b.n - a.n);
    return counts[0].n > 0 ? counts[0].d : ';';
  }

  function detectFuelMode(hdr) {
    const s = normalizeHeader(hdr);
    if (s.includes('mpg') && s.includes('us')) return 'mpg_us';
    if (s.includes('mpg') && s.includes('uk')) return 'mpg_uk';
    if (s.includes('mpg')) return 'mpg_us';
    if (s.includes('gal') && s.includes('uk')) return 'gal_uk';
    if (s.includes('gal')) return 'gal_us';
    if (s.includes('l/100') || s.includes('l100') || s.includes('consumption') || s.includes('zużycie') || s.includes('zuzycie') || s.includes('avg') || s.includes('średn')) {
      if (!s.includes('litre') && !s.includes('liter') && !s.includes('litr') && !/\(l\)/.test(s) && !s.includes('quantity') && !s.includes('volume')) {
        return 'l100';
      }
    }
    if (s.includes('litre') || s.includes('liter') || s.includes('litr') || s.includes('quantity') || s.includes('volume') || s.includes('ilość') || s.includes('ilosc') || /\(l\)/.test(s) || /\bl\b/.test(s)) {
      return 'liters';
    }
    return 'l100';
  }

  function detectDistUnit(hdr) {
    const s = normalizeHeader(hdr);
    if (/\(mi\)|\[mi\]|\bmiles\b|\bmile\b|\smi$/.test(s)) return 'mi';
    return 'km';
  }

  function guessMapping(headerCells, delimiter) {
    const h = (headerCells || []).map(normalizeHeader);
    const pick = (pred, exclude) => h.findIndex((s, i) => !(exclude && exclude.includes(i)) && pred(s));

    const kwh = pick(s => s.includes('kwh') || s.includes('battery') || s.includes('bateri') || s.includes('akumulator') || s.includes('energi') || s.includes('electric'));
    const fromTime = pick(s => (
      s === 'started' || s.startsWith('started') || s.includes('start time') || s.includes('start date') ||
      s.includes('data wyjazdu') || s.includes('data rozpoczęcia') || s.includes('data rozpoczecia') ||
      s.includes('departure') || s.includes('timestamp') || s.includes('datetime') ||
      s === 'date' || s === 'data' || s.includes('data ') || s.startsWith('date')
    ));
    const toTime = pick(s => (
      s === 'stopped' || s.startsWith('stopped') || s === 'end' || s.includes('end time') || s.includes('end date') ||
      s.includes('data przyjazdu') || s.includes('data zakończenia') || s.includes('data zakonczenia') ||
      s.includes('arrival') || s.includes('koniec') || s.includes('stop time')
    ), [fromTime]);
    const duration = pick(s => s.includes('duration') || s.includes('czas trwania') || s.includes('elapsed') || s.includes('drive time'), [fromTime, toTime]);
    const odometer = pick(s => s.includes('odometer') || s.includes('licznik') || s.includes('przebieg') || s === 'odo' || s.startsWith('odo ') || s.startsWith('odo('));
    const fuel = pick(s => (
      s.includes('fuel') || s.includes('paliw') || s.includes('l/100') || s.includes('mpg') ||
      s.includes('consumption') || s.includes('zużycie') || s.includes('zuzycie') ||
      s.includes('litres') || s.includes('liters') || s.includes('litr') ||
      s.includes('volume') || s.includes('quantity') || s.includes('gallon')
    ), [kwh]);
    const dist = pick(s => (
      s.includes('distance') || s.includes('dystans') || s.includes('trip length') ||
      s.includes('trip dist') || s.includes('driven') || s === 'km' || s === 'mi' || s === 'miles' ||
      s.includes('distance (') || s.includes('(km)') || s.includes('(mi)') || s.includes('odległość') || s.includes('odleglosc')
    ), [fuel, kwh, odometer]);
    const fromAddr = pick(s => (
      s.includes('start address') || s.includes('start location') || s.includes('origin') ||
      s.includes('adres pocz') || s === 'from' || s === 'wyjazd' || s.includes('miejsce wyjazdu') || s === 'city' || s === 'miasto'
    ), [fromTime, toTime]);
    const toAddr = pick(s => (
      s.includes('end address') || s.includes('end location') || s.includes('destination') ||
      s.includes('adres końc') || s.includes('adres konc') || s === 'to' || s === 'cel' || s.includes('miejsce docelowe')
    ), [fromTime, toTime, fromAddr]);
    const cat = pick(s => s.includes('category') || s.includes('kategoria') || s === 'type' || s === 'typ' || s.includes('purpose') || s.includes('tag') || s.includes('notes') || s.includes('uwagi'));

    return sanitizeMapping({
      delimiter: delimiter || ';',
      fromTime,
      toTime,
      duration,
      dist,
      distUnit: dist >= 0 ? detectDistUnit(headerCells[dist]) : 'km',
      fuel,
      fuelMode: fuel >= 0 ? detectFuelMode(headerCells[fuel]) : 'l100',
      kwh,
      fromAddr,
      toAddr,
      cat,
      odometer
    });
  }

  function parseFlexDate(raw) {
    if (!raw) return null;
    const s = String(raw).trim().replace(/^["']|["']$/g, '');
    if (!s) return null;

    if (NS.utils && typeof NS.utils.parseDate === 'function') {
      const iso = NS.utils.parseDate(s);
      if (iso) return iso;
    }

    // DD.MM.YYYY[ HH:mm[:ss]] or DD/MM/YYYY[ HH:mm[:ss]] or DD-MM-YYYY
    const mEu = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:[T\s]+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
    if (mEu) {
      const dd = Number(mEu[1]);
      const mm = Number(mEu[2]);
      const yyyy = Number(mEu[3]);
      const hh = mEu[4] !== undefined ? Number(mEu[4]) : 12;
      const mi = mEu[5] !== undefined ? Number(mEu[5]) : 0;
      const ss = mEu[6] !== undefined ? Number(mEu[6]) : 0;
      if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
        const dt = new Date(yyyy, mm - 1, dd, hh, mi, ss);
        if (!Number.isNaN(dt.getTime()) && dt.getMonth() === mm - 1 && dt.getDate() === dd) return dt;
      }
    }

    // YYYY-MM-DD[ HH:mm[:ss]] or YYYY/MM/DD
    const mIso = s.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
    if (mIso) {
      const yyyy = Number(mIso[1]);
      const mm = Number(mIso[2]);
      const dd = Number(mIso[3]);
      const hh = mIso[4] !== undefined ? Number(mIso[4]) : 12;
      const mi = mIso[5] !== undefined ? Number(mIso[5]) : 0;
      const ss = mIso[6] !== undefined ? Number(mIso[6]) : 0;
      if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
        const dt = new Date(yyyy, mm - 1, dd, hh, mi, ss);
        if (!Number.isNaN(dt.getTime()) && dt.getMonth() === mm - 1 && dt.getDate() === dd) return dt;
      }
    }

    return null;
  }

  function inspectCSV(rawText, overrideDelimiter) {
    const cleanText = String(rawText || '').replace(/^\uFEFF/, '').trim();
    if (!cleanText) {
      return { delimiter: ';', headerCells: [], rows: [], previewRows: [], totalRows: 0, signature: '', guessed: sanitizeMapping({}), matchedProfile: null };
    }
    const nl = cleanText.search(/\r?\n/);
    const firstLine = nl >= 0 ? cleanText.slice(0, nl) : cleanText;
    const delimiter = overrideDelimiter || detectBestDelimiter(firstLine);
    const records = NS.csvParser.parseCSVRecords(cleanText, delimiter);
    const headerCells = (records[0] || []).map(c => String(c || '').trim());
    const rows = records.slice(1);
    const signature = buildHeaderSignature(headerCells);
    const matchedProfile = findProfile(headerCells);
    const guessed = guessMapping(headerCells, delimiter);
    return {
      delimiter,
      headerCells,
      rows,
      previewRows: rows.slice(0, 5),
      totalRows: rows.length,
      signature,
      guessed,
      matchedProfile
    };
  }

  function parseMappedCSV(rawText, rawMapping, fileName) {
    const cleanText = String(rawText || '').replace(/^\uFEFF/, '').trim();
    const mapping = sanitizeMapping(rawMapping || {});
    if (!cleanText || mapping.fromTime < 0 || mapping.dist < 0) {
      return { brand: 'custom', trips: [], totalRows: 0, badDateRows: 0, colsDetected: false };
    }

    const records = NS.csvParser.parseCSVRecords(cleanText, mapping.delimiter);
    if (records.length < 2) {
      return { brand: 'custom', trips: [], totalRows: 0, badDateRows: 0, colsDetected: false };
    }

    const dataRows = records.slice(1);
    const parseUnitNum = NS.csvParser.parseUnitNum;
    const parseDurationMs = NS.csvParser.parseDurationMs;
    const parseAddress = NS.utils.parseAddress;
    let badDateRows = 0;
    const trips = [];

    for (let i = 0; i < dataRows.length; i++) {
      const cells = dataRows[i];
      if (!cells || cells.length < 2) continue;

      const fromIso = String(cells[mapping.fromTime] ?? '').trim();
      const fromTime = parseFlexDate(fromIso);
      if (!fromTime) {
        badDateRows++;
        continue;
      }

      const rawDistObj = parseUnitNum(cells[mapping.dist]);
      if (Number.isNaN(rawDistObj.value) || rawDistObj.value < 0) continue;
      const distKm = mapping.distUnit === 'mi' ? rawDistObj.value * MI_TO_KM : rawDistObj.value;
      const distDec = rawDistObj.decimals;

      const fromMs = fromTime.getTime();
      const toRaw = mapping.toTime >= 0 ? String(cells[mapping.toTime] ?? '').trim() : '';
      const toTime = toRaw ? parseFlexDate(toRaw) : null;
      let dms = 0;
      let finalToTime = fromTime;
      if (toTime && toTime.getTime() >= fromMs) {
        finalToTime = toTime;
        dms = toTime.getTime() - fromMs;
      } else if (mapping.duration >= 0) {
        dms = parseDurationMs(cells[mapping.duration]);
        finalToTime = new Date(fromMs + dms);
      }
      const toMs = finalToTime.getTime();
      const mins = dms / 60000;
      const avgSpd = mins > 0 && distKm > 0 ? (distKm / mins) * 60 : 0;

      let fuel = NaN;
      let fuelLiters = NaN;
      let fuelDec = -1;
      if (mapping.fuel >= 0) {
        const fObj = parseUnitNum(cells[mapping.fuel]);
        if (!Number.isNaN(fObj.value) && fObj.value >= 0) {
          fuelDec = fObj.decimals;
          const v = fObj.value;
          if (mapping.fuelMode === 'l100') {
            fuel = v;
            fuelLiters = distKm > 0 ? (distKm * v) / 100 : 0;
          } else if (mapping.fuelMode === 'liters') {
            fuelLiters = v;
            fuel = distKm > 0 ? (v / distKm) * 100 : NaN;
          } else if (mapping.fuelMode === 'mpg_uk') {
            fuel = v > 0 ? UK_MPG_FACTOR / v : NaN;
            fuelLiters = !Number.isNaN(fuel) && distKm > 0 ? (distKm * fuel) / 100 : 0;
          } else if (mapping.fuelMode === 'mpg_us') {
            fuel = v > 0 ? US_MPG_FACTOR / v : NaN;
            fuelLiters = !Number.isNaN(fuel) && distKm > 0 ? (distKm * fuel) / 100 : 0;
          } else if (mapping.fuelMode === 'gal_us') {
            fuelLiters = v * US_GAL_L;
            fuel = distKm > 0 ? (fuelLiters / distKm) * 100 : NaN;
          } else if (mapping.fuelMode === 'gal_uk') {
            fuelLiters = v * UK_GAL_L;
            fuel = distKm > 0 ? (fuelLiters / distKm) * 100 : NaN;
          }
        }
      }
      const hasFuel = !Number.isNaN(fuel) && fuel >= 0;

      let kwh = NaN;
      let kwhDec = -1;
      let hasKwh = false;
      let kwhPer100 = NaN;
      if (mapping.kwh >= 0) {
        const kObj = parseUnitNum(cells[mapping.kwh]);
        if (!Number.isNaN(kObj.value) && kObj.value >= 0) {
          kwh = kObj.value;
          kwhDec = kObj.decimals;
          hasKwh = true;
          kwhPer100 = distKm > 0 ? (kwh / distKm) * 100 : NaN;
        }
      }

      let endOdo = null;
      if (mapping.odometer >= 0) {
        const oObj = parseUnitNum(cells[mapping.odometer]);
        if (!Number.isNaN(oObj.value) && oObj.value >= 0) {
          endOdo = mapping.distUnit === 'mi' ? oObj.value * MI_TO_KM : oObj.value;
        }
      }

      const fromAddr = mapping.fromAddr >= 0 ? String(cells[mapping.fromAddr] ?? '').trim() : '';
      const toAddr = mapping.toAddr >= 0 ? String(cells[mapping.toAddr] ?? '').trim() : '';
      const cat = mapping.cat >= 0 ? (String(cells[mapping.cat] ?? '').trim() || 'Prywatne') : 'Prywatne';
      const isEvZero = (hasFuel && fuel === 0) || (!hasFuel && hasKwh && kwh > 0);

      trips.push({
        id: `${fromMs}_${toMs}_${i}`,
        brand: 'custom',
        fromIso: fromTime.toISOString(),
        fromAddr,
        toAddr,
        fromParsed: parseAddress(fromAddr),
        toParsed: parseAddress(toAddr),
        fromTime,
        fromMs,
        toTime: finalToTime,
        toMs,
        dist: distKm,
        distDec,
        fuel,
        fuelDec,
        hasFuel,
        fuelLiters,
        isEvZero,
        kwh,
        kwhDec,
        hasKwh,
        kwhPer100,
        endOdo,
        dms,
        avgSpd,
        cat,
        sourceFile: fileName || 'CSV'
      });
    }

    return {
      brand: 'custom',
      trips,
      totalRows: dataRows.length,
      badDateRows,
      colsDetected: trips.length > 0
    };
  }

  NS.csvMapper = {
    PROFILES_KEY,
    buildHeaderSignature,
    getProfiles,
    saveProfile,
    findProfile,
    deleteProfile,
    detectBestDelimiter,
    guessMapping,
    parseFlexDate,
    inspectCSV,
    parseMappedCSV,
    sanitizeMapping
  };
})(typeof window !== 'undefined' ? window : globalThis);
