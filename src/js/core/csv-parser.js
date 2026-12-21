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

  function detectDelimiter(headerLine) {
    const semi = (headerLine.match(/;/g) || []).length;
    const tab = (headerLine.match(/\t/g) || []).length;
    const comma = (headerLine.match(/,/g) || []).length;
    if (semi >= 3) return ';';
    if (tab >= 3) return '\t';
    if (comma >= 3) return ',';
    return ';';
  }

  function detectToyotaColumns(headerCells) {
    const h = headerCells.map(s => s.trim().toLowerCase());
    const fromIdx = h.findIndex(s => s === 'wyjazd' || s === 'from' || s === 'start' || s === 'departure' || s === 'start address');
    const toIdx = h.findIndex(s => s === 'cel' || s === 'to' || s === 'destination' || s === 'arrival' || s === 'end address');
    const distIdx = h.findIndex(s => s.includes('dystans') || s.includes('distance') || s.includes('km)'));
    const fuelIdx = h.findIndex(s => s.includes('paliwa') || s.includes('fuel') || s.includes('l/100'));
    const catIdx = h.findIndex(s => s.includes('kategoria') || s.includes('category') || s.includes('trip type'));

    const fromTimeIdx = fromIdx >= 0 ? fromIdx + 1 : 1;
    const toTimeIdx = toIdx >= 0 ? toIdx + 1 : 3;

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
    const lines = cleanText.split(/\r?\n/).filter(l => l.trim().length > 0);

    if (lines.length < 2) {
      return {
        brand: 'toyota',
        trips: [],
        totalRows: 0,
        badDateRows: 0,
        colsDetected: false
      };
    }

    const delimiter = detectDelimiter(lines[0]);
    const headerCells = splitCSVLine(lines[0], delimiter);
    const cols = detectToyotaColumns(headerCells);
    const dataLines = lines.slice(1);

    let badDateRows = 0;
    const trips = [];

    for (let i = 0; i < dataLines.length; i++) {
      const cells = splitCSVLine(dataLines[i], delimiter);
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

      const fuel = parseNum(rawFuelStr);
      const distDec = countDecimals(rawDistStr);
      const fuelDec = countDecimals(rawFuelStr);

      const fromMs = fromTime.getTime();
      const toMs = toTime ? toTime.getTime() : fromMs;
      const dms = Math.max(0, toMs - fromMs);
      const mins = dms / 60000;
      const avgSpd = mins > 0 && dist > 0 ? (dist / mins) * 60 : 0;

      const hasFuel = !Number.isNaN(fuel) && fuel >= 0;
      const fuelLiters = hasFuel && dist > 0 ? (dist * fuel) / 100 : NaN;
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
      totalRows: dataLines.length,
      badDateRows,
      colsDetected: cols.detected
    };
  }

  NS.csvParser = {
    splitCSVLine,
    detectDelimiter,
    detectToyotaColumns,
    parseToyotaCSV
  };
})(typeof window !== 'undefined' ? window : globalThis);
