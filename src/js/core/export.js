(function (root) {
  'use strict';

  const NS = (root.Roadlytics = root.Roadlytics || {});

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
    const headers = isEn
      ? ['Date', 'Start', 'End', 'From', 'To', 'Distance (km)', 'Fuel (l/100km)', 'Fuel (L)', 'Drive time (min)', 'Avg speed (km/h)', 'Segments', 'Category']
      : ['Data', 'Start', 'Koniec', 'Wyjazd', 'Cel', 'Dystans (km)', 'Spalanie (l/100km)', 'Paliwo (L)', 'Czas jazdy (min)', 'Śr. prędkość (km/h)', 'Odcinki', 'Kategoria'];

    const lines = [headers.join(';')];
    for (const tr of list) {
      const mins = tr.dms > 0 ? Math.round(tr.dms / 60000) : 0;
      const fromVal = isMasked ? placeLabel(tr, 'from', 'masked') : (tr.fromAddr || '');
      const toVal = isMasked ? placeLabel(tr, 'to', 'masked') : (tr.toAddr || '');
      const row = [
        csvCell(toISODate(tr.fromTime)),
        csvCell(formatTime(tr.fromTime)),
        csvCell(formatTime(tr.toTime)),
        csvCell(fromVal),
        csvCell(toVal),
        fmtNumComma(tr.dist, 2),
        tr.hasFuel ? fmtNumComma(tr.fuel, 2) : '',
        tr.hasFuel ? fmtNumComma(tr.fuelLiters, 2) : '',
        String(mins),
        tr.avgSpd > 0 ? fmtNumComma(tr.avgSpd, 1) : '',
        String(tr.segmentCount || 1),
        csvCell(tr.cat || '')
      ];
      lines.push(row.join(';'));
    }

    return {
      csv: '\uFEFF' + lines.join('\r\n'),
      count: list.length
    };
  }

  function buildMonthlyExcelCSV(stats, lang) {
    if (!stats || !Array.isArray(stats.monthly) || !stats.monthly.length) {
      return { csv: '', count: 0 };
    }

    const isEn = lang === 'en';
    const headers = isEn
      ? ['Month', 'Trips', 'Distance (km)', 'Fuel (L)', 'Weighted avg fuel (l/100km)', 'Drive time (min)']
      : ['Miesiąc', 'Przejazdy', 'Dystans (km)', 'Paliwo (L)', 'Śr. ważone spalanie (l/100km)', 'Czas jazdy (min)'];

    const lines = [headers.join(';')];
    for (const m of stats.monthly) {
      const ym = `${m.year}-${String(m.month + 1).padStart(2, '0')}`;
      const mins = m.driveMs > 0 ? Math.round(m.driveMs / 60000) : 0;
      const row = [
        csvCell(ym),
        String(m.count || 0),
        fmtNumComma(m.dist, 2),
        fmtNumComma(m.liters, 2),
        m.weightedFuel !== null && m.weightedFuel !== undefined ? fmtNumComma(m.weightedFuel, 2) : '',
        String(mins)
      ];
      lines.push(row.join(';'));
    }

    return {
      csv: '\uFEFF' + lines.join('\r\n'),
      count: stats.monthly.length
    };
  }

  function formatCorridorLine(c, idx, isEn) {
    const route = c.isLoop ? `${c.labelA} ↻` : `${c.labelA} ↔ ${c.labelB}`;
    const fuelTxt = c.weightedFuel !== null ? `${c.weightedFuel.toFixed(2)} l/100km` : '—';
    const unit = NS.utils.pluralTrips(c.totalCount, isEn ? 'en' : 'pl');
    return `  ${idx + 1}. ${route} — ${c.totalCount}× (${c.totalDist.toFixed(0)} km, ${fuelTxt}, ${c.totalCount} ${unit})`;
  }

  function buildClipboardSummary(stats, lang) {
    if (!stats || !stats.count) return '';
    const { formatDate, formatDuration } = NS.utils;
    const isEn = lang === 'en';
    const span = `${formatDate(stats.minTime, lang)} – ${formatDate(stats.maxTime, lang)}`;

    const lines = isEn
      ? [
          `MyAutoStats (https://myautostats.com) · ${span}`,
          `Trips: ${stats.count} (${stats.activeDaysCount} active days)`,
          `Distance: ${stats.totalDist.toFixed(1)} km (avg ${stats.avgDist.toFixed(1)} km/trip)`,
          `Weighted fuel: ${stats.weightedFuel.toFixed(2)} l/100km · Fuel used: ${stats.totalLiters.toFixed(1)} L`,
          `Drive time: ${formatDuration(stats.totalDriveMs)}`
        ]
      : [
          `MyAutoStats (https://myautostats.com) · ${span}`,
          `Przejazdy: ${stats.count} (${stats.activeDaysCount} dni jazdy)`,
          `Dystans: ${stats.totalDist.toFixed(1)} km (śr. ${stats.avgDist.toFixed(1)} km/jazdę)`,
          `Ważone spalanie: ${stats.weightedFuel.toFixed(2)} l/100km · Zużyte paliwo: ${stats.totalLiters.toFixed(1)} L`,
          `Czas jazdy: ${formatDuration(stats.totalDriveMs)}`
        ];

    if (stats.seasonal) {
      const { warm, cold } = stats.seasonal;
      const parts = [];
      if (warm && warm.count > 0) {
        parts.push(
          isEn
            ? `Warm (Apr–Oct): ${warm.weightedFuel.toFixed(2)} l/100 (${warm.count} trips)`
            : `Ciepłe (Kwi–Paź): ${warm.weightedFuel.toFixed(2)} l/100 (${warm.count} jazd)`
        );
      }
      if (cold && cold.count > 0) {
        parts.push(
          isEn
            ? `Cold (Nov–Mar): ${cold.weightedFuel.toFixed(2)} l/100 (${cold.count} trips)`
            : `Chłodne (Lis–Mar): ${cold.weightedFuel.toFixed(2)} l/100 (${cold.count} jazd)`
        );
      }
      if (parts.length) {
        lines.push((isEn ? 'Seasons: ' : 'Sezony: ') + parts.join(' | '));
      }
    }

    const eff = stats.records && stats.records.mostEfficient;
    if (eff) {
      lines.push(
        isEn
          ? `Best efficiency (≥${stats.fuelMinDistThreshold} km): ${eff.fuel.toFixed(2)} l/100km (${eff.dist.toFixed(1)} km)`
          : `Rekord eko (≥${stats.fuelMinDistThreshold} km): ${eff.fuel.toFixed(2)} l/100km (${eff.dist.toFixed(1)} km)`
      );
    }

    if (Array.isArray(stats.corridors) && stats.corridors.length) {
      lines.push(isEn ? 'Top corridors:' : 'Najczęstsze korytarze:');
      stats.corridors.slice(0, 3).forEach((c, idx) => {
        lines.push(formatCorridorLine(c, idx, isEn));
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

    const kpis = [
      {
        accent: p.accent,
        lbl: isEn ? 'TOTAL DISTANCE' : 'ŁĄCZNY DYSTANS',
        val: `${stats.totalDist.toFixed(1)}`,
        unit: 'km',
        sub: isEn ? `avg ${stats.avgDist.toFixed(1)} km / trip` : `śr. ${stats.avgDist.toFixed(1)} km / jazdę`
      },
      {
        accent: fuelCol,
        lbl: isEn ? 'WEIGHTED FUEL' : 'WAŻONE SPALANIE',
        val: stats.weightedFuel > 0 ? stats.weightedFuel.toFixed(2) : '—',
        unit: 'l/100km',
        sub: isEn ? `${stats.totalLiters.toFixed(1)} L fuel burned` : `${stats.totalLiters.toFixed(1)} L spalonego paliwa`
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
        sub: isEn ? `max trip ${stats.maxDist.toFixed(1)} km` : `najdłuższa ${stats.maxDist.toFixed(1)} km`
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
      ctx.fillText(sData.count > 0 ? sData.weightedFuel.toFixed(2) : '—', bx + 14, seaBoxY + 64);
      ctx.fillStyle = p.mu;
      ctx.font = `500 11px ${mono}`;
      ctx.fillText('l/100km', bx + 14, seaBoxY + 83);
      ctx.font = `400 11px ${sans}`;
      ctx.fillText(
        sData.count > 0
          ? `${sData.count} ${NS.utils.pluralTrips(sData.count, lang)} · ${sData.dist.toFixed(0)} km`
          : (isEn ? 'No data' : 'Brak danych'),
        bx + 14,
        seaBoxY + 104
      );
    };

    drawSeasonBox(leftX + 22, isEn ? 'Warm (Apr–Oct)' : 'Ciepłe (Kwi–Paź)', warm, p.accent);
    drawSeasonBox(leftX + 22 + seaBoxW + 12, isEn ? 'Cold (Nov–Mar)' : 'Chłodne (Lis–Mar)', cold, p.blu);

    if (warm.count > 0 && cold.count > 0) {
      const diff = cold.weightedFuel - warm.weightedFuel;
      const sign = diff > 0 ? '+' : '';
      ctx.fillStyle = diff > 0 ? p.accent : p.grn;
      ctx.font = `500 12px ${mono}`;
      ctx.fillText(
        isEn
          ? `Winter delta: ${sign}${diff.toFixed(2)} l/100km`
          : `Różnica sezonowa: ${sign}${diff.toFixed(2)} l/100km`,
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
          `${c.totalCount}× · ${c.totalDist.toFixed(0)} km`,
          rightX + 36,
          cy + 43
        );

        const cFuel = c.weightedFuel !== null ? `${c.weightedFuel.toFixed(2)}` : '—';
        ctx.textAlign = 'right';
        ctx.fillStyle = c.weightedFuel !== null && c.weightedFuel < 5.5 ? p.grn : c.weightedFuel > 8 ? p.red : p.ylw;
        ctx.font = `700 16px ${mono}`;
        ctx.fillText(cFuel, rightX + colW - 36, cy + 28);
        ctx.fillStyle = p.mu;
        ctx.font = `400 10px ${mono}`;
        ctx.fillText('l/100', rightX + colW - 36, cy + 43);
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
      ctx.fillText(`${eff.dist.toFixed(1)} km · ${formatDateFull(eff.fromTime, lang)}`, rightX + 36, recY + 65);

      ctx.textAlign = 'right';
      ctx.fillStyle = p.grn;
      ctx.font = `700 24px ${mono}`;
      ctx.fillText(`${eff.fuel.toFixed(2)}`, rightX + colW - 36, recY + 46);
      ctx.font = `500 11px ${mono}`;
      ctx.fillText('l/100km', rightX + colW - 36, recY + 63);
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
