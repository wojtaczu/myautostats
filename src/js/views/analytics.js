(function (root) {
  'use strict';

  const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});

  let lastTripsRef = [];
  let lastStatsRef = null;
  let lastOptionsRef = {};
  let drillTrips = [];
  let drillTitle = '';
  let drillShown = 20;
  let scatterScale = 'log'; // 'log' | 'linear'
  let scatterMode = 'bars'; // 'bars' | 'scatter'
  let scatterChartInst = null;
  let scatterResizeBound = false;
  const ECHARTS_CDN = 'https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js';
  const ECHARTS_SRI = 'sha384-Mx5lkUEQPM1pOJCwFtUICyX45KNojXbkWdYhkKUKsbv391mavbfoAmONbzkgYPzR';
  let echartsLoadState = 'idle'; // 'idle' | 'loading' | 'loaded' | 'error'

  function ensureEChartsLoaded() {
    if (typeof root.echarts !== 'undefined' && root.echarts) {
      echartsLoadState = 'loaded';
      return;
    }
    if (echartsLoadState !== 'idle' || typeof document === 'undefined') return;
    echartsLoadState = 'loading';
    const s = document.createElement('script');
    s.src = ECHARTS_CDN;
    s.integrity = ECHARTS_SRI;
    s.crossOrigin = 'anonymous';
    s.async = true;
    s.onload = () => {
      echartsLoadState = 'loaded';
      if (lastTripsRef && lastTripsRef.length) {
        renderScatterPlot(lastTripsRef, lastStatsRef, lastOptionsRef.lang || NS.i18n.getLang());
      }
    };
    s.onerror = () => {
      echartsLoadState = 'error';
    };
    document.head.appendChild(s);
  }

  const SCATTER_CURVE_BINS = [
    { id: 'lt1', label: '< 1 km', min: 0, max: 1.0 },
    { id: '1_2', label: '1–2 km', min: 1.0, max: 2.0 },
    { id: '2_3', label: '2–3 km', min: 2.0, max: 3.0 },
    { id: '3_5', label: '3–5 km', min: 3.0, max: 5.0 },
    { id: '5_15', label: '5–15 km', min: 5.0, max: 15.0 },
    { id: '15_50', label: '15–50 km', min: 15.0, max: 50.0 },
    { id: 'gt50', label: '> 50 km', min: 50.0, max: 100000.0 }
  ];

  function buildScatterDataset(trips) {
    const valid = [];
    for (let i = 0; i < trips.length; i++) {
      const t = trips[i];
      if (!t.hasFuel || !(t.dist > 0) || !(t.fuel > 0)) continue;
      valid.push(t);
    }

    const bands = [];
    for (let bIdx = 0; bIdx < SCATTER_CURVE_BINS.length; bIdx++) {
      const bin = SCATTER_CURVE_BINS[bIdx];
      let sumDist = 0;
      let sumFuelDist = 0;
      let sumLiters = 0;
      let count = 0;
      for (let i = 0; i < valid.length; i++) {
        const t = valid[i];
        if (t.dist >= bin.min && t.dist < bin.max) {
          const fDist = t.fuelCoveredDist > 0 ? t.fuelCoveredDist : t.dist;
          sumDist += t.dist;
          sumFuelDist += fDist;
          sumLiters += t.fuelLiters;
          count++;
        }
      }
      if (count > 0 && sumFuelDist > 0) {
        const wFuel = Number(((sumLiters / sumFuelDist) * 100).toFixed(2));
        bands.push({
          binIdx: bIdx,
          label: bin.label,
          min: bin.min,
          max: bin.max,
          x: Number((sumDist / count).toFixed(2)),
          wFuel,
          count,
          sumDist,
          sumLiters
        });
      }
    }

    const scatterPts = valid.filter(t => t.dist >= 0.3 && t.fuel <= 18);
    const dists = scatterPts.map(t => t.dist);
    const maxDistRaw = dists.length ? Math.max(...dists) : 100;
    const xMinLog = dists.length && Math.min(...dists) < 0.8 ? 0.5 : 1;
    const milestones = [20, 50, 100, 200, 300, 500, 1000, 2000];
    const xMaxLog = milestones.find(m => m >= maxDistRaw * 1.12) || Math.ceil(maxDistRaw * 1.15);

    const maxBarFuel = bands.length ? Math.max(...bands.map(b => b.wFuel)) : 10;
    const yMaxBars = Math.max(8, Math.ceil(maxBarFuel + 1.5));

    return {
      valid,
      scatterPts,
      bands,
      xMinLog,
      xMaxLog,
      maxDistRaw,
      yMaxBars
    };
  }

  function renderBarsFallbackSvg(container, dataset, stats, lang) {
    const { escapeHtml } = NS.utils;
    const u = NS.utils.getUnits();
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
    const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
    const vLbl = NS.utils.volUnitShort(u.fuelUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const cFuel = l100 => NS.utils.convertFuelEcon(l100, u.fuelUnit);
    const W = 820;
    const H = 330;
    const padL = 46;
    const padR = 20;
    const padT = 32;
    const padB = 52;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const bandVals = dataset.bands.map(b => cFuel(b.wFuel) || 0);
    const rawMaxVal = bandVals.length ? Math.max(...bandVals) : 10;
    const avgDisp = stats && stats.weightedFuel > 0 ? cFuel(stats.weightedFuel) : null;
    const maxFuel = u.fuelUnit === 'l100'
      ? dataset.yMaxBars
      : Math.max(40, Math.ceil(Math.max(rawMaxVal, avgDisp || 0) * 1.15 / 10) * 10);
    const yOf = f => padT + (1 - Math.min(maxFuel, Math.max(0, f)) / maxFuel) * plotH;

    const yStep = maxFuel > 40 ? 20 : (maxFuel > 12 ? (maxFuel > 20 ? 10 : 3) : 2);
    const yTicks = [];
    for (let y = 0; y <= maxFuel; y += yStep) yTicks.push(y);

    const gridY = yTicks.map(v => {
      const y = yOf(v).toFixed(1);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--brd)" stroke-dasharray="3 3" stroke-width="1"/>
        <text x="${padL - 8}" y="${(Number(y) + 3).toFixed(1)}" text-anchor="end" fill="var(--mu)" font-family="var(--font-mono)" font-size="10">${v}</text>`;
    }).join('');

    const slotW = plotW / Math.max(1, dataset.bands.length);
    const barW = Math.min(62, slotW * 0.56);
    const barsHtml = dataset.bands.map((b, idx) => {
      const cx = padL + slotW * idx + slotW / 2;
      const dispFuel = cFuel(b.wFuel) || 0;
      const topY = yOf(dispFuel);
      const bh = Math.max(3, padT + plotH - topY);
      const col = b.wFuel < 5.5 ? 'var(--grn)' : b.wFuel <= 8.0 ? 'var(--ylw)' : 'var(--accent)';
      const cntLbl = `${b.count} ${NS.utils.pluralTrips(b.count, lang)}`;
      const bLbl = NS.utils.formatRangeBucketLabel(b.label, u.distUnit);
      const ttSub = `${cntLbl} · ${Math.round(NS.utils.convertDist(b.sumDist, u.distUnit))} ${dLbl} · ${NS.utils.convertVolume(b.sumLiters, u.fuelUnit).toFixed(1)} ${vLbl}`;
      return `<g style="cursor:pointer" data-onclick="MyAutoStats.views.analytics.openDrillProfileBand(${b.binIdx})"
        data-tt-title="${escapeHtml(bLbl)}" data-tt-val="${dispFuel.toFixed(fDec)} ${fLbl}" data-tt-sub="${escapeHtml(ttSub)}">
        <rect x="${(cx - barW / 2).toFixed(1)}" y="${topY.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" fill="${col}"/>
        <text x="${cx.toFixed(1)}" y="${(topY - 7).toFixed(1)}" text-anchor="middle" fill="var(--tx)" font-family="var(--font-mono)" font-size="11" font-weight="600">${dispFuel.toFixed(fDec)}</text>
        <text x="${cx.toFixed(1)}" y="${H - 28}" text-anchor="middle" fill="var(--tx)" font-family="var(--font-mono)" font-size="10.5" font-weight="600">${escapeHtml(bLbl)}</text>
        <text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="var(--mu)" font-family="var(--font-mono)" font-size="9.5">${escapeHtml(cntLbl)}</text>
      </g>`;
    }).join('');

    const avgLine = avgDisp !== null && avgDisp > 0 && avgDisp <= maxFuel
      ? `<line x1="${padL}" y1="${yOf(avgDisp).toFixed(1)}" x2="${W - padR}" y2="${yOf(avgDisp).toFixed(1)}" stroke="var(--tx)" stroke-dasharray="5 4" stroke-width="1.4"/>
         <text x="${W - padR - 4}" y="${(yOf(avgDisp) - 6).toFixed(1)}" text-anchor="end" fill="var(--tx)" font-family="var(--font-mono)" font-size="10" font-weight="600">${lang === 'pl' ? 'śr.' : 'avg'} ${avgDisp.toFixed(fDec)} ${fShort}</text>`
      : '';

    container.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block;overflow:visible">
      ${gridY}${barsHtml}${avgLine}
      <text x="${padL}" y="16" text-anchor="start" fill="var(--mu)" font-family="var(--font-mono)" font-size="10">${fLbl}</text>
    </svg>`;
  }

  function syncScatterControlsUI(lang) {
    const modeSeg = document.getElementById('an-scatter-mode-seg');
    if (modeSeg) {
      modeSeg.querySelectorAll('.mini-seg-btn').forEach(btn => {
        btn.classList.toggle('on', btn.dataset.mode === scatterMode);
      });
    }
    const mb = document.getElementById('i-sc-m-bars');
    const ms = document.getElementById('i-sc-m-scatter');
    if (mb) mb.textContent = lang === 'pl' ? 'Słupki' : 'Bars';
    if (ms) ms.textContent = lang === 'pl' ? 'Rozrzut' : 'Scatter';

    const seg = document.getElementById('an-scatter-seg');
    if (seg) {
      seg.style.display = scatterMode === 'scatter' ? '' : 'none';
      seg.querySelectorAll('.mini-seg-btn').forEach(btn => {
        btn.classList.toggle('on', btn.dataset.scale === scatterScale);
      });
    }
  }

  function renderScatterPlot(trips, stats, lang, addrMode) {
    const box = document.getElementById('scatter-chart');
    const metaEl = document.getElementById('scatter-meta-count');
    syncScatterControlsUI(lang);
    if (!box) return;

    const dataset = buildScatterDataset(trips || []);
    if (metaEl) {
      metaEl.textContent = scatterMode === 'bars'
        ? (lang === 'pl' ? 'Kliknij słupek, aby zobaczyć przejazdy z tego przedziału' : 'Click any bar to inspect trips in that range')
        : (lang === 'pl' ? `${dataset.scatterPts.length} przejazdów na wykresie` : `${dataset.scatterPts.length} trips plotted`);
    }

    if (!dataset.bands.length) {
      if (scatterChartInst) {
        scatterChartInst.dispose();
        scatterChartInst = null;
      }
      box.innerHTML = `<div class="empty-state">${NS.utils.escapeHtml(NS.i18n.t('noMatches'))}</div>`;
      return;
    }

    if (typeof root.echarts === 'undefined' || !root.echarts) {
      renderBarsFallbackSvg(box, dataset, stats, lang);
      ensureEChartsLoaded();
      return;
    }

    const styles = getComputedStyle(document.documentElement);
    const colTx = (styles.getPropertyValue('--tx') || '#1C1917').trim();
    const colMu = (styles.getPropertyValue('--mu') || '#57534E').trim();
    const colBrd = (styles.getPropertyValue('--brd') || 'rgba(28,25,23,0.16)').trim();
    const colAcc = (styles.getPropertyValue('--accent') || '#C84B28').trim();
    const colGrn = (styles.getPropertyValue('--grn') || '#5F6E2A').trim();
    const colYlw = (styles.getPropertyValue('--ylw') || '#9A6416').trim();
    const colCard = (styles.getPropertyValue('--card') || '#EFEDE6').trim();
    const fontMono = "'JetBrains Mono', ui-monospace, monospace";
    const { escapeHtml, formatDate, placeLabel } = NS.utils;

    if (!scatterChartInst || scatterChartInst.isDisposed()) {
      box.innerHTML = '';
      scatterChartInst = root.echarts.init(box, null, { renderer: 'canvas' });
      scatterChartInst.on('click', params => {
        if (params && params.data && typeof params.data.binIdx === 'number') {
          openDrillProfileBand(params.data.binIdx);
        }
      });
    }

    if (!scatterResizeBound && typeof root.addEventListener === 'function') {
      scatterResizeBound = true;
      root.addEventListener('resize', () => {
        if (scatterChartInst && !scatterChartInst.isDisposed()) scatterChartInst.resize();
      });
    }

    const u = NS.utils.getUnits();
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
    const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
    const vLbl = NS.utils.volUnitShort(u.fuelUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const cFuel = l100 => NS.utils.convertFuelEcon(l100, u.fuelUnit);
    const avgVal = stats && stats.weightedFuel > 0 ? cFuel(stats.weightedFuel) : null;

    if (scatterMode === 'bars') {
      const xLabels = dataset.bands.map(b => `${NS.utils.formatRangeBucketLabel(b.label, u.distUnit)}\n${b.count} ${NS.utils.pluralTrips(b.count, lang)}`);
      const barData = dataset.bands.map(b => ({
        value: Number((cFuel(b.wFuel) || 0).toFixed(fDec)),
        binIdx: b.binIdx,
        band: b,
        itemStyle: { color: b.wFuel < 5.5 ? colGrn : b.wFuel <= 8.0 ? colYlw : colAcc }
      }));
      const rawMaxBar = barData.length ? Math.max(...barData.map(d => d.value)) : 10;
      const yMax = u.fuelUnit === 'l100'
        ? dataset.yMaxBars
        : Math.max(40, Math.ceil(Math.max(rawMaxBar, avgVal || 0) * 1.15 / 10) * 10);

      const avgMark = avgVal !== null && avgVal <= yMax
        ? {
            silent: true,
            symbol: 'none',
            lineStyle: { color: colTx, type: 'dashed', width: 1.5 },
            label: {
              formatter: `${lang === 'pl' ? 'Twoja śr.' : 'Your avg'}: ${avgVal.toFixed(fDec)} ${fShort}`,
              color: colTx,
              backgroundColor: colCard,
              padding: [2, 6],
              fontFamily: fontMono,
              fontSize: 10.5,
              fontWeight: 600,
              position: 'insideEndTop'
            },
            data: [{ yAxis: Number(avgVal.toFixed(fDec)) }]
          }
        : undefined;

      scatterChartInst.setOption({
        animationDuration: 240,
        backgroundColor: 'transparent',
        grid: { left: 46, right: 20, top: 38, bottom: 52 },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(28, 25, 23, 0.05)' } },
          backgroundColor: colTx,
          borderColor: colTx,
          borderWidth: 1,
          borderRadius: 0,
          textStyle: { color: colCard, fontFamily: fontMono, fontSize: 11 },
          formatter: function (items) {
            const p = items && items[0];
            if (!p || !p.data || !p.data.band) return '';
            const b = p.data.band;
            const shareTrips = dataset.valid.length > 0 ? Math.round((b.count / dataset.valid.length) * 100) : 0;
            const totDist = stats && stats.totalDist > 0 ? stats.totalDist : 1;
            const shareKm = Math.round((b.sumDist / totDist) * 100);
            const hint = lang === 'pl' ? 'Kliknij, aby zobaczyć przejazdy' : 'Click to inspect trips';
            const bLbl = NS.utils.formatRangeBucketLabel(b.label, u.distUnit);
            return `<div style="font-weight:700;margin-bottom:3px">${escapeHtml(bLbl)}</div>` +
              `<div style="font-size:12.5px;margin-bottom:2px"><strong>${(cFuel(b.wFuel) || 0).toFixed(fDec)} ${fLbl}</strong></div>` +
              `<div style="opacity:0.86">${b.count} ${escapeHtml(NS.utils.pluralTrips(b.count, lang))} (${shareTrips}%) · ${Math.round(NS.utils.convertDist(b.sumDist, u.distUnit))} ${dLbl} (${shareKm}% ${dLbl})</div>` +
              `<div style="opacity:0.78">${NS.utils.convertVolume(b.sumLiters, u.fuelUnit).toFixed(1)} ${vLbl} · ${hint}</div>`;
          }
        },
        xAxis: {
          type: 'category',
          data: xLabels,
          axisLine: { lineStyle: { color: colBrd } },
          axisTick: { show: false },
          axisLabel: {
            color: colTx,
            fontFamily: fontMono,
            fontSize: 10.5,
            lineHeight: 15,
            interval: 0,
            formatter: val => {
              const parts = String(val).split('\n');
              return `{lbl|${parts[0]}}\n{cnt|${parts[1] || ''}}`;
            },
            rich: {
              lbl: { color: colTx, fontFamily: fontMono, fontSize: 10.5, fontWeight: 600, lineHeight: 16 },
              cnt: { color: colMu, fontFamily: fontMono, fontSize: 9.5, lineHeight: 14 }
            }
          }
        },
        yAxis: {
          type: 'value',
          name: fLbl,
          nameGap: 14,
          nameTextStyle: { color: colMu, fontFamily: fontMono, fontSize: 10, align: 'left', padding: [0, 0, 0, -24] },
          min: 0,
          max: yMax,
          axisLine: { show: false },
          axisLabel: { color: colMu, fontFamily: fontMono, fontSize: 10 },
          splitLine: { lineStyle: { color: colBrd, type: 'dashed' } }
        },
        series: [
          {
            name: fLbl,
            type: 'bar',
            barMaxWidth: 58,
            cursor: 'pointer',
            label: {
              show: true,
              position: 'top',
              distance: 6,
              color: colTx,
              fontFamily: fontMono,
              fontSize: 11.5,
              fontWeight: 600,
              formatter: p => Number(p.value).toFixed(fDec)
            },
            emphasis: {
              itemStyle: { borderColor: colTx, borderWidth: 1.5 }
            },
            markLine: avgMark,
            data: barData
          }
        ]
      }, true);

      scatterChartInst.resize();
      return;
    }

    // Secondary Scatter view (only when user clicks "Rozrzut")
    const isLog = scatterScale === 'log';
    const scMaxY = u.fuelUnit === 'l100' ? 18 : 110;
    const ptsData = dataset.scatterPts.map(t => {
      const xVal = Number(NS.utils.convertDist(t.dist, u.distUnit).toFixed(2));
      const yRaw = cFuel(t.fuel);
      return {
        value: [xVal, Number((yRaw !== null ? Math.min(scMaxY, yRaw) : 0).toFixed(fDec))],
        route: `${placeLabel(t, 'from', addrMode)} → ${placeLabel(t, 'to', addrMode)}`,
        date: formatDate(t.fromTime, lang),
        itemStyle: { color: t.fuel < 5.5 ? colGrn : t.fuel <= 8.0 ? colYlw : colAcc, opacity: 0.42 }
      };
    });

    scatterChartInst.setOption({
      animationDuration: 240,
      backgroundColor: 'transparent',
      grid: { left: 48, right: 20, top: 38, bottom: 44 },
      tooltip: {
        trigger: 'item',
        backgroundColor: colTx,
        borderColor: colTx,
        borderWidth: 1,
        borderRadius: 0,
        textStyle: { color: colCard, fontFamily: fontMono, fontSize: 11 },
        formatter: function (p) {
          if (!p.data || !p.data.value) return '';
          return `<div style="font-weight:600;margin-bottom:2px">${escapeHtml(p.data.route || '')}</div>` +
            `<div><strong>${p.data.value[0].toFixed(1)} ${dLbl}</strong> · <strong>${p.data.value[1].toFixed(fDec)} ${fLbl}</strong></div>` +
            `<div style="opacity:0.82">${escapeHtml(p.data.date || '')}</div>`;
        }
      },
      xAxis: {
        type: isLog ? 'log' : 'value',
        name: lang === 'pl' ? `Dystans (${dLbl})` : `Distance (${dLbl})`,
        nameLocation: 'middle',
        nameGap: 25,
        min: isLog ? Number(NS.utils.convertDist(dataset.xMinLog, u.distUnit).toFixed(1)) : 0,
        max: isLog ? Math.ceil(NS.utils.convertDist(dataset.xMaxLog, u.distUnit)) : null,
        nameTextStyle: { color: colMu, fontFamily: fontMono, fontSize: 10 },
        axisLine: { lineStyle: { color: colBrd } },
        axisLabel: { color: colMu, fontFamily: fontMono, fontSize: 10 },
        splitLine: { lineStyle: { color: colBrd, type: 'dashed' } }
      },
      yAxis: {
        type: 'value',
        name: fLbl,
        nameGap: 14,
        nameTextStyle: { color: colMu, fontFamily: fontMono, fontSize: 10, align: 'left', padding: [0, 0, 0, -24] },
        min: 0,
        max: scMaxY,
        axisLine: { show: false },
        axisLabel: { color: colMu, fontFamily: fontMono, fontSize: 10 },
        splitLine: { lineStyle: { color: colBrd, type: 'dashed' } }
      },
      series: [
        {
          type: 'scatter',
          symbolSize: 5.5,
          data: ptsData,
          emphasis: { scale: 1.7, itemStyle: { opacity: 1, borderColor: colTx, borderWidth: 1.5 } }
        },
        {
          type: 'line',
          smooth: 0.25,
          symbol: 'rect',
          symbolSize: 6,
          z: 10,
          lineStyle: { color: colTx, width: 2.2 },
          itemStyle: { color: colCard, borderColor: colTx, borderWidth: 2 },
          data: dataset.bands.map(b => [Number(NS.utils.convertDist(b.x, u.distUnit).toFixed(2)), Number(Math.min(scMaxY, cFuel(b.wFuel) || 0).toFixed(fDec))])
        }
      ]
    }, true);

    scatterChartInst.resize();
  }

  function rerenderScatter() {
    if (!lastStatsRef) return;
    const lang = NS.i18n.getLang();
    const addrMode = lastOptionsRef.addressMode || 'exact';
    renderScatterPlot(lastTripsRef, lastStatsRef, lang, addrMode);
  }

  function setScatterScale(mode) {
    if (mode !== 'log' && mode !== 'linear') return;
    scatterScale = mode;
    rerenderScatter();
  }

  function setScatterMode(mode) {
    if (mode !== 'bars' && mode !== 'scatter') return;
    scatterMode = mode;
    rerenderScatter();
  }

  function openDrillProfileBand(binIdx) {
    const bin = SCATTER_CURVE_BINS[binIdx];
    if (!bin) return;
    const list = lastTripsRef.filter(t => t.hasFuel && t.fuel > 0 && t.dist >= bin.min && t.dist < bin.max);
    if (list.length) openDrill(list, bin.label);
  }

  function resizeScatter() {
    if (scatterChartInst && !scatterChartInst.isDisposed()) {
      scatterChartInst.resize();
    } else if (lastStatsRef && lastTripsRef.length) {
      rerenderScatter();
    }
  }

  function renderBucketFuelList(el, buckets, kind, totalCount, totalDist) {
    if (!el) return;
    const { t } = NS.i18n;
    const { escapeHtml } = NS.utils;
    const { fuelColor } = NS.ui;

    const withIdx = buckets
      .map((b, origIdx) => ({ ...b, origIdx }))
      .filter(b => b.count > 0);

    if (!withIdx.length) {
      el.innerHTML = `<div class="empty-state">${escapeHtml(t('noMatches'))}</div>`;
      return;
    }

    const u = NS.utils.getUnits();
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const cFuel = l100 => NS.utils.convertFuelEcon(l100, u.fuelUnit);
    const maxFuel = Math.max(1, ...withIdx.map(b => cFuel(b.weightedFuel) || 0));
    el.innerHTML = withIdx.map(b => {
      const hasFuel = b.fuelDist > 0 && b.weightedFuel > 0;
      const dispFuel = hasFuel ? cFuel(b.weightedFuel) : null;
      const pctBar = hasFuel && dispFuel ? Math.max(4, Math.min(100, (dispFuel / maxFuel) * 100)) : 0;
      const col = hasFuel ? fuelColor(b.weightedFuel) : 'var(--mu)';
      const pctDist = totalDist > 0 ? ((b.dist / totalDist) * 100).toFixed(0) : '0';
      const pctCnt = totalCount > 0 ? ((b.count / totalCount) * 100).toFixed(0) : '0';
      const valStr = hasFuel && dispFuel !== null ? `${dispFuel.toFixed(fDec)} ${fShort}` : '–';
      const bLbl = NS.utils.formatRangeBucketLabel(b.label, u.distUnit);
      const meta = `${b.count} ${NS.utils.pluralTrips(b.count, NS.i18n.getLang())} (${pctCnt}%) · ${Math.round(NS.utils.convertDist(b.dist, u.distUnit))} ${dLbl} (${pctDist}%)`;

      return `<div class="bitem clickable" data-onclick="MyAutoStats.views.analytics.openDrillBucket('${kind}',${b.origIdx})"
        data-tt-title="${escapeHtml(bLbl)}"
        data-tt-val="${escapeHtml(valStr)}"
        data-tt-sub="${escapeHtml(meta)}">
        <div class="brow">
          <div class="blbl">${escapeHtml(bLbl)} <span style="color:var(--mu);font-size:10px">· ${escapeHtml(meta)}</span></div>
          <div class="bval" style="color:${col};font-weight:600">${escapeHtml(valStr)}</div>
        </div>
        <div class="btrk"><div class="bfil" style="width:${pctBar.toFixed(1)}%;background:${col}"></div></div>
      </div>`;
    }).join('');
  }

  function renderFuelTrendSvg(stats, lang) {
    const { t } = NS.i18n;
    const { escapeHtml } = NS.utils;

    const svgEl = document.getElementById('fueltrend-svg');
    const emptyEl = document.getElementById('fueltrend-empty');
    if (!svgEl) return;

    const fuelMonths = stats.monthly.filter(m => m.weightedFuel !== null);
    if (fuelMonths.length < 2) {
      svgEl.style.display = 'none';
      if (emptyEl) {
        emptyEl.style.display = 'block';
        emptyEl.textContent = lang === 'pl'
          ? 'Za mało miesięcy z danymi paliwa (min. 2 miesiące).'
          : 'Not enough months with fuel data (min. 2 months).';
      }
      return;
    }

    svgEl.style.display = 'block';
    if (emptyEl) emptyEl.style.display = 'none';

    const W = 800, H = 185;
    const padL = 44, padR = 26, padT = 26, padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`);

    const u = NS.utils.getUnits();
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
    const vLbl = NS.utils.volUnitShort(u.fuelUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const cFuel = l100 => NS.utils.convertFuelEcon(l100, u.fuelUnit);
    const avgDisp = stats.weightedFuel > 0 ? cFuel(stats.weightedFuel) : null;
    const vals = fuelMonths.map(m => cFuel(m.weightedFuel)).filter(v => v !== null);
    if (avgDisp !== null && avgDisp > 0) vals.push(avgDisp);
    const padSpan = u.fuelUnit === 'l100' ? 0.3 : 2;
    const minV = Math.floor((Math.min(...vals) - padSpan) * 10) / 10;
    const maxV = Math.ceil((Math.max(...vals) + padSpan) * 10) / 10;
    const range = Math.max(0.5, maxV - minV);

    const xPos = i => padL + (i / (fuelMonths.length - 1)) * plotW;
    const yPos = v => padT + (1 - (v - minV) / range) * plotH;

    const midV = (minV + maxV) / 2;
    const guides = [minV, midV, maxV].map(gv => {
      const y = yPos(gv).toFixed(1);
      return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--brd)" stroke-dasharray="3 3" stroke-width="1"/>
        <text x="${padL - 8}" y="${Number(y) + 3}" text-anchor="end" fill="var(--mu)" font-family="var(--font-mono)" font-size="10">${gv.toFixed(1)}</text>`;
    }).join('');

    let avgLine = '';
    if (avgDisp !== null && avgDisp > 0) {
      const ay = yPos(avgDisp).toFixed(1);
      const avgLbl = `${lang === 'pl' ? 'śr.' : 'avg'} ${avgDisp.toFixed(fDec)}`;
      avgLine = `<line x1="${padL}" y1="${ay}" x2="${W - padR}" y2="${ay}" stroke="var(--grn)" stroke-dasharray="5 4" stroke-width="1.2" opacity="0.7"/>
        <text x="${W - padR}" y="${Number(ay) - 5}" text-anchor="end" fill="var(--grn)" font-family="var(--font-mono)" font-size="9" opacity="0.9">${escapeHtml(avgLbl)}</text>`;
    }

    const coordPts = fuelMonths.map((m, i) => ({ x: xPos(i), y: yPos(cFuel(m.weightedFuel)), m }));
    const ptsAttr = coordPts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const baseLineY = (padT + plotH).toFixed(1);
    const areaPts = `${coordPts[0].x.toFixed(1)},${baseLineY} ${ptsAttr} ${coordPts[coordPts.length - 1].x.toFixed(1)},${baseLineY}`;

    const monthNames = NS.i18n.DICT[lang].months;
    const showValLabels = fuelMonths.length <= 16;
    const monthLabelStep = fuelMonths.length > 28 ? 3 : fuelMonths.length > 18 ? 2 : 1;

    const dotsAndLabels = coordPts.map((p, i) => {
      const m = p.m;
      const mFuelStr = NS.utils.convertFuelEconNum(m.weightedFuel, fDec, u.fuelUnit);
      const title = `${monthNames[m.month]} ${m.year}`;
      const showYear = i === 0 || m.year !== fuelMonths[i - 1].year;
      const yrTxt = showYear ? `'${String(m.year).slice(2)}` : '';
      const showMonthTxt = showYear || i === coordPts.length - 1 || (i % monthLabelStep === 0);
      const valLbl = showValLabels
        ? `<text x="${p.x.toFixed(1)}" y="${(p.y - 9).toFixed(1)}" text-anchor="middle" fill="var(--tx)" font-family="var(--font-mono)" font-size="9.5" font-weight="600">${mFuelStr}</text>`
        : '';

      return `<g>
        ${valLbl}
        <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="var(--gold)" stroke="var(--card-solid)" stroke-width="2"
          style="cursor:pointer"
          data-tt-title="${escapeHtml(title)}"
          data-tt-val="${mFuelStr} ${fShort}"
          data-tt-sub="${Math.round(NS.utils.convertDist(m.dist, u.distUnit))} ${dLbl} · ${NS.utils.convertVolume(m.liters, u.fuelUnit).toFixed(1)} ${vLbl} · ${m.count} ${escapeHtml(NS.utils.pluralTrips(m.count, lang))}"></circle>
        ${showMonthTxt ? `<text x="${p.x.toFixed(1)}" y="${H - 18}" text-anchor="middle" fill="var(--mu)" font-family="var(--font-mono)" font-size="9.5">${escapeHtml(monthNames[m.month])}</text>` : ''}
        ${yrTxt ? `<text x="${p.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="var(--mu)" font-family="var(--font-mono)" font-size="8.5" opacity="0.8">${yrTxt}</text>` : ''}
      </g>`;
    }).join('');

    svgEl.innerHTML = `
      <defs>
        <linearGradient id="ftGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/>
        </linearGradient>
      </defs>
      ${guides}
      ${avgLine}
      <polygon points="${areaPts}" fill="url(#ftGrad)"/>
      <polyline class="ft-line-anim" points="${ptsAttr}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
      <g class="ft-crosshair" id="ft-crosshair" opacity="0">
        <line id="ft-ch-line" x1="0" y1="${padT}" x2="0" y2="${padT + plotH}" stroke="var(--mu)" stroke-dasharray="3 3" stroke-width="1.2"/>
        <circle id="ft-ch-dot" cx="0" cy="0" r="6" fill="var(--accent)" stroke="var(--card-solid)" stroke-width="2.5"/>
      </g>
      ${dotsAndLabels}
      <rect id="ft-hit" x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="transparent" style="cursor:crosshair"/>`;

    const hitEl = svgEl.querySelector('#ft-hit');
    const chEl = svgEl.querySelector('#ft-crosshair');
    const chLine = svgEl.querySelector('#ft-ch-line');
    const chDot = svgEl.querySelector('#ft-ch-dot');
    if (hitEl && chEl && chLine && chDot && coordPts.length) {
      const snapToPointer = (ev) => {
        const rect = svgEl.getBoundingClientRect();
        if (!rect.width) return;
        const svgX = ((ev.clientX - rect.left) / rect.width) * W;
        let nearest = coordPts[0];
        let bestDist = Infinity;
        for (const p of coordPts) {
          const d = Math.abs(p.x - svgX);
          if (d < bestDist) { bestDist = d; nearest = p; }
        }
        chLine.setAttribute('x1', nearest.x.toFixed(1));
        chLine.setAttribute('x2', nearest.x.toFixed(1));
        chDot.setAttribute('cx', nearest.x.toFixed(1));
        chDot.setAttribute('cy', nearest.y.toFixed(1));
        chEl.setAttribute('opacity', '1');
        const m = nearest.m;
        const title = `${monthNames[m.month]} ${m.year}`;
        const val = `${NS.utils.convertFuelEconNum(m.weightedFuel, fDec, u.fuelUnit)} ${fShort}`;
        const sub = `${Math.round(NS.utils.convertDist(m.dist, u.distUnit))} ${dLbl} · ${NS.utils.convertVolume(m.liters, u.fuelUnit).toFixed(1)} ${vLbl} · ${m.count} ${NS.utils.pluralTrips(m.count, lang)}`;
        NS.ui.showTT(ev, title, val, sub, false);
      };
      const clearSnap = () => {
        chEl.setAttribute('opacity', '0');
        NS.ui.hideTT();
      };
      hitEl.addEventListener('pointermove', snapToPointer);
      hitEl.addEventListener('pointerdown', snapToPointer);
      hitEl.addEventListener('pointerleave', clearSnap);
    }
  }

  function heatmapStepColor(val, maxVal) {
    if (!val || val <= 0 || !maxVal) return 'var(--hm-empty)';
    const r = val / maxVal;
    if (r <= 0.25) return 'var(--hm-1)';
    if (r <= 0.50) return 'var(--hm-2)';
    if (r <= 0.78) return 'var(--hm-3)';
    return 'var(--hm-4)';
  }

  function renderHeatmap24h(stats, lang) {
    const hmEl = document.getElementById('heatmap');
    if (!hmEl) return;
    const { t } = NS.i18n;
    const { escapeHtml } = NS.utils;

    const dowOrder = [1, 2, 3, 4, 5, 6, 0];
    const daysShort = NS.i18n.DICT[lang].daysShort;
    const daysFull = NS.i18n.DICT[lang].daysFull;
    const maxHm = Math.max(1, ...stats.heatmap.flat());

    let hmHtml = '<div></div>' + Array.from({ length: 24 }, (_, h) => `<div class="hm-hourlbl">${h}</div>`).join('');
    for (const d of dowOrder) {
      hmHtml += `<div class="hm-daylbl">${escapeHtml(daysShort[d])}</div>`;
      for (let h = 0; h < 24; h++) {
        const v = stats.heatmap[d][h];
        const bg = heatmapStepColor(v, maxHm);
        const clickAttr = v > 0 ? `data-onclick="MyAutoStats.views.analytics.openDrillHeat(${d},${h})"` : '';
        hmHtml += `<div class="hm-cell${v > 0 ? ' hasdata' : ''}" style="background:${bg}" ${clickAttr}
          data-tt-title="${escapeHtml(daysFull[d])}, ${String(h).padStart(2, '0')}:00"
          data-tt-val="${v} ${escapeHtml(NS.utils.pluralTrips(v, lang))}"
          data-tt-sub="${v > 0 ? (lang === 'pl' ? 'Kliknij, aby zobaczyć jazdy' : 'Click to inspect trips') : ''}"></div>`;
      }
    }
    hmEl.innerHTML = hmHtml;
  }

  function renderCalendarHeatmap(stats, lang) {
    const calEl = document.getElementById('calheat');
    const sumEl = document.getElementById('calheat-summary');
    if (!calEl) return;
    const { t } = NS.i18n;
    const { formatDate, escapeHtml } = NS.utils;

    const dayKeys = Object.keys(stats.byDay);
    if (!dayKeys.length) {
      calEl.innerHTML = '';
      if (sumEl) sumEl.textContent = '';
      return;
    }

    if (sumEl) {
      const avgActiveKm = stats.activeDaysCount > 0 ? (stats.totalDist / stats.activeDaysCount).toFixed(1) : '0';
      sumEl.textContent = lang === 'pl'
        ? `${stats.activeDaysCount} / ${stats.spanDays} dni z jazdą · śr. ${avgActiveKm} km/dzień jazdy`
        : `${stats.activeDaysCount} / ${stats.spanDays} active days · avg ${avgActiveKm} km/active day`;
    }

    const dayDates = dayKeys.map(k => stats.byDay[k].date.getTime());
    const minD = Math.min(...dayDates);
    const maxD = Math.max(...dayDates);

    const start = new Date(minD);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7)); // Monday start
    const end = new Date(maxD);
    const endDow = (end.getDay() + 6) % 7;
    end.setDate(end.getDate() + (6 - endDow));

    const maxDayKm = Math.max(1, ...Object.values(stats.byDay).map(v => v.dist));
    const monthNames = NS.i18n.DICT[lang].months;
    const daysShort = NS.i18n.DICT[lang].daysShort;

    const cells = [];
    for (let cur = new Date(start); cur.getTime() <= end.getTime(); cur.setDate(cur.getDate() + 1)) {
      cells.push(new Date(cur));
    }
    const weeks = [];
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

    calEl.style.gridTemplateColumns = `24px repeat(${weeks.length}, minmax(10px, 1fr))`;
    calEl.style.gridTemplateRows = '14px repeat(7, auto)';
    calEl.style.gridAutoFlow = 'column';

    // Column 0: Weekday labels aligned pixel-for-pixel with the 7 day rows
    const dowLabels = [daysShort[1], '', daysShort[3], '', daysShort[5], '', daysShort[0]];
    const dowColHtml = '<div></div>' + dowLabels.map(lbl => `<div class="cal-dow">${escapeHtml(lbl)}</div>`).join('');

    let lastLabelYear = null;
    const weeksHtml = weeks.map((week, wIdx) => {
      const firstOfMonth = week.find(d => d.getDate() === 1);
      const refDate = firstOfMonth || (wIdx === 0 ? week.find(d => d.getTime() >= minD) || week[0] : null);
      let mLbl = '';
      if (refDate) {
        const yr = refDate.getFullYear();
        const showYr = lastLabelYear === null || yr !== lastLabelYear;
        lastLabelYear = yr;
        mLbl = showYr ? `${monthNames[refDate.getMonth()]} '${String(yr).slice(2)}` : monthNames[refDate.getMonth()];
      }

      const uCal = NS.utils.getUnits();
      const dLblCal = NS.utils.distUnitLabel(uCal.distUnit);
      const cellsHtml = week.map(d => {
        const ts = d.getTime();
        if (ts < minD || ts > maxD) return '<div class="cal-cell" style="background:transparent"></div>';
        const dk = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        const rec = stats.byDay[dk];
        const km = rec ? rec.dist : 0;
        const cnt = rec ? rec.count : 0;
        const bg = cnt > 0 ? heatmapStepColor(km, maxDayKm) : 'var(--hm-empty)';
        const clickAttr = cnt > 0 ? `data-onclick="MyAutoStats.views.analytics.openDrillDay('${dk}')"` : '';
        return `<div class="cal-cell${cnt > 0 ? ' hasdata' : ''}" style="background:${bg}" ${clickAttr}
          data-tt-title="${escapeHtml(formatDate(d, lang))}"
          data-tt-val="${cnt} ${escapeHtml(NS.utils.pluralTrips(cnt, lang))}"
          data-tt-sub="${NS.utils.convertDist(km, uCal.distUnit).toFixed(1)} ${dLblCal}"></div>`;
      }).join('');

      return `<div class="cal-month">${escapeHtml(mLbl)}</div>${cellsHtml}`;
    }).join('');

    calEl.innerHTML = dowColHtml + weeksHtml;
  }

  function renderRecords(stats, lang, addrMode) {
    const rec = stats.records;
    const recEl = document.getElementById('recgrid');
    if (!recEl || !rec) return;
    const { t } = NS.i18n;
    const { formatDate, formatDuration, placeLabel, escapeHtml } = NS.utils;
    const uRec = NS.utils.getUnits();
    const dLblR = NS.utils.distUnitLabel(uRec.distUnit);
    const fShortR = NS.utils.fuelUnitShort(uRec.fuelUnit);
    const sLblR = NS.utils.speedUnitLabel(uRec.distUnit);
    const fDecR = uRec.fuelUnit === 'l100' ? 2 : 1;
    const thrValR = stats.fuelMinDistThreshold > 0 ? NS.utils.convertDist(stats.fuelMinDistThreshold, uRec.distUnit) : 0;
    const thrSuffix = stats.fuelMinDistThreshold > 0
      ? ` (≥${uRec.distUnit === 'mi' ? thrValR.toFixed(1) : stats.fuelMinDistThreshold} ${dLblR})`
      : '';
    const cards = [
      {
        icon: NS.ui.ICONS.route,
        val: `${NS.utils.convertDist(rec.longestTrip.dist, uRec.distUnit).toFixed(1)} ${dLblR}`,
        lbl: t('recLongest'),
        sub: `${escapeHtml(placeLabel(rec.longestTrip, 'from', addrMode))} → ${escapeHtml(placeLabel(rec.longestTrip, 'to', addrMode))}<br>${escapeHtml(formatDate(rec.longestTrip.fromTime, lang))}`
      },
      {
        icon: NS.ui.ICONS.calendar,
        val: `${NS.utils.convertDist(rec.bestDay.dist, uRec.distUnit).toFixed(0)} ${dLblR}`,
        lbl: t('recBestDay'),
        sub: `${escapeHtml(formatDate(rec.bestDay.date, lang))} · ${rec.bestDay.count} ${escapeHtml(NS.utils.pluralTrips(rec.bestDay.count, lang))}`
      },
      {
        icon: NS.ui.ICONS.flame,
        val: `${rec.bestStreak} ${lang === 'pl' ? 'dni' : 'days'}`,
        lbl: t('recStreak'),
        sub: `${escapeHtml(formatDate(rec.bestStreakStart, lang))} – ${escapeHtml(formatDate(rec.bestStreakEnd, lang))}`
      },
      {
        icon: NS.ui.ICONS.zap,
        val: `${rec.busyDay.count} ${NS.utils.pluralTrips(rec.busyDay.count, lang)}`,
        lbl: t('recBusyDay'),
        sub: `${escapeHtml(formatDate(rec.busyDay.date, lang))} · ${NS.utils.convertDist(rec.busyDay.dist, uRec.distUnit).toFixed(0)} ${dLblR}`
      }
    ];

    if (rec.mostEfficient) {
      cards.push({
        icon: NS.ui.ICONS.leaf,
        val: `${NS.utils.convertFuelEconNum(rec.mostEfficient.fuel, fDecR, uRec.fuelUnit)} ${fShortR}`,
        lbl: `${t('recBestEff')}${thrSuffix}`,
        sub: `${escapeHtml(placeLabel(rec.mostEfficient, 'from', addrMode))} → ${escapeHtml(placeLabel(rec.mostEfficient, 'to', addrMode))}<br>${NS.utils.convertDist(rec.mostEfficient.dist, uRec.distUnit).toFixed(1)} ${dLblR} · ${escapeHtml(formatDate(rec.mostEfficient.fromTime, lang))}`
      });
    }
    if (rec.worstEff) {
      cards.push({
        icon: NS.ui.ICONS.fuel,
        val: `${NS.utils.convertFuelEconNum(rec.worstEff.fuel, fDecR, uRec.fuelUnit)} ${fShortR}`,
        lbl: `${t('recWorstEff')}${thrSuffix}`,
        sub: `${escapeHtml(placeLabel(rec.worstEff, 'from', addrMode))} → ${escapeHtml(placeLabel(rec.worstEff, 'to', addrMode))}<br>${NS.utils.convertDist(rec.worstEff.dist, uRec.distUnit).toFixed(1)} ${dLblR} · ${escapeHtml(formatDate(rec.worstEff.fromTime, lang))}`
      });
    }
    if (rec.fastestTrip) {
      cards.push({
        icon: NS.ui.ICONS.gauge,
        val: `${NS.utils.convertSpeed(rec.fastestTrip.avgSpd, uRec.distUnit).toFixed(0)} ${sLblR}`,
        lbl: t('recFastest'),
        sub: `${escapeHtml(placeLabel(rec.fastestTrip, 'from', addrMode))} → ${escapeHtml(placeLabel(rec.fastestTrip, 'to', addrMode))}<br>${NS.utils.convertDist(rec.fastestTrip.dist, uRec.distUnit).toFixed(1)} ${dLblR} · ${escapeHtml(formatDuration(rec.fastestTrip.dms))}`
      });
    }
    if (rec.bestMonth) {
      const mName = NS.i18n.DICT[lang].months[rec.bestMonth.month];
      const mfStr = rec.bestMonth.weightedFuel !== null ? ` · ${NS.utils.convertFuelEconNum(rec.bestMonth.weightedFuel, fDecR, uRec.fuelUnit)} ${fShortR}` : '';
      cards.push({
        icon: NS.ui.ICONS.map,
        val: `${Math.round(NS.utils.convertDist(rec.bestMonth.dist, uRec.distUnit))} ${dLblR}`,
        lbl: lang === 'pl' ? `Rekordowy miesiąc` : `Best month (${dLblR})`,
        sub: `${escapeHtml(mName)} ${rec.bestMonth.year} · ${rec.bestMonth.count} ${escapeHtml(NS.utils.pluralTrips(rec.bestMonth.count, lang))}${escapeHtml(mfStr)}`
      });
    }

    recEl.innerHTML = cards.map(c => `
      <div class="rec-item">
        <div class="rec-icon">${c.icon}</div>
        <div class="rec-val">${escapeHtml(c.val)}</div>
        <div class="rec-lbl">${escapeHtml(c.lbl)}</div>
        <div class="rec-sub">${c.sub}</div>
      </div>`).join('');
  }

  function renderAnalytics(trips, stats, options) {
    lastTripsRef = trips || [];
    lastStatsRef = stats || null;
    lastOptionsRef = options || {};

    const { t, getLang } = NS.i18n;
    const { escapeHtml } = NS.utils;
    const lang = getLang();
    const addrMode = lastOptionsRef.addressMode || 'exact';

    const hmEl = document.getElementById('heatmap');
    const calEl = document.getElementById('calheat');
    if (!hmEl) return;

    if (!trips.length || !stats.count) {
      hmEl.innerHTML = `<div class="empty-state">${escapeHtml(t('noMatches'))}</div>`;
      if (calEl) calEl.innerHTML = '';
      const sumEl = document.getElementById('calheat-summary');
      if (sumEl) sumEl.textContent = '';
      const svgEl = document.getElementById('fueltrend-svg');
      if (svgEl) svgEl.innerHTML = '';
      renderScatterPlot([], stats, lang, addrMode);
      document.getElementById('lenfuelbars').innerHTML = '';
      document.getElementById('spdfuelbars').innerHTML = '';
      document.getElementById('recgrid').innerHTML = '';
      return;
    }

    renderScatterPlot(trips, stats, lang, addrMode);
    renderBucketFuelList(document.getElementById('lenfuelbars'), stats.lenBuckets, 'len', stats.count, stats.totalDist);
    renderBucketFuelList(document.getElementById('spdfuelbars'), stats.spdBuckets, 'spd', stats.count, stats.totalDist);
    renderFuelTrendSvg(stats, lang);
    renderHeatmap24h(stats, lang);
    renderCalendarHeatmap(stats, lang);
    renderRecords(stats, lang, addrMode);
  }

  function openDrill(list, title) {
    drillTrips = [...list].sort((a, b) => b.fromMs - a.fromMs);
    drillTitle = title;
    drillShown = 20;
    renderDrillList();
    const card = document.getElementById('triplist-card');
    if (card) {
      card.style.display = 'block';
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function closeDrill() {
    const card = document.getElementById('triplist-card');
    if (card) card.style.display = 'none';
  }

  function showMoreDrill() {
    drillShown += 20;
    renderDrillList();
  }

  function renderDrillList() {
    const { t, getLang } = NS.i18n;
    const { formatDateTime, formatDuration, placeLabel, googleMapsDirUrl, escapeHtml } = NS.utils;
    const { formatFuelCell } = NS.ui;

    const lang = getLang();
    const addrMode = lastOptionsRef.addressMode || 'exact';

    const uD = NS.utils.getUnits();
    const dLblD = NS.utils.distUnitLabel(uD.distUnit);
    const fLblD = NS.utils.fuelUnitLabel(uD.fuelUnit);
    const vLblD = NS.utils.volUnitShort(uD.fuelUnit);
    const fDecD = uD.fuelUnit === 'l100' ? 2 : 1;

    document.getElementById('triplist-title').textContent = `${drillTitle} · ${drillTrips.length} ${NS.utils.pluralTrips(drillTrips.length, lang)}`;

    const sumEl = document.getElementById('triplist-summary');
    if (sumEl) {
      const { totalDist: sumDist, totalLiters: sumLiters, weightedFuel: wFuel, totalDriveMs: totTime } = NS.stats.summarizeSubset(drillTrips);
      sumEl.innerHTML = `
        <span><strong>${drillTrips.length}</strong> ${escapeHtml(NS.utils.pluralTrips(drillTrips.length, lang))} · <strong>${NS.utils.convertDist(sumDist, uD.distUnit).toFixed(1)}</strong> ${dLblD} · <strong>${NS.utils.convertFuelEconNum(wFuel, fDecD, uD.fuelUnit)}</strong> ${fLblD} (${NS.utils.convertVolume(sumLiters, uD.fuelUnit).toFixed(1)} ${vLblD})</span>
        <span style="color:var(--mu)">${lang === 'pl' ? 'Czas jazdy:' : 'Drive time:'} ${escapeHtml(formatDuration(totTime))}</span>`;
    }

    const slice = drillTrips.slice(0, drillShown);
    const isMasked = addrMode === 'masked';
    document.getElementById('triplist-tbody').innerHTML = slice.map((tr, i) => {
      const fLbl = placeLabel(tr, 'from', addrMode);
      const tLbl = placeLabel(tr, 'to', addrMode);
      const mapHref = isMasked ? googleMapsDirUrl(fLbl, tLbl) : googleMapsDirUrl(tr.fromAddr, tr.toAddr);
      return `
      <tr class="trip-row">
        <td><span class="rbadge">${i + 1}</span></td>
        <td><div class="raddr">${escapeHtml(fLbl)}</div></td>
        <td><div class="raddr">${escapeHtml(tLbl)}</div></td>
        <td style="font-family:var(--font-mono);font-size:11px;color:var(--mu)">${formatDateTime(tr.fromTime, lang)}</td>
        <td style="text-align:right;font-family:var(--font-mono);font-weight:600">${NS.utils.convertDist(tr.dist, uD.distUnit).toFixed(2)} ${dLblD}</td>
        <td style="text-align:right;font-family:var(--font-mono)">${formatFuelCell(tr, uD)}</td>
        <td style="text-align:right;font-family:var(--font-mono);color:var(--mu)">${formatDuration(tr.dms)}</td>
        <td style="text-align:right"><a href="${escapeHtml(mapHref)}" target="_blank" rel="noopener noreferrer" class="mbtn">${escapeHtml(t('mapLink'))}</a></td>
      </tr>`;
    }).join('');

    const rem = drillTrips.length - slice.length;
    document.getElementById('triplist-more').innerHTML = rem > 0
      ? `<button class="tbtn" data-onclick="MyAutoStats.views.analytics.showMoreDrill()">+${rem} ${lang === 'pl' ? 'więcej' : 'more'}</button>`
      : '';
  }

  function openDrillHeat(dow, hour) {
    const lang = NS.i18n.getLang();
    const dayName = NS.i18n.DICT[lang].daysFull[dow];
    const list = lastTripsRef.filter(t => t.fromTime.getDay() === dow && t.fromTime.getHours() === hour);
    openDrill(list, `${dayName}, ${String(hour).padStart(2, '0')}:00`);
  }

  function openDrillDay(dayKey) {
    const list = lastTripsRef.filter(t => {
      const k = `${t.fromTime.getFullYear()}-${String(t.fromTime.getMonth() + 1).padStart(2, '0')}-${String(t.fromTime.getDate()).padStart(2, '0')}`;
      return k === dayKey;
    });
    openDrill(list, dayKey);
  }

  function openDrillBucket(kind, idx) {
    const bucket = kind === 'len' ? NS.stats.LEN_BUCKETS[idx] : NS.stats.SPD_BUCKETS[idx];
    if (!bucket) return;
    const list = lastTripsRef.filter(t => kind === 'len' ? bucket.test(t.dist) : bucket.test(t.avgSpd));
    openDrill(list, bucket.label);
  }

  NS.views = NS.views || {};
  NS.views.analytics = {
    renderAnalytics,
    setScatterScale,
    setScatterMode,
    openDrillProfileBand,
    resizeScatter,
    openDrillHeat,
    openDrillDay,
    openDrillBucket,
    closeDrill,
    showMoreDrill
  };
})(typeof window !== 'undefined' ? window : globalThis);
