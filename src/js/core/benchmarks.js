(function (root) {
  'use strict';

  const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});

  // Static reference benchmarks (l/100km) — zero user uploads collected.
  // Corolla Hybrid row is backed by the author's 18-month CSV dataset;
  // other rows are clearly marked indicative segment reference ranges.
  const MODEL_BENCHMARKS = [
    {
      id: 'corolla-hev-18',
      labelPl: 'Toyota Corolla Hybrid 1.8 (kombi, realne CSV autora)',
      labelEn: 'Toyota Corolla Hybrid 1.8 (wagon, author 18m CSV)',
      warmMin: 4.5, warmMax: 5.0,
      coldMin: 5.4, coldMax: 6.3,
      avgMin: 4.8, avgMax: 5.5,
      sourcePl: 'Logi CSV',
      sourceEn: 'CSV logs'
    },
    {
      id: 'yaris-cross-hev',
      labelPl: 'Toyota Yaris Cross Hybrid 1.5',
      labelEn: 'Toyota Yaris Cross Hybrid 1.5',
      warmMin: 4.2, warmMax: 4.8,
      coldMin: 5.1, coldMax: 6.0,
      avgMin: 4.6, avgMax: 5.3,
      sourcePl: 'Zakres ref.',
      sourceEn: 'Ref. range'
    },
    {
      id: 'rav4-hev',
      labelPl: 'Toyota RAV4 Hybrid 2.5 (FWD/AWD)',
      labelEn: 'Toyota RAV4 Hybrid 2.5 (FWD/AWD)',
      warmMin: 5.4, warmMax: 6.3,
      coldMin: 6.4, coldMax: 7.6,
      avgMin: 5.8, avgMax: 6.8,
      sourcePl: 'Zakres ref.',
      sourceEn: 'Ref. range'
    },
    {
      id: 'compact-petrol-at',
      labelPl: 'Kompakt benzyna automat (1.0–1.5 T, np. Octavia/Golf)',
      labelEn: 'Compact petrol auto (1.0–1.5 T, e.g. Octavia/Golf)',
      warmMin: 6.2, warmMax: 7.2,
      coldMin: 7.0, coldMax: 8.4,
      avgMin: 6.6, avgMax: 7.8,
      sourcePl: 'Zakres ref.',
      sourceEn: 'Ref. range'
    },
    {
      id: 'compact-diesel-at',
      labelPl: 'Kompakt diesel 2.0 TDI (trasa + miasto)',
      labelEn: 'Compact diesel 2.0 (mixed highway & city)',
      warmMin: 4.9, warmMax: 5.7,
      coldMin: 5.5, coldMax: 6.5,
      avgMin: 5.2, avgMax: 6.1,
      sourcePl: 'Zakres ref.',
      sourceEn: 'Ref. range'
    },
    {
      id: 'volvo-phev',
      labelPl: 'Volvo XC60 / V60 PHEV (częściowo ładowany)',
      labelEn: 'Volvo XC60 / V60 PHEV (regularly charged)',
      warmMin: 2.2, warmMax: 4.2,
      coldMin: 3.5, coldMax: 6.0,
      avgMin: 2.8, avgMax: 5.0,
      sourcePl: 'Zakres ref.',
      sourceEn: 'Ref. range'
    }
  ];

  function evaluateAgainstBenchmark(userAvgL100, benchmarkId) {
    const bm = MODEL_BENCHMARKS.find(b => b.id === benchmarkId) || MODEL_BENCHMARKS[0];
    if (!(userAvgL100 > 0) || !Number.isFinite(userAvgL100)) {
      return { bm, status: 'none', deltaFromMid: 0 };
    }
    const mid = (bm.avgMin + bm.avgMax) / 2;
    const status = userAvgL100 < bm.avgMin ? 'below' : (userAvgL100 > bm.avgMax ? 'above' : 'in_range');
    return { bm, status, deltaFromMid: userAvgL100 - mid };
  }

  function renderBenchmarkCard(stats, lang) {
    const panel = document.getElementById('p-ov');
    if (!panel || !stats || !stats.count) return;
    let card = document.getElementById('ov-bench-card');
    if (!card) {
      card = document.createElement('div');
      card.id = 'ov-bench-card';
      card.className = 'card';
      panel.appendChild(card);
    }

    const isEn = lang === 'en';
    const esc = NS.utils.escapeHtml;
    const u = NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km' };
    const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const cStr = v => NS.utils.convertFuelEconNum(v, fDec, u.fuelUnit);
    const fmtRange = (lo, hi) => u.fuelUnit === 'l100'
      ? `${cStr(lo)}–${cStr(hi)}`
      : `${cStr(hi)}–${cStr(lo)}`;

    const userAvg = stats.weightedFuel || 0;
    const warmAvg = stats.seasonal && stats.seasonal.warm && stats.seasonal.warm.fuelDist > 0 ? stats.seasonal.warm.weightedFuel : null;
    const coldAvg = stats.seasonal && stats.seasonal.cold && stats.seasonal.cold.fuelDist > 0 ? stats.seasonal.cold.weightedFuel : null;

    const rowsHtml = MODEL_BENCHMARKS.map(b => {
      const ev = evaluateAgainstBenchmark(userAvg, b.id);
      const badgeCls = ev.status === 'below' ? 'bench-good' : (ev.status === 'above' ? 'bench-warn' : 'bench-mid');
      const badgeTxt = ev.status === 'below'
        ? (isEn ? 'Lower' : 'Poniżej')
        : (ev.status === 'above' ? (isEn ? 'Higher' : 'Powyżej') : (isEn ? 'Typical' : 'W normie'));
      return `<tr>
        <td><strong>${esc(isEn ? b.labelEn : b.labelPl)}</strong> <span class="rf-partial">${esc(isEn ? b.sourceEn : b.sourcePl)}</span></td>
        <td style="text-align:right">${esc(fmtRange(b.warmMin, b.warmMax))}</td>
        <td style="text-align:right">${esc(fmtRange(b.coldMin, b.coldMax))}</td>
        <td style="text-align:right">${esc(fmtRange(b.avgMin, b.avgMax))}</td>
        <td style="text-align:right"><span class="bench-pill ${badgeCls}">${esc(badgeTxt)}</span></td>
      </tr>`;
    }).join('');

    const yourLine = `${isEn ? 'Your average' : 'Twoja średnia'}: <strong>${esc(cStr(userAvg))} ${esc(fShort)}</strong>` +
      (warmAvg !== null ? ` · ${isEn ? 'warm' : 'ciepłe'}: <strong>${esc(cStr(warmAvg))}</strong>` : '') +
      (coldAvg !== null ? ` · ${isEn ? 'cold' : 'chłodne'}: <strong>${esc(cStr(coldAvg))}</strong>` : '');

    card.innerHTML = `
      <div class="ctitle">
        <span class="ctitle-left">${esc(isEn ? 'Reference Benchmarks — Warm vs Cold (Static Table)' : 'Benchmarki referencyjne — lato vs zima (tabela statyczna)')}</span>
        <span style="font-size:11px;color:var(--mu);text-transform:none;letter-spacing:0">${yourLine}</span>
      </div>
      <div class="rtbl-wrap">
        <table class="rtbl">
          <thead>
            <tr>
              <th>${esc(isEn ? 'Model / segment' : 'Model / segment')}</th>
              <th style="text-align:right">${esc(isEn ? `Warm (${fShort})` : `Ciepłe (${fShort})`)}</th>
              <th style="text-align:right">${esc(isEn ? `Cold (${fShort})` : `Chłodne (${fShort})`)}</th>
              <th style="text-align:right">${esc(isEn ? `Avg (${fShort})` : `Średnia (${fShort})`)}</th>
              <th style="text-align:right">${esc(isEn ? 'Your data' : 'Twój wynik')}</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      <div style="font-size:11px;color:var(--mu);margin-top:8px">${esc(isEn
        ? 'Static reference ranges — zero CSV data is uploaded or pooled. Actual results depend on tire type, short trips, elevation, speed, and winter temperatures.'
        : 'Statyczne zakresy referencyjne — zero wysyłki i zbierania danych z CSV użytkowników. Realny wynik zależy od opon, krótkich odcinków, prędkości i temperatury zimą.')}</div>`;
  }

  NS.benchmarks = {
    MODEL_BENCHMARKS,
    evaluateAgainstBenchmark,
    renderBenchmarkCard
  };
})(typeof window !== 'undefined' ? window : globalThis);
