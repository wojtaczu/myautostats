(function (root) {
  'use strict';

  const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});

  function parseRefuelDateMs(dateStr, endOfDay) {
    if (!dateStr) return NaN;
    const m = String(dateStr).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return NaN;
    const dt = endOfDay
      ? new Date(+m[1], +m[2] - 1, +m[3], 23, 59, 59, 999)
      : new Date(+m[1], +m[2] - 1, +m[3], 0, 0, 0, 0);
    return dt.getTime();
  }

  function computeFuelLogSummary(refuels, trips, options) {
    const opts = Object.assign({ fuelType: 'petrol' }, options || {});
    const co2Factor = NS.stats && NS.stats.getCo2Factor ? NS.stats.getCo2Factor(opts.fuelType) : 2.31;
    const sorted = (refuels || [])
      .filter(r => r && r.date && Number(r.liters) > 0)
      .slice()
      .sort((a, b) => {
        if (a.date !== b.date) return a.date < b.date ? -1 : 1;
        return (Number(a.odo) || 0) - (Number(b.odo) || 0);
      });

    let totalPumpLiters = 0;
    let segTotalPumpLiters = 0;
    let totalCost = 0;
    let costCount = 0;
    const costCurrencies = new Set();
    let totalDistKm = 0;
    let fullSegmentsCount = 0;

    let matchedPumpLiters = 0;
    let matchedDistKm = 0;
    let matchedCompLiters = 0;
    let matchedCompDist = 0;

    const rows = [];
    let lastFull = null;
    let litersSinceFull = 0;
    let distSinceFull = 0;

    for (let i = 0; i < sorted.length; i++) {
      const r = sorted[i];
      const liters = Number(r.liters) || 0;
      const cost = Number(r.cost);
      const hasCost = Number.isFinite(cost) && cost >= 0 && r.cost !== '' && r.cost !== null;
      const odo = Number(r.odo);
      const hasOdo = Number.isFinite(odo) && odo > 0;
      const manualDist = Number(r.dist);
      const hasManualDist = Number.isFinite(manualDist) && manualDist > 0;
      const isFull = r.fullTank !== false;

      totalPumpLiters += liters;
      if (hasCost) {
        totalCost += cost;
        costCount++;
        if (typeof r.currency === 'string' && r.currency.trim()) {
          costCurrencies.add(r.currency.trim().toUpperCase());
        }
      }

      const row = Object.assign({}, r, {
        liters,
        cost: hasCost ? cost : null,
        pricePerL: hasCost && liters > 0 ? cost / liters : null,
        odo: hasOdo ? odo : null,
        fullTank: isFull,
        segDistKm: null,
        realL100: null,
        compL100: null,
        compLiters: null,
        errorPct: null
      });

      if (i > 0) {
        if (hasManualDist) {
          distSinceFull += manualDist;
        } else if (lastFull && hasOdo && lastFull.odo !== null && odo > lastFull.odo) {
          distSinceFull = odo - lastFull.odo;
        }
      }

      if (isFull) {
        litersSinceFull += liters;
        if (lastFull && distSinceFull > 0) {
          const segDist = distSinceFull;
          const segPump = litersSinceFull;
          row.segDistKm = segDist;
          row.realL100 = (segPump / segDist) * 100;
          totalDistKm += segDist;
          segTotalPumpLiters += segPump;
          fullSegmentsCount++;

          // Match onboard computer trips strictly in (lastFull.date, r.date]
          const startMs = parseRefuelDateMs(lastFull.date, true) + 1;
          const endMs = parseRefuelDateMs(r.date, true);
          let cLiters = 0;
          let cDist = 0;
          if (trips && trips.length && Number.isFinite(startMs) && Number.isFinite(endMs)) {
            for (let j = 0; j < trips.length; j++) {
              const t = trips[j];
              if (!t || !t.hasFuel) continue;
              if (t.fromMs >= startMs && t.fromMs <= endMs) {
                const fd = t.fuelCoveredDist > 0 ? t.fuelCoveredDist : t.dist;
                if (fd > 0 && Number.isFinite(t.fuelLiters)) {
                  cLiters += t.fuelLiters;
                  cDist += fd;
                }
              }
            }
          }
          if (cDist > 0 && cLiters > 0) {
            row.compLiters = cLiters;
            row.compL100 = (cLiters / cDist) * 100;
            row.errorPct = ((row.realL100 - row.compL100) / row.compL100) * 100;
            matchedPumpLiters += segPump;
            matchedDistKm += segDist;
            matchedCompLiters += cLiters;
            matchedCompDist += cDist;
          }
        }
        lastFull = row;
        litersSinceFull = 0;
        distSinceFull = 0;
      } else if (lastFull) {
        litersSinceFull += liters;
      }

      rows.push(row);
    }

    const realWeightedL100 = totalDistKm > 0 ? (segTotalPumpLiters / totalDistKm) * 100 : null;
    const realMatchedL100 = matchedDistKm > 0 ? (matchedPumpLiters / matchedDistKm) * 100 : null;
    const compMatchedL100 = matchedCompDist > 0 ? (matchedCompLiters / matchedCompDist) * 100 : null;
    const errorPct = (realMatchedL100 !== null && compMatchedL100 !== null && compMatchedL100 > 0)
      ? ((realMatchedL100 - compMatchedL100) / compMatchedL100) * 100
      : null;
    const rawFactor = errorPct !== null ? 1 + errorPct / 100 : 1;
    const correctionFactor = Math.max(0.7, Math.min(1.4, rawFactor));

    const avgPricePerL = costCount > 0 && totalPumpLiters > 0 ? totalCost / totalPumpLiters : null;
    const costPer100Km = (avgPricePerL !== null && realWeightedL100 !== null) ? (realWeightedL100 * avgPricePerL) : null;
    const pumpCo2Kg = totalPumpLiters * co2Factor;
    const realCo2GPerKm = realWeightedL100 !== null ? realWeightedL100 * co2Factor * 10 : null;

    const hasMixedCurrencies = costCurrencies.size > 1;
    const costCurrency = costCurrencies.size === 1 ? Array.from(costCurrencies)[0] : null;

    return {
      count: sorted.length,
      fullSegmentsCount,
      totalPumpLiters,
      totalDistKm,
      totalCost: costCount > 0 ? totalCost : null,
      costCurrency,
      hasMixedCurrencies,
      avgPricePerL,
      costPer100Km,
      realWeightedL100,
      realMatchedL100,
      compMatchedL100,
      matchedPumpLiters,
      matchedCompLiters,
      errorPct,
      correctionFactor,
      co2Factor,
      pumpCo2Kg,
      realCo2GPerKm,
      rowsDesc: rows.slice().reverse()
    };
  }

  function renderFuelLog(refuels, trips, stats, options) {
    const panel = document.getElementById('p-fuel');
    if (!panel) return;
    const opts = options || {};
    const lang = NS.i18n ? NS.i18n.getLang() : 'pl';
    const isEn = lang === 'en';
    const u = opts.units || (NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km', currency: 'PLN' });
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
    const vLbl = NS.utils.volUnitShort(u.fuelUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const cDist = km => NS.utils.convertDist(km, u.distUnit);
    const cVol = l => NS.utils.convertVolume(l, u.fuelUnit);
    const cFuelStr = l100 => (l100 !== null && l100 > 0) ? NS.utils.convertFuelEconNum(l100, fDec, u.fuelUnit) : '—';
    const esc = NS.utils.escapeHtml;

    const fuelType = opts.fuelType || 'petrol';
    const manualCorrPct = (opts.manualCorrPct !== null && opts.manualCorrPct !== undefined && opts.manualCorrPct !== '')
      ? Number(opts.manualCorrPct)
      : null;
    const applyCorr = Boolean(opts.applyFuelCorrection);

    const summary = computeFuelLogSummary(refuels, trips, { fuelType });
    const displayCurrency = summary.costCurrency || u.currency;
    const fmtCost = (amt, cur) => (amt !== null && Number.isFinite(amt)) ? NS.utils.formatCurrency(amt, cur || displayCurrency, lang) : '—';
    const activeFactor = Number.isFinite(manualCorrPct) && manualCorrPct !== null
      ? Math.max(0.7, Math.min(1.4, 1 + manualCorrPct / 100))
      : summary.correctionFactor;
    const activeErrPct = (activeFactor - 1) * 100;

    // Sync control labels
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setTxt('i-fuel-title', isEn ? 'Refuel Log — Computer vs Pump' : 'Dziennik tankowań — komputer vs dystrybutor');
    setTxt('i-fuel-sub', isEn
      ? 'Log tank-to-tank refuels locally (IndexedDB) to measure onboard computer error, real fuel cost, and CO₂.'
      : 'Dodawaj tankowania lokalnie (IndexedDB), żeby policzyć błąd komputera pokładowego, realny koszt paliwa i emisję CO₂.');
    setTxt('i-fuel-corr-lbl', isEn
      ? 'Apply calibration factor to all cockpit charts'
      : 'Stosuj korektę spalania globalnie na wszystkich wykresach');
    setTxt('i-fuel-manual-lbl', isEn ? 'Manual % override (opt.):' : 'Ręczna korekta % (opc.):');
    setTxt('i-fuel-type-lbl', isEn ? 'Fuel type (CO₂):' : 'Paliwo (CO₂):');
    setTxt('i-rf-cur-lbl', isEn ? 'Currency:' : 'Waluta:');
    setTxt('i-rf-date-lbl', isEn ? 'Date' : 'Data');
    setTxt('i-rf-liters-lbl', isEn ? `Volume (${vLbl})` : `Paliwo (${vLbl})`);
    setTxt('i-rf-cost-lbl', isEn ? `Total cost (${NS.utils.currencySymbol(u.currency)})` : `Kwota (${NS.utils.currencySymbol(u.currency)})`);
    setTxt('i-rf-odo-lbl', isEn ? `Odometer (${dLbl})` : `Przebieg (${dLbl})`);
    setTxt('i-rf-dist-lbl', isEn ? `Or trip dist (${dLbl})` : `Lub dystans (${dLbl})`);
    setTxt('i-rf-full-lbl', isEn ? 'Full tank' : 'Do pełna');
    setTxt('i-rf-note-lbl', isEn ? 'Station / note' : 'Stacja / notatka');
    setTxt('i-rf-add-btn', isEn ? '+ Add refuel' : '+ Dodaj tankowanie');
    setTxt('i-rf-clear-btn', isEn ? 'Clear refuels' : 'Wyczyść tankowania');

    const corrCb = document.getElementById('fuel-corr-cb');
    if (corrCb) corrCb.checked = applyCorr;
    const fuelTypeSel = document.getElementById('fuel-type-sel');
    if (fuelTypeSel) fuelTypeSel.value = fuelType;
    const curSel = document.getElementById('rf-cur-sel');
    if (curSel) curSel.value = u.currency;

    // 4 KPI Cards
    const errValStr = summary.errorPct !== null
      ? `${summary.errorPct >= 0 ? '+' : ''}${summary.errorPct.toFixed(1)}%`
      : (Number.isFinite(manualCorrPct) && manualCorrPct !== null ? `${manualCorrPct >= 0 ? '+' : ''}${manualCorrPct.toFixed(1)}%` : '—');
    const errSub = summary.errorPct !== null
      ? (isEn
        ? `Pump ${cFuelStr(summary.realMatchedL100)} vs CSV ${cFuelStr(summary.compMatchedL100)} ${fShort}`
        : `Dystrybutor ${cFuelStr(summary.realMatchedL100)} vs CSV ${cFuelStr(summary.compMatchedL100)} ${fShort}`)
      : (isEn ? 'Log ≥2 full tanks overlapping CSV trips' : 'Dodaj min. 2 tankowania do pełna w okresie CSV');

    const realFuelVal = summary.realWeightedL100 !== null ? cFuelStr(summary.realWeightedL100) : '—';
    const plSeg = n => (n === 1 ? 'odcinek do pełna' : (n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14) ? 'odcinki do pełna' : 'odcinków do pełna'));
    const realFuelSub = summary.fullSegmentsCount > 0
      ? `${summary.fullSegmentsCount} ${isEn ? (summary.fullSegmentsCount === 1 ? 'full-tank segment' : 'full-tank segments') : plSeg(summary.fullSegmentsCount)} · ${Math.round(cDist(summary.totalDistKm))} ${dLbl}`
      : (isEn ? 'Requires 2 full tanks + odometer or distance' : 'Wymaga min. 2 tankowań do pełna i przebiegu');

    const costVal = summary.totalCost !== null
      ? (summary.hasMixedCurrencies ? `${summary.totalCost.toFixed(0)}*` : fmtCost(summary.totalCost, displayCurrency))
      : '—';
    const per100Dist = u.distUnit === 'mi' ? 100 / 1.609344 : 100;
    const costPer100Val = (summary.costPer100Km !== null && !summary.hasMixedCurrencies)
      ? fmtCost(summary.costPer100Km * (u.distUnit === 'mi' ? 1.609344 : 1), displayCurrency)
      : null;
    const avgPriceDisp = (summary.avgPricePerL !== null && !summary.hasMixedCurrencies)
      ? fmtCost(u.fuelUnit === 'l100' ? summary.avgPricePerL : (summary.avgPricePerL * (u.fuelUnit === 'mpg_uk' ? 4.54609 : 3.785411784)), displayCurrency)
      : null;
    const costSub = summary.hasMixedCurrencies
      ? (isEn ? '*Mixed currencies — rows keep original currency' : '*Różne waluty — w tabeli każda zachowuje swoją')
      : (costPer100Val
        ? `${costPer100Val} / 100 ${dLbl}${avgPriceDisp ? ' · ' + avgPriceDisp + '/' + vLbl : ''}`
        : (avgPriceDisp ? `${isEn ? 'Avg price' : 'Śr. cena'}: ${avgPriceDisp}/${vLbl}` : (isEn ? 'No costs logged yet' : 'Brak wpisanych kwot')));

    const usePumpCo2 = summary.totalPumpLiters > 0;
    const co2Kg = usePumpCo2 ? summary.pumpCo2Kg : (stats ? (stats.co2Kg || 0) : 0);
    const co2GPerKm = usePumpCo2 && summary.realCo2GPerKm !== null
      ? summary.realCo2GPerKm
      : (stats ? (stats.co2PerKm || 0) : 0);
    const co2Sub = usePumpCo2
      ? `${co2GPerKm > 0 ? Math.round(co2GPerKm) + ' g/' + (u.distUnit === 'mi' ? 'km eq.' : 'km') + ' · ' : ''}${isEn ? 'from pump' : 'z dystrybutora'} (${summary.co2Factor} kg/L)`
      : (isEn ? `est. from CSV (${summary.co2Factor} kg/L)` : `szacunek z CSV (${summary.co2Factor} kg/L)`);

    const kpiEl = document.getElementById('fuel-kpis');
    if (kpiEl) {
      const corrBadgeColor = activeErrPct > 0.5 ? 'var(--accent)' : 'var(--grn)';
      kpiEl.innerHTML = `
        <div class="kcard">
          <div class="klbl">${esc(isEn ? 'Computer vs pump error' : 'Błąd komputera vs dystrybutor')}</div>
          <div class="kval" style="color:${corrBadgeColor}">${esc(errValStr)}</div>
          <div class="kunit">${esc(applyCorr && Math.abs(activeErrPct) >= 0.05 ? (isEn ? `ACTIVE (${activeErrPct >= 0 ? '+' : ''}${activeErrPct.toFixed(1)}%)` : `AKTYWNA (${activeErrPct >= 0 ? '+' : ''}${activeErrPct.toFixed(1)}%)`) : (isEn ? 'calibration off' : 'korekta wyłączona'))}</div>
          <div class="ksub">${esc(errSub)}</div>
        </div>
        <div class="kcard">
          <div class="klbl">${esc(isEn ? 'Real consumption (pump)' : 'Realne spalanie (dystrybutor)')}</div>
          <div class="kval">${esc(realFuelVal)}</div>
          <div class="kunit">${esc(fShort)}</div>
          <div class="ksub">${esc(realFuelSub)}</div>
        </div>
        <div class="kcard">
          <div class="klbl">${esc(isEn ? 'Real fuel spend' : 'Realny koszt paliwa')}</div>
          <div class="kval">${esc(costVal)}</div>
          <div class="kunit">${esc(`${cVol(summary.totalPumpLiters).toFixed(1)} ${vLbl}`)}</div>
          <div class="ksub">${esc(costSub)}</div>
        </div>
        <div class="kcard">
          <div class="klbl">${esc(isEn ? 'CO₂ emissions' : 'Emisja CO₂')}</div>
          <div class="kval">${esc(co2Kg > 0 ? Math.round(co2Kg).toLocaleString(isEn ? 'en-US' : 'pl-PL') : '—')}</div>
          <div class="kunit">kg CO₂</div>
          <div class="ksub">${esc(co2Sub)}</div>
        </div>`;
    }

    // Refuels Table
    const wrap = document.getElementById('fuel-table-wrap');
    if (!wrap) return;
    if (!summary.rowsDesc.length) {
      wrap.innerHTML = `<div class="empty-state">${esc(isEn
        ? 'No refuels saved yet. Add your first fill-up above (100% local in your browser).'
        : 'Brak zapisanych tankowań. Dodaj pierwsze tankowanie powyżej (100% lokalnie w przeglądarce).')}</div>`;
      return;
    }

    const head = `<thead><tr>
      <th>${esc(isEn ? 'Date' : 'Data')}</th>
      <th style="text-align:right">${esc(vLbl)}</th>
      <th style="text-align:right">${esc(isEn ? 'Total' : 'Kwota')}</th>
      <th style="text-align:right">${esc(isEn ? `Odo / Dist (${dLbl})` : `Przebieg / Dyst. (${dLbl})`)}</th>
      <th style="text-align:right">${esc(isEn ? 'Pump' : 'Dystryb.')}</th>
      <th style="text-align:right">${esc(isEn ? 'CSV' : 'Komp.')}</th>
      <th style="text-align:right">${esc(isEn ? 'Error' : 'Błąd')}</th>
      <th>${esc(isEn ? 'Note' : 'Notatka')}</th>
      <th></th>
    </tr></thead>`;

    const body = summary.rowsDesc.map(r => {
      const odoTxt = r.odo !== null
        ? Math.round(cDist(r.odo)).toLocaleString(isEn ? 'en-US' : 'pl-PL')
        : (r.dist > 0 ? `+${cDist(r.dist).toFixed(0)}` : '—');
      const fullTag = r.fullTank ? '' : ` <span class="rf-partial">${esc(isEn ? 'partial' : 'część.')}</span>`;
      const errTxt = r.errorPct !== null ? `${r.errorPct >= 0 ? '+' : ''}${r.errorPct.toFixed(1)}%` : '—';
      const errCol = r.errorPct !== null && Math.abs(r.errorPct) > 2 ? 'color:var(--accent);font-weight:600' : '';
      return `<tr>
        <td>${esc(r.date)}${fullTag}</td>
        <td style="text-align:right">${cVol(r.liters).toFixed(2)}</td>
        <td style="text-align:right">${esc(fmtCost(r.cost, r.currency || u.currency))}</td>
        <td style="text-align:right">${esc(odoTxt)}</td>
        <td style="text-align:right">${esc(cFuelStr(r.realL100))}</td>
        <td style="text-align:right">${esc(cFuelStr(r.compL100))}</td>
        <td style="text-align:right;${errCol}">${esc(errTxt)}</td>
        <td>${esc(r.note || '')}</td>
        <td style="text-align:right"><button type="button" class="tbtn ghost rf-del-btn" data-id="${esc(r.id)}" data-onclick="MyAutoStats.app.deleteRefuel(this.dataset.id)" aria-label="Delete">✕</button></td>
      </tr>`;
    }).join('');

    wrap.innerHTML = `<div class="rtbl-wrap"><table class="rtbl">${head}<tbody>${body}</tbody></table></div>`;
  }

  NS.views = NS.views || {};
  NS.views.fuelLog = {
    computeFuelLogSummary,
    renderFuelLog
  };
})(typeof window !== 'undefined' ? window : globalThis);
