(function () {
  'use strict';
  var box = document.querySelector('[data-calc="unit-trip-cost"]');
  if (!box) return;
  var lang = box.getAttribute('data-lang') || 'pl';
  var isPl = lang === 'pl';

  var KM_TO_MI = 0.621371192237334;
  var L_TO_GAL_UK = 0.219969248299088;
  var L_TO_GAL_US = 0.264172052358148;
  var MPG_UK_K = 282.4809363;
  var MPG_US_K = 235.2145833;
  var SYM = { PLN: 'zł', EUR: '€', GBP: '£', USD: '$' };
  var DEF_PRICE = { PLN: 6.20, EUR: 1.65, GBP: 1.45, USD: 3.50 };

  var elL100 = box.querySelector('[data-conv="l100"]');
  var elMpgUk = box.querySelector('[data-conv="mpg_uk"]');
  var elMpgUs = box.querySelector('[data-conv="mpg_us"]');
  var elKml = box.querySelector('[data-conv="kml"]');
  var elDist = box.querySelector('[data-trip="dist"]');
  var elDistUnit = box.querySelector('[data-trip="dist-unit"]');
  var elPrice = box.querySelector('[data-trip="price"]');
  var elCur = box.querySelector('[data-trip="currency"]');
  var elRt = box.querySelector('[data-trip="roundtrip"]');
  var presets = box.querySelectorAll('[data-preset-l100]');
  var trackTimer = null;
  var activeL100 = parseFloat(elL100.value) || 5.2;

  function trackCalc(kind) {
    try {
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({ event: 'calc_interact', calc: 'unit-trip-cost', type: kind, lang: lang });
      }
    } catch (_) {}
  }

  function fmtDec(n, d) {
    var s = Number(n).toFixed(d);
    return isPl ? s.replace('.', ',') : s;
  }
  function fmtMoney(n, cur) {
    var sym = SYM[cur] || cur;
    return cur === 'PLN' ? (fmtDec(n, 2) + ' ' + sym) : (sym + fmtDec(n, 2));
  }

  function syncConvInputs(l100, skip) {
    activeL100 = l100;
    if (skip !== 'l100') elL100.value = l100.toFixed(2);
    if (skip !== 'mpg_uk') elMpgUk.value = (MPG_UK_K / l100).toFixed(1);
    if (skip !== 'mpg_us') elMpgUs.value = (MPG_US_K / l100).toFixed(1);
    if (skip !== 'kml') elKml.value = (100 / l100).toFixed(1);
    presets.forEach(function (btn) {
      btn.classList.toggle('is-active', Math.abs((+btn.getAttribute('data-preset-l100')) - l100) < 0.05);
    });
  }

  function updateTrip() {
    var rawDist = Math.max(0, parseFloat(elDist.value) || 0);
    var du = elDistUnit.value;
    var cur = elCur.value;
    var price = Math.max(0, parseFloat(elPrice.value) || 0);
    var mult = elRt.checked ? 2 : 1;
    var effDistUser = rawDist * mult;
    var distKm = du === 'mi' ? (effDistUser / KM_TO_MI) : effDistUser;
    var liters = (distKm / 100) * activeL100;
    var galUk = liters * L_TO_GAL_UK;
    var galUs = liters * L_TO_GAL_US;
    var cost = cur === 'USD' ? (galUs * price) : (liters * price);
    var per100KmCost = distKm > 0 ? (cost / distKm) * 100 : 0;
    var perUnitCost = effDistUser > 0 ? (cost / effDistUser) : 0;

    box.querySelector('[data-out="trip-dist-unit"]').textContent = du;
    box.querySelector('[data-out="trip-price-unit"]').textContent = cur === 'USD' ? '$/gal US' : (SYM[cur] + '/L');
    box.querySelector('[data-res="trip-vol"]').textContent = fmtDec(liters, 1) + ' L';
    box.querySelector('[data-res="trip-vol-sub"]').textContent = fmtDec(galUk, 1) + ' gal UK · ' + fmtDec(galUs, 1) + ' gal US';
    box.querySelector('[data-res="trip-cost"]').textContent = fmtMoney(cost, cur);
    box.querySelector('[data-res="trip-cost-sub"]').textContent = Math.round(effDistUser) + ' ' + du + ' · ' + (elRt.checked ? (isPl ? 'obie strony' : 'round trip') : (isPl ? '1 kierunek' : 'one-way'));
    box.querySelector('[data-res="trip-per100"]').textContent = fmtMoney(per100KmCost, cur);
    box.querySelector('[data-res="trip-per1"]').textContent = fmtMoney(perUnitCost, cur) + ' / ' + du;
  }

  function bindConv(el, kind, toL100) {
    el.addEventListener('input', function () {
      var v = parseFloat(String(el.value).replace(',', '.'));
      if (!(v > 0)) return;
      var l100 = toL100(v);
      if (!(l100 > 0 && l100 < 100)) return;
      syncConvInputs(l100, kind);
      updateTrip();
      if (trackTimer) clearTimeout(trackTimer);
      trackTimer = setTimeout(function () { trackCalc('convert'); }, 700);
    });
  }

  bindConv(elL100, 'l100', function (v) { return v; });
  bindConv(elMpgUk, 'mpg_uk', function (v) { return MPG_UK_K / v; });
  bindConv(elMpgUs, 'mpg_us', function (v) { return MPG_US_K / v; });
  bindConv(elKml, 'kml', function (v) { return 100 / v; });

  elCur.addEventListener('change', function () {
    elPrice.value = DEF_PRICE[elCur.value].toFixed(2);
    updateTrip();
    trackCalc('currency');
  });
  [elDist, elDistUnit, elPrice, elRt].forEach(function (el) {
    el.addEventListener('input', function () { updateTrip(); });
    el.addEventListener('change', function () { updateTrip(); trackCalc('trip'); });
  });
  presets.forEach(function (btn) {
    btn.addEventListener('click', function () {
      syncConvInputs(+btn.getAttribute('data-preset-l100'), '');
      updateTrip();
      trackCalc('preset');
    });
  });

  syncConvInputs(activeL100, 'l100');
  updateTrip();
})();
