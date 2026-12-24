(function () {
  'use strict';
  var box = document.querySelector('[data-calc="hev-breakeven"]');
  if (!box) return;
  var lang = box.getAttribute('data-lang') || 'pl';
  var isPl = lang === 'pl';
  var elKm = box.querySelector('[data-in="km"]');
  var elPrem = box.querySelector('[data-in="prem"]');
  var elGap = box.querySelector('[data-in="gap"]');
  var elPrice = box.querySelector('[data-in="price"]');
  var outKm = box.querySelector('[data-out="km"]');
  var outPrem = box.querySelector('[data-out="prem"]');
  var outGap = box.querySelector('[data-out="gap"]');
  var outPrice = box.querySelector('[data-out="price"]');
  var resYr = box.querySelector('[data-res="yr"]');
  var resYrSub = box.querySelector('[data-res="yr-sub"]');
  var resBeKm = box.querySelector('[data-res="be-km"]');
  var resBeYr = box.querySelector('[data-res="be-yr"]');
  var resVerdict = box.querySelector('[data-res="verdict"]');
  var presets = box.querySelectorAll('[data-preset-gap]');
  var trackTimer = null;

  function trackCalc(kind) {
    try {
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({ event: 'calc_interact', calc: 'hev-breakeven', type: kind, lang: lang });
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

  function update() {
    var km = +elKm.value;
    var prem = +elPrem.value;
    var gap = +elGap.value;
    var price = +elPrice.value;
    outKm.textContent = fmtInt(km) + ' km';
    outPrem.textContent = fmtMoney(prem);
    outGap.textContent = fmtDec(gap, 1) + ' l/100km';
    outPrice.textContent = isPl ? (fmtDec(price, 2) + ' zł/L') : ('€' + fmtDec(price, 2) + '/L');
    var litersYr = (km / 100) * gap;
    var saveYr = litersYr * price;
    var saveMo = saveYr / 12;
    var beKm = (prem / (gap * price)) * 100;
    var beYr = prem / saveYr;
    resYr.textContent = fmtMoney(saveYr);
    resYrSub.textContent = isPl
      ? ('ok. ' + fmtMoney(saveMo) + '/mies. · ' + fmtInt(litersYr) + ' L/rok')
      : ('~' + fmtMoney(saveMo) + '/mo · ' + fmtInt(litersYr) + ' L/yr');
    resBeKm.textContent = isPl
      ? (fmtDec(beKm / 1000, 1) + ' tys. km')
      : (fmtInt(Math.round(beKm / 100) * 100) + ' km');
    resBeYr.textContent = fmtDec(beYr, 1) + (isPl ? ' lat' : ' yrs');
    var vCls = 'mid';
    var vTxt = '';
    if (beYr <= 5) {
      vCls = 'good';
      vTxt = isPl ? 'Szybki zwrot na samym paliwie (do 5 lat)' : 'Fast payback on fuel alone (under 5 years)';
    } else if (beYr <= 8) {
      vCls = 'mid';
      vTxt = isPl
        ? 'Średni czas zwrotu (5–8 lat) — sporo pomoże wyższa cena przy sprzedaży'
        : 'Moderate payback (5–8 years) — higher resale value helps a lot';
    } else {
      vCls = 'bad';
      vTxt = isPl
        ? 'Długi zwrot (ponad 8 lat) — samo paliwo szybko tej dopłaty nie spłaci'
        : "Long payback (over 8 years) — fuel savings alone won't cover this quickly";
    }
    resVerdict.className = 'calc-verdict ' + vCls;
    resVerdict.textContent = vTxt;
    presets.forEach(function (btn) {
      btn.classList.toggle('is-active', Math.abs((+btn.getAttribute('data-preset-gap')) - gap) < 0.05);
    });
  }

  [elKm, elPrem, elGap, elPrice].forEach(function (el) {
    el.addEventListener('input', function () {
      update();
      if (trackTimer) clearTimeout(trackTimer);
      trackTimer = setTimeout(function () { trackCalc('slider'); }, 800);
    });
  });
  presets.forEach(function (btn) {
    btn.addEventListener('click', function () {
      elGap.value = btn.getAttribute('data-preset-gap');
      update();
      trackCalc('preset');
    });
  });
  update();
})();
