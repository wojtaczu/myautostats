(function (root) {
  'use strict';

  const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});

  const viewState = {
    monthlyMetric: 'dist',   // 'dist' | 'fuel' | 'count'
    activityMetric: 'count', // 'count' | 'dist'
    lastTrips: [],
    lastStats: null,
    lastOptions: {}
  };

  function setMonthlyMetric(metric) {
    if (metric === 'dist' || metric === 'fuel' || metric === 'count') {
      viewState.monthlyMetric = metric;
      if (viewState.lastStats) {
        renderOverview(viewState.lastTrips, viewState.lastStats, viewState.lastOptions);
      }
    }
  }

  function setActivityMetric(metric) {
    if (metric === 'count' || metric === 'dist') {
      viewState.activityMetric = metric;
      if (viewState.lastStats) {
        renderOverview(viewState.lastTrips, viewState.lastStats, viewState.lastOptions);
      }
    }
  }

  function syncSegButtons(segId, activeVal) {
    const seg = document.getElementById(segId);
    if (!seg) return;
    seg.querySelectorAll('.mini-seg-btn').forEach(btn => {
      btn.classList.toggle('on', btn.dataset.metric === activeVal);
    });
  }

  let sparkMeta = {};

  function buildSparklineSvg(id, items, color, minMaxLabel) {
    if (!items || items.length < 2) return '';
    const { escapeHtml } = NS.utils;
    const W = 180, H = 34, padX = 5, padY = 5;
    const values = items.map(it => it.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = Math.max(0.001, max - min);
    const coords = items.map((it, i) => {
      const x = padX + (i / (items.length - 1)) * (W - padX * 2);
      const y = padY + (1 - (it.value - min) / span) * (H - padY * 2);
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    });
    const pts = coords.map(c => `${c.x},${c.y}`);
    const areaPts = `${coords[0].x},${H} ${pts.join(' ')} ${coords[coords.length - 1].x},${H}`;
    const lastIdx = items.length - 1;
    const lastPt = coords[lastIdx];
    const firstItem = items[0];
    const lastItem = items[lastIdx];

    sparkMeta[id] = { items, coords };

    return `<div class="kpi-spark-wrap" data-spark-id="${escapeHtml(id)}">
      <div class="kpi-spark-head">
        <span class="kpi-spark-date">${escapeHtml(lastItem.label)}</span>
        <span class="kpi-spark-val" style="color:${color}">${escapeHtml(lastItem.formatted)}</span>
      </div>
      <svg class="kpi-spark" viewBox="0 0 ${W} ${H}" aria-hidden="true">
        <line x1="${padX}" y1="${(H / 2).toFixed(1)}" x2="${W - padX}" y2="${(H / 2).toFixed(1)}" stroke="var(--brd)" stroke-width="1" stroke-dasharray="2 2"/>
        <polygon points="${areaPts}" fill="${color}" opacity="0.11"/>
        <polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
        <line class="kpi-spark-cursor" x1="${lastPt.x}" y1="2" x2="${lastPt.x}" y2="${H - 2}" stroke="${color}" stroke-width="1" stroke-dasharray="2 2" opacity="0"/>
        <circle class="kpi-spark-dot" cx="${lastPt.x}" cy="${lastPt.y}" r="3.2" fill="${color}" stroke="var(--card)" stroke-width="1.4"/>
      </svg>
      <div class="kpi-spark-axis">
        <span>${escapeHtml(firstItem.label)}</span>
        <span class="kpi-spark-range">${escapeHtml(minMaxLabel)}</span>
        <span>${escapeHtml(lastItem.label)}</span>
      </div>
    </div>`;
  }

  function bindSparklineInteractions(container) {
    if (!container) return;
    container.querySelectorAll('.kpi-spark-wrap[data-spark-id]').forEach(wrap => {
      const id = wrap.dataset.sparkId;
      const meta = sparkMeta[id];
      if (!meta || !meta.items.length) return;

      const svg = wrap.querySelector('.kpi-spark');
      const dateEl = wrap.querySelector('.kpi-spark-date');
      const valEl = wrap.querySelector('.kpi-spark-val');
      const dotEl = wrap.querySelector('.kpi-spark-dot');
      const curEl = wrap.querySelector('.kpi-spark-cursor');

      const setIndex = (idx, active) => {
        const clamped = Math.max(0, Math.min(meta.items.length - 1, idx));
        const item = meta.items[clamped];
        const pt = meta.coords[clamped];
        if (dateEl) dateEl.textContent = item.label;
        if (valEl) valEl.textContent = item.formatted;
        if (dotEl) {
          dotEl.setAttribute('cx', String(pt.x));
          dotEl.setAttribute('cy', String(pt.y));
          dotEl.setAttribute('r', active ? '4' : '3.2');
        }
        if (curEl) {
          curEl.setAttribute('x1', String(pt.x));
          curEl.setAttribute('x2', String(pt.x));
          curEl.setAttribute('opacity', active ? '0.7' : '0');
        }
        wrap.classList.toggle('scrubbing', Boolean(active));
      };

      const updateFromClientX = clientX => {
        const rect = (svg || wrap).getBoundingClientRect();
        if (!rect.width) return;
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const idx = Math.round(ratio * (meta.items.length - 1));
        setIndex(idx, true);
      };

      wrap.addEventListener('mousemove', e => updateFromClientX(e.clientX));
      wrap.addEventListener('mouseleave', () => setIndex(meta.items.length - 1, false));
      wrap.addEventListener('touchstart', e => {
        if (e.touches && e.touches[0]) updateFromClientX(e.touches[0].clientX);
      }, { passive: true });
      wrap.addEventListener('touchmove', e => {
        if (e.touches && e.touches[0]) updateFromClientX(e.touches[0].clientX);
      }, { passive: true });
      wrap.addEventListener('touchend', () => setIndex(meta.items.length - 1, false));
    });
  }

  function buildFuelArcSvg(valStr, pct, col, scaleLbl) {
    const r = 34;
    const cx = 46, cy = 44;
    const clamped = Math.max(0, Math.min(100, pct)) / 100;
    const startDeg = 200;
    const sweepDeg = 220;
    const toRad = d => (d * Math.PI) / 180;
    const ptAt = deg => ({
      x: cx + r * Math.cos(toRad(deg)),
      y: cy - r * Math.sin(toRad(deg))
    });
    const sPt = ptAt(startDeg);
    const ePt = ptAt(startDeg - sweepDeg);
    const track = `M ${sPt.x.toFixed(2)} ${sPt.y.toFixed(2)} A ${r} ${r} 0 1 1 ${ePt.x.toFixed(2)} ${ePt.y.toFixed(2)}`;
    const fillSweep = sweepDeg * clamped;
    const nPt = ptAt(startDeg - fillSweep);
    const largeArc = fillSweep > 180 ? 1 : 0;
    const fill = fillSweep > 0.5
      ? `M ${sPt.x.toFixed(2)} ${sPt.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${nPt.x.toFixed(2)} ${nPt.y.toFixed(2)}`
      : '';
    return `<svg class="kpi-arc-svg" viewBox="0 0 92 66" aria-hidden="true">
      <path d="${track}" fill="none" stroke="var(--brd-strong)" stroke-width="5.5" stroke-linecap="butt"/>
      ${fill ? `<path d="${fill}" fill="none" stroke="${col}" stroke-width="5.5" stroke-linecap="butt"/>` : ''}
      ${fill ? `<circle cx="${nPt.x.toFixed(1)}" cy="${nPt.y.toFixed(1)}" r="3.6" fill="${col}" stroke="var(--card)" stroke-width="1.4"/>` : ''}
      <text x="${cx}" y="${cy + 1}" text-anchor="middle" font-family="var(--font-mono)" font-size="16" font-weight="600" fill="var(--tx)">${valStr}</text>
      <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-family="var(--font-mono)" font-size="8" fill="var(--mu)">${scaleLbl || '3–9 L'}</text>
    </svg>`;
  }

  function renderKpiGrid(stats, lang, options) {
    const { t } = NS.i18n;
    const { formatDate, formatDuration, escapeHtml } = NS.utils;
    const { fuelColor } = NS.ui;

    const u = (options && options.units) || (NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km', currency: 'PLN' });
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
    const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
    const vLbl = NS.utils.volUnitShort(u.fuelUnit);
    const sLbl = NS.utils.speedUnitLabel(u.distUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const cDist = km => NS.utils.convertDist(km, u.distUnit);
    const cFuel = l100 => NS.utils.convertFuelEcon(l100, u.fuelUnit);
    const cFuelStr = (l100, dec) => NS.utils.convertFuelEconNum(l100, dec !== undefined ? dec : fDec, u.fuelUnit);
    const cVol = l => NS.utils.convertVolume(l, u.fuelUnit);
    const cSpd = kmh => NS.utils.convertSpeed(kmh, u.distUnit);

    const distDigits = String(Math.round(cDist(stats.totalDist))).split('');
    document.getElementById('odo-tiles').innerHTML = distDigits
      .map(d => `<div class="odo-tile">${d}</div>`)
      .join('');
    document.getElementById('odo-caption').textContent =
      `${t('kpiTotalDist')} (${dLbl}) · ${formatDate(stats.minTime, lang)} – ${formatDate(stats.maxTime, lang)}`;
    const odoUnitEl = document.getElementById('odo-unit');
    if (odoUnitEl) odoUnitEl.textContent = dLbl;

    // Hybrid-focused gauge scale: 3.0 to 9.0 l/100km (always scaled in physical l/100km)
    const fuelGaugePct = stats.weightedFuel > 0
      ? Math.max(4, Math.min(100, Math.round(((stats.weightedFuel - 3) / 6) * 100)))
      : 0;
    const fuelCol = fuelColor(stats.weightedFuel);
    const thrVal = stats.fuelMinDistThreshold > 0 ? cDist(stats.fuelMinDistThreshold) : 0;
    const thr = stats.fuelMinDistThreshold > 0
      ? `≥${u.distUnit === 'mi' ? thrVal.toFixed(1) : stats.fuelMinDistThreshold}${dLbl}`
      : '';
    const perWeek = ((stats.count / stats.spanDays) * 7).toFixed(1);

    sparkMeta = {};
    const monthsLoc = NS.i18n.DICT[lang].months;
    const fmtMo = m => `${monthsLoc[m.month]} '${String(m.year).slice(-2)}`;

    const recentMonths = (stats.monthly || []).slice(-12);
    const countItems = recentMonths.map(m => ({
      label: fmtMo(m),
      value: m.count,
      formatted: `${m.count} ${NS.utils.pluralTrips(m.count, lang)}`
    }));
    const countMin = countItems.length ? Math.min(...countItems.map(i => i.value)) : 0;
    const countMax = countItems.length ? Math.max(...countItems.map(i => i.value)) : 0;
    const countSpark = countItems.length >= 2
      ? buildSparklineSvg('spark-count', countItems, 'var(--accent)', `${countMin}–${countMax}`)
      : '';

    const fuelMonths = recentMonths.filter(m => m.weightedFuel !== null && cFuel(m.weightedFuel) !== null);
    const fuelItems = fuelMonths.map(m => ({
      label: fmtMo(m),
      value: cFuel(m.weightedFuel),
      formatted: `${cFuelStr(m.weightedFuel)} ${fShort}`
    }));
    const fuelMin = fuelItems.length ? Math.min(...fuelItems.map(i => i.value)) : 0;
    const fuelMax = fuelItems.length ? Math.max(...fuelItems.map(i => i.value)) : 0;
    const fuelSpark = fuelItems.length >= 2
      ? buildSparklineSvg('spark-fuel', fuelItems, fuelCol, `${fuelMin.toFixed(1)}–${fuelMax.toFixed(1)}`)
      : '';

    const distItems = recentMonths.map(m => {
      const d = Math.round(cDist(m.dist));
      return {
        label: fmtMo(m),
        value: d,
        formatted: `${d} ${dLbl}`
      };
    });
    const distMin = distItems.length ? Math.min(...distItems.map(i => i.value)) : 0;
    const distMax = distItems.length ? Math.max(...distItems.map(i => i.value)) : 0;
    const distSpark = distItems.length >= 2
      ? buildSparklineSvg('spark-dist', distItems, 'var(--blu)', `${distMin}–${distMax} ${dLbl}`)
      : '';

    const timeItems = recentMonths.map(m => {
      const hrs = m.driveMs / 3600000;
      return {
        label: fmtMo(m),
        value: Number(hrs.toFixed(1)),
        formatted: `${hrs.toFixed(1)} h`
      };
    });
    const timeMin = timeItems.length ? Math.min(...timeItems.map(i => i.value)) : 0;
    const timeMax = timeItems.length ? Math.max(...timeItems.map(i => i.value)) : 0;
    const timeSpark = timeItems.length >= 2
      ? buildSparklineSvg('spark-time', timeItems, 'var(--tx2)', `${timeMin.toFixed(0)}–${timeMax.toFixed(0)} h`)
      : '';

    const sp = stats.shortTripSplit || {
      lt3: { count: 0, weightedFuel: null, pctTrips: 0 },
      ge3: { count: 0, weightedFuel: null, pctTrips: 0 }
    };
    const ge3Str = sp.ge3.weightedFuel !== null ? `${cFuelStr(sp.ge3.weightedFuel)} ${fShort}` : '—';
    const lt3Str = sp.lt3.weightedFuel !== null ? `${cFuelStr(sp.lt3.weightedFuel)} ${fShort}` : '—';
    const lt3Pct = Math.round(sp.lt3.pctTrips || 0);
    const shortThrLbl = u.distUnit === 'mi' ? '1.9 mi' : '3 km';
    const shortSplitHtml = `<div class="kpi-short-split">
      <div class="kpi-short-row"><span>${lang === 'pl' ? `Trasy ≥ ${shortThrLbl}:` : `Trips ≥ ${shortThrLbl}:`}</span><strong class="short-good">${escapeHtml(ge3Str)}</strong></div>
      <div class="kpi-short-row"><span>${lang === 'pl' ? `Trasy &lt; ${shortThrLbl}:` : `Trips &lt; ${shortThrLbl}:`}</span><strong class="short-warn">${escapeHtml(lt3Str)} (${lt3Pct}% ${lang === 'pl' ? 'jazd' : 'trips'})</strong></div>
    </div>`;

    const weekendCount = (stats.dow && stats.dow[0] ? stats.dow[0].count : 0) + (stats.dow && stats.dow[6] ? stats.dow[6].count : 0);
    const weekdayCount = Math.max(0, stats.count - weekendCount);
    const weekdayPct = stats.count > 0 ? Math.round((weekdayCount / stats.count) * 100) : 0;
    const weekendPct = Math.max(0, 100 - weekdayPct);
    const tripsSplitHtml = `<div class="kpi-short-split">
      <div class="kpi-short-row"><span>${lang === 'pl' ? 'Pn–Pt:' : 'Mon–Fri:'}</span><strong>${weekdayCount} (${weekdayPct}%)</strong></div>
      <div class="kpi-short-row"><span>${lang === 'pl' ? 'Weekend:' : 'Weekend:'}</span><strong>${weekendCount} (${weekendPct}%)</strong></div>
    </div>`;

    const medianDistVal = typeof stats.medianDist === 'number' ? cDist(stats.medianDist) : 0;
    const longDistPct = Math.round(stats.longGe50DistPct || 0);
    const longThrLbl = u.distUnit === 'mi' ? '31 mi' : '50 km';
    const distSplitHtml = `<div class="kpi-short-split">
      <div class="kpi-short-row"><span>${lang === 'pl' ? 'Mediana:' : 'Median:'}</span><strong>${medianDistVal.toFixed(1)} ${dLbl}</strong></div>
      <div class="kpi-short-row"><span>${lang === 'pl' ? `Trasy ≥ ${longThrLbl}:` : `Trips ≥ ${longThrLbl}:`}</span><strong>${longDistPct}% ${dLbl}</strong></div>
    </div>`;

    const avgSpeedVal = typeof stats.weightedSpeed === 'number' ? cSpd(stats.weightedSpeed) : 0;
    const equivDays = stats.totalDriveMs / 86400000;
    const timeSplitHtml = `<div class="kpi-short-split">
      <div class="kpi-short-row"><span>${lang === 'pl' ? 'Prędkość:' : 'Avg speed:'}</span><strong>${avgSpeedVal.toFixed(1)} ${sLbl}</strong></div>
      <div class="kpi-short-row"><span>${lang === 'pl' ? 'Za kółkiem:' : 'Behind wheel:'}</span><strong>${equivDays.toFixed(1)} ${lang === 'pl' ? 'dób' : 'days'}</strong></div>
    </div>`;

    const activeRatioPct = stats.spanDays > 0 ? Math.min(100, Math.round((stats.activeDaysCount / stats.spanDays) * 100)) : 0;
    const distPerActiveDay = stats.activeDaysCount > 0 ? cDist(stats.totalDist / stats.activeDaysCount) : 0;
    const bestStreak = stats.records ? stats.records.bestStreak : 0;
    const spanSplitHtml = `<div class="kpi-short-split">
      <div class="kpi-short-row"><span>${lang === 'pl' ? 'Aktywność:' : 'Active rate:'}</span><strong class="short-good">${activeRatioPct}% ${lang === 'pl' ? 'dni' : 'days'}</strong></div>
      <div class="kpi-short-row"><span>${lang === 'pl' ? 'Najdł. passa:' : 'Best streak:'}</span><strong>${bestStreak} ${lang === 'pl' ? 'dni' : 'days'}</strong></div>
    </div>`;
    const spanMeterHtml = `<div class="kpi-meter-wrap">
      <div class="kpi-meter-head">
        <span>${lang === 'pl' ? 'Śr. w dzień jazdy' : 'Avg / active day'}</span>
        <strong>${distPerActiveDay.toFixed(1)} ${dLbl}</strong>
      </div>
      <div class="kpi-meter-track" aria-hidden="true">
        <div class="kpi-meter-fill" style="width:${activeRatioPct}%"></div>
      </div>
      <div class="kpi-meter-axis">
        <span>0%</span>
        <span>${stats.activeDaysCount} / ${stats.spanDays}</span>
        <span>100%</span>
      </div>
    </div>`;

    const estCost = NS.utils.estimateFuelCost(stats.totalLiters, u);
    const estCostStr = estCost !== null ? ` · ≈ ${NS.utils.formatCurrency(estCost, u.currency, lang)}` : '';
    const corrPct = stats.fuelCorrectionFactor && Math.abs(stats.fuelCorrectionFactor - 1) >= 0.0005
      ? (stats.fuelCorrectionFactor - 1) * 100
      : 0;
    const corrStr = corrPct !== 0
      ? ` · ${lang === 'pl' ? 'skalibrowano' : 'calibrated'} ${corrPct >= 0 ? '+' : ''}${corrPct.toFixed(1)}%`
      : '';
    const fMinDisp = u.fuelUnit === 'l100' ? cFuelStr(stats.minFuel) : cFuelStr(stats.maxFuel);
    const fMaxDisp = u.fuelUnit === 'l100' ? cFuelStr(stats.maxFuel) : cFuelStr(stats.minFuel);
    const fRangeSub = u.fuelUnit === 'l100'
      ? `min ${fMinDisp} · max ${fMaxDisp}`
      : `best ${fMaxDisp} · low ${fMinDisp}`;

    const kpis = [
      {
        label: t('kpiTrips'),
        value: String(stats.count),
        unit: NS.utils.pluralTrips(stats.count, lang),
        sub: `${lang === 'pl' ? 'śr.' : 'avg'} ${perWeek} / ${lang === 'pl' ? 'tydz.' : 'week'}`,
        detail: tripsSplitHtml,
        spark: countSpark
      },
      {
        label: t('kpiFuelWeighted'),
        value: cFuelStr(stats.weightedFuel),
        unit: fLbl,
        sub: `${cVol(stats.totalLiters).toFixed(1)} ${vLbl}${estCostStr}${corrStr} · ${fRangeSub}${thr ? ' (' + thr + ')' : ''}`,
        gauge: fuelGaugePct,
        gaugeColor: fuelCol,
        shortSplit: shortSplitHtml,
        spark: fuelSpark
      },
      {
        label: t('kpiAvgDist'),
        value: cDist(stats.avgDist).toFixed(1),
        unit: lang === 'pl' ? `${dLbl} / przejazd` : `${dLbl} / trip`,
        sub: `max ${cDist(stats.maxDist).toFixed(1)} ${dLbl}`,
        detail: distSplitHtml,
        spark: distSpark
      },
      {
        label: t('kpiTime'),
        value: formatDuration(stats.totalDriveMs),
        unit: lang === 'pl' ? 'aktywnej jazdy' : 'driving time',
        sub: `${lang === 'pl' ? 'śr.' : 'avg'} ${formatDuration(stats.totalDriveMs / stats.count)}`,
        detail: timeSplitHtml,
        spark: timeSpark
      },
      {
        label: t('kpiSpan'),
        value: String(stats.spanDays),
        unit: lang === 'pl' ? 'dni' : 'days',
        sub: `${stats.activeDaysCount} ${lang === 'pl' ? 'dni z jazdą' : 'active days'}`,
        detail: spanSplitHtml,
        spark: spanMeterHtml
      }
    ];

    const kgridEl = document.getElementById('kgrid');
    kgridEl.innerHTML = kpis.map(k => {
      if (k.gauge !== undefined) {
        const arcScaleLbl = u.fuelUnit === 'mpg_uk' ? '31–94 MPG' : (u.fuelUnit === 'mpg_us' ? '26–78 MPG' : '3–9 L');
        return `<div class="kcard kcard-fuel">
          <div class="kpi-arc-wrap">
            ${buildFuelArcSvg(escapeHtml(k.value), k.gauge, k.gaugeColor, arcScaleLbl)}
            <div style="min-width:0;flex:1">
              <div class="klbl">${escapeHtml(k.label)}</div>
              <div class="kunit">${escapeHtml(k.unit)}</div>
            </div>
          </div>
          ${k.shortSplit || ''}
          ${k.spark || ''}
          <div class="ksub">${escapeHtml(k.sub)}</div>
        </div>`;
      }
      const valStr = String(k.value || '');
      const valCls = valStr.length >= 10 ? 'kval kval-tight' : (valStr.length >= 7 ? 'kval kval-compact' : 'kval');
      return `<div class="kcard">
        <div class="klbl">${escapeHtml(k.label)}</div>
        <div class="${valCls}">${escapeHtml(valStr)}</div>
        <div class="kunit">${escapeHtml(k.unit)}</div>
        ${k.detail || ''}
        ${k.spark || ''}
        <div class="ksub">${escapeHtml(k.sub)}</div>
      </div>`;
    }).join('');
    bindSparklineInteractions(kgridEl);

    // Optional PHEV / EV dual-fuel telemetry strip (shown only for datasets with kWh or odometer data, e.g. Volvo Cars)
    let evStrip = document.getElementById('ev-strip');
    if (stats.hasElectric || (stats.odometerMin !== null && stats.odometerMax !== null)) {
      if (!evStrip) {
        evStrip = document.createElement('div');
        evStrip.id = 'ev-strip';
        evStrip.className = 'ev-strip';
        kgridEl.insertAdjacentElement('afterend', evStrip);
      }
      const brandLabel = stats.brands && stats.brands.includes('volvo')
        ? (stats.hasElectric ? 'Volvo Cars · PHEV / EV' : 'Volvo Cars')
        : (stats.hasElectric ? (lang === 'pl' ? 'Napęd PHEV / EV' : 'PHEV / EV Drive') : '');
      const fmtOdo = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'pl' ? ' ' : ',');
      const items = [];
      if (brandLabel) {
        items.push(`<div class="ev-strip-item"><span class="ev-strip-lbl">${lang === 'pl' ? 'Format' : 'Format'}</span><strong class="ev-strip-val ev-badge">${escapeHtml(brandLabel)}</strong></div>`);
      }
      if (stats.hasElectric) {
        const kwhEcon = NS.utils.convertEnergyEcon(stats.weightedKwh, u.distUnit);
        const kwhLbl = NS.utils.energyEconUnitLabel(u.distUnit);
        items.push(`<div class="ev-strip-item"><span class="ev-strip-lbl">${lang === 'pl' ? 'Energia ważona' : 'Weighted energy'}</span><strong class="ev-strip-val">${kwhEcon !== null ? kwhEcon.toFixed(2) : '–'} <small>${kwhLbl}</small></strong></div>`);
        items.push(`<div class="ev-strip-item"><span class="ev-strip-lbl">${lang === 'pl' ? 'Łącznie z baterii' : 'Total battery'}</span><strong class="ev-strip-val">${stats.totalKwh.toFixed(1)} <small>kWh</small></strong></div>`);
        if (stats.evOnlyTrips > 0) {
          items.push(`<div class="ev-strip-item"><span class="ev-strip-lbl">${lang === 'pl' ? 'Czyste EV (0 l)' : 'Pure EV (0 L)'}</span><strong class="ev-strip-val">${stats.evOnlyTrips}</strong></div>`);
        }
      }
      if (stats.odometerMin !== null && stats.odometerMax !== null) {
        items.push(`<div class="ev-strip-item"><span class="ev-strip-lbl">${lang === 'pl' ? 'Licznik' : 'Odometer'}</span><strong class="ev-strip-val">${fmtOdo(cDist(stats.odometerMin))} → ${fmtOdo(cDist(stats.odometerMax))} <small>${dLbl}</small></strong></div>`);
      }
      evStrip.innerHTML = items.join('');
      evStrip.style.display = 'flex';
    } else if (evStrip) {
      evStrip.style.display = 'none';
    }
  }

  function renderMonthlySection(stats, lang) {
    const { t } = NS.i18n;
    const { escapeHtml } = NS.utils;
    const { renderBarList, fuelColor } = NS.ui;
    const u = NS.utils.getUnits();
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
    const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
    const vLbl = NS.utils.volUnitShort(u.fuelUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const cDist = km => NS.utils.convertDist(km, u.distUnit);
    const cFuel = l100 => NS.utils.convertFuelEcon(l100, u.fuelUnit);
    const cFuelStr = (l100, dec) => NS.utils.convertFuelEconNum(l100, dec !== undefined ? dec : fDec, u.fuelUnit);
    const cVol = l => NS.utils.convertVolume(l, u.fuelUnit);

    const metric = viewState.monthlyMetric;
    syncSegButtons('ov-month-seg', metric);

    const axisY = document.getElementById('mbars-axis-y');
    if (axisY) {
      axisY.textContent = metric === 'fuel' ? fShort : metric === 'count' ? t('segTrips') : dLbl;
    }

    const monthsLoc = NS.i18n.DICT[lang].months;
    const valOf = m => {
      if (metric === 'fuel') return cFuel(m.weightedFuel) || 0;
      if (metric === 'count') return m.count;
      return cDist(m.dist);
    };
    const maxVal = Math.max(1, ...stats.monthly.map(valOf));

    const compactBars = stats.monthly.length > 12;
    const fmtBarVal = val => {
      if (metric === 'fuel') {
        const cv = cFuel(val);
        return cv !== null ? cv.toFixed(1) : '–';
      }
      const r = Math.round(val);
      if (r >= 10000) return `${(r / 1000).toFixed(1).replace(/\.0$/, '')}k`;
      if (compactBars && r >= 1000) return `${(r / 1000).toFixed(1).replace(/\.0$/, '')}k`;
      return String(r);
    };

    let peakIdx = -1;
    let peakVal = -1;
    stats.monthly.forEach((m, idx) => {
      const v = valOf(m);
      if (v > peakVal) { peakVal = v; peakIdx = idx; }
    });

    const mbarsEl = document.getElementById('mbars');
    const mbarsOuter = mbarsEl ? mbarsEl.parentElement : null;
    if (mbarsOuter) {
      const oldThr = mbarsOuter.querySelector('.mbars-threshold');
      if (oldThr) oldThr.remove();
      const avgDisp = cFuel(stats.weightedFuel);
      if (metric === 'fuel' && avgDisp !== null && avgDisp > 0 && maxVal > 0) {
        const thrPct = Math.max(5, Math.min(95, (avgDisp / maxVal) * 100));
        const thrDiv = document.createElement('div');
        thrDiv.className = 'mbars-threshold';
        thrDiv.style.bottom = `calc(28px + ${thrPct.toFixed(1)}% * 0.78)`;
        thrDiv.innerHTML = `<span class="mbars-threshold-lbl">${lang === 'pl' ? 'śr.' : 'avg'} ${avgDisp.toFixed(fDec)}</span>`;
        mbarsOuter.appendChild(thrDiv);
      }
    }

    mbarsEl.innerHTML = stats.monthly.map((m, idx) => {
      const val = valOf(m);
      const pct = (val / maxVal) * 100;
      const valStr = metric === 'fuel'
        ? fmtBarVal(m.weightedFuel)
        : fmtBarVal(val);
      const mName = monthsLoc[m.month];
      const yrShort = String(m.year).slice(2);
      const isPeak = idx === peakIdx && val > 0;
      const barBg = metric === 'fuel'
        ? (m.weightedFuel !== null ? fuelColor(m.weightedFuel) : 'var(--mu)')
        : metric === 'count'
          ? 'var(--blu)'
          : 'var(--accent)';

      const ttVal = metric === 'fuel'
        ? `${m.weightedFuel !== null ? cFuelStr(m.weightedFuel) : '–'} ${fLbl}`
        : metric === 'count'
          ? `${m.count} ${NS.utils.pluralTrips(m.count, lang)}`
          : `${Math.round(cDist(m.dist))} ${dLbl}`;
      const wfStr = m.weightedFuel !== null ? `${cFuelStr(m.weightedFuel)} ${fShort}` : '–';
      const ttSub = metric === 'fuel'
        ? `${Math.round(cDist(m.dist))} ${dLbl} · ${cVol(m.liters).toFixed(1)} ${vLbl} · ${m.count} ${NS.utils.pluralTrips(m.count, lang)}`
        : `${m.count} ${NS.utils.pluralTrips(m.count, lang)} · ${Math.round(cDist(m.dist))} ${dLbl} · ${wfStr}`;

      const labelHtml = pct > 35
        ? `<div class="mbv" style="top:auto;bottom:4px;color:var(--accent-ink);font-weight:600">${valStr}</div>`
        : `<div class="mbv">${valStr}</div>`;

      return `<div class="mc${isPeak ? ' is-peak' : ''}"
        data-tt-title="${escapeHtml(mName + ' ' + m.year)}"
        data-tt-val="${escapeHtml(ttVal)}"
        data-tt-sub="${escapeHtml(ttSub)}">
        <div class="mw"><div class="mb" style="height:${pct.toFixed(1)}%;background:${barBg}">${labelHtml}</div></div>
        <div class="ml">${escapeHtml(mName)}<br>${yrShort}</div>
      </div>`;
    }).join('');

    renderBarList(
      document.getElementById('mbars-h'),
      stats.monthly.map(m => {
        const val = valOf(m);
        const col = metric === 'fuel' ? fuelColor(m.weightedFuel) : metric === 'count' ? 'var(--gold)' : 'var(--accent)';
        const disp = metric === 'fuel'
          ? `${m.weightedFuel !== null ? cFuelStr(m.weightedFuel) : '–'} ${fShort} (${Math.round(cDist(m.dist))} ${dLbl})`
          : metric === 'count'
            ? `${m.count} ${NS.utils.pluralTrips(m.count, lang)} (${Math.round(cDist(m.dist))} ${dLbl})`
            : `${Math.round(cDist(m.dist))} ${dLbl} (${m.weightedFuel ? cFuelStr(m.weightedFuel) : '–'} ${fShort})`;
        return {
          label: `${monthsLoc[m.month]} '${String(m.year).slice(2)}`,
          value: val,
          displayValue: disp,
          color: col
        };
      }),
      'var(--accent)',
      maxVal
    );
  }

  function renderSeasonBox(title, icon, season, lang, fuelColor) {
    const { escapeHtml } = NS.utils;
    const { t } = NS.i18n;
    const u = NS.utils.getUnits();
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const hasData = season.count > 0;
    const hasFuel = season.fuelDist > 0;
    const fuelStr = hasFuel ? NS.utils.convertFuelEconNum(season.weightedFuel, fDec, u.fuelUnit) : '—';
    const col = hasFuel ? fuelColor(season.weightedFuel) : 'var(--mu)';
    const shortThr = u.distUnit === 'mi' ? '3 mi' : '5 km';
    const meta = hasData
      ? `${Math.round(NS.utils.convertDist(season.dist, u.distUnit))} ${dLbl} · ${season.count} ${NS.utils.pluralTrips(season.count, lang)}<br>${lang === 'pl' ? 'śr. trasa' : 'avg'} ${NS.utils.convertDist(season.avgDist, u.distUnit).toFixed(1)} ${dLbl} · ${season.shortPct.toFixed(0)}% &lt;${shortThr}`
      : t('noMatches');

    return `<div class="season-box">
      <div class="season-head"><span>${escapeHtml(title)}</span><span>${icon}</span></div>
      <div class="season-fuel" style="color:${col}">${fuelStr} <span style="font-size:12px;color:var(--mu);font-family:var(--font-mono)">${fShort}</span></div>
      <div class="season-meta">${meta}</div>
    </div>`;
  }

  function renderFuelAndSeasons(stats, lang) {
    const { t } = NS.i18n;
    const { escapeHtml } = NS.utils;
    const { fuelColor } = NS.ui;
    const u = NS.utils.getUnits();
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const cDist = km => Math.round(NS.utils.convertDist(km, u.distUnit));
    const ecoLbl = u.fuelUnit === 'mpg_uk' ? 'Eco (>51 MPG)' : u.fuelUnit === 'mpg_us' ? 'Eco (>43 MPG)' : t('fuelEcoLbl');
    const midLbl = u.fuelUnit === 'mpg_uk' ? '35–51 MPG' : u.fuelUnit === 'mpg_us' ? '29–43 MPG' : t('fuelMidLbl');
    const highLbl = u.fuelUnit === 'mpg_uk' ? '<35 MPG' : u.fuelUnit === 'mpg_us' ? '<29 MPG' : t('fuelHighLbl');

    const ft = stats.fuelTiers;
    const distTot = Math.max(0.01, ft.iceDist || 0);
    const useDist = ft.iceDist > 0;

    const ecoPct = useDist ? (ft.ecoDist / distTot) * 100 : 0;
    const midPct = useDist ? (ft.midDist / distTot) * 100 : 0;
    const highPct = useDist ? (ft.highDist / distTot) * 100 : 0;

    document.getElementById('fgrid').innerHTML = `
      <div class="fsplit" style="margin-top:0;padding-top:0;border-top:none">
        <div class="fsplit-bar">
          <div class="fsplit-seg" style="width:${ecoPct.toFixed(1)}%;background:var(--grn)"
            data-tt-title="${escapeHtml(ecoLbl)}" data-tt-val="${ecoPct.toFixed(1)}% ${dLbl}" data-tt-sub="${cDist(ft.ecoDist)} ${dLbl} · ${ft.eco} ${escapeHtml(NS.utils.pluralTrips(ft.eco, lang))}"></div>
          <div class="fsplit-seg" style="width:${midPct.toFixed(1)}%;background:var(--ylw)"
            data-tt-title="${escapeHtml(midLbl)}" data-tt-val="${midPct.toFixed(1)}% ${dLbl}" data-tt-sub="${cDist(ft.midDist)} ${dLbl} · ${ft.mid} ${escapeHtml(NS.utils.pluralTrips(ft.mid, lang))}"></div>
          <div class="fsplit-seg" style="width:${highPct.toFixed(1)}%;background:var(--red)"
            data-tt-title="${escapeHtml(highLbl)}" data-tt-val="${highPct.toFixed(1)}% ${dLbl}" data-tt-sub="${cDist(ft.highDist)} ${dLbl} · ${ft.high} ${escapeHtml(NS.utils.pluralTrips(ft.high, lang))}"></div>
        </div>
        <div class="fsplit-legend">
          <div class="fsplit-item">
            <div class="fsplit-n" style="color:var(--grn)">${ecoPct.toFixed(0)}% <span style="font-size:10px;color:var(--mu)">(${ft.eco})</span></div>
            <div class="fsplit-l">${escapeHtml(ecoLbl)} · ${cDist(ft.ecoDist)} ${dLbl}</div>
          </div>
          <div class="fsplit-item">
            <div class="fsplit-n" style="color:var(--ylw)">${midPct.toFixed(0)}% <span style="font-size:10px;color:var(--mu)">(${ft.mid})</span></div>
            <div class="fsplit-l">${escapeHtml(midLbl)} · ${cDist(ft.midDist)} ${dLbl}</div>
          </div>
          <div class="fsplit-item">
            <div class="fsplit-n" style="color:var(--red)">${highPct.toFixed(0)}% <span style="font-size:10px;color:var(--mu)">(${ft.high})</span></div>
            <div class="fsplit-l">${escapeHtml(highLbl)} · ${cDist(ft.highDist)} ${dLbl}</div>
          </div>
        </div>
      </div>
      <div class="season-grid" style="grid-column:1/-1;margin-top:12px;padding-top:12px;border-top:1px dashed var(--brd)">
        ${renderSeasonBox(t('seasonWarm'), `<span style="color:var(--accent)">${NS.ui.ICONS.sun}</span>`, stats.seasonal.warm, lang, fuelColor)}
        ${renderSeasonBox(t('seasonCold'), `<span style="color:var(--blu)">${NS.ui.ICONS.snowflake}</span>`, stats.seasonal.cold, lang, fuelColor)}
      </div>`;
  }

  function renderHoursAndDow(stats, lang) {
    const { t } = NS.i18n;
    const { escapeHtml } = NS.utils;

    const u = NS.utils.getUnits();
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const cDist = km => NS.utils.convertDist(km, u.distUnit);

    const metric = viewState.activityMetric;
    syncSegButtons('ov-act-seg', metric);

    const axisLabel = metric === 'dist' ? dLbl : t('segTrips');
    const hAxis = document.getElementById('hbars-axis-y');
    const dAxis = document.getElementById('dbars-axis-y');
    if (hAxis) hAxis.textContent = axisLabel;
    if (dAxis) dAxis.textContent = axisLabel;

    const valOf = rec => (metric === 'dist' ? cDist(rec.dist) : rec.count);
    const fmtTop = rec => {
      const v = valOf(rec);
      if (!v) return '';
      return metric === 'dist' ? String(Math.round(v)) : String(v);
    };

    const maxH = Math.max(1, ...stats.hours.map(valOf));
    document.getElementById('hbars').innerHTML = stats.hours.map(h => {
      const v = valOf(h);
      const barH = v > 0 ? Math.max(4, Math.round((v / maxH) * 110)) : 0;
      const hrLbl = String(h.hour).padStart(2, '0');
      const ttVal = metric === 'dist' ? `${Math.round(cDist(h.dist))} ${dLbl}` : `${h.count} ${NS.utils.pluralTrips(h.count, lang)}`;
      const ttSub = metric === 'dist' ? `${h.count} ${NS.utils.pluralTrips(h.count, lang)}` : `${cDist(h.dist).toFixed(0)} ${dLbl}`;
      return `<div class="wc"
        data-tt-title="${hrLbl}:00 – ${hrLbl}:59"
        data-tt-val="${escapeHtml(ttVal)}"
        data-tt-sub="${escapeHtml(ttSub)}">
        <div class="wv">${fmtTop(h)}</div>
        <div class="wb" style="height:${barH}px;background:var(--accent)"></div>
        <div class="wl">${h.hour}</div>
      </div>`;
    }).join('');

    const dowOrder = [1, 2, 3, 4, 5, 6, 0];
    const maxD = Math.max(1, ...stats.dow.map(valOf));
    const daysShort = NS.i18n.DICT[lang].daysShort;
    const daysFull = NS.i18n.DICT[lang].daysFull;

    document.getElementById('dbars').innerHTML = dowOrder.map(d => {
      const rec = stats.dow[d];
      const v = valOf(rec);
      const barH = v > 0 ? Math.max(4, Math.round((v / maxD) * 110)) : 0;
      const ttVal = metric === 'dist' ? `${Math.round(cDist(rec.dist))} ${dLbl}` : `${rec.count} ${NS.utils.pluralTrips(rec.count, lang)}`;
      const ttSub = metric === 'dist' ? `${rec.count} ${NS.utils.pluralTrips(rec.count, lang)}` : `${cDist(rec.dist).toFixed(0)} ${dLbl}`;
      return `<div class="wc"
        data-tt-title="${escapeHtml(daysFull[d])}"
        data-tt-val="${escapeHtml(ttVal)}"
        data-tt-sub="${escapeHtml(ttSub)}">
        <div class="wv">${fmtTop(rec) || '0'}</div>
        <div class="wb" style="height:${barH}px;background:var(--accent)"></div>
        <div class="wl">${escapeHtml(daysShort[d])}</div>
      </div>`;
    }).join('');
  }

  let lastCorridors = [];

  function openCorridor(idx) {
    const c = lastCorridors[Number(idx)];
    if (!c || !NS.app || typeof NS.app.openCorridorInTrips !== 'function') return;
    NS.app.openCorridorInTrips(c.labelA, c.labelB, Boolean(c.isLoop));
  }

  function formatCorridorDir(kind, dir, fuelColor, lang) {
    if (!dir || !dir.count) return '';
    const u = NS.utils.getUnits();
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const fCol = dir.weightedFuel !== null ? fuelColor(dir.weightedFuel) : 'var(--mu)';
    const fStr = dir.weightedFuel !== null ? `<strong class="corridor-fuel" style="color:${fCol}">${NS.utils.convertFuelEconNum(dir.weightedFuel, fDec, u.fuelUnit)}&nbsp;${fShort}</strong>` : '–';
    const avgD = NS.utils.convertDist(dir.avgDist, u.distUnit);
    if (kind === 'loop') {
      const lbl = lang === 'pl' ? 'Śr. trasa' : 'Avg trip';
      return `<span class="corridor-dir"><span>↻ ${lbl}: ${avgD.toFixed(1)}&nbsp;${dLbl}</span>${fStr}</span>`;
    }
    const arrow = kind === 'ab' ? '→' : '←';
    const dirLbl = kind === 'ab'
      ? (lang === 'pl' ? 'Tam' : 'Out')
      : (lang === 'pl' ? 'Powrót' : 'Back');
    return `<span class="corridor-dir"><span>${arrow} ${dirLbl} (${dir.count}): ${avgD.toFixed(1)}&nbsp;${dLbl}</span>${fStr}</span>`;
  }

  function renderCorridors(stats, lang) {
    const box = document.getElementById('corridors-box');
    if (!box) return;
    const { escapeHtml } = NS.utils;
    const { fuelColor } = NS.ui;
    const u = NS.utils.getUnits();
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const list = (stats.corridors || []).slice(0, 6);
    lastCorridors = list;

    if (!list.length) {
      box.innerHTML = `<div class="empty-state">${escapeHtml(NS.i18n.t('noMatches'))}</div>`;
      return;
    }

    const fmtDist = n => Math.round(NS.utils.convertDist(n, u.distUnit)).toLocaleString(lang === 'pl' ? 'pl-PL' : 'en-US').replace(/\s/g, '\u00A0');
    const clickHint = lang === 'pl' ? 'Pokaż przejazdy tej trasy' : 'Show trips on this route';

    box.innerHTML = list.map((c, idx) => {
      const localSuffix = lang === 'pl' ? ' (w mieście)' : ' (local)';
      const title = c.isLoop ? `${c.labelA}${localSuffix}` : `${c.labelA} ↔ ${c.labelB}`;
      const fCol = c.weightedFuel !== null ? fuelColor(c.weightedFuel) : 'var(--mu)';
      const fStr = c.weightedFuel !== null ? `<strong class="corridor-fuel" style="color:${fCol}">${NS.utils.convertFuelEconNum(c.weightedFuel, fDec, u.fuelUnit)}&nbsp;${fShort}</strong>` : '–';
      const tripsWord = NS.utils.pluralTrips(c.totalCount, lang);
      const dirsHtml = c.isLoop
        ? formatCorridorDir('loop', c.ab, fuelColor, lang)
        : formatCorridorDir('ab', c.ab, fuelColor, lang) + formatCorridorDir('ba', c.ba, fuelColor, lang);

      return `<button type="button" class="corridor-item corridor-clickable" data-idx="${idx}" data-onclick="MyAutoStats.views.overview.openCorridor(this.dataset.idx)" title="${escapeHtml(clickHint)}">
        <div class="corridor-top">
          <div class="corridor-head-row">
            <span class="corridor-name">${escapeHtml(title)}</span>
            <span class="corridor-arrow" aria-hidden="true">→</span>
          </div>
          <div class="corridor-total"><span>${c.totalCount}&nbsp;${escapeHtml(tripsWord)}</span><span class="corridor-sep">·</span><span>${fmtDist(c.totalDist)}&nbsp;${dLbl}</span><span class="corridor-sep">·</span>${fStr}</div>
        </div>
        <div class="corridor-dirs">${dirsHtml}</div>
      </button>`;
    }).join('');
  }

  function buildSupportCopy(stats, lang, options) {
    const isEn = lang === 'en';
    const isDemo = Boolean(options && options.isDemo);
    const u = (options && options.units) || (NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km', currency: 'PLN' });
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const vLbl = NS.utils.volUnitShort(u.fuelUnit);
    const fmtInt = n => Math.round(n).toLocaleString(isEn ? 'en-US' : 'pl-PL').replace(/\s/g, '\u00A0');
    const distStr = fmtInt(NS.utils.convertDist(stats.totalDist || 0, u.distUnit));
    const count = stats.count || 0;
    const tripsStr = `${fmtInt(count)}\u00A0${NS.utils.pluralTrips(count, lang)}`;
    const hasFuel = (stats.totalLiters || 0) > 0;
    const volStr = hasFuel ? fmtInt(NS.utils.convertVolume(stats.totalLiters, u.fuelUnit)) : '';
    const { t } = NS.i18n;

    if (isDemo) {
      return {
        isPersonal: false,
        badge: t('supportBadge'),
        title: isEn
          ? `Demo preview (${distStr}\u00A0${dLbl}, ${tripsStr}) — try your CSV or support the project`
          : `Podgląd demo (${distStr}\u00A0${dLbl}, ${tripsStr}) — wgraj swój CSV lub wesprzyj projekt`,
        sub: t('supportSub'),
        paypalTxt: t('btnSupportFull')
      };
    }

    if (isEn) {
      return {
        isPersonal: true,
        badge: 'Your data is ready',
        title: hasFuel
          ? `We crunched ${distStr}\u00A0${dLbl} and ${tripsStr} (${volStr}\u00A0${vLbl}) — buy a liter of fuel`
          : `We crunched ${distStr}\u00A0${dLbl} and ${tripsStr} — support free development`,
        sub: 'Zero accounts, zero paywalls, and zero CSV uploads — everything stayed in your browser. If these numbers helped, a voluntary tip helps keep MyAutoStats free.',
        paypalTxt: hasFuel ? 'Buy a liter of fuel on PayPal' : 'Support project on PayPal'
      };
    }

    return {
      isPersonal: true,
      badge: 'Twoje dane gotowe',
      title: hasFuel
        ? `Policzyliśmy Ci ${distStr}\u00A0${dLbl} i ${tripsStr} (${volStr}\u00A0${vLbl}) — postaw litr paliwa`
        : `Policzyliśmy Ci ${distStr}\u00A0${dLbl} i ${tripsStr} — wesprzyj darmowy rozwój`,
      sub: 'Zero kont, zero paywalla i zero wysyłania CSV na serwer — wszystko zostało w Twojej przeglądarce. Jeśli podsumowanie pomogło, dorzuć się na rozwój lub porównaj OC/AC w Mubi (link polecający).',
      paypalTxt: hasFuel ? 'Postaw litr paliwa na PayPal' : 'Wesprzyj projekt na PayPal'
    };
  }

  function updateSupportCta(stats, lang, options) {
    const mubiEl = document.getElementById('ov-mubi-slot');
    if (!mubiEl) return;
    const copy = buildSupportCopy(stats, lang, options);
    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el && el.textContent !== val) el.textContent = val;
    };
    setTxt('i-support-badge', copy.badge);
    setTxt('i-support-title', copy.title);
    setTxt('i-support-sub', copy.sub);
    setTxt('i-support-paypal-txt', copy.paypalTxt);
    mubiEl.classList.toggle('is-personal', copy.isPersonal);
    mubiEl.style.display = 'flex';
  }

  function renderOverview(trips, stats, options) {
    viewState.lastTrips = trips || [];
    viewState.lastStats = stats || null;
    viewState.lastOptions = options || {};

    const { t, getLang } = NS.i18n;
    const panel = document.getElementById('p-ov');
    if (!panel) return;
    const lang = getLang();

    if (!trips.length || !stats.count) {
      document.getElementById('odo-tiles').innerHTML = '<div class="odo-tile">0</div>';
      document.getElementById('odo-caption').textContent = t('noMatches');
      document.getElementById('kgrid').innerHTML = '';
      document.getElementById('mbars').innerHTML = '';
      document.getElementById('mbars-h').innerHTML = '';
      document.getElementById('fgrid').innerHTML = '';
      document.getElementById('hbars').innerHTML = '';
      document.getElementById('dbars').innerHTML = '';
      document.getElementById('corridors-box').innerHTML = '';
      const mubiEl = document.getElementById('ov-mubi-slot');
      if (mubiEl) mubiEl.style.display = 'none';
      return;
    }

    renderKpiGrid(stats, lang, options);
    updateSupportCta(stats, lang, options);
    renderMonthlySection(stats, lang);
    renderFuelAndSeasons(stats, lang);
    renderHoursAndDow(stats, lang);
    renderCorridors(stats, lang);
    if (NS.benchmarks && typeof NS.benchmarks.renderBenchmarkCard === 'function') {
      NS.benchmarks.renderBenchmarkCard(stats, lang);
    }
  }

  NS.views = NS.views || {};
  NS.views.overview = {
    renderOverview,
    buildSupportCopy,
    setMonthlyMetric,
    setActivityMetric,
    openCorridor
  };
})(typeof window !== 'undefined' ? window : globalThis);
