(function (root) {
  'use strict';

  const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});

  const state = {
    sortBy: 'fromMs',   // 'fromMs' | 'dist' | 'fuel' | 'liters' | 'dms' | 'avgSpd'
    sortDir: 'desc',
    onlyStitched: false,
    page: 1,
    pageSize: 50,
    expandedIds: new Set(),
    routeCardsShown: 8,
    routeCityFilter: '',
    routesCollapsed: false,
    selectedRoute: null, // { fromLabel, toLabel } | null
    renderedCards: [],
    lastTrips: [],
    lastOptions: {}
  };

  function toggleExpand(id) {
    if (state.expandedIds.has(id)) state.expandedIds.delete(id);
    else state.expandedIds.add(id);
    renderTripsTable(state.lastTrips, state.lastOptions);
  }

  function setSort(col) {
    if (state.sortBy === col) {
      state.sortDir = state.sortDir === 'desc' ? 'asc' : 'desc';
    } else {
      state.sortBy = col;
      state.sortDir = 'desc';
    }
    state.page = 1;
    renderTripsTable(state.lastTrips, state.lastOptions);
  }

  function toggleOnlyStitched(checked) {
    state.onlyStitched = Boolean(checked);
    state.page = 1;
    renderTripsTable(state.lastTrips, state.lastOptions);
  }

  function setPage(p) {
    state.page = Math.max(1, p);
    renderTripsTable(state.lastTrips, state.lastOptions);
  }

  function setRouteCityFilter(city) {
    state.routeCityFilter = city || '';
    state.routeCardsShown = 8;
    state.page = 1;
    renderTripsTable(state.lastTrips, state.lastOptions);
  }

  function showMoreRouteCards() {
    state.routeCardsShown += 12;
    renderTripsTable(state.lastTrips, state.lastOptions);
  }

  function toggleRoutesCollapsed() {
    state.routesCollapsed = !state.routesCollapsed;
    renderTripsTable(state.lastTrips, state.lastOptions);
  }

  function selectRouteCard(idx) {
    const card = state.renderedCards[idx];
    if (!card) return;
    if (
      state.selectedRoute &&
      state.selectedRoute.fromLabel === card.fromLabel &&
      state.selectedRoute.toLabel === card.toLabel
    ) {
      state.selectedRoute = null;
    } else {
      state.selectedRoute = { fromLabel: card.fromLabel, toLabel: card.toLabel };
    }
    state.page = 1;
    renderTripsTable(state.lastTrips, state.lastOptions);
  }

  function clearRouteFilter() {
    state.selectedRoute = null;
    state.page = 1;
    renderTripsTable(state.lastTrips, state.lastOptions);
  }

  function makeRouteCardSvg(card, lang) {
    const W = 300, H = 124;
    const hasFuel = card.weightedFuel !== null && card.weightedFuel > 0;
    const fuelVal = hasFuel ? card.weightedFuel : 0;
    const fPct = hasFuel ? Math.min(1, Math.max(0, (fuelVal - 2) / 10)) : 0;

    // 220° cockpit dial arc (starts at 200°, sweeps clockwise to -20°)
    const cx = 150, cy = 78, R = 50;
    const startDeg = 200;
    const sweepDeg = 220;
    const toRad = d => (d * Math.PI) / 180;
    const ptAt = deg => ({
      x: cx + R * Math.cos(toRad(deg)),
      y: cy - R * Math.sin(toRad(deg))
    });

    const sPt = ptAt(startDeg);
    const ePt = ptAt(startDeg - sweepDeg);
    const trackPath = `M ${sPt.x.toFixed(2)} ${sPt.y.toFixed(2)} A ${R} ${R} 0 1 1 ${ePt.x.toFixed(2)} ${ePt.y.toFixed(2)}`;

    const fillSweep = sweepDeg * fPct;
    const endDeg = startDeg - fillSweep;
    const nPt = ptAt(endDeg);
    const largeArc = fillSweep > 180 ? 1 : 0;
    const fillPath = hasFuel && fillSweep > 0.5
      ? `M ${sPt.x.toFixed(2)} ${sPt.y.toFixed(2)} A ${R} ${R} 0 ${largeArc} 1 ${nPt.x.toFixed(2)} ${nPt.y.toFixed(2)}`
      : '';

    // Subtle dial tick marks (start, 25%, 50%, 75%, end)
    const ticks = [0, 0.25, 0.5, 0.75, 1].map(frac => {
      const a = toRad(startDeg - sweepDeg * frac);
      const rIn = R - 8, rOut = R - 4.5;
      const x1 = cx + rIn * Math.cos(a), y1 = cy - rIn * Math.sin(a);
      const x2 = cx + rOut * Math.cos(a), y2 = cy - rOut * Math.sin(a);
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" style="stroke:var(--brd-strong)" stroke-width="1.2"/>`;
    }).join('');

    const u = NS.utils.getUnits();
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const sLbl = NS.utils.speedUnitLabel(u.distUnit);
    const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit).toUpperCase();
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const col = !hasFuel ? 'var(--mu)' : fuelVal < 5.5 ? 'var(--grn)' : fuelVal <= 8.0 ? 'var(--ylw)' : 'var(--red)';
    const spd = card.avgSpd > 0 ? Math.round(NS.utils.convertSpeed(card.avgSpd, u.distUnit)) : '—';
    const avgDistDisp = NS.utils.convertDist(card.avgDist, u.distUnit);
    const fuelDisp = hasFuel ? NS.utils.convertFuelEconNum(fuelVal, fDec, u.fuelUnit) : '—';
    const distLbl = lang === 'pl' ? 'ŚR. TRASA' : 'AVG DIST';
    const spdLbl = lang === 'pl' ? 'ŚR. PRĘDK.' : 'AVG SPEED';
    const tripsLbl = `${card.count} ${NS.utils.pluralTrips(card.count, lang)}`;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      ${ticks}
      <path d="${trackPath}" fill="none" style="stroke:var(--brd-strong)" stroke-width="6.5" stroke-linecap="butt"/>
      ${fillPath ? `<path d="${fillPath}" fill="none" style="stroke:${col}" stroke-width="6.5" stroke-linecap="butt"/>` : ''}
      ${hasFuel ? `<circle cx="${nPt.x.toFixed(1)}" cy="${nPt.y.toFixed(1)}" r="4.5" style="fill:${col};stroke:var(--card)" stroke-width="1.8"/>` : ''}
      <text x="${cx}" y="${cy - 4}" font-family="var(--font-serif)" font-size="25" font-weight="600" style="fill:${col}" text-anchor="middle">${fuelDisp}</text>
      <text x="${cx}" y="${cy + 13}" font-family="var(--font-mono)" font-size="9" style="fill:var(--mu)" text-anchor="middle" letter-spacing="1.2">${fLbl}</text>
      <text x="${cx}" y="${cy + 27}" font-family="var(--font-mono)" font-size="8.5" style="fill:var(--mu)" text-anchor="middle" opacity="0.82">${tripsLbl}</text>
      <text x="14" y="18" font-family="var(--font-mono)" font-size="7.5" style="fill:var(--mu)" letter-spacing="0.8">${distLbl}</text>
      <text x="14" y="36" font-family="var(--font-serif)" font-size="16" font-weight="600" style="fill:var(--tx)">${avgDistDisp.toFixed(1)} <tspan font-family="var(--font-mono)" font-size="8.5" font-weight="400" style="fill:var(--mu)">${dLbl}</tspan></text>
      <text x="${W - 14}" y="18" font-family="var(--font-mono)" font-size="7.5" style="fill:var(--mu)" text-anchor="end" letter-spacing="0.8">${spdLbl}</text>
      <text x="${W - 14}" y="36" font-family="var(--font-serif)" font-size="16" font-weight="600" style="fill:var(--tx)" text-anchor="end">${spd} <tspan font-family="var(--font-mono)" font-size="8.5" font-weight="400" style="fill:var(--mu)">${sLbl}</tspan></text>
    </svg>`;
  }

  function aggregateRouteCards(trips, addrMode) {
    const { placeLabel } = NS.utils;
    const rm = new Map();
    for (const tr of trips) {
      const fLbl = placeLabel(tr, 'from', addrMode);
      const tLbl = placeLabel(tr, 'to', addrMode);
      const key = `${fLbl}|||${tLbl}`;
      if (!rm.has(key)) {
        rm.set(key, {
          fromLabel: fLbl,
          toLabel: tLbl,
          fromRaw: tr.fromAddr,
          toRaw: tr.toAddr,
          fromCity: tr.fromParsed?.city || '?',
          count: 0,
          dist: 0,
          liters: 0,
          fuelDist: 0,
          dms: 0,
          lastMs: tr.fromMs
        });
      }
      const c = rm.get(key);
      c.count++;
      c.dist += tr.dist;
      c.dms += tr.dms;
      if (tr.fromMs > c.lastMs) {
        c.lastMs = tr.fromMs;
        c.fromRaw = tr.fromAddr;
        c.toRaw = tr.toAddr;
      }
      if (tr.hasFuel && tr.dist > 0) {
        const fDist = tr.fuelCoveredDist > 0 ? tr.fuelCoveredDist : tr.dist;
        c.liters += tr.fuelLiters;
        c.fuelDist += fDist;
      }
    }

    return Array.from(rm.values()).map(c => ({
      ...c,
      avgDist: c.dist / c.count,
      weightedFuel: c.fuelDist > 0 ? (c.liters / c.fuelDist) * 100 : null,
      avgSpd: c.dms > 0 ? (c.dist / (c.dms / 3600000)) : 0
    }));
  }

  function renderRouteCards(trips, addrMode) {
    const { formatDateFull, googleMapsDirUrl, escapeHtml } = NS.utils;
    const { t, getLang } = NS.i18n;
    const lang = getLang();

    let cards = aggregateRouteCards(trips, addrMode);

    // City dropdown
    const cityMap = new Map();
    for (const c of cards) {
      cityMap.set(c.fromCity, (cityMap.get(c.fromCity) || 0) + c.count);
    }
    const citySelect = document.getElementById('route-city-select');
    if (citySelect) {
      const cities = Array.from(cityMap.entries()).sort((a, b) => b[1] - a[1]);
      const prev = state.routeCityFilter;
      citySelect.innerHTML = `<option value="">📍 ${lang === 'pl' ? 'Wszystkie miasta startowe' : 'All departure cities'} (${cities.length})</option>` +
        cities.map(([c, cnt]) => `<option value="${escapeHtml(c)}">${escapeHtml(c)} (${cnt}×)</option>`).join('');
      if (prev && cities.some(([c]) => c === prev)) citySelect.value = prev;
      else state.routeCityFilter = '';
    }

    if (state.routeCityFilter) {
      cards = cards.filter(c => c.fromCity === state.routeCityFilter);
    }

    // Keep selectedRoute valid across filter/city changes
    if (
      state.selectedRoute &&
      !cards.some(c => c.fromLabel === state.selectedRoute.fromLabel && c.toLabel === state.selectedRoute.toLabel)
    ) {
      state.selectedRoute = null;
    }

    cards.sort((a, b) => b.count - a.count || b.lastMs - a.lastMs);

    const badge = document.getElementById('routes-count-badge');
    if (badge) badge.textContent = String(cards.length);

    const collapseBtn = document.getElementById('routes-collapse-btn');
    const bodyWrap = document.getElementById('routes-cards-body');
    if (collapseBtn) {
      collapseBtn.textContent = state.routesCollapsed
        ? (lang === 'pl' ? '▸ Pokaż' : '▸ Show')
        : (lang === 'pl' ? '▾ Ukryj' : '▾ Hide');
    }
    if (bodyWrap) {
      bodyWrap.style.display = state.routesCollapsed ? 'none' : 'block';
    }

    const grid = document.getElementById('mgrid');
    if (!grid) return;

    if (!cards.length) {
      state.renderedCards = [];
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">${escapeHtml(t('noMatches'))}</div>`;
      return;
    }

    const visible = cards.slice(0, state.routeCardsShown);
    state.renderedCards = visible;
    const rem = cards.length - visible.length;
    const filterTitle = lang === 'pl' ? 'Kliknij kartę, aby odfiltrować przejazdy w tabeli poniżej' : 'Click card to filter trips table below';

    grid.innerHTML = visible.map((c, idx) => {
      const url = addrMode === 'masked'
        ? googleMapsDirUrl(c.fromLabel, c.toLabel)
        : googleMapsDirUrl(c.fromRaw, c.toRaw);
      const dateStr = formatDateFull(new Date(c.lastMs), lang);
      const isSelected = Boolean(
        state.selectedRoute &&
        state.selectedRoute.fromLabel === c.fromLabel &&
        state.selectedRoute.toLabel === c.toLabel
      );
      const avgTimeStr = c.dms > 0 ? NS.utils.formatDuration(c.dms / c.count) : '–';
      const u = NS.utils.getUnits();
      const dLbl = NS.utils.distUnitLabel(u.distUnit);
      const totD = NS.utils.convertDist(c.dist, u.distUnit);
      const footSummary = lang === 'pl'
        ? `śr. ${avgTimeStr} · łącznie ${totD.toFixed(1)} ${dLbl}`
        : `avg ${avgTimeStr} · ${totD.toFixed(1)} ${dLbl} total`;
      return `<div class="mcard${isSelected ? ' active' : ''}" title="${escapeHtml(filterTitle)}" data-onclick="MyAutoStats.views.trips.selectRouteCard(${idx})">
        <div class="mthumb">${makeRouteCardSvg(c, lang)}</div>
        <div class="mcbody">
          <div class="mcfrom" title="${escapeHtml(c.fromLabel)}">${NS.ui.ICONS.pin} ${escapeHtml(c.fromLabel)}</div>
          <div class="mcto" title="${escapeHtml(c.toLabel)}">→ ${escapeHtml(c.toLabel)}</div>
          <div style="font-size:10.5px;color:var(--mu);margin-top:4px;display:flex;align-items:center;gap:4px">${NS.ui.ICONS.calendar} ${escapeHtml(dateStr)}</div>
          <div class="mcmeta">
            <div class="mcdist">${escapeHtml(footSummary)}</div>
            <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="mclink" data-onclick="event.stopPropagation()">${NS.ui.ICONS.map} Maps</a>
          </div>
        </div>
      </div>`;
    }).join('') + (rem > 0
      ? `<div style="grid-column:1/-1;text-align:center;padding-top:8px">
          <button type="button" class="tbtn" data-onclick="MyAutoStats.views.trips.showMoreRouteCards()">${lang === 'pl' ? `Pokaż więcej (+${rem})` : `Show more (+${rem})`}</button>
        </div>`
      : '');
  }

  function sortTrips(list) {
    const dir = state.sortDir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      let va, vb;
      switch (state.sortBy) {
        case 'dist': va = a.dist; vb = b.dist; break;
        case 'fuel': va = a.hasFuel ? a.fuel : -1; vb = b.hasFuel ? b.fuel : -1; break;
        case 'liters': va = a.hasFuel ? a.fuelLiters : -1; vb = b.hasFuel ? b.fuelLiters : -1; break;
        case 'dms': va = a.dms; vb = b.dms; break;
        case 'avgSpd': va = a.avgSpd; vb = b.avgSpd; break;
        default: va = a.fromMs; vb = b.fromMs;
      }
      return (va - vb) * dir;
    });
  }

  function renderTripsTable(trips, options) {
    state.lastTrips = trips || [];
    state.lastOptions = options || {};

    const { t, getLang } = NS.i18n;
    const { formatDateTime, formatTime, formatDuration, placeLabel, maskFileName, googleMapsDirUrl, escapeHtml } = NS.utils;
    const { formatFuelCell } = NS.ui;

    const lang = getLang();
    const u = NS.utils.getUnits();
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
    const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
    const vLbl = NS.utils.volUnitShort(u.fuelUnit);
    const sLbl = NS.utils.speedUnitLabel(u.distUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const addrMode = state.lastOptions.addressMode || 'exact';

    renderRouteCards(state.lastTrips, addrMode);

    const toolbarEl = document.getElementById('trips-toolbar');
    const headEl = document.getElementById('trips-thead');
    const bodyEl = document.getElementById('trips-tbody');
    const pagEl = document.getElementById('trips-pagination');
    if (!bodyEl) return;

    let working = state.lastTrips;
    if (state.selectedRoute) {
      working = working.filter(
        tr => placeLabel(tr, 'from', addrMode) === state.selectedRoute.fromLabel &&
          placeLabel(tr, 'to', addrMode) === state.selectedRoute.toLabel
      );
    }

    const stitchedCount = working.filter(tr => tr.segmentCount > 1).length;
    if (state.onlyStitched) {
      working = working.filter(tr => tr.segmentCount > 1);
    }

    const sorted = sortTrips(working);
    const totalPages = Math.max(1, Math.ceil(sorted.length / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;

    const startIdx = (state.page - 1) * state.pageSize;
    const slice = sorted.slice(startIdx, startIdx + state.pageSize);

    // Quick summary of filtered rows
    const { totalDist: sumDist, totalLiters: sumLiters, weightedFuel: wFuel, hasElectric: sumHasEv, totalKwh: sumKwh, weightedKwh: wKwh } = NS.stats.summarizeSubset(working);

    if (toolbarEl) {
      const routePill = state.selectedRoute
        ? `<button type="button" class="route-filter-pill" data-onclick="MyAutoStats.views.trips.clearRouteFilter()">
            <span>📍 ${escapeHtml(state.selectedRoute.fromLabel)} → ${escapeHtml(state.selectedRoute.toLabel)}</span>
            <strong>✕</strong>
          </button>`
        : '';

      const kwhEconVal = sumHasEv ? NS.utils.convertEnergyEcon(wKwh, u.distUnit) : null;
      const evSummary = sumHasEv
        ? ` · <strong style="color:var(--blu)">${kwhEconVal !== null ? kwhEconVal.toFixed(2) : '–'}</strong> ${NS.utils.energyEconUnitLabel(u.distUnit)} (${sumKwh.toFixed(1)} kWh)`
        : '';

      toolbarEl.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
          <span style="font-family:var(--font-mono);font-size:11px;color:var(--tx)">
            <strong>${working.length}</strong> ${escapeHtml(NS.utils.pluralTrips(working.length, lang))} ·
            <strong>${NS.utils.convertDist(sumDist, u.distUnit).toFixed(1)}</strong> ${dLbl} ·
            <strong>${NS.utils.convertFuelEconNum(wFuel, fDec, u.fuelUnit)}</strong> ${fLbl} (${NS.utils.convertVolume(sumLiters, u.fuelUnit).toFixed(1)} ${vLbl})${evSummary}
          </span>
          ${routePill}
          ${stitchedCount > 0 ? `
            <label class="cb-item" style="background:var(--card2);border:1px solid var(--brd);padding:4px 10px;border-radius:7px">
              <input type="checkbox" ${state.onlyStitched ? 'checked' : ''} data-onchange="MyAutoStats.views.trips.toggleOnlyStitched(this.checked)">
              <span>${lang === 'pl' ? `Tylko sklejone (${stitchedCount})` : `Only stitched (${stitchedCount})`}</span>
            </label>` : ''}
        </div>
        <div style="font-size:11px;color:var(--mu)">
          ${lang === 'pl' ? 'Kliknij nagłówek kolumny, aby sortować' : 'Click column header to sort'}
        </div>`;
    }

    const sortArrow = col => {
      if (state.sortBy !== col) return '';
      return state.sortDir === 'desc' ? ' ▼' : ' ▲';
    };

    const cols = [
      { key: null, label: '#', align: 'left' },
      { key: 'fromMs', label: t('tblDate'), align: 'left' },
      { key: null, label: t('tblFrom'), align: 'left' },
      { key: null, label: t('tblTo'), align: 'left' },
      { key: 'dist', label: dLbl, align: 'right' },
      { key: 'fuel', label: fShort, align: 'right' },
      { key: 'liters', label: vLbl, align: 'right' },
      { key: 'dms', label: t('tblTime'), align: 'right' },
      { key: 'avgSpd', label: sLbl, align: 'right' },
      { key: null, label: t('tblType'), align: 'center' },
      { key: null, label: '', align: 'right' }
    ];

    if (headEl) {
      headEl.innerHTML = `<tr>${cols.map(c => {
        if (!c.key) return `<th style="text-align:${c.align}">${escapeHtml(c.label)}</th>`;
        const activeCls = state.sortBy === c.key ? ' sorted' : '';
        return `<th class="sortable${activeCls}" style="text-align:${c.align}" data-onclick="MyAutoStats.views.trips.setSort('${c.key}')">${escapeHtml(c.label)}${sortArrow(c.key)}</th>`;
      }).join('')}</tr>`;
    }

    if (!slice.length) {
      bodyEl.innerHTML = `<tr><td colspan="11" class="empty-state">${escapeHtml(t('noMatches'))}</td></tr>`;
      if (pagEl) pagEl.innerHTML = '';
      return;
    }

    const rowsHtml = [];
    slice.forEach((tr, idx) => {
      const num = startIdx + idx + 1;
      const fromLbl = placeLabel(tr, 'from', addrMode);
      const toLbl = placeLabel(tr, 'to', addrMode);
      const isExpanded = state.expandedIds.has(tr.id);
      const safeId = escapeHtml(tr.id);

      const segCell = tr.segmentCount > 1
        ? `<button type="button" class="stitched-pill" data-trip-id="${safeId}" data-onclick="MyAutoStats.views.trips.toggleExpand(this.dataset.tripId)">${isExpanded ? '▾' : '▸'} ${tr.segmentCount} odc.</button>`
        : `<span style="color:var(--mu);font-size:10px">1</span>`;

      const stopInfo = tr.stopMs > 0
        ? `<div style="font-size:9px;color:var(--mu)">+${formatDuration(tr.stopMs)} ${lang === 'pl' ? 'postój' : 'stop'}</div>`
        : '';

      const isMasked = addrMode === 'masked';
      const fromTip = isMasked ? fromLbl : tr.fromAddr;
      const toTip = isMasked ? toLbl : tr.toAddr;
      const mapHref = isMasked
        ? googleMapsDirUrl(fromLbl, toLbl)
        : googleMapsDirUrl(tr.fromAddr, tr.toAddr);

      rowsHtml.push(`<tr class="trip-row">
        <td><span class="rbadge">${num}</span></td>
        <td style="white-space:nowrap;font-family:var(--font-mono);font-size:11px;color:var(--mu)">
          ${formatDateTime(tr.fromTime, lang)}<span style="opacity:.6"> → ${formatTime(tr.toTime)}</span>
        </td>
        <td><div class="raddr" title="${escapeHtml(fromTip)}">${escapeHtml(fromLbl)}</div></td>
        <td><div class="raddr" title="${escapeHtml(toTip)}">${escapeHtml(toLbl)}</div></td>
        <td style="text-align:right;font-family:var(--font-mono);font-weight:600">${NS.utils.convertDist(tr.dist, u.distUnit).toFixed(2)} ${dLbl}</td>
        <td style="text-align:right;font-family:var(--font-mono)">${formatFuelCell(tr, u)}${tr.hasKwh && Number.isFinite(tr.kwhPer100) ? `<div style="font-size:10px;color:var(--blu)">${NS.utils.convertEnergyEcon(tr.kwhPer100, u.distUnit).toFixed(1)} kWh/100${u.distUnit === 'mi' ? 'mi' : ''}</div>` : ''}</td>
        <td style="text-align:right;font-family:var(--font-mono);color:var(--mu)">${tr.hasFuel ? NS.utils.convertVolume(tr.fuelLiters, u.fuelUnit).toFixed(2) + ' ' + vLbl : '–'}${tr.hasKwh ? `<div style="font-size:10px;color:var(--blu)">${tr.kwh.toFixed(2)} kWh</div>` : ''}</td>
        <td style="text-align:right;font-family:var(--font-mono);color:var(--mu)">${formatDuration(tr.dms)}${stopInfo}</td>
        <td style="text-align:right;font-family:var(--font-mono);color:var(--mu)">${tr.avgSpd > 0 ? NS.utils.convertSpeed(tr.avgSpd, u.distUnit).toFixed(0) : '–'}</td>
        <td style="text-align:center">${segCell}</td>
        <td style="text-align:right"><a href="${escapeHtml(mapHref)}" target="_blank" rel="noopener noreferrer" class="mbtn">${escapeHtml(t('mapLink'))}</a></td>
      </tr>`);

      if (isExpanded && tr.segments && tr.segments.length > 1) {
        tr.segments.forEach((seg, sIdx) => {
          const sFrom = placeLabel(seg, 'from', addrMode);
          const sTo = placeLabel(seg, 'to', addrMode);
          const sFromTip = isMasked ? sFrom : seg.fromAddr;
          const sToTip = isMasked ? sTo : seg.toAddr;
          rowsHtml.push(`<tr class="seg-row">
            <td></td>
            <td style="font-family:var(--font-mono)">↳ #${sIdx + 1} · ${formatTime(seg.fromTime)}–${formatTime(seg.toTime)}</td>
            <td><div class="raddr" title="${escapeHtml(sFromTip)}">${escapeHtml(sFrom)}</div></td>
            <td><div class="raddr" title="${escapeHtml(sToTip)}">${escapeHtml(sTo)}</div></td>
            <td style="text-align:right;font-family:var(--font-mono)">${NS.utils.convertDist(seg.dist, u.distUnit).toFixed(2)} ${dLbl}</td>
            <td style="text-align:right;font-family:var(--font-mono)">${formatFuelCell(seg, u)}</td>
            <td style="text-align:right;font-family:var(--font-mono)">${seg.hasFuel ? NS.utils.convertVolume(seg.fuelLiters, u.fuelUnit).toFixed(2) + ' ' + vLbl : '–'}</td>
            <td style="text-align:right;font-family:var(--font-mono)">${formatDuration(seg.dms)}</td>
            <td style="text-align:right;font-family:var(--font-mono)">${seg.avgSpd > 0 ? NS.utils.convertSpeed(seg.avgSpd, u.distUnit).toFixed(0) : '–'}</td>
            <td style="text-align:center;font-size:10px">${escapeHtml(maskFileName(seg.sourceFile || '', isMasked))}</td>
            <td></td>
          </tr>`);
        });
      }
    });

    bodyEl.innerHTML = rowsHtml.join('');

    if (pagEl) {
      pagEl.innerHTML = `
        <span>${lang === 'pl' ? 'Strona' : 'Page'} ${state.page} / ${totalPages} (${startIdx + 1}–${Math.min(startIdx + state.pageSize, sorted.length)} z ${sorted.length})</span>
        <div style="display:flex;gap:6px">
          <button class="chip" ${state.page <= 1 ? 'disabled style="opacity:.4;cursor:not-allowed"' : `data-onclick="MyAutoStats.views.trips.setPage(${state.page - 1})"`}>←</button>
          <button class="chip" ${state.page >= totalPages ? 'disabled style="opacity:.4;cursor:not-allowed"' : `data-onclick="MyAutoStats.views.trips.setPage(${state.page + 1})"`}>→</button>
        </div>`;
    }
  }

  NS.views = NS.views || {};
  NS.views.trips = {
    renderTripsTable,
    toggleExpand,
    setSort,
    toggleOnlyStitched,
    setPage,
    setRouteCityFilter,
    showMoreRouteCards,
    toggleRoutesCollapsed,
    selectRouteCard,
    clearRouteFilter
  };
})(typeof window !== 'undefined' ? window : globalThis);
