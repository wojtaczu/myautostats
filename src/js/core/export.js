(function (root) {
  'use strict';

  const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});

  function csvCell(val, delimiter) {
    const sep = delimiter || ';';
    if (val === null || val === undefined) return '';
    let str = String(val).replace(/\r\n|\r|\n/g, ' ');
    const isPlainNegativeNum = /^-\d+(?:[.,]\d+)?$/.test(str.trim());
    if (!isPlainNegativeNum && /^[\s]*[=+\-@|]/.test(str)) {
      str = "'" + str;
    }
    if (str.includes(sep) || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function fmtNumComma(num, decimals) {
    return typeof num === 'number' && Number.isFinite(num)
      ? num.toFixed(decimals).replace('.', ',')
      : '';
  }

  function buildTripsExcelCSV(trips, lang, options) {
    const list = Array.isArray(trips) ? [...trips] : [];
    if (!list.length) return { csv: '', count: 0 };

    const isMasked = Boolean(options && options.addressMode === 'masked');
    const { toISODate, formatTime, placeLabel } = NS.utils;
    list.sort((a, b) => b.fromMs - a.fromMs || b.toMs - a.toMs);

    const isEn = lang === 'en';
    const u = (options && options.units) || (NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km' });
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
    const vLbl = NS.utils.volUnitShort(u.fuelUnit);
    const sLbl = NS.utils.speedUnitLabel(u.distUnit);
    const hasOdo = list.some(tr =>
      (typeof tr.startOdo === 'number' && Number.isFinite(tr.startOdo)) ||
      (typeof tr.endOdo === 'number' && Number.isFinite(tr.endOdo))
    );
    const headers = isEn
      ? ['Date', 'Start', 'End', 'From', 'To', `Distance (${dLbl})`, `Fuel (${fLbl})`, `Fuel (${vLbl})`, 'Drive time (min)', `Avg speed (${sLbl})`, 'Segments', 'Category']
      : ['Data', 'Start', 'Koniec', 'Wyjazd', 'Cel', `Dystans (${dLbl})`, `Spalanie (${fLbl})`, `Paliwo (${vLbl})`, 'Czas jazdy (min)', `Śr. prędkość (${sLbl})`, 'Odcinki', 'Kategoria'];
    if (hasOdo) {
      headers.push(
        isEn ? `Start odometer (${dLbl})` : `Licznik start (${dLbl})`,
        isEn ? `End odometer (${dLbl})` : `Licznik koniec (${dLbl})`
      );
    }

    const lines = [headers.join(';')];
    for (const tr of list) {
      const mins = tr.dms > 0 ? Math.round(tr.dms / 60000) : 0;
      const fromVal = isMasked ? placeLabel(tr, 'from', 'masked') : (tr.fromAddr || '');
      const toVal = isMasked ? placeLabel(tr, 'to', 'masked') : (tr.toAddr || '');
      const distVal = NS.utils.convertDist(tr.dist, u.distUnit);
      const fuelVal = tr.hasFuel ? NS.utils.convertFuelEcon(tr.fuel, u.fuelUnit) : null;
      const volVal = tr.hasFuel ? NS.utils.convertVolume(tr.fuelLiters, u.fuelUnit) : null;
      const spdVal = tr.avgSpd > 0 ? NS.utils.convertSpeed(tr.avgSpd, u.distUnit) : 0;
      const row = [
        csvCell(toISODate(tr.fromTime)),
        csvCell(formatTime(tr.fromTime)),
        csvCell(formatTime(tr.toTime)),
        csvCell(fromVal),
        csvCell(toVal),
        fmtNumComma(distVal, 2),
        fuelVal !== null ? fmtNumComma(fuelVal, u.fuelUnit === 'l100' ? 2 : 1) : '',
        volVal !== null ? fmtNumComma(volVal, 2) : '',
        String(mins),
        spdVal > 0 ? fmtNumComma(spdVal, 1) : '',
        String(tr.segmentCount || 1),
        csvCell(tr.cat || '')
      ];
      if (hasOdo) {
        const sOdo = typeof tr.startOdo === 'number' && Number.isFinite(tr.startOdo) ? NS.utils.convertDist(tr.startOdo, u.distUnit) : null;
        const eOdo = typeof tr.endOdo === 'number' && Number.isFinite(tr.endOdo) ? NS.utils.convertDist(tr.endOdo, u.distUnit) : null;
        row.push(
          sOdo !== null ? fmtNumComma(sOdo, 1) : '',
          eOdo !== null ? fmtNumComma(eOdo, 1) : ''
        );
      }
      lines.push(row.join(';'));
    }

    return {
      csv: '\uFEFF' + lines.join('\r\n'),
      count: list.length
    };
  }

  function buildMonthlyExcelCSV(stats, lang, options) {
    if (!stats || !Array.isArray(stats.monthly) || !stats.monthly.length) {
      return { csv: '', count: 0 };
    }

    const isEn = lang === 'en';
    const u = (options && options.units) || (NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km' });
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
    const vLbl = NS.utils.volUnitShort(u.fuelUnit);
    const headers = isEn
      ? ['Month', 'Trips', `Distance (${dLbl})`, `Fuel (${vLbl})`, `Weighted avg fuel (${fLbl})`, 'Drive time (min)']
      : ['Miesiąc', 'Przejazdy', `Dystans (${dLbl})`, `Paliwo (${vLbl})`, `Śr. ważone spalanie (${fLbl})`, 'Czas jazdy (min)'];

    const lines = [headers.join(';')];
    for (const m of stats.monthly) {
      const ym = `${m.year}-${String(m.month + 1).padStart(2, '0')}`;
      const mins = m.driveMs > 0 ? Math.round(m.driveMs / 60000) : 0;
      const distVal = NS.utils.convertDist(m.dist, u.distUnit);
      const volVal = NS.utils.convertVolume(m.liters, u.fuelUnit);
      const fuelVal = m.weightedFuel !== null && m.weightedFuel !== undefined ? NS.utils.convertFuelEcon(m.weightedFuel, u.fuelUnit) : null;
      const row = [
        csvCell(ym),
        String(m.count || 0),
        fmtNumComma(distVal, 2),
        fmtNumComma(volVal, 2),
        fuelVal !== null ? fmtNumComma(fuelVal, u.fuelUnit === 'l100' ? 2 : 1) : '',
        String(mins)
      ];
      lines.push(row.join(';'));
    }

    return {
      csv: '\uFEFF' + lines.join('\r\n'),
      count: stats.monthly.length
    };
  }

  function formatCorridorLine(c, idx, isEn, u) {
    const route = c.isLoop ? `${c.labelA} ↻` : `${c.labelA} ↔ ${c.labelB}`;
    const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const fuelTxt = c.weightedFuel !== null ? `${NS.utils.convertFuelEconNum(c.weightedFuel, fDec, u.fuelUnit)} ${fLbl}` : '—';
    const distVal = NS.utils.convertDist(c.totalDist, u.distUnit);
    const unit = NS.utils.pluralTrips(c.totalCount, isEn ? 'en' : 'pl');
    return `  ${idx + 1}. ${route} — ${c.totalCount}× (${distVal.toFixed(0)} ${dLbl}, ${fuelTxt}, ${c.totalCount} ${unit})`;
  }

  function buildClipboardSummary(stats, lang, options) {
    if (!stats || !stats.count) return '';
    const { formatDate, formatDuration, convertDist, convertVolume, convertFuelEconNum, distUnitLabel, fuelUnitLabel, fuelUnitShort, volUnitShort, estimateFuelCost, formatCurrency } = NS.utils;
    const u = (options && options.units) || (NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km', currency: 'PLN' });
    const dLbl = distUnitLabel(u.distUnit);
    const fLbl = fuelUnitLabel(u.fuelUnit);
    const fShort = fuelUnitShort(u.fuelUnit);
    const vLbl = volUnitShort(u.fuelUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const isEn = lang === 'en';
    const span = `${formatDate(stats.minTime, lang)} – ${formatDate(stats.maxTime, lang)}`;
    const estCost = estimateFuelCost(stats.totalLiters, u);
    const costSuffix = estCost !== null ? ` (≈ ${formatCurrency(estCost, u.currency, lang)})` : '';

    const lines = isEn
      ? [
          `MyAutoStats (https://myautostats.com) · ${span}`,
          `Trips: ${stats.count} (${stats.activeDaysCount} active days)`,
          `Distance: ${convertDist(stats.totalDist, u.distUnit).toFixed(1)} ${dLbl} (avg ${convertDist(stats.avgDist, u.distUnit).toFixed(1)} ${dLbl}/trip)`,
          `Weighted fuel: ${convertFuelEconNum(stats.weightedFuel, fDec, u.fuelUnit)} ${fLbl} · Fuel used: ${convertVolume(stats.totalLiters, u.fuelUnit).toFixed(1)} ${vLbl}${costSuffix}`,
          `Drive time: ${formatDuration(stats.totalDriveMs)}`
        ]
      : [
          `MyAutoStats (https://myautostats.com) · ${span}`,
          `Przejazdy: ${stats.count} (${stats.activeDaysCount} dni jazdy)`,
          `Dystans: ${convertDist(stats.totalDist, u.distUnit).toFixed(1)} ${dLbl} (śr. ${convertDist(stats.avgDist, u.distUnit).toFixed(1)} ${dLbl}/jazdę)`,
          `Ważone spalanie: ${convertFuelEconNum(stats.weightedFuel, fDec, u.fuelUnit)} ${fLbl} · Zużyte paliwo: ${convertVolume(stats.totalLiters, u.fuelUnit).toFixed(1)} ${vLbl}${costSuffix}`,
          `Czas jazdy: ${formatDuration(stats.totalDriveMs)}`
        ];

    if (stats.seasonal) {
      const { warm, cold } = stats.seasonal;
      const parts = [];
      if (warm && warm.count > 0) {
        parts.push(
          isEn
            ? `Warm (Apr–Oct): ${convertFuelEconNum(warm.weightedFuel, fDec, u.fuelUnit)} ${fShort} (${warm.count} trips)`
            : `Ciepłe (Kwi–Paź): ${convertFuelEconNum(warm.weightedFuel, fDec, u.fuelUnit)} ${fShort} (${warm.count} jazd)`
        );
      }
      if (cold && cold.count > 0) {
        parts.push(
          isEn
            ? `Cold (Nov–Mar): ${convertFuelEconNum(cold.weightedFuel, fDec, u.fuelUnit)} ${fShort} (${cold.count} trips)`
            : `Chłodne (Lis–Mar): ${convertFuelEconNum(cold.weightedFuel, fDec, u.fuelUnit)} ${fShort} (${cold.count} jazd)`
        );
      }
      if (parts.length) {
        lines.push((isEn ? 'Seasons: ' : 'Sezony: ') + parts.join(' | '));
      }
    }

    const eff = stats.records && stats.records.mostEfficient;
    if (eff) {
      const thrVal = convertDist(stats.fuelMinDistThreshold, u.distUnit);
      const thrStr = u.distUnit === 'mi' ? thrVal.toFixed(1) : String(stats.fuelMinDistThreshold);
      lines.push(
        isEn
          ? `Best efficiency (≥${thrStr} ${dLbl}): ${convertFuelEconNum(eff.fuel, fDec, u.fuelUnit)} ${fLbl} (${convertDist(eff.dist, u.distUnit).toFixed(1)} ${dLbl})`
          : `Rekord eko (≥${thrStr} ${dLbl}): ${convertFuelEconNum(eff.fuel, fDec, u.fuelUnit)} ${fLbl} (${convertDist(eff.dist, u.distUnit).toFixed(1)} ${dLbl})`
      );
    }

    if (Array.isArray(stats.corridors) && stats.corridors.length) {
      lines.push(isEn ? 'Top corridors:' : 'Najczęstsze korytarze:');
      stats.corridors.slice(0, 3).forEach((c, idx) => {
        lines.push(formatCorridorLine(c, idx, isEn, u));
      });
    }

    return lines.join('\n');
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function fillRoundedRect(ctx, x, y, w, h, r, fillStyle, strokeStyle) {
    roundedRectPath(ctx, x, y, w, h, r);
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function fitText(ctx, text, maxWidth) {
    const s = String(text || '');
    if (ctx.measureText(s).width <= maxWidth) return s;
    let lo = 0;
    let hi = s.length;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (ctx.measureText(s.slice(0, mid) + '…').width <= maxWidth) lo = mid;
      else hi = mid - 1;
    }
    return lo > 0 ? s.slice(0, lo) + '…' : '…';
  }

  function drawSummaryCard(ctx, w, h, stats, opts) {
    if (!ctx || !stats || !stats.count) return;
    const { formatDateFull, formatDuration, placeLabel } = NS.utils;
    const options = opts || {};
    const lang = options.lang === 'en' ? 'en' : 'pl';
    const isEn = lang === 'en';
    const isDark = options.theme === 'dark';

    const p = isDark
      ? {
          bg: '#090d13',
          card: '#0d1418',
          card2: '#141e24',
          brd: '#2c353b',
          tx: '#f4f4e7',
          tx2: '#c8c7bc',
          mu: '#94938a',
          accent: '#e06a45',
          grn: '#98a84b',
          grnBg: '#1c2415',
          grnBrd: '#394726',
          ylw: '#d89b3c',
          red: '#e06a45',
          blu: '#7ba3b8'
        }
      : {
          bg: '#d7d7d0',
          card: '#f7f6f3',
          card2: '#ecebe5',
          brd: '#b5b4ae',
          tx: '#1a1614',
          tx2: '#53504c',
          mu: '#66635f',
          accent: '#bd4a28',
          grn: '#6e7a34',
          grnBg: '#e4e8d4',
          grnBrd: '#9aa568',
          ylw: '#a66f1c',
          red: '#bd4a28',
          blu: '#3d6378'
        };

    const serif = '"Chakra Petch", "Barlow", sans-serif';
    const sans = '"Barlow", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    const mono = '"B612 Mono", ui-monospace, Menlo, Consolas, monospace';

    // Flat editorial background
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, w, h);

    // Outer square architectural frame
    const pad = 42;
    fillRoundedRect(ctx, 22, 22, w - 44, h - 44, 0, null, p.brd);
    // Top rust annotation bar
    fillRoundedRect(ctx, pad, 42, 64, 4, 0, p.accent, null);

    // Header Title + Date box
    ctx.fillStyle = p.tx;
    ctx.font = `400 38px ${serif}`;
    ctx.textAlign = 'left';
    ctx.fillText('MyAutoStats', pad, 84);

    ctx.fillStyle = p.mu;
    ctx.font = `500 12px ${mono}`;
    ctx.fillText(
      isEn ? 'MYAUTOSTATS TELEMETRY · 100% LOCAL SUMMARY' : 'TELEMETRIA MYAUTOSTATS · RAPORT LOKALNY',
      pad,
      108
    );

    // Date range & filter badge on right
    const spanStr = `${formatDateFull(stats.minTime, lang)} – ${formatDateFull(stats.maxTime, lang)}`;
    const badgeW = 310;
    const badgeX = w - pad - badgeW;
    fillRoundedRect(ctx, badgeX, 56, badgeW, 52, 0, p.card, p.brd);
    ctx.fillStyle = p.tx;
    ctx.font = `600 14px ${mono}`;
    ctx.textAlign = 'right';
    ctx.fillText(spanStr, w - pad - 16, 79);
    ctx.fillStyle = p.mu;
    ctx.font = `500 11px ${sans}`;
    const subTag = options.stitchLabel
      ? fitText(ctx, options.stitchLabel, badgeW - 32)
      : (isEn ? 'Active filter selection' : 'Aktywny zakres filtrów');
    ctx.fillText(subTag, w - pad - 16, 98);

    // Row 1: 4 KPI Cards
    const kpiY = 140;
    const kpiH = 132;
    const gap = 16;
    const kpiW = (w - pad * 2 - gap * 3) / 4;

    const fuelCol = stats.weightedFuel > 0
      ? (stats.weightedFuel < 5.5 ? p.grn : stats.weightedFuel <= 8.0 ? p.ylw : p.red)
      : p.mu;

    const u = (options && options.units) || (NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km', currency: 'PLN' });
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
    const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
    const vLbl = NS.utils.volUnitShort(u.fuelUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const estCost = NS.utils.estimateFuelCost(stats.totalLiters, u);
    const costTxt = estCost !== null ? ` · ≈ ${NS.utils.formatCurrency(estCost, u.currency, lang)}` : '';

    const kpis = [
      {
        accent: p.accent,
        lbl: isEn ? 'TOTAL DISTANCE' : 'ŁĄCZNY DYSTANS',
        val: `${NS.utils.convertDist(stats.totalDist, u.distUnit).toFixed(1)}`,
        unit: dLbl,
        sub: isEn
          ? `avg ${NS.utils.convertDist(stats.avgDist, u.distUnit).toFixed(1)} ${dLbl} / trip`
          : `śr. ${NS.utils.convertDist(stats.avgDist, u.distUnit).toFixed(1)} ${dLbl} / jazdę`
      },
      {
        accent: fuelCol,
        lbl: isEn ? 'WEIGHTED FUEL' : 'WAŻONE SPALANIE',
        val: stats.weightedFuel > 0 ? NS.utils.convertFuelEconNum(stats.weightedFuel, fDec, u.fuelUnit) : '—',
        unit: fLbl,
        sub: isEn
          ? `${NS.utils.convertVolume(stats.totalLiters, u.fuelUnit).toFixed(1)} ${vLbl} fuel burned${costTxt}`
          : `${NS.utils.convertVolume(stats.totalLiters, u.fuelUnit).toFixed(1)} ${vLbl} spalonego paliwa${costTxt}`
      },
      {
        accent: p.tx,
        lbl: isEn ? 'TRIPS' : 'PRZEJAZDY',
        val: `${stats.count}`,
        unit: NS.utils.pluralTrips(stats.count, lang),
        sub: isEn ? `${stats.activeDaysCount} active days` : `${stats.activeDaysCount} dni z jazdą`
      },
      {
        accent: p.blu,
        lbl: isEn ? 'DRIVE TIME' : 'CZAS JAZDY',
        val: formatDuration(stats.totalDriveMs),
        unit: '',
        sub: isEn
          ? `max trip ${NS.utils.convertDist(stats.maxDist, u.distUnit).toFixed(1)} ${dLbl}`
          : `najdłuższa ${NS.utils.convertDist(stats.maxDist, u.distUnit).toFixed(1)} ${dLbl}`
      }
    ];

    kpis.forEach((k, idx) => {
      const x = pad + idx * (kpiW + gap);
      fillRoundedRect(ctx, x, kpiY, kpiW, kpiH, 0, p.card, p.brd);
      fillRoundedRect(ctx, x + 18, kpiY + 18, 28, 3, 0, k.accent, null);

      ctx.textAlign = 'left';
      ctx.fillStyle = p.mu;
      ctx.font = `600 11px ${mono}`;
      ctx.fillText(k.lbl, x + 18, kpiY + 42);

      ctx.fillStyle = p.tx;
      ctx.font = `400 32px ${serif}`;
      ctx.fillText(k.val, x + 18, kpiY + 84);
      if (k.unit) {
        const vw = ctx.measureText(k.val).width;
        ctx.fillStyle = k.accent;
        ctx.font = `600 13px ${mono}`;
        ctx.fillText(k.unit, x + 24 + vw, kpiY + 83);
      }

      ctx.fillStyle = p.mu;
      ctx.font = `400 12px ${sans}`;
      ctx.fillText(fitText(ctx, k.sub, kpiW - 36), x + 18, kpiY + 111);
    });

    // Row 2: Two wide insight cards
    const row2Y = 294;
    const row2H = 368;
    const colW = (w - pad * 2 - gap) / 2;

    // Left Card: Warm vs Cold Seasons + Fuel Tiers
    const leftX = pad;
    fillRoundedRect(ctx, leftX, row2Y, colW, row2H, 0, p.card, p.brd);

    ctx.textAlign = 'left';
    ctx.fillStyle = p.tx;
    ctx.font = `400 18px ${serif}`;
    ctx.fillText(isEn ? 'Seasons & Fuel Efficiency Mix' : 'Sezony i rozkład spalania', leftX + 22, row2Y + 34);

    const warm = stats.seasonal?.warm || { count: 0, dist: 0, weightedFuel: 0 };
    const cold = stats.seasonal?.cold || { count: 0, dist: 0, weightedFuel: 0 };
    const seaBoxW = (colW - 44 - 12) / 2;
    const seaBoxY = row2Y + 54;

    const drawSeasonBox = (bx, title, sData, col) => {
      fillRoundedRect(ctx, bx, seaBoxY, seaBoxW, 122, 0, p.card2, p.brd);
      ctx.textAlign = 'left';
      ctx.fillStyle = col;
      ctx.font = `600 12px ${sans}`;
      ctx.fillText(title, bx + 14, seaBoxY + 26);

      ctx.fillStyle = sData.count > 0 ? p.tx : p.mu;
      ctx.font = `600 28px ${mono}`;
      ctx.fillText(sData.count > 0 ? NS.utils.convertFuelEconNum(sData.weightedFuel, fDec, u.fuelUnit) : '—', bx + 14, seaBoxY + 64);
      ctx.fillStyle = p.mu;
      ctx.font = `500 11px ${mono}`;
      ctx.fillText(fLbl, bx + 14, seaBoxY + 83);
      ctx.font = `400 11px ${sans}`;
      ctx.fillText(
        sData.count > 0
          ? `${sData.count} ${NS.utils.pluralTrips(sData.count, lang)} · ${NS.utils.convertDist(sData.dist, u.distUnit).toFixed(0)} ${dLbl}`
          : (isEn ? 'No data' : 'Brak danych'),
        bx + 14,
        seaBoxY + 104
      );
    };

    drawSeasonBox(leftX + 22, isEn ? 'Warm (Apr–Oct)' : 'Ciepłe (Kwi–Paź)', warm, p.accent);
    drawSeasonBox(leftX + 22 + seaBoxW + 12, isEn ? 'Cold (Nov–Mar)' : 'Chłodne (Lis–Mar)', cold, p.blu);

    if (warm.count > 0 && cold.count > 0) {
      const wVal = NS.utils.convertFuelEcon(warm.weightedFuel, u.fuelUnit);
      const cVal = NS.utils.convertFuelEcon(cold.weightedFuel, u.fuelUnit);
      const diff = (wVal !== null && cVal !== null) ? (cVal - wVal) : (cold.weightedFuel - warm.weightedFuel);
      const sign = diff > 0 ? '+' : '';
      ctx.fillStyle = cold.weightedFuel > warm.weightedFuel ? p.accent : p.grn;
      ctx.font = `500 12px ${mono}`;
      ctx.fillText(
        isEn
          ? `Winter delta: ${sign}${diff.toFixed(fDec)} ${fLbl}`
          : `Różnica sezonowa: ${sign}${diff.toFixed(fDec)} ${fLbl}`,
        leftX + 22,
        seaBoxY + 146
      );
    }

    // Fuel Tiers Stacked Bar
    const ft = stats.fuelTiers || { ecoDist: 0, midDist: 0, highDist: 0, iceDist: 0, eco: 0, mid: 0, high: 0 };
    const iceDist = ft.iceDist > 0 ? ft.iceDist : 1;
    const ecoPct = (ft.ecoDist / iceDist) * 100;
    const midPct = (ft.midDist / iceDist) * 100;
    const highPct = Math.max(0, 100 - ecoPct - midPct);

    const barX = leftX + 22;
    const barY = row2Y + 236;
    const barW = colW - 44;

    ctx.fillStyle = p.mu;
    ctx.font = `600 11px ${mono}`;
    ctx.fillText(
      isEn ? 'DISTANCE BY FUEL TIER' : 'UDZIAŁ DYSTANSU WG PROGU SPALANIA',
      barX,
      barY - 12
    );

    fillRoundedRect(ctx, barX, barY, barW, 18, 0, p.card2, null);
    if (ft.iceDist > 0) {
      let curX = barX;
      const segs = [
        { pct: ecoPct, col: p.grn },
        { pct: midPct, col: p.ylw },
        { pct: highPct, col: p.red }
      ].filter(s => s.pct > 0);
      segs.forEach((seg) => {
        const sw = (barW * seg.pct) / 100;
        ctx.fillStyle = seg.col;
        ctx.fillRect(curX, barY, Math.max(2, sw), 18);
        curX += sw;
      });
    }

    const tierLegend = [
      { lbl: `Eco (<5.5): ${ecoPct.toFixed(0)}% (${ft.eco})`, col: p.grn },
      { lbl: `${isEn ? 'Mod' : 'Śr'} (5.5–8): ${midPct.toFixed(0)}% (${ft.mid})`, col: p.ylw },
      { lbl: `${isEn ? 'High' : 'Wys'} (>8): ${highPct.toFixed(0)}% (${ft.high})`, col: p.red }
    ];
    tierLegend.forEach((tl, ti) => {
      const ly = barY + 46 + ti * 22;
      fillRoundedRect(ctx, barX, ly - 9, 10, 10, 0, tl.col, null);
      ctx.fillStyle = p.tx2;
      ctx.font = `500 12px ${mono}`;
      ctx.fillText(tl.lbl, barX + 18, ly);
    });

    // Right Card: Top Corridors & Eco Record
    const rightX = pad + colW + gap;
    fillRoundedRect(ctx, rightX, row2Y, colW, row2H, 0, p.card, p.brd);

    ctx.textAlign = 'left';
    ctx.fillStyle = p.tx;
    ctx.font = `400 18px ${serif}`;
    ctx.fillText(isEn ? 'Top Bidirectional Corridors' : 'Najczęstsze korytarze tras', rightX + 22, row2Y + 34);

    const corrs = Array.isArray(stats.corridors) ? stats.corridors.slice(0, 3) : [];
    if (corrs.length) {
      corrs.forEach((c, idx) => {
        const cy = row2Y + 56 + idx * 66;
        fillRoundedRect(ctx, rightX + 22, cy, colW - 44, 56, 0, p.card2, p.brd);

        const title = c.isLoop ? `${c.labelA} ↻` : `${c.labelA} ↔ ${c.labelB}`;
        ctx.textAlign = 'left';
        ctx.fillStyle = p.tx;
        ctx.font = `600 13px ${sans}`;
        ctx.fillText(fitText(ctx, `${idx + 1}. ${title}`, colW - 185), rightX + 36, cy + 24);

        ctx.fillStyle = p.mu;
        ctx.font = `400 11px ${mono}`;
        ctx.fillText(
          `${c.totalCount}× · ${NS.utils.convertDist(c.totalDist, u.distUnit).toFixed(0)} ${dLbl}`,
          rightX + 36,
          cy + 43
        );

        const cFuel = c.weightedFuel !== null ? `${NS.utils.convertFuelEconNum(c.weightedFuel, fDec, u.fuelUnit)}` : '—';
        ctx.textAlign = 'right';
        ctx.fillStyle = c.weightedFuel !== null && c.weightedFuel < 5.5 ? p.grn : c.weightedFuel > 8 ? p.red : p.ylw;
        ctx.font = `700 16px ${mono}`;
        ctx.fillText(cFuel, rightX + colW - 36, cy + 28);
        ctx.fillStyle = p.mu;
        ctx.font = `400 10px ${mono}`;
        ctx.fillText(fShort, rightX + colW - 36, cy + 43);
      });
    } else {
      ctx.fillStyle = p.mu;
      ctx.font = `400 13px ${sans}`;
      ctx.fillText(isEn ? 'No routes in selection' : 'Brak tras w wybranym zakresie', rightX + 22, row2Y + 80);
    }

    // Best Efficiency Record banner inside right card bottom
    const eff = stats.records && stats.records.mostEfficient;
    const recY = row2Y + 266;
    fillRoundedRect(ctx, rightX + 22, recY, colW - 44, 78, 0, p.grnBg, p.grnBrd);
    ctx.textAlign = 'left';
    ctx.fillStyle = p.grn;
    ctx.font = `600 11px ${mono}`;
    ctx.fillText(
      isEn
        ? `BEST EFFICIENCY (≥${stats.fuelMinDistThreshold} KM)`
        : `REKORD SPALANIA (≥${stats.fuelMinDistThreshold} KM)`,
      rightX + 36,
      recY + 24
    );

    if (eff) {
      const addrMode = options.addressMode || 'exact';
      const rTxt = `${placeLabel(eff, 'from', addrMode)} → ${placeLabel(eff, 'to', addrMode)}`;
      ctx.fillStyle = p.tx;
      ctx.font = `600 13px ${sans}`;
      ctx.fillText(fitText(ctx, rTxt, colW - 190), rightX + 36, recY + 48);
      ctx.fillStyle = p.tx2;
      ctx.font = `400 11px ${mono}`;
      ctx.fillText(`${NS.utils.convertDist(eff.dist, u.distUnit).toFixed(1)} ${dLbl} · ${formatDateFull(eff.fromTime, lang)}`, rightX + 36, recY + 65);

      ctx.textAlign = 'right';
      ctx.fillStyle = p.grn;
      ctx.font = `700 24px ${mono}`;
      ctx.fillText(`${NS.utils.convertFuelEconNum(eff.fuel, fDec, u.fuelUnit)}`, rightX + colW - 36, recY + 46);
      ctx.font = `500 11px ${mono}`;
      ctx.fillText(fLbl, rightX + colW - 36, recY + 63);
    } else {
      ctx.fillStyle = p.mu;
      ctx.font = `400 12px ${sans}`;
      ctx.fillText('—', rightX + 36, recY + 50);
    }

    // Footer bar with website source
    const srcText = isEn ? 'Source: https://myautostats.com' : 'Źródło: https://myautostats.com';
    ctx.textAlign = 'left';
    ctx.fillStyle = p.accent;
    ctx.font = `600 13px ${mono}`;
    ctx.fillText(srcText, pad, h - 40);

    const srcW = ctx.measureText(srcText).width;
    ctx.fillStyle = p.mu;
    ctx.font = `500 12px ${sans}`;
    ctx.fillText(
      isEn
        ? '  ·  100% Local & Private Analytics'
        : '  ·  100% lokalna analiza offline',
      pad + srcW,
      h - 40
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = p.tx2;
    ctx.font = `500 12px ${sans}`;
    ctx.fillText('Created by Wojciech Latacz', w - pad, h - 40);
  }

  NS.exp = {
    csvCell,
    fmtNumComma,
    buildTripsExcelCSV,
    buildMonthlyExcelCSV,
    buildClipboardSummary,
    drawSummaryCard
  };
})(typeof window !== 'undefined' ? window : globalThis);
