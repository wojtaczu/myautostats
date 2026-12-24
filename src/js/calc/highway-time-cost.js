(function () {
  'use strict';
  var box = document.querySelector('[data-calc="highway-speed"]');
  if (!box) return;
  var lang = box.getAttribute('data-lang') || 'pl';
  var isPl = lang === 'pl';
  var elDist = box.querySelector('[data-in="dist"]');
  var elPrice = box.querySelector('[data-in="price"]');
  var elV1 = box.querySelector('[data-in="v1"]');
  var elV2 = box.querySelector('[data-in="v2"]');
  var elF1 = box.querySelector('[data-in="f1"]');
  var elF2 = box.querySelector('[data-in="f2"]');
  var presets = box.querySelectorAll('[data-preset-car]');
  var trackTimer = null;

  var CAR_PRESETS = {
    hev: { v1: 120, v2: 140, f1: 5.5, f2: 6.8 },
    petrol: { v1: 120, v2: 140, f1: 6.2, f2: 7.9 },
    suv: { v1: 120, v2: 140, f1: 7.8, f2: 10.2 },
    diesel: { v1: 120, v2: 140, f1: 5.1, f2: 6.2 }
  };

  function trackCalc(kind) {
    try {
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({ event: 'calc_interact', calc: 'highway-speed', type: kind, lang: lang });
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
  function fmtMoney(n, decimals) {
    var d = decimals !== undefined ? decimals : (isPl ? 0 : 2);
    return isPl ? (fmtDec(n, d) + ' zł') : ('€' + fmtDec(n, d));
  }
  function fmtDur(mins) {
    var total = Math.max(0, Math.round(mins));
    var h = Math.floor(total / 60);
    var m = total % 60;
    return h > 0 ? (h + 'h ' + (m < 10 ? '0' : '') + m + 'm') : (m + ' min');
  }

  function update() {
    var dist = +elDist.value;
    var price = +elPrice.value;
    var v1 = +elV1.value;
    var v2 = +elV2.value;
    if (v2 <= v1) {
      v2 = Math.min(160, v1 + 5);
      elV2.value = v2;
    }
    var f1 = +elF1.value;
    var f2 = +elF2.value;

    box.querySelector('[data-out="dist"]').textContent = fmtInt(dist) + ' km';
    box.querySelector('[data-out="price"]').textContent = isPl ? (fmtDec(price, 2) + ' zł/L') : ('€' + fmtDec(price, 2) + '/L');
    box.querySelector('[data-out="v1"]').textContent = v1 + ' km/h';
    box.querySelector('[data-out="v2"]').textContent = v2 + ' km/h';
    box.querySelector('[data-out="f1"]').textContent = fmtDec(f1, 1) + ' l/100';
    box.querySelector('[data-out="f2"]').textContent = fmtDec(f2, 1) + ' l/100';

    var t1 = (dist / v1) * 60;
    var t2 = (dist / v2) * 60;
    var savedMin = Math.max(0, t1 - t2);
    var savedHrs = savedMin / 60;
    var extraLiters = (dist / 100) * (f2 - f1);
    var extraCost = extraLiters * price;
    var costPerHr = savedHrs > 0 ? (extraCost / savedHrs) : 0;

    box.querySelector('[data-res="saved-min"]').textContent = Math.round(savedMin) + ' min';
    box.querySelector('[data-res="times-sub"]').textContent = fmtDur(t1) + ' → ' + fmtDur(t2) + (isPl ? ' (teoria)' : ' (ideal)');
    box.querySelector('[data-res="extra-cost"]').textContent = (extraCost >= 0 ? '+' : '') + fmtMoney(extraCost, isPl ? 0 : 2);
    box.querySelector('[data-res="extra-liters"]').textContent = (extraLiters >= 0 ? '+' : '') + fmtDec(extraLiters, 1) + (isPl ? ' L na tej trasie' : ' L on this trip');
    box.querySelector('[data-res="cost-per-hr"]').textContent = fmtMoney(costPerHr, 0) + '/h';
    box.querySelector('[data-res="yr-sub"]').textContent = (isPl ? 'dla 10× rocznie: +' : 'if 10× per year: +') + fmtMoney(extraCost * 10, 0);

    var verdict = box.querySelector('[data-res="verdict"]');
    var cls = 'mid';
    var txt = '';
    if (extraCost <= 0) {
      cls = 'good';
      txt = isPl ? 'Ustaw spalanie przy v₂ wyższe niż przy v₁, aby policzyć dopłatę' : 'Set fuel burn at v₂ higher than v₁ to compute the speed surcharge';
    } else if ((isPl && costPerHr >= 90) || (!isPl && costPerHr >= 25)) {
      cls = 'bad';
      txt = isPl
        ? ('Drogi czas: płacisz ok. ' + Math.round(costPerHr) + ' zł netto za każdą zyskaną godzinę (realnie w ruchu jeszcze więcej!)')
        : ('Expensive speed: ~€' + Math.round(costPerHr) + '/h net for the minutes saved (often higher in real traffic!)');
    } else if ((isPl && costPerHr >= 50) || (!isPl && costPerHr >= 14)) {
      cls = 'mid';
      txt = isPl
        ? ('Umiarkowana dopłata (~' + Math.round(costPerHr) + ' zł/h) — jedna przerwa na stację i tak może zjeść ten zysk')
        : ('Moderate surcharge (~€' + Math.round(costPerHr) + '/h) — one extra fuel stop can erase the gain');
    } else {
      cls = 'good';
      txt = isPl
        ? ('Niski koszt czasu (~' + Math.round(costPerHr) + ' zł/h) przy wybranym dystansie i spalaniu')
        : ('Relatively low cost per hour saved (~€' + Math.round(costPerHr) + '/h) for these inputs');
    }
    verdict.className = 'calc-verdict ' + cls;
    verdict.textContent = txt;
  }

  [elDist, elPrice, elV1, elV2, elF1, elF2].forEach(function (el) {
    el.addEventListener('input', function () {
      update();
      if (trackTimer) clearTimeout(trackTimer);
      trackTimer = setTimeout(function () { trackCalc('slider'); }, 800);
    });
  });
  presets.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var p = CAR_PRESETS[btn.getAttribute('data-preset-car')];
      if (!p) return;
      elV1.value = p.v1;
      elV2.value = p.v2;
      elF1.value = p.f1;
      elF2.value = p.f2;
      presets.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      update();
      trackCalc('preset');
    });
  });
  update();
})();
