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
(function () {
'use strict';
var box = document.querySelector('.calc-box[data-calc]');
if (!box) return;
var calcId = box.getAttribute('data-calc') || 'calculator';
var lang = box.getAttribute('data-lang') || (document.documentElement.lang || 'pl');
var isPl = lang === 'pl';
var trackTimer = null;
function track(name, extra) {
try {
if (Array.isArray(window.dataLayer)) {
var payload = { event: name, calc: calcId, lang: lang };
if (extra) {
for (var k in extra) {
if (Object.prototype.hasOwnProperty.call(extra, k)) payload[k] = extra[k];
}
}
window.dataLayer.push(payload);
}
} catch (_) {}
}
function getControls() {
var map = [];
var seen = {};
var nodes = box.querySelectorAll('[data-in], [data-conv="l100"], [data-trip], [data-tco]');
for (var i = 0; i < nodes.length; i++) {
var el = nodes[i];
var key =
el.getAttribute('data-in') ||
el.getAttribute('data-conv') ||
el.getAttribute('data-trip') ||
el.getAttribute('data-tco');
if (!key || seen[key]) continue;
seen[key] = true;
map.push({ key: key, el: el });
}
return map;
}
var controls = getControls();
var defaults = {};
controls.forEach(function (c) {
defaults[c.key] = c.el.type === 'checkbox' ? (c.el.checked ? '1' : '0') : String(c.el.value);
});
function clampNumber(el, rawVal) {
var num = parseFloat(String(rawVal).replace(',', '.'));
if (!Number.isFinite(num)) return null;
if (el.min !== '' && el.min !== undefined) {
var mn = parseFloat(el.min);
if (Number.isFinite(mn) && num < mn) num = mn;
}
if (el.max !== '' && el.max !== undefined) {
var mx = parseFloat(el.max);
if (Number.isFinite(mx) && num > mx) num = mx;
}
return String(num);
}
function readActiveTcoPreset() {
var active = box.querySelector('[data-tco-preset].is-active');
return active ? active.getAttribute('data-tco-preset') : '';
}
function buildShareParams(includeUtm) {
var params = new URLSearchParams();
if (calcId === 'tco-5yr') {
var p = readActiveTcoPreset();
if (p) params.set('preset', p);
}
controls.forEach(function (c) {
var val = c.el.type === 'checkbox' ? (c.el.checked ? '1' : '0') : String(c.el.value);
params.set(c.key, val);
});
if (includeUtm) {
params.set('utm_source', 'calc_share');
params.set('utm_medium', 'referral');
}
return params;
}
function buildShareUrl(includeUtm) {
var base = window.location.origin + window.location.pathname;
var qs = buildShareParams(includeUtm).toString();
return qs ? (base + '?' + qs) : base;
}
function hasCustomValues() {
if (calcId === 'tco-5yr' && readActiveTcoPreset() === 'used') return true;
for (var i = 0; i < controls.length; i++) {
var c = controls[i];
var cur = c.el.type === 'checkbox' ? (c.el.checked ? '1' : '0') : String(c.el.value);
if (cur !== defaults[c.key]) return true;
}
return false;
}
var hydrated = false;
try {
var incoming = new URLSearchParams(window.location.search);
if (calcId === 'tco-5yr' && incoming.has('preset')) {
var wantPreset = incoming.get('preset');
if (wantPreset === 'used' || wantPreset === 'compact') {
var presetBtn = box.querySelector('[data-tco-preset="' + wantPreset + '"]');
if (presetBtn) {
presetBtn.click();
hydrated = true;
}
}
}
controls.forEach(function (c) {
if (!incoming.has(c.key)) return;
var raw = incoming.get(c.key);
var el = c.el;
if (el.type === 'checkbox') {
el.checked = raw === '1' || raw === 'true';
el.dispatchEvent(new Event('change', { bubbles: true }));
hydrated = true;
} else if (el.tagName === 'SELECT') {
for (var j = 0; j < el.options.length; j++) {
if (el.options[j].value === raw) {
el.value = raw;
el.dispatchEvent(new Event('change', { bubbles: true }));
hydrated = true;
break;
}
}
} else {
var clamped = clampNumber(el, raw);
if (clamped !== null) {
el.value = clamped;
el.dispatchEvent(new Event('input', { bubbles: true }));
el.dispatchEvent(new Event('change', { bubbles: true }));
hydrated = true;
}
}
});
} catch (_) {}
var bar = document.createElement('div');
bar.className = 'calc-share-bar';
var btnCopy = document.createElement('button');
btnCopy.type = 'button';
btnCopy.className = 'calc-share-btn calc-share-btn--primary';
btnCopy.textContent = isPl ? 'Kopiuj link z wynikiem' : 'Copy result link';
var btnPng = document.createElement('button');
btnPng.type = 'button';
btnPng.className = 'calc-share-btn';
btnPng.textContent = isPl ? 'Pobierz kartę PNG' : 'Download PNG card';
var btnReset = document.createElement('button');
btnReset.type = 'button';
btnReset.className = 'calc-share-btn calc-share-btn--ghost';
btnReset.textContent = isPl ? 'Resetuj' : 'Reset';
btnReset.style.display = (hydrated || hasCustomValues()) ? 'inline-flex' : 'none';
var statusEl = document.createElement('span');
statusEl.className = 'calc-share-status';
statusEl.setAttribute('role', 'status');
statusEl.setAttribute('aria-live', 'polite');
bar.appendChild(btnCopy);
bar.appendChild(btnPng);
bar.appendChild(btnReset);
bar.appendChild(statusEl);
box.appendChild(bar);
function setStatus(msg) {
statusEl.textContent = msg;
setTimeout(function () {
if (statusEl.textContent === msg) statusEl.textContent = '';
}, 2800);
}
function syncAddressBar() {
btnReset.style.display = hasCustomValues() ? 'inline-flex' : 'none';
if (!window.history || typeof window.history.replaceState !== 'function') return;
try {
var nextUrl = hasCustomValues() ? buildShareUrl(false) : (window.location.origin + window.location.pathname);
window.history.replaceState(null, '', nextUrl);
} catch (_) {}
}
controls.forEach(function (c) {
var evName = c.el.tagName === 'SELECT' || c.el.type === 'checkbox' ? 'change' : 'input';
c.el.addEventListener(evName, function () {
if (trackTimer) clearTimeout(trackTimer);
trackTimer = setTimeout(syncAddressBar, 250);
});
});
if (calcId === 'tco-5yr') {
box.querySelectorAll('[data-tco-preset]').forEach(function (b) {
b.addEventListener('click', function () {
setTimeout(syncAddressBar, 60);
});
});
}
function copyText(txt, done) {
if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
navigator.clipboard.writeText(txt).then(function () { done(true); }).catch(function () { fallbackCopy(txt, done); });
} else {
fallbackCopy(txt, done);
}
}
function fallbackCopy(txt, done) {
try {
var ta = document.createElement('textarea');
ta.value = txt;
ta.setAttribute('readonly', '');
ta.style.position = 'fixed';
ta.style.opacity = '0';
document.body.appendChild(ta);
ta.select();
var ok = document.execCommand('copy');
document.body.removeChild(ta);
done(Boolean(ok));
} catch (_) {
done(false);
}
}
btnCopy.addEventListener('click', function () {
var shareUrl = buildShareUrl(true);
copyText(shareUrl, function (ok) {
if (ok) {
setStatus(isPl ? 'Skopiowano link do schowka' : 'Link copied to clipboard');
} else {
setStatus(isPl ? 'Skopiuj adres z paska przeglądarki' : 'Copy the URL from your address bar');
}
track('calc_share_link', { method: 'link' });
});
});
btnReset.addEventListener('click', function () {
if (calcId === 'tco-5yr') {
var defPreset = box.querySelector('[data-tco-preset="compact"]');
if (defPreset) defPreset.click();
}
controls.forEach(function (c) {
var el = c.el;
if (el.type === 'checkbox') {
el.checked = defaults[c.key] === '1';
el.dispatchEvent(new Event('change', { bubbles: true }));
} else if (el.tagName === 'SELECT') {
el.value = defaults[c.key];
el.dispatchEvent(new Event('change', { bubbles: true }));
} else {
el.value = defaults[c.key];
el.dispatchEvent(new Event('input', { bubbles: true }));
el.dispatchEvent(new Event('change', { bubbles: true }));
}
});
if (window.history && typeof window.history.replaceState === 'function') {
try {
window.history.replaceState(null, '', window.location.origin + window.location.pathname);
} catch (_) {}
}
btnReset.style.display = 'none';
setStatus(isPl ? 'Przywrócono domyślne' : 'Defaults restored');
});
function roundRect(ctx, x, y, w, h, r) {
ctx.beginPath();
ctx.moveTo(x + r, y);
ctx.lineTo(x + w - r, y);
ctx.quadraticCurveTo(x + w, y, x + w, y + r);
ctx.lineTo(x + w, y + h - r);
ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
ctx.lineTo(x + r, y + h);
ctx.quadraticCurveTo(x, y + h, x, y + h - r);
ctx.lineTo(x, y + r);
ctx.quadraticCurveTo(x, y, x + r, y);
ctx.closePath();
}
function truncate(ctx, text, maxW) {
var s = String(text || '').replace(/\s+/g, ' ').trim();
if (ctx.measureText(s).width <= maxW) return s;
while (s.length > 4 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
return s.trim() + '…';
}
function collectInputsSummary() {
var parts = [];
box.querySelectorAll('.calc-field-top').forEach(function (row) {
var spans = row.querySelectorAll('span');
if (spans.length >= 2) {
var lbl = spans[0].textContent.trim();
var val = spans[spans.length - 1].textContent.trim();
if (lbl && val) parts.push(lbl + ': ' + val);
}
});
if (!parts.length && calcId === 'unit-trip-cost') {
var l100 = box.querySelector('[data-conv="l100"]');
var dist = box.querySelector('[data-trip="dist"]');
var du = box.querySelector('[data-trip="dist-unit"]');
var pr = box.querySelector('[data-trip="price"]');
var cur = box.querySelector('[data-trip="currency"]');
if (l100) parts.push(l100.value + ' l/100km');
if (dist && du) parts.push(dist.value + ' ' + du.value);
if (pr && cur) parts.push(pr.value + ' ' + cur.value);
}
return parts.slice(0, 5).join('  ·  ');
}
function downloadPngCard() {
var W = 1200;
var H = 630;
var canvas = document.createElement('canvas');
canvas.width = W;
canvas.height = H;
var ctx = canvas.getContext('2d');
if (!ctx) return;
var sans = '"IBM Plex Sans", system-ui, -apple-system, sans-serif';
var mono = '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace';
ctx.fillStyle = '#EAE8E1';
ctx.fillRect(0, 0, W, H);
ctx.fillStyle = '#EFEDE6';
roundRect(ctx, 32, 32, W - 64, H - 64, 22);
ctx.fill();
ctx.strokeStyle = 'rgba(28,25,23,0.18)';
ctx.lineWidth = 1.5;
ctx.setLineDash([6, 6]);
ctx.stroke();
ctx.setLineDash([]);
ctx.fillStyle = '#C84B28';
roundRect(ctx, 76, 72, 42, 4, 2);
ctx.fill();
ctx.font = '700 14px ' + mono;
ctx.fillStyle = '#C84B28';
ctx.fillText(isPl ? 'MYAUTOSTATS · KALKULATOR' : 'MYAUTOSTATS · CALCULATOR', 132, 79);
ctx.font = '500 13px ' + mono;
ctx.fillStyle = '#78716C';
ctx.textAlign = 'right';
var today = new Date().toISOString().slice(0, 10);
ctx.fillText(today, W - 76, 79);
ctx.textAlign = 'left';
var h1 = document.querySelector('.art-h1');
var titleEl = box.querySelector('.calc-title');
var titleTxt = (titleEl && titleEl.textContent) || (h1 && h1.textContent) || 'MyAutoStats Calculator';
ctx.font = '700 32px ' + sans;
ctx.fillStyle = '#1C1917';
ctx.fillText(truncate(ctx, titleTxt, W - 152), 76, 134);
var subTxt = collectInputsSummary();
if (subTxt) {
ctx.font = '500 15px ' + mono;
ctx.fillStyle = '#57534E';
ctx.fillText(truncate(ctx, subTxt, W - 152), 76, 168);
}
var resCards = box.querySelectorAll('.calc-res-card');
var tcoRows = box.querySelectorAll('.tco-bar-row');
if (tcoRows.length >= 3) {
var y = 212;
var maxRows = Math.min(5, tcoRows.length);
for (var r = 0; r < maxRows; r++) {
var row = tcoRows[r];
var nameStrong = row.querySelector('.tco-bar-head strong');
var valEl = row.querySelector('.tco-bar-val');
var fillEl = row.querySelector('.tco-bar-fill');
var col = (fillEl && fillEl.style.backgroundColor) || '#C84B28';
var pctW = (fillEl && parseFloat(fillEl.style.width)) || 50;
ctx.font = '700 17px ' + sans;
ctx.fillStyle = r === 0 ? '#5F6E2A' : '#1C1917';
ctx.fillText(nameStrong ? nameStrong.textContent.trim() : '', 76, y + 18);
ctx.font = '700 17px ' + mono;
ctx.textAlign = 'right';
ctx.fillText(valEl ? valEl.textContent.replace(/\s+/g, ' ').trim() : '', W - 76, y + 18);
ctx.textAlign = 'left';
ctx.fillStyle = 'rgba(28,25,23,0.08)';
roundRect(ctx, 76, y + 28, W - 152, 16, 8);
ctx.fill();
ctx.fillStyle = col;
roundRect(ctx, 76, y + 28, Math.max(24, ((W - 152) * pctW) / 100), 16, 8);
ctx.fill();
y += 58;
}
} else if (resCards.length > 0) {
var n = Math.min(3, resCards.length);
var gap = 24;
var cardW = (W - 152 - gap * (n - 1)) / n;
var accents = ['#5F6E2A', '#C84B28', '#9A6B16'];
for (var i = 0; i < n; i++) {
var rc = resCards[i];
var cx = 76 + i * (cardW + gap);
var cy = 224;
var ch = 200;
ctx.fillStyle = '#F6F4EE';
roundRect(ctx, cx, cy, cardW, ch, 14);
ctx.fill();
ctx.strokeStyle = 'rgba(28,25,23,0.14)';
ctx.lineWidth = 1.5;
ctx.stroke();
ctx.fillStyle = accents[i % accents.length];
roundRect(ctx, cx, cy, cardW, 5, 2.5);
ctx.fill();
var lbl = rc.querySelector('.calc-res-lbl');
var val = rc.querySelector('.calc-res-val');
var sub = rc.querySelector('.calc-res-sub');
ctx.font = '600 13px ' + mono;
ctx.fillStyle = '#57534E';
ctx.fillText(truncate(ctx, lbl ? lbl.textContent.toUpperCase() : '', cardW - 44), cx + 22, cy + 40);
ctx.font = '700 34px ' + mono;
ctx.fillStyle = accents[i % accents.length];
ctx.fillText(truncate(ctx, val ? val.textContent : '', cardW - 44), cx + 22, cy + 110);
ctx.font = '400 14px ' + sans;
ctx.fillStyle = '#57534E';
ctx.fillText(truncate(ctx, sub ? sub.textContent : '', cardW - 44), cx + 22, cy + 162);
}
}
var verdictEl = box.querySelector('.calc-verdict');
if (verdictEl && verdictEl.textContent.trim()) {
ctx.fillStyle = '#F6F4EE';
roundRect(ctx, 76, 456, W - 152, 54, 10);
ctx.fill();
ctx.strokeStyle = 'rgba(28,25,23,0.12)';
ctx.lineWidth = 1;
ctx.stroke();
ctx.font = '600 16px ' + sans;
ctx.fillStyle = '#1C1917';
ctx.fillText(truncate(ctx, verdictEl.textContent, W - 192), 96, 489);
}
ctx.strokeStyle = 'rgba(28,25,23,0.12)';
ctx.beginPath();
ctx.moveTo(76, 542);
ctx.lineTo(W - 76, 542);
ctx.stroke();
ctx.font = '600 14px ' + sans;
ctx.fillStyle = '#57534E';
ctx.fillText(isPl ? 'Szacunkowa kalkulacja w przeglądarce · bez wysyłki danych' : 'Editable browser estimate · zero data uploaded', 76, 572);
ctx.font = '700 17px ' + mono;
ctx.fillStyle = '#C84B28';
ctx.textAlign = 'right';
ctx.fillText('myautostats.com', W - 76, 572);
var fname = 'myautostats-' + calcId + '-' + lang + '.png';
if (typeof canvas.toBlob === 'function') {
canvas.toBlob(function (blob) {
if (!blob) return;
var a = document.createElement('a');
a.href = URL.createObjectURL(blob);
a.download = fname;
document.body.appendChild(a);
a.click();
setTimeout(function () {
URL.revokeObjectURL(a.href);
document.body.removeChild(a);
}, 300);
}, 'image/png');
} else {
var a = document.createElement('a');
a.href = canvas.toDataURL('image/png');
a.download = fname;
a.click();
}
setStatus(isPl ? 'Pobrano kartę PNG' : 'PNG card downloaded');
track('calc_share_link', { method: 'png' });
}
btnPng.addEventListener('click', downloadPngCard);
})();