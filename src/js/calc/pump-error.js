(function () {
  'use strict';
  var box = document.querySelector('[data-calc="pump-error"]');
  if (!box) return;
  var lang = box.getAttribute('data-lang') || 'pl';
  var isPl = lang === 'pl';
  var elDist = box.querySelector('[data-in="dist"]');
  var elLiters = box.querySelector('[data-in="liters"]');
  var elComp = box.querySelector('[data-in="comp"]');
  var elPrice = box.querySelector('[data-in="price"]');
  var elAnnualKm = box.querySelector('[data-in="annual-km"]');
  var elFuelType = box.querySelector('[data-in="fuel-type"]');
  var trackTimer = null;

  var CO2 = { petrol: 2.31, diesel: 2.68, lpg: 1.61 };

  function trackCalc(kind) {
    try {
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({ event: 'calc_interact', calc: 'pump-error', type: kind, lang: lang });
      }
    } catch (_) {}
  }
  function fmtDec(n, d) {
    var s = Number(n).toFixed(d);
    return isPl ? s.replace('.', ',') : s;
  }
  function fmtInt(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, isPl ? ' ' : ',');
  }
  function fmtMoney(n) {
    return isPl ? (fmtInt(n) + ' zł') : ('€' + fmtDec(n, 0));
  }

  function update() {
    var dist = Math.max(10, +elDist.value || 650);
    var liters = Math.max(1, +elLiters.value || 36.5);
    var comp = Math.max(1, +elComp.value || 5.2);
    var price = Math.max(0.5, +elPrice.value || (isPl ? 6.2 : 1.65));
    var annualKm = Math.max(1000, +elAnnualKm.value || 15000);
    var fType = (elFuelType && elFuelType.value) || 'petrol';
    var co2Factor = CO2[fType] || 2.31;

    var realL100 = (liters / dist) * 100;
    var diffL = realL100 - comp;
    var errPct = (diffL / comp) * 100;
    var extraYrL = (annualKm / 100) * diffL;
    var extraYrCost = extraYrL * price;
    var realCo2 = realL100 * co2Factor * 10;

    box.querySelector('[data-out="dist"]').textContent = fmtInt(dist) + ' km';
    box.querySelector('[data-out="liters"]').textContent = fmtDec(liters, 1) + ' L';
    box.querySelector('[data-out="comp"]').textContent = fmtDec(comp, 1) + ' l/100';
    box.querySelector('[data-out="price"]').textContent = isPl ? (fmtDec(price, 2) + ' zł/L') : ('€' + fmtDec(price, 2) + '/L');
    box.querySelector('[data-out="annual-km"]').textContent = fmtInt(annualKm) + ' km';

    box.querySelector('[data-res="real"]').textContent = fmtDec(realL100, 2) + ' l/100';
    box.querySelector('[data-res="co2-sub"]').textContent = Math.round(realCo2) + ' g CO₂/km · ' + (isPl ? 'korekta ' : 'factor ') + fmtDec(1 + errPct / 100, 3);
    box.querySelector('[data-res="err"]').textContent = (errPct >= 0 ? '+' : '') + fmtDec(errPct, 1) + '%';
    box.querySelector('[data-res="diff-sub"]').textContent = (diffL >= 0 ? '+' : '') + fmtDec(diffL, 2) + ' l/100 km';
    box.querySelector('[data-res="extra-cost"]').textContent = (extraYrCost >= 0 ? '+' : '') + fmtMoney(extraYrCost);
    box.querySelector('[data-res="extra-liters"]').textContent = (extraYrL >= 0 ? '+' : '') + fmtDec(extraYrL, 0) + (isPl ? ' L / rok względem kompa' : ' L / yr vs dashboard');

    var v = box.querySelector('[data-res="verdict"]');
    var cls = 'good';
    var msg = '';
    if (Math.abs(errPct) <= 2.0) {
      cls = 'good';
      msg = isPl
        ? 'Bardzo dokładny komputer pokładowy (błąd ≤ 2%) — wskazania z CSV możesz traktować niemal jak paragon.'
        : 'Very accurate trip computer (≤ 2% drift) — your dashboard CSV numbers closely match the pump.';
    } else if (errPct > 2.0 && errPct <= 7.0) {
      cls = 'mid';
      msg = isPl
        ? ('Typowy optymizm komputera (+' + fmtDec(errPct, 1) + '%) — wpisz tę korektę w zakładce Tankowania w kokpicie MyAutoStats.')
        : ('Typical dashboard optimism (+' + fmtDec(errPct, 1) + '%) — apply this factor inside the Fuel Log tab in MyAutoStats.');
    } else if (errPct > 7.0) {
      cls = 'bad';
      msg = isPl
        ? ('Duże zaniżanie (+' + fmtDec(errPct, 1) + '%) — sprawdź ciśnienie w oponach, powtarzalność odbicia pistoletu lub kalibrację komputera.')
        : ('Large under-reporting (+' + fmtDec(errPct, 1) + '%) — verify tank-to-tank consistency, tire pressure, and computer calibration.');
    } else {
      cls = 'good';
      msg = isPl
        ? ('Komputer zawyża spalanie (' + fmtDec(errPct, 1) + '%) — realnie płacisz mniej, niż pokazuje deska rozdzielcza.')
        : ('Dashboard over-reports consumption (' + fmtDec(errPct, 1) + '%) — real pump fuel use is lower than shown.');
    }
    v.className = 'calc-verdict ' + cls;
    v.textContent = msg;
  }

  [elDist, elLiters, elComp, elPrice, elAnnualKm, elFuelType].forEach(function (el) {
    if (!el) return;
    el.addEventListener('input', function () {
      update();
      if (trackTimer) clearTimeout(trackTimer);
      trackTimer = setTimeout(function () { trackCalc('input'); }, 800);
    });
    el.addEventListener('change', update);
  });

  box.querySelectorAll('[data-preset-pump]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var k = btn.getAttribute('data-preset-pump');
      if (k === 'hybrid') { elDist.value = 720; elLiters.value = 39.2; elComp.value = 5.1; }
      else if (k === 'petrol') { elDist.value = 600; elLiters.value = 46.8; elComp.value = 7.4; }
      else if (k === 'diesel') { elDist.value = 850; elLiters.value = 49.0; elComp.value = 5.5; }
      trackCalc('preset_' + k);
      update();
    });
  });

  update();
})();
