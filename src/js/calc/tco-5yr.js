(function () {
  'use strict';
  var box = document.querySelector('[data-calc="tco-5yr"]');
  if (!box) return;
  var lang = box.getAttribute('data-lang') || 'pl';
  var isPl = lang === 'pl';

  var elKm = box.querySelector('[data-tco="km"]');
  var elYrs = box.querySelector('[data-tco="yrs"]');
  var elPb = box.querySelector('[data-tco="p_pb"]');
  var elOn = box.querySelector('[data-tco="p_on"]');
  var elLpg = box.querySelector('[data-tco="p_lpg"]');
  var elEv = box.querySelector('[data-tco="p_ev"]');
  var barsEl = box.querySelector('[data-res="tco-bars"]');
  var verdictEl = box.querySelector('[data-res="tco-verdict"]');
  var inputsEl = box.querySelector('[data-res="tco-inputs"]');
  var presetBtns = box.querySelectorAll('[data-tco-preset]');
  var trackTimer = null;

  function clonePreset(name) {
    if (isPl) {
      if (name === 'used') {
        return [
          { id: 'hev', name: 'Hybryda (HEV)', col: '#5F6E2A', price: 72000, resalePct: 68, cons: 5.4, fuelKey: 'pb', unit: 'l/100', svcYr: 1400, insYr: 2400 },
          { id: 'pb', name: 'Benzyna', col: '#C84B28', price: 62000, resalePct: 63, cons: 7.4, fuelKey: 'pb', unit: 'l/100', svcYr: 1600, insYr: 2100 },
          { id: 'on', name: 'Diesel', col: '#9A6B16', price: 64000, resalePct: 58, cons: 5.6, fuelKey: 'on', unit: 'l/100', svcYr: 2200, insYr: 2300 },
          { id: 'lpg', name: 'Benzyna + LPG', col: '#0E7490', price: 66000, resalePct: 62, cons: 8.6, fuelKey: 'lpg', unit: 'l/100', svcYr: 1950, insYr: 2150 },
          { id: 'ev', name: 'Elektryk (EV)', col: '#2563EB', price: 82000, resalePct: 60, cons: 18.0, fuelKey: 'ev', unit: 'kWh/100', svcYr: 900, insYr: 2800 }
        ];
      }
      return [
        { id: 'hev', name: 'Hybryda (HEV)', col: '#5F6E2A', price: 135000, resalePct: 62, cons: 5.3, fuelKey: 'pb', unit: 'l/100', svcYr: 1400, insYr: 3800 },
        { id: 'pb', name: 'Benzyna', col: '#C84B28', price: 122000, resalePct: 56, cons: 7.1, fuelKey: 'pb', unit: 'l/100', svcYr: 1500, insYr: 3500 },
        { id: 'on', name: 'Diesel', col: '#9A6B16', price: 132000, resalePct: 53, cons: 5.4, fuelKey: 'on', unit: 'l/100', svcYr: 2000, insYr: 3800 },
        { id: 'lpg', name: 'Benzyna + LPG', col: '#0E7490', price: 128000, resalePct: 55, cons: 8.4, fuelKey: 'lpg', unit: 'l/100', svcYr: 1850, insYr: 3600 },
        { id: 'ev', name: 'Elektryk (EV)', col: '#2563EB', price: 162000, resalePct: 50, cons: 18.0, fuelKey: 'ev', unit: 'kWh/100', svcYr: 850, insYr: 4600 }
      ];
    }
    if (name === 'used') {
      return [
        { id: 'hev', name: 'Hybrid (HEV)', col: '#5F6E2A', price: 17000, resalePct: 68, cons: 5.4, fuelKey: 'pb', unit: 'l/100', svcYr: 340, insYr: 650 },
        { id: 'pb', name: 'Petrol', col: '#C84B28', price: 14500, resalePct: 63, cons: 7.4, fuelKey: 'pb', unit: 'l/100', svcYr: 380, insYr: 580 },
        { id: 'on', name: 'Diesel', col: '#9A6B16', price: 15000, resalePct: 58, cons: 5.6, fuelKey: 'on', unit: 'l/100', svcYr: 520, insYr: 620 },
        { id: 'lpg', name: 'Petrol + LPG', col: '#0E7490', price: 15500, resalePct: 62, cons: 8.6, fuelKey: 'lpg', unit: 'l/100', svcYr: 460, insYr: 600 },
        { id: 'ev', name: 'Electric (EV)', col: '#2563EB', price: 19500, resalePct: 60, cons: 18.0, fuelKey: 'ev', unit: 'kWh/100', svcYr: 220, insYr: 780 }
      ];
    }
    return [
      { id: 'hev', name: 'Hybrid (HEV)', col: '#5F6E2A', price: 31500, resalePct: 62, cons: 5.3, fuelKey: 'pb', unit: 'l/100', svcYr: 340, insYr: 980 },
      { id: 'pb', name: 'Petrol', col: '#C84B28', price: 28500, resalePct: 56, cons: 7.1, fuelKey: 'pb', unit: 'l/100', svcYr: 360, insYr: 900 },
      { id: 'on', name: 'Diesel', col: '#9A6B16', price: 30800, resalePct: 53, cons: 5.4, fuelKey: 'on', unit: 'l/100', svcYr: 480, insYr: 960 },
      { id: 'lpg', name: 'Petrol + LPG', col: '#0E7490', price: 29800, resalePct: 55, cons: 8.4, fuelKey: 'lpg', unit: 'l/100', svcYr: 440, insYr: 920 },
      { id: 'ev', name: 'Electric (EV)', col: '#2563EB', price: 37900, resalePct: 50, cons: 18.0, fuelKey: 'ev', unit: 'kWh/100', svcYr: 210, insYr: 1180 }
    ];
  }

  var models = clonePreset('compact');

  function trackCalc(kind) {
    try {
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({ event: 'calc_interact', calc: 'tco-5yr', type: kind, lang: lang });
      }
    } catch (_) {}
  }

  function fmtInt(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, isPl ? ' ' : ',');
  }
  function fmtDec(n, d) {
    var s = Number(n).toFixed(d);
    return isPl ? s.replace('.', ',') : s;
  }
  function fmtMoney(n) {
    return isPl ? (fmtInt(n) + ' zł') : ('€' + fmtInt(n));
  }

  function buildEditor() {
    inputsEl.innerHTML = models.map(function (m, idx) {
      return '<div class="tco-edit-card">' +
        '<div class="tco-edit-name" style="color:' + m.col + '">' + m.name + '</div>' +
        '<div class="tco-edit-fields">' +
        '<label><span>' + (isPl ? 'Zakup' : 'Price') + '</span><input type="number" step="500" data-idx="' + idx + '" data-field="price" value="' + m.price + '"></label>' +
        '<label><span>' + (isPl ? 'Odsprzedaż %' : 'Resale %') + '</span><input type="number" step="1" min="15" max="90" data-idx="' + idx + '" data-field="resalePct" value="' + m.resalePct + '"></label>' +
        '<label><span>' + m.unit + '</span><input type="number" step="0.1" min="1" max="35" data-idx="' + idx + '" data-field="cons" value="' + m.cons + '"></label>' +
        '<label><span>' + (isPl ? 'Serwis/rok' : 'Service/yr') + '</span><input type="number" step="50" min="0" data-idx="' + idx + '" data-field="svcYr" value="' + m.svcYr + '"></label>' +
        '<label><span>' + (isPl ? 'OC+AC/rok' : 'Ins./yr') + '</span><input type="number" step="50" min="0" data-idx="' + idx + '" data-field="insYr" value="' + m.insYr + '"></label>' +
        '</div></div>';
    }).join('');
    inputsEl.querySelectorAll('input').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var idx = +inp.getAttribute('data-idx');
        var f = inp.getAttribute('data-field');
        var val = parseFloat(inp.value);
        if (Number.isFinite(val) && val >= 0) {
          models[idx][f] = val;
          update();
        }
      });
    });
  }

  function update() {
    var kmYr = +elKm.value;
    var yrs = +elYrs.value;
    var prices = { pb: +elPb.value, on: +elOn.value, lpg: +elLpg.value, ev: +elEv.value };
    var totalKm = kmYr * yrs;

    box.querySelector('[data-out="tco-km"]').textContent = fmtInt(kmYr) + ' km';
    box.querySelector('[data-out="tco-yrs"]').textContent = yrs + (isPl ? ' lat' : ' yrs');
    box.querySelector('[data-out="tco-p-pb"]').textContent = isPl ? (fmtDec(prices.pb, 2) + ' zł') : ('€' + fmtDec(prices.pb, 2));
    box.querySelector('[data-out="tco-p-on"]').textContent = isPl ? (fmtDec(prices.on, 2) + ' zł') : ('€' + fmtDec(prices.on, 2));
    box.querySelector('[data-out="tco-p-lpg"]').textContent = isPl ? (fmtDec(prices.lpg, 2) + ' zł') : ('€' + fmtDec(prices.lpg, 2));
    box.querySelector('[data-out="tco-p-ev"]').textContent = isPl ? (fmtDec(prices.ev, 2) + ' zł') : ('€' + fmtDec(prices.ev, 2));

    var results = models.map(function (m) {
      var dep = m.price * (1 - Math.min(95, Math.max(0, m.resalePct)) / 100);
      var energy = (totalKm / 100) * m.cons * prices[m.fuelKey];
      var svc = m.svcYr * yrs;
      var ins = m.insYr * yrs;
      var total = dep + energy + svc + ins;
      return {
        m: m,
        dep: dep,
        energy: energy,
        svc: svc,
        ins: ins,
        total: total,
        mo: total / (yrs * 12),
        perKm: totalKm > 0 ? total / totalKm : 0
      };
    });
    results.sort(function (a, b) { return a.total - b.total; });
    var maxTotal = Math.max(1, results[results.length - 1].total);
    var winner = results[0];
    var runner = results[1];

    barsEl.innerHTML = results.map(function (r, idx) {
      var pct = Math.max(6, (r.total / maxTotal) * 100);
      var gap = r.total - winner.total;
      var gapTxt = idx === 0
        ? (isPl ? 'NAJTANIEJ' : 'LOWEST TCO')
        : ('+' + fmtMoney(gap));
      return '<div class="tco-bar-row' + (idx === 0 ? ' is-win' : '') + '">' +
        '<div class="tco-bar-head">' +
        '<span><strong style="color:' + r.m.col + '">' + (idx + 1) + '. ' + r.m.name + '</strong> <small>(' + fmtMoney(r.mo) + (isPl ? '/mies. · ' : '/mo · ') + fmtDec(r.perKm, 2) + (isPl ? ' zł/km' : ' €/km') + ')</small></span>' +
        '<span class="tco-bar-val">' + fmtMoney(r.total) + ' <small>(' + gapTxt + ')</small></span>' +
        '</div>' +
        '<div class="tco-bar-track"><div class="tco-bar-fill" style="width:' + pct.toFixed(1) + '%;background:' + r.m.col + '"></div></div>' +
        '<div class="tco-bar-break">' +
        (isPl ? 'Utrata wartości: ' : 'Depreciation: ') + fmtMoney(r.dep) +
        ' · ' + (isPl ? 'Energia: ' : 'Energy: ') + fmtMoney(r.energy) +
        ' · ' + (isPl ? 'Serwis+OC/AC: ' : 'Service+Ins.: ') + fmtMoney(r.svc + r.ins) +
        '</div></div>';
    }).join('');

    verdictEl.className = 'calc-verdict good';
    verdictEl.textContent = isPl
      ? ('Najniższe TCO (' + yrs + ' lat · ' + fmtInt(totalKm) + ' km): ' + winner.m.name + ' — tańszy od „' + runner.m.name + '” o ' + fmtMoney(runner.total - winner.total))
      : ('Lowest ' + yrs + '-yr TCO (' + fmtInt(totalKm) + ' km): ' + winner.m.name + ' — beats ' + runner.m.name + ' by ' + fmtMoney(runner.total - winner.total));
  }

  [elKm, elYrs, elPb, elOn, elLpg, elEv].forEach(function (el) {
    el.addEventListener('input', function () {
      update();
      if (trackTimer) clearTimeout(trackTimer);
      trackTimer = setTimeout(function () { trackCalc('slider'); }, 800);
    });
  });
  presetBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      models = clonePreset(btn.getAttribute('data-tco-preset'));
      presetBtns.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      buildEditor();
      update();
      trackCalc('preset');
    });
  });

  buildEditor();
  update();
})();
