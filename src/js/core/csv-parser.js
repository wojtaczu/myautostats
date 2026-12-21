(function (root) {
  'use strict';

  const NS = (root.Roadlytics = root.Roadlytics || {});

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
    const toIdx = h.findIndex(s => s === 'cel' || s === 'to' || s === 'destination' || s === 'arrival' || s === 'end address');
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
    parseToyotaCSV
  };
})(typeof window !== 'undefined' ? window : globalThis);
