(function (root) {
  'use strict';

  const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});

  function splitCSVLine(line, delimiter) {
    const cells = [];
    let cur = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        cells.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    cells.push(cur);
    return cells;
  }

  function parseCSVRecords(rawText, delimiter) {
    const records = [];
    let row = [];
    let cur = '';
    let inQuotes = false;
    const text = String(rawText || '');

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '"') {
        if (inQuotes && text[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        row.push(cur);
        cur = '';
      } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cur);
        cur = '';
        if (row.some(c => c.trim().length > 0)) {
          records.push(row);
        }
        row = [];
      } else {
        cur += ch;
      }
    }
    row.push(cur);
    if (row.some(c => c.trim().length > 0)) {
      records.push(row);
    }
    return records;
  }

  function detectDelimiter(headerLine) {
    const semi = (headerLine.match(/;/g) || []).length;
    const tab = (headerLine.match(/\t/g) || []).length;
    const comma = (headerLine.match(/,/g) || []).length;
    if (semi >= 3) return ';';
    if (tab >= 3) return '\t';
    if (comma >= 3) return ',';
    return ';';
  }

  function isFuelHeader(col) {
    return (
      col.includes('paliwa') ||
      col.includes('zużycie') ||
      col.includes('zuzycie') ||
      col.includes('fuel') ||
      col.includes('l/100') ||
      col.includes('mpg') ||
      col.includes('consumption')
    );
  }

  function isBatteryHeader(col) {
    return (
      col.includes('battery') ||
      col.includes('kwh') ||
      col.includes('bateri') ||
      col.includes('akumulator') ||
      col.includes('energi') ||
      col.includes('electric') ||
      col.includes('elektr')
    );
  }

  function isOdometerHeader(col) {
    return col.includes('odometer') || col.includes('licznik') || col.includes('przebieg');
  }

  function parseUnitNum(rawStr) {
    const { parseNum, countDecimals } = NS.utils;
    if (rawStr === undefined || rawStr === null) return { value: NaN, decimals: -1 };
    const cleaned = String(rawStr)
      .trim()
      .replace(/^["']|["']$/g, '')
      .replace(/\s*(?:kwh|wh|litres|liters|litrów|litrow|litry|litr|l|km|mi)\s*$/i, '')
      .trim();
    if (!cleaned || cleaned === '-' || cleaned === '—') return { value: NaN, decimals: -1 };
    // Reject leftover trailing letters (e.g. "1,2 foo")
    if (/[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(cleaned)) return { value: NaN, decimals: -1 };
    const val = parseNum(cleaned);
    return {
      value: val,
      decimals: Number.isNaN(val) ? -1 : countDecimals(cleaned)
    };
  }

  function parseDurationMs(rawStr) {
    if (!rawStr) return 0;
    const s = String(rawStr).trim().replace(/^["']|["']$/g, '');
    const m3 = s.match(/^(\d+):(\d{1,2}):(\d{1,2})$/);
    if (m3) return ((+m3[1]) * 3600 + (+m3[2]) * 60 + (+m3[3])) * 1000;
    const m2 = s.match(/^(\d{1,2}):(\d{1,2})$/);
    if (m2) return ((+m2[1]) * 60 + (+m2[2])) * 1000;
    return 0;
  }

  function detectVolvoColumns(headerCells) {
    const h = headerCells.map(s => s.trim().toLowerCase());
    const startedIdx = h.findIndex(s => s === 'started' || s.startsWith('started') || s.includes('początek') || s.includes('poczatek') || s.includes('data rozpoczęcia') || s.includes('data rozpoczecia'));
    const stoppedIdx = h.findIndex(s => s === 'stopped' || s.startsWith('stopped') || s.includes('koniec') || s.includes('data zakończenia') || s.includes('data zakonczenia'));
    const durIdx = h.findIndex(s => s.includes('duration') || s.includes('czas trwania'));
    const kwhIdx = h.findIndex(s => isBatteryHeader(s));
    const fuelIdx = h.findIndex((s, idx) => idx !== kwhIdx && !isBatteryHeader(s) && isFuelHeader(s));
    const distIdx = h.findIndex((s, idx) => {
      if (idx === fuelIdx || idx === kwhIdx || isFuelHeader(s) || isBatteryHeader(s) || isOdometerHeader(s)) return false;
      return s.includes('distance') || s.includes('dystans') || s.includes('trip length');
    });
    const fromIdx = h.findIndex(s => s.includes('start address') || s.includes('adres początkowy') || s.includes('adres poczatkowy') || s === 'wyjazd' || s === 'from');
    const toIdx = h.findIndex(s => s.includes('end address') || s.includes('adres końcowy') || s.includes('adres koncowy') || s === 'cel' || s === 'to');
    const startOdoIdx = h.findIndex(s => isOdometerHeader(s) && (s.includes('start') || s.includes('pocz')));
    const endOdoIdx = h.findIndex(s => isOdometerHeader(s) && (s.includes('end') || s.includes('końc') || s.includes('konc')));
    const catIdx = h.findIndex(s => s.includes('category') || s.includes('kategoria') || s === 'type');

    const fuelColHdr = fuelIdx >= 0 ? h[fuelIdx] : '';
    const fuelIsLiters = fuelIdx >= 0
      && (fuelColHdr.includes('litre') || fuelColHdr.includes('liter') || fuelColHdr.includes('litr') || /\(l\)/.test(fuelColHdr))
      && !fuelColHdr.includes('l/100')
      && !fuelColHdr.includes('mpg');

    const hasVolvoSignature = kwhIdx >= 0 || startOdoIdx >= 0 || endOdoIdx >= 0 || (startedIdx >= 0 && stoppedIdx >= 0 && (durIdx >= 0 || fuelIsLiters));

    return {
      brand: 'volvo',
      started: startedIdx,
      stopped: stoppedIdx,
      duration: durIdx,
      dist: distIdx,
      fromAddr: fromIdx,
      toAddr: toIdx,
      startOdo: startOdoIdx,
      endOdo: endOdoIdx,
      fuel: fuelIdx,
      fuelIsLiters,
      kwh: kwhIdx,
      cat: catIdx,
      detected: hasVolvoSignature && startedIdx >= 0 && distIdx >= 0
    };
  }

  function detectFormat(headerCells) {
    const volvo = detectVolvoColumns(headerCells);
    if (volvo.detected) return 'volvo';
    return 'toyota';
  }

  function parseVolvoCSV(rawText, fileName) {
    const { parseDate, parseAddress } = NS.utils;
    const cleanText = String(rawText || '').replace(/^\uFEFF/, '');
    const firstLineEnd = cleanText.search(/\r?\n/);
    const headerSample = firstLineEnd >= 0 ? cleanText.slice(0, firstLineEnd) : cleanText;

    if (!headerSample.trim()) {
      return { brand: 'volvo', trips: [], totalRows: 0, badDateRows: 0, colsDetected: false };
    }

    const delimiter = detectDelimiter(headerSample);
    const records = parseCSVRecords(cleanText, delimiter);
    if (records.length < 2) {
      return { brand: 'volvo', trips: [], totalRows: 0, badDateRows: 0, colsDetected: false };
    }

    const cols = detectVolvoColumns(records[0]);
    const dataRows = records.slice(1);
    let badDateRows = 0;
    const trips = [];

    for (let i = 0; i < dataRows.length; i++) {
      const cells = dataRows[i];
      if (cells.length < 4) continue;

      const fromIso = (cells[cols.started] || '').trim();
      const fromTime = parseDate(fromIso);
      if (!fromTime) {
        badDateRows++;
        continue;
      }

      const toTimeRaw = cols.stopped >= 0 ? parseDate(cells[cols.stopped]) : null;
      const durMsFallback = cols.duration >= 0 ? parseDurationMs(cells[cols.duration]) : 0;
      const fromMs = fromTime.getTime();
      const toMs = toTimeRaw ? toTimeRaw.getTime() : (durMsFallback > 0 ? fromMs + durMsFallback : fromMs);
      const toTime = toTimeRaw || new Date(toMs);
      const dms = Math.max(0, toMs - fromMs);

      const distParsed = parseUnitNum(cells[cols.dist]);
      const dist = distParsed.value;
      if (Number.isNaN(dist) || dist < 0) continue;

      const fuelParsed = cols.fuel >= 0 ? parseUnitNum(cells[cols.fuel]) : { value: NaN, decimals: -1 };
      const hasFuel = !Number.isNaN(fuelParsed.value) && fuelParsed.value >= 0;
      let fuelLiters = NaN;
      let fuel = NaN;
      if (hasFuel) {
        if (cols.fuelIsLiters) {
          fuelLiters = fuelParsed.value;
          fuel = dist > 0 ? (fuelLiters / dist) * 100 : 0;
        } else {
          fuel = fuelParsed.value;
          fuelLiters = dist > 0 ? (dist * fuel) / 100 : 0;
        }
      }

      const kwhParsed = cols.kwh >= 0 ? parseUnitNum(cells[cols.kwh]) : { value: NaN, decimals: -1 };
      const hasKwh = !Number.isNaN(kwhParsed.value) && kwhParsed.value >= 0;
      const kwh = hasKwh ? kwhParsed.value : NaN;
      const kwhPer100 = hasKwh && dist > 0 ? (kwh / dist) * 100 : NaN;

      const startOdoParsed = cols.startOdo >= 0 ? parseUnitNum(cells[cols.startOdo]) : { value: NaN };
      const endOdoParsed = cols.endOdo >= 0 ? parseUnitNum(cells[cols.endOdo]) : { value: NaN };
      const startOdo = !Number.isNaN(startOdoParsed.value) && startOdoParsed.value >= 0 ? startOdoParsed.value : null;
      const endOdo = !Number.isNaN(endOdoParsed.value) && endOdoParsed.value >= 0 ? endOdoParsed.value : null;

      const fromAddr = cols.fromAddr >= 0 ? (cells[cols.fromAddr] || '').trim() : '';
      const toAddr = cols.toAddr >= 0 ? (cells[cols.toAddr] || '').trim() : '';
      const fromParsed = parseAddress(fromAddr);
      const toParsed = parseAddress(toAddr);
      const mins = dms / 60000;
      const avgSpd = mins > 0 && dist > 0 ? (dist / mins) * 60 : 0;
      const isEvZero = hasFuel && fuelLiters === 0;
      const rawCat = cols.cat >= 0 ? (cells[cols.cat] || '').trim() : '';
      const cat = rawCat || (hasKwh ? (isEvZero ? 'EV' : 'PHEV') : 'Prywatne');

      trips.push({
        id: `${fromMs}_${toMs}`,
        brand: 'volvo',
        fromIso,
        fromAddr,
        toAddr,
        fromParsed,
        toParsed,
        fromTime,
        fromMs,
        toTime,
        toMs,
        dist,
        distDec: distParsed.decimals,
        fuel,
        fuelDec: hasFuel ? (cols.fuelIsLiters ? Math.max(fuelParsed.decimals, 2) : fuelParsed.decimals) : -1,
        hasFuel,
        fuelLiters,
        isEvZero,
        hasKwh,
        kwh,
        kwhDec: kwhParsed.decimals,
        kwhPer100,
        startOdo,
        endOdo,
        dms,
        avgSpd,
        cat,
        sourceFile: fileName || 'CSV'
      });
    }

    return {
      brand: 'volvo',
      trips,
      totalRows: dataRows.length,
      badDateRows,
      colsDetected: cols.detected
    };
  }

  function parseCSV(rawText, fileName) {
    const cleanText = String(rawText || '').replace(/^\uFEFF/, '');
    const firstLineEnd = cleanText.search(/\r?\n/);
    const headerSample = firstLineEnd >= 0 ? cleanText.slice(0, firstLineEnd) : cleanText;
    if (!headerSample.trim()) {
      return { brand: 'unknown', trips: [], totalRows: 0, badDateRows: 0, colsDetected: false };
    }
    const delimiter = detectDelimiter(headerSample);
    const records = parseCSVRecords(headerSample, delimiter);
    const headerCells = records.length ? records[0] : [];
    const format = detectFormat(headerCells);
    if (format === 'volvo') {
      return parseVolvoCSV(rawText, fileName);
    }
    return parseToyotaCSV(rawText, fileName);
  }

  function isDateHeader(col) {
    return (
      col === '' ||
      col.includes('data') ||
      col.includes('date') ||
      col.includes('time') ||
      col.includes('start') ||
      col.includes('departure') ||
      col.includes('arrival') ||
      col.includes('wyjazd') ||
      col.includes('przyjazd')
    );
  }

  function detectToyotaColumns(headerCells) {
    const h = headerCells.map(s => s.trim().toLowerCase());
    const fromIdx = h.findIndex(s => s === 'wyjazd' || s === 'from' || s === 'start' || s === 'departure' || s === 'start address');
    const toIdx = h.findIndex(s => s === 'cel' || s === 'to' || s === 'end' || s === 'destination' || s === 'arrival' || s === 'end address');
    const fuelIdx = h.findIndex(s => isFuelHeader(s));
    const distIdx = h.findIndex((s, idx) => {
      if (idx === fuelIdx || isFuelHeader(s)) return false;
      return s.includes('dystans') || s.includes('distance') || s.includes('trip length') || s.includes('(km)') || s.includes('(mi)');
    });
    const catIdx = h.findIndex(s => s.includes('kategoria') || s.includes('category') || s.includes('trip type') || s === 'type');

    const pickTimeIdx = (baseIdx, fallbackIdx) => {
      if (baseIdx >= 0 && baseIdx + 1 < h.length && baseIdx + 1 !== toIdx && baseIdx + 1 !== distIdx && baseIdx + 1 !== fuelIdx && isDateHeader(h[baseIdx + 1])) {
        return baseIdx + 1;
      }
      return fallbackIdx;
    };

    const fromTimeIdx = pickTimeIdx(fromIdx, 1);
    const toTimeIdx = pickTimeIdx(toIdx, 3);

    return {
      brand: 'toyota',
      fromAddr: fromIdx >= 0 ? fromIdx : 0,
      fromTime: fromTimeIdx,
      toAddr: toIdx >= 0 ? toIdx : 2,
      toTime: toTimeIdx,
      dist: distIdx >= 0 ? distIdx : 4,
      fuel: fuelIdx >= 0 ? fuelIdx : 5,
      cat: catIdx >= 0 ? catIdx : 6,
      detected: fromIdx >= 0 && distIdx >= 0
    };
  }

  function parseToyotaCSV(rawText, fileName) {
    const { parseNum, countDecimals, parseDate, parseAddress } = NS.utils;
    const cleanText = String(rawText || '').replace(/^\uFEFF/, '');
    const firstLineEnd = cleanText.search(/\r?\n/);
    const headerSample = firstLineEnd >= 0 ? cleanText.slice(0, firstLineEnd) : cleanText;

    if (!headerSample.trim()) {
      return {
        brand: 'toyota',
        trips: [],
        totalRows: 0,
        badDateRows: 0,
        colsDetected: false
      };
    }

    const delimiter = detectDelimiter(headerSample);
    const records = parseCSVRecords(cleanText, delimiter);

    if (records.length < 2) {
      return {
        brand: 'toyota',
        trips: [],
        totalRows: 0,
        badDateRows: 0,
        colsDetected: false
      };
    }

    const headerCells = records[0];
    const cols = detectToyotaColumns(headerCells);
    const dataRows = records.slice(1);

    let badDateRows = 0;
    const trips = [];

    for (let i = 0; i < dataRows.length; i++) {
      const cells = dataRows[i];
      if (cells.length < 4) continue;

      const fromAddr = (cells[cols.fromAddr] || '').trim();
      const fromIso = (cells[cols.fromTime] || '').trim();
      const fromTime = parseDate(fromIso);
      const toAddr = (cells[cols.toAddr] || '').trim();
      const toTime = parseDate(cells[cols.toTime]);

      if (!fromTime) {
        badDateRows++;
        continue;
      }

      const rawDistStr = cells[cols.dist] ?? '';
      const rawFuelStr = cells[cols.fuel] ?? '';
      const dist = parseNum(rawDistStr);
      if (Number.isNaN(dist) || dist < 0) continue;

      const parsedFuel = parseNum(rawFuelStr);
      const fuel = !Number.isNaN(parsedFuel) && parsedFuel >= 0 ? parsedFuel : NaN;
      const distDec = countDecimals(rawDistStr);
      const fuelDec = Number.isNaN(fuel) ? -1 : countDecimals(rawFuelStr);

      const fromMs = fromTime.getTime();
      const toMs = toTime ? toTime.getTime() : fromMs;
      const dms = Math.max(0, toMs - fromMs);
      const mins = dms / 60000;
      const avgSpd = mins > 0 && dist > 0 ? (dist / mins) * 60 : 0;

      const hasFuel = !Number.isNaN(fuel) && fuel >= 0;
      const fuelLiters = hasFuel ? (dist > 0 ? (dist * fuel) / 100 : 0) : NaN;
      const isEvZero = hasFuel && fuel === 0;
      const cat = cols.cat >= 0 ? (cells[cols.cat] || '').trim() || 'Prywatne' : 'Prywatne';

      const fromParsed = parseAddress(fromAddr);
      const toParsed = parseAddress(toAddr);

      trips.push({
        id: `${fromMs}_${toMs}`,
        brand: 'toyota',
        fromIso,
        fromAddr,
        toAddr,
        fromParsed,
        toParsed,
        fromTime,
        fromMs,
        toTime: toTime || fromTime,
        toMs,
        dist,
        distDec,
        fuel,
        fuelDec,
        hasFuel,
        fuelLiters,
        isEvZero,
        dms,
        avgSpd,
        cat,
        sourceFile: fileName || 'CSV'
      });
    }

    return {
      brand: 'toyota',
      trips,
      totalRows: dataRows.length,
      badDateRows,
      colsDetected: cols.detected
    };
  }

  NS.csvParser = {
    splitCSVLine,
    parseCSVRecords,
    detectDelimiter,
    detectToyotaColumns,
    parseToyotaCSV,
    detectVolvoColumns,
    parseVolvoCSV,
    detectFormat,
    parseUnitNum,
    parseDurationMs,
    parseCSV
  };
})(typeof window !== 'undefined' ? window : globalThis);
