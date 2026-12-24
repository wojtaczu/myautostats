(function () {
  'use strict';
  var box = document.querySelector('[data-calc="winter-short"]');
  if (!box) return;
  var lang = box.getAttribute('data-lang') || 'pl';
  var isPl = lang === 'pl';
  var elKm = box.querySelector('[data-in="km"]');
  var elBase = box.querySelector('[data-in="base"]');
  var elPrice = box.querySelector('[data-in="price"]');
  var elWinterShare = box.querySelector('[data-in="winter-share"]');
  var elWinterPen = box.querySelector('[data-in="winter-pen"]');
  var elShortShare = box.querySelector('[data-in="short-share"]');
  var elShortPen = box.querySelector('[data-in="short-pen"]');
  var trackTimer = null;

  function trackCalc(kind) {
    try {
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({ event: 'calc_interact', calc: 'winter-short', type: kind, lang: lang });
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
    var km = +elKm.value;
    var base = +elBase.value;
    var price = +elPrice.value;
    var wShare = (+elWinterShare.value) / 100;
    var wPen = (+elWinterPen.value) / 100;
    var sShare = (+elShortShare.value) / 100;
    var sPen = (+elShortPen.value) / 100;

    var baseLiters = (km / 100) * base;
    var winterExtraL = baseLiters * wShare * wPen;
    var shortExtraL = baseLiters * sShare * sPen * (1 + wShare * wPen * 0.5);
    var totalExtraL = winterExtraL + shortExtraL;
    var totalExtraCost = totalExtraL * price;
    var effFuel = ((baseLiters + totalExtraL) / km) * 100;

    box.querySelector('[data-out="km"]').textContent = fmtInt(km) + ' km';
    box.querySelector('[data-out="base"]').textContent = fmtDec(base, 1) + ' l/100';
    box.querySelector('[data-out="price"]').textContent = isPl ? (fmtDec(price, 2) + ' zł/L') : ('€' + fmtDec(price, 2) + '/L');
    box.querySelector('[data-out="winter-share"]').textContent = Math.round(wShare * 100) + '%';
    box.querySelector('[data-out="winter-pen"]').textContent = '+' + Math.round(wPen * 100) + '%';
    box.querySelector('[data-out="short-share"]').textContent = Math.round(sShare * 100) + '%';
    box.querySelector('[data-out="short-pen"]').textContent = '+' + Math.round(sPen * 100) + '%';

    box.querySelector('[data-res="eff-fuel"]').textContent = fmtDec(effFuel, 2) + ' l/100';
    box.querySelector('[data-res="delta-sub"]').textContent = '+' + fmtDec(effFuel - base, 2) + (isPl ? ' l/100 ponad ciepłe trasy' : ' l/100 over warm cruising');
    box.querySelector('[data-res="extra-cost"]').textContent = '+' + fmtMoney(totalExtraCost);
    box.querySelector('[data-res="extra-split"]').textContent = (isPl ? 'zima +' : 'winter +') + fmtMoney(winterExtraL * price) + ' · ' + (isPl ? 'krótkie +' : 'short +') + fmtMoney(shortExtraL * price);
    box.querySelector('[data-res="five-yr"]').textContent = '+' + fmtMoney(totalExtraCost * 5);
    box.querySelector('[data-res="liters-sub"]').textContent = '+' + fmtDec(totalExtraL, 0) + (isPl ? ' L / rok dodatkowo' : ' L / yr extra');

    var v = box.querySelector('[data-res="verdict"]');
    var cls = totalExtraCost >= (isPl ? 1000 : 250) ? 'bad' : (totalExtraCost >= (isPl ? 450 : 120) ? 'mid' : 'good');
    v.className = 'calc-verdict ' + cls;
    v.textContent = isPl
      ? ('Zima i krótkie odcinki dokładają +' + fmtDec(((effFuel - base) / base) * 100, 1) + '% do bazowego spalania — w 5 lat to ' + fmtMoney(totalExtraCost * 5) + ' samego paliwa.')
      : ('Winter and short trips add +' + fmtDec(((effFuel - base) / base) * 100, 1) + '% above your warm baseline — ' + fmtMoney(totalExtraCost * 5) + ' extra over 5 years.');
  }

  [elKm, elBase, elPrice, elWinterShare, elWinterPen, elShortShare, elShortPen].forEach(function (el) {
    el.addEventListener('input', function () {
      update();
      if (trackTimer) clearTimeout(trackTimer);
      trackTimer = setTimeout(function () { trackCalc('slider'); }, 800);
    });
  });

  box.querySelectorAll('[data-preset-ws]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var k = btn.getAttribute('data-preset-ws');
      if (k === 'corolla') { elBase.value = 4.6; elWinterShare.value = 40; elWinterPen.value = 16; elShortShare.value = 15; elShortPen.value = 60; }
      else if (k === 'city') { elBase.value = 5.0; elWinterShare.value = 42; elWinterPen.value = 20; elShortShare.value = 35; elShortPen.value = 75; }
      else if (k === 'highway') { elBase.value = 5.4; elWinterShare.value = 38; elWinterPen.value = 12; elShortShare.value = 5; elShortPen.value = 50; }
      trackCalc('preset_' + k);
      update();
    });
  });

  update();
})();
