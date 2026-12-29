(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
root.Roadlytics = NS;
function parseNum(s) {
if (s === undefined || s === null) return NaN;
const raw = String(s).trim().replace(/^["']|["']$/g, '').replace(/[\s\u00A0]/g, '');
if (!raw || raw === '-' || raw === '—') return NaN;
const lastComma = raw.lastIndexOf(',');
const lastDot = raw.lastIndexOf('.');
let normalized = raw;
if (lastComma >= 0 && lastDot >= 0) {
if (lastComma > lastDot) {
normalized = raw.replace(/\./g, '').replace(',', '.');
} else {
normalized = raw.replace(/,/g, '');
}
} else if (lastComma >= 0) {
const commaCount = (raw.match(/,/g) || []).length;
normalized = commaCount > 1 ? raw.replace(/,/g, '') : raw.replace(',', '.');
}
const n = parseFloat(normalized);
return Number.isFinite(n) ? n : NaN;
}
function countDecimals(s) {
if (s === undefined || s === null) return -1;
const raw = String(s).trim().replace(/^["']|["']$/g, '').replace(/[\s\u00A0]/g, '');
if (!raw || raw === '-' || raw === '—') return -1;
const lastComma = raw.lastIndexOf(',');
const lastDot = raw.lastIndexOf('.');
let normalized = raw;
if (lastComma >= 0 && lastDot >= 0) {
normalized = lastComma > lastDot
? raw.replace(/\./g, '').replace(',', '.')
: raw.replace(/,/g, '');
} else if (lastComma >= 0) {
const commaCount = (raw.match(/,/g) || []).length;
normalized = commaCount > 1 ? raw.replace(/,/g, '') : raw.replace(',', '.');
}
const dot = normalized.indexOf('.');
return dot >= 0 ? normalized.length - dot - 1 : 0;
}
function buildValidatedDate(y, m, d, hh, mm, ss) {
if (m < 1 || m > 12 || d < 1 || d > 31 || hh < 0 || hh > 23 || mm < 0 || mm > 59 || ss < 0 || ss > 59) {
return null;
}
const dt = new Date(y, m - 1, d, hh, mm, ss);
if (
Number.isNaN(dt.getTime()) ||
dt.getFullYear() !== y ||
dt.getMonth() !== m - 1 ||
dt.getDate() !== d
) {
return null;
}
return dt;
}
function parseDate(s) {
if (!s) return null;
const str = String(s).trim().replace(/^["']|["']$/g, '');
if (!str) return null;
let m = str.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
if (m) return buildValidatedDate(+m[3], +m[2], +m[1], +m[4], +m[5], +(m[6] || 0));
m = str.match(/^(\d{1,2})-(\d{1,2})-(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
if (m) return buildValidatedDate(+m[3], +m[2], +m[1], +m[4], +m[5], +(m[6] || 0));
m = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
if (m) {
const a = +m[1];
const b = +m[2];
const isMonthFirst = a <= 12 && b > 12;
const day = isMonthFirst ? b : a;
const month = isMonthFirst ? a : b;
return buildValidatedDate(+m[3], month, day, +m[4], +m[5], +(m[6] || 0));
}
m = str.match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?\s*$/);
if (m) return buildValidatedDate(+m[1], +m[2], +m[3], +m[4], +m[5], +(m[6] || 0));
const d = new Date(str);
return Number.isNaN(d.getTime()) ? null : d;
}
function stripHouseNumber(street) {
if (!street) return '';
return street
.replace(/\s+\d+[a-zA-Z]?(?:[\/\-]\d+[a-zA-Z]?)?$/u, '')
.trim();
}
function parseAddress(addr) {
const raw = (addr || '').trim();
if (!raw) {
return {
raw: '',
street: '',
streetBase: '',
postalCode: '',
city: '?',
shortLabel: '?',
groupedLabel: '?'
};
}
const cleaned = raw
.replace(/,?\s*wojew[óo]dztwo\s+[^,]+/gi, '')
.replace(/,?\s*(Polska|Poland|Deutschland|Germany|USA|United States|UK|United Kingdom|France|Spain|Italy|Netherlands)$/i, '')
.replace(/\s+/g, ' ')
.trim();
const parts = cleaned.split(',').map(p => p.trim()).filter(Boolean);
let street = '';
let postalCode = '';
let city = '';
const pureZipRe = /^(\d{2}-\d{3}|\d{5}(?:-\d{4})?)$/;
const plOrEuZipCityRe = /^(\d{2}-\d{3}|\d{4,5})\s+(.+)$/;
const usStateZipRe = /^([A-Z]{2})\s+(\d{5}(?:-\d{4})?)$/;
const ukCityZipRe = /^(.+?)\s+([A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2})$/i;
for (const part of parts) {
const pureZip = part.match(pureZipRe);
if (pureZip) {
postalCode = pureZip[1];
continue;
}
const usStateZip = part.match(usStateZipRe);
if (usStateZip) {
postalCode = usStateZip[2];
continue;
}
const zipCity = part.match(plOrEuZipCityRe);
if (zipCity) {
postalCode = zipCity[1];
city = zipCity[2].trim();
continue;
}
const ukCityZip = part.match(ukCityZipRe);
if (ukCityZip && (street || parts.length >= 2)) {
city = ukCityZip[1].trim();
postalCode = ukCityZip[2].trim().toUpperCase();
continue;
}
if (!street && parts[0] === part && !pureZipRe.test(part)) {
street = part;
} else if (!city) {
city = part;
}
}
if (!street && !city && parts.length) {
city = parts[0];
} else if (street && !city && postalCode && !/\d/.test(street) && !/^(ul\.|ulica|al\.|aleja|os\.|osiedle|pl\.|plac|rondo|skwer|droga|st\.|street|rd\.|road|ave\.|avenue)\b/i.test(street)) {
city = street;
street = '';
}
const streetBase = stripHouseNumber(street);
let shortLabel;
if (street && city) {
shortLabel = `${street}, ${city}`;
} else if (street) {
shortLabel = street;
} else if (city && postalCode) {
shortLabel = `${city} (${postalCode})`;
} else {
shortLabel = city || postalCode || raw;
}
let groupedLabel;
if (streetBase && city) {
groupedLabel = `${streetBase}, ${city}`;
} else if (streetBase) {
groupedLabel = streetBase;
} else if (city) {
groupedLabel = city;
} else {
groupedLabel = shortLabel;
}
return {
raw,
street,
streetBase,
postalCode,
city: city || '?',
shortLabel,
groupedLabel
};
}
function placeLabel(tripOrAddr, side, mode) {
let parsed;
if (typeof tripOrAddr === 'string') {
parsed = parseAddress(tripOrAddr);
} else if (side === 'from') {
parsed = tripOrAddr.fromParsed || parseAddress(tripOrAddr.fromAddr);
} else {
parsed = tripOrAddr.toParsed || parseAddress(tripOrAddr.toAddr);
}
if (mode === 'masked') {
return parsed.city && parsed.city !== '?' ? parsed.city : '•••';
}
return mode === 'grouped' ? parsed.groupedLabel : parsed.shortLabel;
}
function maskFileName(name, isMasked) {
const raw = String(name || '');
if (!isMasked || !raw) return raw;
return raw.replace(
/(^|[^A-Za-z0-9])([A-HJ-NPR-Z0-9]{3})[A-HJ-NPR-Z0-9]{11}([A-HJ-NPR-Z0-9]{3})(?![A-Za-z0-9])/gi,
'$1$2•••••••••••$3'
);
}
function formatDate(d, lang) {
if (!d) return '—';
const loc = lang === 'en' ? 'en-GB' : 'pl-PL';
return d.toLocaleDateString(loc, { day: '2-digit', month: '2-digit', year: '2-digit' });
}
function formatDateFull(d, lang) {
if (!d) return '—';
const loc = lang === 'en' ? 'en-GB' : 'pl-PL';
return d.toLocaleDateString(loc, { day: '2-digit', month: '2-digit', year: 'numeric' });
}
function formatTime(d) {
if (!d) return '';
return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function formatDateTime(d, lang) {
if (!d) return '—';
return `${formatDate(d, lang)} ${formatTime(d)}`;
}
function formatDuration(ms) {
if (!ms || ms < 0) return '0min';
const totalMin = Math.round(ms / 60000);
if (totalMin < 60) return `${totalMin}min`;
const h = Math.floor(totalMin / 60);
const m = totalMin % 60;
return `${h}h ${String(m).padStart(2, '0')}min`;
}
function toISODate(d) {
if (!d) return '';
const y = d.getFullYear();
const m = String(d.getMonth() + 1).padStart(2, '0');
const day = String(d.getDate()).padStart(2, '0');
return `${y}-${m}-${day}`;
}
const UNSEARCHABLE_ROAD_RE = /^(?:\d{1,4}[a-z]?|(?:a|s|dk|dw|dp|e)\s*\d{1,4}[a-z]?|autostrada\b.*|droga\s+(?:ekspresowa|krajowa|wojew[oó]dzka|sudecka|karkonoska)\b.*|trasa\s+(?:bohater[oó]w|kaszubska|sudecka)\b.*|via\s+(?:baltica|carpatia)\b.*|obwodnica\b.*)$/i;
function sanitizeAddressForGoogleMaps(addr) {
const raw = String(addr || '').trim();
if (!raw) return '';
const parts = raw.split(',').map(s => s.trim()).filter(Boolean);
if (parts.length < 2) return raw;
let first = parts[0].replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
const rest = parts.slice(1).map(p => p.replace(/^wojew[oó]dztw[oa]\s+/i, '').trim()).filter(Boolean);
if (UNSEARCHABLE_ROAD_RE.test(first) && rest.length) {
return rest.join(', ');
}
return [first, ...rest].join(', ');
}
function googleMapsDirUrl(fromAddr, toAddr) {
if (!fromAddr || !toAddr) return '#';
const cleanFrom = sanitizeAddressForGoogleMaps(fromAddr);
const cleanTo = sanitizeAddressForGoogleMaps(toAddr);
return (
'https://www.google.com/maps/dir/?api=1&origin=' +
encodeURIComponent(cleanFrom) +
'&destination=' +
encodeURIComponent(cleanTo) +
'&travelmode=driving'
);
}
function pluralTrips(n, lang) {
const abs = Math.abs(Math.floor(Number(n) || 0));
if (lang === 'en') return abs === 1 ? 'trip' : 'trips';
if (abs === 1) return 'jazda';
const mod10 = abs % 10;
const mod100 = abs % 100;
if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return 'jazdy';
return 'jazd';
}
function escapeHtml(str) {
return String(str ?? '')
.replace(/&/g, '&amp;')
.replace(/</g, '&lt;')
.replace(/>/g, '&gt;')
.replace(/"/g, '&quot;')
.replace(/'/g, '&#39;');
}
const UNITS_STORAGE_KEY = 'myautostats_units';
const KM_TO_MI = 0.621371192237334;
const L_TO_GAL_UK = 0.219969248299088;
const L_TO_GAL_US = 0.264172052358148;
const L100_TO_MPG_UK = 282.4809363;
const L100_TO_MPG_US = 235.2145833;
const VALID_FUEL_UNITS = ['l100', 'mpg_uk', 'mpg_us'];
const VALID_DIST_UNITS = ['km', 'mi'];
const VALID_CURRENCIES = ['PLN', 'EUR', 'GBP', 'USD'];
const CURRENCY_SYMBOLS = { PLN: 'zł', EUR: '€', GBP: '£', USD: '$' };
function defaultUnits(lang) {
const resolvedLang = lang || (NS.i18n && NS.i18n.getLang ? NS.i18n.getLang() : 'pl');
return {
fuelUnit: 'l100',
distUnit: 'km',
currency: resolvedLang === 'en' ? 'EUR' : 'PLN',
fuelPrices: { PLN: null, EUR: null, GBP: null, USD: null }
};
}
function normalizeUnits(raw, lang) {
const base = defaultUnits(lang);
const src = raw && typeof raw === 'object' ? raw : {};
const prices = Object.assign({}, base.fuelPrices);
if (src.fuelPrices && typeof src.fuelPrices === 'object') {
VALID_CURRENCIES.forEach(cur => {
const v = Number(src.fuelPrices[cur]);
prices[cur] = Number.isFinite(v) && v > 0 ? v : null;
});
}
return {
fuelUnit: VALID_FUEL_UNITS.includes(src.fuelUnit) ? src.fuelUnit : base.fuelUnit,
distUnit: VALID_DIST_UNITS.includes(src.distUnit) ? src.distUnit : base.distUnit,
currency: VALID_CURRENCIES.includes(src.currency) ? src.currency : base.currency,
fuelPrices: prices
};
}
let memUnits = null;
function getUnits() {
try {
if (typeof localStorage !== 'undefined') {
const raw = localStorage.getItem(UNITS_STORAGE_KEY);
if (raw) {
memUnits = normalizeUnits(JSON.parse(raw));
return memUnits;
}
}
} catch (_) {}
if (memUnits) return normalizeUnits(memUnits);
return defaultUnits();
}
function setUnits(partial) {
const cur = getUnits();
const patch = partial && typeof partial === 'object' ? partial : {};
const nextPrices = Object.assign({}, cur.fuelPrices);
if (patch.fuelPrices && typeof patch.fuelPrices === 'object') {
VALID_CURRENCIES.forEach(c => {
if (Object.prototype.hasOwnProperty.call(patch.fuelPrices, c)) {
const v = Number(patch.fuelPrices[c]);
nextPrices[c] = Number.isFinite(v) && v > 0 ? v : null;
}
});
}
const next = normalizeUnits({
fuelUnit: patch.fuelUnit !== undefined ? patch.fuelUnit : cur.fuelUnit,
distUnit: patch.distUnit !== undefined ? patch.distUnit : cur.distUnit,
currency: patch.currency !== undefined ? patch.currency : cur.currency,
fuelPrices: nextPrices
});
memUnits = next;
try {
if (typeof localStorage !== 'undefined') {
localStorage.setItem(UNITS_STORAGE_KEY, JSON.stringify(next));
}
} catch (_) {}
return next;
}
function convertDist(km, distUnit) {
if (km === null || km === undefined || !Number.isFinite(Number(km))) return NaN;
return distUnit === 'mi' ? Number(km) * KM_TO_MI : Number(km);
}
function convertSpeed(kmh, distUnit) {
if (kmh === null || kmh === undefined || !Number.isFinite(Number(kmh))) return NaN;
return distUnit === 'mi' ? Number(kmh) * KM_TO_MI : Number(kmh);
}
function convertVolume(liters, fuelUnit) {
if (liters === null || liters === undefined || !Number.isFinite(Number(liters))) return NaN;
const l = Number(liters);
if (fuelUnit === 'mpg_uk') return l * L_TO_GAL_UK;
if (fuelUnit === 'mpg_us') return l * L_TO_GAL_US;
return l;
}
function convertFuelEcon(l100, fuelUnit) {
if (l100 === null || l100 === undefined || !Number.isFinite(Number(l100))) return null;
const v = Number(l100);
if (v < 0) return null;
if (fuelUnit === 'mpg_uk') return v > 0 ? L100_TO_MPG_UK / v : null;
if (fuelUnit === 'mpg_us') return v > 0 ? L100_TO_MPG_US / v : null;
return v;
}
function convertEnergyEcon(kwhPer100km, distUnit) {
if (kwhPer100km === null || kwhPer100km === undefined || !Number.isFinite(Number(kwhPer100km))) return null;
const v = Number(kwhPer100km);
return distUnit === 'mi' ? v / KM_TO_MI : v;
}
function fuelUnitLabel(fuelUnit) {
if (fuelUnit === 'mpg_uk') return 'MPG (UK)';
if (fuelUnit === 'mpg_us') return 'MPG (US)';
return 'l/100km';
}
function fuelUnitShort(fuelUnit) {
if (fuelUnit === 'mpg_uk' || fuelUnit === 'mpg_us') return 'MPG';
return 'l/100';
}
function distUnitLabel(distUnit) {
return distUnit === 'mi' ? 'mi' : 'km';
}
function speedUnitLabel(distUnit) {
return distUnit === 'mi' ? 'mph' : 'km/h';
}
function volUnitLabel(fuelUnit) {
if (fuelUnit === 'mpg_uk') return 'gal UK';
if (fuelUnit === 'mpg_us') return 'gal US';
return 'L';
}
function volUnitShort(fuelUnit) {
if (fuelUnit === 'mpg_uk' || fuelUnit === 'mpg_us') return 'gal';
return 'L';
}
function energyEconUnitLabel(distUnit) {
return distUnit === 'mi' ? 'kWh/100mi' : 'kWh/100km';
}
function currencySymbol(currency) {
return CURRENCY_SYMBOLS[currency] || currency || 'PLN';
}
function formatCurrency(amount, currency, lang) {
if (!Number.isFinite(Number(amount))) return '—';
const val = Number(amount);
const cur = VALID_CURRENCIES.includes(currency) ? currency : 'PLN';
const isEn = lang === 'en';
const rounded = Math.abs(val) >= 100
? Math.round(val).toString().replace(/\B(?=(\d{3})+(?!\d))/g, isEn ? ',' : ' ')
: val.toFixed(2).replace('.', isEn ? '.' : ',');
const sym = currencySymbol(cur);
if (cur === 'PLN') return `${rounded} ${sym}`;
return `${sym}${rounded}`;
}
function estimateFuelCost(totalLiters, units) {
const u = units || getUnits();
const price = u.fuelPrices && Number(u.fuelPrices[u.currency]);
if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(totalLiters) || totalLiters <= 0) {
return null;
}
const vol = convertVolume(totalLiters, u.fuelUnit);
return vol * price;
}
function unitSummaryLabel(units) {
const u = units || getUnits();
const f = u.fuelUnit === 'mpg_uk' ? 'MPG UK' : u.fuelUnit === 'mpg_us' ? 'MPG US' : 'l/100';
return `${f} · ${distUnitLabel(u.distUnit)}`;
}
function convertFuelEconNum(l100, decimals, fuelUnit) {
const val = convertFuelEcon(l100, fuelUnit);
if (val === null) return l100 === 0 ? 'EV' : '–';
const d = decimals !== undefined ? decimals : (fuelUnit === 'l100' ? 2 : 1);
return val.toFixed(d);
}
function formatRangeBucketLabel(label, distUnit) {
if (distUnit !== 'mi' || !label) return label;
if (/km\/h/i.test(label)) {
return String(label).replace(/\d+(?:\.\d+)?/g, n => String(Math.round(Number(n) * KM_TO_MI))).replace(/km\/h/gi, 'mph');
}
if (/km/i.test(label)) {
return String(label).replace(/\d+(?:\.\d+)?/g, n => {
const mi = Number(n) * KM_TO_MI;
return mi < 10 ? mi.toFixed(1) : String(Math.round(mi));
}).replace(/km/gi, 'mi');
}
return label;
}
NS.utils = {
parseNum,
countDecimals,
parseDate,
stripHouseNumber,
parseAddress,
placeLabel,
maskFileName,
formatDate,
formatDateFull,
formatTime,
formatDateTime,
formatDuration,
toISODate,
sanitizeAddressForGoogleMaps,
googleMapsDirUrl,
pluralTrips,
escapeHtml,
KM_TO_MI,
L_TO_GAL_UK,
L_TO_GAL_US,
L100_TO_MPG_UK,
L100_TO_MPG_US,
getUnits,
setUnits,
convertDist,
convertSpeed,
convertVolume,
convertFuelEcon,
convertEnergyEcon,
convertFuelEconNum,
fuelUnitLabel,
fuelUnitShort,
distUnitLabel,
speedUnitLabel,
volUnitLabel,
volUnitShort,
energyEconUnitLabel,
currencySymbol,
formatCurrency,
estimateFuelCost,
unitSummaryLabel,
formatRangeBucketLabel
};
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
function splitCSVLine(line, delimiter) {
const cells = [];
let cur = '';
let inQuotes = false;
for (let i = 0; i < line.length; i++) {
const ch = line[i];
if (ch === '"') {
if (inQuotes && line[i + 1] === '"') {
cur += '"';
i++;
} else {
inQuotes = !inQuotes;
}
} else if (ch === delimiter && !inQuotes) {
cells.push(cur);
cur = '';
} else {
cur += ch;
}
}
cells.push(cur);
return cells;
}
function parseCSVRecords(rawText, delimiter) {
const records = [];
let row = [];
let cur = '';
let inQuotes = false;
const text = String(rawText || '');
for (let i = 0; i < text.length; i++) {
const ch = text[i];
if (ch === '"') {
if (inQuotes && text[i + 1] === '"') {
cur += '"';
i++;
} else {
inQuotes = !inQuotes;
}
} else if (ch === delimiter && !inQuotes) {
row.push(cur);
cur = '';
} else if ((ch === '\n' || ch === '\r') && !inQuotes) {
if (ch === '\r' && text[i + 1] === '\n') i++;
row.push(cur);
cur = '';
if (row.some(c => c.trim().length > 0)) {
records.push(row);
}
row = [];
} else {
cur += ch;
}
}
row.push(cur);
if (row.some(c => c.trim().length > 0)) {
records.push(row);
}
return records;
}
function detectDelimiter(headerLine) {
const semi = (headerLine.match(/;/g) || []).length;
const tab = (headerLine.match(/\t/g) || []).length;
const comma = (headerLine.match(/,/g) || []).length;
if (semi >= 3) return ';';
if (tab >= 3) return '\t';
if (comma >= 3) return ',';
return ';';
}
function isFuelHeader(col) {
return (
col.includes('paliwa') ||
col.includes('zużycie') ||
col.includes('zuzycie') ||
col.includes('fuel') ||
col.includes('l/100') ||
col.includes('mpg') ||
col.includes('consumption')
);
}
function isBatteryHeader(col) {
return (
col.includes('battery') ||
col.includes('kwh') ||
col.includes('bateri') ||
col.includes('akumulator') ||
col.includes('energi') ||
col.includes('electric') ||
col.includes('elektr')
);
}
function isOdometerHeader(col) {
return col.includes('odometer') || col.includes('licznik') || col.includes('przebieg');
}
function parseUnitNum(rawStr) {
const { parseNum, countDecimals } = NS.utils;
if (rawStr === undefined || rawStr === null) return { value: NaN, decimals: -1 };
const cleaned = String(rawStr)
.trim()
.replace(/^["']|["']$/g, '')
.replace(/\s*(?:kwh|wh|litres|liters|litrów|litrow|litry|litr|l|km|mi)\s*$/i, '')
.trim();
if (!cleaned || cleaned === '-' || cleaned === '—') return { value: NaN, decimals: -1 };
if (/[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(cleaned)) return { value: NaN, decimals: -1 };
const val = parseNum(cleaned);
return {
value: val,
decimals: Number.isNaN(val) ? -1 : countDecimals(cleaned)
};
}
function parseDurationMs(rawStr) {
if (!rawStr) return 0;
const s = String(rawStr).trim().replace(/^["']|["']$/g, '');
const m3 = s.match(/^(\d+):(\d{1,2}):(\d{1,2})$/);
if (m3) return ((+m3[1]) * 3600 + (+m3[2]) * 60 + (+m3[3])) * 1000;
const m2 = s.match(/^(\d{1,2}):(\d{1,2})$/);
if (m2) return ((+m2[1]) * 60 + (+m2[2])) * 1000;
return 0;
}
function detectVolvoColumns(headerCells) {
const h = headerCells.map(s => s.trim().toLowerCase());
const startedIdx = h.findIndex(s => s === 'started' || s.startsWith('started') || s.includes('początek') || s.includes('poczatek') || s.includes('data rozpoczęcia') || s.includes('data rozpoczecia'));
const stoppedIdx = h.findIndex(s => s === 'stopped' || s.startsWith('stopped') || s.includes('koniec') || s.includes('data zakończenia') || s.includes('data zakonczenia'));
const durIdx = h.findIndex(s => s.includes('duration') || s.includes('czas trwania'));
const kwhIdx = h.findIndex(s => isBatteryHeader(s));
const fuelIdx = h.findIndex((s, idx) => idx !== kwhIdx && !isBatteryHeader(s) && isFuelHeader(s));
const distIdx = h.findIndex((s, idx) => {
if (idx === fuelIdx || idx === kwhIdx || isFuelHeader(s) || isBatteryHeader(s) || isOdometerHeader(s)) return false;
return s.includes('distance') || s.includes('dystans') || s.includes('trip length');
});
const fromIdx = h.findIndex(s => s.includes('start address') || s.includes('adres początkowy') || s.includes('adres poczatkowy') || s === 'wyjazd' || s === 'from');
const toIdx = h.findIndex(s => s.includes('end address') || s.includes('adres końcowy') || s.includes('adres koncowy') || s === 'cel' || s === 'to');
const startOdoIdx = h.findIndex(s => isOdometerHeader(s) && (s.includes('start') || s.includes('pocz')));
const endOdoIdx = h.findIndex(s => isOdometerHeader(s) && (s.includes('end') || s.includes('końc') || s.includes('konc')));
const catIdx = h.findIndex(s => s.includes('category') || s.includes('kategoria') || s === 'type');
const fuelColHdr = fuelIdx >= 0 ? h[fuelIdx] : '';
const fuelIsLiters = fuelIdx >= 0
&& (fuelColHdr.includes('litre') || fuelColHdr.includes('liter') || fuelColHdr.includes('litr') || /\(l\)/.test(fuelColHdr))
&& !fuelColHdr.includes('l/100')
&& !fuelColHdr.includes('mpg');
const hasVolvoSignature = kwhIdx >= 0 || startOdoIdx >= 0 || endOdoIdx >= 0 || (startedIdx >= 0 && stoppedIdx >= 0 && (durIdx >= 0 || fuelIsLiters));
return {
brand: 'volvo',
started: startedIdx,
stopped: stoppedIdx,
duration: durIdx,
dist: distIdx,
fromAddr: fromIdx,
toAddr: toIdx,
startOdo: startOdoIdx,
endOdo: endOdoIdx,
fuel: fuelIdx,
fuelIsLiters,
kwh: kwhIdx,
cat: catIdx,
detected: hasVolvoSignature && startedIdx >= 0 && distIdx >= 0
};
}
function detectFormat(headerCells) {
const volvo = detectVolvoColumns(headerCells);
if (volvo.detected) return 'volvo';
return 'toyota';
}
function parseVolvoCSV(rawText, fileName) {
const { parseDate, parseAddress } = NS.utils;
const cleanText = String(rawText || '').replace(/^\uFEFF/, '');
const firstLineEnd = cleanText.search(/\r?\n/);
const headerSample = firstLineEnd >= 0 ? cleanText.slice(0, firstLineEnd) : cleanText;
if (!headerSample.trim()) {
return { brand: 'volvo', trips: [], totalRows: 0, badDateRows: 0, colsDetected: false };
}
const delimiter = detectDelimiter(headerSample);
const records = parseCSVRecords(cleanText, delimiter);
if (records.length < 2) {
return { brand: 'volvo', trips: [], totalRows: 0, badDateRows: 0, colsDetected: false };
}
const cols = detectVolvoColumns(records[0]);
const dataRows = records.slice(1);
let badDateRows = 0;
const trips = [];
for (let i = 0; i < dataRows.length; i++) {
const cells = dataRows[i];
if (cells.length < 4) continue;
const fromIso = (cells[cols.started] || '').trim();
const fromTime = parseDate(fromIso);
if (!fromTime) {
badDateRows++;
continue;
}
const toTimeRaw = cols.stopped >= 0 ? parseDate(cells[cols.stopped]) : null;
const durMsFallback = cols.duration >= 0 ? parseDurationMs(cells[cols.duration]) : 0;
const fromMs = fromTime.getTime();
const toMs = toTimeRaw ? toTimeRaw.getTime() : (durMsFallback > 0 ? fromMs + durMsFallback : fromMs);
const toTime = toTimeRaw || new Date(toMs);
const dms = Math.max(0, toMs - fromMs);
const distParsed = parseUnitNum(cells[cols.dist]);
const dist = distParsed.value;
if (Number.isNaN(dist) || dist < 0) continue;
const fuelParsed = cols.fuel >= 0 ? parseUnitNum(cells[cols.fuel]) : { value: NaN, decimals: -1 };
const hasFuel = !Number.isNaN(fuelParsed.value) && fuelParsed.value >= 0;
let fuelLiters = NaN;
let fuel = NaN;
if (hasFuel) {
if (cols.fuelIsLiters) {
fuelLiters = fuelParsed.value;
fuel = dist > 0 ? (fuelLiters / dist) * 100 : 0;
} else {
fuel = fuelParsed.value;
fuelLiters = dist > 0 ? (dist * fuel) / 100 : 0;
}
}
const kwhParsed = cols.kwh >= 0 ? parseUnitNum(cells[cols.kwh]) : { value: NaN, decimals: -1 };
const hasKwh = !Number.isNaN(kwhParsed.value) && kwhParsed.value >= 0;
const kwh = hasKwh ? kwhParsed.value : NaN;
const kwhPer100 = hasKwh && dist > 0 ? (kwh / dist) * 100 : NaN;
const startOdoParsed = cols.startOdo >= 0 ? parseUnitNum(cells[cols.startOdo]) : { value: NaN };
const endOdoParsed = cols.endOdo >= 0 ? parseUnitNum(cells[cols.endOdo]) : { value: NaN };
const startOdo = !Number.isNaN(startOdoParsed.value) && startOdoParsed.value >= 0 ? startOdoParsed.value : null;
const endOdo = !Number.isNaN(endOdoParsed.value) && endOdoParsed.value >= 0 ? endOdoParsed.value : null;
const fromAddr = cols.fromAddr >= 0 ? (cells[cols.fromAddr] || '').trim() : '';
const toAddr = cols.toAddr >= 0 ? (cells[cols.toAddr] || '').trim() : '';
const fromParsed = parseAddress(fromAddr);
const toParsed = parseAddress(toAddr);
const mins = dms / 60000;
const avgSpd = mins > 0 && dist > 0 ? (dist / mins) * 60 : 0;
const isEvZero = hasFuel && fuelLiters === 0;
const rawCat = cols.cat >= 0 ? (cells[cols.cat] || '').trim() : '';
const cat = rawCat || (hasKwh ? (isEvZero ? 'EV' : 'PHEV') : 'Prywatne');
trips.push({
id: `${fromMs}_${toMs}`,
brand: 'volvo',
fromIso,
fromAddr,
toAddr,
fromParsed,
toParsed,
fromTime,
fromMs,
toTime,
toMs,
dist,
distDec: distParsed.decimals,
fuel,
fuelDec: hasFuel ? (cols.fuelIsLiters ? Math.max(fuelParsed.decimals, 2) : fuelParsed.decimals) : -1,
hasFuel,
fuelLiters,
isEvZero,
hasKwh,
kwh,
kwhDec: kwhParsed.decimals,
kwhPer100,
startOdo,
endOdo,
dms,
avgSpd,
cat,
sourceFile: fileName || 'CSV'
});
}
return {
brand: 'volvo',
trips,
totalRows: dataRows.length,
badDateRows,
colsDetected: cols.detected
};
}
function parseCSV(rawText, fileName) {
const cleanText = String(rawText || '').replace(/^\uFEFF/, '');
const firstLineEnd = cleanText.search(/\r?\n/);
const headerSample = firstLineEnd >= 0 ? cleanText.slice(0, firstLineEnd) : cleanText;
if (!headerSample.trim()) {
return { brand: 'unknown', trips: [], totalRows: 0, badDateRows: 0, colsDetected: false };
}
const delimiter = detectDelimiter(headerSample);
const records = parseCSVRecords(headerSample, delimiter);
const headerCells = records.length ? records[0] : [];
const format = detectFormat(headerCells);
if (format === 'volvo') {
return parseVolvoCSV(rawText, fileName);
}
return parseToyotaCSV(rawText, fileName);
}
function isDateHeader(col) {
return (
col === '' ||
col.includes('data') ||
col.includes('date') ||
col.includes('time') ||
col.includes('start') ||
col.includes('departure') ||
col.includes('arrival') ||
col.includes('wyjazd') ||
col.includes('przyjazd')
);
}
function detectToyotaColumns(headerCells) {
const h = headerCells.map(s => s.trim().toLowerCase());
const fromIdx = h.findIndex(s => s === 'wyjazd' || s === 'from' || s === 'start' || s === 'departure' || s === 'start address');
const toIdx = h.findIndex(s => s === 'cel' || s === 'to' || s === 'end' || s === 'destination' || s === 'arrival' || s === 'end address');
const fuelIdx = h.findIndex(s => isFuelHeader(s));
const distIdx = h.findIndex((s, idx) => {
if (idx === fuelIdx || isFuelHeader(s)) return false;
return s.includes('dystans') || s.includes('distance') || s.includes('trip length') || s.includes('(km)') || s.includes('(mi)');
});
const catIdx = h.findIndex(s => s.includes('kategoria') || s.includes('category') || s.includes('trip type') || s === 'type');
const pickTimeIdx = (baseIdx, fallbackIdx) => {
if (baseIdx >= 0 && baseIdx + 1 < h.length && baseIdx + 1 !== toIdx && baseIdx + 1 !== distIdx && baseIdx + 1 !== fuelIdx && isDateHeader(h[baseIdx + 1])) {
return baseIdx + 1;
}
return fallbackIdx;
};
const fromTimeIdx = pickTimeIdx(fromIdx, 1);
const toTimeIdx = pickTimeIdx(toIdx, 3);
return {
brand: 'toyota',
fromAddr: fromIdx >= 0 ? fromIdx : 0,
fromTime: fromTimeIdx,
toAddr: toIdx >= 0 ? toIdx : 2,
toTime: toTimeIdx,
dist: distIdx >= 0 ? distIdx : 4,
fuel: fuelIdx >= 0 ? fuelIdx : 5,
cat: catIdx >= 0 ? catIdx : 6,
detected: fromIdx >= 0 && distIdx >= 0
};
}
function parseToyotaCSV(rawText, fileName) {
const { parseNum, countDecimals, parseDate, parseAddress } = NS.utils;
const cleanText = String(rawText || '').replace(/^\uFEFF/, '');
const firstLineEnd = cleanText.search(/\r?\n/);
const headerSample = firstLineEnd >= 0 ? cleanText.slice(0, firstLineEnd) : cleanText;
if (!headerSample.trim()) {
return {
brand: 'toyota',
trips: [],
totalRows: 0,
badDateRows: 0,
colsDetected: false
};
}
const delimiter = detectDelimiter(headerSample);
const records = parseCSVRecords(cleanText, delimiter);
if (records.length < 2) {
return {
brand: 'toyota',
trips: [],
totalRows: 0,
badDateRows: 0,
colsDetected: false
};
}
const headerCells = records[0];
const cols = detectToyotaColumns(headerCells);
const dataRows = records.slice(1);
let badDateRows = 0;
const trips = [];
for (let i = 0; i < dataRows.length; i++) {
const cells = dataRows[i];
if (cells.length < 4) continue;
const fromAddr = (cells[cols.fromAddr] || '').trim();
const fromIso = (cells[cols.fromTime] || '').trim();
const fromTime = parseDate(fromIso);
const toAddr = (cells[cols.toAddr] || '').trim();
const toTime = parseDate(cells[cols.toTime]);
if (!fromTime) {
badDateRows++;
continue;
}
const rawDistStr = cells[cols.dist] ?? '';
const rawFuelStr = cells[cols.fuel] ?? '';
const dist = parseNum(rawDistStr);
if (Number.isNaN(dist) || dist < 0) continue;
const parsedFuel = parseNum(rawFuelStr);
const fuel = !Number.isNaN(parsedFuel) && parsedFuel >= 0 ? parsedFuel : NaN;
const distDec = countDecimals(rawDistStr);
const fuelDec = Number.isNaN(fuel) ? -1 : countDecimals(rawFuelStr);
const fromMs = fromTime.getTime();
const toMs = toTime ? toTime.getTime() : fromMs;
const dms = Math.max(0, toMs - fromMs);
const mins = dms / 60000;
const avgSpd = mins > 0 && dist > 0 ? (dist / mins) * 60 : 0;
const hasFuel = !Number.isNaN(fuel) && fuel >= 0;
const fuelLiters = hasFuel ? (dist > 0 ? (dist * fuel) / 100 : 0) : NaN;
const isEvZero = hasFuel && fuel === 0;
const cat = cols.cat >= 0 ? (cells[cols.cat] || '').trim() || 'Prywatne' : 'Prywatne';
const fromParsed = parseAddress(fromAddr);
const toParsed = parseAddress(toAddr);
trips.push({
id: `${fromMs}_${toMs}`,
brand: 'toyota',
fromIso,
fromAddr,
toAddr,
fromParsed,
toParsed,
fromTime,
fromMs,
toTime: toTime || fromTime,
toMs,
dist,
distDec,
fuel,
fuelDec,
hasFuel,
fuelLiters,
isEvZero,
dms,
avgSpd,
cat,
sourceFile: fileName || 'CSV'
});
}
return {
brand: 'toyota',
trips,
totalRows: dataRows.length,
badDateRows,
colsDetected: cols.detected
};
}
NS.csvParser = {
splitCSVLine,
parseCSVRecords,
detectDelimiter,
detectToyotaColumns,
parseToyotaCSV,
detectVolvoColumns,
parseVolvoCSV,
detectFormat,
parseUnitNum,
parseDurationMs,
parseCSV
};
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
const PROFILES_KEY = 'myautostats_csv_profiles';
const MAX_PROFILES = 25;
const MI_TO_KM = 1.609344;
const UK_MPG_FACTOR = 282.4809363;
const US_MPG_FACTOR = 235.2145833;
const US_GAL_L = 3.785411784;
const UK_GAL_L = 4.54609;
let memProfiles = {};
function storageGet() {
try {
if (typeof localStorage === 'undefined' || !localStorage) return memProfiles;
const raw = localStorage.getItem(PROFILES_KEY);
if (!raw) return {};
const parsed = JSON.parse(raw);
return parsed && typeof parsed === 'object' ? parsed : {};
} catch (_) {
return memProfiles;
}
}
function storageSet(obj) {
memProfiles = Object.assign({}, obj);
try {
if (typeof localStorage !== 'undefined' && localStorage) {
localStorage.setItem(PROFILES_KEY, JSON.stringify(memProfiles));
}
} catch (_) {}
}
function normalizeHeader(s) {
return String(s || '')
.replace(/^\uFEFF/, '')
.trim()
.toLowerCase()
.replace(/\s+/g, ' ');
}
function buildHeaderSignature(headerCells) {
const norm = (headerCells || []).map(normalizeHeader).filter(Boolean).slice().sort();
const joined = norm.join('|');
let h = 5381;
for (let i = 0; i < joined.length; i++) {
h = ((h << 5) + h) ^ joined.charCodeAt(i);
}
return `sig_${(h >>> 0).toString(36)}_${norm.length}`;
}
function getProfiles() {
return storageGet();
}
function saveProfile(headerCells, mapping, label) {
if (!headerCells || !headerCells.length || !mapping) return null;
const sig = buildHeaderSignature(headerCells);
const all = Object.assign({}, storageGet());
all[sig] = {
sig,
label: String(label || '').trim().slice(0, 60) || 'Custom CSV',
headerCount: headerCells.length,
savedAt: Date.now(),
mapping: sanitizeMapping(mapping)
};
const keys = Object.keys(all);
if (keys.length > MAX_PROFILES) {
keys.sort((a, b) => (all[a].savedAt || 0) - (all[b].savedAt || 0));
for (let i = 0; i < keys.length - MAX_PROFILES; i++) delete all[keys[i]];
}
storageSet(all);
return all[sig];
}
function findProfile(headerCells) {
if (!headerCells || !headerCells.length) return null;
const sig = buildHeaderSignature(headerCells);
const all = storageGet();
return all[sig] || null;
}
function deleteProfile(sig) {
const all = Object.assign({}, storageGet());
if (all[sig]) {
delete all[sig];
storageSet(all);
return true;
}
return false;
}
function sanitizeMapping(m) {
const idx = v => {
const n = Number(v);
return Number.isInteger(n) && n >= 0 ? n : -1;
};
const distUnit = m.distUnit === 'mi' ? 'mi' : 'km';
const validFuelModes = ['l100', 'liters', 'mpg_uk', 'mpg_us', 'gal_uk', 'gal_us'];
const fuelMode = validFuelModes.includes(m.fuelMode) ? m.fuelMode : 'l100';
return {
delimiter: m.delimiter === ',' || m.delimiter === '\t' || m.delimiter === ';' ? m.delimiter : ';',
fromTime: idx(m.fromTime),
toTime: idx(m.toTime),
duration: idx(m.duration),
dist: idx(m.dist),
distUnit,
fuel: idx(m.fuel),
fuelMode,
kwh: idx(m.kwh),
fromAddr: idx(m.fromAddr),
toAddr: idx(m.toAddr),
cat: idx(m.cat),
odometer: idx(m.odometer)
};
}
function detectBestDelimiter(sampleLine) {
const line = String(sampleLine || '').replace(/^\uFEFF/, '');
const counts = [
{ d: ';', n: (line.match(/;/g) || []).length },
{ d: ',', n: (line.match(/,/g) || []).length },
{ d: '\t', n: (line.match(/\t/g) || []).length }
];
counts.sort((a, b) => b.n - a.n);
return counts[0].n > 0 ? counts[0].d : ';';
}
function detectFuelMode(hdr) {
const s = normalizeHeader(hdr);
if (s.includes('mpg') && s.includes('us')) return 'mpg_us';
if (s.includes('mpg') && s.includes('uk')) return 'mpg_uk';
if (s.includes('mpg')) return 'mpg_us';
if (s.includes('gal') && s.includes('uk')) return 'gal_uk';
if (s.includes('gal')) return 'gal_us';
if (s.includes('l/100') || s.includes('l100') || s.includes('consumption') || s.includes('zużycie') || s.includes('zuzycie') || s.includes('avg') || s.includes('średn')) {
if (!s.includes('litre') && !s.includes('liter') && !s.includes('litr') && !/\(l\)/.test(s) && !s.includes('quantity') && !s.includes('volume')) {
return 'l100';
}
}
if (s.includes('litre') || s.includes('liter') || s.includes('litr') || s.includes('quantity') || s.includes('volume') || s.includes('ilość') || s.includes('ilosc') || /\(l\)/.test(s) || /\bl\b/.test(s)) {
return 'liters';
}
return 'l100';
}
function detectDistUnit(hdr) {
const s = normalizeHeader(hdr);
if (/\(mi\)|\[mi\]|\bmiles\b|\bmile\b|\smi$/.test(s)) return 'mi';
return 'km';
}
function guessMapping(headerCells, delimiter) {
const h = (headerCells || []).map(normalizeHeader);
const pick = (pred, exclude) => h.findIndex((s, i) => !(exclude && exclude.includes(i)) && pred(s));
const kwh = pick(s => s.includes('kwh') || s.includes('battery') || s.includes('bateri') || s.includes('akumulator') || s.includes('energi') || s.includes('electric'));
const fromTime = pick(s => (
s === 'started' || s.startsWith('started') || s.includes('start time') || s.includes('start date') ||
s.includes('data wyjazdu') || s.includes('data rozpoczęcia') || s.includes('data rozpoczecia') ||
s.includes('departure') || s.includes('timestamp') || s.includes('datetime') ||
s === 'date' || s === 'data' || s.includes('data ') || s.startsWith('date')
));
const toTime = pick(s => (
s === 'stopped' || s.startsWith('stopped') || s === 'end' || s.includes('end time') || s.includes('end date') ||
s.includes('data przyjazdu') || s.includes('data zakończenia') || s.includes('data zakonczenia') ||
s.includes('arrival') || s.includes('koniec') || s.includes('stop time')
), [fromTime]);
const duration = pick(s => s.includes('duration') || s.includes('czas trwania') || s.includes('elapsed') || s.includes('drive time'), [fromTime, toTime]);
const odometer = pick(s => s.includes('odometer') || s.includes('licznik') || s.includes('przebieg') || s === 'odo' || s.startsWith('odo ') || s.startsWith('odo('));
const fuel = pick(s => (
s.includes('fuel') || s.includes('paliw') || s.includes('l/100') || s.includes('mpg') ||
s.includes('consumption') || s.includes('zużycie') || s.includes('zuzycie') ||
s.includes('litres') || s.includes('liters') || s.includes('litr') ||
s.includes('volume') || s.includes('quantity') || s.includes('gallon')
), [kwh]);
const dist = pick(s => (
s.includes('distance') || s.includes('dystans') || s.includes('trip length') ||
s.includes('trip dist') || s.includes('driven') || s === 'km' || s === 'mi' || s === 'miles' ||
s.includes('distance (') || s.includes('(km)') || s.includes('(mi)') || s.includes('odległość') || s.includes('odleglosc')
), [fuel, kwh, odometer]);
const fromAddr = pick(s => (
s.includes('start address') || s.includes('start location') || s.includes('origin') ||
s.includes('adres pocz') || s === 'from' || s === 'wyjazd' || s.includes('miejsce wyjazdu') || s === 'city' || s === 'miasto'
), [fromTime, toTime]);
const toAddr = pick(s => (
s.includes('end address') || s.includes('end location') || s.includes('destination') ||
s.includes('adres końc') || s.includes('adres konc') || s === 'to' || s === 'cel' || s.includes('miejsce docelowe')
), [fromTime, toTime, fromAddr]);
const cat = pick(s => s.includes('category') || s.includes('kategoria') || s === 'type' || s === 'typ' || s.includes('purpose') || s.includes('tag') || s.includes('notes') || s.includes('uwagi'));
return sanitizeMapping({
delimiter: delimiter || ';',
fromTime,
toTime,
duration,
dist,
distUnit: dist >= 0 ? detectDistUnit(headerCells[dist]) : 'km',
fuel,
fuelMode: fuel >= 0 ? detectFuelMode(headerCells[fuel]) : 'l100',
kwh,
fromAddr,
toAddr,
cat,
odometer
});
}
function parseFlexDate(raw) {
if (!raw) return null;
const s = String(raw).trim().replace(/^["']|["']$/g, '');
if (!s) return null;
if (NS.utils && typeof NS.utils.parseDate === 'function') {
const iso = NS.utils.parseDate(s);
if (iso) return iso;
}
const mEu = s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})(?:[T\s]+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
if (mEu) {
const dd = Number(mEu[1]);
const mm = Number(mEu[2]);
const yyyy = Number(mEu[3]);
const hh = mEu[4] !== undefined ? Number(mEu[4]) : 12;
const mi = mEu[5] !== undefined ? Number(mEu[5]) : 0;
const ss = mEu[6] !== undefined ? Number(mEu[6]) : 0;
if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
const dt = new Date(yyyy, mm - 1, dd, hh, mi, ss);
if (!Number.isNaN(dt.getTime()) && dt.getMonth() === mm - 1 && dt.getDate() === dd) return dt;
}
}
const mIso = s.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})(?:[T\s]+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
if (mIso) {
const yyyy = Number(mIso[1]);
const mm = Number(mIso[2]);
const dd = Number(mIso[3]);
const hh = mIso[4] !== undefined ? Number(mIso[4]) : 12;
const mi = mIso[5] !== undefined ? Number(mIso[5]) : 0;
const ss = mIso[6] !== undefined ? Number(mIso[6]) : 0;
if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
const dt = new Date(yyyy, mm - 1, dd, hh, mi, ss);
if (!Number.isNaN(dt.getTime()) && dt.getMonth() === mm - 1 && dt.getDate() === dd) return dt;
}
}
return null;
}
function inspectCSV(rawText, overrideDelimiter) {
const cleanText = String(rawText || '').replace(/^\uFEFF/, '').trim();
if (!cleanText) {
return { delimiter: ';', headerCells: [], rows: [], previewRows: [], totalRows: 0, signature: '', guessed: sanitizeMapping({}), matchedProfile: null };
}
const nl = cleanText.search(/\r?\n/);
const firstLine = nl >= 0 ? cleanText.slice(0, nl) : cleanText;
const delimiter = overrideDelimiter || detectBestDelimiter(firstLine);
const records = NS.csvParser.parseCSVRecords(cleanText, delimiter);
const headerCells = (records[0] || []).map(c => String(c || '').trim());
const rows = records.slice(1);
const signature = buildHeaderSignature(headerCells);
const matchedProfile = findProfile(headerCells);
const guessed = guessMapping(headerCells, delimiter);
return {
delimiter,
headerCells,
rows,
previewRows: rows.slice(0, 5),
totalRows: rows.length,
signature,
guessed,
matchedProfile
};
}
function parseMappedCSV(rawText, rawMapping, fileName) {
const cleanText = String(rawText || '').replace(/^\uFEFF/, '').trim();
const mapping = sanitizeMapping(rawMapping || {});
if (!cleanText || mapping.fromTime < 0 || mapping.dist < 0) {
return { brand: 'custom', trips: [], totalRows: 0, badDateRows: 0, colsDetected: false };
}
const records = NS.csvParser.parseCSVRecords(cleanText, mapping.delimiter);
if (records.length < 2) {
return { brand: 'custom', trips: [], totalRows: 0, badDateRows: 0, colsDetected: false };
}
const dataRows = records.slice(1);
const parseUnitNum = NS.csvParser.parseUnitNum;
const parseDurationMs = NS.csvParser.parseDurationMs;
const parseAddress = NS.utils.parseAddress;
let badDateRows = 0;
const trips = [];
for (let i = 0; i < dataRows.length; i++) {
const cells = dataRows[i];
if (!cells || cells.length < 2) continue;
const fromIso = String(cells[mapping.fromTime] ?? '').trim();
const fromTime = parseFlexDate(fromIso);
if (!fromTime) {
badDateRows++;
continue;
}
const rawDistObj = parseUnitNum(cells[mapping.dist]);
if (Number.isNaN(rawDistObj.value) || rawDistObj.value < 0) continue;
const distKm = mapping.distUnit === 'mi' ? rawDistObj.value * MI_TO_KM : rawDistObj.value;
const distDec = rawDistObj.decimals;
const fromMs = fromTime.getTime();
const toRaw = mapping.toTime >= 0 ? String(cells[mapping.toTime] ?? '').trim() : '';
const toTime = toRaw ? parseFlexDate(toRaw) : null;
let dms = 0;
let finalToTime = fromTime;
if (toTime && toTime.getTime() >= fromMs) {
finalToTime = toTime;
dms = toTime.getTime() - fromMs;
} else if (mapping.duration >= 0) {
dms = parseDurationMs(cells[mapping.duration]);
finalToTime = new Date(fromMs + dms);
}
const toMs = finalToTime.getTime();
const mins = dms / 60000;
const avgSpd = mins > 0 && distKm > 0 ? (distKm / mins) * 60 : 0;
let fuel = NaN;
let fuelLiters = NaN;
let fuelDec = -1;
if (mapping.fuel >= 0) {
const fObj = parseUnitNum(cells[mapping.fuel]);
if (!Number.isNaN(fObj.value) && fObj.value >= 0) {
fuelDec = fObj.decimals;
const v = fObj.value;
if (mapping.fuelMode === 'l100') {
fuel = v;
fuelLiters = distKm > 0 ? (distKm * v) / 100 : 0;
} else if (mapping.fuelMode === 'liters') {
fuelLiters = v;
fuel = distKm > 0 ? (v / distKm) * 100 : NaN;
} else if (mapping.fuelMode === 'mpg_uk') {
fuel = v > 0 ? UK_MPG_FACTOR / v : NaN;
fuelLiters = !Number.isNaN(fuel) && distKm > 0 ? (distKm * fuel) / 100 : 0;
} else if (mapping.fuelMode === 'mpg_us') {
fuel = v > 0 ? US_MPG_FACTOR / v : NaN;
fuelLiters = !Number.isNaN(fuel) && distKm > 0 ? (distKm * fuel) / 100 : 0;
} else if (mapping.fuelMode === 'gal_us') {
fuelLiters = v * US_GAL_L;
fuel = distKm > 0 ? (fuelLiters / distKm) * 100 : NaN;
} else if (mapping.fuelMode === 'gal_uk') {
fuelLiters = v * UK_GAL_L;
fuel = distKm > 0 ? (fuelLiters / distKm) * 100 : NaN;
}
}
}
const hasFuel = !Number.isNaN(fuel) && fuel >= 0;
let kwh = NaN;
let kwhDec = -1;
let hasKwh = false;
let kwhPer100 = NaN;
if (mapping.kwh >= 0) {
const kObj = parseUnitNum(cells[mapping.kwh]);
if (!Number.isNaN(kObj.value) && kObj.value >= 0) {
kwh = kObj.value;
kwhDec = kObj.decimals;
hasKwh = true;
kwhPer100 = distKm > 0 ? (kwh / distKm) * 100 : NaN;
}
}
let endOdo = null;
if (mapping.odometer >= 0) {
const oObj = parseUnitNum(cells[mapping.odometer]);
if (!Number.isNaN(oObj.value) && oObj.value >= 0) {
endOdo = mapping.distUnit === 'mi' ? oObj.value * MI_TO_KM : oObj.value;
}
}
const fromAddr = mapping.fromAddr >= 0 ? String(cells[mapping.fromAddr] ?? '').trim() : '';
const toAddr = mapping.toAddr >= 0 ? String(cells[mapping.toAddr] ?? '').trim() : '';
const cat = mapping.cat >= 0 ? (String(cells[mapping.cat] ?? '').trim() || 'Prywatne') : 'Prywatne';
const isEvZero = (hasFuel && fuel === 0) || (!hasFuel && hasKwh && kwh > 0);
trips.push({
id: `${fromMs}_${toMs}_${i}`,
brand: 'custom',
fromIso: fromTime.toISOString(),
fromAddr,
toAddr,
fromParsed: parseAddress(fromAddr),
toParsed: parseAddress(toAddr),
fromTime,
fromMs,
toTime: finalToTime,
toMs,
dist: distKm,
distDec,
fuel,
fuelDec,
hasFuel,
fuelLiters,
isEvZero,
kwh,
kwhDec,
hasKwh,
kwhPer100,
endOdo,
dms,
avgSpd,
cat,
sourceFile: fileName || 'CSV'
});
}
return {
brand: 'custom',
trips,
totalRows: dataRows.length,
badDateRows,
colsDetected: trips.length > 0
};
}
NS.csvMapper = {
PROFILES_KEY,
buildHeaderSignature,
getProfiles,
saveProfile,
findProfile,
deleteProfile,
detectBestDelimiter,
guessMapping,
parseFlexDate,
inspectCSV,
parseMappedCSV,
sanitizeMapping
};
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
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
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
function tripPrecisionScore(t) {
let score = 0;
if (t.distDec >= 0) score += t.distDec * 10;
if (t.fuelDec >= 0) score += t.fuelDec * 10;
if (t.hasFuel) score += 6;
if (t.hasKwh) score += 4;
if (t.endOdo > 0) score += 1;
if (t.fromParsed && t.fromParsed.street) score += 2;
if (t.toParsed && t.toParsed.street) score += 2;
return score;
}
function compareTripTieBreak(a, b) {
if (a.dist !== b.dist) return a.dist - b.dist;
const fA = a.hasFuel ? a.fuel : -1;
const fB = b.hasFuel ? b.fuel : -1;
if (fA !== fB) return fA - fB;
const addrA = `${a.fromAddr || ''}|${a.toAddr || ''}`;
const addrB = `${b.fromAddr || ''}|${b.toAddr || ''}`;
return addrA < addrB ? -1 : (addrA > addrB ? 1 : 0);
}
function pickBetterTrip(existing, candidate) {
const scoreA = tripPrecisionScore(existing);
const scoreB = tripPrecisionScore(candidate);
let best;
let other;
if (scoreB > scoreA) {
best = candidate;
other = existing;
} else if (scoreB < scoreA) {
best = existing;
other = candidate;
} else {
const tb = compareTripTieBreak(candidate, existing);
best = tb > 0 ? candidate : existing;
other = best === candidate ? existing : candidate;
}
const mergedSources = new Set([
...(existing.sourceFiles || [existing.sourceFile]),
...(candidate.sourceFiles || [candidate.sourceFile])
]);
const clone = Object.assign({}, best);
if (!clone.hasFuel && other.hasFuel) {
clone.fuel = other.fuel;
clone.fuelDec = other.fuelDec;
clone.hasFuel = other.hasFuel;
clone.fuelLiters = clone.dist > 0 ? (clone.dist * other.fuel) / 100 : 0;
clone.isEvZero = other.isEvZero;
}
if (!clone.hasKwh && other.hasKwh) {
clone.kwh = other.kwh;
clone.kwhDec = other.kwhDec;
clone.hasKwh = other.hasKwh;
clone.kwhPer100 = clone.dist > 0 ? (other.kwh / clone.dist) * 100 : NaN;
}
if (clone.startOdo == null && other.startOdo != null) clone.startOdo = other.startOdo;
if (clone.endOdo == null && other.endOdo != null) clone.endOdo = other.endOdo;
clone.sourceFiles = Array.from(mergedSources);
clone.sourceFile = clone.sourceFiles.join(', ');
clone.hadDuplicate = true;
clone.precisionUpgraded = scoreB !== scoreA;
return clone;
}
function dedupKey(t) {
if (typeof t.fromMs === 'number' && Number.isFinite(t.fromMs)) {
return String(t.fromMs);
}
return t.fromIso || t.id;
}
function mergeFileRecords(fileRecords) {
const byId = new Map();
let totalRawRows = 0;
let duplicateCount = 0;
let precisionUpgrades = 0;
const perFileStats = [];
for (const file of fileRecords) {
const trips = file.trips || [];
totalRawRows += trips.length;
let fileNew = 0;
let fileDup = 0;
for (const t of trips) {
const key = dedupKey(t);
if (!byId.has(key)) {
const copy = Object.assign({}, t, {
sourceFiles: [file.name],
sourceFile: file.name,
hadDuplicate: false,
precisionUpgraded: false
});
byId.set(key, copy);
fileNew++;
} else {
duplicateCount++;
fileDup++;
const prev = byId.get(key);
const merged = pickBetterTrip(prev, Object.assign({}, t, { sourceFile: file.name }));
if (merged.precisionUpgraded) precisionUpgrades++;
byId.set(key, merged);
}
}
const sorted = [...trips].sort((a, b) => a.fromMs - b.fromMs);
perFileStats.push({
id: file.id,
name: file.name,
rawCount: trips.length,
newContributed: fileNew,
overlapCount: fileDup,
minMs: sorted.length ? sorted[0].fromMs : null,
maxMs: sorted.length ? sorted[sorted.length - 1].fromMs : null
});
}
const mergedTrips = Array.from(byId.values()).sort((a, b) => b.fromMs - a.fromMs);
return {
trips: mergedTrips,
summary: {
fileCount: fileRecords.length,
totalRawRows,
uniqueCount: mergedTrips.length,
duplicateCount,
precisionUpgrades,
perFileStats
}
};
}
function sameFuelValues(a, b) {
if (!a.hasFuel && !b.hasFuel) return true;
if (a.hasFuel !== b.hasFuel) return false;
return Math.abs(a.fuel - b.fuel) < 0.001;
}
function compareFiles(tripsA, tripsB, nameA, nameB) {
const mapA = new Map();
const mapB = new Map();
for (const t of tripsA) mapA.set(dedupKey(t), t);
for (const t of tripsB) mapB.set(dedupKey(t), t);
const onlyInA = [];
const onlyInB = [];
const inBoth = [];
const exactSame = [];
const roundingDiffs = [];
const addressDiffs = [];
const valueConflicts = [];
for (const [id, a] of mapA.entries()) {
if (!mapB.has(id)) {
onlyInA.push(a);
continue;
}
const b = mapB.get(id);
const distDelta = Math.abs(a.dist - b.dist);
const fuelDelta = a.hasFuel && b.hasFuel ? Math.abs(a.fuel - b.fuel) : (a.hasFuel === b.hasFuel ? 0 : null);
const addrSame = a.fromAddr === b.fromAddr && a.toAddr === b.toAddr;
const distExact = distDelta < 0.001;
const fuelExact = sameFuelValues(a, b);
const pair = { a, b, distDelta, fuelDelta, addrSame };
inBoth.push(pair);
if (addrSame && distExact && fuelExact) {
exactSame.push(pair);
} else {
if (!addrSame) addressDiffs.push(pair);
const isRoundingOnly =
distDelta <= 0.15 &&
(
(fuelDelta !== null && fuelDelta <= 0.25) ||
(a.dist <= 0.3 && ((a.isEvZero && !b.hasFuel) || (b.isEvZero && !a.hasFuel)))
);
if (!distExact || !fuelExact) {
if (isRoundingOnly) {
roundingDiffs.push(pair);
} else {
valueConflicts.push(pair);
}
}
}
}
for (const [id, b] of mapB.entries()) {
if (!mapA.has(id)) {
onlyInB.push(b);
}
}
const totalA = mapA.size;
const totalB = mapB.size;
const commonCount = inBoth.length;
const coverageAtoB = totalA > 0 ? (commonCount / totalA) * 100 : 0;
const coverageBtoA = totalB > 0 ? (commonCount / totalB) * 100 : 0;
let relation = 'disjoint';
if (commonCount === 0) relation = 'disjoint';
else if (onlyInA.length === 0 && onlyInB.length === 0) relation = 'identical_set';
else if (onlyInA.length === 0 && onlyInB.length > 0) relation = 'a_subset_of_b';
else if (onlyInB.length === 0 && onlyInA.length > 0) relation = 'b_subset_of_a';
else relation = 'partial_overlap';
const span = list => {
if (!list.length) return null;
const sorted = [...list].sort((x, y) => x.fromMs - y.fromMs);
return { minMs: sorted[0].fromMs, maxMs: sorted[sorted.length - 1].fromMs };
};
return {
nameA: nameA || 'Plik A',
nameB: nameB || 'Plik B',
totalA,
totalB,
spanA: span(tripsA),
spanB: span(tripsB),
commonCount,
onlyInA: onlyInA.sort((x, y) => y.fromMs - x.fromMs),
onlyInB: onlyInB.sort((x, y) => y.fromMs - x.fromMs),
inBoth,
exactSame,
roundingDiffs,
addressDiffs,
valueConflicts,
coverageAtoB,
coverageBtoA,
relation
};
}
NS.merge = {
tripPrecisionScore,
mergeFileRecords,
compareFiles
};
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
function isSameStopArea(addrA, addrB) {
if (!addrA || !addrB) return true;
if (addrA.raw && addrB.raw && addrA.raw === addrB.raw) return true;
const sbA = (addrA.streetBase || '').toLowerCase();
const sbB = (addrB.streetBase || '').toLowerCase();
if (addrA.postalCode && addrB.postalCode && addrA.postalCode === addrB.postalCode) {
return !sbA || !sbB || sbA === sbB;
}
const cityA = (addrA.city || '').toLowerCase();
const cityB = (addrB.city || '').toLowerCase();
if (cityA && cityB && cityA !== '?' && cityA === cityB) {
if (!sbA || !sbB) return true;
if (sbA === sbB) return true;
return false;
}
return false;
}
function buildStitchedTrip(segments) {
if (segments.length === 1) {
const seg = segments[0];
return Object.assign({}, seg, {
segments: [seg],
segmentCount: 1,
stopMs: 0,
totalElapsedMs: seg.dms,
isStitched: false
});
}
const first = segments[0];
const last = segments[segments.length - 1];
let totalDist = 0;
let totalDriveMs = 0;
let totalLiters = 0;
let fuelCoveredDist = 0;
let missingFuelDist = 0;
let hasAnyFuel = false;
let allEvZero = true;
let totalKwh = 0;
let kwhCoveredDist = 0;
let hasAnyKwh = false;
let prevToMs = -Infinity;
const sources = new Set();
for (const seg of segments) {
totalDist += seg.dist;
const segStart = seg.fromMs;
const segEnd = seg.toMs;
if (segEnd > segStart) {
const overlapMs = prevToMs > segStart ? Math.min(prevToMs, segEnd) - segStart : 0;
totalDriveMs += Math.max(0, (segEnd - segStart) - overlapMs);
if (segEnd > prevToMs) prevToMs = segEnd;
} else {
totalDriveMs += Math.max(0, seg.dms || 0);
}
if (seg.sourceFiles) seg.sourceFiles.forEach(s => sources.add(s));
else if (seg.sourceFile) sources.add(seg.sourceFile);
if (seg.hasFuel && seg.dist > 0) {
hasAnyFuel = true;
fuelCoveredDist += seg.dist;
totalLiters += seg.fuelLiters;
if (!seg.isEvZero) allEvZero = false;
} else if (seg.hasFuel && !seg.isEvZero) {
allEvZero = false;
} else if (!seg.hasFuel && seg.dist > 0) {
missingFuelDist += seg.dist;
}
if (seg.hasKwh && seg.dist > 0) {
hasAnyKwh = true;
kwhCoveredDist += seg.dist;
totalKwh += seg.kwh;
}
}
const totalElapsedMs = Math.max(totalDriveMs, last.toMs - first.fromMs);
const stopMs = Math.max(0, totalElapsedMs - totalDriveMs);
const isFakeEvWithMissing = allEvZero && totalLiters === 0 && missingFuelDist > 0;
const effectiveHasFuel = hasAnyFuel && fuelCoveredDist > 0 && !isFakeEvWithMissing;
const weightedFuel = effectiveHasFuel ? (totalLiters / fuelCoveredDist) * 100 : NaN;
const effectiveHasKwh = hasAnyKwh && kwhCoveredDist > 0;
const weightedKwh = effectiveHasKwh ? (totalKwh / kwhCoveredDist) * 100 : NaN;
const mins = totalDriveMs / 60000;
const avgSpd = mins > 0 && totalDist > 0 ? (totalDist / mins) * 60 : 0;
return {
id: `${first.fromMs}_${last.toMs}_stitched_${segments.length}`,
brand: first.brand || 'toyota',
fromAddr: first.fromAddr,
toAddr: last.toAddr,
fromParsed: first.fromParsed,
toParsed: last.toParsed,
fromTime: first.fromTime,
fromMs: first.fromMs,
toTime: last.toTime,
toMs: last.toMs,
dist: totalDist,
distDec: 2,
fuel: weightedFuel,
fuelDec: 2,
hasFuel: effectiveHasFuel,
fuelLiters: effectiveHasFuel ? totalLiters : NaN,
fuelCoveredDist: effectiveHasFuel ? fuelCoveredDist : 0,
isEvZero: effectiveHasFuel && allEvZero && totalLiters === 0 && missingFuelDist === 0,
hasKwh: effectiveHasKwh,
kwh: effectiveHasKwh ? totalKwh : NaN,
kwhCoveredDist: effectiveHasKwh ? kwhCoveredDist : 0,
kwhPer100: weightedKwh,
startOdo: first.startOdo != null ? first.startOdo : null,
endOdo: last.endOdo != null ? last.endOdo : null,
dms: totalDriveMs,
stopMs,
totalElapsedMs,
avgSpd,
cat: first.cat,
sourceFile: Array.from(sources).join(', '),
sourceFiles: Array.from(sources),
segments: [...segments],
segmentCount: segments.length,
isStitched: true
};
}
function stitchTrips(rawTrips, options) {
const opts = Object.assign(
{ enabled: false, maxGapMinutes: 10, requireSameArea: true },
options || {}
);
if (!rawTrips || !rawTrips.length) {
return {
trips: [],
stats: { rawCount: 0, outputCount: 0, stitchedGroups: 0, mergedSegments: 0 }
};
}
const sortedAsc = [...rawTrips].sort((a, b) => a.fromMs - b.fromMs);
if (!opts.enabled) {
const unwrapped = sortedAsc.map(t => buildStitchedTrip([t])).reverse();
return {
trips: unwrapped,
stats: {
rawCount: rawTrips.length,
outputCount: unwrapped.length,
stitchedGroups: 0,
mergedSegments: 0
}
};
}
const maxGapMs = Math.max(1, opts.maxGapMinutes) * 60000;
const groups = [];
let currentGroup = [sortedAsc[0]];
for (let i = 1; i < sortedAsc.length; i++) {
const prev = currentGroup[currentGroup.length - 1];
const cur = sortedAsc[i];
const gapMs = cur.fromMs - prev.toMs;
const withinGap = gapMs >= -60000 && gapMs <= maxGapMs;
const areaOk = !opts.requireSameArea || isSameStopArea(prev.toParsed, cur.fromParsed);
if (withinGap && areaOk) {
currentGroup.push(cur);
} else {
groups.push(currentGroup);
currentGroup = [cur];
}
}
groups.push(currentGroup);
let stitchedGroups = 0;
let mergedSegments = 0;
const result = groups.map(grp => {
if (grp.length > 1) {
stitchedGroups++;
mergedSegments += grp.length;
}
return buildStitchedTrip(grp);
});
result.sort((a, b) => b.fromMs - a.fromMs);
return {
trips: result,
stats: {
rawCount: rawTrips.length,
outputCount: result.length,
stitchedGroups,
mergedSegments
}
};
}
NS.stitch = {
isSameStopArea,
stitchTrips
};
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
const LEN_BUCKETS = [
{ id: 'lt2', label: '< 2 km', test: d => d < 2 },
{ id: '2_5', label: '2–5 km', test: d => d >= 2 && d < 5 },
{ id: '5_15', label: '5–15 km', test: d => d >= 5 && d < 15 },
{ id: '15_50', label: '15–50 km', test: d => d >= 15 && d < 50 },
{ id: 'gt50', label: '> 50 km', test: d => d >= 50 }
];
const SPD_BUCKETS = [
{ id: 'lt20', label: '< 20 km/h', test: s => s > 0 && s < 20 },
{ id: '20_40', label: '20–40 km/h', test: s => s >= 20 && s < 40 },
{ id: '40_60', label: '40–60 km/h', test: s => s >= 40 && s < 60 },
{ id: '60_80', label: '60–80 km/h', test: s => s >= 60 && s < 80 },
{ id: 'gt80', label: '> 80 km/h', test: s => s >= 80 }
];
function makeSeasonAcc() {
return { count: 0, dist: 0, liters: 0, fuelDist: 0, shortCount: 0 };
}
function finalizeSeason(acc) {
return {
count: acc.count,
dist: acc.dist,
liters: acc.liters,
fuelDist: acc.fuelDist,
shortCount: acc.shortCount,
weightedFuel: acc.fuelDist > 0 ? (acc.liters / acc.fuelDist) * 100 : 0,
avgDist: acc.count > 0 ? acc.dist / acc.count : 0,
shortPct: acc.count > 0 ? (acc.shortCount / acc.count) * 100 : 0
};
}
function makeDirAcc() {
return { count: 0, dist: 0, liters: 0, fuelDist: 0, dms: 0 };
}
function finalizeDir(acc) {
return {
count: acc.count,
dist: acc.dist,
liters: acc.liters,
fuelDist: acc.fuelDist,
avgDist: acc.count > 0 ? acc.dist / acc.count : 0,
weightedFuel: acc.fuelDist > 0 ? (acc.liters / acc.fuelDist) * 100 : null
};
}
function buildCorridors(corridorsMap) {
return Object.values(corridorsMap)
.map(c => {
const ab = finalizeDir(c.ab);
const ba = finalizeDir(c.ba);
const totalCount = ab.count + ba.count;
const totalDist = ab.dist + ba.dist;
const totalLiters = ab.liters + ba.liters;
const totalFuelDist = ab.fuelDist + ba.fuelDist;
return {
labelA: c.labelA,
labelB: c.labelB,
isLoop: c.labelA === c.labelB,
totalCount,
totalDist,
weightedFuel: totalFuelDist > 0 ? (totalLiters / totalFuelDist) * 100 : null,
ab,
ba
};
})
.sort((a, b) => b.totalCount - a.totalCount || b.totalDist - a.totalDist)
.slice(0, 8);
}
function selectFuelExtremesPool(trips) {
const ge5 = trips.filter(t => t.hasFuel && t.fuel > 0 && t.dist >= 5.0);
if (ge5.length) return { pool: ge5, minDistThreshold: 5 };
const ge1 = trips.filter(t => t.hasFuel && t.fuel > 0 && t.dist >= 1.0);
if (ge1.length) return { pool: ge1, minDistThreshold: 1 };
const any = trips.filter(t => t.hasFuel && t.fuel > 0);
return { pool: any, minDistThreshold: 0 };
}
const CO2_KG_PER_LITER = {
petrol: 2.31,
diesel: 2.68,
lpg: 1.61
};
function getCo2Factor(fuelType) {
return CO2_KG_PER_LITER[fuelType] || CO2_KG_PER_LITER.petrol;
}
function applyFuelCorrection(trips, factor) {
const f = Number(factor);
if (!trips || !trips.length || !Number.isFinite(f) || f <= 0 || Math.abs(f - 1) < 0.0001) {
return trips || [];
}
return trips.map(t => {
if (!t || !t.hasFuel || !(t.fuel > 0)) return t;
const nextFuel = t.fuel * f;
const nextLiters = Number.isFinite(t.fuelLiters) ? t.fuelLiters * f : (t.dist > 0 ? (t.dist * nextFuel) / 100 : 0);
return Object.assign({}, t, {
fuel: nextFuel,
fuelLiters: nextLiters,
fuelCorrected: true
});
});
}
function computeStats(rawTrips, options) {
const opts = Object.assign({ addressMode: 'exact', fuelCorrectionFactor: 1, fuelType: 'petrol' }, options || {});
const corrFactor = Number.isFinite(Number(opts.fuelCorrectionFactor)) && Number(opts.fuelCorrectionFactor) > 0
? Number(opts.fuelCorrectionFactor)
: 1;
const trips = Math.abs(corrFactor - 1) >= 0.0001 ? applyFuelCorrection(rawTrips, corrFactor) : rawTrips;
const co2Factor = getCo2Factor(opts.fuelType);
const { placeLabel } = NS.utils;
if (!trips || !trips.length) {
return {
count: 0,
totalDist: 0,
totalDriveMs: 0,
avgDist: 0,
medianDist: 0,
maxDist: 0,
longGe50DistPct: 0,
weightedSpeed: 0,
weightedFuel: 0,
totalLiters: 0,
fuelCoveredDist: 0,
fuelCorrectionFactor: corrFactor,
co2Kg: 0,
co2PerKm: 0,
hasElectric: false,
totalKwh: 0,
kwhCoveredDist: 0,
weightedKwh: 0,
evOnlyTrips: 0,
odometerMin: null,
odometerMax: null,
brands: [],
minFuel: 0,
maxFuel: 0,
fuelMinDistThreshold: 5,
fuelTiers: {
eco: 0, mid: 0, high: 0,
ecoDist: 0, midDist: 0, highDist: 0, iceDist: 0
},
shortTripSplit: {
thresholdKm: 3,
lt3: { count: 0, dist: 0, liters: 0, fuelDist: 0, weightedFuel: null, pctTrips: 0 },
ge3: { count: 0, dist: 0, liters: 0, fuelDist: 0, weightedFuel: null, pctTrips: 0 }
},
monthly: [],
hours: Array.from({ length: 24 }, (_, h) => ({ hour: h, count: 0, dist: 0 })),
dow: Array.from({ length: 7 }, (_, d) => ({ dow: d, count: 0, dist: 0 })),
heatmap: Array.from({ length: 7 }, () => Array(24).fill(0)),
byDay: {},
activeDaysCount: 0,
lenBuckets: LEN_BUCKETS.map(b => ({ ...b, count: 0, dist: 0, liters: 0, fuelDist: 0, weightedFuel: 0 })),
spdBuckets: SPD_BUCKETS.map(b => ({ ...b, count: 0, dist: 0, liters: 0, fuelDist: 0, weightedFuel: 0 })),
seasonal: { warm: finalizeSeason(makeSeasonAcc()), cold: finalizeSeason(makeSeasonAcc()) },
corridors: [],
records: null,
minTime: null,
maxTime: null,
spanDays: 0
};
}
const sortedDesc = [...trips].sort((a, b) => b.fromMs - a.fromMs);
const minTime = sortedDesc[sortedDesc.length - 1].fromTime;
const maxTime = sortedDesc[0].fromTime;
const utcDayNum = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
const spanDays = Math.max(1, utcDayNum(maxTime) - utcDayNum(minTime) + 1);
let totalDist = 0;
let totalDriveMs = 0;
let maxDist = 0;
let longestTrip = sortedDesc[0];
let totalLiters = 0;
let fuelCoveredDist = 0;
let totalKwh = 0;
let kwhCoveredDist = 0;
let evOnlyTrips = 0;
let odometerMin = null;
let odometerMax = null;
const brandsSet = new Set();
let ecoCount = 0, midCount = 0, highCount = 0;
let ecoDist = 0, midDist = 0, highDist = 0;
const shortAcc = { count: 0, dist: 0, liters: 0, fuelDist: 0 };
const longAcc = { count: 0, dist: 0, liters: 0, fuelDist: 0 };
const monthlyMap = {};
const hours = Array.from({ length: 24 }, (_, h) => ({ hour: h, count: 0, dist: 0 }));
const dow = Array.from({ length: 7 }, (_, d) => ({ dow: d, count: 0, dist: 0 }));
const heatmap = Array.from({ length: 7 }, () => Array(24).fill(0));
const byDay = {};
const lenAcc = LEN_BUCKETS.map(b => ({ ...b, count: 0, dist: 0, liters: 0, fuelDist: 0, weightedFuel: 0 }));
const spdAcc = SPD_BUCKETS.map(b => ({ ...b, count: 0, dist: 0, liters: 0, fuelDist: 0, weightedFuel: 0 }));
const seasonAcc = { warm: makeSeasonAcc(), cold: makeSeasonAcc() };
const corridorsMap = {};
for (const t of sortedDesc) {
const driveMs = t.dms > 0 ? t.dms : 0;
const fDist = (t.fuelCoveredDist > 0) ? t.fuelCoveredDist : t.dist;
const validFuel = t.hasFuel && fDist > 0;
const kDist = (t.kwhCoveredDist > 0) ? t.kwhCoveredDist : t.dist;
const validKwh = t.hasKwh && kDist > 0;
if (t.brand) brandsSet.add(t.brand);
if (t.isEvZero) evOnlyTrips++;
if (typeof t.startOdo === 'number' && Number.isFinite(t.startOdo)) {
odometerMin = odometerMin === null ? t.startOdo : Math.min(odometerMin, t.startOdo);
}
if (typeof t.endOdo === 'number' && Number.isFinite(t.endOdo)) {
odometerMax = odometerMax === null ? t.endOdo : Math.max(odometerMax, t.endOdo);
}
totalDist += t.dist;
totalDriveMs += driveMs;
if (t.dist > maxDist) {
maxDist = t.dist;
longestTrip = t;
}
if (t.dist < 3) {
shortAcc.count++;
shortAcc.dist += t.dist;
if (validFuel) {
shortAcc.liters += t.fuelLiters;
shortAcc.fuelDist += fDist;
}
} else {
longAcc.count++;
longAcc.dist += t.dist;
if (validFuel) {
longAcc.liters += t.fuelLiters;
longAcc.fuelDist += fDist;
}
}
if (validFuel) {
fuelCoveredDist += fDist;
totalLiters += t.fuelLiters;
if (t.fuel >= 0) {
if (t.fuel < 5.5) {
ecoCount++;
ecoDist += fDist;
} else if (t.fuel <= 8.0) {
midCount++;
midDist += fDist;
} else {
highCount++;
highDist += fDist;
}
}
}
if (validKwh) {
kwhCoveredDist += kDist;
totalKwh += t.kwh;
}
const yr = t.fromTime.getFullYear();
const mo = t.fromTime.getMonth();
const mk = yr * 100 + mo;
if (!monthlyMap[mk]) {
monthlyMap[mk] = { key: mk, year: yr, month: mo, dist: 0, count: 0, liters: 0, fuelDist: 0, kwh: 0, kwhDist: 0, driveMs: 0 };
}
monthlyMap[mk].dist += t.dist;
monthlyMap[mk].count++;
monthlyMap[mk].driveMs += driveMs;
if (validFuel) {
monthlyMap[mk].liters += t.fuelLiters;
monthlyMap[mk].fuelDist += fDist;
}
if (validKwh) {
monthlyMap[mk].kwh += t.kwh;
monthlyMap[mk].kwhDist += kDist;
}
const sea = (mo >= 3 && mo <= 9) ? seasonAcc.warm : seasonAcc.cold;
sea.count++;
sea.dist += t.dist;
if (t.dist < 5) sea.shortCount++;
if (validFuel) {
sea.liters += t.fuelLiters;
sea.fuelDist += fDist;
}
const hr = t.fromTime.getHours();
const dw = t.fromTime.getDay();
hours[hr].count++;
hours[hr].dist += t.dist;
dow[dw].count++;
dow[dw].dist += t.dist;
heatmap[dw][hr]++;
const dk = `${yr}-${String(mo + 1).padStart(2, '0')}-${String(t.fromTime.getDate()).padStart(2, '0')}`;
if (!byDay[dk]) {
byDay[dk] = { key: dk, date: new Date(yr, mo, t.fromTime.getDate()), dist: 0, count: 0, liters: 0, fuelDist: 0, driveMs: 0 };
}
byDay[dk].dist += t.dist;
byDay[dk].count++;
byDay[dk].driveMs += driveMs;
if (validFuel) {
byDay[dk].liters += t.fuelLiters;
byDay[dk].fuelDist += fDist;
}
for (const b of lenAcc) {
if (b.test(t.dist)) {
b.count++;
b.dist += t.dist;
if (validFuel) {
b.liters += t.fuelLiters;
b.fuelDist += fDist;
}
break;
}
}
for (const b of spdAcc) {
if (b.test(t.avgSpd)) {
b.count++;
b.dist += t.dist;
if (validFuel) {
b.liters += t.fuelLiters;
b.fuelDist += fDist;
}
break;
}
}
const fromLbl = placeLabel(t, 'from', opts.addressMode);
const toLbl = placeLabel(t, 'to', opts.addressMode);
const forward = fromLbl <= toLbl;
const labelA = forward ? fromLbl : toLbl;
const labelB = forward ? toLbl : fromLbl;
const ck = `${labelA}|||${labelB}`;
if (!corridorsMap[ck]) {
corridorsMap[ck] = { labelA, labelB, ab: makeDirAcc(), ba: makeDirAcc() };
}
const dirTarget = forward ? corridorsMap[ck].ab : corridorsMap[ck].ba;
dirTarget.count++;
dirTarget.dist += t.dist;
dirTarget.dms += driveMs;
if (validFuel) {
dirTarget.liters += t.fuelLiters;
dirTarget.fuelDist += fDist;
}
}
const monthly = Object.values(monthlyMap)
.sort((a, b) => a.key - b.key)
.map(m => ({
...m,
weightedFuel: m.fuelDist > 0 ? (m.liters / m.fuelDist) * 100 : null,
weightedKwh: m.kwhDist > 0 ? (m.kwh / m.kwhDist) * 100 : null
}));
for (const b of lenAcc) {
b.weightedFuel = b.fuelDist > 0 ? (b.liters / b.fuelDist) * 100 : 0;
}
for (const b of spdAcc) {
b.weightedFuel = b.fuelDist > 0 ? (b.liters / b.fuelDist) * 100 : 0;
}
const { pool: fuelExtremesPool, minDistThreshold: fuelMinDistThreshold } = selectFuelExtremesPool(sortedDesc);
const mostEfficient = fuelExtremesPool.length
? fuelExtremesPool.reduce((a, b) => (b.fuel < a.fuel ? b : a), fuelExtremesPool[0])
: null;
const worstEff = fuelExtremesPool.length
? fuelExtremesPool.reduce((a, b) => (b.fuel > a.fuel ? b : a), fuelExtremesPool[0])
: null;
const minFuel = mostEfficient ? mostEfficient.fuel : 0;
const maxFuel = worstEff ? worstEff.fuel : 0;
const weightedFuel = fuelCoveredDist > 0 ? (totalLiters / fuelCoveredDist) * 100 : 0;
const weightedSpeed = totalDriveMs > 0 ? totalDist / (totalDriveMs / 3600000) : 0;
const sortedDists = sortedDesc.map(t => t.dist).sort((a, b) => a - b);
const midIdx = Math.floor(sortedDists.length / 2);
const medianDist = sortedDists.length % 2 === 1
? sortedDists[midIdx]
: (sortedDists[midIdx - 1] + sortedDists[midIdx]) / 2;
let longGe50Dist = 0;
for (let i = 0; i < sortedDesc.length; i++) {
if (sortedDesc[i].dist >= 50) longGe50Dist += sortedDesc[i].dist;
}
const longGe50DistPct = totalDist > 0 ? (longGe50Dist / totalDist) * 100 : 0;
const corridors = buildCorridors(corridorsMap);
const dayVals = Object.values(byDay);
const bestDay = dayVals.reduce((a, b) => (b.dist > a.dist ? b : a), dayVals[0]);
const busyDay = dayVals.reduce((a, b) => (b.count > a.count ? b : a), dayVals[0]);
const sortedDays = dayVals
.map(d => ({ date: d.date, dayNum: utcDayNum(d.date) }))
.sort((a, b) => a.dayNum - b.dayNum);
let bestStreak = 1;
let curStreak = 1;
let curStartIdx = 0;
let bestStartIdx = 0;
let bestEndIdx = 0;
for (let i = 1; i < sortedDays.length; i++) {
const diffDays = sortedDays[i].dayNum - sortedDays[i - 1].dayNum;
if (diffDays === 1) {
curStreak++;
} else if (diffDays > 1) {
curStreak = 1;
curStartIdx = i;
}
if (curStreak > bestStreak) {
bestStreak = curStreak;
bestStartIdx = curStartIdx;
bestEndIdx = i;
}
}
const bestStreakStart = sortedDays[bestStartIdx].date;
const bestStreakEnd = sortedDays[bestEndIdx].date;
const speedGe5 = sortedDesc.filter(t => t.dist >= 5 && t.avgSpd > 0 && t.avgSpd <= 250 && t.dms > 0);
const speedPool = speedGe5.length ? speedGe5 : sortedDesc.filter(t => t.dist >= 1 && t.avgSpd > 0 && t.avgSpd <= 250 && t.dms > 0);
const fastestTrip = speedPool.length
? speedPool.reduce((a, b) => (b.avgSpd > a.avgSpd ? b : a), speedPool[0])
: null;
const bestMonth = monthly.length
? monthly.reduce((a, b) => (b.dist > a.dist ? b : a), monthly[0])
: null;
return {
count: sortedDesc.length,
totalDist,
totalDriveMs,
avgDist: totalDist / sortedDesc.length,
medianDist,
maxDist,
longGe50DistPct,
weightedSpeed,
weightedFuel,
totalLiters,
fuelCoveredDist,
fuelCorrectionFactor: corrFactor,
co2Kg: totalLiters * co2Factor,
co2PerKm: fuelCoveredDist > 0 ? (totalLiters * co2Factor * 1000) / fuelCoveredDist : 0,
hasElectric: kwhCoveredDist > 0,
totalKwh,
kwhCoveredDist,
weightedKwh: kwhCoveredDist > 0 ? (totalKwh / kwhCoveredDist) * 100 : 0,
evOnlyTrips,
odometerMin,
odometerMax,
brands: Array.from(brandsSet),
minFuel,
maxFuel,
fuelMinDistThreshold,
fuelTiers: {
eco: ecoCount,
mid: midCount,
high: highCount,
ecoDist,
midDist,
highDist,
iceDist: ecoDist + midDist + highDist
},
shortTripSplit: {
thresholdKm: 3,
lt3: {
count: shortAcc.count,
dist: shortAcc.dist,
liters: shortAcc.liters,
fuelDist: shortAcc.fuelDist,
weightedFuel: shortAcc.fuelDist > 0 ? (shortAcc.liters / shortAcc.fuelDist) * 100 : null,
pctTrips: sortedDesc.length > 0 ? (shortAcc.count / sortedDesc.length) * 100 : 0
},
ge3: {
count: longAcc.count,
dist: longAcc.dist,
liters: longAcc.liters,
fuelDist: longAcc.fuelDist,
weightedFuel: longAcc.fuelDist > 0 ? (longAcc.liters / longAcc.fuelDist) * 100 : null,
pctTrips: sortedDesc.length > 0 ? (longAcc.count / sortedDesc.length) * 100 : 0
}
},
monthly,
hours,
dow,
heatmap,
byDay,
activeDaysCount: dayVals.length,
lenBuckets: lenAcc,
spdBuckets: spdAcc,
seasonal: {
warm: finalizeSeason(seasonAcc.warm),
cold: finalizeSeason(seasonAcc.cold)
},
corridors,
records: {
longestTrip,
bestDay,
busyDay,
bestStreak,
bestStreakStart,
bestStreakEnd,
mostEfficient,
worstEff,
fastestTrip,
bestMonth
},
minTime,
maxTime,
spanDays
};
}
function summarizeSubset(trips) {
let totalDist = 0;
let totalLiters = 0;
let fuelCoveredDist = 0;
let totalKwh = 0;
let kwhCoveredDist = 0;
let totalDriveMs = 0;
const list = trips || [];
for (let i = 0; i < list.length; i++) {
const t = list[i];
const fDist = (t.fuelCoveredDist > 0) ? t.fuelCoveredDist : t.dist;
const kDist = (t.kwhCoveredDist > 0) ? t.kwhCoveredDist : t.dist;
totalDist += t.dist;
if (t.hasFuel && fDist > 0) {
totalLiters += t.fuelLiters;
fuelCoveredDist += fDist;
}
if (t.hasKwh && kDist > 0) {
totalKwh += t.kwh;
kwhCoveredDist += kDist;
}
if (t.dms > 0) totalDriveMs += t.dms;
}
return {
count: list.length,
totalDist,
totalLiters,
fuelCoveredDist,
weightedFuel: fuelCoveredDist > 0 ? (totalLiters / fuelCoveredDist) * 100 : 0,
hasElectric: kwhCoveredDist > 0,
totalKwh,
kwhCoveredDist,
weightedKwh: kwhCoveredDist > 0 ? (totalKwh / kwhCoveredDist) * 100 : 0,
totalDriveMs
};
}
NS.stats = {
LEN_BUCKETS,
SPD_BUCKETS,
CO2_KG_PER_LITER,
getCo2Factor,
applyFuelCorrection,
computeStats,
summarizeSubset
};
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
const PL_CHAR_MAP = {
'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n',
'ó': 'o', 'ś': 's', 'ź': 'z', 'ż': 'z'
};
const STREET_PREFIX_TOKENS = new Set([
'ul', 'ulica', 'al', 'aleja', 'aleje', 'os', 'osiedle', 'pl', 'plac'
]);
function normalizeSearchText(str) {
return String(str || '')
.toLowerCase()
.replace(/[ąćęłńóśźż]/g, ch => PL_CHAR_MAP[ch] || ch)
.normalize('NFD')
.replace(/[\u0300-\u036f]/g, '')
.replace(/\./g, ' ')
.replace(/\s+/g, ' ')
.trim();
}
function tokenizeSearchQuery(query) {
const norm = normalizeSearchText(query);
if (!norm) return [];
const rawTokens = norm.split(/[\s,]+/).filter(Boolean);
if (rawTokens.length <= 1) return rawTokens;
const filtered = rawTokens.filter(tok => !STREET_PREFIX_TOKENS.has(tok));
return filtered.length ? filtered : rawTokens;
}
function escapeRegExp(str) {
return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
function isZipQueryToken(tok) {
return (
/^\d{2}-\d{0,3}$/.test(tok) ||
/^\d{5}$/.test(tok) ||
/^0\d{1,3}$/.test(tok)
);
}
function isHouseNumberToken(tok) {
return (
!isZipQueryToken(tok) &&
(/^\d{1,4}[a-z]?$/i.test(tok) || /^\d{1,4}\/\d{1,4}[a-z]?$/i.test(tok))
);
}
function tokenMatchesText(textNorm, tok) {
if (!textNorm || !tok) return false;
if (/^\d/.test(tok) || tok.length <= 2) {
return new RegExp('(?:^|[\\s,/.-])' + escapeRegExp(tok)).test(textNorm);
}
return textNorm.includes(tok);
}
function extractSideCandidates(parsed) {
if (!parsed) return [];
const out = [];
if (parsed.groupedLabel && parsed.groupedLabel !== '?') {
out.push({ label: parsed.groupedLabel, kind: parsed.streetBase ? 'street' : 'city' });
}
if (parsed.shortLabel && parsed.shortLabel !== '?' && parsed.shortLabel !== parsed.groupedLabel) {
out.push({ label: parsed.shortLabel, kind: 'address' });
}
if (parsed.city && parsed.city !== '?' && parsed.city !== parsed.groupedLabel) {
out.push({ label: parsed.city, kind: 'city' });
}
if (parsed.postalCode && parsed.city && parsed.city !== '?') {
out.push({ label: `${parsed.postalCode} ${parsed.city}`, kind: 'zip' });
} else if (parsed.postalCode) {
out.push({ label: parsed.postalCode, kind: 'zip' });
}
return out;
}
function sideHasCandidateNorm(parsed, targetNorm) {
if (!parsed || !targetNorm) return false;
const candidates = extractSideCandidates(parsed);
for (let i = 0; i < candidates.length; i++) {
if (normalizeSearchText(candidates[i].label) === targetNorm) return true;
}
return false;
}
function endpointMatchesTokens(rawAddr, parsed, tokens) {
if (!tokens.length) return true;
const rawText = normalizeSearchText(
`${rawAddr || ''} ${parsed && parsed.shortLabel && parsed.shortLabel !== '?' ? parsed.shortLabel : ''}`
);
if (!rawText) return false;
const zipNorm = parsed && parsed.postalCode ? normalizeSearchText(parsed.postalCode) : '';
const zipCompact = zipNorm ? zipNorm.replace(/-/g, '') : '';
const primaryText = zipNorm
? rawText.split(zipNorm).join(' ').replace(/\s+/g, ' ').trim()
: rawText;
for (let i = 0; i < tokens.length; i++) {
const tok = tokens[i];
if (isZipQueryToken(tok)) {
const hitZip = tokenMatchesText(rawText, tok) || (/^\d{5}$/.test(tok) && zipCompact === tok);
if (!hitZip) return false;
} else if (isHouseNumberToken(tok)) {
if (!tokenMatchesText(primaryText, tok)) return false;
} else if (!tokenMatchesText(rawText, tok)) {
return false;
}
}
return true;
}
function createDefaultFilterState() {
return {
dateFrom: '',
dateTo: '',
search: '',
searchMatch: null,
distBucket: 'all',
fuelTier: 'all',
hideShortMoves: false,
years: null,
months: null,
dows: null
};
}
function applyGlobalFilters(trips, state) {
if (!trips || !trips.length) return [];
const f = state || createDefaultFilterState();
const { parseAddress } = NS.utils;
const fromMs = f.dateFrom ? new Date(f.dateFrom + 'T00:00:00').getTime() : null;
const toMs = f.dateTo ? new Date(f.dateTo + 'T23:59:59.999').getTime() : null;
const activeExact = (
f.searchMatch &&
f.searchMatch.norm &&
normalizeSearchText(f.search) === normalizeSearchText(f.searchMatch.label || '')
) ? f.searchMatch : null;
const tokens = activeExact ? [] : tokenizeSearchQuery(f.search);
return trips.filter(t => {
if (fromMs !== null && t.fromMs < fromMs) return false;
if (toMs !== null && t.fromMs > toMs) return false;
if (f.years && !f.years.has(t.fromTime.getFullYear())) return false;
if (f.months && !f.months.has(t.fromTime.getMonth())) return false;
if (f.dows && !f.dows.has(t.fromTime.getDay())) return false;
if (f.hideShortMoves && t.dist < 0.5) return false;
if (f.distBucket === 'lt5' && !(t.dist < 5)) return false;
else if (f.distBucket === '5_20' && !(t.dist >= 5 && t.dist < 20)) return false;
else if (f.distBucket === '20_50' && !(t.dist >= 20 && t.dist < 50)) return false;
else if (f.distBucket === 'gt50' && !(t.dist >= 50)) return false;
if (f.fuelTier === 'eco' && !(t.hasFuel && t.fuel >= 0 && t.fuel < 5.5)) return false;
else if (f.fuelTier === 'mid' && !(t.hasFuel && t.fuel >= 5.5 && t.fuel <= 8.0)) return false;
else if (f.fuelTier === 'high' && !(t.hasFuel && t.fuel > 8.0)) return false;
if (activeExact) {
const fp = t.fromParsed || parseAddress(t.fromAddr);
const tp = t.toParsed || parseAddress(t.toAddr);
if (activeExact.kind === 'corridor' && activeExact.normA && activeExact.normB) {
const hitAB = sideHasCandidateNorm(fp, activeExact.normA) && sideHasCandidateNorm(tp, activeExact.normB);
const hitBA = sideHasCandidateNorm(fp, activeExact.normB) && sideHasCandidateNorm(tp, activeExact.normA);
if (!hitAB && !hitBA) return false;
} else if (!sideHasCandidateNorm(fp, activeExact.norm) && !sideHasCandidateNorm(tp, activeExact.norm)) {
return false;
}
} else if (tokens.length) {
const fp = t.fromParsed || parseAddress(t.fromAddr);
const tp = t.toParsed || parseAddress(t.toAddr);
if (!endpointMatchesTokens(t.fromAddr, fp, tokens) && !endpointMatchesTokens(t.toAddr, tp, tokens)) {
return false;
}
}
return true;
});
}
function addSuggestionCandidate(map, tripSeen, label, kind) {
const clean = String(label || '').trim();
if (!clean || clean === '?') return;
const norm = normalizeSearchText(clean);
if (!norm) return;
const dedupeKey = `${kind}|${norm}`;
let entry = map.get(norm);
if (!entry) {
entry = { label: clean, norm, kind, count: 0 };
map.set(norm, entry);
} else if (kind === 'street' && entry.kind === 'address') {
entry.kind = 'street';
}
if (!tripSeen.has(dedupeKey)) {
tripSeen.add(dedupeKey);
if (!tripSeen.has(`_counted_${norm}`)) {
tripSeen.add(`_counted_${norm}`);
entry.count++;
}
}
}
function suggestionMatchesTokens(item, tokens) {
if (!tokens.length) return true;
const zipCompact = item.kind === 'zip' ? item.norm.split(' ')[0].replace(/-/g, '') : '';
for (let i = 0; i < tokens.length; i++) {
const tok = tokens[i];
if (item.kind === 'zip') {
if (isZipQueryToken(tok)) {
const hitZip = tokenMatchesText(item.norm, tok) || (/^\d{5}$/.test(tok) && zipCompact === tok);
if (!hitZip) return false;
continue;
}
if (isHouseNumberToken(tok)) return false;
}
if (!tokenMatchesText(item.norm, tok)) return false;
}
return true;
}
function buildSearchSuggestions(trips, query, limit) {
const maxItems = limit || 15;
if (!Array.isArray(trips) || !trips.length) return [];
const { parseAddress } = NS.utils;
const map = new Map();
for (const tr of trips) {
const tripSeen = new Set();
const sides = [
tr.fromParsed || parseAddress(tr.fromAddr),
tr.toParsed || parseAddress(tr.toAddr)
];
for (const p of sides) {
const candidates = extractSideCandidates(p);
for (let i = 0; i < candidates.length; i++) {
addSuggestionCandidate(map, tripSeen, candidates[i].label, candidates[i].kind);
}
}
}
const tokens = tokenizeSearchQuery(query);
const matches = [];
for (const item of map.values()) {
if (suggestionMatchesTokens(item, tokens)) {
matches.push(item);
}
}
const kindRank = { street: 0, city: 1, address: 2, zip: 3 };
const firstTok = tokens[0] || '';
const hasDigit = tokens.some(tok => /\d/.test(tok));
const firstWordRe = firstTok ? new RegExp('(?:^|[\\s,/.-])' + escapeRegExp(firstTok)) : null;
function startTier(item) {
if (!firstTok) return 0;
if (item.norm.startsWith(firstTok)) return 0;
if (firstWordRe && firstWordRe.test(item.norm)) return 1;
return 2;
}
matches.sort((a, b) => {
if (firstTok) {
const ta = startTier(a);
const tb = startTier(b);
if (ta !== tb) return ta - tb;
if (!hasDigit) {
const ka = kindRank[a.kind] ?? 9;
const kb = kindRank[b.kind] ?? 9;
if (ka !== kb && Math.abs(b.count - a.count) < 8) return ka - kb;
}
}
if (b.count !== a.count) return b.count - a.count;
return a.label.length - b.label.length;
});
return matches.slice(0, maxItems);
}
function isFilterActive(state) {
if (!state) return false;
return Boolean(
state.dateFrom ||
state.dateTo ||
(state.search && state.search.trim()) ||
state.distBucket !== 'all' ||
state.fuelTier !== 'all' ||
Boolean(state.hideShortMoves) ||
state.years !== null ||
state.months !== null ||
state.dows !== null
);
}
NS.filters = {
normalizeSearchText,
tokenizeSearchQuery,
createDefaultFilterState,
applyGlobalFilters,
buildSearchSuggestions,
isFilterActive
};
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
function csvCell(val, delimiter) {
const sep = delimiter || ';';
if (val === null || val === undefined) return '';
let str = String(val).replace(/\r\n|\r|\n/g, ' ');
const isPlainNegativeNum = /^-\d+(?:[.,]\d+)?$/.test(str.trim());
if (!isPlainNegativeNum && /^[\s]*[=+\-@|]/.test(str)) {
str = "'" + str;
}
if (str.includes(sep) || str.includes('"') || str.includes('\n') || str.includes('\r')) {
return `"${str.replace(/"/g, '""')}"`;
}
return str;
}
function fmtNumComma(num, decimals) {
return typeof num === 'number' && Number.isFinite(num)
? num.toFixed(decimals).replace('.', ',')
: '';
}
function buildTripsExcelCSV(trips, lang, options) {
const list = Array.isArray(trips) ? [...trips] : [];
if (!list.length) return { csv: '', count: 0 };
const isMasked = Boolean(options && options.addressMode === 'masked');
const { toISODate, formatTime, placeLabel } = NS.utils;
list.sort((a, b) => b.fromMs - a.fromMs || b.toMs - a.toMs);
const isEn = lang === 'en';
const u = (options && options.units) || (NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km' });
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
const vLbl = NS.utils.volUnitShort(u.fuelUnit);
const sLbl = NS.utils.speedUnitLabel(u.distUnit);
const hasOdo = list.some(tr =>
(typeof tr.startOdo === 'number' && Number.isFinite(tr.startOdo)) ||
(typeof tr.endOdo === 'number' && Number.isFinite(tr.endOdo))
);
const headers = isEn
? ['Date', 'Start', 'End', 'From', 'To', `Distance (${dLbl})`, `Fuel (${fLbl})`, `Fuel (${vLbl})`, 'Drive time (min)', `Avg speed (${sLbl})`, 'Segments', 'Category']
: ['Data', 'Start', 'Koniec', 'Wyjazd', 'Cel', `Dystans (${dLbl})`, `Spalanie (${fLbl})`, `Paliwo (${vLbl})`, 'Czas jazdy (min)', `Śr. prędkość (${sLbl})`, 'Odcinki', 'Kategoria'];
if (hasOdo) {
headers.push(
isEn ? `Start odometer (${dLbl})` : `Licznik start (${dLbl})`,
isEn ? `End odometer (${dLbl})` : `Licznik koniec (${dLbl})`
);
}
const lines = [headers.join(';')];
for (const tr of list) {
const mins = tr.dms > 0 ? Math.round(tr.dms / 60000) : 0;
const fromVal = isMasked ? placeLabel(tr, 'from', 'masked') : (tr.fromAddr || '');
const toVal = isMasked ? placeLabel(tr, 'to', 'masked') : (tr.toAddr || '');
const distVal = NS.utils.convertDist(tr.dist, u.distUnit);
const fuelVal = tr.hasFuel ? NS.utils.convertFuelEcon(tr.fuel, u.fuelUnit) : null;
const volVal = tr.hasFuel ? NS.utils.convertVolume(tr.fuelLiters, u.fuelUnit) : null;
const spdVal = tr.avgSpd > 0 ? NS.utils.convertSpeed(tr.avgSpd, u.distUnit) : 0;
const row = [
csvCell(toISODate(tr.fromTime)),
csvCell(formatTime(tr.fromTime)),
csvCell(formatTime(tr.toTime)),
csvCell(fromVal),
csvCell(toVal),
fmtNumComma(distVal, 2),
fuelVal !== null ? fmtNumComma(fuelVal, u.fuelUnit === 'l100' ? 2 : 1) : '',
volVal !== null ? fmtNumComma(volVal, 2) : '',
String(mins),
spdVal > 0 ? fmtNumComma(spdVal, 1) : '',
String(tr.segmentCount || 1),
csvCell(tr.cat || '')
];
if (hasOdo) {
const sOdo = typeof tr.startOdo === 'number' && Number.isFinite(tr.startOdo) ? NS.utils.convertDist(tr.startOdo, u.distUnit) : null;
const eOdo = typeof tr.endOdo === 'number' && Number.isFinite(tr.endOdo) ? NS.utils.convertDist(tr.endOdo, u.distUnit) : null;
row.push(
sOdo !== null ? fmtNumComma(sOdo, 1) : '',
eOdo !== null ? fmtNumComma(eOdo, 1) : ''
);
}
lines.push(row.join(';'));
}
return {
csv: '\uFEFF' + lines.join('\r\n'),
count: list.length
};
}
function buildMonthlyExcelCSV(stats, lang, options) {
if (!stats || !Array.isArray(stats.monthly) || !stats.monthly.length) {
return { csv: '', count: 0 };
}
const isEn = lang === 'en';
const u = (options && options.units) || (NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km' });
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
const vLbl = NS.utils.volUnitShort(u.fuelUnit);
const headers = isEn
? ['Month', 'Trips', `Distance (${dLbl})`, `Fuel (${vLbl})`, `Weighted avg fuel (${fLbl})`, 'Drive time (min)']
: ['Miesiąc', 'Przejazdy', `Dystans (${dLbl})`, `Paliwo (${vLbl})`, `Śr. ważone spalanie (${fLbl})`, 'Czas jazdy (min)'];
const lines = [headers.join(';')];
for (const m of stats.monthly) {
const ym = `${m.year}-${String(m.month + 1).padStart(2, '0')}`;
const mins = m.driveMs > 0 ? Math.round(m.driveMs / 60000) : 0;
const distVal = NS.utils.convertDist(m.dist, u.distUnit);
const volVal = NS.utils.convertVolume(m.liters, u.fuelUnit);
const fuelVal = m.weightedFuel !== null && m.weightedFuel !== undefined ? NS.utils.convertFuelEcon(m.weightedFuel, u.fuelUnit) : null;
const row = [
csvCell(ym),
String(m.count || 0),
fmtNumComma(distVal, 2),
fmtNumComma(volVal, 2),
fuelVal !== null ? fmtNumComma(fuelVal, u.fuelUnit === 'l100' ? 2 : 1) : '',
String(mins)
];
lines.push(row.join(';'));
}
return {
csv: '\uFEFF' + lines.join('\r\n'),
count: stats.monthly.length
};
}
function formatCorridorLine(c, idx, isEn, u) {
const route = c.isLoop ? `${c.labelA} ↻` : `${c.labelA} ↔ ${c.labelB}`;
const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const fDec = u.fuelUnit === 'l100' ? 2 : 1;
const fuelTxt = c.weightedFuel !== null ? `${NS.utils.convertFuelEconNum(c.weightedFuel, fDec, u.fuelUnit)} ${fLbl}` : '—';
const distVal = NS.utils.convertDist(c.totalDist, u.distUnit);
const unit = NS.utils.pluralTrips(c.totalCount, isEn ? 'en' : 'pl');
return `  ${idx + 1}. ${route} — ${c.totalCount}× (${distVal.toFixed(0)} ${dLbl}, ${fuelTxt}, ${c.totalCount} ${unit})`;
}
function buildClipboardSummary(stats, lang, options) {
if (!stats || !stats.count) return '';
const { formatDate, formatDuration, convertDist, convertVolume, convertFuelEconNum, distUnitLabel, fuelUnitLabel, fuelUnitShort, volUnitShort, estimateFuelCost, formatCurrency } = NS.utils;
const u = (options && options.units) || (NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km', currency: 'PLN' });
const dLbl = distUnitLabel(u.distUnit);
const fLbl = fuelUnitLabel(u.fuelUnit);
const fShort = fuelUnitShort(u.fuelUnit);
const vLbl = volUnitShort(u.fuelUnit);
const fDec = u.fuelUnit === 'l100' ? 2 : 1;
const isEn = lang === 'en';
const span = `${formatDate(stats.minTime, lang)} – ${formatDate(stats.maxTime, lang)}`;
const estCost = estimateFuelCost(stats.totalLiters, u);
const costSuffix = estCost !== null ? ` (≈ ${formatCurrency(estCost, u.currency, lang)})` : '';
const lines = isEn
? [
`MyAutoStats (https://myautostats.com) · ${span}`,
`Trips: ${stats.count} (${stats.activeDaysCount} active days)`,
`Distance: ${convertDist(stats.totalDist, u.distUnit).toFixed(1)} ${dLbl} (avg ${convertDist(stats.avgDist, u.distUnit).toFixed(1)} ${dLbl}/trip)`,
`Weighted fuel: ${convertFuelEconNum(stats.weightedFuel, fDec, u.fuelUnit)} ${fLbl} · Fuel used: ${convertVolume(stats.totalLiters, u.fuelUnit).toFixed(1)} ${vLbl}${costSuffix}`,
`Drive time: ${formatDuration(stats.totalDriveMs)}`
]
: [
`MyAutoStats (https://myautostats.com) · ${span}`,
`Przejazdy: ${stats.count} (${stats.activeDaysCount} dni jazdy)`,
`Dystans: ${convertDist(stats.totalDist, u.distUnit).toFixed(1)} ${dLbl} (śr. ${convertDist(stats.avgDist, u.distUnit).toFixed(1)} ${dLbl}/jazdę)`,
`Ważone spalanie: ${convertFuelEconNum(stats.weightedFuel, fDec, u.fuelUnit)} ${fLbl} · Zużyte paliwo: ${convertVolume(stats.totalLiters, u.fuelUnit).toFixed(1)} ${vLbl}${costSuffix}`,
`Czas jazdy: ${formatDuration(stats.totalDriveMs)}`
];
if (stats.seasonal) {
const { warm, cold } = stats.seasonal;
const parts = [];
if (warm && warm.count > 0) {
parts.push(
isEn
? `Warm (Apr–Oct): ${convertFuelEconNum(warm.weightedFuel, fDec, u.fuelUnit)} ${fShort} (${warm.count} trips)`
: `Ciepłe (Kwi–Paź): ${convertFuelEconNum(warm.weightedFuel, fDec, u.fuelUnit)} ${fShort} (${warm.count} jazd)`
);
}
if (cold && cold.count > 0) {
parts.push(
isEn
? `Cold (Nov–Mar): ${convertFuelEconNum(cold.weightedFuel, fDec, u.fuelUnit)} ${fShort} (${cold.count} trips)`
: `Chłodne (Lis–Mar): ${convertFuelEconNum(cold.weightedFuel, fDec, u.fuelUnit)} ${fShort} (${cold.count} jazd)`
);
}
if (parts.length) {
lines.push((isEn ? 'Seasons: ' : 'Sezony: ') + parts.join(' | '));
}
}
const eff = stats.records && stats.records.mostEfficient;
if (eff) {
const thrVal = convertDist(stats.fuelMinDistThreshold, u.distUnit);
const thrStr = u.distUnit === 'mi' ? thrVal.toFixed(1) : String(stats.fuelMinDistThreshold);
lines.push(
isEn
? `Best efficiency (≥${thrStr} ${dLbl}): ${convertFuelEconNum(eff.fuel, fDec, u.fuelUnit)} ${fLbl} (${convertDist(eff.dist, u.distUnit).toFixed(1)} ${dLbl})`
: `Rekord eko (≥${thrStr} ${dLbl}): ${convertFuelEconNum(eff.fuel, fDec, u.fuelUnit)} ${fLbl} (${convertDist(eff.dist, u.distUnit).toFixed(1)} ${dLbl})`
);
}
if (Array.isArray(stats.corridors) && stats.corridors.length) {
lines.push(isEn ? 'Top corridors:' : 'Najczęstsze korytarze:');
stats.corridors.slice(0, 3).forEach((c, idx) => {
lines.push(formatCorridorLine(c, idx, isEn, u));
});
}
return lines.join('\n');
}
function roundedRectPath(ctx, x, y, w, h, r) {
const radius = Math.min(r, w / 2, h / 2);
ctx.beginPath();
ctx.moveTo(x + radius, y);
ctx.arcTo(x + w, y, x + w, y + h, radius);
ctx.arcTo(x + w, y + h, x, y + h, radius);
ctx.arcTo(x, y + h, x, y, radius);
ctx.arcTo(x, y, x + w, y, radius);
ctx.closePath();
}
function fillRoundedRect(ctx, x, y, w, h, r, fillStyle, strokeStyle) {
roundedRectPath(ctx, x, y, w, h, r);
if (fillStyle) {
ctx.fillStyle = fillStyle;
ctx.fill();
}
if (strokeStyle) {
ctx.strokeStyle = strokeStyle;
ctx.lineWidth = 1;
ctx.stroke();
}
}
function fitText(ctx, text, maxWidth) {
const s = String(text || '');
if (ctx.measureText(s).width <= maxWidth) return s;
let lo = 0;
let hi = s.length;
while (lo < hi) {
const mid = Math.ceil((lo + hi) / 2);
if (ctx.measureText(s.slice(0, mid) + '…').width <= maxWidth) lo = mid;
else hi = mid - 1;
}
return lo > 0 ? s.slice(0, lo) + '…' : '…';
}
function drawSummaryCard(ctx, w, h, stats, opts) {
if (!ctx || !stats || !stats.count) return;
const { formatDateFull, formatDuration, placeLabel } = NS.utils;
const options = opts || {};
const lang = options.lang === 'en' ? 'en' : 'pl';
const isEn = lang === 'en';
const isDark = options.theme === 'dark';
const p = isDark
? {
bg: '#090d13',
card: '#0d1418',
card2: '#141e24',
brd: '#2c353b',
tx: '#f4f4e7',
tx2: '#c8c7bc',
mu: '#94938a',
accent: '#e06a45',
grn: '#98a84b',
grnBg: '#1c2415',
grnBrd: '#394726',
ylw: '#d89b3c',
red: '#e06a45',
blu: '#7ba3b8'
}
: {
bg: '#d7d7d0',
card: '#f7f6f3',
card2: '#ecebe5',
brd: '#b5b4ae',
tx: '#1a1614',
tx2: '#53504c',
mu: '#66635f',
accent: '#bd4a28',
grn: '#6e7a34',
grnBg: '#e4e8d4',
grnBrd: '#9aa568',
ylw: '#a66f1c',
red: '#bd4a28',
blu: '#3d6378'
};
const serif = '"Chakra Petch", "Barlow", sans-serif';
const sans = '"Barlow", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const mono = '"B612 Mono", ui-monospace, Menlo, Consolas, monospace';
ctx.fillStyle = p.bg;
ctx.fillRect(0, 0, w, h);
const pad = 42;
fillRoundedRect(ctx, 22, 22, w - 44, h - 44, 0, null, p.brd);
fillRoundedRect(ctx, pad, 42, 64, 4, 0, p.accent, null);
ctx.fillStyle = p.tx;
ctx.font = `400 38px ${serif}`;
ctx.textAlign = 'left';
ctx.fillText('MyAutoStats', pad, 84);
ctx.fillStyle = p.mu;
ctx.font = `500 12px ${mono}`;
ctx.fillText(
isEn ? 'MYAUTOSTATS TELEMETRY · 100% LOCAL SUMMARY' : 'TELEMETRIA MYAUTOSTATS · RAPORT LOKALNY',
pad,
108
);
const spanStr = `${formatDateFull(stats.minTime, lang)} – ${formatDateFull(stats.maxTime, lang)}`;
const badgeW = 310;
const badgeX = w - pad - badgeW;
fillRoundedRect(ctx, badgeX, 56, badgeW, 52, 0, p.card, p.brd);
ctx.fillStyle = p.tx;
ctx.font = `600 14px ${mono}`;
ctx.textAlign = 'right';
ctx.fillText(spanStr, w - pad - 16, 79);
ctx.fillStyle = p.mu;
ctx.font = `500 11px ${sans}`;
const subTag = options.stitchLabel
? fitText(ctx, options.stitchLabel, badgeW - 32)
: (isEn ? 'Active filter selection' : 'Aktywny zakres filtrów');
ctx.fillText(subTag, w - pad - 16, 98);
const kpiY = 140;
const kpiH = 132;
const gap = 16;
const kpiW = (w - pad * 2 - gap * 3) / 4;
const fuelCol = stats.weightedFuel > 0
? (stats.weightedFuel < 5.5 ? p.grn : stats.weightedFuel <= 8.0 ? p.ylw : p.red)
: p.mu;
const u = (options && options.units) || (NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km', currency: 'PLN' });
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
const vLbl = NS.utils.volUnitShort(u.fuelUnit);
const fDec = u.fuelUnit === 'l100' ? 2 : 1;
const estCost = NS.utils.estimateFuelCost(stats.totalLiters, u);
const costTxt = estCost !== null ? ` · ≈ ${NS.utils.formatCurrency(estCost, u.currency, lang)}` : '';
const kpis = [
{
accent: p.accent,
lbl: isEn ? 'TOTAL DISTANCE' : 'ŁĄCZNY DYSTANS',
val: `${NS.utils.convertDist(stats.totalDist, u.distUnit).toFixed(1)}`,
unit: dLbl,
sub: isEn
? `avg ${NS.utils.convertDist(stats.avgDist, u.distUnit).toFixed(1)} ${dLbl} / trip`
: `śr. ${NS.utils.convertDist(stats.avgDist, u.distUnit).toFixed(1)} ${dLbl} / jazdę`
},
{
accent: fuelCol,
lbl: isEn ? 'WEIGHTED FUEL' : 'WAŻONE SPALANIE',
val: stats.weightedFuel > 0 ? NS.utils.convertFuelEconNum(stats.weightedFuel, fDec, u.fuelUnit) : '—',
unit: fLbl,
sub: isEn
? `${NS.utils.convertVolume(stats.totalLiters, u.fuelUnit).toFixed(1)} ${vLbl} fuel burned${costTxt}`
: `${NS.utils.convertVolume(stats.totalLiters, u.fuelUnit).toFixed(1)} ${vLbl} spalonego paliwa${costTxt}`
},
{
accent: p.tx,
lbl: isEn ? 'TRIPS' : 'PRZEJAZDY',
val: `${stats.count}`,
unit: NS.utils.pluralTrips(stats.count, lang),
sub: isEn ? `${stats.activeDaysCount} active days` : `${stats.activeDaysCount} dni z jazdą`
},
{
accent: p.blu,
lbl: isEn ? 'DRIVE TIME' : 'CZAS JAZDY',
val: formatDuration(stats.totalDriveMs),
unit: '',
sub: isEn
? `max trip ${NS.utils.convertDist(stats.maxDist, u.distUnit).toFixed(1)} ${dLbl}`
: `najdłuższa ${NS.utils.convertDist(stats.maxDist, u.distUnit).toFixed(1)} ${dLbl}`
}
];
kpis.forEach((k, idx) => {
const x = pad + idx * (kpiW + gap);
fillRoundedRect(ctx, x, kpiY, kpiW, kpiH, 0, p.card, p.brd);
fillRoundedRect(ctx, x + 18, kpiY + 18, 28, 3, 0, k.accent, null);
ctx.textAlign = 'left';
ctx.fillStyle = p.mu;
ctx.font = `600 11px ${mono}`;
ctx.fillText(k.lbl, x + 18, kpiY + 42);
ctx.fillStyle = p.tx;
ctx.font = `400 32px ${serif}`;
ctx.fillText(k.val, x + 18, kpiY + 84);
if (k.unit) {
const vw = ctx.measureText(k.val).width;
ctx.fillStyle = k.accent;
ctx.font = `600 13px ${mono}`;
ctx.fillText(k.unit, x + 24 + vw, kpiY + 83);
}
ctx.fillStyle = p.mu;
ctx.font = `400 12px ${sans}`;
ctx.fillText(fitText(ctx, k.sub, kpiW - 36), x + 18, kpiY + 111);
});
const row2Y = 294;
const row2H = 368;
const colW = (w - pad * 2 - gap) / 2;
const leftX = pad;
fillRoundedRect(ctx, leftX, row2Y, colW, row2H, 0, p.card, p.brd);
ctx.textAlign = 'left';
ctx.fillStyle = p.tx;
ctx.font = `400 18px ${serif}`;
ctx.fillText(isEn ? 'Seasons & Fuel Efficiency Mix' : 'Sezony i rozkład spalania', leftX + 22, row2Y + 34);
const warm = stats.seasonal?.warm || { count: 0, dist: 0, weightedFuel: 0 };
const cold = stats.seasonal?.cold || { count: 0, dist: 0, weightedFuel: 0 };
const seaBoxW = (colW - 44 - 12) / 2;
const seaBoxY = row2Y + 54;
const drawSeasonBox = (bx, title, sData, col) => {
fillRoundedRect(ctx, bx, seaBoxY, seaBoxW, 122, 0, p.card2, p.brd);
ctx.textAlign = 'left';
ctx.fillStyle = col;
ctx.font = `600 12px ${sans}`;
ctx.fillText(title, bx + 14, seaBoxY + 26);
ctx.fillStyle = sData.count > 0 ? p.tx : p.mu;
ctx.font = `600 28px ${mono}`;
ctx.fillText(sData.count > 0 ? NS.utils.convertFuelEconNum(sData.weightedFuel, fDec, u.fuelUnit) : '—', bx + 14, seaBoxY + 64);
ctx.fillStyle = p.mu;
ctx.font = `500 11px ${mono}`;
ctx.fillText(fLbl, bx + 14, seaBoxY + 83);
ctx.font = `400 11px ${sans}`;
ctx.fillText(
sData.count > 0
? `${sData.count} ${NS.utils.pluralTrips(sData.count, lang)} · ${NS.utils.convertDist(sData.dist, u.distUnit).toFixed(0)} ${dLbl}`
: (isEn ? 'No data' : 'Brak danych'),
bx + 14,
seaBoxY + 104
);
};
drawSeasonBox(leftX + 22, isEn ? 'Warm (Apr–Oct)' : 'Ciepłe (Kwi–Paź)', warm, p.accent);
drawSeasonBox(leftX + 22 + seaBoxW + 12, isEn ? 'Cold (Nov–Mar)' : 'Chłodne (Lis–Mar)', cold, p.blu);
if (warm.count > 0 && cold.count > 0) {
const wVal = NS.utils.convertFuelEcon(warm.weightedFuel, u.fuelUnit);
const cVal = NS.utils.convertFuelEcon(cold.weightedFuel, u.fuelUnit);
const diff = (wVal !== null && cVal !== null) ? (cVal - wVal) : (cold.weightedFuel - warm.weightedFuel);
const sign = diff > 0 ? '+' : '';
ctx.fillStyle = cold.weightedFuel > warm.weightedFuel ? p.accent : p.grn;
ctx.font = `500 12px ${mono}`;
ctx.fillText(
isEn
? `Winter delta: ${sign}${diff.toFixed(fDec)} ${fLbl}`
: `Różnica sezonowa: ${sign}${diff.toFixed(fDec)} ${fLbl}`,
leftX + 22,
seaBoxY + 146
);
}
const ft = stats.fuelTiers || { ecoDist: 0, midDist: 0, highDist: 0, iceDist: 0, eco: 0, mid: 0, high: 0 };
const iceDist = ft.iceDist > 0 ? ft.iceDist : 1;
const ecoPct = (ft.ecoDist / iceDist) * 100;
const midPct = (ft.midDist / iceDist) * 100;
const highPct = Math.max(0, 100 - ecoPct - midPct);
const barX = leftX + 22;
const barY = row2Y + 236;
const barW = colW - 44;
ctx.fillStyle = p.mu;
ctx.font = `600 11px ${mono}`;
ctx.fillText(
isEn ? 'DISTANCE BY FUEL TIER' : 'UDZIAŁ DYSTANSU WG PROGU SPALANIA',
barX,
barY - 12
);
fillRoundedRect(ctx, barX, barY, barW, 18, 0, p.card2, null);
if (ft.iceDist > 0) {
let curX = barX;
const segs = [
{ pct: ecoPct, col: p.grn },
{ pct: midPct, col: p.ylw },
{ pct: highPct, col: p.red }
].filter(s => s.pct > 0);
segs.forEach((seg) => {
const sw = (barW * seg.pct) / 100;
ctx.fillStyle = seg.col;
ctx.fillRect(curX, barY, Math.max(2, sw), 18);
curX += sw;
});
}
const tierLegend = [
{ lbl: `Eco (<5.5): ${ecoPct.toFixed(0)}% (${ft.eco})`, col: p.grn },
{ lbl: `${isEn ? 'Mod' : 'Śr'} (5.5–8): ${midPct.toFixed(0)}% (${ft.mid})`, col: p.ylw },
{ lbl: `${isEn ? 'High' : 'Wys'} (>8): ${highPct.toFixed(0)}% (${ft.high})`, col: p.red }
];
tierLegend.forEach((tl, ti) => {
const ly = barY + 46 + ti * 22;
fillRoundedRect(ctx, barX, ly - 9, 10, 10, 0, tl.col, null);
ctx.fillStyle = p.tx2;
ctx.font = `500 12px ${mono}`;
ctx.fillText(tl.lbl, barX + 18, ly);
});
const rightX = pad + colW + gap;
fillRoundedRect(ctx, rightX, row2Y, colW, row2H, 0, p.card, p.brd);
ctx.textAlign = 'left';
ctx.fillStyle = p.tx;
ctx.font = `400 18px ${serif}`;
ctx.fillText(isEn ? 'Top Bidirectional Corridors' : 'Najczęstsze korytarze tras', rightX + 22, row2Y + 34);
const corrs = Array.isArray(stats.corridors) ? stats.corridors.slice(0, 3) : [];
if (corrs.length) {
corrs.forEach((c, idx) => {
const cy = row2Y + 56 + idx * 66;
fillRoundedRect(ctx, rightX + 22, cy, colW - 44, 56, 0, p.card2, p.brd);
const title = c.isLoop ? `${c.labelA} ↻` : `${c.labelA} ↔ ${c.labelB}`;
ctx.textAlign = 'left';
ctx.fillStyle = p.tx;
ctx.font = `600 13px ${sans}`;
ctx.fillText(fitText(ctx, `${idx + 1}. ${title}`, colW - 185), rightX + 36, cy + 24);
ctx.fillStyle = p.mu;
ctx.font = `400 11px ${mono}`;
ctx.fillText(
`${c.totalCount}× · ${NS.utils.convertDist(c.totalDist, u.distUnit).toFixed(0)} ${dLbl}`,
rightX + 36,
cy + 43
);
const cFuel = c.weightedFuel !== null ? `${NS.utils.convertFuelEconNum(c.weightedFuel, fDec, u.fuelUnit)}` : '—';
ctx.textAlign = 'right';
ctx.fillStyle = c.weightedFuel !== null && c.weightedFuel < 5.5 ? p.grn : c.weightedFuel > 8 ? p.red : p.ylw;
ctx.font = `700 16px ${mono}`;
ctx.fillText(cFuel, rightX + colW - 36, cy + 28);
ctx.fillStyle = p.mu;
ctx.font = `400 10px ${mono}`;
ctx.fillText(fShort, rightX + colW - 36, cy + 43);
});
} else {
ctx.fillStyle = p.mu;
ctx.font = `400 13px ${sans}`;
ctx.fillText(isEn ? 'No routes in selection' : 'Brak tras w wybranym zakresie', rightX + 22, row2Y + 80);
}
const eff = stats.records && stats.records.mostEfficient;
const recY = row2Y + 266;
fillRoundedRect(ctx, rightX + 22, recY, colW - 44, 78, 0, p.grnBg, p.grnBrd);
ctx.textAlign = 'left';
ctx.fillStyle = p.grn;
ctx.font = `600 11px ${mono}`;
ctx.fillText(
isEn
? `BEST EFFICIENCY (≥${stats.fuelMinDistThreshold} KM)`
: `REKORD SPALANIA (≥${stats.fuelMinDistThreshold} KM)`,
rightX + 36,
recY + 24
);
if (eff) {
const addrMode = options.addressMode || 'exact';
const rTxt = `${placeLabel(eff, 'from', addrMode)} → ${placeLabel(eff, 'to', addrMode)}`;
ctx.fillStyle = p.tx;
ctx.font = `600 13px ${sans}`;
ctx.fillText(fitText(ctx, rTxt, colW - 190), rightX + 36, recY + 48);
ctx.fillStyle = p.tx2;
ctx.font = `400 11px ${mono}`;
ctx.fillText(`${NS.utils.convertDist(eff.dist, u.distUnit).toFixed(1)} ${dLbl} · ${formatDateFull(eff.fromTime, lang)}`, rightX + 36, recY + 65);
ctx.textAlign = 'right';
ctx.fillStyle = p.grn;
ctx.font = `700 24px ${mono}`;
ctx.fillText(`${NS.utils.convertFuelEconNum(eff.fuel, fDec, u.fuelUnit)}`, rightX + colW - 36, recY + 46);
ctx.font = `500 11px ${mono}`;
ctx.fillText(fLbl, rightX + colW - 36, recY + 63);
} else {
ctx.fillStyle = p.mu;
ctx.font = `400 12px ${sans}`;
ctx.fillText('—', rightX + 36, recY + 50);
}
const srcText = isEn ? 'Source: https://myautostats.com' : 'Źródło: https://myautostats.com';
ctx.textAlign = 'left';
ctx.fillStyle = p.accent;
ctx.font = `600 13px ${mono}`;
ctx.fillText(srcText, pad, h - 40);
const srcW = ctx.measureText(srcText).width;
ctx.fillStyle = p.mu;
ctx.font = `500 12px ${sans}`;
ctx.fillText(
isEn
? '  ·  100% Local & Private Analytics'
: '  ·  100% lokalna analiza offline',
pad + srcW,
h - 40
);
ctx.textAlign = 'right';
ctx.fillStyle = p.tx2;
ctx.font = `500 12px ${sans}`;
ctx.fillText('Created by Wojciech Latacz', w - pad, h - 40);
}
NS.exp = {
csvCell,
fmtNumComma,
buildTripsExcelCSV,
buildMonthlyExcelCSV,
buildClipboardSummary,
drawSummaryCard
};
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
const YEAR_CARD_CONFIG = {
canvasWidth: 1080,
canvasHeight: 1350,
margin: 64,
blockGap: 24,
minTrips: 30,
minDistKm: 200,
drivingDayMinKm: 0.5,
earthCircumferenceKm: 40075,
assumedTankLiters: 43,
monthMinKm: 200,
monthMinTrips: 10,
edgeIncompleteDays: 3,
bestFuelMinDistKm: 15,
archetypes: {
nightOwlPct: 20,
nightStartHour: 22,
nightEndHour: 4,
weekendKmPct: 45,
earlyBirdPct: 25,
earlyStartHour: 5,
earlyEndHour: 7,
urbanMedianKm: 5,
urbanShortDistKm: 10,
urbanShortKmPct: 15,
highwayLongDistKm: 50,
highwayLongKmPct: 75,
highwayWeightedSpeed: 60
}
};
function yearCardHasActiveDateFilter(filterState) {
if (!filterState) return false;
return Boolean(
filterState.dateFrom ||
filterState.dateTo ||
filterState.years !== null ||
filterState.months !== null
);
}
function yearCardGetLatestYear(trips) {
if (!Array.isArray(trips) || !trips.length) return new Date().getFullYear();
let maxMs = -Infinity;
let yr = new Date().getFullYear();
for (let i = 0; i < trips.length; i++) {
const t = trips[i];
if (t && t.fromMs > maxMs && t.fromTime) {
maxMs = t.fromMs;
yr = t.fromTime.getFullYear();
}
}
return yr;
}
function yearCardGetDefaultPreset(trips, filterState) {
if (yearCardHasActiveDateFilter(filterState)) return 'active';
return 'year';
}
function yearCardFilterByRange(stitchedTrips, preset, filterState) {
if (!Array.isArray(stitchedTrips) || !stitchedTrips.length) return [];
const hideShort = Boolean(filterState && filterState.hideShortMoves);
const base = hideShort ? stitchedTrips.filter(t => t.dist >= 0.5) : stitchedTrips;
if (!base.length) return [];
if (preset === 'active' && yearCardHasActiveDateFilter(filterState)) {
const fromMs = filterState.dateFrom ? new Date(filterState.dateFrom + 'T00:00:00').getTime() : null;
const toMs = filterState.dateTo ? new Date(filterState.dateTo + 'T23:59:59.999').getTime() : null;
return base.filter(t => {
if (fromMs !== null && t.fromMs < fromMs) return false;
if (toMs !== null && t.fromMs > toMs) return false;
if (filterState.years && !filterState.years.has(t.fromTime.getFullYear())) return false;
if (filterState.months && !filterState.months.has(t.fromTime.getMonth())) return false;
return true;
});
}
if (preset === '12m') {
let maxTime = base[0].fromTime;
for (let i = 1; i < base.length; i++) {
if (base[i].fromMs > maxTime.getTime()) maxTime = base[i].fromTime;
}
const start = new Date(maxTime.getFullYear(), maxTime.getMonth() - 11, 1, 0, 0, 0, 0);
const startMs = start.getTime();
const endMs = maxTime.getTime();
return base.filter(t => t.fromMs >= startMs && t.fromMs <= endMs);
}
const latestYear = yearCardGetLatestYear(base);
const inYear = base.filter(t => t.fromTime.getFullYear() === latestYear);
return inYear.length ? inYear : base;
}
function yearCardPluralPlDoba(n) {
const abs = Math.abs(Math.floor(n));
if (abs === 1) return 'doba';
const mod10 = abs % 10;
const mod100 = abs % 100;
if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return 'doby';
return 'dób';
}
function yearCardPluralPlDzien(n) {
return Math.abs(Math.floor(n)) === 1 ? 'dzień' : 'dni';
}
function yearCardFormatNumber(num, lang, decimals) {
if (typeof num !== 'number' || !Number.isFinite(num)) return '0';
const loc = lang === 'en' ? 'en-US' : 'pl-PL';
const d = decimals || 0;
try {
return new Intl.NumberFormat(loc, {
minimumFractionDigits: d,
maximumFractionDigits: d,
useGrouping: 'always'
}).format(num);
} catch (_) {
try {
return new Intl.NumberFormat(loc, {
minimumFractionDigits: d,
maximumFractionDigits: d,
useGrouping: true
}).format(num);
} catch (__) {
const s = num.toFixed(d);
return lang === 'en' ? s : s.replace('.', ',');
}
}
}
function yearCardMonthName(year, monthIdx, lang, style) {
const loc = lang === 'en' ? 'en-US' : 'pl-PL';
try {
const d = new Date(year, monthIdx, 15);
let raw = new Intl.DateTimeFormat(loc, { month: style || 'long' }).format(d);
raw = raw.replace(/\.$/, '');
if (style === 'long' && lang !== 'en' && raw.length) {
return raw.charAt(0).toUpperCase() + raw.slice(1);
}
if (style === 'short' && lang !== 'en') {
return raw.toLowerCase();
}
return raw;
} catch (_) {
const fallback = (NS.i18n && NS.i18n.DICT && NS.i18n.DICT[lang] && NS.i18n.DICT[lang].months) || [];
return fallback[monthIdx] || String(monthIdx + 1);
}
}
function yearCardFormatRangeLabel(minTime, maxTime, lang) {
const y1 = minTime.getFullYear();
const m1 = minTime.getMonth();
const y2 = maxTime.getFullYear();
const m2 = maxTime.getMonth();
const monthCount = Math.max(1, (y2 - y1) * 12 + (m2 - m1) + 1);
const s1 = yearCardMonthName(y1, m1, lang, 'short');
const s2 = yearCardMonthName(y2, m2, lang, 'short');
const unit = lang === 'en' ? (monthCount === 1 ? 'mo' : 'mos') : 'mies.';
if (y1 === y2 && m1 === m2) {
return { text: `${s1} ${y1} (${monthCount} ${unit})`, monthCount, singleYear: true, year: y1 };
}
if (y1 === y2) {
return { text: `${s1}–${s2} ${y1} (${monthCount} ${unit})`, monthCount, singleYear: true, year: y1 };
}
return { text: `${s1} ${y1}–${s2} ${y2} (${monthCount} ${unit})`, monthCount, singleYear: false, year: y2 };
}
function yearCardComputeMedian(values) {
if (!values.length) return 0;
const sorted = [...values].sort((a, b) => a - b);
const mid = Math.floor(sorted.length / 2);
return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}
function yearCardComputeStreak(trips) {
const minKm = YEAR_CARD_CONFIG.drivingDayMinKm;
const dayNums = new Set();
for (let i = 0; i < trips.length; i++) {
const t = trips[i];
if (!t || !t.fromTime || t.dist < minKm) continue;
const d = t.fromTime;
const dayNum = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
dayNums.add(dayNum);
}
if (!dayNums.size) return 0;
const sorted = Array.from(dayNums).sort((a, b) => a - b);
let best = 1;
let cur = 1;
for (let i = 1; i < sorted.length; i++) {
const diff = sorted[i] - sorted[i - 1];
if (diff === 1) {
cur++;
if (cur > best) best = cur;
} else if (diff > 1) {
cur = 1;
}
}
return best;
}
function yearCardPickArchetype(metrics, lang) {
const cfg = YEAR_CARD_CONFIG.archetypes;
const isEn = lang === 'en';
if (metrics.nightTripsPct >= cfg.nightOwlPct) {
return { id: 'night_owl', label: isEn ? 'Night Owl' : 'Nocny marek' };
}
if (metrics.weekendKmPct >= cfg.weekendKmPct) {
return { id: 'weekend_explorer', label: isEn ? 'Weekend Explorer' : 'Weekendowy podróżnik' };
}
if (metrics.earlyTripsPct >= cfg.earlyBirdPct) {
return { id: 'early_bird', label: isEn ? 'Early Bird' : 'Ranny ptaszek' };
}
if (metrics.medianDistKm < cfg.urbanMedianKm && metrics.shortLt10KmPct >= cfg.urbanShortKmPct) {
return { id: 'urban_sprinter', label: isEn ? 'Urban Sprinter' : 'Miejski sprinter' };
}
if (metrics.longGe50KmPct >= cfg.highwayLongKmPct || metrics.weightedSpeedKmh >= cfg.highwayWeightedSpeed) {
return { id: 'highway_cruiser', label: isEn ? 'Highway Cruiser' : 'Pożeracz tras' };
}
return { id: 'daily_rhythm', label: isEn ? 'Daily Rhythm' : 'Codzienny rytm' };
}
function yearCardCityOnly(rawAddr, parsed) {
const p = parsed || (NS.utils && typeof NS.utils.parseAddress === 'function' ? NS.utils.parseAddress(rawAddr) : null);
if (!p) return '';
if (p.city && p.city !== '?') {
return String(p.city).replace(/\b\d{2}-\d{3}\b/g, '').replace(/\s+/g, ' ').trim();
}
const candidate = String(p.street || '').trim();
if (
candidate &&
!/\d/.test(candidate) &&
!/^(ul\.|ulica|al\.|aleja|os\.|osiedle|pl\.|plac|rondo|skwer|droga|st\.|street|rd\.|road|ave\.|avenue)\b/i.test(candidate)
) {
return candidate;
}
return '';
}
function yearCardCityRoute(trip) {
if (!trip) return '';
const fromCity = yearCardCityOnly(trip.fromAddr, trip.fromParsed);
const toCity = yearCardCityOnly(trip.toAddr, trip.toParsed);
if (fromCity && toCity) return `${fromCity} → ${toCity}`;
return fromCity || toCity || '';
}
function yearCardComputeData(trips, preset, lang) {
const list = Array.isArray(trips) ? trips.filter(t => t && t.fromTime && Number.isFinite(t.dist)) : [];
const totalTrips = list.length;
let totalDist = 0;
let totalDriveMs = 0;
let totalLiters = 0;
let fuelCoveredDist = 0;
let weekdayKm = 0;
let weekendKm = 0;
let nightTrips = 0;
let earlyTrips = 0;
let shortLt10Km = 0;
let longGe50Km = 0;
let minTime = null;
let maxTime = null;
let longestTrip = null;
let shortestTrip = null;
let shortestAnyTrip = null;
let lowestFuelTrip = null;
const dists = [];
const monthMap = new Map();
const intercityMap = new Map();
const localCityMap = new Map();
const cfg = YEAR_CARD_CONFIG;
const archCfg = cfg.archetypes;
for (let i = 0; i < list.length; i++) {
const t = list[i];
const dt = t.fromTime;
const dist = t.dist > 0 ? t.dist : 0;
const fDist = t.fuelCoveredDist > 0 ? t.fuelCoveredDist : dist;
const driveMs = t.dms > 0 ? t.dms : 0;
totalDist += dist;
totalDriveMs += driveMs;
dists.push(dist);
if (!minTime || t.fromMs < minTime.getTime()) minTime = dt;
if (!maxTime || t.fromMs > maxTime.getTime()) maxTime = dt;
if (!longestTrip || dist > longestTrip.dist) {
longestTrip = t;
}
if (dist > 0) {
if (!shortestAnyTrip || dist < shortestAnyTrip.dist) {
shortestAnyTrip = t;
}
if (dist >= 0.2 && (!shortestTrip || dist < shortestTrip.dist)) {
shortestTrip = t;
}
}
const cFrom = yearCardCityOnly(t.fromAddr, t.fromParsed);
const cTo = yearCardCityOnly(t.toAddr, t.toParsed);
if (cFrom && cTo) {
if (cFrom.toLowerCase() !== cTo.toLowerCase()) {
const pair = cFrom <= cTo ? [cFrom, cTo] : [cTo, cFrom];
const ck = pair[0].toLowerCase() + '|' + pair[1].toLowerCase();
let cRec = intercityMap.get(ck);
if (!cRec) {
cRec = { from: pair[0], to: pair[1], count: 0, dist: 0, liters: 0, fuelDist: 0, isIntercity: true };
intercityMap.set(ck, cRec);
}
cRec.count++;
cRec.dist += dist;
if (t.hasFuel && fDist > 0 && Number.isFinite(t.fuelLiters)) {
cRec.liters += t.fuelLiters;
cRec.fuelDist += fDist;
}
} else {
const lk = cFrom.toLowerCase();
let lRec = localCityMap.get(lk);
if (!lRec) {
lRec = { from: cFrom, to: cFrom, count: 0, dist: 0, liters: 0, fuelDist: 0, isIntercity: false };
localCityMap.set(lk, lRec);
}
lRec.count++;
lRec.dist += dist;
if (t.hasFuel && fDist > 0 && Number.isFinite(t.fuelLiters)) {
lRec.liters += t.fuelLiters;
lRec.fuelDist += fDist;
}
}
}
if (t.hasFuel && fDist > 0 && Number.isFinite(t.fuelLiters)) {
totalLiters += t.fuelLiters;
fuelCoveredDist += fDist;
}
if (t.hasFuel && t.fuel > 0 && dist >= cfg.bestFuelMinDistKm) {
if (!lowestFuelTrip || t.fuel < lowestFuelTrip.fuel) {
lowestFuelTrip = t;
}
}
const dow = dt.getDay();
if (dow === 0 || dow === 6) weekendKm += dist;
else weekdayKm += dist;
const hr = dt.getHours();
if (hr >= archCfg.nightStartHour || hr <= archCfg.nightEndHour) nightTrips++;
if (hr >= archCfg.earlyStartHour && hr <= archCfg.earlyEndHour) earlyTrips++;
if (dist < archCfg.urbanShortDistKm) shortLt10Km += dist;
if (dist >= archCfg.highwayLongDistKm) longGe50Km += dist;
const yr = dt.getFullYear();
const mo = dt.getMonth();
const mk = yr * 100 + mo;
let mRec = monthMap.get(mk);
if (!mRec) {
mRec = { key: mk, year: yr, month: mo, count: 0, dist: 0, liters: 0, fuelDist: 0 };
monthMap.set(mk, mRec);
}
mRec.count++;
mRec.dist += dist;
if (t.hasFuel && fDist > 0 && Number.isFinite(t.fuelLiters)) {
mRec.liters += t.fuelLiters;
mRec.fuelDist += fDist;
}
}
if (totalTrips < cfg.minTrips || totalDist < cfg.minDistKm || !minTime || !maxTime) {
return {
eligible: false,
tripCount: totalTrips,
totalDist
};
}
const weightedFuel = fuelCoveredDist > 0 ? (totalLiters / fuelCoveredDist) * 100 : null;
const driveHours = totalDriveMs / 3600000;
const weightedSpeedKmh = driveHours > 0 ? totalDist / driveHours : 0;
const medianDistKm = yearCardComputeMedian(dists);
const safeTotDist = totalDist > 0 ? totalDist : 1;
const archMetrics = {
nightTripsPct: (nightTrips / totalTrips) * 100,
earlyTripsPct: (earlyTrips / totalTrips) * 100,
weekendKmPct: (weekendKm / safeTotDist) * 100,
medianDistKm,
shortLt10KmPct: (shortLt10Km / safeTotDist) * 100,
longGe50KmPct: (longGe50Km / safeTotDist) * 100,
weightedSpeedKmh
};
const archetype = yearCardPickArchetype(archMetrics, lang);
const rangeInfo = yearCardFormatRangeLabel(minTime, maxTime, lang);
const firstKey = minTime.getFullYear() * 100 + minTime.getMonth();
const lastKey = maxTime.getFullYear() * 100 + maxTime.getMonth();
const skipFirstMonth = minTime.getDate() > cfg.edgeIncompleteDays;
const daysInLastMonth = new Date(maxTime.getFullYear(), maxTime.getMonth() + 1, 0).getDate();
const skipLastMonth = maxTime.getDate() < (daysInLastMonth - cfg.edgeIncompleteDays);
const allMonthsSorted = Array.from(monthMap.values()).sort((a, b) => a.key - b.key);
const qualifiedMonths = [];
const monthDebug = [];
for (let i = 0; i < allMonthsSorted.length; i++) {
const m = allMonthsSorted[i];
const wf = m.fuelDist > 0 ? (m.liters / m.fuelDist) * 100 : null;
let reason = 'ok';
if (m.key === firstKey && skipFirstMonth) reason = 'incomplete_first_edge';
else if (m.key === lastKey && skipLastMonth) reason = 'incomplete_last_edge';
else if (m.dist < cfg.monthMinKm || m.count < cfg.monthMinTrips) reason = 'below_threshold';
else if (wf === null) reason = 'no_fuel';
monthDebug.push({
month: `${m.year}-${String(m.month + 1).padStart(2, '0')}`,
trips: m.count,
km: Math.round(m.dist),
weightedFuel: wf !== null ? Number(wf.toFixed(2)) : null,
status: reason
});
if (reason === 'ok') {
qualifiedMonths.push({ ...m, weightedFuel: wf });
}
}
let bestMonth = null;
let worstMonth = null;
if (qualifiedMonths.length >= 2) {
bestMonth = qualifiedMonths[0];
worstMonth = qualifiedMonths[0];
for (let i = 1; i < qualifiedMonths.length; i++) {
const m = qualifiedMonths[i];
if (m.weightedFuel < bestMonth.weightedFuel) bestMonth = m;
if (m.weightedFuel > worstMonth.weightedFuel) worstMonth = m;
}
if (bestMonth.key === worstMonth.key) {
bestMonth = null;
worstMonth = null;
}
}
const weekdayPct = Math.round((weekdayKm / safeTotDist) * 100);
const weekendPct = Math.max(0, 100 - weekdayPct);
const streakDays = yearCardComputeStreak(list);
const isEn = lang === 'en';
let title = 'MyAutoStats';
let subtitle = '';
if (preset === '12m') {
title = isEn ? 'MyAutoStats · last 12 months' : 'MyAutoStats · ostatnie 12 mies.';
} else if (rangeInfo.singleYear) {
title = `MyAutoStats ${rangeInfo.year}`;
} else {
title = 'MyAutoStats';
subtitle = rangeInfo.text;
}
const slug = preset === '12m'
? (isEn ? 'last-12m' : 'ostatnie-12m')
: rangeInfo.singleYear
? String(rangeInfo.year)
: `${minTime.getFullYear()}-${maxTime.getFullYear()}`;
const resolvedShortest = shortestTrip || shortestAnyTrip;
const intercitySorted = Array.from(intercityMap.values())
.filter(c => c.count >= 2)
.sort((a, b) => (b.count - a.count) || (b.dist - a.dist));
const localSorted = Array.from(localCityMap.values())
.sort((a, b) => (b.count - a.count) || (b.dist - a.dist));
const topCorridorRaw = intercitySorted[0] || localSorted[0] || null;
const topCorridor = topCorridorRaw
? {
from: topCorridorRaw.from,
to: topCorridorRaw.to,
isIntercity: topCorridorRaw.isIntercity,
route: topCorridorRaw.isIntercity
? `${topCorridorRaw.from} ↔ ${topCorridorRaw.to}`
: (isEn ? `${topCorridorRaw.from} (city)` : `${topCorridorRaw.from} (w mieście)`),
count: topCorridorRaw.count,
dist: topCorridorRaw.dist,
weightedFuel: topCorridorRaw.fuelDist > 0 ? (topCorridorRaw.liters / topCorridorRaw.fuelDist) * 100 : null
}
: null;
const monthlySeries = allMonthsSorted
.map(m => {
const wf = m.fuelDist > 0 ? (m.liters / m.fuelDist) * 100 : null;
return {
key: m.key,
year: m.year,
month: m.month,
label: yearCardMonthName(m.year, m.month, lang, 'short').replace(/\.$/, '').toUpperCase(),
dist: Math.round(m.dist),
liters: m.liters > 0 ? m.liters : 0,
count: m.count,
weightedFuel: wf,
isBest: Boolean(bestMonth && m.key === bestMonth.key),
isWorst: Boolean(worstMonth && m.key === worstMonth.key)
};
})
.filter(m => m.weightedFuel !== null && m.dist > 0)
.slice(-12);
return {
eligible: true,
preset,
lang,
slug,
title,
subtitle,
archetype,
archMetrics,
tripCount: totalTrips,
totalDist,
totalLiters,
weightedFuel,
driveHours,
bestMonth,
worstMonth,
monthlySeries,
includeMonthYear: rangeInfo.monthCount > 12,
lowestFuelTrip,
lowestFuelRoute: yearCardCityRoute(lowestFuelTrip),
longestTrip,
longestRoute: yearCardCityRoute(longestTrip),
topCorridor,
shortestTrip: resolvedShortest,
shortestRoute: yearCardCityRoute(resolvedShortest),
weekdayPct,
weekendPct,
streakDays,
rangeInfo,
monthDebug
};
}
function yearCardMaybeDebugLog(data) {
if (typeof window === 'undefined' || !window.location || !data || !data.eligible) return;
const params = new URLSearchParams(window.location.search || '');
if (params.get('cardDebug') !== '1') return;
if (typeof console !== 'undefined' && console.table) {
console.group('[MyAutoStats YearCard Debug]');
console.table({
archetype: data.archetype.label,
range: data.rangeInfo.text,
preset: data.preset,
nightTripsPct: Number(data.archMetrics.nightTripsPct.toFixed(1)),
earlyTripsPct: Number(data.archMetrics.earlyTripsPct.toFixed(1)),
weekendKmPct: Number(data.archMetrics.weekendKmPct.toFixed(1)),
medianDistKm: Number(data.archMetrics.medianDistKm.toFixed(2)),
shortLt10KmPct: Number(data.archMetrics.shortLt10KmPct.toFixed(1)),
longGe50KmPct: Number(data.archMetrics.longGe50KmPct.toFixed(1)),
weightedSpeedKmh: Number(data.archMetrics.weightedSpeedKmh.toFixed(1))
});
console.table(data.monthDebug);
console.groupEnd();
}
}
function yearCardRoundedRect(ctx, x, y, w, h, r, fill, stroke, lineWidth) {
const rad = 0;
ctx.beginPath();
ctx.moveTo(x + rad, y);
ctx.arcTo(x + w, y, x + w, y + h, rad);
ctx.arcTo(x + w, y + h, x, y + h, rad);
ctx.arcTo(x, y + h, x, y, rad);
ctx.arcTo(x, y, x + w, y, rad);
ctx.closePath();
if (fill) {
ctx.fillStyle = fill;
ctx.fill();
}
if (stroke) {
ctx.strokeStyle = stroke;
ctx.lineWidth = Math.max(2, lineWidth || 2);
ctx.stroke();
}
}
function yearCardFitFontAndText(ctx, text, maxWidth, fontWeight, maxSize, minSize, family) {
const s = String(text || '');
let size = maxSize;
while (size > minSize) {
ctx.font = `${fontWeight} ${size}px ${family}`;
if (ctx.measureText(s).width <= maxWidth) {
return { text: s, size };
}
size -= 2;
}
ctx.font = `${fontWeight} ${minSize}px ${family}`;
if (ctx.measureText(s).width <= maxWidth) {
return { text: s, size: minSize };
}
let lo = 0;
let hi = s.length;
while (lo < hi) {
const mid = Math.ceil((lo + hi) / 2);
if (ctx.measureText(s.slice(0, mid) + '…').width <= maxWidth) lo = mid;
else hi = mid - 1;
}
return { text: lo > 0 ? s.slice(0, lo) + '…' : '…', size: minSize };
}
function yearCardDrawTextFit(ctx, text, x, y, maxWidth, opts) {
const o = opts || {};
const weight = o.weight || 600;
const maxSize = o.maxSize || 32;
const minSize = Math.max(14, o.minSize || 18);
const family = o.family || '"DM Sans", system-ui, -apple-system, sans-serif';
const fitted = yearCardFitFontAndText(ctx, text, maxWidth, weight, maxSize, minSize, family);
ctx.font = `${weight} ${fitted.size}px ${family}`;
ctx.fillStyle = o.color || '#F4F2EE';
ctx.textAlign = o.align || 'left';
ctx.textBaseline = o.baseline || 'alphabetic';
ctx.fillText(fitted.text, x, y);
return fitted;
}
function yearCardPalette(theme) {
if (theme === 'wrapped') {
return {
isWrapped: true,
bg: '#0b071d',
bgMid: '#180d36',
bgEnd: '#0d1a2e',
card: '#161133',
card2: '#221a4a',
border: '#4d3b94',
tx: '#ffffff',
tx2: '#ddd6fe',
mu: '#a5b4fc',
accent: '#ff4d7d',
accent2: '#ffbe0b',
accent3: '#00e5ff',
accentBg: '#321437',
grn: '#2ceaa3',
grnBg: '#103534',
red: '#ff6b6b',
redBg: '#3b152a',
weekendBar: '#00d4ff'
};
}
if (theme === 'light') {
return {
bg: '#d7d7d0',
card: '#f7f6f3',
card2: '#cecec6',
border: '#b5b4ae',
tx: '#1a1614',
tx2: '#53504c',
mu: '#66635f',
accent: '#bd4a28',
accentBg: '#efe2dc',
grn: '#6e7a34',
grnBg: '#e4e8d4',
red: '#bd4a28',
redBg: '#f2dfd9',
weekendBar: '#3d6378'
};
}
return {
bg: '#090d13',
card: '#0d1418',
card2: '#141e24',
border: '#2c353b',
tx: '#f4f4e7',
tx2: '#c8c7bc',
mu: '#94938a',
accent: '#e06a45',
accentBg: '#271915',
grn: '#98a84b',
grnBg: '#1c2415',
red: '#e06a45',
redBg: '#2a1814',
weekendBar: '#7ba3b8'
};
}
function yearCardFormatEarthSubtitle(totalDist, lang) {
const pct = (totalDist / YEAR_CARD_CONFIG.earthCircumferenceKm) * 100;
const rounded = Math.round(pct);
if (rounded < 1) return '';
const isEn = lang === 'en';
if (rounded < 100) {
return isEn
? `= ${rounded}% of Earth's circumference`
: `= ${rounded}% obwodu Ziemi`;
}
const mult = yearCardFormatNumber(totalDist / YEAR_CARD_CONFIG.earthCircumferenceKm, lang, 1);
return isEn
? `= ${mult}× around the Earth`
: `= ${mult}× dookoła Ziemi`;
}
function yearCardFormatDriveTime(driveHours, lang) {
const hrs = Math.max(1, Math.round(driveHours));
const hrsStr = yearCardFormatNumber(hrs, lang, 0);
if (hrs < 24) return `${hrsStr} h`;
const days = Math.floor(hrs / 24);
if (lang === 'en') {
return `${hrsStr} h · ${days} ${days === 1 ? 'day' : 'days'}`;
}
return `${hrsStr} h · ${days} ${yearCardPluralPlDoba(days)}`;
}
async function yearCardWaitFonts() {
if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
try {
await Promise.race([
document.fonts.ready,
new Promise(res => setTimeout(res, 600))
]);
} catch (_) {}
}
}
function drawCropMarks(ctx, x, y, w, h, len, color, lw) {
ctx.save();
ctx.strokeStyle = color;
ctx.lineWidth = lw || 3;
const pts = [
[[x, y + len], [x, y], [x + len, y]],
[[x + w - len, y], [x + w, y], [x + w, y + len]],
[[x, y + h - len], [x, y + h], [x + len, y + h]],
[[x + w - len, y + h], [x + w, y + h], [x + w, y + h - len]]
];
for (let i = 0; i < pts.length; i++) {
const p = pts[i];
ctx.beginPath();
ctx.moveTo(p[0][0], p[0][1]);
ctx.lineTo(p[1][0], p[1][1]);
ctx.lineTo(p[2][0], p[2][1]);
ctx.stroke();
}
ctx.restore();
}
function drawColorStripe(ctx, x, y, w, h, colors) {
const seg = w / colors.length;
for (let i = 0; i < colors.length; i++) {
ctx.fillStyle = colors[i];
ctx.fillRect(x + i * seg, y, Math.ceil(seg), h);
}
}
function drawDashedBox(ctx, x, y, w, h, stroke, fill, lw) {
if (fill) {
ctx.fillStyle = fill;
ctx.fillRect(x, y, w, h);
}
if (stroke) {
ctx.save();
ctx.strokeStyle = stroke;
ctx.lineWidth = lw || 2;
ctx.setLineDash([8, 6]);
ctx.strokeRect(x, y, w, h);
ctx.restore();
}
}
function buildCardLabels(data, units) {
const isEn = data.lang === 'en';
const lang = data.lang;
const u = units || (NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km', currency: 'PLN' });
const distUnit = u.distUnit === 'mi' ? 'mi' : 'km';
const fuelUnit = (u.fuelUnit === 'mpg_uk' || u.fuelUnit === 'mpg_us') ? u.fuelUnit : 'l100';
const dLbl = distUnit;
const dLblUpper = distUnit.toUpperCase();
const fLbl = fuelUnit === 'mpg_uk' ? 'MPG (UK)' : fuelUnit === 'mpg_us' ? 'MPG (US)' : 'l/100 km';
const fShort = fuelUnit === 'l100' ? 'l/100' : 'MPG';
const fShortUpper = fuelUnit === 'mpg_uk' ? 'MPG UK' : fuelUnit === 'mpg_us' ? 'MPG US' : 'L/100';
const vLbl = fuelUnit === 'l100' ? 'L' : 'gal';
const vLblLow = fuelUnit === 'l100' ? 'l' : 'gal';
const cDist = km => (NS.utils && NS.utils.convertDist ? NS.utils.convertDist(km, distUnit) : km);
const cVol = l => (NS.utils && NS.utils.convertVolume ? NS.utils.convertVolume(l, fuelUnit) : l);
const cFuel = l100 => (NS.utils && NS.utils.convertFuelEcon ? NS.utils.convertFuelEcon(l100, fuelUnit) : l100);
const fmtFuel = l100 => {
const v = cFuel(l100);
return v !== null && v !== undefined && Number.isFinite(v) ? yearCardFormatNumber(v, lang, 1) : '–';
};
const tankSizeVal = cVol(YEAR_CARD_CONFIG.assumedTankLiters);
const tankSizeStr = fuelUnit === 'l100'
? `${YEAR_CARD_CONFIG.assumedTankLiters}L`
: `${yearCardFormatNumber(tankSizeVal, lang, 1)} gal`;
const ecoThrStr = distUnit === 'mi' ? '9.3 MI' : '15 KM';
const ecoThrLow = distUnit === 'mi' ? '9.3 mi' : '15 km';
const formulaStr = fuelUnit === 'l100' ? 'ΣL / Σkm × 100' : (fuelUnit === 'mpg_uk' ? 'Σmi / Σgal (UK)' : 'Σmi / Σgal (US)');
const distNum = yearCardFormatNumber(Math.round(cDist(data.totalDist)), lang, 0);
const fuelNum = data.weightedFuel !== null ? fmtFuel(data.weightedFuel) : '–';
const driveStr = yearCardFormatDriveTime(data.driveHours, lang);
const earthSub = yearCardFormatEarthSubtitle(data.totalDist, lang);
const tripsStr = isEn
? `${data.tripCount} ${data.tripCount === 1 ? 'trip' : 'trips'}`
: `${data.tripCount} ${NS.utils && NS.utils.pluralTrips ? NS.utils.pluralTrips(data.tripCount, 'pl') : 'jazd'}`;
const streakStr = data.streakDays >= 2
? (isEn ? `${data.streakDays} days in a row` : `${data.streakDays} ${yearCardPluralPlDzien(data.streakDays)} z rzędu`)
: '';
const fmtMoName = m => {
if (!m) return '–';
const base = yearCardMonthName(m.year, m.month, lang, 'long');
return data.includeMonthYear ? `${base} ${m.year}` : base;
};
const bestMo = data.bestMonth
? {
name: fmtMoName(data.bestMonth),
short: yearCardMonthName(data.bestMonth.year, data.bestMonth.month, lang, 'short').replace(/\.$/, '').toUpperCase(),
fuel: fmtFuel(data.bestMonth.weightedFuel),
km: yearCardFormatNumber(Math.round(cDist(data.bestMonth.dist)), lang, 0)
}
: null;
const worstMo = data.worstMonth
? {
name: fmtMoName(data.worstMonth),
short: yearCardMonthName(data.worstMonth.year, data.worstMonth.month, lang, 'short').replace(/\.$/, '').toUpperCase(),
fuel: fmtFuel(data.worstMonth.weightedFuel),
km: yearCardFormatNumber(Math.round(cDist(data.worstMonth.dist)), lang, 0)
}
: null;
const longest = data.longestTrip
? {
val: `${yearCardFormatNumber(Math.round(cDist(data.longestTrip.dist)), lang, 0)} ${dLbl}`,
route: data.longestRoute || (isEn ? 'Longest single trip' : 'Najdłuższy przejazd'),
sub: data.longestTrip.hasFuel && data.longestTrip.fuel > 0
? `${fmtFuel(data.longestTrip.fuel)} ${fLbl}`
: ''
}
: { val: '–', route: '', sub: '' };
const topRoute = data.topCorridor
? {
lbl: isEn ? 'TOP CORRIDOR' : 'NAJCZĘSTSZA TRASA',
val: `${yearCardFormatNumber(data.topCorridor.count, lang, 0)}×`,
route: data.topCorridor.route,
sub: data.topCorridor.weightedFuel !== null
? `${yearCardFormatNumber(Math.round(cDist(data.topCorridor.dist)), lang, 0)} ${dLbl} · ${fmtFuel(data.topCorridor.weightedFuel)} ${fShort}`
: `${yearCardFormatNumber(Math.round(cDist(data.topCorridor.dist)), lang, 0)} ${dLbl}`
}
: {
lbl: isEn ? 'TOTAL FUEL BURNED' : 'ZUŻYTE PALIWO',
val: data.totalLiters > 0 ? `${yearCardFormatNumber(Math.round(cVol(data.totalLiters)), lang, 0)} ${vLblLow}` : '–',
route: data.totalLiters > 0
? (isEn ? `≈ ${Math.max(1, Math.round(data.totalLiters / YEAR_CARD_CONFIG.assumedTankLiters))}× ${tankSizeStr} tank` : `≈ ${Math.max(1, Math.round(data.totalLiters / YEAR_CARD_CONFIG.assumedTankLiters))}× bak ${tankSizeStr}`)
: '',
sub: `${yearCardFormatNumber(cDist(data.totalDist / Math.max(1, data.tripCount)), lang, 1)} ${dLbl} / ${isEn ? 'trip' : 'trasę'}`
};
const eco = data.lowestFuelTrip
? {
val: `${fmtFuel(data.lowestFuelTrip.fuel)} ${fShort}`,
route: data.lowestFuelRoute || (isEn ? `Trip: ${yearCardFormatNumber(Math.round(cDist(data.lowestFuelTrip.dist)), lang, 0)} ${dLbl}` : `Trasa: ${yearCardFormatNumber(Math.round(cDist(data.lowestFuelTrip.dist)), lang, 0)} ${dLbl}`),
sub: isEn
? `Distance: ${yearCardFormatNumber(Math.round(cDist(data.lowestFuelTrip.dist)), lang, 0)} ${dLbl}`
: `Dystans: ${yearCardFormatNumber(Math.round(cDist(data.lowestFuelTrip.dist)), lang, 0)} ${dLbl}`
}
: { val: '–', route: isEn ? `No ≥${ecoThrLow} fuel data` : `Brak tras ≥${ecoThrLow}`, sub: '' };
const brandTitle = String(data.title || 'MyAutoStats').replace(/^MyAutoStats/, '[re:auto]');
const rangeNote = isEn
? `Range: ${data.rangeInfo.text} · trip-computer fuel economy`
: `Zakres: ${data.rangeInfo.text} · spalanie wg komputera pokładowego`;
const footBrand = isEn
? 'MYAUTOSTATS.COM · 100% LOCAL FROM CSV'
: 'MYAUTOSTATS.COM · 100% LOKALNIE Z PLIKU CSV';
return {
distUnit, fuelUnit, dLbl, dLblUpper, fLbl, fShort, fShortUpper, vLbl, vLblLow,
cDist, cVol, cFuel, fmtFuel, tankSizeStr, ecoThrStr, ecoThrLow, formulaStr,
distNum, fuelNum, driveStr, earthSub, tripsStr, streakStr,
bestMo, worstMo, longest, topRoute, eco, brandTitle, rangeNote, footBrand, isEn
};
}
function drawRoundRect(ctx, x, y, w, h, r, fill, stroke, lineWidth) {
const rad = Math.max(0, Math.min(r || 0, w / 2, h / 2));
ctx.beginPath();
ctx.moveTo(x + rad, y);
ctx.arcTo(x + w, y, x + w, y + h, rad);
ctx.arcTo(x + w, y + h, x, y + h, rad);
ctx.arcTo(x, y + h, x, y, rad);
ctx.arcTo(x, y, x + w, y, rad);
ctx.closePath();
if (fill) {
ctx.fillStyle = fill;
ctx.fill();
}
if (stroke) {
ctx.strokeStyle = stroke;
ctx.lineWidth = lineWidth || 1.5;
ctx.stroke();
}
}
function getChronoPalette(theme, archId) {
if (theme === 'light') {
return {
isLight: true,
bg1: '#EFECE5',
bg2: '#E5E1D6',
bg3: '#DDD8CB',
panel: 'rgba(255,255,255,0.74)',
panelDark: 'rgba(255,255,255,0.86)',
panelBrd: 'rgba(28,25,23,0.16)',
hubFill: '#FAF8F3',
hubBrd: 'rgba(28,25,23,0.22)',
grid: 'rgba(28,25,23,0.045)',
tickMajor: 'rgba(28,25,23,0.34)',
tickMinor: 'rgba(28,25,23,0.13)',
ringSub: 'rgba(28,25,23,0.12)',
ringAvg: 'rgba(28,25,23,0.34)',
tx: '#181614',
tx2: '#44403C',
mu: '#66615B',
c1: '#0284C7',
c2: '#D91B5C',
c3: '#15803D',
c4: '#C26A08',
violet: '#6D28D9',
glow1: 'rgba(2,132,199,0.11)',
glow2: 'rgba(217,27,92,0.08)',
webFill: 'rgba(2,132,199,0.08)',
webStroke: 'rgba(2,132,199,0.36)',
bestBg: 'rgba(21,128,61,0.11)',
worstBg: 'rgba(217,27,92,0.11)',
pillBg: 'rgba(217,27,92,0.12)',
pillBrd: 'rgba(217,27,92,0.55)',
pillTx: '#9D174D'
};
}
if (theme === 'dark') {
return {
isLight: false,
bg1: '#0A0D12',
bg2: '#11171D',
bg3: '#070A0E',
panel: 'rgba(244,244,231,0.045)',
panelDark: 'rgba(5,8,12,0.52)',
panelBrd: 'rgba(244,244,231,0.12)',
hubFill: 'rgba(9,13,19,0.96)',
hubBrd: 'rgba(244,244,231,0.22)',
grid: 'rgba(244,244,231,0.038)',
tickMajor: 'rgba(244,244,231,0.34)',
tickMinor: 'rgba(244,244,231,0.11)',
ringSub: 'rgba(244,244,231,0.10)',
ringAvg: 'rgba(244,244,231,0.28)',
tx: '#F4F4E7',
tx2: '#C8C7BC',
mu: '#9D9C93',
c1: '#E06A45',
c2: '#F59E0B',
c3: '#98A84B',
c4: '#FBBF24',
violet: '#A896B8',
glow1: 'rgba(224,106,69,0.22)',
glow2: 'rgba(152,168,75,0.16)',
webFill: 'rgba(224,106,69,0.10)',
webStroke: 'rgba(224,106,69,0.38)',
bestBg: 'rgba(152,168,75,0.18)',
worstBg: 'rgba(224,106,69,0.18)',
pillBg: 'rgba(224,106,69,0.16)',
pillBrd: 'rgba(224,106,69,0.62)',
pillTx: '#F4F4E7'
};
}
if (theme === 'porsche') {
return {
isLight: false,
bg1: '#090B0E',
bg2: '#121720',
bg3: '#06080B',
panel: 'rgba(255,255,255,0.042)',
panelDark: 'rgba(4,6,10,0.56)',
panelBrd: 'rgba(255,255,255,0.11)',
hubFill: 'rgba(7,9,13,0.96)',
hubBrd: 'rgba(255,255,255,0.20)',
grid: 'rgba(255,255,255,0.036)',
tickMajor: 'rgba(255,255,255,0.34)',
tickMinor: 'rgba(255,255,255,0.11)',
ringSub: 'rgba(255,255,255,0.09)',
ringAvg: 'rgba(255,255,255,0.26)',
tx: '#FFFFFF',
tx2: '#CBD5E1',
mu: '#96A1B4',
c1: '#B8FF2C',
c2: '#FF4D5A',
c3: '#38E8B0',
c4: '#FACC15',
violet: '#818CF8',
glow1: 'rgba(184,255,44,0.16)',
glow2: 'rgba(255,77,90,0.15)',
webFill: 'rgba(184,255,44,0.09)',
webStroke: 'rgba(184,255,44,0.36)',
bestBg: 'rgba(56,232,176,0.16)',
worstBg: 'rgba(255,77,90,0.18)',
pillBg: 'rgba(184,255,44,0.14)',
pillBrd: 'rgba(184,255,44,0.62)',
pillTx: '#FFFFFF'
};
}
const archPalettes = {
night_owl: { c1: '#A855F7', c2: '#EC4899', c3: '#38BDF8', c4: '#FBBF24', g1: 'rgba(168,85,247,0.26)', g2: 'rgba(236,72,153,0.20)', wf: 'rgba(168,85,247,0.11)', ws: 'rgba(168,85,247,0.40)' },
highway_cruiser: { c1: '#F59E0B', c2: '#EF4444', c3: '#2CEAA3', c4: '#38BDF8', g1: 'rgba(245,158,11,0.24)', g2: 'rgba(239,68,68,0.18)', wf: 'rgba(245,158,11,0.10)', ws: 'rgba(245,158,11,0.40)' },
urban_sprinter: { c1: '#2CEAA3', c2: '#06B6D4', c3: '#FACC15', c4: '#F59E0B', g1: 'rgba(44,234,163,0.22)', g2: 'rgba(6,182,212,0.18)', wf: 'rgba(44,234,163,0.10)', ws: 'rgba(44,234,163,0.38)' },
early_bird: { c1: '#38BDF8', c2: '#FB923C', c3: '#4ADE80', c4: '#FACC15', g1: 'rgba(56,189,248,0.24)', g2: 'rgba(251,146,60,0.19)', wf: 'rgba(56,189,248,0.10)', ws: 'rgba(56,189,248,0.38)' },
daily_rhythm: { c1: '#38BDF8', c2: '#A855F7', c3: '#2CEAA3', c4: '#FBBF24', g1: 'rgba(56,189,248,0.24)', g2: 'rgba(168,85,247,0.20)', wf: 'rgba(56,189,248,0.10)', ws: 'rgba(56,189,248,0.38)' },
weekend_explorer: { c1: '#00E5FF', c2: '#FF3D7F', c3: '#2CEAA3', c4: '#FBBF24', g1: 'rgba(0,229,255,0.24)', g2: 'rgba(255,61,127,0.19)', wf: 'rgba(0,229,255,0.10)', ws: 'rgba(0,229,255,0.38)' }
};
const a = archPalettes[archId] || archPalettes.weekend_explorer;
return {
isLight: false,
bg1: '#080B12',
bg2: '#0F1424',
bg3: '#06080E',
panel: 'rgba(255,255,255,0.044)',
panelDark: 'rgba(5,7,14,0.52)',
panelBrd: 'rgba(255,255,255,0.11)',
hubFill: 'rgba(7,10,17,0.96)',
hubBrd: 'rgba(255,255,255,0.20)',
grid: 'rgba(255,255,255,0.036)',
tickMajor: 'rgba(255,255,255,0.34)',
tickMinor: 'rgba(255,255,255,0.11)',
ringSub: 'rgba(255,255,255,0.09)',
ringAvg: 'rgba(255,255,255,0.26)',
tx: '#FFFFFF',
tx2: '#D0D6E6',
mu: '#9AA3BE',
c1: a.c1,
c2: a.c2,
c3: a.c3,
c4: a.c4,
violet: '#A855F7',
glow1: a.g1,
glow2: a.g2,
webFill: a.wf,
webStroke: a.ws,
bestBg: 'rgba(44,234,163,0.15)',
worstBg: 'rgba(255,61,127,0.16)',
pillBg: 'rgba(255,61,127,0.16)',
pillBrd: a.c2,
pillTx: '#FFFFFF'
};
}
function drawLayoutTelemetry(ctx, data, theme, L, sans, mono, opts) {
const W = YEAR_CARD_CONFIG.canvasWidth;
const H = YEAR_CARD_CONFIG.canvasHeight;
const M = 48;
const innerW = W - M * 2;
const isEn = L.isEn;
const stripMetric = (opts && opts.stripMetric === 'km') ? 'km' : 'liters';
const pal = getChronoPalette(theme, data.archetype && data.archetype.id);
const bgGrad = ctx.createLinearGradient(0, 0, W * 0.45, H);
bgGrad.addColorStop(0, pal.bg1);
bgGrad.addColorStop(0.55, pal.bg2);
bgGrad.addColorStop(1, pal.bg3);
ctx.fillStyle = bgGrad;
ctx.fillRect(0, 0, W, H);
const g1 = ctx.createRadialGradient(W / 2, 405, 30, W / 2, 405, 450);
g1.addColorStop(0, pal.glow1);
g1.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = g1;
ctx.fillRect(0, 0, W, H);
const g2 = ctx.createRadialGradient(W * 0.88, 120, 10, W * 0.88, 120, 340);
g2.addColorStop(0, pal.glow2);
g2.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = g2;
ctx.fillRect(0, 0, W, H);
ctx.strokeStyle = pal.grid;
ctx.lineWidth = 1;
for (let gx = 48; gx < W; gx += 48) {
ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
}
for (let gy = 48; gy < H; gy += 48) {
ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
}
drawRoundRect(ctx, 22, 22, W - 44, H - 44, 26, null, pal.panelBrd, 1.5);
drawRoundRect(ctx, M, 44, 156, 42, 11, pal.panel, pal.panelBrd, 1.5);
ctx.font = `700 21px ${mono}`;
ctx.fillStyle = pal.tx;
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText('[re:auto]', M + 78, 66);
const rangeSub = data.preset === '12m'
? (isEn ? 'LAST 12 MONTHS' : 'OSTATNIE 12 MIES.')
: data.rangeInfo.singleYear
? String(data.rangeInfo.year)
: data.rangeInfo.text.toUpperCase();
ctx.textBaseline = 'alphabetic';
yearCardDrawTextFit(ctx, rangeSub, M + 172, 72, 330, {
weight: 600, maxSize: 19, minSize: 14, family: mono, color: pal.tx2
});
const domainTxt = 'myautostats.com';
ctx.font = `700 17px ${mono}`;
const domTextW = ctx.measureText(domainTxt).width;
const domPillW = Math.round(domTextW + 58);
const domPillY = 95;
const domPillH = 32;
drawRoundRect(
ctx,
M, domPillY, domPillW, domPillH, 16,
pal.isLight ? 'rgba(2,132,199,0.11)' : pal.webFill,
pal.c1,
1.5
);
ctx.save();
if (!pal.isLight) {
ctx.shadowColor = pal.c1;
ctx.shadowBlur = 10;
}
ctx.fillStyle = pal.c1;
ctx.beginPath();
ctx.arc(M + 18, domPillY + domPillH / 2, 4.2, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
ctx.font = `700 17px ${mono}`;
ctx.fillStyle = pal.c1;
ctx.textAlign = 'left';
ctx.textBaseline = 'middle';
ctx.fillText(domainTxt, M + 31, domPillY + domPillH / 2 + 0.5);
ctx.fillStyle = pal.tx2;
ctx.font = `700 15px ${mono}`;
ctx.fillText('↗', M + domPillW - 22, domPillY + domPillH / 2 + 0.5);
ctx.textBaseline = 'alphabetic';
const archText = data.archetype.label.toUpperCase();
ctx.font = `700 18px ${mono}`;
const archTextW = ctx.measureText(archText).width;
const pillW = Math.min(430, Math.max(220, Math.round(archTextW + 68)));
const pillX = W - M - pillW;
drawRoundRect(ctx, pillX, 46, pillW, 46, 23, pal.pillBg, pal.pillBrd, 1.8);
ctx.save();
if (!pal.isLight) {
ctx.shadowColor = pal.c2;
ctx.shadowBlur = 12;
}
ctx.fillStyle = pal.c2;
ctx.beginPath();
ctx.arc(pillX + 26, 69, 5.5, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
yearCardDrawTextFit(ctx, archText, pillX + 44, 76, pillW - 62, {
weight: 700, maxSize: 18, minSize: 14, family: mono, color: pal.pillTx
});
const cx = W / 2;
const cy = 408;
const hubR = 128;
const earthR = 138;
const spokeMinR = 160;
const spokeMaxR = 232;
const bezelR = 252;
const lblR = 278;
const series = data.monthlySeries || [];
const totalLitersRounded = data.totalLiters > 0 ? Math.round(data.totalLiters) : 0;
const approxTanks = totalLitersRounded > 0 ? Math.max(1, Math.round(totalLitersRounded / YEAR_CARD_CONFIG.assumedTankLiters)) : 0;
const earthPctRaw = (data.totalDist / YEAR_CARD_CONFIG.earthCircumferenceKm) * 100;
const earthFrac = Math.max(0.03, Math.min(1, data.totalDist / YEAR_CARD_CONFIG.earthCircumferenceKm));
const earthValTxt = earthPctRaw >= 100
? `${yearCardFormatNumber(data.totalDist / YEAR_CARD_CONFIG.earthCircumferenceKm, data.lang, 1)}×`
: `${Math.max(1, Math.round(earthPctRaw))}%`;
for (let ti = 0; ti < 60; ti++) {
const ang = (ti * 6 - 90) * Math.PI / 180;
const major = ti % 5 === 0;
const r1 = bezelR - (major ? 13 : 6.5);
ctx.beginPath();
ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
ctx.lineTo(cx + Math.cos(ang) * bezelR, cy + Math.sin(ang) * bezelR);
ctx.strokeStyle = major ? pal.tickMajor : pal.tickMinor;
ctx.lineWidth = major ? 2.4 : 1.4;
ctx.stroke();
}
ctx.beginPath();
ctx.arc(cx, cy, spokeMaxR, 0, Math.PI * 2);
ctx.strokeStyle = pal.ringSub;
ctx.lineWidth = 1.5;
ctx.stroke();
let maxLitersMonth = null;
if (series.length >= 1) {
const fVals = series.map(m => m.weightedFuel);
const minF = Math.min(...fVals);
const maxF = Math.max(...fVals);
const loF = Math.max(0, minF - 0.55);
const hiF = Math.max(loF + 1.2, maxF + 0.3);
const maxKm = Math.max(1, ...series.map(m => m.dist || 0));
const maxL = Math.max(1, ...series.map(m => m.liters || 0));
for (let i = 0; i < series.length; i++) {
if (!maxLitersMonth || (series[i].liters || 0) > (maxLitersMonth.liters || 0)) {
maxLitersMonth = series[i];
}
}
if (data.weightedFuel !== null) {
const avgNorm = Math.max(0, Math.min(1, (data.weightedFuel - loF) / (hiF - loF)));
const avgR = spokeMinR + avgNorm * (spokeMaxR - spokeMinR);
ctx.save();
ctx.setLineDash([7, 6]);
ctx.beginPath();
ctx.arc(cx, cy, avgR, 0, Math.PI * 2);
ctx.strokeStyle = pal.ringAvg;
ctx.lineWidth = 1.8;
ctx.stroke();
ctx.restore();
}
const stepDeg = 360 / series.length;
const tipPts = series.map((m, i) => {
const deg = i * stepDeg - 90;
const rad = deg * Math.PI / 180;
const norm = Math.max(0, Math.min(1, (m.weightedFuel - loF) / (hiF - loF)));
const r = spokeMinR + norm * (spokeMaxR - spokeMinR);
return {
m,
rad,
r,
x1: cx + Math.cos(rad) * (earthR + 10),
y1: cy + Math.sin(rad) * (earthR + 10),
x2: cx + Math.cos(rad) * r,
y2: cy + Math.sin(rad) * r,
lx: cx + Math.cos(rad) * lblR,
ly: cy + Math.sin(rad) * lblR
};
});
if (tipPts.length >= 3) {
ctx.beginPath();
tipPts.forEach((pt, idx) => {
if (idx === 0) ctx.moveTo(pt.x2, pt.y2);
else ctx.lineTo(pt.x2, pt.y2);
});
ctx.closePath();
ctx.fillStyle = pal.webFill;
ctx.fill();
ctx.strokeStyle = pal.webStroke;
ctx.lineWidth = 2;
ctx.stroke();
}
tipPts.forEach(pt => {
const m = pt.m;
const col = m.isBest ? pal.c3 : (m.isWorst ? pal.c2 : pal.c1);
const volRatio = stripMetric === 'liters' && m.liters > 0 ? (m.liters / maxL) : ((m.dist || 0) / maxKm);
const sw = 8 + volRatio * 13;
ctx.save();
if (!pal.isLight && (m.isBest || m.isWorst)) {
ctx.shadowColor = col;
ctx.shadowBlur = 14;
}
ctx.beginPath();
ctx.moveTo(pt.x1, pt.y1);
ctx.lineTo(pt.x2, pt.y2);
ctx.strokeStyle = col;
ctx.globalAlpha = (m.isBest || m.isWorst) ? 1 : 0.82;
ctx.lineWidth = sw;
ctx.lineCap = 'round';
ctx.stroke();
ctx.restore();
ctx.beginPath();
ctx.arc(pt.x2, pt.y2, (m.isBest || m.isWorst) ? 6.5 : 3.5, 0, Math.PI * 2);
ctx.fillStyle = pal.isLight ? '#FFFFFF' : '#FFFFFF';
ctx.fill();
if (pal.isLight) {
ctx.strokeStyle = col;
ctx.lineWidth = 2;
ctx.stroke();
}
ctx.font = `${(m.isBest || m.isWorst) ? 700 : 600} 18px ${mono}`;
ctx.fillStyle = (m.isBest || m.isWorst) ? col : pal.mu;
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText(m.label, pt.lx, pt.ly);
});
ctx.textBaseline = 'alphabetic';
ctx.textAlign = 'left';
}
ctx.beginPath();
ctx.arc(cx, cy, earthR, 0, Math.PI * 2);
ctx.strokeStyle = pal.ringSub;
ctx.lineWidth = 7;
ctx.stroke();
ctx.save();
if (!pal.isLight) {
ctx.shadowColor = pal.c3;
ctx.shadowBlur = 14;
}
const earthGrad = ctx.createLinearGradient(cx, cy - earthR, cx + earthR, cy);
earthGrad.addColorStop(0, pal.c1);
earthGrad.addColorStop(1, pal.c3);
ctx.beginPath();
ctx.arc(cx, cy, earthR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * earthFrac);
ctx.strokeStyle = earthGrad;
ctx.lineWidth = 7.5;
ctx.lineCap = 'round';
ctx.stroke();
ctx.restore();
ctx.beginPath();
ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
ctx.fillStyle = pal.hubFill;
ctx.fill();
ctx.strokeStyle = pal.hubBrd;
ctx.lineWidth = 2.5;
ctx.stroke();
ctx.save();
ctx.setLineDash([4, 6]);
ctx.beginPath();
ctx.arc(cx, cy, hubR - 10, 0, Math.PI * 2);
ctx.strokeStyle = pal.ringSub;
ctx.lineWidth = 1.5;
ctx.stroke();
ctx.restore();
ctx.font = `600 15px ${mono}`;
ctx.fillStyle = pal.mu;
ctx.textAlign = 'center';
ctx.fillText(isEn ? `TOTAL ${L.dLblUpper}` : `PRZEBIEG ${L.dLblUpper}`, cx, cy - 60);
yearCardDrawTextFit(ctx, L.distNum, cx, cy + 4, hubR * 1.66, {
weight: 800, maxSize: 56, minSize: 32, family: mono, color: pal.tx, align: 'center'
});
ctx.strokeStyle = pal.panelBrd;
ctx.lineWidth = 1.5;
ctx.beginPath(); ctx.moveTo(cx - 80, cy + 20); ctx.lineTo(cx + 80, cy + 20); ctx.stroke();
const totalVolRounded = totalLitersRounded > 0 ? Math.round(L.cVol(data.totalLiters)) : 0;
if (totalLitersRounded > 0) {
ctx.beginPath(); ctx.moveTo(cx, cy + 30); ctx.lineTo(cx, cy + 84); ctx.stroke();
yearCardDrawTextFit(ctx, L.fuelNum, cx - 44, cy + 56, 78, {
weight: 800, maxSize: 28, minSize: 18, family: mono, color: pal.c1, align: 'center'
});
ctx.font = `600 13px ${mono}`;
ctx.fillStyle = pal.mu;
ctx.textAlign = 'center';
ctx.fillText(L.fShort, cx - 44, cy + 78);
const volSuffix = L.fuelUnit === 'l100' ? 'L' : ' gal';
const litTxt = `${yearCardFormatNumber(totalVolRounded, data.lang, 0)}${L.fuelUnit === 'l100' ? 'L' : 'g'}`;
yearCardDrawTextFit(ctx, litTxt, cx + 44, cy + 56, 78, {
weight: 800, maxSize: 26, minSize: 16, family: mono, color: pal.c4, align: 'center'
});
ctx.font = `600 13px ${mono}`;
ctx.fillStyle = pal.mu;
ctx.fillText(isEn ? (L.fuelUnit === 'l100' ? 'BURNED' : 'GALLONS') : 'PALIWA', cx + 44, cy + 78);
} else {
yearCardDrawTextFit(ctx, `${L.fuelNum} ${L.fShort}`, cx, cy + 62, hubR * 1.5, {
weight: 700, maxSize: 30, minSize: 18, family: mono, color: pal.c1, align: 'center'
});
}
ctx.textAlign = 'left';
ctx.font = `600 15px ${mono}`;
ctx.fillStyle = pal.mu;
ctx.fillText(isEn ? 'BURNED FUEL' : 'SPALONE PALIWO', M, 174);
yearCardDrawTextFit(
ctx,
totalLitersRounded > 0 ? `${yearCardFormatNumber(totalVolRounded, data.lang, 0)} ${L.vLbl}` : '–',
M, 212, 200,
{ weight: 800, maxSize: 34, minSize: 22, family: mono, color: pal.c4 }
);
if (approxTanks > 0) {
yearCardDrawTextFit(
ctx,
isEn ? `≈ ${approxTanks}× ${L.tankSizeStr} tank` : `≈ ${approxTanks}× bak ${L.tankSizeStr}`,
M, 238, 210,
{ weight: 600, maxSize: 16, minSize: 14, family: mono, color: pal.tx2 }
);
}
ctx.font = `600 15px ${mono}`;
ctx.fillStyle = pal.mu;
ctx.fillText(isEn ? 'EARTH CIRCUMFERENCE' : 'OBWÓD ZIEMI', M, 608);
yearCardDrawTextFit(ctx, earthValTxt, M, 646, 200, {
weight: 800, maxSize: 34, minSize: 22, family: mono, color: pal.c3
});
yearCardDrawTextFit(ctx, L.driveStr, M, 674, 220, {
weight: 600, maxSize: 16, minSize: 14, family: mono, color: pal.tx2
});
ctx.textAlign = 'right';
ctx.font = `600 15px ${mono}`;
ctx.fillStyle = pal.mu;
ctx.fillText(isEn ? 'SEASON RANGE' : 'ROZSTĘP SEZONU', W - M, 174);
if (L.bestMo && L.worstMo) {
yearCardDrawTextFit(ctx, `${L.bestMo.fuel} – ${L.worstMo.fuel}`, W - M, 212, 220, {
weight: 800, maxSize: 30, minSize: 20, family: mono, color: pal.c3, align: 'right'
});
ctx.font = `600 16px ${mono}`;
ctx.fillStyle = pal.tx2;
ctx.textAlign = 'right';
ctx.fillText(L.fLbl, W - M, 238);
} else {
yearCardDrawTextFit(ctx, `${L.fuelNum} ${L.fShort}`, W - M, 212, 210, {
weight: 800, maxSize: 30, minSize: 20, family: mono, color: pal.c1, align: 'right'
});
}
ctx.font = `600 15px ${mono}`;
ctx.fillStyle = pal.mu;
ctx.textAlign = 'right';
ctx.fillText(isEn ? 'ACTIVITY' : 'AKTYWNOŚĆ', W - M, 608);
yearCardDrawTextFit(ctx, L.tripsStr, W - M, 646, 220, {
weight: 800, maxSize: 30, minSize: 20, family: mono, color: pal.tx, align: 'right'
});
if (L.streakStr) {
yearCardDrawTextFit(ctx, L.streakStr, W - M, 674, 220, {
weight: 600, maxSize: 16, minSize: 14, family: mono, color: pal.c3, align: 'right'
});
}
ctx.textAlign = 'left';
const stY = 716, stH = 166;
drawRoundRect(ctx, M, stY, innerW, stH, 18, pal.panelDark, pal.panelBrd, 1.5);
const stripVolLabel = L.fuelUnit === 'l100' ? 'L' : 'GAL';
const stripTitle = stripMetric === 'liters'
? (isEn ? `MONTHLY LOG · FUEL (${L.fShortUpper}) + BURNED (${stripVolLabel})` : `LOG MIESIĘCZNY · SPALANIE (${L.fShortUpper}) + PALIWO (${stripVolLabel})`)
: (isEn ? `MONTHLY LOG · FUEL (${L.fShortUpper}) + DISTANCE (${L.dLblUpper})` : `LOG MIESIĘCZNY · SPALANIE (${L.fShortUpper}) + DYSTANS (${L.dLblUpper})`);
yearCardDrawTextFit(ctx, stripTitle, M + 22, stY + 30, innerW - 340, {
weight: 700, maxSize: 15, minSize: 14, family: mono, color: pal.mu
});
if (stripMetric === 'liters' && maxLitersMonth && maxLitersMonth.liters > 0) {
const peakVol = Math.round(L.cVol(maxLitersMonth.liters));
const peakLTxt = isEn
? `MAX FUEL: ${maxLitersMonth.label} ${peakVol}${L.fuelUnit === 'l100' ? 'L' : 'g'}`
: `MAX PALIWA: ${maxLitersMonth.label} ${peakVol}${L.fuelUnit === 'l100' ? 'L' : 'g'}`;
yearCardDrawTextFit(ctx, peakLTxt, W - M - 22, stY + 30, 300, {
weight: 700, maxSize: 15, minSize: 14, family: mono, color: pal.c4, align: 'right'
});
} else if (L.bestMo && L.worstMo) {
yearCardDrawTextFit(ctx, `▲ ${L.bestMo.short} ${L.bestMo.fuel}  ·  ▼ ${L.worstMo.short} ${L.worstMo.fuel}`, W - M - 22, stY + 30, 320, {
weight: 700, maxSize: 15, minSize: 14, family: mono, color: pal.c3, align: 'right'
});
}
ctx.strokeStyle = pal.panelBrd;
ctx.lineWidth = 1;
ctx.beginPath(); ctx.moveTo(M + 18, stY + 44); ctx.lineTo(W - M - 18, stY + 44); ctx.stroke();
if (series.length >= 1) {
const padX = 16;
const colAreaW = innerW - padX * 2;
const colW = colAreaW / series.length;
const compactCols = series.length >= 10;
for (let i = 0; i < series.length; i++) {
const m = series[i];
const colX = M + padX + i * colW;
const colCx = colX + colW / 2;
const isMaxL = Boolean(maxLitersMonth && m.key === maxLitersMonth.key && m.liters > 0);
const valCol = m.isBest ? pal.c3 : (m.isWorst ? pal.c2 : pal.tx);
if (m.isBest || m.isWorst) {
drawRoundRect(
ctx,
colX + 3, stY + 52, colW - 6, stH - 62, 10,
m.isBest ? pal.bestBg : pal.worstBg,
m.isBest ? pal.c3 : pal.c2,
1.2
);
}
ctx.textAlign = 'center';
ctx.font = `700 ${compactCols ? 15 : 18}px ${mono}`;
ctx.fillStyle = (m.isBest || m.isWorst) ? valCol : pal.mu;
ctx.fillText(m.label, colCx, stY + 78);
ctx.font = `800 ${compactCols ? 21 : 25}px ${mono}`;
ctx.fillStyle = valCol;
ctx.fillText(L.fmtFuel(m.weightedFuel), colCx, stY + 112);
const mDistDisp = Math.round(L.cDist(m.dist));
const mVolDisp = m.liters > 0 ? Math.round(L.cVol(m.liters)) : 0;
const subTxt = stripMetric === 'liters'
? (m.liters > 0 ? `${mVolDisp}${L.fuelUnit === 'l100' ? 'L' : 'g'}` : '–')
: (mDistDisp >= 1000 && compactCols ? `${(mDistDisp / 1000).toFixed(1)}k` : `${mDistDisp}`);
ctx.font = `${isMaxL && stripMetric === 'liters' ? 700 : 600} ${compactCols ? 15 : 17}px ${mono}`;
ctx.fillStyle = (isMaxL && stripMetric === 'liters') ? pal.c4 : pal.mu;
ctx.fillText(subTxt, colCx, stY + 144);
}
ctx.textAlign = 'left';
} else {
yearCardDrawTextFit(ctx, isEn ? 'No monthly fuel data in CSV' : 'Brak danych spalania w miesiącach', cx, stY + 114, innerW - 40, {
weight: 600, maxSize: 20, minSize: 14, family: mono, color: pal.mu, align: 'center'
});
}
const recY = 902, recH = 198, rGap = 18;
const recW = (innerW - rGap * 2) / 3;
const recCards = [
{
col: pal.violet,
lbl: isEn ? 'LONGEST TRIP' : 'NAJDŁUŻSZA TRASA',
val: L.longest.val,
route: L.longest.route,
sub: L.longest.sub
},
{
col: pal.c4,
lbl: L.topRoute.lbl,
val: L.topRoute.val,
route: L.topRoute.route,
sub: L.topRoute.sub
},
{
col: pal.c3,
lbl: isEn ? `ECO RECORD (≥${L.ecoThrStr})` : `REKORD ECO (≥${L.ecoThrStr})`,
val: L.eco.val,
route: L.eco.route,
sub: L.eco.sub
}
];
recCards.forEach((rc, idx) => {
const rx = M + idx * (recW + rGap);
drawRoundRect(ctx, rx, recY, recW, recH, 18, pal.panel, pal.panelBrd, 1.5);
ctx.save();
drawRoundRect(ctx, rx, recY, recW, recH, 18, null, null, 0);
ctx.clip();
ctx.fillStyle = rc.col;
ctx.fillRect(rx, recY, recW, 5);
ctx.restore();
yearCardDrawTextFit(ctx, rc.lbl, rx + 20, recY + 38, recW - 36, {
weight: 700, maxSize: 15, minSize: 14, family: mono, color: pal.mu
});
yearCardDrawTextFit(ctx, rc.val, rx + 20, recY + 94, recW - 36, {
weight: 800, maxSize: 40, minSize: 24, family: mono, color: rc.col
});
if (rc.route) {
yearCardDrawTextFit(ctx, rc.route, rx + 20, recY + 138, recW - 36, {
weight: 700, maxSize: 19, minSize: 14, family: sans, color: pal.tx
});
}
if (rc.sub) {
yearCardDrawTextFit(ctx, rc.sub, rx + 20, recY + 172, recW - 36, {
weight: 600, maxSize: 16, minSize: 14, family: mono, color: pal.tx2
});
}
});
const bY = 1120, bH = 104;
drawRoundRect(ctx, M, bY, innerW, bH, 18, pal.panel, pal.panelBrd, 1.5);
ctx.font = `700 19px ${mono}`;
ctx.fillStyle = pal.c2;
ctx.fillText(`${isEn ? 'MON–FRI' : 'PN–PT'} ${data.weekdayPct}% km`, M + 24, bY + 38);
if (L.bestMo && L.worstMo) {
yearCardDrawTextFit(
ctx,
`▲ ${L.bestMo.short} ${L.bestMo.fuel}  ·  ▼ ${L.worstMo.short} ${L.worstMo.fuel}`,
cx, bY + 38, 360,
{ weight: 600, maxSize: 16, minSize: 14, family: mono, color: pal.mu, align: 'center' }
);
}
ctx.font = `700 19px ${mono}`;
ctx.textAlign = 'right';
ctx.fillStyle = pal.c1;
ctx.fillText(`WEEKEND ${data.weekendPct}% km`, W - M - 24, bY + 38);
ctx.textAlign = 'left';
const barX = M + 24, barW = innerW - 48, barY = bY + 58, barH = 22;
drawRoundRect(ctx, barX, barY, barW, barH, 11, pal.ringSub, null, 0);
const w1 = data.weekdayPct <= 0 ? 0 : (data.weekdayPct >= 100 ? barW : Math.max(18, Math.min(barW - 18, Math.round(barW * (data.weekdayPct / 100)))));
if (w1 > 0) {
ctx.save();
if (!pal.isLight) {
ctx.shadowColor = pal.c2;
ctx.shadowBlur = 12;
}
drawRoundRect(ctx, barX, barY, w1 === barW ? barW : Math.max(12, w1 - 4), barH, 11, pal.c2, null, 0);
ctx.restore();
}
if (w1 < barW) {
const x2 = w1 === 0 ? barX : barX + w1 + 4;
const w2 = w1 === 0 ? barW : Math.max(12, barW - w1 - 4);
ctx.save();
if (!pal.isLight) {
ctx.shadowColor = pal.c1;
ctx.shadowBlur = 12;
}
drawRoundRect(ctx, x2, barY, w2, barH, 11, pal.c1, null, 0);
ctx.restore();
}
ctx.strokeStyle = pal.panelBrd;
ctx.lineWidth = 1.5;
ctx.beginPath(); ctx.moveTo(M, 1246); ctx.lineTo(W - M, 1246); ctx.stroke();
yearCardDrawTextFit(ctx, L.rangeNote, M, 1278, innerW - 160, {
weight: 500, maxSize: 17, minSize: 14, family: sans, color: pal.tx2
});
yearCardDrawTextFit(ctx, L.footBrand, M, 1306, innerW - 160, {
weight: 700, maxSize: 17, minSize: 14, family: mono, color: pal.mu
});
}
function drawLayoutTicket(ctx, data, theme, L, sans, mono) {
const W = YEAR_CARD_CONFIG.canvasWidth;
const H = YEAR_CARD_CONFIG.canvasHeight;
const M = 58;
const innerW = W - M * 2;
const isEn = L.isEn;
const pal = theme === 'dark'
? { bg: '#101214', card: '#181B1F', card2: '#22262C', tx: '#F4F3EE', tx2: '#D4D2C9', mu: '#9A9890', brd: 'rgba(244,243,238,0.22)', ink: '#F4F3EE', inkTx: '#101214', c1: '#F43F7A', c2: '#A78BFA', c3: '#38BDF8', c4: '#FBBF24', grn: '#4ADE80', red: '#FB7185' }
: theme === 'light'
? { bg: '#EAE8E1', card: '#F4F2EC', card2: '#E2DFD6', tx: '#1C1917', tx2: '#44403C', mu: '#57534E', brd: 'rgba(28,25,23,0.28)', ink: '#1C1917', inkTx: '#FAF9F6', c1: '#C84B28', c2: '#355C70', c3: '#5F6E2A', c4: '#D97706', grn: '#5F6E2A', red: '#C84B28' }
: { bg: '#F2EFE8', card: '#FAF8F3', card2: '#E7E3D9', tx: '#171412', tx2: '#3F3A35', mu: '#5C564F', brd: 'rgba(23,20,18,0.28)', ink: '#171412', inkTx: '#FAF8F3', c1: '#E11D62', c2: '#6D28D9', c3: '#0284C7', c4: '#EAB308', grn: '#059669', red: '#DC2626' };
ctx.fillStyle = pal.bg;
ctx.fillRect(0, 0, W, H);
ctx.fillStyle = theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(28,25,23,0.05)';
for (let gx = 36; gx < W; gx += 36) {
for (let gy = 36; gy < H; gy += 36) ctx.fillRect(gx, gy, 2, 2);
}
drawColorStripe(ctx, 0, 0, W, 14, [pal.c1, pal.c2, pal.c3, pal.c4]);
drawCropMarks(ctx, M - 16, 42, W - (M - 16) * 2, H - 84, 22, pal.tx, 3);
ctx.fillStyle = pal.ink;
ctx.fillRect(M, 62, 224, 52);
ctx.font = `700 30px ${mono}`;
ctx.fillStyle = pal.inkTx;
ctx.textAlign = 'left';
ctx.fillText('[re:auto]', M + 16, 99);
yearCardDrawTextFit(ctx, data.rangeInfo.singleYear ? String(data.rangeInfo.year) : data.rangeInfo.text, M + 240, 99, 280, {
weight: 700, maxSize: 30, minSize: 18, family: mono, color: pal.c1
});
yearCardDrawTextFit(ctx, 'myautostats.com ↗', W - M, 84, 300, {
weight: 700, maxSize: 20, minSize: 15, family: mono, color: pal.tx, align: 'right'
});
yearCardDrawTextFit(ctx, L.tripsStr.toUpperCase(), W - M, 110, 280, {
weight: 600, maxSize: 15, minSize: 13, family: mono, color: pal.mu, align: 'right'
});
ctx.fillStyle = pal.c1;
ctx.fillRect(M, 134, innerW, 60);
yearCardDrawTextFit(ctx, `${isEn ? 'DRIVER PROFILE' : 'ARCHETYP'}:  ${data.archetype.label.toUpperCase()}`, M + 22, 173, innerW - 44, {
weight: 700, maxSize: 26, minSize: 16, family: mono, color: '#FFFFFF'
});
const odoY = 216, odoH = 248;
drawDashedBox(ctx, M, odoY, innerW, odoH, pal.brd, pal.card, 2);
ctx.fillStyle = pal.c2;
ctx.fillRect(M, odoY, 10, odoH);
ctx.font = `600 18px ${mono}`;
ctx.fillStyle = pal.mu;
ctx.fillText(isEn ? 'TOTAL DISTANCE DRIVEN' : 'PRZEJECHANY DYSTANS', M + 32, odoY + 42);
const rawInt = Math.max(0, Math.round(L.cDist(data.totalDist)));
const padLen = rawInt >= 100000 ? 6 : 5;
const digits = String(rawInt).padStart(padLen, '0').split('');
const tileW = padLen === 6 ? 98 : 114;
const tileH = 128;
const tileGap = 12;
const startX = M + 32;
const tileY = odoY + 62;
let firstNonZero = digits.findIndex(ch => ch !== '0');
if (firstNonZero < 0) firstNonZero = digits.length - 1;
digits.forEach((d, idx) => {
const tx = startX + idx * (tileW + tileGap);
const isLeadZero = idx < firstNonZero;
ctx.fillStyle = isLeadZero ? pal.card2 : pal.ink;
ctx.fillRect(tx, tileY, tileW, tileH);
ctx.strokeStyle = isLeadZero ? pal.brd : 'rgba(255,255,255,0.16)';
ctx.lineWidth = 2;
ctx.beginPath(); ctx.moveTo(tx, tileY + tileH / 2); ctx.lineTo(tx + tileW, tileY + tileH / 2); ctx.stroke();
ctx.font = `700 ${padLen === 6 ? 72 : 82}px ${mono}`;
ctx.fillStyle = isLeadZero ? pal.mu : pal.inkTx;
ctx.textAlign = 'center';
ctx.fillText(d, tx + tileW / 2, tileY + 92);
});
ctx.textAlign = 'left';
ctx.font = `700 42px ${mono}`;
ctx.fillStyle = pal.c1;
ctx.fillText(L.dLblUpper, startX + digits.length * (tileW + tileGap) + 10, tileY + 108);
if (L.earthSub) {
yearCardDrawTextFit(ctx, L.earthSub, M + 32, odoY + 224, innerW - 64, {
weight: 600, maxSize: 21, minSize: 15, family: mono, color: pal.tx2
});
}
const r2Y = 486, r2H = 166, gap = 20;
const halfW = (innerW - gap) / 2;
const r2X = M + halfW + gap;
drawDashedBox(ctx, M, r2Y, halfW, r2H, pal.brd, pal.card, 2);
ctx.fillStyle = pal.c4;
ctx.fillRect(M, r2Y, halfW, 7);
ctx.font = `600 17px ${mono}`;
ctx.fillStyle = pal.mu;
ctx.fillText(isEn ? 'WEIGHTED FUEL' : 'ŚR. SPALANIE (WAŻONE)', M + 24, r2Y + 42);
yearCardDrawTextFit(ctx, `${L.fuelNum} ${L.fLbl}`, M + 24, r2Y + 114, halfW - 44, {
weight: 700, maxSize: 52, minSize: 28, family: mono, color: pal.tx
});
ctx.font = `500 17px ${mono}`;
ctx.fillStyle = pal.mu;
ctx.fillText(L.formulaStr, M + 24, r2Y + 148);
drawDashedBox(ctx, r2X, r2Y, halfW, r2H, pal.brd, pal.card, 2);
ctx.fillStyle = pal.c3;
ctx.fillRect(r2X, r2Y, halfW, 7);
ctx.font = `600 17px ${mono}`;
ctx.fillStyle = pal.mu;
ctx.fillText(isEn ? 'TIME BEHIND THE WHEEL' : 'CZAS ZA KÓŁKIEM', r2X + 24, r2Y + 42);
yearCardDrawTextFit(ctx, L.driveStr, r2X + 24, r2Y + 112, halfW - 44, {
weight: 700, maxSize: 48, minSize: 26, family: mono, color: pal.tx
});
if (L.streakStr) {
yearCardDrawTextFit(ctx, `${isEn ? 'Streak' : 'Passa'}: ${L.streakStr}`, r2X + 24, r2Y + 148, halfW - 44, {
weight: 600, maxSize: 19, minSize: 14, family: mono, color: pal.c3
});
}
const r3Y = 674, r3H = 160;
drawDashedBox(ctx, M, r3Y, halfW, r3H, pal.brd, pal.card, 2);
ctx.fillStyle = pal.grn;
ctx.fillRect(M, r3Y, 10, r3H);
ctx.font = `600 16px ${mono}`;
ctx.fillStyle = pal.grn;
ctx.fillText(isEn ? '▲ BEST MONTH' : '▲ NAJLEPSZY MIESIĄC', M + 26, r3Y + 38);
yearCardDrawTextFit(ctx, L.bestMo ? L.bestMo.name : '–', M + 26, r3Y + 92, halfW - 44, {
weight: 700, maxSize: 38, minSize: 22, family: sans, color: pal.tx
});
if (L.bestMo) {
yearCardDrawTextFit(ctx, `${L.bestMo.fuel} ${L.fShort}  (${L.bestMo.km} ${L.dLbl})`, M + 26, r3Y + 136, halfW - 44, {
weight: 700, maxSize: 22, minSize: 15, family: mono, color: pal.grn
});
}
drawDashedBox(ctx, r2X, r3Y, halfW, r3H, pal.brd, pal.card, 2);
ctx.fillStyle = pal.red;
ctx.fillRect(r2X, r3Y, 10, r3H);
ctx.font = `600 16px ${mono}`;
ctx.fillStyle = pal.red;
ctx.fillText(isEn ? '▼ WORST MONTH' : '▼ NAJGORSZY MIESIĄC', r2X + 26, r3Y + 38);
yearCardDrawTextFit(ctx, L.worstMo ? L.worstMo.name : '–', r2X + 26, r3Y + 92, halfW - 44, {
weight: 700, maxSize: 38, minSize: 22, family: sans, color: pal.tx
});
if (L.worstMo) {
yearCardDrawTextFit(ctx, `${L.worstMo.fuel} ${L.fShort}  (${L.worstMo.km} ${L.dLbl})`, r2X + 26, r3Y + 136, halfW - 44, {
weight: 700, maxSize: 22, minSize: 15, family: mono, color: pal.red
});
}
const r4Y = 856, r4H = 214, rGap = 16;
const recW = (innerW - rGap * 2) / 3;
const recs = [
{ col: pal.c2, lbl: isEn ? 'LONGEST TRIP' : 'NAJDŁUŻSZA TRASA', val: L.longest.val, route: L.longest.route, sub: L.longest.sub },
{ col: pal.c4, lbl: L.topRoute.lbl, val: L.topRoute.val, route: L.topRoute.route, sub: L.topRoute.sub },
{ col: pal.grn, lbl: isEn ? `ECO RECORD (≥${L.ecoThrStr})` : `REKORD ECO (≥${L.ecoThrStr})`, val: L.eco.val, route: L.eco.route, sub: L.eco.sub }
];
recs.forEach((rc, idx) => {
const rx = M + idx * (recW + rGap);
drawDashedBox(ctx, rx, r4Y, recW, r4H, pal.brd, pal.card, 2);
ctx.fillStyle = rc.col;
ctx.fillRect(rx, r4Y, recW, 6);
yearCardDrawTextFit(ctx, rc.lbl, rx + 18, r4Y + 36, recW - 32, {
weight: 700, maxSize: 15, minSize: 14, family: mono, color: pal.mu
});
yearCardDrawTextFit(ctx, rc.val, rx + 18, r4Y + 96, recW - 32, {
weight: 800, maxSize: 42, minSize: 24, family: mono, color: rc.col
});
if (rc.route) {
yearCardDrawTextFit(ctx, rc.route, rx + 18, r4Y + 144, recW - 32, {
weight: 700, maxSize: 18, minSize: 14, family: sans, color: pal.tx
});
}
if (rc.sub) {
yearCardDrawTextFit(ctx, rc.sub, rx + 18, r4Y + 182, recW - 32, {
weight: 500, maxSize: 16, minSize: 14, family: mono, color: pal.mu
});
}
});
const r5Y = 1092, r5H = 108;
drawDashedBox(ctx, M, r5Y, innerW, r5H, pal.brd, pal.card, 2);
ctx.font = `700 20px ${mono}`;
ctx.fillStyle = pal.c1;
ctx.fillText(`${isEn ? 'MON–FRI' : 'PN–PT'}  ${data.weekdayPct}% ${L.dLbl}`, M + 24, r5Y + 38);
ctx.textAlign = 'right';
ctx.fillStyle = pal.c3;
ctx.fillText(`WEEKEND  ${data.weekendPct}% ${L.dLbl}`, W - M - 24, r5Y + 38);
ctx.textAlign = 'left';
const barX = M + 24, barW = innerW - 48, barY = r5Y + 56, barH = 28;
const w1 = data.weekdayPct <= 0 ? 0 : (data.weekdayPct >= 100 ? barW : Math.max(8, Math.min(barW - 8, Math.round(barW * (data.weekdayPct / 100)))));
if (w1 > 0) {
ctx.fillStyle = pal.c1;
ctx.fillRect(barX, barY, w1 === barW ? barW : Math.max(0, w1 - 4), barH);
}
if (w1 < barW) {
ctx.fillStyle = pal.c3;
ctx.fillRect(w1 === 0 ? barX : barX + w1 + 4, barY, w1 === 0 ? barW : Math.max(0, barW - w1 - 4), barH);
}
yearCardDrawTextFit(ctx, L.rangeNote, M, 1252, innerW, {
weight: 500, maxSize: 18, minSize: 14, family: sans, color: pal.tx2
});
yearCardDrawTextFit(ctx, L.footBrand, M, 1286, innerW, {
weight: 700, maxSize: 18, minSize: 14, family: mono, color: pal.mu
});
}
function drawLayoutPoster(ctx, data, theme, L, sans, mono) {
const W = YEAR_CARD_CONFIG.canvasWidth;
const H = YEAR_CARD_CONFIG.canvasHeight;
const M = 44;
const G = 16;
const innerW = W - M * 2;
const isEn = L.isEn;
const pal = theme === 'light'
? { bg: '#EAE8E1', heroBg: '#181615', heroTx: '#FAF9F6', heroAcc: '#F59E0B', pillBg: '#E11D62', bFuel: '#F59E0B', bFuelTx: '#181615', bTime: '#6D28D9', bLong: '#0284C7', bShort: '#EA580C', bEco: '#059669', bCard: '#FAF8F3', bCardTx: '#181615', footTx: '#57534E' }
: theme === 'dark'
? { bg: '#0A0B0E', heroBg: '#171923', heroTx: '#FFFFFF', heroAcc: '#FBBF24', pillBg: '#E11D62', bFuel: '#F59E0B', bFuelTx: '#111111', bTime: '#7C3AED', bLong: '#2563EB', bShort: '#EA580C', bEco: '#0D9488', bCard: '#1C202B', bCardTx: '#FFFFFF', footTx: '#8E94A8' }
: { bg: '#111018', heroBg: '#E11D62', heroTx: '#FFFFFF', heroAcc: '#FACC15', pillBg: '#111018', bFuel: '#FACC15', bFuelTx: '#111018', bTime: '#6D28D9', bLong: '#0284C7', bShort: '#EA580C', bEco: '#059669', bCard: '#1D1B2B', bCardTx: '#FFFFFF', footTx: '#B4B0C8' };
ctx.fillStyle = pal.bg;
ctx.fillRect(0, 0, W, H);
const hY = M, hH = 344;
ctx.fillStyle = pal.heroBg;
ctx.fillRect(M, hY, innerW, hH);
yearCardDrawTextFit(ctx, L.brandTitle, M + 32, hY + 52, 560, {
weight: 700, maxSize: 24, minSize: 16, family: mono, color: 'rgba(255,255,255,0.85)'
});
ctx.font = `700 20px ${mono}`;
ctx.fillStyle = 'rgba(255,255,255,0.78)';
ctx.textAlign = 'right';
ctx.fillText('MYAUTOSTATS.COM', W - M - 32, hY + 52);
ctx.textAlign = 'left';
ctx.fillStyle = pal.pillBg;
ctx.fillRect(M + 32, hY + 76, 440, 48);
yearCardDrawTextFit(ctx, data.archetype.label.toUpperCase(), M + 52, hY + 108, 400, {
weight: 700, maxSize: 22, minSize: 15, family: mono, color: '#FFFFFF'
});
yearCardDrawTextFit(ctx, `${L.distNum} ${L.dLblUpper}`, M + 30, hY + 266, innerW - 60, {
weight: 800, maxSize: 132, minSize: 64, family: mono, color: pal.heroTx
});
const heroSub = [L.earthSub, L.tripsStr].filter(Boolean).join('  ·  ');
yearCardDrawTextFit(ctx, heroSub, M + 32, hY + 314, innerW - 64, {
weight: 600, maxSize: 22, minSize: 15, family: mono, color: pal.heroAcc
});
const r2Y = hY + hH + G, r2H = 204;
const wA = Math.round(innerW * 0.56), wB = innerW - wA - G;
ctx.fillStyle = pal.bFuel;
ctx.fillRect(M, r2Y, wA, r2H);
ctx.font = `700 18px ${mono}`;
ctx.fillStyle = pal.bFuelTx;
ctx.fillText(isEn ? 'WEIGHTED FUEL' : 'WAŻONE SPALANIE', M + 28, r2Y + 42);
yearCardDrawTextFit(ctx, `${L.fuelNum} ${L.fLbl}`, M + 28, r2Y + 134, wA - 52, {
weight: 800, maxSize: 72, minSize: 34, family: mono, color: pal.bFuelTx
});
const moQuick = L.bestMo && L.worstMo
? `${L.bestMo.name}: ${L.bestMo.fuel}  ·  ${L.worstMo.name}: ${L.worstMo.fuel}`
: L.formulaStr;
yearCardDrawTextFit(ctx, moQuick, M + 28, r2Y + 178, wA - 52, {
weight: 600, maxSize: 19, minSize: 14, family: sans, color: pal.bFuelTx
});
ctx.fillStyle = pal.bTime;
ctx.fillRect(M + wA + G, r2Y, wB, r2H);
ctx.font = `700 18px ${mono}`;
ctx.fillStyle = 'rgba(255,255,255,0.85)';
ctx.fillText(isEn ? 'TIME BEHIND WHEEL' : 'CZAS ZA KÓŁKIEM', M + wA + G + 26, r2Y + 42);
yearCardDrawTextFit(ctx, L.driveStr, M + wA + G + 26, r2Y + 130, wB - 48, {
weight: 800, maxSize: 58, minSize: 28, family: mono, color: '#FFFFFF'
});
if (L.streakStr) {
yearCardDrawTextFit(ctx, `${isEn ? 'Streak' : 'Passa'}: ${L.streakStr}`, M + wA + G + 26, r2Y + 178, wB - 48, {
weight: 700, maxSize: 20, minSize: 14, family: mono, color: 'rgba(255,255,255,0.92)'
});
}
const r3Y = r2Y + r2H + G, r3H = 248;
const colW = (innerW - G * 2) / 3;
const pRecs = [
{ bg: pal.bLong, lbl: isEn ? 'LONGEST TRIP' : 'NAJDŁUŻSZA TRASA', val: L.longest.val, route: L.longest.route, sub: L.longest.sub },
{ bg: pal.bShort, lbl: L.topRoute.lbl, val: L.topRoute.val, route: L.topRoute.route, sub: L.topRoute.sub },
{ bg: pal.bEco, lbl: isEn ? `ECO RECORD ≥${L.ecoThrStr}` : `REKORD ECO ≥${L.ecoThrStr}`, val: L.eco.val, route: L.eco.route, sub: L.eco.sub }
];
pRecs.forEach((rc, idx) => {
const rx = M + idx * (colW + G);
ctx.fillStyle = rc.bg;
ctx.fillRect(rx, r3Y, colW, r3H);
yearCardDrawTextFit(ctx, rc.lbl, rx + 22, r3Y + 40, colW - 38, {
weight: 700, maxSize: 16, minSize: 14, family: mono, color: 'rgba(255,255,255,0.88)'
});
yearCardDrawTextFit(ctx, rc.val, rx + 22, r3Y + 114, colW - 38, {
weight: 800, maxSize: 48, minSize: 26, family: mono, color: '#FFFFFF'
});
if (rc.route) {
yearCardDrawTextFit(ctx, rc.route, rx + 22, r3Y + 168, colW - 38, {
weight: 700, maxSize: 20, minSize: 14, family: sans, color: '#FFFFFF'
});
}
if (rc.sub) {
yearCardDrawTextFit(ctx, rc.sub, rx + 22, r3Y + 210, colW - 38, {
weight: 600, maxSize: 17, minSize: 14, family: mono, color: 'rgba(255,255,255,0.88)'
});
}
});
const r4Y = r3Y + r3H + G, r4H = 290;
const left4W = Math.round(innerW * 0.48), right4W = innerW - left4W - G;
ctx.fillStyle = pal.bCard;
ctx.fillRect(M, r4Y, left4W, r4H);
ctx.fillStyle = pal.bEco;
ctx.fillRect(M, r4Y, 12, r4H / 2 - 2);
ctx.fillStyle = pal.bShort;
ctx.fillRect(M, r4Y + r4H / 2 + 2, 12, r4H / 2 - 2);
ctx.font = `700 16px ${mono}`;
ctx.fillStyle = pal.bEco;
ctx.fillText(isEn ? 'BEST MONTH' : 'NAJLEPSZY MIESIĄC', M + 30, r4Y + 40);
yearCardDrawTextFit(ctx, L.bestMo ? L.bestMo.name : '–', M + 30, r4Y + 86, left4W - 46, {
weight: 700, maxSize: 36, minSize: 20, family: sans, color: pal.bCardTx
});
if (L.bestMo) {
yearCardDrawTextFit(ctx, `${L.bestMo.fuel} ${L.fShort} · ${L.bestMo.km} ${L.dLbl}`, M + 30, r4Y + 120, left4W - 46, {
weight: 600, maxSize: 20, minSize: 14, family: mono, color: pal.bEco
});
}
ctx.strokeStyle = 'rgba(128,128,128,0.26)';
ctx.lineWidth = 2;
ctx.beginPath(); ctx.moveTo(M + 22, r4Y + r4H / 2); ctx.lineTo(M + left4W - 22, r4Y + r4H / 2); ctx.stroke();
ctx.font = `700 16px ${mono}`;
ctx.fillStyle = pal.bShort;
ctx.fillText(isEn ? 'WORST MONTH' : 'NAJGORSZY MIESIĄC', M + 30, r4Y + r4H / 2 + 36);
yearCardDrawTextFit(ctx, L.worstMo ? L.worstMo.name : '–', M + 30, r4Y + r4H / 2 + 82, left4W - 46, {
weight: 700, maxSize: 36, minSize: 20, family: sans, color: pal.bCardTx
});
if (L.worstMo) {
yearCardDrawTextFit(ctx, `${L.worstMo.fuel} ${L.fShort} · ${L.worstMo.km} ${L.dLbl}`, M + 30, r4Y + r4H / 2 + 116, left4W - 46, {
weight: 600, maxSize: 20, minSize: 14, family: mono, color: pal.bShort
});
}
const r4X = M + left4W + G;
ctx.fillStyle = pal.bCard;
ctx.fillRect(r4X, r4Y, right4W, r4H);
const isWeekendDom = data.weekendPct >= data.weekdayPct;
const domPct = isWeekendDom ? data.weekendPct : data.weekdayPct;
const domCol = isWeekendDom ? pal.bLong : pal.bTime;
const domLbl = isWeekendDom
? (isEn ? 'WEEKEND DRIVING' : 'JAZDY W WEEKENDY')
: (isEn ? 'WEEKDAY DRIVING' : 'JAZDY W TYGODNIU');
ctx.font = `700 17px ${mono}`;
ctx.fillStyle = domCol;
ctx.fillText(isEn ? 'WEEKLY RHYTHM' : 'RYTM TYGODNIA', r4X + 28, r4Y + 40);
yearCardDrawTextFit(ctx, `${domPct}%`, r4X + 26, r4Y + 150, right4W - 52, {
weight: 800, maxSize: 102, minSize: 56, family: mono, color: pal.bCardTx
});
yearCardDrawTextFit(ctx, domLbl, r4X + 28, r4Y + 194, right4W - 52, {
weight: 700, maxSize: 24, minSize: 16, family: mono, color: domCol
});
const wbX = r4X + 28, wbW = right4W - 56;
const pw1 = data.weekdayPct <= 0 ? 0 : (data.weekdayPct >= 100 ? wbW : Math.max(8, Math.min(wbW - 8, Math.round(wbW * (data.weekdayPct / 100)))));
if (pw1 > 0) {
ctx.fillStyle = pal.bTime;
ctx.fillRect(wbX, r4Y + 220, pw1 === wbW ? wbW : Math.max(0, pw1 - 4), 26);
}
if (pw1 < wbW) {
ctx.fillStyle = pal.bLong;
ctx.fillRect(pw1 === 0 ? wbX : wbX + pw1 + 4, r4Y + 220, pw1 === 0 ? wbW : Math.max(0, wbW - pw1 - 4), 26);
}
ctx.font = `600 16px ${mono}`;
ctx.fillStyle = pal.footTx;
ctx.fillText(`${data.weekdayPct}% ${L.dLbl} ${isEn ? 'MON–FRI' : 'PN–PT'}`, wbX, r4Y + 270);
ctx.textAlign = 'right';
ctx.fillText(`${data.weekendPct}% ${L.dLbl} ${isEn ? 'SAT–SUN' : 'SOB–ND'}`, wbX + wbW, r4Y + 270);
ctx.textAlign = 'left';
yearCardDrawTextFit(ctx, L.rangeNote, M, 1272, innerW, {
weight: 500, maxSize: 18, minSize: 14, family: sans, color: pal.footTx
});
yearCardDrawTextFit(ctx, L.footBrand, M, 1304, innerW, {
weight: 700, maxSize: 18, minSize: 14, family: mono, color: pal.footTx
});
}
function drawDemoOverlay(ctx, theme, layout, lang, mono) {
const W = YEAR_CARD_CONFIG.canvasWidth;
const H = YEAR_CARD_CONFIG.canvasHeight;
const isEn = lang === 'en';
const isLightBg = theme === 'light' || (layout === 'ticket' && theme === 'wrapped');
ctx.save();
ctx.translate(W / 2, layout === 'telemetry' ? 995 : H / 2 - 30);
ctx.rotate(-16 * Math.PI / 180);
const stampW = 580;
const stampH = 186;
const stampCol = isLightBg ? '#C81E4B' : '#FF3D7F';
ctx.globalAlpha = layout === 'telemetry' ? (isLightBg ? 0.16 : 0.19) : (isLightBg ? 0.24 : 0.30);
drawRoundRect(ctx, -stampW / 2, -stampH / 2, stampW, stampH, 18, isLightBg ? 'rgba(255,255,255,0.55)' : 'rgba(8,11,18,0.65)', stampCol, 8);
drawRoundRect(ctx, -stampW / 2 + 12, -stampH / 2 + 12, stampW - 24, stampH - 24, 12, null, stampCol, 2.5);
ctx.fillStyle = stampCol;
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.font = `800 104px ${mono}`;
ctx.fillText('DEMO', 0, -14);
ctx.font = `700 21px ${mono}`;
ctx.fillText(isEn ? 'SAMPLE PREVIEW · UPLOAD YOUR CSV' : 'PODGLĄD PRZYKŁADOWY · WGRAJ CSV', 0, 56);
ctx.restore();
ctx.save();
const bw = 138, bh = 42;
const bx = W - 48 - bw;
const by = 1264;
drawRoundRect(ctx, bx, by, bw, bh, 10, '#FF3D7F', null, 0);
ctx.fillStyle = '#FFFFFF';
ctx.font = `800 22px ${mono}`;
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText('DEMO', bx + bw / 2, by + bh / 2 + 1);
ctx.restore();
}
async function yearCardDrawCanvas(canvas, data, theme, layout, opts) {
if (!canvas || !data || !data.eligible) return;
await yearCardWaitFonts();
const W = YEAR_CARD_CONFIG.canvasWidth;
const H = YEAR_CARD_CONFIG.canvasHeight;
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');
if (!ctx) return;
const sans = '"IBM Plex Sans", system-ui, -apple-system, sans-serif';
const mono = '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';
const L = buildCardLabels(data, opts && opts.units);
const activeLayout = layout === 'ticket' || layout === 'poster' ? layout : 'telemetry';
if (activeLayout === 'ticket') {
drawLayoutTicket(ctx, data, theme === 'porsche' ? 'dark' : theme, L, sans, mono);
} else if (activeLayout === 'poster') {
drawLayoutPoster(ctx, data, theme === 'porsche' ? 'dark' : theme, L, sans, mono);
} else {
drawLayoutTelemetry(ctx, data, theme, L, sans, mono, opts);
}
if (opts && opts.isDemo) {
drawDemoOverlay(ctx, theme, activeLayout, data.lang, mono);
}
}
function yearCardCanvasToBlob(canvas) {
return new Promise((resolve, reject) => {
if (!canvas || typeof canvas.toBlob !== 'function') {
reject(new Error('Canvas toBlob unavailable'));
return;
}
canvas.toBlob(blob => {
if (blob) resolve(blob);
else reject(new Error('Failed to render PNG blob'));
}, 'image/png');
});
}
NS.yearCard = {
YEAR_CARD_CONFIG,
yearCardHasActiveDateFilter,
yearCardGetLatestYear,
yearCardGetDefaultPreset,
yearCardFilterByRange,
yearCardPluralPlDoba,
yearCardPluralPlDzien,
yearCardFormatNumber,
yearCardMonthName,
yearCardFormatRangeLabel,
yearCardComputeStreak,
yearCardPickArchetype,
yearCardCityOnly,
yearCardCityRoute,
yearCardComputeData,
yearCardMaybeDebugLog,
yearCardFormatEarthSubtitle,
yearCardFormatDriveTime,
yearCardDrawCanvas,
yearCardCanvasToBlob
};
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
const DB_NAME = 'roadlytics_v2';
const DB_VERSION = 2;
const STORES = {
FILES: 'files',
SETTINGS: 'settings',
REFUELS: 'refuels'
};
let dbPromise = null;
let dbBlocked = false;
const memoryFallback = {
files: new Map(),
settings: new Map(),
refuels: new Map()
};
function openDB() {
if (dbBlocked) return Promise.resolve(null);
if (dbPromise) return dbPromise;
dbPromise = new Promise((resolve) => {
if (typeof indexedDB === 'undefined') {
resolve(null);
return;
}
let settled = false;
const finish = (val) => {
if (!settled) {
settled = true;
clearTimeout(timer);
resolve(val);
}
};
const timer = setTimeout(() => {
dbBlocked = true;
finish(null);
}, 1500);
try {
const req = indexedDB.open(DB_NAME, DB_VERSION);
req.onupgradeneeded = (e) => {
const db = e.target.result;
if (!db.objectStoreNames.contains(STORES.FILES)) {
db.createObjectStore(STORES.FILES, { keyPath: 'id' });
}
if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
}
if (!db.objectStoreNames.contains(STORES.REFUELS)) {
db.createObjectStore(STORES.REFUELS, { keyPath: 'id' });
}
};
req.onblocked = () => {
dbBlocked = true;
finish(null);
};
req.onsuccess = () => {
const db = req.result;
if (db && typeof db.onversionchange !== 'undefined') {
db.onversionchange = () => {
try { db.close(); } catch (_) {}
dbPromise = null;
};
}
finish(db);
};
req.onerror = () => finish(null);
} catch (_) {
finish(null);
}
});
return dbPromise;
}
async function idbGetAll(storeName) {
const db = await openDB();
if (!db) {
if (storeName === STORES.FILES) return Array.from(memoryFallback.files.values());
if (storeName === STORES.REFUELS) return Array.from(memoryFallback.refuels.values());
return Array.from(memoryFallback.settings.values());
}
return new Promise((resolve) => {
try {
const tx = db.transaction(storeName, 'readonly');
const req = tx.objectStore(storeName).getAll();
req.onsuccess = () => resolve(req.result || []);
req.onerror = () => resolve([]);
} catch (_) {
resolve([]);
}
});
}
async function idbPut(storeName, record) {
const db = await openDB();
if (!db) {
if (storeName === STORES.FILES) memoryFallback.files.set(record.id, record);
else if (storeName === STORES.REFUELS) memoryFallback.refuels.set(record.id, record);
else memoryFallback.settings.set(record.key, record);
return true;
}
return new Promise((resolve) => {
try {
const tx = db.transaction(storeName, 'readwrite');
tx.objectStore(storeName).put(record);
tx.oncomplete = () => resolve(true);
tx.onerror = () => resolve(false);
} catch (_) {
resolve(false);
}
});
}
async function idbDelete(storeName, key) {
const db = await openDB();
if (!db) {
if (storeName === STORES.FILES) memoryFallback.files.delete(key);
else if (storeName === STORES.REFUELS) memoryFallback.refuels.delete(key);
else memoryFallback.settings.delete(key);
return true;
}
return new Promise((resolve) => {
try {
const tx = db.transaction(storeName, 'readwrite');
tx.objectStore(storeName).delete(key);
tx.oncomplete = () => resolve(true);
tx.onerror = () => resolve(false);
} catch (_) {
resolve(false);
}
});
}
async function idbClear(storeName) {
const db = await openDB();
if (!db) {
if (storeName === STORES.FILES) memoryFallback.files.clear();
else if (storeName === STORES.REFUELS) memoryFallback.refuels.clear();
else memoryFallback.settings.clear();
return true;
}
return new Promise((resolve) => {
try {
const tx = db.transaction(storeName, 'readwrite');
tx.objectStore(storeName).clear();
tx.oncomplete = () => resolve(true);
tx.onerror = () => resolve(false);
} catch (_) {
resolve(false);
}
});
}
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
function safeCloneDict(obj) {
const out = {};
if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return out;
for (const k of Object.keys(obj)) {
if (UNSAFE_KEYS.has(k)) continue;
out[k] = obj[k];
}
return out;
}
function validateBackupPayload(raw) {
if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
return { valid: false, error: 'Invalid JSON object' };
}
const isMyAutoStats = raw.app === 'MyAutoStats';
const hasCollections = Array.isArray(raw.files) || Array.isArray(raw.refuels);
if (!isMyAutoStats && !hasCollections) {
return { valid: false, error: 'Not a MyAutoStats backup file' };
}
const files = Array.isArray(raw.files)
? raw.files
.filter(f => f && typeof f === 'object' && typeof f.name === 'string' && typeof f.rawText === 'string' && f.rawText.length > 0)
.map((f, idx) => ({
id: typeof f.id === 'string' && f.id ? f.id : `bak_${Date.now()}_${idx}`,
name: f.name,
size: Number.isFinite(Number(f.size)) ? Number(f.size) : f.rawText.length,
addedAt: Number.isFinite(Number(f.addedAt)) ? Number(f.addedAt) : Date.now(),
rawText: f.rawText,
mapperMapping: f.mapperMapping && typeof f.mapperMapping === 'object' ? safeCloneDict(f.mapperMapping) : undefined
}))
: [];
const refuels = Array.isArray(raw.refuels)
? raw.refuels
.filter(r => r && typeof r === 'object' && typeof r.date === 'string' && Number(r.liters) > 0)
.map((r, idx) => ({
id: typeof r.id === 'string' && r.id ? r.id : `rf_bak_${Date.now()}_${idx}`,
date: r.date,
liters: Number(r.liters),
cost: r.cost === null || r.cost === undefined || r.cost === '' ? null : (Number.isFinite(Number(r.cost)) ? Number(r.cost) : null),
currency: typeof r.currency === 'string' ? r.currency : 'PLN',
odo: r.odo === null || r.odo === undefined || r.odo === '' ? null : (Number.isFinite(Number(r.odo)) ? Number(r.odo) : null),
dist: r.dist === null || r.dist === undefined || r.dist === '' ? null : (Number.isFinite(Number(r.dist)) ? Number(r.dist) : null),
fullTank: r.fullTank !== false,
note: typeof r.note === 'string' ? r.note.slice(0, 60) : ''
}))
: [];
const settings = safeCloneDict(raw.settings);
const localPrefs = safeCloneDict(raw.localPrefs);
return { valid: true, files, refuels, settings, localPrefs };
}
async function exportBackupData() {
const [files, refuels, settingsArr] = await Promise.all([
idbGetAll(STORES.FILES),
idbGetAll(STORES.REFUELS),
idbGetAll(STORES.SETTINGS)
]);
const settings = {};
for (const item of settingsArr) {
if (item && typeof item.key === 'string' && !UNSAFE_KEYS.has(item.key)) {
settings[item.key] = item.value;
}
}
const localPrefs = {};
try {
if (typeof localStorage !== 'undefined' && localStorage) {
const u = localStorage.getItem('myautostats_units');
if (u) localPrefs.units = JSON.parse(u);
const cp = localStorage.getItem('myautostats_csv_profiles');
if (cp) localPrefs.csvProfiles = JSON.parse(cp);
const th = localStorage.getItem('myautostats_theme');
if (th === 'light' || th === 'dark') localPrefs.theme = th;
}
} catch (_) {}
return {
app: 'MyAutoStats',
schemaVersion: DB_VERSION,
exportedAt: new Date().toISOString(),
files,
refuels,
settings,
localPrefs
};
}
async function importBackupData(raw, options) {
const opts = Object.assign({ mode: 'replace' }, options || {});
const checked = validateBackupPayload(raw);
if (!checked.valid) {
throw new Error(checked.error || 'Invalid backup');
}
if (opts.mode === 'replace') {
await Promise.all([
idbClear(STORES.FILES),
idbClear(STORES.REFUELS),
idbClear(STORES.SETTINGS)
]);
}
for (const f of checked.files) await idbPut(STORES.FILES, f);
for (const r of checked.refuels) await idbPut(STORES.REFUELS, r);
const settingsKeys = Object.keys(checked.settings);
for (const k of settingsKeys) await idbPut(STORES.SETTINGS, { key: k, value: checked.settings[k] });
let profilesCount = 0;
try {
if (typeof localStorage !== 'undefined' && localStorage) {
if (checked.localPrefs.units && typeof checked.localPrefs.units === 'object') {
localStorage.setItem('myautostats_units', JSON.stringify(safeCloneDict(checked.localPrefs.units)));
}
if (checked.localPrefs.csvProfiles && typeof checked.localPrefs.csvProfiles === 'object') {
const cleanProfiles = safeCloneDict(checked.localPrefs.csvProfiles);
if (opts.mode === 'merge') {
const existingRaw = localStorage.getItem('myautostats_csv_profiles');
const existing = existingRaw ? safeCloneDict(JSON.parse(existingRaw)) : {};
const merged = Object.assign({}, existing, cleanProfiles);
localStorage.setItem('myautostats_csv_profiles', JSON.stringify(merged));
profilesCount = Object.keys(merged).length;
} else {
localStorage.setItem('myautostats_csv_profiles', JSON.stringify(cleanProfiles));
profilesCount = Object.keys(cleanProfiles).length;
}
}
if (checked.localPrefs.theme === 'light' || checked.localPrefs.theme === 'dark') {
localStorage.setItem('myautostats_theme', checked.localPrefs.theme);
}
}
} catch (_) {}
return {
filesCount: checked.files.length,
refuelsCount: checked.refuels.length,
settingsCount: settingsKeys.length,
profilesCount
};
}
NS.db = {
isBlocked: () => dbBlocked,
getAllFiles: () => idbGetAll(STORES.FILES),
saveFile: (rec) => idbPut(STORES.FILES, rec),
deleteFile: (id) => idbDelete(STORES.FILES, id),
clearFiles: () => idbClear(STORES.FILES),
getSettings: async () => {
const list = await idbGetAll(STORES.SETTINGS);
const out = {};
for (const item of list) out[item.key] = item.value;
return out;
},
saveSetting: (key, value) => idbPut(STORES.SETTINGS, { key, value }),
getAllRefuels: () => idbGetAll(STORES.REFUELS),
saveRefuel: (rec) => idbPut(STORES.REFUELS, rec),
deleteRefuel: (id) => idbDelete(STORES.REFUELS, id),
clearRefuels: () => idbClear(STORES.REFUELS),
validateBackupPayload,
exportBackupData,
importBackupData
};
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
const DICT = {
pl: {
appSub: 'MyAutoStats · Telemetria CSV · 100% lokalnie',
heroTitle: 'Ile naprawdę pali Twoje auto?',
heroLead: 'MyAutoStats to darmowy kokpit w przeglądarce: zamienia surowy plik CSV z historii przejazdów (MyToyota, Lexus Link+ oraz Volvo Cars; kolejne marki dodajemy ze zgłoszeń) w analizę spalania, energii (kWh), tras, sezonów i nawyków jazdy — w 1 sekundę, bez konta.',
trust1: 'Zero serwera · 100% lokalnie',
trust2: 'Sklejanie postojów i deduplikacja',
trust3: 'Eksport PNG · PDF · Excel',
trust4: 'MyToyota · Lexus Link+ · Volvo Cars CSV',
demoBtn: 'Zobacz Demo',
demoHint: 'Nie masz pliku pod ręką? Kliknij Zobacz Demo, aby przetestować kokpit na przykładowych trasach.',
otherBrandsTitle: 'Jeździsz inną marką niż Toyota, Lexus czy Volvo?',
otherBrandsDesc: 'Jeśli aplikacja Twojego auta (np. Skoda, VW, Hyundai, Kia, BMW, Renault, Ford) eksportuje historię przejazdów do CSV lub Excela, prześlij przykładowy (zanonimizowany) plik — dodamy obsługę Twojej marki.',
otherBrandsBtn: 'Wyślij przykładowy plik →',
otherBrandsMailto: 'mailto:info@myautostats.com?subject=MyAutoStats%20-%20przyk%C5%82adowy%20plik%20CSV%20innej%20marki',
uploadTitle: 'Wgraj pliki CSV (MyToyota / Lexus / Volvo)',
uploadSub: 'Przeciągnij jeden lub kilka plików naraz — duplikaty zostaną automatycznie odfiltrowane',
uploadBtn: 'Wybierz pliki CSV',
uploadNote: 'Wszystkie pliki CSV przetwarzane są wyłącznie na Twoim urządzeniu. Wgrane pliki zapisują się tylko lokalnie w przeglądarce (IndexedDB), żeby nie wgrywać ich po każdym odświeżeniu — autor ani żaden serwer nie pobiera i nie zbiera Twoich danych.',
stepsTitle: 'Jak wyeksportować historię przejazdów z MyToyota / Lexus Link+?',
steps: [
{ icon: '📱', text: 'Otwórz <strong>MyToyota</strong> lub <strong>Lexus Link+</strong> (w <strong>Volvo Cars</strong>: dziennik podróży → CSV)' },
{ icon: '⬇️', text: 'Przewiń w dół do sekcji <strong>„Przewodnik jazdy hybrydowej”</strong>' },
{ icon: '🔎', text: 'Kliknij <strong>„Szczegóły”</strong>' },
{ icon: '📥', text: 'Kliknij ikonę <strong>pobierania</strong> w prawym górnym rogu' },
{ icon: '📅', text: 'Wybierz <strong>zakres dat</strong> i kliknij <strong>„Eksportuj do Excela”</strong>' },
{ icon: '📂', text: 'Wrzuć tutaj zapisany plik <strong>CSV</strong> (możesz dodać kilka naraz)' }
],
loading: 'Przetwarzam dane jazdy…',
btnAddFiles: 'Dodaj CSV',
btnExport: 'Eksportuj',
btnHelp: 'Instrukcja',
btnHelpUpload: 'Instrukcja i prywatność',
btnSupportTop: 'Postaw kawę',
btnSupportTopTitle: 'Postaw kawę dla My Auto Stats na buycoffee.to',
btnSupportMob: 'Wesprzyj projekt',
btnSupportFull: 'Wesprzyj projekt · postaw kawę',
supportBadge: 'Wsparcie projektu',
supportTitle: 'Paliwo policzone — wesprzyj darmowy rozwój MyAutoStats',
supportSub: 'Zero kont, zero paywalla i zero wysyłania plików CSV na serwer. Jeśli narzędzie okazało się pomocne, możesz symbolicznie wesprzeć rozwój projektu.',
landingSupportTitle: 'MyAutoStats działa w 100% za darmo — wesprzyj rozwój projektu',
landingSupportSub: 'Zero kont, zero paywalla i zero wysyłania plików CSV na serwer. Jeśli narzędzie lub analizy okazały się pomocne, postaw autorowi kawę na buycoffee.to.',
buycoffeeAlt: 'Postaw kawę dla My Auto Stats na buycoffee.to',
btnReset: 'Wyczyść bazę',
btnResetShort: 'Usuń CSV',
btnMaskOff: 'Ukryj adresy',
btnMaskOn: 'Adresy ukryte',
btnMaskTip: 'Tryb do screenów: ukrywa ulice, numery domów, kody pocztowe i VIN (zostawia tylko miasta)',
hintsOnToast: 'Dymki podpowiedzi: WŁĄCZONE',
hintsOffToast: 'Dymki podpowiedzi: WYŁĄCZONE',
hintsToggleTitle: 'Włącz / wyłącz dymki podpowiedzi',
hints: {
dropz: { title: 'Wgraj pliki CSV', desc: 'Przeciągnij jeden lub kilka eksportów MyToyota, Lexus Link+ albo Volvo Cars naraz — duplikaty usuną się automatycznie, wszystko działa w 100% lokalnie.' },
demo: { title: 'Tryb Demo', desc: 'Załaduje przykładowe przejazdy, aby przetestować wykresy, filtry i porównania bez wgrywania własnego pliku.' },
helpUpload: { title: 'Instrukcja i prywatność', desc: 'Wyjaśnienie wszystkich metryk, sklejania postojów oraz gwarancja 100% lokalnego przetwarzania danych.' },
supportBtn: { title: 'Postaw kawę · wesprzyj projekt', desc: 'MyAutoStats działa w 100% za darmo i lokalnie. Symboliczna kawa na buycoffee.to pomaga opłacić domenę, hosting i rozwój nowych marek.' },
hintsToggle: { title: 'Dymki podpowiedzi', desc: 'Kliknij, aby włączyć lub wyłączyć dymki wyjaśniające funkcje serwisu (ustawienie zapisuje się lokalnie).' },
brandBack: { title: 'Powrót do wgrywania CSV', desc: 'Przenosi na ekran startowy wgrywania plików. Twoje wgrane dane pozostają bezpiecznie zapisane w przeglądarce.' },
tabOv: { title: 'Przegląd', desc: 'Główne wskaźniki KPI, ważone spalanie, wykresy miesięczne, sezony oraz najczęstsze trasy.' },
tabTr: { title: 'Przejazdy i trasy', desc: 'Pełna tabela wszystkich podróży z wyszukiwarką adresów, sortowaniem i szczegółami każdego odcinka.' },
tabAn: { title: 'Analizy', desc: 'Rozkład dystansów, prędkości, trendów spalania, rekordów i nawyków jazdy.' },
tabFiles: { title: 'Pliki i porównanie', desc: 'Zarządzanie wgranymi plikami CSV oraz porównywanie dwóch dowolnych okresów (np. zima vs lato).' },
tabBlog: { title: 'Blog i raporty', desc: 'Raporty telemetryczne oparte na twardych danych oraz poradniki dla kierowców hybryd.' },
addCsv: { title: 'Dodaj kolejne CSV', desc: 'Dołącz nowe miesiące do obecnej bazy — nakładające się przejazdy zostaną automatycznie zdeduplikowane.' },
yearCardBtn: { title: 'Roczna karta podsumowania PNG', desc: 'Wygeneruj pionową kartę MyAutoStats (4:5) bez adresów i dat — gotową do udostępnienia w grupach na Facebooku.' },
exportBtn: { title: 'Eksport raportów', desc: 'Zapisz widok do PDF, wygeneruj kartę statystyk PNG, wyeksportuj czysty CSV do Excela lub skopiuj podsumowanie.' },
privacyMask: { title: 'Ukryj adresy (tryb do screenów)', desc: 'Maskuje nazwy ulic, numery domów, kody pocztowe i VIN — zostawia wyłącznie nazwy miast.' },
themeToggle: { title: 'Motyw ciemny / jasny', desc: 'Przełącz wygląd interfejsu między ciemnym kokpitem a jasnym motywem dziennym.' },
helpApp: { title: 'Instrukcja i metodologia', desc: 'Jak liczymy średnią ważoną dystansem, jak działa sklejanie postojów i gdzie zapisywane są pliki.' },
resetDb: { title: 'Wyczyść lokalną bazę', desc: 'Usuwa wszystkie zapisane pliki CSV z pamięci przeglądarki (IndexedDB) na tym urządzeniu.' },
filtersBtn: { title: 'Filtry i sklejanie postojów', desc: 'Filtruj po datach, porze dnia, dystansie, spalaniu lub zmień próg sklejania krótkich postojów.' },
ovMonthSeg: { title: 'Metryka miesięczna', desc: 'Przełącz wykres słupkowy między przejechanym dystansem (km), ważonym spalaniem (l/100) i liczbą jazd.' },
ovActSeg: { title: 'Metryka aktywności', desc: 'Zmień podgląd godzin i dni tygodnia między liczbą jazd, dystansem i spalaniem.' }
},
pillPrivacy: 'Tryb prywatny: tylko miasta',
btnFilters: 'Filtry',
mobExportLbl: 'Eksport i udostępnianie',
mobYearCard: 'Karta roczna',
mobPng: 'Karta PNG',
mobPdf: 'Drukuj / PDF',
mobCsv: 'Excel CSV',
mobMonthly: 'Miesięczny CSV',
mobCopy: 'Kopiuj tekst',
ycSub: '1080 × 1350 px · 100% lokalnie bez adresów i dat',
ycPreset12m: 'Ostatnie 12 mies.',
ycPresetActive: 'Aktywny filtr',
ycDownload: 'Pobierz PNG',
ycShare: 'Udostępnij',
ycCopy: 'Kopiuj obraz',
ycClose: 'Zamknij',
ycEmptyTitle: 'Za mało danych w wybranym zakresie',
ycEmptyDesc: 'Do wygenerowania rocznej karty potrzeba co najmniej 30 tras i 200 km w wybranym zakresie dat.',
ycSavedToast: 'Zapisano roczną kartę PNG',
ycCopiedToast: 'Skopiowano obraz karty do schowka',
mtabOverview: 'Przegląd',
mtabTrips: 'Przejazdy',
mtabAnalytics: 'Analizy',
mtabFiles: 'Pliki',
expPng: 'Karta statystyk (PNG)',
expPngSub: 'Offline grafika podsumowania',
expPrint: 'Drukuj / Zapisz PDF',
expPrintSub: 'Aktywna zakładka na jasnym tle',
expCsv: 'Przejazdy do Excela (.csv)',
expCsvSub: 'Odfiltrowane i z lokalnym czasem',
expMonthly: 'Raport miesięczny (.csv)',
expMonthlySub: 'Zestawienie km, litrów i l/100',
expShare: 'Kopiuj podsumowanie',
expShareSub: 'Statystyki, sezony i trasy',
tabOverview: 'Przegląd',
tabTrips: 'Przejazdy i trasy',
tabAnalytics: 'Analizy',
tabFiles: 'Pliki i porównanie',
tabBlog: 'Blog i raporty',
stitchLabel: 'Sklejanie postojów:',
stitchOff: 'Wyłączone (surowe odcinki)',
stitch5: 'Przerwa ≤ 5 min',
stitch10: 'Przerwa ≤ 10 min',
stitch15: 'Przerwa ≤ 15 min',
stitch30: 'Przerwa ≤ 30 min',
stitchArea: 'Ten sam rejon postoju',
filterDateFrom: 'Od',
filterDateTo: 'Do',
presetAll: 'Wszystko',
preset30: '30 dni',
preset90: '90 dni',
presetYear: 'Ten rok',
searchPlaceholder: 'Szukaj ulicy, miasta lub kodu…',
distAll: 'Każdy dystans',
distLt5: '< 5 km',
dist5_20: '5–20 km',
dist20_50: '20–50 km',
distGt50: '> 50 km',
fuelAll: 'Każde spalanie',
fuelEco: 'Eco (<5.5)',
fuelMid: 'Średnie (5.5–8)',
fuelHigh: 'Wysokie (>8)',
hideShortMoves: 'Ukryj < 0.5 km',
advFilters: 'Rok / Miesiąc / Dzień',
clearFilters: 'Wyczyść filtry',
filterYear: 'Rok',
filterMonth: 'Miesiąc',
filterDow: 'Dzień tygodnia',
all: 'wszystkie',
none: 'odznacz',
kpiTotalDist: 'Łączny dystans',
kpiTrips: 'Przejazdy',
kpiFuelWeighted: 'Śr. spalanie (ważone)',
kpiAvgDist: 'Śr. dystans',
kpiTime: 'Łączny czas jazdy',
kpiSpan: 'Zakres dni',
cardMonthly: 'Aktywność miesięczna',
cardFuel: 'Udział spalania (wg km) i sezony',
cardHours: 'Godziny wyjazdu (cała doba 0–23)',
cardDow: 'Aktywność wg dnia tygodnia',
cardCorridors: 'Najczęstsze korytarze (Tam ↔ Z powrotem)',
seeAllRoutes: 'Wszystkie przejazdy i trasy →',
segTrips: 'jazdy',
seasonWarm: 'Ciepłe (Kwi–Paź)',
seasonCold: 'Chłodne (Lis–Mar)',
fuelEcoLbl: 'Eco (<5.5)',
fuelMidLbl: 'Średnie (5.5–8)',
fuelHighLbl: 'Wysokie (>8)',
tblFrom: 'Wyjazd',
tblTo: 'Cel',
tblDate: 'Data',
tblDist: 'Dystans',
tblFuel: 'l/100',
tblLiters: 'Litry',
tblTime: 'Czas jazdy',
tblSpeed: 'km/h',
tblType: 'Odcinki',
mapLink: 'GMaps ↗',
cardScatter: 'Spalanie według długości trasy',
scatterLog: 'Log',
scatterLinear: 'Lin',
cardHeatmap: 'Mapa aktywności (dzień × pełna doba 0–23h)',
cardCalHeat: 'Kalendarz aktywności (km dziennie)',
cardFuelTrend: 'Trend ważonego spalania w czasie',
cardLenFuel: 'Długość trasy a ważone spalanie',
cardSpdFuel: 'Średnia prędkość a ważone spalanie',
cardRecords: 'Rekordy',
hmLess: 'mniej',
hmMore: 'więcej',
recLongest: 'Najdłuższa trasa',
recBestDay: 'Najlepszy dzień (km)',
recStreak: 'Najdłuższa passa',
recBusyDay: 'Najwięcej jazd w 1 dniu',
recBestEff: 'Najniższe spalanie',
recWorstEff: 'Najwyższe spalanie',
recFastest: 'Najwyższa śr. prędkość (≥5 km)',
months: ['Sty', 'Lut', 'Mar', 'Kwi', 'Maj', 'Cze', 'Lip', 'Sie', 'Wrz', 'Paź', 'Lis', 'Gru'],
daysShort: ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sb'],
daysFull: ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'],
cardFreqRoutes: 'Najczęstsze trasy',
cardTripsList: 'Wszystkie przejazdy',
filesTitle: 'Zaimportowane pliki CSV (pamięć przeglądarki)',
filesAddBtn: '+ Dodaj kolejne pliki CSV',
compareTitle: 'Porównywarka plików CSV (wykrywanie duplikatów i różnic)',
compareHint: 'Wybierz dwa zaimportowane pliki lub wrzuć dwa pliki bezpośrednio do porównania, aby sprawdzić, czy jeden zawiera te same przejazdy co drugi.',
compareRunBtn: 'Porównaj wybrane pliki',
compareDropBtn: 'Porównaj 2 nowe pliki z dysku',
helpTitle: 'Instrukcja korzystania i prywatność',
helpSub: 'Jak działa MyAutoStats, jak chronione są Twoje pliki CSV oraz co oznaczają opcje i wykresy',
helpSections: [
{
highlight: true,
title: 'Prywatność, bezpieczeństwo i dane lokalne',
items: [
{
lbl: 'Zero serwera dla plików CSV (w wersji offline CSP connect-src \'none\')',
desc: 'Ani autor, ani żaden serwer nie odbiera, nie zapisuje i nie zbiera Twoich plików CSV, adresów ani statystyk. Analiza i generowanie grafik PNG działają wyłącznie w pamięci Twojej przeglądarki. Wersja jednoplikowa offline (myautostats.html) wymusza dodatkowo connect-src \'none\' (blokuje fetch/XHR/WebSocket/sendBeacon).'
},
{
lbl: 'Pamięć lokalna (IndexedDB + localStorage) i Tryb Demo',
desc: 'Wgrane pliki CSV, ustawienia sklejania, język i wybrany motyw zapisują się lokalnie na Twoim urządzeniu. Przycisk „Usuń CSV” natychmiast kasuje wszystkie zapisane pliki z IndexedDB. „Zobacz Demo” generuje fikcyjne trasy wyłącznie w pamięci RAM.'
},
{
lbl: 'Tryb „Ukryj adresy” oraz automatyczna prywatność karty rocznej',
desc: 'Przełącznik „Ukryj adresy” maskuje nazwy ulic, numery domów, kody pocztowe i 17-znakowy VIN w kokpicie i eksportach (zostawiając tylko miasta). Karta [re:auto] wymusza prywatność automatycznie — pokazuje wyłącznie nazwy miast, bez ulic, numerów domów, kodów pocztowych, VIN i dat rekordów.'
},
{
lbl: 'Kontakt w sprawie narzędzia i prywatności',
desc: 'Masz pytania, uwagi lub propozycje obsługi kolejnej marki samochodu? Napisz bezpośrednio na info@myautostats.com.'
}
]
},
{
title: 'Roczna karta podsumowania MyAutoStats {rok} (Wrapped PNG)',
items: [
{
lbl: 'Karta 1080 × 1350 px (4:5) zoptymalizowana pod telefon i grupy FB',
desc: 'Przycisk „MyAutoStats {rok}” w pasku głównym otwiera podgląd karty z 6 blokami: nagłówkiem i archetypem kierowcy, wielką trójką (dystans + obwód Ziemi, ważone spalanie, czas za kółkiem), najlepszym vs najgorszym pełnym miesiącem, rekordami (najniższe spalanie ≥15 km i najdłuższa trasa), rytmem pn–pt vs weekend + serią dni (odporną na zmianę czasu DST) oraz stopką zakresu.'
},
{
lbl: 'Zakres dat, minimum danych i udostępnianie',
desc: 'Wybierzesz rok najnowszej trasy, ostatnie 12 miesięcy lub aktywny filtr dat (filtry dystansu, spalania i dnia tygodnia są celowo ignorowane). Karta wymaga min. 30 tras i 200 km. Pobierzesz ją jako PNG, skopiujesz do schowka (desktop) lub udostępnisz natywnym arkuszem systemu na telefonie (Web Share API).'
}
]
},
{
title: 'Sklejanie postojów, filtry i wyszukiwarka',
items: [
{
lbl: 'Sklejanie postojów i deduplikacja wielu plików CSV',
desc: 'W szufladzie „Filtry” włączysz sklejanie przerw ≤ 5–30 min (opcjonalnie z warunkiem tego samego rejonu) — kilometry i litry sumują się, a czas postoju nie zaniża średniej prędkości. Wiele nakładających się eksportów CSV scala się automatycznie po znaczniku czasu rozpoczęcia ISO 8601 z zachowaniem wyższej precyzji.'
},
{
lbl: 'Wyszukiwarka adresów i aktywne pigułki filtrów',
desc: 'Wyszukiwarka ignoruje polskie znaki i prefiks „ul.”, rozdziela całe ulice od dokładnych adresów i nie miesza słów między wyjazdem a celem. Aktywne filtry pojawiają się pod paskiem jako usuwalne pigułki ×.'
}
]
},
{
title: 'Przegląd, Przejazdy, Analizy i Google Maps',
items: [
{
lbl: 'Ważone spalanie, wykres rozrzutu i interaktywny Crosshair',
desc: 'Spalanie liczone jest zawsze jako suma litrów przez łączny dystans (ΣL / Σkm × 100), z podziałem na trasy ≥ 3 km i < 3 km. W zakładce Analizy wykres rozrzutu (skala logarytmiczna/liniowa) pokazuje krzywą stabilizacji spalania względem dystansu.'
},
{
lbl: 'Przejazdy, karty tras i linki Google Maps',
desc: 'Kliknięcie karty najczęstszej trasy filtruje tabelę poniżej. Linki „Maps” automatycznie oczyszczają honorowe nazwy ekspresówek z HERE Maps, zostawiając kod pocztowy i miejscowość dla niezawodnego wyznaczenia trasy.'
}
]
},
{
title: 'Pliki, Eksport, Motyw i Widok Mobilny',
items: [
{
lbl: 'Porównywarka plików i 6 formatów eksportu',
desc: 'Porównasz dowolne 2 pliki CSV, zapiszesz widok do PDF, wygenerujesz kartę statystyk PNG (1200×740) lub kartę roczną (1080×1350), wyeksportujesz przejazdy i raport miesięczny do Excela (.csv z ochroną przed CSV Formula Injection) albo skopiujesz podsumowanie tekstowe.'
},
{
lbl: 'Jasny motyw papierowo-terakotowy i ergonomia na telefonie',
desc: 'Aplikacja uruchamia się domyślnie w jasnym, kontrastowym motywie papierowo-terakotowym. Na smartfonach działa dolna nawigacja 4 zakładek oraz czytelny kartowy widok przejazdów.'
}
]
}
],
noMatches: 'Brak przejazdów spełniających wybrane kryteria filtrowania.'
},
en: {
appSub: 'MyAutoStats · Car CSV Telemetry · 100% Local',
heroTitle: 'How much fuel does your car really burn?',
heroLead: 'MyAutoStats is a free browser cockpit: turns raw trip-history CSV exports (MyToyota, Lexus Link+, and Volvo Cars; more brands added from user files) into fuel economy, energy (kWh), routes, seasons, and driving habits — in 1 second, no account.',
trust1: 'Zero server · 100% local',
trust2: 'Stop stitching & deduplication',
trust3: 'PNG · PDF · Excel export',
trust4: 'MyToyota · Lexus Link+ · Volvo Cars CSV',
demoBtn: 'Try Demo',
demoHint: 'No CSV file on hand? Click Try Demo to explore the cockpit with sample trips.',
otherBrandsTitle: 'Drive another brand (outside Toyota, Lexus & Volvo)?',
otherBrandsDesc: 'If your car app (e.g. Skoda, VW, Hyundai, Kia, BMW, Renault, Ford) exports trip logs to CSV or Excel, send us a sample (anonymized) file — we will add support for your brand.',
otherBrandsBtn: 'Send sample file →',
otherBrandsMailto: 'mailto:info@myautostats.com?subject=MyAutoStats%20-%20sample%20CSV%20for%20another%20brand',
uploadTitle: 'Upload CSV files (MyToyota / Lexus / Volvo)',
uploadSub: 'Drag & drop one or multiple CSV files — duplicates are automatically merged',
uploadBtn: 'Choose CSV files',
uploadNote: 'All CSV files are processed strictly on your device. Imported files are stored only locally in your browser (IndexedDB) so you do not have to re-upload them after refreshing — neither the author nor any server collects or receives your data.',
stepsTitle: 'How to export your trip history from MyToyota / Lexus Link+?',
steps: [
{ icon: '📱', text: 'Open <strong>MyToyota</strong> or <strong>Lexus Link+</strong> (<strong>Volvo Cars</strong>: driving journal → CSV)' },
{ icon: '⬇️', text: 'Scroll down to the <strong>“Hybrid Coaching”</strong> section' },
{ icon: '🔎', text: 'Tap <strong>“Details”</strong>' },
{ icon: '📥', text: 'Tap the <strong>download icon</strong> in the top-right corner' },
{ icon: '📅', text: 'Select a <strong>date range</strong> and tap <strong>“Export to Excel”</strong>' },
{ icon: '📂', text: 'Drop the saved <strong>CSV</strong> file here (you can upload several at once)' }
],
loading: 'Processing driving telemetry…',
btnAddFiles: 'Add CSV',
btnExport: 'Export',
btnHelp: 'Guide',
btnHelpUpload: 'Guide & privacy',
btnSupportTop: 'Buy a coffee',
btnSupportTopTitle: 'Buy a coffee for My Auto Stats on buycoffee.to',
btnSupportMob: 'Support project',
btnSupportFull: 'Support project · buy a coffee',
supportBadge: 'Support the project',
supportTitle: 'Fuel numbers ready — help keep MyAutoStats 100% free & local',
supportSub: 'Zero ads in the cockpit, zero accounts, zero tracking of your CSV files. If this tool saved you time, you can leave a voluntary tip to support hosting.',
landingSupportTitle: 'MyAutoStats is 100% free & local — support the project',
landingSupportSub: 'No accounts, no paywalls, and zero server uploads of your CSV files. If the cockpit or telemetry studies helped you, buy me a coffee on buycoffee.to.',
buycoffeeAlt: 'Buy a coffee for My Auto Stats on buycoffee.to',
btnReset: 'Clear database',
btnResetShort: 'Clear CSV',
btnMaskOff: 'Hide addresses',
btnMaskOn: 'Addresses hidden',
btnMaskTip: 'Screenshot mode: hides streets, house numbers, postal codes, and VINs (cities only)',
hintsOnToast: 'Feature tooltips: ON',
hintsOffToast: 'Feature tooltips: OFF',
hintsToggleTitle: 'Toggle feature tooltips on/off',
hints: {
dropz: { title: 'Upload CSV files', desc: 'Drop one or multiple MyToyota, Lexus Link+, or Volvo Cars exports at once — duplicates are removed automatically, 100% locally.' },
demo: { title: 'Demo Mode', desc: 'Loads sample trip data so you can explore charts, filters, and comparisons without uploading a file.' },
helpUpload: { title: 'Guide & Privacy', desc: 'Explanation of all telemetry metrics, stop stitching, and our 100% local processing guarantee.' },
supportBtn: { title: 'Buy a coffee · support the project', desc: 'MyAutoStats is 100% free and runs locally in your browser. A coffee on buycoffee.to helps cover domain, hosting, and new car-brand parsers.' },
hintsToggle: { title: 'Feature Tooltips', desc: 'Click to toggle helpful UI tooltips on or off (preference is saved locally in your browser).' },
brandBack: { title: 'Back to CSV Upload', desc: 'Returns to the start upload screen. Your imported files remain safely stored in your browser.' },
tabOv: { title: 'Overview', desc: 'Key KPIs, distance-weighted fuel economy, monthly charts, seasons, and frequent corridors.' },
tabTr: { title: 'Trips & Routes', desc: 'Full searchable and sortable list of individual journeys with trip-by-trip details.' },
tabAn: { title: 'Analytics', desc: 'Distance buckets, speed distribution, fuel trends, personal records, and driving habits.' },
tabFiles: { title: 'Files & Compare', desc: 'Manage uploaded CSV exports and compare any two date ranges side by side (e.g. winter vs summer).' },
tabBlog: { title: 'Blog & Reports', desc: 'Data-driven telemetry research reports and practical guides for hybrid drivers.' },
addCsv: { title: 'Add More CSVs', desc: 'Append newer months to your dataset — overlapping trips are deduplicated automatically.' },
yearCardBtn: { title: 'Annual Summary Card (PNG)', desc: 'Generate a vertical MyAutoStats (4:5) card without addresses or dates — ready to share on social media.' },
exportBtn: { title: 'Export Reports', desc: 'Save to PDF, generate a shareable PNG summary card, export clean Excel CSV, or copy text summary.' },
privacyMask: { title: 'Hide Addresses (Screenshot Mode)', desc: 'Masks street names, house numbers, postal codes, and VINs — showing city names only.' },
themeToggle: { title: 'Dark / Light Theme', desc: 'Switch between the dark cockpit HUD and the bright daylight theme.' },
helpApp: { title: 'Guide & Methodology', desc: 'Learn how distance-weighted fuel economy and stop stitching work, plus local storage details.' },
resetDb: { title: 'Clear Local Database', desc: 'Permanently removes all saved CSV files from your browser storage (IndexedDB) on this device.' },
filtersBtn: { title: 'Filters & Stop Stitching', desc: 'Filter by date range, time of day, distance, fuel consumption, or adjust stop-stitching rules.' },
ovMonthSeg: { title: 'Monthly Metric', desc: 'Switch the monthly chart between distance (km), weighted fuel economy (l/100), and trip count.' },
ovActSeg: { title: 'Activity Metric', desc: 'Switch hourly and weekday breakdowns between trip count, distance, and fuel economy.' }
},
pillPrivacy: 'Privacy mode: cities only',
btnFilters: 'Filters',
mobExportLbl: 'Export & share',
mobYearCard: 'Year Card',
mobPng: 'PNG Card',
mobPdf: 'Print / PDF',
mobCsv: 'Excel CSV',
mobMonthly: 'Monthly CSV',
mobCopy: 'Copy text',
ycSub: '1080 × 1350 px · 100% local, no addresses or dates',
ycPreset12m: 'Last 12 months',
ycPresetActive: 'Active filter',
ycDownload: 'Download PNG',
ycShare: 'Share',
ycCopy: 'Copy image',
ycClose: 'Close',
ycEmptyTitle: 'Not enough data in this range',
ycEmptyDesc: 'Generating the annual card requires at least 30 trips and 200 km in the selected date range.',
ycSavedToast: 'Saved annual PNG card',
ycCopiedToast: 'Copied card image to clipboard',
mtabOverview: 'Overview',
mtabTrips: 'Trips',
mtabAnalytics: 'Analytics',
mtabFiles: 'Files',
expPng: 'Stats summary card (PNG)',
expPngSub: 'Offline summary graphic card',
expPrint: 'Print / Save PDF',
expPrintSub: 'Active tab in crisp print layout',
expCsv: 'Trips to Excel (.csv)',
expCsvSub: 'Filtered rows & local time',
expMonthly: 'Monthly summary (.csv)',
expMonthlySub: 'Monthly km, liters & l/100',
expShare: 'Copy summary',
expShareSub: 'Stats, seasons & top corridors',
tabOverview: 'Overview',
tabTrips: 'Trips & Routes',
tabAnalytics: 'Analytics',
tabFiles: 'Files & Compare',
tabBlog: 'Blog & Reports',
stitchLabel: 'Stitch stops:',
stitchOff: 'Off (raw segments)',
stitch5: 'Gap ≤ 5 min',
stitch10: 'Gap ≤ 10 min',
stitch15: 'Gap ≤ 15 min',
stitch30: 'Gap ≤ 30 min',
stitchArea: 'Same stop area',
filterDateFrom: 'From',
filterDateTo: 'To',
presetAll: 'All',
preset30: '30 days',
preset90: '90 days',
presetYear: 'This year',
searchPlaceholder: 'Search street, city or zip…',
distAll: 'Any distance',
distLt5: '< 5 km',
dist5_20: '5–20 km',
dist20_50: '20–50 km',
distGt50: '> 50 km',
fuelAll: 'Any fuel',
fuelEco: 'Eco (<5.5)',
fuelMid: 'Moderate (5.5–8)',
fuelHigh: 'High (>8)',
hideShortMoves: 'Hide < 0.5 km',
advFilters: 'Year / Month / Day',
clearFilters: 'Clear filters',
filterYear: 'Year',
filterMonth: 'Month',
filterDow: 'Day of week',
all: 'all',
none: 'none',
kpiTotalDist: 'Total distance',
kpiTrips: 'Trips',
kpiFuelWeighted: 'Weighted avg fuel',
kpiAvgDist: 'Avg. distance',
kpiTime: 'Total drive time',
kpiSpan: 'Day span',
cardMonthly: 'Monthly activity',
cardFuel: 'Fuel split (by km) & seasons',
cardHours: 'Departure hours (full 24h)',
cardDow: 'Activity by day of week',
cardCorridors: 'Frequent corridors (Outbound ↔ Return)',
seeAllRoutes: 'All trips & routes →',
segTrips: 'trips',
seasonWarm: 'Warm (Apr–Oct)',
seasonCold: 'Cold (Nov–Mar)',
fuelEcoLbl: 'Eco (<5.5)',
fuelMidLbl: 'Moderate (5.5–8)',
fuelHighLbl: 'High (>8)',
tblFrom: 'From',
tblTo: 'To',
tblDate: 'Date',
tblDist: 'Distance',
tblFuel: 'l/100',
tblLiters: 'Liters',
tblTime: 'Drive time',
tblSpeed: 'km/h',
tblType: 'Segments',
mapLink: 'GMaps ↗',
cardScatter: 'Fuel consumption by trip distance',
scatterLog: 'Log',
scatterLinear: 'Lin',
cardHeatmap: 'Activity heatmap (day × full 24h)',
cardCalHeat: 'Activity calendar (km/day)',
cardFuelTrend: 'Weighted fuel trend over time',
cardLenFuel: 'Trip distance vs weighted fuel',
cardSpdFuel: 'Average speed vs weighted fuel',
cardRecords: 'Records',
hmLess: 'less',
hmMore: 'more',
recLongest: 'Longest trip',
recBestDay: 'Best day (km)',
recStreak: 'Longest streak',
recBusyDay: 'Most trips in 1 day',
recBestEff: 'Best efficiency',
recWorstEff: 'Highest fuel',
recFastest: 'Fastest avg speed (≥5 km)',
months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
daysShort: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
daysFull: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
cardFreqRoutes: 'Frequent routes',
cardTripsList: 'All trips',
filesTitle: 'Imported CSV files (browser storage)',
filesAddBtn: '+ Add more CSV files',
compareTitle: 'CSV File Comparator (duplicates & diff inspector)',
compareHint: 'Select two imported files or pick two files from disk to verify whether one contains the same trips as the other.',
compareRunBtn: 'Compare selected files',
compareDropBtn: 'Compare 2 local CSV files',
helpTitle: 'User Guide & Privacy',
helpSub: 'How MyAutoStats protects your CSV files, and how metrics, filters, and charts work',
helpSections: [
{
highlight: true,
title: 'Privacy, Security & Local Storage',
items: [
{
lbl: 'Zero server for CSV data (offline bundle enforces connect-src \'none\')',
desc: 'Neither the author nor any backend server receives, reads, or collects your CSV files, addresses, or driving stats. Analysis and PNG rendering run 100% locally in your browser. The standalone offline file (myautostats.html) additionally enforces connect-src \'none\' (blocking fetch/XHR/WebSocket/sendBeacon).'
},
{
lbl: 'Local storage (IndexedDB + localStorage) & Demo Mode',
desc: 'Uploaded CSV files, stitching preferences, language, and theme stay strictly on your device. “Clear CSV” erases all stored files immediately. “Try Demo” generates fictional sample trips in RAM only.'
},
{
lbl: '“Hide addresses” & forced privacy on Annual Wrapped Card',
desc: '“Hide addresses” masks street names, house numbers, postal codes, and 17-character VINs across tabs and exports (cities only). The [re:auto] card enforces privacy automatically — showing city names only, never street addresses, house numbers, postal codes, VINs, or record/streak dates.'
},
{
lbl: 'Contact',
desc: 'Questions, feedback, or CSV format requests for other car brands? Email info@myautostats.com.'
}
]
},
{
title: 'Annual Summary Card — [re:auto] (Wrapped PNG)',
items: [
{
lbl: '1080 × 1350 px (4:5) card optimized for mobile & social sharing',
desc: 'Click “[re:auto]” in the top bar to preview a 6-block card: header & driver archetype, big three (distance + Earth circumference, weighted fuel, driving time), best vs worst full month, records (lowest fuel ≥15 km & longest trip), Mon–Fri vs weekend rhythm + DST-safe day streak, and range footer.'
},
{
lbl: 'Date range, minimum data & sharing',
desc: 'Choose the latest year, last 12 months, or active date filter (distance, fuel, and weekday filters are ignored). Requires ≥30 trips and ≥200 km. Download PNG, copy image to clipboard (desktop), or share natively on mobile via Web Share API.'
}
]
},
{
title: 'Stop Stitching, Filters & Smart Search',
items: [
{
lbl: 'Stop stitching & multi-file deduplication',
desc: 'Inside “Filters”, merge short stops (≤ 5–30 min, optionally same stop area) so distance and fuel sum up without parked time distorting average speed. Overlapping CSV files merge automatically by ISO 8601 start timestamp, keeping higher decimal precision.'
},
{
lbl: 'Smart address search & removable pills',
desc: 'Autocomplete separates entire streets from exact addresses, ignores diacritics and street prefixes, and never mixes departure + arrival tokens. Active filters appear below as one-click removable pills.'
}
]
},
{
title: 'Overview, Trips, Analytics & Google Maps',
items: [
{
lbl: 'Weighted fuel economy, scatter plot & interactive charts',
desc: 'Fuel is always distance-weighted (ΣL / Σkm × 100) with a ≥ 3 km vs < 3 km cold-engine breakdown. The Analytics scatter plot (log/linear scale) charts the fuel stabilization curve across trip lengths.'
},
{
lbl: 'Trips, Route cards & clean Google Maps links',
desc: 'Click any frequent-route card to filter the trips table. “Maps” links automatically clean unindexed highway names from HERE Maps so Google Maps resolves stops reliably.'
}
]
},
{
title: 'Files, Exports, Theme & Mobile UX',
items: [
{
lbl: 'CSV Comparator & 6 export formats',
desc: 'Compare any two CSV files, print/save PDF, generate a 1200×740 PNG summary card or 1080×1350 annual card, export trips or monthly reports to Excel CSV (with formula-injection protection), or copy a text summary.'
},
{
lbl: 'Paper-terracotta light theme & mobile-first navigation',
desc: 'Defaults to the high-contrast warm paper-terracotta light theme. Mobile devices use a 4-tab bottom navigation bar and stacked trip cards.'
}
]
}
],
noMatches: 'No trips match the active filters.'
}
};
let currentLang = 'pl';
function setLang(lang) {
currentLang = DICT[lang] ? lang : 'pl';
}
function getLang() {
return currentLang;
}
function t(key) {
return DICT[currentLang][key] ?? DICT.pl[key] ?? key;
}
NS.i18n = { DICT, setLang, getLang, t };
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
function svgIco(paths, cls) {
const c = cls ? `ico ${cls}` : 'ico';
return `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}
const ICONS = {
sun: svgIco('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
snowflake: svgIco('<line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/><path d="m20 16-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4"/>'),
route: svgIco('<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>'),
calendar: svgIco('<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>'),
flame: svgIco('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'),
zap: svgIco('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'),
leaf: svgIco('<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>'),
fuel: svgIco('<line x1="3" y1="22" x2="15" y2="22"/><line x1="4" y1="9" x2="14" y2="9"/><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"/>'),
gauge: svgIco('<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>'),
pin: svgIco('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>', 'ico-sm'),
map: svgIco('<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/>', 'ico-sm')
};
function fuelColor(fuel) {
if (fuel === null || fuel === undefined || Number.isNaN(fuel) || fuel <= 0) return 'var(--mu)';
if (fuel < 5.5) return 'var(--grn)';
if (fuel <= 8.0) return 'var(--ylw)';
return 'var(--red)';
}
function formatFuelCell(trip, units) {
if (!trip.hasFuel) return '<span style="color:var(--mu)">–</span>';
if (trip.fuel === 0) return '<span style="color:var(--mu)">0.00</span>';
const u = units || (NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100' });
const col = fuelColor(trip.fuel);
const val = NS.utils && NS.utils.convertFuelEconNum
? NS.utils.convertFuelEconNum(trip.fuel, u.fuelUnit === 'l100' ? 2 : 1, u.fuelUnit)
: trip.fuel.toFixed(2);
return `<span style="color:${col};font-weight:600">${val}</span>`;
}
function renderBarList(el, rows, color, maxOverride) {
const { escapeHtml } = NS.utils;
if (!el) return;
if (!rows.length) {
el.innerHTML = `<div class="empty-state">${escapeHtml(NS.i18n.t('noMatches'))}</div>`;
return;
}
const maxVal = maxOverride || Math.max(1, ...rows.map(r => r.value));
el.innerHTML = rows.map(r => {
const pct = Math.max(0, Math.min(100, (r.value / maxVal) * 100));
const c = r.color || color || 'var(--accent)';
return `<div>
<div class="brow">
<div class="blbl" title="${escapeHtml(r.label)}">${escapeHtml(r.label)}</div>
<div class="bval">${escapeHtml(r.displayValue)}</div>
</div>
<div class="btrk"><div class="bfil" style="width:${pct.toFixed(1)}%;background:${c}"></div></div>
</div>`;
}).join('');
}
let hintsEnabled = true;
function setHintsEnabled(enabled) {
hintsEnabled = enabled !== false;
if (!hintsEnabled) hideTT();
}
function getHintsEnabled() {
return hintsEnabled;
}
function getHintTarget(el) {
if (!el || !el.closest) return null;
const chartTarget = el.closest('[data-tt-title]');
if (chartTarget) return { type: 'chart', el: chartTarget };
if (!hintsEnabled) return null;
const hintTarget = el.closest('[data-hint-key]');
if (hintTarget) return { type: 'hint', el: hintTarget };
return null;
}
function bindTooltips(rootEl) {
if (!rootEl || rootEl.dataset.ttBound) return;
rootEl.dataset.ttBound = '1';
rootEl.addEventListener('mouseover', (e) => {
const hit = getHintTarget(e.target);
if (!hit) return;
if (hit.type === 'chart') {
showTT(e, hit.el.dataset.ttTitle, hit.el.dataset.ttVal || '', hit.el.dataset.ttSub || '', false);
} else {
const lang = NS.i18n ? NS.i18n.getLang() : 'pl';
const hints = NS.i18n && NS.i18n.DICT && NS.i18n.DICT[lang] && NS.i18n.DICT[lang].hints;
const item = hints && hints[hit.el.dataset.hintKey];
if (!item) return;
showTT(e, item.title, '', item.desc, true);
}
});
rootEl.addEventListener('mousemove', (e) => {
const hit = getHintTarget(e.target);
if (!hit) {
hideTT();
return;
}
moveTT(e);
});
rootEl.addEventListener('mouseout', (e) => {
const hit = getHintTarget(e.target);
if (hit && !hit.el.contains(e.relatedTarget)) {
hideTT();
}
});
rootEl.addEventListener('mousedown', () => hideTT());
rootEl.addEventListener('pointerdown', (e) => {
if (e.pointerType !== 'touch') return;
const chartTarget = e.target && e.target.closest ? e.target.closest('[data-tt-title]') : null;
if (!chartTarget) {
hideTT();
return;
}
showTT(e, chartTarget.dataset.ttTitle, chartTarget.dataset.ttVal || '', chartTarget.dataset.ttSub || '', false);
clearTimeout(rootEl._touchTtTimer);
rootEl._touchTtTimer = setTimeout(hideTT, 3200);
}, { passive: true });
}
function showTT(e, title, val, sub, isHint) {
const tt = document.getElementById('chart-tooltip');
if (!tt) return;
const valEl = document.getElementById('tt-val');
document.getElementById('tt-title').textContent = title || '';
if (valEl) {
valEl.textContent = val || '';
valEl.style.display = val ? '' : 'none';
}
document.getElementById('tt-sub').textContent = sub || '';
tt.classList.toggle('hint-mode', !!isHint);
tt.classList.add('show');
moveTT(e);
}
function moveTT(e) {
const tt = document.getElementById('chart-tooltip');
if (!tt) return;
const pad = 14;
const tw = tt.offsetWidth;
const th = tt.offsetHeight;
let x = (e.clientX || 0) + pad;
let y = (e.clientY || 0) - th / 2;
if (x + tw > window.innerWidth - 8) x = (e.clientX || 0) - tw - pad;
if (x < 8) x = 8;
if (y < 8) y = 8;
if (y + th > window.innerHeight - 8) y = window.innerHeight - th - 8;
tt.style.left = x + 'px';
tt.style.top = y + 'px';
}
function hideTT() {
const tt = document.getElementById('chart-tooltip');
if (tt) tt.classList.remove('show');
}
function showToast(icon, msg, duration) {
const el = document.getElementById('toast');
if (!el) return;
const icoEl = document.getElementById('toast-icon');
if (ICONS[icon]) icoEl.innerHTML = ICONS[icon];
else icoEl.textContent = icon || '';
document.getElementById('toast-msg').textContent = msg;
el.classList.add('show');
clearTimeout(el._timer);
el._timer = setTimeout(() => el.classList.remove('show'), duration || 3000);
}
NS.ui = {
ICONS,
fuelColor,
formatFuelCell,
renderBarList,
bindTooltips,
setHintsEnabled,
getHintsEnabled,
showTT,
moveTT,
hideTT,
showToast
};
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
const viewState = {
monthlyMetric: 'dist',
activityMetric: 'count',
lastTrips: [],
lastStats: null,
lastOptions: {}
};
function setMonthlyMetric(metric) {
if (metric === 'dist' || metric === 'fuel' || metric === 'count') {
viewState.monthlyMetric = metric;
if (viewState.lastStats) {
renderOverview(viewState.lastTrips, viewState.lastStats, viewState.lastOptions);
}
}
}
function setActivityMetric(metric) {
if (metric === 'count' || metric === 'dist') {
viewState.activityMetric = metric;
if (viewState.lastStats) {
renderOverview(viewState.lastTrips, viewState.lastStats, viewState.lastOptions);
}
}
}
function syncSegButtons(segId, activeVal) {
const seg = document.getElementById(segId);
if (!seg) return;
seg.querySelectorAll('.mini-seg-btn').forEach(btn => {
btn.classList.toggle('on', btn.dataset.metric === activeVal);
});
}
let sparkMeta = {};
function buildSparklineSvg(id, items, color, minMaxLabel) {
if (!items || items.length < 2) return '';
const { escapeHtml } = NS.utils;
const W = 180, H = 34, padX = 5, padY = 5;
const values = items.map(it => it.value);
const min = Math.min(...values);
const max = Math.max(...values);
const span = Math.max(0.001, max - min);
const coords = items.map((it, i) => {
const x = padX + (i / (items.length - 1)) * (W - padX * 2);
const y = padY + (1 - (it.value - min) / span) * (H - padY * 2);
return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
});
const pts = coords.map(c => `${c.x},${c.y}`);
const areaPts = `${coords[0].x},${H} ${pts.join(' ')} ${coords[coords.length - 1].x},${H}`;
const lastIdx = items.length - 1;
const lastPt = coords[lastIdx];
const firstItem = items[0];
const lastItem = items[lastIdx];
sparkMeta[id] = { items, coords };
return `<div class="kpi-spark-wrap" data-spark-id="${escapeHtml(id)}">
<div class="kpi-spark-head">
<span class="kpi-spark-date">${escapeHtml(lastItem.label)}</span>
<span class="kpi-spark-val" style="color:${color}">${escapeHtml(lastItem.formatted)}</span>
</div>
<svg class="kpi-spark" viewBox="0 0 ${W} ${H}" aria-hidden="true">
<line x1="${padX}" y1="${(H / 2).toFixed(1)}" x2="${W - padX}" y2="${(H / 2).toFixed(1)}" stroke="var(--brd)" stroke-width="1" stroke-dasharray="2 2"/>
<polygon points="${areaPts}" fill="${color}" opacity="0.11"/>
<polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>
<line class="kpi-spark-cursor" x1="${lastPt.x}" y1="2" x2="${lastPt.x}" y2="${H - 2}" stroke="${color}" stroke-width="1" stroke-dasharray="2 2" opacity="0"/>
<circle class="kpi-spark-dot" cx="${lastPt.x}" cy="${lastPt.y}" r="3.2" fill="${color}" stroke="var(--card)" stroke-width="1.4"/>
</svg>
<div class="kpi-spark-axis">
<span>${escapeHtml(firstItem.label)}</span>
<span class="kpi-spark-range">${escapeHtml(minMaxLabel)}</span>
<span>${escapeHtml(lastItem.label)}</span>
</div>
</div>`;
}
function bindSparklineInteractions(container) {
if (!container) return;
container.querySelectorAll('.kpi-spark-wrap[data-spark-id]').forEach(wrap => {
const id = wrap.dataset.sparkId;
const meta = sparkMeta[id];
if (!meta || !meta.items.length) return;
const svg = wrap.querySelector('.kpi-spark');
const dateEl = wrap.querySelector('.kpi-spark-date');
const valEl = wrap.querySelector('.kpi-spark-val');
const dotEl = wrap.querySelector('.kpi-spark-dot');
const curEl = wrap.querySelector('.kpi-spark-cursor');
const setIndex = (idx, active) => {
const clamped = Math.max(0, Math.min(meta.items.length - 1, idx));
const item = meta.items[clamped];
const pt = meta.coords[clamped];
if (dateEl) dateEl.textContent = item.label;
if (valEl) valEl.textContent = item.formatted;
if (dotEl) {
dotEl.setAttribute('cx', String(pt.x));
dotEl.setAttribute('cy', String(pt.y));
dotEl.setAttribute('r', active ? '4' : '3.2');
}
if (curEl) {
curEl.setAttribute('x1', String(pt.x));
curEl.setAttribute('x2', String(pt.x));
curEl.setAttribute('opacity', active ? '0.7' : '0');
}
wrap.classList.toggle('scrubbing', Boolean(active));
};
const updateFromClientX = clientX => {
const rect = (svg || wrap).getBoundingClientRect();
if (!rect.width) return;
const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
const idx = Math.round(ratio * (meta.items.length - 1));
setIndex(idx, true);
};
wrap.addEventListener('mousemove', e => updateFromClientX(e.clientX));
wrap.addEventListener('mouseleave', () => setIndex(meta.items.length - 1, false));
wrap.addEventListener('touchstart', e => {
if (e.touches && e.touches[0]) updateFromClientX(e.touches[0].clientX);
}, { passive: true });
wrap.addEventListener('touchmove', e => {
if (e.touches && e.touches[0]) updateFromClientX(e.touches[0].clientX);
}, { passive: true });
wrap.addEventListener('touchend', () => setIndex(meta.items.length - 1, false));
});
}
function buildFuelArcSvg(valStr, pct, col, scaleLbl) {
const r = 34;
const cx = 46, cy = 44;
const clamped = Math.max(0, Math.min(100, pct)) / 100;
const startDeg = 200;
const sweepDeg = 220;
const toRad = d => (d * Math.PI) / 180;
const ptAt = deg => ({
x: cx + r * Math.cos(toRad(deg)),
y: cy - r * Math.sin(toRad(deg))
});
const sPt = ptAt(startDeg);
const ePt = ptAt(startDeg - sweepDeg);
const track = `M ${sPt.x.toFixed(2)} ${sPt.y.toFixed(2)} A ${r} ${r} 0 1 1 ${ePt.x.toFixed(2)} ${ePt.y.toFixed(2)}`;
const fillSweep = sweepDeg * clamped;
const nPt = ptAt(startDeg - fillSweep);
const largeArc = fillSweep > 180 ? 1 : 0;
const fill = fillSweep > 0.5
? `M ${sPt.x.toFixed(2)} ${sPt.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${nPt.x.toFixed(2)} ${nPt.y.toFixed(2)}`
: '';
return `<svg class="kpi-arc-svg" viewBox="0 0 92 66" aria-hidden="true">
<path d="${track}" fill="none" stroke="var(--brd-strong)" stroke-width="5.5" stroke-linecap="butt"/>
${fill ? `<path d="${fill}" fill="none" stroke="${col}" stroke-width="5.5" stroke-linecap="butt"/>` : ''}
${fill ? `<circle cx="${nPt.x.toFixed(1)}" cy="${nPt.y.toFixed(1)}" r="3.6" fill="${col}" stroke="var(--card)" stroke-width="1.4"/>` : ''}
<text x="${cx}" y="${cy + 1}" text-anchor="middle" font-family="var(--font-mono)" font-size="16" font-weight="600" fill="var(--tx)">${valStr}</text>
<text x="${cx}" y="${cy + 14}" text-anchor="middle" font-family="var(--font-mono)" font-size="8" fill="var(--mu)">${scaleLbl || '3–9 L'}</text>
</svg>`;
}
function renderKpiGrid(stats, lang, options) {
const { t } = NS.i18n;
const { formatDate, formatDuration, escapeHtml } = NS.utils;
const { fuelColor } = NS.ui;
const u = (options && options.units) || (NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km', currency: 'PLN' });
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
const vLbl = NS.utils.volUnitShort(u.fuelUnit);
const sLbl = NS.utils.speedUnitLabel(u.distUnit);
const fDec = u.fuelUnit === 'l100' ? 2 : 1;
const cDist = km => NS.utils.convertDist(km, u.distUnit);
const cFuel = l100 => NS.utils.convertFuelEcon(l100, u.fuelUnit);
const cFuelStr = (l100, dec) => NS.utils.convertFuelEconNum(l100, dec !== undefined ? dec : fDec, u.fuelUnit);
const cVol = l => NS.utils.convertVolume(l, u.fuelUnit);
const cSpd = kmh => NS.utils.convertSpeed(kmh, u.distUnit);
const distDigits = String(Math.round(cDist(stats.totalDist))).split('');
document.getElementById('odo-tiles').innerHTML = distDigits
.map(d => `<div class="odo-tile">${d}</div>`)
.join('');
document.getElementById('odo-caption').textContent =
`${t('kpiTotalDist')} (${dLbl}) · ${formatDate(stats.minTime, lang)} – ${formatDate(stats.maxTime, lang)}`;
const odoUnitEl = document.getElementById('odo-unit');
if (odoUnitEl) odoUnitEl.textContent = dLbl;
const fuelGaugePct = stats.weightedFuel > 0
? Math.max(4, Math.min(100, Math.round(((stats.weightedFuel - 3) / 6) * 100)))
: 0;
const fuelCol = fuelColor(stats.weightedFuel);
const thrVal = stats.fuelMinDistThreshold > 0 ? cDist(stats.fuelMinDistThreshold) : 0;
const thr = stats.fuelMinDistThreshold > 0
? `≥${u.distUnit === 'mi' ? thrVal.toFixed(1) : stats.fuelMinDistThreshold}${dLbl}`
: '';
const perWeek = ((stats.count / stats.spanDays) * 7).toFixed(1);
sparkMeta = {};
const monthsLoc = NS.i18n.DICT[lang].months;
const fmtMo = m => `${monthsLoc[m.month]} '${String(m.year).slice(-2)}`;
const recentMonths = (stats.monthly || []).slice(-12);
const countItems = recentMonths.map(m => ({
label: fmtMo(m),
value: m.count,
formatted: `${m.count} ${NS.utils.pluralTrips(m.count, lang)}`
}));
const countMin = countItems.length ? Math.min(...countItems.map(i => i.value)) : 0;
const countMax = countItems.length ? Math.max(...countItems.map(i => i.value)) : 0;
const countSpark = countItems.length >= 2
? buildSparklineSvg('spark-count', countItems, 'var(--accent)', `${countMin}–${countMax}`)
: '';
const fuelMonths = recentMonths.filter(m => m.weightedFuel !== null && cFuel(m.weightedFuel) !== null);
const fuelItems = fuelMonths.map(m => ({
label: fmtMo(m),
value: cFuel(m.weightedFuel),
formatted: `${cFuelStr(m.weightedFuel)} ${fShort}`
}));
const fuelMin = fuelItems.length ? Math.min(...fuelItems.map(i => i.value)) : 0;
const fuelMax = fuelItems.length ? Math.max(...fuelItems.map(i => i.value)) : 0;
const fuelSpark = fuelItems.length >= 2
? buildSparklineSvg('spark-fuel', fuelItems, fuelCol, `${fuelMin.toFixed(1)}–${fuelMax.toFixed(1)}`)
: '';
const distItems = recentMonths.map(m => {
const d = Math.round(cDist(m.dist));
return {
label: fmtMo(m),
value: d,
formatted: `${d} ${dLbl}`
};
});
const distMin = distItems.length ? Math.min(...distItems.map(i => i.value)) : 0;
const distMax = distItems.length ? Math.max(...distItems.map(i => i.value)) : 0;
const distSpark = distItems.length >= 2
? buildSparklineSvg('spark-dist', distItems, 'var(--blu)', `${distMin}–${distMax} ${dLbl}`)
: '';
const timeItems = recentMonths.map(m => {
const hrs = m.driveMs / 3600000;
return {
label: fmtMo(m),
value: Number(hrs.toFixed(1)),
formatted: `${hrs.toFixed(1)} h`
};
});
const timeMin = timeItems.length ? Math.min(...timeItems.map(i => i.value)) : 0;
const timeMax = timeItems.length ? Math.max(...timeItems.map(i => i.value)) : 0;
const timeSpark = timeItems.length >= 2
? buildSparklineSvg('spark-time', timeItems, 'var(--tx2)', `${timeMin.toFixed(0)}–${timeMax.toFixed(0)} h`)
: '';
const sp = stats.shortTripSplit || {
lt3: { count: 0, weightedFuel: null, pctTrips: 0 },
ge3: { count: 0, weightedFuel: null, pctTrips: 0 }
};
const ge3Str = sp.ge3.weightedFuel !== null ? `${cFuelStr(sp.ge3.weightedFuel)} ${fShort}` : '—';
const lt3Str = sp.lt3.weightedFuel !== null ? `${cFuelStr(sp.lt3.weightedFuel)} ${fShort}` : '—';
const lt3Pct = Math.round(sp.lt3.pctTrips || 0);
const shortThrLbl = u.distUnit === 'mi' ? '1.9 mi' : '3 km';
const shortSplitHtml = `<div class="kpi-short-split">
<div class="kpi-short-row"><span>≥ ${shortThrLbl}:</span><strong class="short-good">${escapeHtml(ge3Str)}</strong></div>
<div class="kpi-short-row"><span>&lt; ${shortThrLbl}:</span><strong class="short-warn">${escapeHtml(lt3Str)} (${lt3Pct}%)</strong></div>
</div>`;
const weekendCount = (stats.dow && stats.dow[0] ? stats.dow[0].count : 0) + (stats.dow && stats.dow[6] ? stats.dow[6].count : 0);
const weekdayCount = Math.max(0, stats.count - weekendCount);
const weekdayPct = stats.count > 0 ? Math.round((weekdayCount / stats.count) * 100) : 0;
const weekendPct = Math.max(0, 100 - weekdayPct);
const tripsSplitHtml = `<div class="kpi-short-split">
<div class="kpi-short-row"><span>${lang === 'pl' ? 'Pn–Pt:' : 'Mon–Fri:'}</span><strong>${weekdayCount} (${weekdayPct}%)</strong></div>
<div class="kpi-short-row"><span>${lang === 'pl' ? 'Weekend:' : 'Weekend:'}</span><strong>${weekendCount} (${weekendPct}%)</strong></div>
</div>`;
const medianDistVal = typeof stats.medianDist === 'number' ? cDist(stats.medianDist) : 0;
const longDistPct = Math.round(stats.longGe50DistPct || 0);
const longThrLbl = u.distUnit === 'mi' ? '31 mi' : '50 km';
const distSplitHtml = `<div class="kpi-short-split">
<div class="kpi-short-row"><span>${lang === 'pl' ? 'Mediana:' : 'Median:'}</span><strong>${medianDistVal.toFixed(1)} ${dLbl}</strong></div>
<div class="kpi-short-row"><span>${lang === 'pl' ? `Trasy ≥ ${longThrLbl}:` : `Trips ≥ ${longThrLbl}:`}</span><strong>${longDistPct}% ${dLbl}</strong></div>
</div>`;
const avgSpeedVal = typeof stats.weightedSpeed === 'number' ? cSpd(stats.weightedSpeed) : 0;
const equivDays = stats.totalDriveMs / 86400000;
const timeSplitHtml = `<div class="kpi-short-split">
<div class="kpi-short-row"><span>${lang === 'pl' ? 'Prędkość:' : 'Avg speed:'}</span><strong>${avgSpeedVal.toFixed(1)} ${sLbl}</strong></div>
<div class="kpi-short-row"><span>${lang === 'pl' ? 'Za kółkiem:' : 'Behind wheel:'}</span><strong>${equivDays.toFixed(1)} ${lang === 'pl' ? 'dób' : 'days'}</strong></div>
</div>`;
const activeRatioPct = stats.spanDays > 0 ? Math.min(100, Math.round((stats.activeDaysCount / stats.spanDays) * 100)) : 0;
const distPerActiveDay = stats.activeDaysCount > 0 ? cDist(stats.totalDist / stats.activeDaysCount) : 0;
const bestStreak = stats.records ? stats.records.bestStreak : 0;
const spanSplitHtml = `<div class="kpi-short-split">
<div class="kpi-short-row"><span>${lang === 'pl' ? 'Aktywność:' : 'Active rate:'}</span><strong class="short-good">${activeRatioPct}% ${lang === 'pl' ? 'dni' : 'days'}</strong></div>
<div class="kpi-short-row"><span>${lang === 'pl' ? 'Najdł. passa:' : 'Best streak:'}</span><strong>${bestStreak} ${lang === 'pl' ? 'dni' : 'days'}</strong></div>
</div>`;
const spanMeterHtml = `<div class="kpi-meter-wrap">
<div class="kpi-meter-head">
<span>${lang === 'pl' ? 'Śr. w dzień jazdy' : 'Avg / active day'}</span>
<strong>${distPerActiveDay.toFixed(1)} ${dLbl}</strong>
</div>
<div class="kpi-meter-track" aria-hidden="true">
<div class="kpi-meter-fill" style="width:${activeRatioPct}%"></div>
</div>
<div class="kpi-meter-axis">
<span>0%</span>
<span>${stats.activeDaysCount} / ${stats.spanDays}</span>
<span>100%</span>
</div>
</div>`;
const estCost = NS.utils.estimateFuelCost(stats.totalLiters, u);
const estCostStr = estCost !== null ? ` · ≈ ${NS.utils.formatCurrency(estCost, u.currency, lang)}` : '';
const corrPct = stats.fuelCorrectionFactor && Math.abs(stats.fuelCorrectionFactor - 1) >= 0.0005
? (stats.fuelCorrectionFactor - 1) * 100
: 0;
const corrStr = corrPct !== 0
? ` · ${lang === 'pl' ? 'skalibrowano' : 'calibrated'} ${corrPct >= 0 ? '+' : ''}${corrPct.toFixed(1)}%`
: '';
const fMinDisp = u.fuelUnit === 'l100' ? cFuelStr(stats.minFuel) : cFuelStr(stats.maxFuel);
const fMaxDisp = u.fuelUnit === 'l100' ? cFuelStr(stats.maxFuel) : cFuelStr(stats.minFuel);
const fRangeSub = u.fuelUnit === 'l100'
? `min ${fMinDisp} · max ${fMaxDisp}`
: `best ${fMaxDisp} · low ${fMinDisp}`;
const kpis = [
{
label: t('kpiTrips'),
value: String(stats.count),
unit: NS.utils.pluralTrips(stats.count, lang),
sub: `${lang === 'pl' ? 'śr.' : 'avg'} ${perWeek} / ${lang === 'pl' ? 'tydz.' : 'week'}`,
detail: tripsSplitHtml,
spark: countSpark
},
{
label: t('kpiFuelWeighted'),
value: cFuelStr(stats.weightedFuel),
unit: fLbl,
sub: `${cVol(stats.totalLiters).toFixed(1)} ${vLbl}${estCostStr}${corrStr} · ${fRangeSub}${thr ? ' (' + thr + ')' : ''}`,
gauge: fuelGaugePct,
gaugeColor: fuelCol,
shortSplit: shortSplitHtml,
spark: fuelSpark
},
{
label: t('kpiAvgDist'),
value: cDist(stats.avgDist).toFixed(1),
unit: lang === 'pl' ? `${dLbl} / przejazd` : `${dLbl} / trip`,
sub: `max ${cDist(stats.maxDist).toFixed(1)} ${dLbl}`,
detail: distSplitHtml,
spark: distSpark
},
{
label: t('kpiTime'),
value: formatDuration(stats.totalDriveMs),
unit: lang === 'pl' ? 'aktywnej jazdy' : 'driving time',
sub: `${lang === 'pl' ? 'śr.' : 'avg'} ${formatDuration(stats.totalDriveMs / stats.count)}`,
detail: timeSplitHtml,
spark: timeSpark
},
{
label: t('kpiSpan'),
value: String(stats.spanDays),
unit: lang === 'pl' ? 'dni' : 'days',
sub: `${stats.activeDaysCount} ${lang === 'pl' ? 'dni z jazdą' : 'active days'}`,
detail: spanSplitHtml,
spark: spanMeterHtml
}
];
const kgridEl = document.getElementById('kgrid');
kgridEl.innerHTML = kpis.map(k => {
if (k.gauge !== undefined) {
const arcScaleLbl = u.fuelUnit === 'mpg_uk' ? '31–94 MPG' : (u.fuelUnit === 'mpg_us' ? '26–78 MPG' : '3–9 L');
return `<div class="kcard kcard-fuel">
<div class="kpi-arc-wrap">
${buildFuelArcSvg(escapeHtml(k.value), k.gauge, k.gaugeColor, arcScaleLbl)}
<div style="min-width:0;flex:1">
<div class="klbl">${escapeHtml(k.label)}</div>
<div class="kunit">${escapeHtml(k.unit)}</div>
</div>
</div>
${k.shortSplit || ''}
${k.spark || ''}
<div class="ksub">${escapeHtml(k.sub)}</div>
</div>`;
}
const valStr = String(k.value || '');
const valCls = valStr.length >= 10 ? 'kval kval-tight' : (valStr.length >= 7 ? 'kval kval-compact' : 'kval');
return `<div class="kcard">
<div class="klbl">${escapeHtml(k.label)}</div>
<div class="${valCls}">${escapeHtml(valStr)}</div>
<div class="kunit">${escapeHtml(k.unit)}</div>
${k.detail || ''}
${k.spark || ''}
<div class="ksub">${escapeHtml(k.sub)}</div>
</div>`;
}).join('');
bindSparklineInteractions(kgridEl);
let evStrip = document.getElementById('ev-strip');
if (stats.hasElectric || (stats.odometerMin !== null && stats.odometerMax !== null)) {
if (!evStrip) {
evStrip = document.createElement('div');
evStrip.id = 'ev-strip';
evStrip.className = 'ev-strip';
kgridEl.insertAdjacentElement('afterend', evStrip);
}
const brandLabel = stats.brands && stats.brands.includes('volvo')
? (stats.hasElectric ? 'Volvo Cars · PHEV / EV' : 'Volvo Cars')
: (stats.hasElectric ? (lang === 'pl' ? 'Napęd PHEV / EV' : 'PHEV / EV Drive') : '');
const fmtOdo = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'pl' ? ' ' : ',');
const items = [];
if (brandLabel) {
items.push(`<div class="ev-strip-item"><span class="ev-strip-lbl">${lang === 'pl' ? 'Format' : 'Format'}</span><strong class="ev-strip-val ev-badge">${escapeHtml(brandLabel)}</strong></div>`);
}
if (stats.hasElectric) {
const kwhEcon = NS.utils.convertEnergyEcon(stats.weightedKwh, u.distUnit);
const kwhLbl = NS.utils.energyEconUnitLabel(u.distUnit);
items.push(`<div class="ev-strip-item"><span class="ev-strip-lbl">${lang === 'pl' ? 'Energia ważona' : 'Weighted energy'}</span><strong class="ev-strip-val">${kwhEcon !== null ? kwhEcon.toFixed(2) : '–'} <small>${kwhLbl}</small></strong></div>`);
items.push(`<div class="ev-strip-item"><span class="ev-strip-lbl">${lang === 'pl' ? 'Łącznie z baterii' : 'Total battery'}</span><strong class="ev-strip-val">${stats.totalKwh.toFixed(1)} <small>kWh</small></strong></div>`);
if (stats.evOnlyTrips > 0) {
items.push(`<div class="ev-strip-item"><span class="ev-strip-lbl">${lang === 'pl' ? 'Czyste EV (0 l)' : 'Pure EV (0 L)'}</span><strong class="ev-strip-val">${stats.evOnlyTrips}</strong></div>`);
}
}
if (stats.odometerMin !== null && stats.odometerMax !== null) {
items.push(`<div class="ev-strip-item"><span class="ev-strip-lbl">${lang === 'pl' ? 'Licznik' : 'Odometer'}</span><strong class="ev-strip-val">${fmtOdo(cDist(stats.odometerMin))} → ${fmtOdo(cDist(stats.odometerMax))} <small>${dLbl}</small></strong></div>`);
}
evStrip.innerHTML = items.join('');
evStrip.style.display = 'flex';
} else if (evStrip) {
evStrip.style.display = 'none';
}
}
function renderMonthlySection(stats, lang) {
const { t } = NS.i18n;
const { escapeHtml } = NS.utils;
const { renderBarList, fuelColor } = NS.ui;
const u = NS.utils.getUnits();
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
const vLbl = NS.utils.volUnitShort(u.fuelUnit);
const fDec = u.fuelUnit === 'l100' ? 2 : 1;
const cDist = km => NS.utils.convertDist(km, u.distUnit);
const cFuel = l100 => NS.utils.convertFuelEcon(l100, u.fuelUnit);
const cFuelStr = (l100, dec) => NS.utils.convertFuelEconNum(l100, dec !== undefined ? dec : fDec, u.fuelUnit);
const cVol = l => NS.utils.convertVolume(l, u.fuelUnit);
const metric = viewState.monthlyMetric;
syncSegButtons('ov-month-seg', metric);
const axisY = document.getElementById('mbars-axis-y');
if (axisY) {
axisY.textContent = metric === 'fuel' ? fShort : metric === 'count' ? t('segTrips') : dLbl;
}
const monthsLoc = NS.i18n.DICT[lang].months;
const valOf = m => {
if (metric === 'fuel') return cFuel(m.weightedFuel) || 0;
if (metric === 'count') return m.count;
return cDist(m.dist);
};
const maxVal = Math.max(1, ...stats.monthly.map(valOf));
const compactBars = stats.monthly.length > 12;
const fmtBarVal = val => {
if (metric === 'fuel') {
const cv = cFuel(val);
return cv !== null ? cv.toFixed(1) : '–';
}
const r = Math.round(val);
if (r >= 10000) return `${(r / 1000).toFixed(1).replace(/\.0$/, '')}k`;
if (compactBars && r >= 1000) return `${(r / 1000).toFixed(1).replace(/\.0$/, '')}k`;
return String(r);
};
let peakIdx = -1;
let peakVal = -1;
stats.monthly.forEach((m, idx) => {
const v = valOf(m);
if (v > peakVal) { peakVal = v; peakIdx = idx; }
});
const mbarsEl = document.getElementById('mbars');
const mbarsOuter = mbarsEl ? mbarsEl.parentElement : null;
if (mbarsOuter) {
const oldThr = mbarsOuter.querySelector('.mbars-threshold');
if (oldThr) oldThr.remove();
const avgDisp = cFuel(stats.weightedFuel);
if (metric === 'fuel' && avgDisp !== null && avgDisp > 0 && maxVal > 0) {
const thrPct = Math.max(5, Math.min(95, (avgDisp / maxVal) * 100));
const thrDiv = document.createElement('div');
thrDiv.className = 'mbars-threshold';
thrDiv.style.bottom = `calc(28px + ${thrPct.toFixed(1)}% * 0.78)`;
thrDiv.innerHTML = `<span class="mbars-threshold-lbl">${lang === 'pl' ? 'śr.' : 'avg'} ${avgDisp.toFixed(fDec)}</span>`;
mbarsOuter.appendChild(thrDiv);
}
}
mbarsEl.innerHTML = stats.monthly.map((m, idx) => {
const val = valOf(m);
const pct = (val / maxVal) * 100;
const valStr = metric === 'fuel'
? fmtBarVal(m.weightedFuel)
: fmtBarVal(val);
const mName = monthsLoc[m.month];
const yrShort = String(m.year).slice(2);
const isPeak = idx === peakIdx && val > 0;
const barBg = metric === 'fuel'
? (m.weightedFuel !== null ? fuelColor(m.weightedFuel) : 'var(--mu)')
: metric === 'count'
? 'var(--blu)'
: 'var(--accent)';
const ttVal = metric === 'fuel'
? `${m.weightedFuel !== null ? cFuelStr(m.weightedFuel) : '–'} ${fLbl}`
: metric === 'count'
? `${m.count} ${NS.utils.pluralTrips(m.count, lang)}`
: `${Math.round(cDist(m.dist))} ${dLbl}`;
const wfStr = m.weightedFuel !== null ? `${cFuelStr(m.weightedFuel)} ${fShort}` : '–';
const ttSub = metric === 'fuel'
? `${Math.round(cDist(m.dist))} ${dLbl} · ${cVol(m.liters).toFixed(1)} ${vLbl} · ${m.count} ${NS.utils.pluralTrips(m.count, lang)}`
: `${m.count} ${NS.utils.pluralTrips(m.count, lang)} · ${Math.round(cDist(m.dist))} ${dLbl} · ${wfStr}`;
const labelHtml = pct > 35
? `<div class="mbv" style="top:auto;bottom:4px;color:var(--accent-ink);font-weight:600">${valStr}</div>`
: `<div class="mbv">${valStr}</div>`;
return `<div class="mc${isPeak ? ' is-peak' : ''}"
data-tt-title="${escapeHtml(mName + ' ' + m.year)}"
data-tt-val="${escapeHtml(ttVal)}"
data-tt-sub="${escapeHtml(ttSub)}">
<div class="mw"><div class="mb" style="height:${pct.toFixed(1)}%;background:${barBg}">${labelHtml}</div></div>
<div class="ml">${escapeHtml(mName)}<br>${yrShort}</div>
</div>`;
}).join('');
renderBarList(
document.getElementById('mbars-h'),
stats.monthly.map(m => {
const val = valOf(m);
const col = metric === 'fuel' ? fuelColor(m.weightedFuel) : metric === 'count' ? 'var(--gold)' : 'var(--accent)';
const disp = metric === 'fuel'
? `${m.weightedFuel !== null ? cFuelStr(m.weightedFuel) : '–'} ${fShort} (${Math.round(cDist(m.dist))} ${dLbl})`
: metric === 'count'
? `${m.count} ${NS.utils.pluralTrips(m.count, lang)} (${Math.round(cDist(m.dist))} ${dLbl})`
: `${Math.round(cDist(m.dist))} ${dLbl} (${m.weightedFuel ? cFuelStr(m.weightedFuel) : '–'} ${fShort})`;
return {
label: `${monthsLoc[m.month]} '${String(m.year).slice(2)}`,
value: val,
displayValue: disp,
color: col
};
}),
'var(--accent)',
maxVal
);
}
function renderSeasonBox(title, icon, season, lang, fuelColor) {
const { escapeHtml } = NS.utils;
const { t } = NS.i18n;
const u = NS.utils.getUnits();
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
const fDec = u.fuelUnit === 'l100' ? 2 : 1;
const hasData = season.count > 0;
const hasFuel = season.fuelDist > 0;
const fuelStr = hasFuel ? NS.utils.convertFuelEconNum(season.weightedFuel, fDec, u.fuelUnit) : '—';
const col = hasFuel ? fuelColor(season.weightedFuel) : 'var(--mu)';
const shortThr = u.distUnit === 'mi' ? '3 mi' : '5 km';
const meta = hasData
? `${Math.round(NS.utils.convertDist(season.dist, u.distUnit))} ${dLbl} · ${season.count} ${NS.utils.pluralTrips(season.count, lang)}<br>${lang === 'pl' ? 'śr. trasa' : 'avg'} ${NS.utils.convertDist(season.avgDist, u.distUnit).toFixed(1)} ${dLbl} · ${season.shortPct.toFixed(0)}% &lt;${shortThr}`
: t('noMatches');
return `<div class="season-box">
<div class="season-head"><span>${escapeHtml(title)}</span><span>${icon}</span></div>
<div class="season-fuel" style="color:${col}">${fuelStr} <span style="font-size:12px;color:var(--mu);font-family:var(--font-mono)">${fShort}</span></div>
<div class="season-meta">${meta}</div>
</div>`;
}
function renderFuelAndSeasons(stats, lang) {
const { t } = NS.i18n;
const { escapeHtml } = NS.utils;
const { fuelColor } = NS.ui;
const u = NS.utils.getUnits();
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const cDist = km => Math.round(NS.utils.convertDist(km, u.distUnit));
const ecoLbl = u.fuelUnit === 'mpg_uk' ? 'Eco (>51 MPG)' : u.fuelUnit === 'mpg_us' ? 'Eco (>43 MPG)' : t('fuelEcoLbl');
const midLbl = u.fuelUnit === 'mpg_uk' ? '35–51 MPG' : u.fuelUnit === 'mpg_us' ? '29–43 MPG' : t('fuelMidLbl');
const highLbl = u.fuelUnit === 'mpg_uk' ? '<35 MPG' : u.fuelUnit === 'mpg_us' ? '<29 MPG' : t('fuelHighLbl');
const ft = stats.fuelTiers;
const distTot = Math.max(0.01, ft.iceDist || 0);
const useDist = ft.iceDist > 0;
const ecoPct = useDist ? (ft.ecoDist / distTot) * 100 : 0;
const midPct = useDist ? (ft.midDist / distTot) * 100 : 0;
const highPct = useDist ? (ft.highDist / distTot) * 100 : 0;
document.getElementById('fgrid').innerHTML = `
<div class="fsplit" style="margin-top:0;padding-top:0;border-top:none">
<div class="fsplit-bar">
<div class="fsplit-seg" style="width:${ecoPct.toFixed(1)}%;background:var(--grn)"
data-tt-title="${escapeHtml(ecoLbl)}" data-tt-val="${ecoPct.toFixed(1)}% ${dLbl}" data-tt-sub="${cDist(ft.ecoDist)} ${dLbl} · ${ft.eco} ${escapeHtml(NS.utils.pluralTrips(ft.eco, lang))}"></div>
<div class="fsplit-seg" style="width:${midPct.toFixed(1)}%;background:var(--ylw)"
data-tt-title="${escapeHtml(midLbl)}" data-tt-val="${midPct.toFixed(1)}% ${dLbl}" data-tt-sub="${cDist(ft.midDist)} ${dLbl} · ${ft.mid} ${escapeHtml(NS.utils.pluralTrips(ft.mid, lang))}"></div>
<div class="fsplit-seg" style="width:${highPct.toFixed(1)}%;background:var(--red)"
data-tt-title="${escapeHtml(highLbl)}" data-tt-val="${highPct.toFixed(1)}% ${dLbl}" data-tt-sub="${cDist(ft.highDist)} ${dLbl} · ${ft.high} ${escapeHtml(NS.utils.pluralTrips(ft.high, lang))}"></div>
</div>
<div class="fsplit-legend">
<div class="fsplit-item">
<div class="fsplit-n" style="color:var(--grn)">${ecoPct.toFixed(0)}% <span style="font-size:10px;color:var(--mu)">(${ft.eco})</span></div>
<div class="fsplit-l">${escapeHtml(ecoLbl)} · ${cDist(ft.ecoDist)} ${dLbl}</div>
</div>
<div class="fsplit-item">
<div class="fsplit-n" style="color:var(--ylw)">${midPct.toFixed(0)}% <span style="font-size:10px;color:var(--mu)">(${ft.mid})</span></div>
<div class="fsplit-l">${escapeHtml(midLbl)} · ${cDist(ft.midDist)} ${dLbl}</div>
</div>
<div class="fsplit-item">
<div class="fsplit-n" style="color:var(--red)">${highPct.toFixed(0)}% <span style="font-size:10px;color:var(--mu)">(${ft.high})</span></div>
<div class="fsplit-l">${escapeHtml(highLbl)} · ${cDist(ft.highDist)} ${dLbl}</div>
</div>
</div>
</div>
<div class="season-grid" style="grid-column:1/-1;margin-top:12px;padding-top:12px;border-top:1px dashed var(--brd)">
${renderSeasonBox(t('seasonWarm'), `<span style="color:var(--accent)">${NS.ui.ICONS.sun}</span>`, stats.seasonal.warm, lang, fuelColor)}
${renderSeasonBox(t('seasonCold'), `<span style="color:var(--blu)">${NS.ui.ICONS.snowflake}</span>`, stats.seasonal.cold, lang, fuelColor)}
</div>`;
}
function renderHoursAndDow(stats, lang) {
const { t } = NS.i18n;
const { escapeHtml } = NS.utils;
const u = NS.utils.getUnits();
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const cDist = km => NS.utils.convertDist(km, u.distUnit);
const metric = viewState.activityMetric;
syncSegButtons('ov-act-seg', metric);
const axisLabel = metric === 'dist' ? dLbl : t('segTrips');
const hAxis = document.getElementById('hbars-axis-y');
const dAxis = document.getElementById('dbars-axis-y');
if (hAxis) hAxis.textContent = axisLabel;
if (dAxis) dAxis.textContent = axisLabel;
const valOf = rec => (metric === 'dist' ? cDist(rec.dist) : rec.count);
const fmtTop = rec => {
const v = valOf(rec);
if (!v) return '';
return metric === 'dist' ? String(Math.round(v)) : String(v);
};
const maxH = Math.max(1, ...stats.hours.map(valOf));
document.getElementById('hbars').innerHTML = stats.hours.map(h => {
const v = valOf(h);
const barH = v > 0 ? Math.max(4, Math.round((v / maxH) * 110)) : 0;
const hrLbl = String(h.hour).padStart(2, '0');
const ttVal = metric === 'dist' ? `${Math.round(cDist(h.dist))} ${dLbl}` : `${h.count} ${NS.utils.pluralTrips(h.count, lang)}`;
const ttSub = metric === 'dist' ? `${h.count} ${NS.utils.pluralTrips(h.count, lang)}` : `${cDist(h.dist).toFixed(0)} ${dLbl}`;
return `<div class="wc"
data-tt-title="${hrLbl}:00 – ${hrLbl}:59"
data-tt-val="${escapeHtml(ttVal)}"
data-tt-sub="${escapeHtml(ttSub)}">
<div class="wv">${fmtTop(h)}</div>
<div class="wb" style="height:${barH}px;background:var(--accent)"></div>
<div class="wl">${h.hour}</div>
</div>`;
}).join('');
const dowOrder = [1, 2, 3, 4, 5, 6, 0];
const maxD = Math.max(1, ...stats.dow.map(valOf));
const daysShort = NS.i18n.DICT[lang].daysShort;
const daysFull = NS.i18n.DICT[lang].daysFull;
document.getElementById('dbars').innerHTML = dowOrder.map(d => {
const rec = stats.dow[d];
const v = valOf(rec);
const barH = v > 0 ? Math.max(4, Math.round((v / maxD) * 110)) : 0;
const ttVal = metric === 'dist' ? `${Math.round(cDist(rec.dist))} ${dLbl}` : `${rec.count} ${NS.utils.pluralTrips(rec.count, lang)}`;
const ttSub = metric === 'dist' ? `${rec.count} ${NS.utils.pluralTrips(rec.count, lang)}` : `${cDist(rec.dist).toFixed(0)} ${dLbl}`;
return `<div class="wc"
data-tt-title="${escapeHtml(daysFull[d])}"
data-tt-val="${escapeHtml(ttVal)}"
data-tt-sub="${escapeHtml(ttSub)}">
<div class="wv">${fmtTop(rec) || '0'}</div>
<div class="wb" style="height:${barH}px;background:var(--accent)"></div>
<div class="wl">${escapeHtml(daysShort[d])}</div>
</div>`;
}).join('');
}
let lastCorridors = [];
function openCorridor(idx) {
const c = lastCorridors[Number(idx)];
if (!c || !NS.app || typeof NS.app.openCorridorInTrips !== 'function') return;
NS.app.openCorridorInTrips(c.labelA, c.labelB, Boolean(c.isLoop));
}
function formatCorridorDir(kind, dir, fuelColor, lang) {
if (!dir || !dir.count) return '';
const u = NS.utils.getUnits();
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
const fDec = u.fuelUnit === 'l100' ? 2 : 1;
const fCol = dir.weightedFuel !== null ? fuelColor(dir.weightedFuel) : 'var(--mu)';
const fStr = dir.weightedFuel !== null ? `<strong class="corridor-fuel" style="color:${fCol}">${NS.utils.convertFuelEconNum(dir.weightedFuel, fDec, u.fuelUnit)}&nbsp;${fShort}</strong>` : '–';
const avgD = NS.utils.convertDist(dir.avgDist, u.distUnit);
if (kind === 'loop') {
const lbl = lang === 'pl' ? 'Śr. trasa' : 'Avg trip';
return `<span class="corridor-dir"><span>↻ ${lbl}: ${avgD.toFixed(1)}&nbsp;${dLbl}</span>${fStr}</span>`;
}
const arrow = kind === 'ab' ? '→' : '←';
const dirLbl = kind === 'ab'
? (lang === 'pl' ? 'Tam' : 'Out')
: (lang === 'pl' ? 'Powrót' : 'Back');
return `<span class="corridor-dir"><span>${arrow} ${dirLbl} (${dir.count}): ${avgD.toFixed(1)}&nbsp;${dLbl}</span>${fStr}</span>`;
}
function renderCorridors(stats, lang) {
const box = document.getElementById('corridors-box');
if (!box) return;
const { escapeHtml } = NS.utils;
const { fuelColor } = NS.ui;
const u = NS.utils.getUnits();
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
const fDec = u.fuelUnit === 'l100' ? 2 : 1;
const list = (stats.corridors || []).slice(0, 6);
lastCorridors = list;
if (!list.length) {
box.innerHTML = `<div class="empty-state">${escapeHtml(NS.i18n.t('noMatches'))}</div>`;
return;
}
const fmtDist = n => Math.round(NS.utils.convertDist(n, u.distUnit)).toLocaleString(lang === 'pl' ? 'pl-PL' : 'en-US').replace(/\s/g, '\u00A0');
const clickHint = lang === 'pl' ? 'Pokaż przejazdy tej trasy' : 'Show trips on this route';
box.innerHTML = list.map((c, idx) => {
const localSuffix = lang === 'pl' ? ' (w mieście)' : ' (local)';
const title = c.isLoop ? `${c.labelA}${localSuffix}` : `${c.labelA} ↔ ${c.labelB}`;
const fCol = c.weightedFuel !== null ? fuelColor(c.weightedFuel) : 'var(--mu)';
const fStr = c.weightedFuel !== null ? `<strong class="corridor-fuel" style="color:${fCol}">${NS.utils.convertFuelEconNum(c.weightedFuel, fDec, u.fuelUnit)}&nbsp;${fShort}</strong>` : '–';
const tripsWord = NS.utils.pluralTrips(c.totalCount, lang);
const dirsHtml = c.isLoop
? formatCorridorDir('loop', c.ab, fuelColor, lang)
: formatCorridorDir('ab', c.ab, fuelColor, lang) + formatCorridorDir('ba', c.ba, fuelColor, lang);
return `<button type="button" class="corridor-item corridor-clickable" data-idx="${idx}" data-onclick="MyAutoStats.views.overview.openCorridor(this.dataset.idx)" title="${escapeHtml(clickHint)}">
<div class="corridor-top">
<div class="corridor-head-row">
<span class="corridor-name">${escapeHtml(title)}</span>
<span class="corridor-arrow" aria-hidden="true">→</span>
</div>
<div class="corridor-total"><span>${c.totalCount}&nbsp;${escapeHtml(tripsWord)}</span><span class="corridor-sep">·</span><span>${fmtDist(c.totalDist)}&nbsp;${dLbl}</span><span class="corridor-sep">·</span>${fStr}</div>
</div>
<div class="corridor-dirs">${dirsHtml}</div>
</button>`;
}).join('');
}
function buildSupportCopy(stats, lang, options) {
const isEn = lang === 'en';
const isDemo = Boolean(options && options.isDemo);
const u = (options && options.units) || (NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km', currency: 'PLN' });
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const vLbl = NS.utils.volUnitShort(u.fuelUnit);
const fmtInt = n => Math.round(n).toLocaleString(isEn ? 'en-US' : 'pl-PL').replace(/\s/g, '\u00A0');
const distStr = fmtInt(NS.utils.convertDist(stats.totalDist || 0, u.distUnit));
const count = stats.count || 0;
const tripsStr = `${fmtInt(count)}\u00A0${NS.utils.pluralTrips(count, lang)}`;
const hasFuel = (stats.totalLiters || 0) > 0;
const volStr = hasFuel ? fmtInt(NS.utils.convertVolume(stats.totalLiters, u.fuelUnit)) : '';
const { t } = NS.i18n;
if (isDemo) {
return {
isPersonal: false,
badge: t('supportBadge'),
title: isEn
? `Demo preview (${distStr}\u00A0${dLbl}, ${tripsStr}) — try your CSV or support the project`
: `Podgląd demo (${distStr}\u00A0${dLbl}, ${tripsStr}) — wgraj swój CSV lub wesprzyj projekt`,
sub: t('supportSub'),
supportTxt: t('btnSupportFull')
};
}
if (isEn) {
return {
isPersonal: true,
badge: 'Your data is ready',
title: hasFuel
? `We crunched ${distStr}\u00A0${dLbl} and ${tripsStr} (${volStr}\u00A0${vLbl}) — buy a coffee`
: `We crunched ${distStr}\u00A0${dLbl} and ${tripsStr} — support free development`,
sub: 'Zero accounts, zero paywalls, and zero CSV uploads — everything stayed in your browser. If these numbers helped, a coffee on buycoffee.to helps keep MyAutoStats free.',
supportTxt: 'Buy a coffee on buycoffee.to'
};
}
return {
isPersonal: true,
badge: 'Twoje dane gotowe',
title: hasFuel
? `Policzyliśmy Ci ${distStr}\u00A0${dLbl} i ${tripsStr} (${volStr}\u00A0${vLbl}) — postaw kawę`
: `Policzyliśmy Ci ${distStr}\u00A0${dLbl} i ${tripsStr} — wesprzyj darmowy rozwój`,
sub: 'Zero kont, zero paywalla i zero wysyłania CSV na serwer — wszystko zostało w Twojej przeglądarce. Jeśli podsumowanie pomogło, postaw kawę na buycoffee.to lub porównaj OC/AC w Mubi (link polecający).',
supportTxt: 'Postaw kawę na buycoffee.to'
};
}
function updateSupportCta(stats, lang, options) {
const supportEl = document.getElementById('ov-support-slot');
if (!supportEl) return;
const copy = buildSupportCopy(stats, lang, options);
const setTxt = (id, val) => {
const el = document.getElementById(id);
if (el && el.textContent !== val) el.textContent = val;
};
setTxt('i-support-badge', copy.badge);
setTxt('i-support-title', copy.title);
setTxt('i-support-sub', copy.sub);
setTxt('i-support-btn-txt', copy.supportTxt);
supportEl.classList.toggle('is-personal', copy.isPersonal);
supportEl.style.display = 'flex';
}
function renderOverview(trips, stats, options) {
viewState.lastTrips = trips || [];
viewState.lastStats = stats || null;
viewState.lastOptions = options || {};
const { t, getLang } = NS.i18n;
const panel = document.getElementById('p-ov');
if (!panel) return;
const lang = getLang();
if (!trips.length || !stats.count) {
document.getElementById('odo-tiles').innerHTML = '<div class="odo-tile">0</div>';
document.getElementById('odo-caption').textContent = t('noMatches');
document.getElementById('kgrid').innerHTML = '';
document.getElementById('mbars').innerHTML = '';
document.getElementById('mbars-h').innerHTML = '';
document.getElementById('fgrid').innerHTML = '';
document.getElementById('hbars').innerHTML = '';
document.getElementById('dbars').innerHTML = '';
document.getElementById('corridors-box').innerHTML = '';
const supportEl = document.getElementById('ov-support-slot');
if (supportEl) supportEl.style.display = 'none';
return;
}
renderKpiGrid(stats, lang, options);
updateSupportCta(stats, lang, options);
renderMonthlySection(stats, lang);
renderFuelAndSeasons(stats, lang);
renderHoursAndDow(stats, lang);
renderCorridors(stats, lang);
if (NS.benchmarks && typeof NS.benchmarks.renderBenchmarkCard === 'function') {
NS.benchmarks.renderBenchmarkCard(stats, lang);
}
}
NS.views = NS.views || {};
NS.views.overview = {
renderOverview,
buildSupportCopy,
setMonthlyMetric,
setActivityMetric,
openCorridor
};
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
const state = {
sortBy: 'fromMs',
sortDir: 'desc',
onlyStitched: false,
page: 1,
pageSize: 50,
expandedIds: new Set(),
routeCardsShown: 8,
routeCityFilter: '',
routesCollapsed: false,
selectedRoute: null,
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
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
let lastTripsRef = [];
let lastStatsRef = null;
let lastOptionsRef = {};
let drillTrips = [];
let drillTitle = '';
let drillShown = 20;
let scatterScale = 'log';
let scatterMode = 'bars';
let scatterChartInst = null;
let scatterResizeBound = false;
const ECHARTS_CDN = 'https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js';
const ECHARTS_SRI = 'sha384-Mx5lkUEQPM1pOJCwFtUICyX45KNojXbkWdYhkKUKsbv391mavbfoAmONbzkgYPzR';
let echartsLoadState = 'idle';
function ensureEChartsLoaded() {
if (typeof root.echarts !== 'undefined' && root.echarts) {
echartsLoadState = 'loaded';
return;
}
if (echartsLoadState !== 'idle' || typeof document === 'undefined') return;
echartsLoadState = 'loading';
const s = document.createElement('script');
s.src = ECHARTS_CDN;
s.integrity = ECHARTS_SRI;
s.crossOrigin = 'anonymous';
s.async = true;
s.onload = () => {
echartsLoadState = 'loaded';
if (lastTripsRef && lastTripsRef.length) {
renderScatterPlot(lastTripsRef, lastStatsRef, lastOptionsRef.lang || NS.i18n.getLang());
}
};
s.onerror = () => {
echartsLoadState = 'error';
};
document.head.appendChild(s);
}
const SCATTER_CURVE_BINS = [
{ id: 'lt1', label: '< 1 km', min: 0, max: 1.0 },
{ id: '1_2', label: '1–2 km', min: 1.0, max: 2.0 },
{ id: '2_3', label: '2–3 km', min: 2.0, max: 3.0 },
{ id: '3_5', label: '3–5 km', min: 3.0, max: 5.0 },
{ id: '5_15', label: '5–15 km', min: 5.0, max: 15.0 },
{ id: '15_50', label: '15–50 km', min: 15.0, max: 50.0 },
{ id: 'gt50', label: '> 50 km', min: 50.0, max: 100000.0 }
];
function buildScatterDataset(trips) {
const valid = [];
for (let i = 0; i < trips.length; i++) {
const t = trips[i];
if (!t.hasFuel || !(t.dist > 0) || !(t.fuel > 0)) continue;
valid.push(t);
}
const bands = [];
for (let bIdx = 0; bIdx < SCATTER_CURVE_BINS.length; bIdx++) {
const bin = SCATTER_CURVE_BINS[bIdx];
let sumDist = 0;
let sumFuelDist = 0;
let sumLiters = 0;
let count = 0;
for (let i = 0; i < valid.length; i++) {
const t = valid[i];
if (t.dist >= bin.min && t.dist < bin.max) {
const fDist = t.fuelCoveredDist > 0 ? t.fuelCoveredDist : t.dist;
sumDist += t.dist;
sumFuelDist += fDist;
sumLiters += t.fuelLiters;
count++;
}
}
if (count > 0 && sumFuelDist > 0) {
const wFuel = Number(((sumLiters / sumFuelDist) * 100).toFixed(2));
bands.push({
binIdx: bIdx,
label: bin.label,
min: bin.min,
max: bin.max,
x: Number((sumDist / count).toFixed(2)),
wFuel,
count,
sumDist,
sumLiters
});
}
}
const scatterPts = valid.filter(t => t.dist >= 0.3 && t.fuel <= 18);
const dists = scatterPts.map(t => t.dist);
const maxDistRaw = dists.length ? Math.max(...dists) : 100;
const xMinLog = dists.length && Math.min(...dists) < 0.8 ? 0.5 : 1;
const milestones = [20, 50, 100, 200, 300, 500, 1000, 2000];
const xMaxLog = milestones.find(m => m >= maxDistRaw * 1.12) || Math.ceil(maxDistRaw * 1.15);
const maxBarFuel = bands.length ? Math.max(...bands.map(b => b.wFuel)) : 10;
const yMaxBars = Math.max(8, Math.ceil(maxBarFuel + 1.5));
return {
valid,
scatterPts,
bands,
xMinLog,
xMaxLog,
maxDistRaw,
yMaxBars
};
}
function renderBarsFallbackSvg(container, dataset, stats, lang) {
const { escapeHtml } = NS.utils;
const u = NS.utils.getUnits();
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
const vLbl = NS.utils.volUnitShort(u.fuelUnit);
const fDec = u.fuelUnit === 'l100' ? 2 : 1;
const cFuel = l100 => NS.utils.convertFuelEcon(l100, u.fuelUnit);
const W = 820;
const H = 330;
const padL = 46;
const padR = 20;
const padT = 32;
const padB = 52;
const plotW = W - padL - padR;
const plotH = H - padT - padB;
const bandVals = dataset.bands.map(b => cFuel(b.wFuel) || 0);
const rawMaxVal = bandVals.length ? Math.max(...bandVals) : 10;
const avgDisp = stats && stats.weightedFuel > 0 ? cFuel(stats.weightedFuel) : null;
const maxFuel = u.fuelUnit === 'l100'
? dataset.yMaxBars
: Math.max(40, Math.ceil(Math.max(rawMaxVal, avgDisp || 0) * 1.15 / 10) * 10);
const yOf = f => padT + (1 - Math.min(maxFuel, Math.max(0, f)) / maxFuel) * plotH;
const yStep = maxFuel > 40 ? 20 : (maxFuel > 12 ? (maxFuel > 20 ? 10 : 3) : 2);
const yTicks = [];
for (let y = 0; y <= maxFuel; y += yStep) yTicks.push(y);
const gridY = yTicks.map(v => {
const y = yOf(v).toFixed(1);
return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--brd)" stroke-dasharray="3 3" stroke-width="1"/>
<text x="${padL - 8}" y="${(Number(y) + 3).toFixed(1)}" text-anchor="end" fill="var(--mu)" font-family="var(--font-mono)" font-size="10">${v}</text>`;
}).join('');
const slotW = plotW / Math.max(1, dataset.bands.length);
const barW = Math.min(62, slotW * 0.56);
const barsHtml = dataset.bands.map((b, idx) => {
const cx = padL + slotW * idx + slotW / 2;
const dispFuel = cFuel(b.wFuel) || 0;
const topY = yOf(dispFuel);
const bh = Math.max(3, padT + plotH - topY);
const col = b.wFuel < 5.5 ? 'var(--grn)' : b.wFuel <= 8.0 ? 'var(--ylw)' : 'var(--accent)';
const cntLbl = `${b.count} ${NS.utils.pluralTrips(b.count, lang)}`;
const bLbl = NS.utils.formatRangeBucketLabel(b.label, u.distUnit);
const ttSub = `${cntLbl} · ${Math.round(NS.utils.convertDist(b.sumDist, u.distUnit))} ${dLbl} · ${NS.utils.convertVolume(b.sumLiters, u.fuelUnit).toFixed(1)} ${vLbl}`;
return `<g style="cursor:pointer" data-onclick="MyAutoStats.views.analytics.openDrillProfileBand(${b.binIdx})"
data-tt-title="${escapeHtml(bLbl)}" data-tt-val="${dispFuel.toFixed(fDec)} ${fLbl}" data-tt-sub="${escapeHtml(ttSub)}">
<rect x="${(cx - barW / 2).toFixed(1)}" y="${topY.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" fill="${col}"/>
<text x="${cx.toFixed(1)}" y="${(topY - 7).toFixed(1)}" text-anchor="middle" fill="var(--tx)" font-family="var(--font-mono)" font-size="11" font-weight="600">${dispFuel.toFixed(fDec)}</text>
<text x="${cx.toFixed(1)}" y="${H - 28}" text-anchor="middle" fill="var(--tx)" font-family="var(--font-mono)" font-size="10.5" font-weight="600">${escapeHtml(bLbl)}</text>
<text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="var(--mu)" font-family="var(--font-mono)" font-size="9.5">${escapeHtml(cntLbl)}</text>
</g>`;
}).join('');
const avgLine = avgDisp !== null && avgDisp > 0 && avgDisp <= maxFuel
? `<line x1="${padL}" y1="${yOf(avgDisp).toFixed(1)}" x2="${W - padR}" y2="${yOf(avgDisp).toFixed(1)}" stroke="var(--tx)" stroke-dasharray="5 4" stroke-width="1.4"/>
<text x="${W - padR - 4}" y="${(yOf(avgDisp) - 6).toFixed(1)}" text-anchor="end" fill="var(--tx)" font-family="var(--font-mono)" font-size="10" font-weight="600">${lang === 'pl' ? 'śr.' : 'avg'} ${avgDisp.toFixed(fDec)} ${fShort}</text>`
: '';
container.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:100%;display:block;overflow:visible">
${gridY}${barsHtml}${avgLine}
<text x="${padL}" y="16" text-anchor="start" fill="var(--mu)" font-family="var(--font-mono)" font-size="10">${fLbl}</text>
</svg>`;
}
function syncScatterControlsUI(lang) {
const modeSeg = document.getElementById('an-scatter-mode-seg');
if (modeSeg) {
modeSeg.querySelectorAll('.mini-seg-btn').forEach(btn => {
btn.classList.toggle('on', btn.dataset.mode === scatterMode);
});
}
const mb = document.getElementById('i-sc-m-bars');
const ms = document.getElementById('i-sc-m-scatter');
if (mb) mb.textContent = lang === 'pl' ? 'Słupki' : 'Bars';
if (ms) ms.textContent = lang === 'pl' ? 'Rozrzut' : 'Scatter';
const seg = document.getElementById('an-scatter-seg');
if (seg) {
seg.style.display = scatterMode === 'scatter' ? '' : 'none';
seg.querySelectorAll('.mini-seg-btn').forEach(btn => {
btn.classList.toggle('on', btn.dataset.scale === scatterScale);
});
}
}
function renderScatterPlot(trips, stats, lang, addrMode) {
const box = document.getElementById('scatter-chart');
const metaEl = document.getElementById('scatter-meta-count');
syncScatterControlsUI(lang);
if (!box) return;
const dataset = buildScatterDataset(trips || []);
if (metaEl) {
metaEl.textContent = scatterMode === 'bars'
? (lang === 'pl' ? 'Kliknij słupek, aby zobaczyć przejazdy z tego przedziału' : 'Click any bar to inspect trips in that range')
: (lang === 'pl' ? `${dataset.scatterPts.length} przejazdów na wykresie` : `${dataset.scatterPts.length} trips plotted`);
}
if (!dataset.bands.length) {
if (scatterChartInst) {
scatterChartInst.dispose();
scatterChartInst = null;
}
box.innerHTML = `<div class="empty-state">${NS.utils.escapeHtml(NS.i18n.t('noMatches'))}</div>`;
return;
}
if (typeof root.echarts === 'undefined' || !root.echarts) {
renderBarsFallbackSvg(box, dataset, stats, lang);
ensureEChartsLoaded();
return;
}
const styles = getComputedStyle(document.documentElement);
const colTx = (styles.getPropertyValue('--tx') || '#1C1917').trim();
const colMu = (styles.getPropertyValue('--mu') || '#57534E').trim();
const colBrd = (styles.getPropertyValue('--brd') || 'rgba(28,25,23,0.16)').trim();
const colAcc = (styles.getPropertyValue('--accent') || '#C84B28').trim();
const colGrn = (styles.getPropertyValue('--grn') || '#5F6E2A').trim();
const colYlw = (styles.getPropertyValue('--ylw') || '#9A6416').trim();
const colCard = (styles.getPropertyValue('--card') || '#EFEDE6').trim();
const fontMono = "'JetBrains Mono', ui-monospace, monospace";
const { escapeHtml, formatDate, placeLabel } = NS.utils;
if (!scatterChartInst || scatterChartInst.isDisposed()) {
box.innerHTML = '';
scatterChartInst = root.echarts.init(box, null, { renderer: 'canvas' });
scatterChartInst.on('click', params => {
if (params && params.data && typeof params.data.binIdx === 'number') {
openDrillProfileBand(params.data.binIdx);
}
});
}
if (!scatterResizeBound && typeof root.addEventListener === 'function') {
scatterResizeBound = true;
root.addEventListener('resize', () => {
if (scatterChartInst && !scatterChartInst.isDisposed()) scatterChartInst.resize();
});
}
const u = NS.utils.getUnits();
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const fLbl = NS.utils.fuelUnitLabel(u.fuelUnit);
const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
const vLbl = NS.utils.volUnitShort(u.fuelUnit);
const fDec = u.fuelUnit === 'l100' ? 2 : 1;
const cFuel = l100 => NS.utils.convertFuelEcon(l100, u.fuelUnit);
const avgVal = stats && stats.weightedFuel > 0 ? cFuel(stats.weightedFuel) : null;
if (scatterMode === 'bars') {
const xLabels = dataset.bands.map(b => `${NS.utils.formatRangeBucketLabel(b.label, u.distUnit)}\n${b.count} ${NS.utils.pluralTrips(b.count, lang)}`);
const barData = dataset.bands.map(b => ({
value: Number((cFuel(b.wFuel) || 0).toFixed(fDec)),
binIdx: b.binIdx,
band: b,
itemStyle: { color: b.wFuel < 5.5 ? colGrn : b.wFuel <= 8.0 ? colYlw : colAcc }
}));
const rawMaxBar = barData.length ? Math.max(...barData.map(d => d.value)) : 10;
const yMax = u.fuelUnit === 'l100'
? dataset.yMaxBars
: Math.max(40, Math.ceil(Math.max(rawMaxBar, avgVal || 0) * 1.15 / 10) * 10);
const avgMark = avgVal !== null && avgVal <= yMax
? {
silent: true,
symbol: 'none',
lineStyle: { color: colTx, type: 'dashed', width: 1.5 },
label: {
formatter: `${lang === 'pl' ? 'Twoja śr.' : 'Your avg'}: ${avgVal.toFixed(fDec)} ${fShort}`,
color: colTx,
backgroundColor: colCard,
padding: [2, 6],
fontFamily: fontMono,
fontSize: 10.5,
fontWeight: 600,
position: 'insideEndTop'
},
data: [{ yAxis: Number(avgVal.toFixed(fDec)) }]
}
: undefined;
scatterChartInst.setOption({
animationDuration: 240,
backgroundColor: 'transparent',
grid: { left: 46, right: 20, top: 38, bottom: 52 },
tooltip: {
trigger: 'axis',
axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(28, 25, 23, 0.05)' } },
backgroundColor: colTx,
borderColor: colTx,
borderWidth: 1,
borderRadius: 0,
textStyle: { color: colCard, fontFamily: fontMono, fontSize: 11 },
formatter: function (items) {
const p = items && items[0];
if (!p || !p.data || !p.data.band) return '';
const b = p.data.band;
const shareTrips = dataset.valid.length > 0 ? Math.round((b.count / dataset.valid.length) * 100) : 0;
const totDist = stats && stats.totalDist > 0 ? stats.totalDist : 1;
const shareKm = Math.round((b.sumDist / totDist) * 100);
const hint = lang === 'pl' ? 'Kliknij, aby zobaczyć przejazdy' : 'Click to inspect trips';
const bLbl = NS.utils.formatRangeBucketLabel(b.label, u.distUnit);
return `<div style="font-weight:700;margin-bottom:3px">${escapeHtml(bLbl)}</div>` +
`<div style="font-size:12.5px;margin-bottom:2px"><strong>${(cFuel(b.wFuel) || 0).toFixed(fDec)} ${fLbl}</strong></div>` +
`<div style="opacity:0.86">${b.count} ${escapeHtml(NS.utils.pluralTrips(b.count, lang))} (${shareTrips}%) · ${Math.round(NS.utils.convertDist(b.sumDist, u.distUnit))} ${dLbl} (${shareKm}% ${dLbl})</div>` +
`<div style="opacity:0.78">${NS.utils.convertVolume(b.sumLiters, u.fuelUnit).toFixed(1)} ${vLbl} · ${hint}</div>`;
}
},
xAxis: {
type: 'category',
data: xLabels,
axisLine: { lineStyle: { color: colBrd } },
axisTick: { show: false },
axisLabel: {
color: colTx,
fontFamily: fontMono,
fontSize: 10.5,
lineHeight: 15,
interval: 0,
formatter: val => {
const parts = String(val).split('\n');
return `{lbl|${parts[0]}}\n{cnt|${parts[1] || ''}}`;
},
rich: {
lbl: { color: colTx, fontFamily: fontMono, fontSize: 10.5, fontWeight: 600, lineHeight: 16 },
cnt: { color: colMu, fontFamily: fontMono, fontSize: 9.5, lineHeight: 14 }
}
}
},
yAxis: {
type: 'value',
name: fLbl,
nameGap: 14,
nameTextStyle: { color: colMu, fontFamily: fontMono, fontSize: 10, align: 'left', padding: [0, 0, 0, -24] },
min: 0,
max: yMax,
axisLine: { show: false },
axisLabel: { color: colMu, fontFamily: fontMono, fontSize: 10 },
splitLine: { lineStyle: { color: colBrd, type: 'dashed' } }
},
series: [
{
name: fLbl,
type: 'bar',
barMaxWidth: 58,
cursor: 'pointer',
label: {
show: true,
position: 'top',
distance: 6,
color: colTx,
fontFamily: fontMono,
fontSize: 11.5,
fontWeight: 600,
formatter: p => Number(p.value).toFixed(fDec)
},
emphasis: {
itemStyle: { borderColor: colTx, borderWidth: 1.5 }
},
markLine: avgMark,
data: barData
}
]
}, true);
scatterChartInst.resize();
return;
}
const isLog = scatterScale === 'log';
const scMaxY = u.fuelUnit === 'l100' ? 18 : 110;
const ptsData = dataset.scatterPts.map(t => {
const xVal = Number(NS.utils.convertDist(t.dist, u.distUnit).toFixed(2));
const yRaw = cFuel(t.fuel);
return {
value: [xVal, Number((yRaw !== null ? Math.min(scMaxY, yRaw) : 0).toFixed(fDec))],
route: `${placeLabel(t, 'from', addrMode)} → ${placeLabel(t, 'to', addrMode)}`,
date: formatDate(t.fromTime, lang),
itemStyle: { color: t.fuel < 5.5 ? colGrn : t.fuel <= 8.0 ? colYlw : colAcc, opacity: 0.42 }
};
});
scatterChartInst.setOption({
animationDuration: 240,
backgroundColor: 'transparent',
grid: { left: 48, right: 20, top: 38, bottom: 44 },
tooltip: {
trigger: 'item',
backgroundColor: colTx,
borderColor: colTx,
borderWidth: 1,
borderRadius: 0,
textStyle: { color: colCard, fontFamily: fontMono, fontSize: 11 },
formatter: function (p) {
if (!p.data || !p.data.value) return '';
return `<div style="font-weight:600;margin-bottom:2px">${escapeHtml(p.data.route || '')}</div>` +
`<div><strong>${p.data.value[0].toFixed(1)} ${dLbl}</strong> · <strong>${p.data.value[1].toFixed(fDec)} ${fLbl}</strong></div>` +
`<div style="opacity:0.82">${escapeHtml(p.data.date || '')}</div>`;
}
},
xAxis: {
type: isLog ? 'log' : 'value',
name: lang === 'pl' ? `Dystans (${dLbl})` : `Distance (${dLbl})`,
nameLocation: 'middle',
nameGap: 25,
min: isLog ? Number(NS.utils.convertDist(dataset.xMinLog, u.distUnit).toFixed(1)) : 0,
max: isLog ? Math.ceil(NS.utils.convertDist(dataset.xMaxLog, u.distUnit)) : null,
nameTextStyle: { color: colMu, fontFamily: fontMono, fontSize: 10 },
axisLine: { lineStyle: { color: colBrd } },
axisLabel: { color: colMu, fontFamily: fontMono, fontSize: 10 },
splitLine: { lineStyle: { color: colBrd, type: 'dashed' } }
},
yAxis: {
type: 'value',
name: fLbl,
nameGap: 14,
nameTextStyle: { color: colMu, fontFamily: fontMono, fontSize: 10, align: 'left', padding: [0, 0, 0, -24] },
min: 0,
max: scMaxY,
axisLine: { show: false },
axisLabel: { color: colMu, fontFamily: fontMono, fontSize: 10 },
splitLine: { lineStyle: { color: colBrd, type: 'dashed' } }
},
series: [
{
type: 'scatter',
symbolSize: 5.5,
data: ptsData,
emphasis: { scale: 1.7, itemStyle: { opacity: 1, borderColor: colTx, borderWidth: 1.5 } }
},
{
type: 'line',
smooth: 0.25,
symbol: 'rect',
symbolSize: 6,
z: 10,
lineStyle: { color: colTx, width: 2.2 },
itemStyle: { color: colCard, borderColor: colTx, borderWidth: 2 },
data: dataset.bands.map(b => [Number(NS.utils.convertDist(b.x, u.distUnit).toFixed(2)), Number(Math.min(scMaxY, cFuel(b.wFuel) || 0).toFixed(fDec))])
}
]
}, true);
scatterChartInst.resize();
}
function rerenderScatter() {
if (!lastStatsRef) return;
const lang = NS.i18n.getLang();
const addrMode = lastOptionsRef.addressMode || 'exact';
renderScatterPlot(lastTripsRef, lastStatsRef, lang, addrMode);
}
function setScatterScale(mode) {
if (mode !== 'log' && mode !== 'linear') return;
scatterScale = mode;
rerenderScatter();
}
function setScatterMode(mode) {
if (mode !== 'bars' && mode !== 'scatter') return;
scatterMode = mode;
rerenderScatter();
}
function openDrillProfileBand(binIdx) {
const bin = SCATTER_CURVE_BINS[binIdx];
if (!bin) return;
const list = lastTripsRef.filter(t => t.hasFuel && t.fuel > 0 && t.dist >= bin.min && t.dist < bin.max);
if (list.length) openDrill(list, bin.label);
}
function resizeScatter() {
if (scatterChartInst && !scatterChartInst.isDisposed()) {
scatterChartInst.resize();
} else if (lastStatsRef && lastTripsRef.length) {
rerenderScatter();
}
}
function renderBucketFuelList(el, buckets, kind, totalCount, totalDist) {
if (!el) return;
const { t } = NS.i18n;
const { escapeHtml } = NS.utils;
const { fuelColor } = NS.ui;
const withIdx = buckets
.map((b, origIdx) => ({ ...b, origIdx }))
.filter(b => b.count > 0);
if (!withIdx.length) {
el.innerHTML = `<div class="empty-state">${escapeHtml(t('noMatches'))}</div>`;
return;
}
const u = NS.utils.getUnits();
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
const fDec = u.fuelUnit === 'l100' ? 2 : 1;
const cFuel = l100 => NS.utils.convertFuelEcon(l100, u.fuelUnit);
const maxFuel = Math.max(1, ...withIdx.map(b => cFuel(b.weightedFuel) || 0));
el.innerHTML = withIdx.map(b => {
const hasFuel = b.fuelDist > 0 && b.weightedFuel > 0;
const dispFuel = hasFuel ? cFuel(b.weightedFuel) : null;
const pctBar = hasFuel && dispFuel ? Math.max(4, Math.min(100, (dispFuel / maxFuel) * 100)) : 0;
const col = hasFuel ? fuelColor(b.weightedFuel) : 'var(--mu)';
const pctDist = totalDist > 0 ? ((b.dist / totalDist) * 100).toFixed(0) : '0';
const pctCnt = totalCount > 0 ? ((b.count / totalCount) * 100).toFixed(0) : '0';
const valStr = hasFuel && dispFuel !== null ? `${dispFuel.toFixed(fDec)} ${fShort}` : '–';
const bLbl = NS.utils.formatRangeBucketLabel(b.label, u.distUnit);
const meta = `${b.count} ${NS.utils.pluralTrips(b.count, NS.i18n.getLang())} (${pctCnt}%) · ${Math.round(NS.utils.convertDist(b.dist, u.distUnit))} ${dLbl} (${pctDist}%)`;
return `<div class="bitem clickable" data-onclick="MyAutoStats.views.analytics.openDrillBucket('${kind}',${b.origIdx})"
data-tt-title="${escapeHtml(bLbl)}"
data-tt-val="${escapeHtml(valStr)}"
data-tt-sub="${escapeHtml(meta)}">
<div class="brow">
<div class="blbl">${escapeHtml(bLbl)} <span style="color:var(--mu);font-size:10px">· ${escapeHtml(meta)}</span></div>
<div class="bval" style="color:${col};font-weight:600">${escapeHtml(valStr)}</div>
</div>
<div class="btrk"><div class="bfil" style="width:${pctBar.toFixed(1)}%;background:${col}"></div></div>
</div>`;
}).join('');
}
function renderFuelTrendSvg(stats, lang) {
const { t } = NS.i18n;
const { escapeHtml } = NS.utils;
const svgEl = document.getElementById('fueltrend-svg');
const emptyEl = document.getElementById('fueltrend-empty');
if (!svgEl) return;
const fuelMonths = stats.monthly.filter(m => m.weightedFuel !== null);
if (fuelMonths.length < 2) {
svgEl.style.display = 'none';
if (emptyEl) {
emptyEl.style.display = 'block';
emptyEl.textContent = lang === 'pl'
? 'Za mało miesięcy z danymi paliwa (min. 2 miesiące).'
: 'Not enough months with fuel data (min. 2 months).';
}
return;
}
svgEl.style.display = 'block';
if (emptyEl) emptyEl.style.display = 'none';
const W = 800, H = 185;
const padL = 44, padR = 26, padT = 26, padB = 38;
const plotW = W - padL - padR;
const plotH = H - padT - padB;
svgEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
const u = NS.utils.getUnits();
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
const vLbl = NS.utils.volUnitShort(u.fuelUnit);
const fDec = u.fuelUnit === 'l100' ? 2 : 1;
const cFuel = l100 => NS.utils.convertFuelEcon(l100, u.fuelUnit);
const avgDisp = stats.weightedFuel > 0 ? cFuel(stats.weightedFuel) : null;
const vals = fuelMonths.map(m => cFuel(m.weightedFuel)).filter(v => v !== null);
if (avgDisp !== null && avgDisp > 0) vals.push(avgDisp);
const padSpan = u.fuelUnit === 'l100' ? 0.3 : 2;
const minV = Math.floor((Math.min(...vals) - padSpan) * 10) / 10;
const maxV = Math.ceil((Math.max(...vals) + padSpan) * 10) / 10;
const range = Math.max(0.5, maxV - minV);
const xPos = i => padL + (i / (fuelMonths.length - 1)) * plotW;
const yPos = v => padT + (1 - (v - minV) / range) * plotH;
const midV = (minV + maxV) / 2;
const guides = [minV, midV, maxV].map(gv => {
const y = yPos(gv).toFixed(1);
return `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="var(--brd)" stroke-dasharray="3 3" stroke-width="1"/>
<text x="${padL - 8}" y="${Number(y) + 3}" text-anchor="end" fill="var(--mu)" font-family="var(--font-mono)" font-size="10">${gv.toFixed(1)}</text>`;
}).join('');
let avgLine = '';
if (avgDisp !== null && avgDisp > 0) {
const ay = yPos(avgDisp).toFixed(1);
const avgLbl = `${lang === 'pl' ? 'śr.' : 'avg'} ${avgDisp.toFixed(fDec)}`;
avgLine = `<line x1="${padL}" y1="${ay}" x2="${W - padR}" y2="${ay}" stroke="var(--grn)" stroke-dasharray="5 4" stroke-width="1.2" opacity="0.7"/>
<text x="${W - padR}" y="${Number(ay) - 5}" text-anchor="end" fill="var(--grn)" font-family="var(--font-mono)" font-size="9" opacity="0.9">${escapeHtml(avgLbl)}</text>`;
}
const coordPts = fuelMonths.map((m, i) => ({ x: xPos(i), y: yPos(cFuel(m.weightedFuel)), m }));
const ptsAttr = coordPts.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
const baseLineY = (padT + plotH).toFixed(1);
const areaPts = `${coordPts[0].x.toFixed(1)},${baseLineY} ${ptsAttr} ${coordPts[coordPts.length - 1].x.toFixed(1)},${baseLineY}`;
const monthNames = NS.i18n.DICT[lang].months;
const showValLabels = fuelMonths.length <= 16;
const monthLabelStep = fuelMonths.length > 28 ? 3 : fuelMonths.length > 18 ? 2 : 1;
const dotsAndLabels = coordPts.map((p, i) => {
const m = p.m;
const mFuelStr = NS.utils.convertFuelEconNum(m.weightedFuel, fDec, u.fuelUnit);
const title = `${monthNames[m.month]} ${m.year}`;
const showYear = i === 0 || m.year !== fuelMonths[i - 1].year;
const yrTxt = showYear ? `'${String(m.year).slice(2)}` : '';
const showMonthTxt = showYear || i === coordPts.length - 1 || (i % monthLabelStep === 0);
const valLbl = showValLabels
? `<text x="${p.x.toFixed(1)}" y="${(p.y - 9).toFixed(1)}" text-anchor="middle" fill="var(--tx)" font-family="var(--font-mono)" font-size="9.5" font-weight="600">${mFuelStr}</text>`
: '';
return `<g>
${valLbl}
<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="var(--gold)" stroke="var(--card-solid)" stroke-width="2"
style="cursor:pointer"
data-tt-title="${escapeHtml(title)}"
data-tt-val="${mFuelStr} ${fShort}"
data-tt-sub="${Math.round(NS.utils.convertDist(m.dist, u.distUnit))} ${dLbl} · ${NS.utils.convertVolume(m.liters, u.fuelUnit).toFixed(1)} ${vLbl} · ${m.count} ${escapeHtml(NS.utils.pluralTrips(m.count, lang))}"></circle>
${showMonthTxt ? `<text x="${p.x.toFixed(1)}" y="${H - 18}" text-anchor="middle" fill="var(--mu)" font-family="var(--font-mono)" font-size="9.5">${escapeHtml(monthNames[m.month])}</text>` : ''}
${yrTxt ? `<text x="${p.x.toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="var(--mu)" font-family="var(--font-mono)" font-size="8.5" opacity="0.8">${yrTxt}</text>` : ''}
</g>`;
}).join('');
svgEl.innerHTML = `
<defs>
<linearGradient id="ftGrad" x1="0" y1="0" x2="0" y2="1">
<stop offset="0%" stop-color="var(--accent)" stop-opacity="0.16"/>
<stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/>
</linearGradient>
</defs>
${guides}
${avgLine}
<polygon points="${areaPts}" fill="url(#ftGrad)"/>
<polyline class="ft-line-anim" points="${ptsAttr}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
<g class="ft-crosshair" id="ft-crosshair" opacity="0">
<line id="ft-ch-line" x1="0" y1="${padT}" x2="0" y2="${padT + plotH}" stroke="var(--mu)" stroke-dasharray="3 3" stroke-width="1.2"/>
<circle id="ft-ch-dot" cx="0" cy="0" r="6" fill="var(--accent)" stroke="var(--card-solid)" stroke-width="2.5"/>
</g>
${dotsAndLabels}
<rect id="ft-hit" x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" fill="transparent" style="cursor:crosshair"/>`;
const hitEl = svgEl.querySelector('#ft-hit');
const chEl = svgEl.querySelector('#ft-crosshair');
const chLine = svgEl.querySelector('#ft-ch-line');
const chDot = svgEl.querySelector('#ft-ch-dot');
if (hitEl && chEl && chLine && chDot && coordPts.length) {
const snapToPointer = (ev) => {
const rect = svgEl.getBoundingClientRect();
if (!rect.width) return;
const svgX = ((ev.clientX - rect.left) / rect.width) * W;
let nearest = coordPts[0];
let bestDist = Infinity;
for (const p of coordPts) {
const d = Math.abs(p.x - svgX);
if (d < bestDist) { bestDist = d; nearest = p; }
}
chLine.setAttribute('x1', nearest.x.toFixed(1));
chLine.setAttribute('x2', nearest.x.toFixed(1));
chDot.setAttribute('cx', nearest.x.toFixed(1));
chDot.setAttribute('cy', nearest.y.toFixed(1));
chEl.setAttribute('opacity', '1');
const m = nearest.m;
const title = `${monthNames[m.month]} ${m.year}`;
const val = `${NS.utils.convertFuelEconNum(m.weightedFuel, fDec, u.fuelUnit)} ${fShort}`;
const sub = `${Math.round(NS.utils.convertDist(m.dist, u.distUnit))} ${dLbl} · ${NS.utils.convertVolume(m.liters, u.fuelUnit).toFixed(1)} ${vLbl} · ${m.count} ${NS.utils.pluralTrips(m.count, lang)}`;
NS.ui.showTT(ev, title, val, sub, false);
};
const clearSnap = () => {
chEl.setAttribute('opacity', '0');
NS.ui.hideTT();
};
hitEl.addEventListener('pointermove', snapToPointer);
hitEl.addEventListener('pointerdown', snapToPointer);
hitEl.addEventListener('pointerleave', clearSnap);
}
}
function heatmapStepColor(val, maxVal) {
if (!val || val <= 0 || !maxVal) return 'var(--hm-empty)';
const r = val / maxVal;
if (r <= 0.25) return 'var(--hm-1)';
if (r <= 0.50) return 'var(--hm-2)';
if (r <= 0.78) return 'var(--hm-3)';
return 'var(--hm-4)';
}
function renderHeatmap24h(stats, lang) {
const hmEl = document.getElementById('heatmap');
if (!hmEl) return;
const { t } = NS.i18n;
const { escapeHtml } = NS.utils;
const dowOrder = [1, 2, 3, 4, 5, 6, 0];
const daysShort = NS.i18n.DICT[lang].daysShort;
const daysFull = NS.i18n.DICT[lang].daysFull;
const maxHm = Math.max(1, ...stats.heatmap.flat());
let hmHtml = '<div></div>' + Array.from({ length: 24 }, (_, h) => `<div class="hm-hourlbl">${h}</div>`).join('');
for (const d of dowOrder) {
hmHtml += `<div class="hm-daylbl">${escapeHtml(daysShort[d])}</div>`;
for (let h = 0; h < 24; h++) {
const v = stats.heatmap[d][h];
const bg = heatmapStepColor(v, maxHm);
const clickAttr = v > 0 ? `data-onclick="MyAutoStats.views.analytics.openDrillHeat(${d},${h})"` : '';
hmHtml += `<div class="hm-cell${v > 0 ? ' hasdata' : ''}" style="background:${bg}" ${clickAttr}
data-tt-title="${escapeHtml(daysFull[d])}, ${String(h).padStart(2, '0')}:00"
data-tt-val="${v} ${escapeHtml(NS.utils.pluralTrips(v, lang))}"
data-tt-sub="${v > 0 ? (lang === 'pl' ? 'Kliknij, aby zobaczyć jazdy' : 'Click to inspect trips') : ''}"></div>`;
}
}
hmEl.innerHTML = hmHtml;
}
function renderCalendarHeatmap(stats, lang) {
const calEl = document.getElementById('calheat');
const sumEl = document.getElementById('calheat-summary');
if (!calEl) return;
const { t } = NS.i18n;
const { formatDate, escapeHtml } = NS.utils;
const dayKeys = Object.keys(stats.byDay);
if (!dayKeys.length) {
calEl.innerHTML = '';
if (sumEl) sumEl.textContent = '';
return;
}
if (sumEl) {
const avgActiveKm = stats.activeDaysCount > 0 ? (stats.totalDist / stats.activeDaysCount).toFixed(1) : '0';
sumEl.textContent = lang === 'pl'
? `${stats.activeDaysCount} / ${stats.spanDays} dni z jazdą · śr. ${avgActiveKm} km/dzień jazdy`
: `${stats.activeDaysCount} / ${stats.spanDays} active days · avg ${avgActiveKm} km/active day`;
}
const dayDates = dayKeys.map(k => stats.byDay[k].date.getTime());
const minD = Math.min(...dayDates);
const maxD = Math.max(...dayDates);
const start = new Date(minD);
start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
const end = new Date(maxD);
const endDow = (end.getDay() + 6) % 7;
end.setDate(end.getDate() + (6 - endDow));
const maxDayKm = Math.max(1, ...Object.values(stats.byDay).map(v => v.dist));
const monthNames = NS.i18n.DICT[lang].months;
const daysShort = NS.i18n.DICT[lang].daysShort;
const cells = [];
for (let cur = new Date(start); cur.getTime() <= end.getTime(); cur.setDate(cur.getDate() + 1)) {
cells.push(new Date(cur));
}
const weeks = [];
for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
calEl.style.gridTemplateColumns = `24px repeat(${weeks.length}, minmax(10px, 1fr))`;
calEl.style.gridTemplateRows = '14px repeat(7, auto)';
calEl.style.gridAutoFlow = 'column';
const dowLabels = [daysShort[1], '', daysShort[3], '', daysShort[5], '', daysShort[0]];
const dowColHtml = '<div></div>' + dowLabels.map(lbl => `<div class="cal-dow">${escapeHtml(lbl)}</div>`).join('');
let lastLabelYear = null;
const weeksHtml = weeks.map((week, wIdx) => {
const firstOfMonth = week.find(d => d.getDate() === 1);
const refDate = firstOfMonth || (wIdx === 0 ? week.find(d => d.getTime() >= minD) || week[0] : null);
let mLbl = '';
if (refDate) {
const yr = refDate.getFullYear();
const showYr = lastLabelYear === null || yr !== lastLabelYear;
lastLabelYear = yr;
mLbl = showYr ? `${monthNames[refDate.getMonth()]} '${String(yr).slice(2)}` : monthNames[refDate.getMonth()];
}
const uCal = NS.utils.getUnits();
const dLblCal = NS.utils.distUnitLabel(uCal.distUnit);
const cellsHtml = week.map(d => {
const ts = d.getTime();
if (ts < minD || ts > maxD) return '<div class="cal-cell" style="background:transparent"></div>';
const dk = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const rec = stats.byDay[dk];
const km = rec ? rec.dist : 0;
const cnt = rec ? rec.count : 0;
const bg = cnt > 0 ? heatmapStepColor(km, maxDayKm) : 'var(--hm-empty)';
const clickAttr = cnt > 0 ? `data-onclick="MyAutoStats.views.analytics.openDrillDay('${dk}')"` : '';
return `<div class="cal-cell${cnt > 0 ? ' hasdata' : ''}" style="background:${bg}" ${clickAttr}
data-tt-title="${escapeHtml(formatDate(d, lang))}"
data-tt-val="${cnt} ${escapeHtml(NS.utils.pluralTrips(cnt, lang))}"
data-tt-sub="${NS.utils.convertDist(km, uCal.distUnit).toFixed(1)} ${dLblCal}"></div>`;
}).join('');
return `<div class="cal-month">${escapeHtml(mLbl)}</div>${cellsHtml}`;
}).join('');
calEl.innerHTML = dowColHtml + weeksHtml;
}
function renderRecords(stats, lang, addrMode) {
const rec = stats.records;
const recEl = document.getElementById('recgrid');
if (!recEl || !rec) return;
const { t } = NS.i18n;
const { formatDate, formatDuration, placeLabel, escapeHtml } = NS.utils;
const uRec = NS.utils.getUnits();
const dLblR = NS.utils.distUnitLabel(uRec.distUnit);
const fShortR = NS.utils.fuelUnitShort(uRec.fuelUnit);
const sLblR = NS.utils.speedUnitLabel(uRec.distUnit);
const fDecR = uRec.fuelUnit === 'l100' ? 2 : 1;
const thrValR = stats.fuelMinDistThreshold > 0 ? NS.utils.convertDist(stats.fuelMinDistThreshold, uRec.distUnit) : 0;
const thrSuffix = stats.fuelMinDistThreshold > 0
? ` (≥${uRec.distUnit === 'mi' ? thrValR.toFixed(1) : stats.fuelMinDistThreshold} ${dLblR})`
: '';
const cards = [
{
icon: NS.ui.ICONS.route,
val: `${NS.utils.convertDist(rec.longestTrip.dist, uRec.distUnit).toFixed(1)} ${dLblR}`,
lbl: t('recLongest'),
sub: `${escapeHtml(placeLabel(rec.longestTrip, 'from', addrMode))} → ${escapeHtml(placeLabel(rec.longestTrip, 'to', addrMode))}<br>${escapeHtml(formatDate(rec.longestTrip.fromTime, lang))}`
},
{
icon: NS.ui.ICONS.calendar,
val: `${NS.utils.convertDist(rec.bestDay.dist, uRec.distUnit).toFixed(0)} ${dLblR}`,
lbl: t('recBestDay'),
sub: `${escapeHtml(formatDate(rec.bestDay.date, lang))} · ${rec.bestDay.count} ${escapeHtml(NS.utils.pluralTrips(rec.bestDay.count, lang))}`
},
{
icon: NS.ui.ICONS.flame,
val: `${rec.bestStreak} ${lang === 'pl' ? 'dni' : 'days'}`,
lbl: t('recStreak'),
sub: `${escapeHtml(formatDate(rec.bestStreakStart, lang))} – ${escapeHtml(formatDate(rec.bestStreakEnd, lang))}`
},
{
icon: NS.ui.ICONS.zap,
val: `${rec.busyDay.count} ${NS.utils.pluralTrips(rec.busyDay.count, lang)}`,
lbl: t('recBusyDay'),
sub: `${escapeHtml(formatDate(rec.busyDay.date, lang))} · ${NS.utils.convertDist(rec.busyDay.dist, uRec.distUnit).toFixed(0)} ${dLblR}`
}
];
if (rec.mostEfficient) {
cards.push({
icon: NS.ui.ICONS.leaf,
val: `${NS.utils.convertFuelEconNum(rec.mostEfficient.fuel, fDecR, uRec.fuelUnit)} ${fShortR}`,
lbl: `${t('recBestEff')}${thrSuffix}`,
sub: `${escapeHtml(placeLabel(rec.mostEfficient, 'from', addrMode))} → ${escapeHtml(placeLabel(rec.mostEfficient, 'to', addrMode))}<br>${NS.utils.convertDist(rec.mostEfficient.dist, uRec.distUnit).toFixed(1)} ${dLblR} · ${escapeHtml(formatDate(rec.mostEfficient.fromTime, lang))}`
});
}
if (rec.worstEff) {
cards.push({
icon: NS.ui.ICONS.fuel,
val: `${NS.utils.convertFuelEconNum(rec.worstEff.fuel, fDecR, uRec.fuelUnit)} ${fShortR}`,
lbl: `${t('recWorstEff')}${thrSuffix}`,
sub: `${escapeHtml(placeLabel(rec.worstEff, 'from', addrMode))} → ${escapeHtml(placeLabel(rec.worstEff, 'to', addrMode))}<br>${NS.utils.convertDist(rec.worstEff.dist, uRec.distUnit).toFixed(1)} ${dLblR} · ${escapeHtml(formatDate(rec.worstEff.fromTime, lang))}`
});
}
if (rec.fastestTrip) {
cards.push({
icon: NS.ui.ICONS.gauge,
val: `${NS.utils.convertSpeed(rec.fastestTrip.avgSpd, uRec.distUnit).toFixed(0)} ${sLblR}`,
lbl: t('recFastest'),
sub: `${escapeHtml(placeLabel(rec.fastestTrip, 'from', addrMode))} → ${escapeHtml(placeLabel(rec.fastestTrip, 'to', addrMode))}<br>${NS.utils.convertDist(rec.fastestTrip.dist, uRec.distUnit).toFixed(1)} ${dLblR} · ${escapeHtml(formatDuration(rec.fastestTrip.dms))}`
});
}
if (rec.bestMonth) {
const mName = NS.i18n.DICT[lang].months[rec.bestMonth.month];
const mfStr = rec.bestMonth.weightedFuel !== null ? ` · ${NS.utils.convertFuelEconNum(rec.bestMonth.weightedFuel, fDecR, uRec.fuelUnit)} ${fShortR}` : '';
cards.push({
icon: NS.ui.ICONS.map,
val: `${Math.round(NS.utils.convertDist(rec.bestMonth.dist, uRec.distUnit))} ${dLblR}`,
lbl: lang === 'pl' ? `Rekordowy miesiąc` : `Best month (${dLblR})`,
sub: `${escapeHtml(mName)} ${rec.bestMonth.year} · ${rec.bestMonth.count} ${escapeHtml(NS.utils.pluralTrips(rec.bestMonth.count, lang))}${escapeHtml(mfStr)}`
});
}
recEl.innerHTML = cards.map(c => `
<div class="rec-item">
<div class="rec-icon">${c.icon}</div>
<div class="rec-val">${escapeHtml(c.val)}</div>
<div class="rec-lbl">${escapeHtml(c.lbl)}</div>
<div class="rec-sub">${c.sub}</div>
</div>`).join('');
}
function renderAnalytics(trips, stats, options) {
lastTripsRef = trips || [];
lastStatsRef = stats || null;
lastOptionsRef = options || {};
const { t, getLang } = NS.i18n;
const { escapeHtml } = NS.utils;
const lang = getLang();
const addrMode = lastOptionsRef.addressMode || 'exact';
const hmEl = document.getElementById('heatmap');
const calEl = document.getElementById('calheat');
if (!hmEl) return;
if (!trips.length || !stats.count) {
hmEl.innerHTML = `<div class="empty-state">${escapeHtml(t('noMatches'))}</div>`;
if (calEl) calEl.innerHTML = '';
const sumEl = document.getElementById('calheat-summary');
if (sumEl) sumEl.textContent = '';
const svgEl = document.getElementById('fueltrend-svg');
if (svgEl) svgEl.innerHTML = '';
renderScatterPlot([], stats, lang, addrMode);
document.getElementById('lenfuelbars').innerHTML = '';
document.getElementById('spdfuelbars').innerHTML = '';
document.getElementById('recgrid').innerHTML = '';
return;
}
renderScatterPlot(trips, stats, lang, addrMode);
renderBucketFuelList(document.getElementById('lenfuelbars'), stats.lenBuckets, 'len', stats.count, stats.totalDist);
renderBucketFuelList(document.getElementById('spdfuelbars'), stats.spdBuckets, 'spd', stats.count, stats.totalDist);
renderFuelTrendSvg(stats, lang);
renderHeatmap24h(stats, lang);
renderCalendarHeatmap(stats, lang);
renderRecords(stats, lang, addrMode);
}
function openDrill(list, title) {
drillTrips = [...list].sort((a, b) => b.fromMs - a.fromMs);
drillTitle = title;
drillShown = 20;
renderDrillList();
const card = document.getElementById('triplist-card');
if (card) {
card.style.display = 'block';
card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
}
function closeDrill() {
const card = document.getElementById('triplist-card');
if (card) card.style.display = 'none';
}
function showMoreDrill() {
drillShown += 20;
renderDrillList();
}
function renderDrillList() {
const { t, getLang } = NS.i18n;
const { formatDateTime, formatDuration, placeLabel, googleMapsDirUrl, escapeHtml } = NS.utils;
const { formatFuelCell } = NS.ui;
const lang = getLang();
const addrMode = lastOptionsRef.addressMode || 'exact';
const uD = NS.utils.getUnits();
const dLblD = NS.utils.distUnitLabel(uD.distUnit);
const fLblD = NS.utils.fuelUnitLabel(uD.fuelUnit);
const vLblD = NS.utils.volUnitShort(uD.fuelUnit);
const fDecD = uD.fuelUnit === 'l100' ? 2 : 1;
document.getElementById('triplist-title').textContent = `${drillTitle} · ${drillTrips.length} ${NS.utils.pluralTrips(drillTrips.length, lang)}`;
const sumEl = document.getElementById('triplist-summary');
if (sumEl) {
const { totalDist: sumDist, totalLiters: sumLiters, weightedFuel: wFuel, totalDriveMs: totTime } = NS.stats.summarizeSubset(drillTrips);
sumEl.innerHTML = `
<span><strong>${drillTrips.length}</strong> ${escapeHtml(NS.utils.pluralTrips(drillTrips.length, lang))} · <strong>${NS.utils.convertDist(sumDist, uD.distUnit).toFixed(1)}</strong> ${dLblD} · <strong>${NS.utils.convertFuelEconNum(wFuel, fDecD, uD.fuelUnit)}</strong> ${fLblD} (${NS.utils.convertVolume(sumLiters, uD.fuelUnit).toFixed(1)} ${vLblD})</span>
<span style="color:var(--mu)">${lang === 'pl' ? 'Czas jazdy:' : 'Drive time:'} ${escapeHtml(formatDuration(totTime))}</span>`;
}
const slice = drillTrips.slice(0, drillShown);
const isMasked = addrMode === 'masked';
document.getElementById('triplist-tbody').innerHTML = slice.map((tr, i) => {
const fLbl = placeLabel(tr, 'from', addrMode);
const tLbl = placeLabel(tr, 'to', addrMode);
const mapHref = isMasked ? googleMapsDirUrl(fLbl, tLbl) : googleMapsDirUrl(tr.fromAddr, tr.toAddr);
return `
<tr class="trip-row">
<td><span class="rbadge">${i + 1}</span></td>
<td><div class="raddr">${escapeHtml(fLbl)}</div></td>
<td><div class="raddr">${escapeHtml(tLbl)}</div></td>
<td style="font-family:var(--font-mono);font-size:11px;color:var(--mu)">${formatDateTime(tr.fromTime, lang)}</td>
<td style="text-align:right;font-family:var(--font-mono);font-weight:600">${NS.utils.convertDist(tr.dist, uD.distUnit).toFixed(2)} ${dLblD}</td>
<td style="text-align:right;font-family:var(--font-mono)">${formatFuelCell(tr, uD)}</td>
<td style="text-align:right;font-family:var(--font-mono);color:var(--mu)">${formatDuration(tr.dms)}</td>
<td style="text-align:right"><a href="${escapeHtml(mapHref)}" target="_blank" rel="noopener noreferrer" class="mbtn">${escapeHtml(t('mapLink'))}</a></td>
</tr>`;
}).join('');
const rem = drillTrips.length - slice.length;
document.getElementById('triplist-more').innerHTML = rem > 0
? `<button class="tbtn" data-onclick="MyAutoStats.views.analytics.showMoreDrill()">+${rem} ${lang === 'pl' ? 'więcej' : 'more'}</button>`
: '';
}
function openDrillHeat(dow, hour) {
const lang = NS.i18n.getLang();
const dayName = NS.i18n.DICT[lang].daysFull[dow];
const list = lastTripsRef.filter(t => t.fromTime.getDay() === dow && t.fromTime.getHours() === hour);
openDrill(list, `${dayName}, ${String(hour).padStart(2, '0')}:00`);
}
function openDrillDay(dayKey) {
const list = lastTripsRef.filter(t => {
const k = `${t.fromTime.getFullYear()}-${String(t.fromTime.getMonth() + 1).padStart(2, '0')}-${String(t.fromTime.getDate()).padStart(2, '0')}`;
return k === dayKey;
});
openDrill(list, dayKey);
}
function openDrillBucket(kind, idx) {
const bucket = kind === 'len' ? NS.stats.LEN_BUCKETS[idx] : NS.stats.SPD_BUCKETS[idx];
if (!bucket) return;
const list = lastTripsRef.filter(t => kind === 'len' ? bucket.test(t.dist) : bucket.test(t.avgSpd));
openDrill(list, bucket.label);
}
NS.views = NS.views || {};
NS.views.analytics = {
renderAnalytics,
setScatterScale,
setScatterMode,
openDrillProfileBand,
resizeScatter,
openDrillHeat,
openDrillDay,
openDrillBucket,
closeDrill,
showMoreDrill
};
})(typeof window !== 'undefined' ? window : globalThis);
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
let lastReport = null;
let lastAddrMode = 'exact';
function renderFilesAndCompare(fileRecords, mergeSummary, options) {
lastAddrMode = (options && options.addressMode) || 'exact';
const isMasked = lastAddrMode === 'masked';
const { formatDateFull, maskFileName, escapeHtml } = NS.utils;
const { getLang } = NS.i18n;
const lang = getLang();
const filesListEl = document.getElementById('files-list');
const summaryEl = document.getElementById('merge-summary-box');
const selA = document.getElementById('cmp-select-a');
const selB = document.getElementById('cmp-select-b');
if (summaryEl && mergeSummary) {
summaryEl.innerHTML = `
<div class="compare-grid" style="margin:0">
<div class="cmp-stat"><div class="cmp-stat-val">${mergeSummary.fileCount}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Wgrane pliki' : 'Loaded files'}</div></div>
<div class="cmp-stat"><div class="cmp-stat-val">${mergeSummary.totalRawRows}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Wierszy łącznie' : 'Total CSV rows'}</div></div>
<div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--grn)">${mergeSummary.uniqueCount}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Unikalnych jazd' : 'Unique trips'}</div></div>
<div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--ylw)">${mergeSummary.duplicateCount}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Odfiltrowanych duplikatów' : 'Duplicates removed'}</div></div>
<div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--blu)">${mergeSummary.precisionUpgrades}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Wyższa precyzja (2 dec.)' : 'Higher precision kept'}</div></div>
</div>`;
}
if (filesListEl) {
if (!fileRecords.length) {
filesListEl.innerHTML = `<div class="empty-state">Brak plików</div>`;
} else {
const statsById = new Map((mergeSummary?.perFileStats || []).map(s => [s.id, s]));
filesListEl.innerHTML = fileRecords.map(f => {
const st = statsById.get(f.id);
const spanStr = st && st.minMs
? `${formatDateFull(new Date(st.minMs), lang)} – ${formatDateFull(new Date(st.maxMs), lang)}`
: '–';
const contribStr = st
? `${st.rawCount} ${lang === 'pl' ? 'wierszy' : 'rows'} · +${st.newContributed} ${lang === 'pl' ? 'unikalnych' : 'unique'} · ${st.overlapCount} ${lang === 'pl' ? 'duplikatów z innymi' : 'overlapping'}`
: '';
const dispName = maskFileName(f.name, isMasked);
return `<div class="file-row">
<div>
<div style="font-size:13px;font-weight:600">${escapeHtml(dispName)}</div>
<div class="file-meta">${escapeHtml(spanStr)} · ${escapeHtml(contribStr)}</div>
</div>
<div style="display:flex;gap:8px;align-items:center">
<button class="tbtn ghost" data-file-id="${escapeHtml(f.id)}" data-onclick="MyAutoStats.app.removeFile(this.dataset.fileId)">✕ ${lang === 'pl' ? 'Usuń' : 'Remove'}</button>
</div>
</div>`;
}).join('');
}
}
if (selA && selB) {
const prevA = selA.value;
const prevB = selB.value;
const optsHtml = fileRecords.map(f => `<option value="${escapeHtml(f.id)}">${escapeHtml(maskFileName(f.name, isMasked))} (${f.trips.length})</option>`).join('');
selA.innerHTML = optsHtml;
selB.innerHTML = optsHtml;
if (fileRecords.length >= 2) {
selA.value = fileRecords.some(f => f.id === prevA) ? prevA : fileRecords[0].id;
selB.value = fileRecords.some(f => f.id === prevB && f.id !== selA.value) ? prevB : fileRecords[1].id;
}
}
if (lastReport) renderComparisonReport(lastReport);
const isEn = lang === 'en';
const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
setTxt('i-backup-title', isEn ? 'Local Backup & Portability (.json)' : 'Backup i przenośność lokalnej bazy (.json)');
setTxt('i-backup-sub', isEn
? 'Export or restore everything stored in this browser (CSV files, refuel log, CSV mapper profiles, and settings) in one portable .json file. Zero server uploads.'
: 'Eksportuj lub przywróć całą lokalną bazę (pliki CSV, dziennik tankowań, profile mappera i ustawienia) jednym plikiem .json. Zero wysyłki na serwer.');
setTxt('i-backup-export-btn', isEn ? 'Download backup (.json)' : 'Pobierz backup (.json)');
setTxt('i-backup-import-btn', isEn ? 'Restore from .json' : 'Przywróć z .json');
const modeSel = document.getElementById('backup-restore-mode');
if (modeSel && modeSel.options.length >= 2) {
modeSel.options[0].textContent = isEn ? 'Replace local DB' : 'Zastąp lokalną bazę';
modeSel.options[1].textContent = isEn ? 'Merge with current' : 'Połącz z obecną';
}
const statEl = document.getElementById('backup-summary-txt');
if (statEl) {
const refCount = options && typeof options.refuelsCount === 'number' ? options.refuelsCount : 0;
const profCount = NS.csvMapper && typeof NS.csvMapper.getProfiles === 'function'
? Object.keys(NS.csvMapper.getProfiles() || {}).length
: 0;
statEl.textContent = isEn
? `Currently stored: ${fileRecords.length} CSV file${fileRecords.length === 1 ? '' : 's'} · ${refCount} refuel${refCount === 1 ? '' : 's'} · ${profCount} mapper profile${profCount === 1 ? '' : 's'}`
: `W pamięci przeglądarki: ${fileRecords.length} CSV · ${refCount} tankowań · ${profCount} ${profCount === 1 ? 'profil' : 'profili'} mappera`;
}
}
function formatVerdict(rep, lang, isMasked) {
const { maskFileName, escapeHtml } = NS.utils;
const a = `<strong>${escapeHtml(maskFileName(rep.nameA, isMasked))}</strong>`;
const b = `<strong>${escapeHtml(maskFileName(rep.nameB, isMasked))}</strong>`;
if (lang === 'en') {
switch (rep.relation) {
case 'identical_set':
return `Both files contain the <strong>exact same set of ${rep.commonCount} trips</strong> (${rep.roundingDiffs.length} have rounding differences, ${rep.addressDiffs.length} have updated addresses).`;
case 'a_subset_of_b':
return `${b} contains <strong>100% of trips from ${a}</strong> (${rep.commonCount}/${rep.totalA}), plus <strong>${rep.onlyInB.length}</strong> additional trips.`;
case 'b_subset_of_a':
return `${a} contains <strong>100% of trips from ${b}</strong> (${rep.commonCount}/${rep.totalB}), plus <strong>${rep.onlyInA.length}</strong> additional trips.`;
case 'disjoint':
return `Files have <strong>0 overlapping trips</strong> — completely separate periods.`;
default:
return `Partial overlap: <strong>${rep.commonCount} common trips</strong> (${rep.coverageAtoB.toFixed(1)}% of ${a}, ${rep.coverageBtoA.toFixed(1)}% of ${b}). ${rep.onlyInA.length} trips unique to A, ${rep.onlyInB.length} unique to B.`;
}
}
switch (rep.relation) {
case 'identical_set':
return `Oba pliki zawierają <strong>dokładnie ten sam zestaw ${rep.commonCount} przejazdów</strong> (w tym ${rep.roundingDiffs.length} z różnicą zaokrągleń i ${rep.addressDiffs.length} z odświeżonym adresem).`;
case 'a_subset_of_b':
return `${b} zawiera w sobie <strong>100% przejazdów z ${a}</strong> (${rep.commonCount}/${rep.totalA}) oraz dodatkowo <strong>${rep.onlyInB.length}</strong> nowych przejazdów.`;
case 'b_subset_of_a':
return `${a} zawiera w sobie <strong>100% przejazdów z ${b}</strong> (${rep.commonCount}/${rep.totalB}) oraz dodatkowo <strong>${rep.onlyInA.length}</strong> nowych przejazdów.`;
case 'disjoint':
return `Pliki są <strong>całkowicie rozłączne (0 wspólnych przejazdów)</strong> — obejmują różne okresy.`;
default:
return `Pliki częściowo się nakładają: <strong>${rep.commonCount} wspólnych przejazdów</strong> (${rep.coverageAtoB.toFixed(1)}% pliku ${a} i ${rep.coverageBtoA.toFixed(1)}% pliku ${b}). Unikalnych tylko w A: <strong>${rep.onlyInA.length}</strong>, tylko w B: <strong>${rep.onlyInB.length}</strong>.`;
}
}
function renderComparisonReport(rep) {
lastReport = rep;
const out = document.getElementById('compare-result');
if (!out || !rep) return;
const { formatDateTime, placeLabel, escapeHtml } = NS.utils;
const lang = NS.i18n.getLang();
const u = NS.utils.getUnits();
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
const fDec = u.fuelUnit === 'l100' ? 2 : 1;
const isMasked = lastAddrMode === 'masked';
const makeTripPreviewRows = (list, limit) => {
if (!list.length) return `<tr><td colspan="5" class="empty-state">${lang === 'pl' ? 'Brak' : 'None'}</td></tr>`;
return list.slice(0, limit).map(t => `<tr>
<td style="font-family:var(--font-mono);font-size:11px;white-space:nowrap">${formatDateTime(t.fromTime, lang)}</td>
<td><div class="raddr">${escapeHtml(placeLabel(t, 'from', lastAddrMode))}</div></td>
<td><div class="raddr">${escapeHtml(placeLabel(t, 'to', lastAddrMode))}</div></td>
<td style="text-align:right;font-family:var(--font-mono)">${NS.utils.convertDist(t.dist, u.distUnit).toFixed(2)} ${dLbl}</td>
<td style="text-align:right;font-family:var(--font-mono)">${t.hasFuel ? NS.utils.convertFuelEconNum(t.fuel, fDec, u.fuelUnit) : '–'}</td>
</tr>`).join('');
};
const makeDiffRows = (pairs, limit) => {
if (!pairs.length) return `<tr><td colspan="4" class="empty-state">${lang === 'pl' ? 'Brak różnic' : 'No differences'}</td></tr>`;
return pairs.slice(0, limit).map(p => `<tr>
<td style="font-family:var(--font-mono);font-size:11px;white-space:nowrap">${formatDateTime(p.a.fromTime, lang)}</td>
<td>
<div>${escapeHtml(placeLabel(p.a, 'from', lastAddrMode))} → ${escapeHtml(placeLabel(p.a, 'to', lastAddrMode))}</div>
${!p.addrSame ? `<div style="color:var(--ylw);font-size:10px">vs: ${escapeHtml(placeLabel(p.b, 'from', lastAddrMode))} → ${escapeHtml(placeLabel(p.b, 'to', lastAddrMode))}</div>` : ''}
</td>
<td style="text-align:right;font-family:var(--font-mono)">${NS.utils.convertDist(p.a.dist, u.distUnit).toFixed(2)} ${dLbl} / ${p.a.hasFuel ? NS.utils.convertFuelEconNum(p.a.fuel, fDec, u.fuelUnit) : '–'}</td>
<td style="text-align:right;font-family:var(--font-mono)">${NS.utils.convertDist(p.b.dist, u.distUnit).toFixed(2)} ${dLbl} / ${p.b.hasFuel ? NS.utils.convertFuelEconNum(p.b.fuel, fDec, u.fuelUnit) : '–'}</td>
</tr>`).join('');
};
const diffsToShow = [...rep.valueConflicts, ...rep.roundingDiffs, ...rep.addressDiffs.filter(x => x.distDelta < 0.001)];
out.innerHTML = `
<div class="verdict-box">${formatVerdict(rep, lang, isMasked)}</div>
<div class="compare-grid">
<div class="cmp-stat"><div class="cmp-stat-val">${rep.commonCount}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Wspólnych jazd' : 'Common trips'}</div></div>
<div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--blu)">${rep.onlyInA.length}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Tylko w pliku A' : 'Only in file A'}</div></div>
<div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--grn)">${rep.onlyInB.length}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Tylko w pliku B' : 'Only in file B'}</div></div>
<div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--ylw)">${rep.roundingDiffs.length}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Różnice zaokrągleń' : 'Rounding diffs'}</div></div>
<div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--org)">${rep.addressDiffs.length}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Odświeżone nazwy adresów' : 'Address text updates'}</div></div>
<div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--red)">${rep.valueConflicts.length}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Istotne konflikty' : 'Value conflicts'}</div></div>
</div>
<div class="g2" style="margin-top:14px">
<div class="card">
<div class="ctitle"><span class="ctitle-left">${lang === 'pl' ? 'Unikalne tylko w A' : 'Only in A'} (${rep.onlyInA.length})</span></div>
<div class="rtbl-wrap"><table class="rtbl">
<thead><tr><th>Data</th><th>Z</th><th>Do</th><th style="text-align:right">${dLbl}</th><th style="text-align:right">${fShort}</th></tr></thead>
<tbody>${makeTripPreviewRows(rep.onlyInA, 15)}</tbody>
</table></div>
</div>
<div class="card">
<div class="ctitle"><span class="ctitle-left">${lang === 'pl' ? 'Unikalne tylko w B' : 'Only in B'} (${rep.onlyInB.length})</span></div>
<div class="rtbl-wrap"><table class="rtbl">
<thead><tr><th>Data</th><th>Z</th><th>Do</th><th style="text-align:right">${dLbl}</th><th style="text-align:right">${fShort}</th></tr></thead>
<tbody>${makeTripPreviewRows(rep.onlyInB, 15)}</tbody>
</table></div>
</div>
</div>
${diffsToShow.length ? `
<div class="card" style="margin-top:16px">
<div class="ctitle"><span class="ctitle-left">${lang === 'pl' ? 'Przykłady wspólnych jazd z różnicą zaokrągleń / adresu' : 'Common trips with rounding or address differences'} (${diffsToShow.length})</span></div>
<div class="rtbl-wrap"><table class="rtbl">
<thead><tr><th>Data</th><th>Trasa (A vs B)</th><th style="text-align:right">Plik A (${dLbl} / ${fShort})</th><th style="text-align:right">Plik B (${dLbl} / ${fShort})</th></tr></thead>
<tbody>${makeDiffRows(diffsToShow, 20)}</tbody>
</table></div>
</div>` : ''}
`;
}
function runCompareFromSelects() {
const idA = document.getElementById('cmp-select-a')?.value;
const idB = document.getElementById('cmp-select-b')?.value;
const files = NS.app.getFiles();
const fA = files.find(f => f.id === idA);
const fB = files.find(f => f.id === idB);
if (!fA || !fB) return;
if (fA.id === fB.id) {
NS.ui.showToast('ℹ️', NS.i18n.getLang() === 'pl' ? 'Wybierz dwa różne pliki do porównania' : 'Pick two different files to compare');
return;
}
const rep = NS.merge.compareFiles(fA.trips, fB.trips, fA.name, fB.name);
renderComparisonReport(rep);
const out = document.getElementById('compare-result');
if (out && typeof out.scrollIntoView === 'function') {
out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
}
async function compareTwoDiskFiles(fileList) {
const lang = NS.i18n.getLang();
if (!fileList || fileList.length < 2) {
NS.ui.showToast('⚠️', lang === 'pl' ? 'Wybierz dokładnie 2 pliki CSV do porównania' : 'Select 2 CSV files to compare');
return;
}
const picked = [fileList[0], fileList[1]];
for (const f of picked) {
const ext = (f.name || '').split('.').pop().toLowerCase();
if (ext !== 'csv') {
NS.ui.showToast('⚠️', lang === 'pl' ? `Plik "${f.name}" nie ma rozszerzenia .csv` : `File "${f.name}" is not a .csv file`);
return;
}
if (f.size > 20 * 1024 * 1024) {
NS.ui.showToast('⚠️', lang === 'pl' ? `Plik "${f.name}" przekracza 20 MB` : `File "${f.name}" exceeds 20 MB`);
return;
}
}
const readText = f => new Promise((res, rej) => {
const r = new FileReader();
r.onload = e => res(e.target.result);
r.onerror = rej;
r.readAsText(f, 'UTF-8');
});
try {
const [txtA, txtB] = await Promise.all([readText(picked[0]), readText(picked[1])]);
const pA = NS.csvParser.parseCSV(txtA, picked[0].name);
const pB = NS.csvParser.parseCSV(txtB, picked[1].name);
const rep = NS.merge.compareFiles(pA.trips, pB.trips, picked[0].name, picked[1].name);
renderComparisonReport(rep);
const out = document.getElementById('compare-result');
if (out && typeof out.scrollIntoView === 'function') {
out.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
NS.ui.showToast('✅', lang === 'pl' ? 'Wygenerowano raport porównania 2 plików' : 'Comparison report generated');
} catch (_) {
NS.ui.showToast('❌', lang === 'pl' ? 'Nie udało się odczytać plików do porównania' : 'Failed to read files for comparison');
}
}
NS.views = NS.views || {};
NS.views.compare = {
renderFilesAndCompare,
renderComparisonReport,
runCompareFromSelects,
compareTwoDiskFiles
};
})(typeof window !== 'undefined' ? window : globalThis);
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
(function (root) {
'use strict';
const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
const appState = {
files: [],
mergeSummary: null,
mergedRawTrips: [],
stitchOptions: {
enabled: true,
maxGapMinutes: 10,
requireSameArea: true
},
addressMode: 'exact',
stitchedTrips: [],
stitchStats: null,
filterState: NS.filters.createDefaultFilterState(),
filteredTrips: [],
activeStats: null,
activeTab: 'ov',
searchSuggestions: [],
searchActiveIdx: -1,
theme: 'light',
isDemo: false,
yearCardPreset: 'year',
yearCardData: null,
lastImportCounts: null,
pendingMapperFile: null,
mapperState: null,
refuels: [],
applyFuelCorrection: false,
manualCorrPct: null,
fuelType: 'petrol'
};
function applyTheme(theme) {
const resolved = theme === 'dark' ? 'dark' : 'light';
appState.theme = resolved;
document.documentElement.setAttribute('data-theme', resolved);
try { localStorage.setItem('myautostats_theme', resolved); } catch (_) {}
}
function toggleTheme() {
const next = appState.theme === 'dark' ? 'light' : 'dark';
applyTheme(next);
NS.db.saveSetting('theme', next);
if (appState.activeStats && NS.views && NS.views.analytics) {
NS.views.analytics.renderAnalytics(appState.filteredTrips, appState.activeStats, { addressMode: appState.addressMode });
}
if (document.getElementById('year-card-modal')?.classList.contains('open')) {
renderYearCardModal();
}
}
function syncPrivacyMaskUI() {
const isMasked = appState.addressMode === 'masked';
const { t } = NS.i18n;
const lbl = isMasked ? t('btnMaskOn') : t('btnMaskOff');
const tip = t('btnMaskTip');
const btn = document.getElementById('privacy-mask-btn');
const mobBtn = document.getElementById('mob-privacy-btn');
const span = document.getElementById('i-btn-mask');
const mobSpan = document.getElementById('i-mob-mask');
if (btn) {
btn.classList.toggle('on', isMasked);
btn.title = tip;
btn.setAttribute('aria-pressed', String(isMasked));
}
if (mobBtn) {
mobBtn.classList.toggle('on', isMasked);
mobBtn.setAttribute('aria-pressed', String(isMasked));
}
if (span) span.textContent = lbl;
if (mobSpan) mobSpan.textContent = lbl;
}
function trackEvent(name, data) {
try {
if (typeof window !== 'undefined' && Array.isArray(window.dataLayer)) {
window.dataLayer.push(Object.assign({ event: name }, data && typeof data === 'object' ? data : {}));
}
} catch (_) {}
}
function togglePrivacyMask() {
const nextMasked = appState.addressMode !== 'masked';
appState.addressMode = nextMasked ? 'masked' : 'exact';
NS.db.saveSetting('privacyMask', nextMasked);
trackEvent('privacy_mask_toggle', { enabled: nextMasked });
syncPrivacyMaskUI();
closeSearchSuggest();
if (appState.files.length) {
applyFiltersAndRender();
}
const lang = NS.i18n.getLang();
NS.ui.showToast(
nextMasked ? '🕵️' : '👁️',
nextMasked
? (lang === 'pl' ? 'Tryb do screenów włączony: ukryto ulice, numery i VIN' : 'Privacy mode on: streets, numbers & VINs hidden')
: (lang === 'pl' ? 'Przywrócono pełne adresy' : 'Full addresses restored'),
2800
);
}
function toggleMobileMenu() {
document.getElementById('mob-menu')?.classList.toggle('open');
}
function closeMobileMenu() {
document.getElementById('mob-menu')?.classList.remove('open');
}
function toggleFilterDrawer() {
const drawer = document.getElementById('f-drawer');
const btn = document.getElementById('f-drawer-btn');
if (drawer) {
const open = drawer.classList.toggle('open');
if (btn) {
btn.classList.toggle('on', open);
btn.setAttribute('aria-expanded', String(open));
}
}
}
function showImportStatus(msg) {
const bar = document.getElementById('csv-import-status');
const txt = document.getElementById('csv-import-status-txt');
if (!bar || !txt) return;
txt.textContent = msg;
bar.classList.add('show');
}
function hideImportStatus() {
document.getElementById('csv-import-status')?.classList.remove('show');
}
function buildDemoCSV() {
const header = 'Wyjazd;;Cel;;Przejechany dystans (km);Zużycie paliwa (l/100km);Kategoria podróży';
const places = {
home: 'ul. Lipowa 12, 32-020 Wieliczka, województwo małopolskie, Polska',
bakery: 'ul. Słowackiego 4, 32-020 Wieliczka, województwo małopolskie, Polska',
parcel: 'ul. Dembowskiego 22, 32-020 Wieliczka, województwo małopolskie, Polska',
work: 'Aleja Pokoju 44, 31-564 Kraków, województwo małopolskie, Polska',
shop: 'ul. Zakopiańska 62, 30-418 Kraków, województwo małopolskie, Polska',
gym: 'ul. Pawia 18, 31-154 Kraków, województwo małopolskie, Polska',
station: 'ul. Wielicka 88, 30-552 Kraków, województwo małopolskie, Polska',
parents: 'ul. Chorzowska 107, 40-101 Katowice, województwo śląskie, Polska',
sea: 'Aleja Grunwaldzka 211, 80-266 Gdańsk, województwo pomorskie, Polska',
lake: 'ul. Krupówki 28, 34-500 Zakopane, województwo małopolskie, Polska'
};
const fmtIso = d => {
const p = n => String(n).padStart(2, '0');
const offMin = -d.getTimezoneOffset();
const sign = offMin >= 0 ? '+' : '-';
const absMin = Math.abs(offMin);
const tz = `${sign}${p(Math.floor(absMin / 60))}:${p(absMin % 60)}`;
return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:00.000${tz}`;
};
const fmtNum = n => n.toFixed(1).replace('.', ',');
const rows = [header];
const now = new Date();
const startYear = now.getFullYear();
const startMonth = now.getMonth() - 7;
let seed = 42;
const rnd = () => {
seed = (seed * 1664525 + 1013904223) % 4294967296;
return seed / 4294967296;
};
const addTrip = (from, to, startD, durMin, dist, fuel) => {
const endD = new Date(startD.getTime() + durMin * 60000);
rows.push(`${from};${fmtIso(startD)};${to};${fmtIso(endD)};${fmtNum(dist)};${fmtNum(fuel)};Prywatne`);
};
for (let mOff = 0; mOff < 8; mOff++) {
const ref = new Date(startYear, startMonth + mOff, 1);
const yr = ref.getFullYear();
const mo = ref.getMonth();
const isCold = mo <= 2 || mo >= 10;
const coldPenalty = isCold ? 0.9 : 0;
for (let day = 2; day <= 27; day += 2) {
const d = new Date(yr, mo, day, 7, 35 + Math.floor(rnd() * 25));
const dow = d.getDay();
if (dow >= 1 && dow <= 5) {
addTrip(places.home, places.work, d, 29 + Math.floor(rnd() * 14), 18.4 + rnd() * 1.4, 4.4 + coldPenalty + rnd() * 0.9);
const back = new Date(yr, mo, day, 16, 20 + Math.floor(rnd() * 35));
if (day % 6 === 0) {
addTrip(places.work, places.station, back, 16, 9.8, 5.1 + coldPenalty + rnd() * 0.7);
const leg2 = new Date(back.getTime() + 22 * 60000);
addTrip(places.station, places.home, leg2, 13, 8.9, 4.2 + coldPenalty + rnd() * 0.6);
} else {
addTrip(places.work, places.home, back, 26 + Math.floor(rnd() * 12), 18.6 + rnd() * 1.1, 4.6 + coldPenalty + rnd() * 0.8);
}
if (day % 4 === 0) {
const eve = new Date(yr, mo, day, 19, 10);
addTrip(places.home, places.shop, eve, 14, 7.6, 5.8 + coldPenalty + rnd() * 1.1);
addTrip(places.shop, places.home, new Date(eve.getTime() + 55 * 60000), 13, 7.5, 4.7 + coldPenalty + rnd() * 0.8);
}
if (day % 6 === 2) {
const sh = new Date(yr, mo, day, 20, 5);
const d1 = 1.1 + rnd() * 1.3;
addTrip(places.home, places.bakery, sh, 6, d1, 9.2 + coldPenalty * 2.2 + rnd() * 2.4);
addTrip(places.bakery, places.home, new Date(sh.getTime() + 28 * 60000), 5, d1 + 0.1, 6.4 + coldPenalty * 1.1 + rnd() * 1.2);
}
} else if (day === 12 || day === 24) {
const w1 = new Date(yr, mo, day, 10, 15);
addTrip(places.home, places.gym, w1, 20, 11.4, 4.9 + coldPenalty + rnd() * 0.7);
addTrip(places.gym, places.home, new Date(w1.getTime() + 95 * 60000), 19, 11.2, 4.5 + coldPenalty + rnd() * 0.6);
} else if (day === 6 || day === 18) {
const p1 = new Date(yr, mo, day, 11, 10);
addTrip(places.home, places.parcel, p1, 7, 2.1 + rnd() * 0.6, 8.6 + coldPenalty * 1.8 + rnd() * 1.7);
addTrip(places.parcel, places.home, new Date(p1.getTime() + 35 * 60000), 6, 2.2 + rnd() * 0.5, 5.9 + coldPenalty * 0.9 + rnd() * 1.1);
}
}
if (mOff % 2 === 0) {
const hw = new Date(yr, mo, 15, 9, 0);
addTrip(places.home, places.parents, hw, 102, 142.5, 5.9 + coldPenalty * 0.6);
addTrip(places.parents, places.home, new Date(yr, mo, 16, 17, 15), 98, 143.1, 5.7 + coldPenalty * 0.6);
} else if (mOff === 3) {
const vac = new Date(yr, mo, 19, 7, 30);
addTrip(places.home, places.sea, vac, 215, 344.2, 6.4);
addTrip(places.sea, places.home, new Date(yr, mo, 22, 14, 40), 220, 346.0, 6.2);
} else if (mOff === 5) {
const lk = new Date(yr, mo, 10, 8, 20);
addTrip(places.home, places.lake, lk, 185, 258.4, 5.3);
addTrip(places.lake, places.home, new Date(yr, mo, 12, 16, 0), 180, 257.9, 5.1);
}
}
return rows.join('\n');
}
function loadDemoData() {
const rawText = buildDemoCSV();
const parsed = NS.csvParser.parseToyotaCSV(rawText, 'demo_mytoyota_2026.csv');
appState.isDemo = true;
trackEvent('demo_start', { source: 'app' });
appState.mergeSummary = null;
appState.files = [{
id: 'demo_dataset',
name: 'demo_mytoyota_2026.csv',
size: rawText.length,
addedAt: Date.now(),
rawText,
trips: parsed.trips
}];
resetFilterControlsQuiet();
showAppView();
goTab('ov');
recomputeAll(true);
const demoBadge = document.getElementById('demo-badge');
if (demoBadge) demoBadge.style.display = 'inline-block';
if (typeof window !== 'undefined' && window.scrollTo) {
window.scrollTo({ top: 0, behavior: 'smooth' });
}
NS.ui.showToast('⚡', NS.i18n.getLang() === 'pl'
? `Tryb Demo aktywny (${parsed.trips.length} przykładowych tras)`
: `Demo mode active (${parsed.trips.length} sample trips)`, 3800);
}
function getFiles() {
return appState.files;
}
function parseStoredFileRecord(rec) {
let parsed = null;
if (rec && rec.mapperMapping && NS.csvMapper) {
parsed = NS.csvMapper.parseMappedCSV(rec.rawText, rec.mapperMapping, rec.name);
}
if (!parsed || !parsed.trips || !parsed.trips.length) {
parsed = NS.csvParser.parseCSV(rec.rawText, rec.name);
}
if ((!parsed.trips || !parsed.trips.length) && NS.csvMapper) {
const insp = NS.csvMapper.inspectCSV(rec.rawText);
if (insp.matchedProfile && insp.matchedProfile.mapping) {
parsed = NS.csvMapper.parseMappedCSV(rec.rawText, insp.matchedProfile.mapping, rec.name);
}
}
return { ...rec, brand: parsed.brand, trips: parsed.trips };
}
async function init() {
NS.ui.bindTooltips(document.body);
bindGlobalEvents();
registerServiceWorker();
let savedTheme = null;
try { savedTheme = localStorage.getItem('myautostats_theme'); } catch (_) {}
if (savedTheme === 'light' || savedTheme === 'dark') {
applyTheme(savedTheme);
}
const htmlDataset = document.documentElement ? document.documentElement.dataset : null;
const initLang = (htmlDataset && htmlDataset.initialLang) || root.__INITIAL_LANG__;
if (initLang) {
NS.i18n.setLang(initLang);
}
syncPrivacyMaskUI();
syncHintsUI();
syncUnitUI();
let settings = {};
try {
settings = (await NS.db.getSettings()) || {};
} catch (_) {
settings = {};
}
const resolvedTheme = savedTheme === 'light' || savedTheme === 'dark'
? savedTheme
: (settings.theme === 'dark' ? 'dark' : 'light');
applyTheme(resolvedTheme);
if (initLang) {
NS.i18n.setLang(initLang);
} else if (settings.lang) {
NS.i18n.setLang(settings.lang);
} else if (htmlDataset && htmlDataset.multipage === 'true' && typeof navigator !== 'undefined' && navigator.language) {
NS.i18n.setLang(navigator.language.toLowerCase().startsWith('pl') ? 'pl' : 'en');
}
const activeLang = NS.i18n.getLang();
document.documentElement.lang = activeLang;
document.querySelectorAll('.lang-btn').forEach(btn => {
btn.classList.toggle('on', btn.dataset.lang === activeLang);
});
if (settings.stitchOptions) {
appState.stitchOptions = Object.assign(appState.stitchOptions, settings.stitchOptions);
}
if (settings.privacyMask) {
appState.addressMode = 'masked';
}
if (settings.applyFuelCorrection) appState.applyFuelCorrection = true;
if (settings.manualCorrPct !== undefined && settings.manualCorrPct !== null && settings.manualCorrPct !== '') {
appState.manualCorrPct = Number(settings.manualCorrPct);
}
if (settings.fuelType === 'diesel' || settings.fuelType === 'lpg' || settings.fuelType === 'petrol') {
appState.fuelType = settings.fuelType;
}
NS.ui.setHintsEnabled(settings.hintsEnabled !== false);
if (NS.db && typeof NS.db.getAllRefuels === 'function') {
try {
appState.refuels = await NS.db.getAllRefuels();
} catch (_) {
appState.refuels = [];
}
}
syncSettingsControls();
applyI18nToDOM();
syncPrivacyMaskUI();
syncHintsUI();
syncUnitUI();
if (NS.db && typeof NS.db.isBlocked === 'function' && NS.db.isBlocked()) {
NS.ui.showToast('⚠️', activeLang === 'pl'
? 'Zamknij starszą kartę MyAutoStats, aby odblokować zapis w przeglądarce (teraz działa tryb RAM).'
: 'Close an older MyAutoStats tab to finish upgrading local storage (using temporary RAM mode).', 6000);
}
let savedFiles = [];
try {
savedFiles = await NS.db.getAllFiles();
} catch (_) {
savedFiles = [];
}
if (savedFiles && savedFiles.length) {
appState.files = savedFiles.map(parseStoredFileRecord).filter(f => f.trips.length > 0);
if (appState.files.length) {
showAppView();
goTab('ov');
recomputeAll(true);
return;
}
}
showUploadView();
}
function registerServiceWorker() {
try {
if (
typeof navigator !== 'undefined' &&
'serviceWorker' in navigator &&
document.documentElement &&
document.documentElement.dataset &&
document.documentElement.dataset.multipage === 'true' &&
(location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')
) {
navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
window.addEventListener('appinstalled', () => {
trackEvent('pwa_install', { source: 'app' });
});
}
} catch (_) {}
}
let globalEventsBound = false;
function parseDeclArg(raw, el, event) {
const s = raw.trim();
if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
return s.slice(1, -1);
}
if (s === 'true') return true;
if (s === 'false') return false;
if (s === 'event') return event;
if (s === 'this') return el;
if (s === 'this.value') return el.value;
if (s === 'this.checked') return Boolean(el.checked);
if (s.startsWith('this.dataset.')) {
const key = s.slice('this.dataset.'.length);
return el.dataset ? el.dataset[key] : undefined;
}
if (/^-?\d+(?:\.\d+)?$/.test(s)) return Number(s);
return s;
}
function splitDeclArgs(argsStr) {
const res = [];
let cur = '';
let inQuote = null;
for (let i = 0; i < argsStr.length; i++) {
const ch = argsStr[i];
if (inQuote) {
cur += ch;
if (ch === inQuote && argsStr[i - 1] !== '\\') inQuote = null;
} else if (ch === "'" || ch === '"') {
inQuote = ch;
cur += ch;
} else if (ch === ',') {
res.push(cur);
cur = '';
} else {
cur += ch;
}
}
if (cur.trim() !== '') res.push(cur);
return res;
}
function runDeclarativeExpr(expr, el, event) {
let stopped = false;
const stmts = expr.split(';').map(s => s.trim()).filter(Boolean);
for (let stmt of stmts) {
if (stmt.startsWith('if (event.target === this)')) {
if (event.target !== el) continue;
stmt = stmt.slice('if (event.target === this)'.length).trim();
}
if (stmt === 'event.stopPropagation()') {
if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
stopped = true;
continue;
}
const clickMatch = stmt.match(/^document\.getElementById\(['"]([^'"]+)['"]\)\.click\(\)$/);
if (clickMatch) {
document.getElementById(clickMatch[1])?.click();
continue;
}
const callMatch = stmt.match(/^(?:MyAutoStats|Roadlytics)\.([A-Za-z0-9_.]+)\((.*)\)$/);
if (callMatch) {
const pathParts = callMatch[1].split('.');
let ctx = root.MyAutoStats || root.Roadlytics;
let fn = ctx;
for (let i = 0; i < pathParts.length; i++) {
ctx = fn;
fn = fn ? fn[pathParts[i]] : undefined;
}
if (typeof fn === 'function') {
const rawArgs = callMatch[2].trim() ? splitDeclArgs(callMatch[2]) : [];
const args = rawArgs.map(a => parseDeclArg(a, el, event));
fn.apply(ctx, args);
}
}
}
return stopped;
}
function bindDeclarativeEvents() {
if (typeof document === 'undefined' || typeof document.addEventListener !== 'function') return;
const bindings = [
['click', 'data-onclick'],
['change', 'data-onchange'],
['input', 'data-oninput'],
['keydown', 'data-onkeydown'],
['focusin', 'data-onfocus'],
['submit', 'data-onsubmit']
];
for (const [evName, attrName] of bindings) {
document.addEventListener(evName, e => {
let node = e && e.target;
if (node && node.nodeType && node.nodeType !== 1) node = node.parentElement;
while (node && node !== document) {
const expr = typeof node.getAttribute === 'function' ? node.getAttribute(attrName) : null;
if (expr) {
const stopped = runDeclarativeExpr(expr, node, e);
if (stopped) break;
}
node = node.parentElement;
}
});
}
}
function bindGlobalEvents() {
if (globalEventsBound) return;
globalEventsBound = true;
bindDeclarativeEvents();
document.addEventListener('click', e => {
const a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
if (!a) return;
const href = a.getAttribute('href') || '';
const lang = NS.i18n.getLang();
const loc = a.getAttribute('data-cta-loc') || '';
const partner = a.getAttribute('data-affiliate-partner') || '';
const payload = loc ? { source: 'app', lang, loc } : { source: 'app', lang };
if (partner) {
const affPayload = loc ? { source: 'app', lang, partner, loc } : { source: 'app', lang, partner };
trackEvent('outbound_affiliate', affPayload);
} else if (href.indexOf('mubi.pl') !== -1) trackEvent('outbound_mubi', payload);
else if (href.indexOf('buycoffee.to') !== -1) trackEvent('outbound_coffee', payload);
});
const finput = document.getElementById('finput');
const finputAdd = document.getElementById('finput-add');
const finputCmp = document.getElementById('finput-cmp');
const finputBackup = document.getElementById('finput-backup');
const dz = document.getElementById('dropz');
if (finput) finput.addEventListener('change', e => handleFilesUpload(e.target.files));
if (finputAdd) finputAdd.addEventListener('change', e => handleFilesUpload(e.target.files));
if (finputBackup) finputBackup.addEventListener('change', e => {
importJsonBackupFile(e.target.files && e.target.files[0]);
e.target.value = '';
});
if (finputCmp) finputCmp.addEventListener('change', e => {
NS.views.compare.compareTwoDiskFiles(e.target.files);
e.target.value = '';
});
if (dz) {
dz.addEventListener('click', e => {
if (e.target && e.target.closest && e.target.closest('label, button, input')) return;
document.getElementById('finput')?.click();
});
dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('ov'); });
dz.addEventListener('dragleave', () => dz.classList.remove('ov'));
dz.addEventListener('drop', e => {
e.preventDefault();
dz.classList.remove('ov');
handleFilesUpload(e.dataTransfer.files);
});
}
let globalDragDepth = 0;
const isFileDrag = e => {
const types = e && e.dataTransfer && e.dataTransfer.types;
return Boolean(types && Array.from(types).includes('Files'));
};
const isAppVisible = () => {
const appEl = document.getElementById('app');
return Boolean(appEl && appEl.style.display !== 'none' && getComputedStyle(appEl).display !== 'none');
};
const setGlobalDropOverlay = show => {
const ov = document.getElementById('global-drop-overlay');
if (ov) ov.classList.toggle('show', Boolean(show));
};
document.addEventListener('dragenter', e => {
if (!isAppVisible() || !isFileDrag(e)) return;
e.preventDefault();
globalDragDepth++;
setGlobalDropOverlay(true);
});
document.addEventListener('dragover', e => {
if (!isAppVisible() || !isFileDrag(e)) return;
e.preventDefault();
});
document.addEventListener('dragleave', e => {
if (!isAppVisible() || !isFileDrag(e)) return;
globalDragDepth = Math.max(0, globalDragDepth - 1);
if (globalDragDepth === 0) setGlobalDropOverlay(false);
});
document.addEventListener('drop', e => {
if (!isAppVisible() || !isFileDrag(e)) return;
e.preventDefault();
globalDragDepth = 0;
setGlobalDropOverlay(false);
if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
handleFilesUpload(e.dataTransfer.files);
}
});
document.addEventListener('keydown', e => {
if (e.key !== 'Enter' && e.key !== ' ') return;
const el = e.target;
if (el && el.tagName === 'LABEL' && el.getAttribute('role') === 'button' && el.htmlFor) {
e.preventDefault();
document.getElementById(el.htmlFor)?.click();
}
});
document.addEventListener('click', e => {
const wrap = document.getElementById('expWrap');
if (wrap && !wrap.contains(e.target)) {
document.getElementById('expMenu')?.classList.remove('open');
}
const uWrap = document.getElementById('unitWrap');
if (uWrap && !uWrap.contains(e.target)) {
document.getElementById('unitMenu')?.classList.remove('open');
document.getElementById('unitBtn')?.setAttribute('aria-expanded', 'false');
}
const sWrap = document.getElementById('searchWrap');
if (sWrap && !sWrap.contains(e.target)) {
closeSearchSuggest();
}
const mobMenu = document.getElementById('mob-menu');
const mobBtn = document.getElementById('mob-menu-btn');
if (mobMenu && mobMenu.classList.contains('open') && !mobMenu.contains(e.target) && (!mobBtn || !mobBtn.contains(e.target))) {
closeMobileMenu();
}
});
document.addEventListener('keydown', e => {
if (e.key === 'Escape') {
closeHelpModal();
closeYearCardModal();
closeCsvMapper();
closeMobileMenu();
document.getElementById('expMenu')?.classList.remove('open');
document.getElementById('unitMenu')?.classList.remove('open');
document.getElementById('unitBtn')?.setAttribute('aria-expanded', 'false');
}
});
}
function syncUploadSavedBanner() {
const banner = document.getElementById('upload-saved-banner');
const txt = document.getElementById('upload-saved-txt');
if (!banner || !txt) return;
if (!appState.files.length || appState.isDemo) {
banner.style.display = 'none';
return;
}
const lang = NS.i18n.getLang();
const nFiles = appState.files.length;
const nTrips = appState.stitchedTrips ? appState.stitchedTrips.length : 0;
let rangeStr = '';
if (appState.stitchedTrips && appState.stitchedTrips.length) {
const minMs = Math.min(...appState.stitchedTrips.map(t => t.fromMs));
const maxMs = Math.max(...appState.stitchedTrips.map(t => t.fromMs));
const fmtYM = ms => {
const d = new Date(ms);
return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};
rangeStr = ` · ${fmtYM(minMs)} – ${fmtYM(maxMs)}`;
}
if (lang === 'pl') {
const fWord = nFiles === 1 ? 'plik CSV' : (nFiles < 5 ? 'pliki CSV' : 'plików CSV');
txt.innerHTML = `W pamięci przeglądarki masz już <strong>${nFiles} ${fWord}</strong> (${nTrips} tras${rangeStr}). Wgranie kolejnego pliku <strong>dołączy</strong> go do obecnej bazy.`;
} else {
const fWord = nFiles === 1 ? 'CSV file' : 'CSV files';
txt.innerHTML = `You already have <strong>${nFiles} ${fWord}</strong> saved locally (${nTrips} trips${rangeStr}). Uploading another file will <strong>append</strong> it to your current database.`;
}
const backBtn = document.getElementById('i-btn-back-cockpit');
if (backBtn) backBtn.textContent = lang === 'pl' ? 'Wróć do kokpitu →' : 'Back to cockpit →';
const clrBtn = document.getElementById('i-btn-clear-upload');
if (clrBtn) clrBtn.textContent = lang === 'pl' ? 'Wyczyść bazę' : 'Clear database';
banner.style.display = 'flex';
}
function showUploadView() {
const up = document.getElementById('upload');
const app = document.getElementById('app');
if (up) { up.style.display = 'flex'; up.removeAttribute('aria-hidden'); }
if (app) { app.style.display = 'none'; app.setAttribute('aria-hidden', 'true'); }
syncUploadSavedBanner();
if (typeof window !== 'undefined' && window.scrollTo) window.scrollTo(0, 0);
}
function showAppView() {
const up = document.getElementById('upload');
const app = document.getElementById('app');
if (up) { up.style.display = 'none'; up.setAttribute('aria-hidden', 'true'); }
if (app) { app.style.display = 'block'; app.removeAttribute('aria-hidden'); }
}
function formatImportStatusMsg(newAdded, skippedDups, lang) {
if (lang === 'pl') {
const plNew = (n) => {
if (n === 1) return 'nowy przejazd';
const m10 = n % 10, m100 = n % 100;
if (m10 >= 2 && m10 <= 4 && !(m100 >= 12 && m100 <= 14)) return 'nowe przejazdy';
return 'nowych przejazdów';
};
const plDup = (n) => {
if (n === 1) return 'duplikat';
const m10 = n % 10, m100 = n % 100;
if (m10 >= 2 && m10 <= 4 && !(m100 >= 12 && m100 <= 14)) return 'duplikaty';
return 'duplikatów';
};
return `Dodano ${newAdded} ${plNew(newAdded)}, pominięto ${skippedDups} ${plDup(skippedDups)}`;
}
return `Added ${newAdded} new ${newAdded === 1 ? 'trip' : 'trips'}, skipped ${skippedDups} ${skippedDups === 1 ? 'duplicate' : 'duplicates'}`;
}
function showUploadError(title, desc, hint, showMapperBtn) {
const box = document.getElementById('upload-err');
if (!box) return;
document.getElementById('uerr-title-txt').textContent = title;
document.getElementById('uerr-desc-txt').textContent = desc;
const h = document.getElementById('uerr-hint-txt');
h.textContent = hint || '';
h.style.display = hint ? 'block' : 'none';
const mb = document.getElementById('uerr-mapper-btn');
if (mb) {
mb.style.display = showMapperBtn ? 'inline-flex' : 'none';
mb.textContent = NS.i18n.getLang() === 'pl' ? 'Mapuj kolumny ręcznie →' : 'Map CSV columns manually →';
}
box.style.display = 'flex';
}
function hideUploadError() {
const box = document.getElementById('upload-err');
if (box) box.style.display = 'none';
}
async function handleFilesUpload(fileList) {
hideUploadError();
if (!fileList || !fileList.length) return;
const filesArr = Array.from(fileList);
const loading = document.getElementById('loading');
if (loading) loading.style.display = 'flex';
const parsedBatch = [];
let uploadedRawRows = 0;
let lastError = null;
let lastErrorCode = 'unknown';
const wasDemo = appState.isDemo;
const prevUnique = wasDemo ? 0 : (appState.mergeSummary ? appState.mergeSummary.uniqueCount : 0);
try {
for (const file of filesArr) {
const ext = file.name.split('.').pop().toLowerCase();
if (ext !== 'csv') {
lastError = NS.i18n.getLang() === 'pl'
? `Plik "${file.name}" nie ma rozszerzenia .csv.`
: `File "${file.name}" is not a .csv file.`;
lastErrorCode = 'not_csv';
continue;
}
if (file.size > 20 * 1024 * 1024) {
lastError = NS.i18n.getLang() === 'pl'
? `Plik "${file.name}" jest większy niż 20 MB.`
: `File "${file.name}" exceeds 20 MB.`;
lastErrorCode = 'too_large';
continue;
}
const rawText = await new Promise((res, rej) => {
const reader = new FileReader();
reader.onload = e => res(e.target.result);
reader.onerror = () => rej(new Error(NS.i18n.getLang() === 'pl'
? `Błąd odczytu pliku "${file.name}".`
: `Failed to read file "${file.name}".`));
reader.readAsText(file, 'UTF-8');
});
let parsed = NS.csvParser.parseCSV(rawText, file.name);
let mapperMapping = null;
if ((!parsed.trips || !parsed.trips.length) && NS.csvMapper) {
const insp = NS.csvMapper.inspectCSV(rawText);
if (insp.matchedProfile && insp.matchedProfile.mapping) {
const mp = NS.csvMapper.parseMappedCSV(rawText, insp.matchedProfile.mapping, file.name);
if (mp.trips.length) {
parsed = mp;
mapperMapping = insp.matchedProfile.mapping;
}
}
if (!parsed.trips.length && insp.headerCells.length >= 2 && insp.rows.length > 0) {
appState.pendingMapperFile = { file, rawText };
lastErrorCode = 'unrecognized_format';
lastError = NS.i18n.getLang() === 'pl'
? `Nie rozpoznano automatycznie układu kolumn w "${file.name}". Możesz ręcznie wskazać kolumny w mapowaniu CSV.`
: `Could not auto-detect columns in "${file.name}". You can map the columns manually in the CSV Mapper.`;
continue;
}
}
if (!parsed.trips.length) {
lastError = NS.i18n.getLang() === 'pl'
? `Nie znaleziono prawidłowych przejazdów (MyToyota / Lexus Link+ / Volvo Cars) w "${file.name}".`
: `No valid trips (MyToyota / Lexus Link+ / Volvo Cars) found in "${file.name}".`;
lastErrorCode = 'no_trips';
continue;
}
parsedBatch.push({ file, rawText, brand: parsed.brand, trips: parsed.trips, mapperMapping });
uploadedRawRows += parsed.trips.length;
}
if (parsedBatch.length > 0) {
if (wasDemo) {
appState.isDemo = false;
appState.files = [];
appState.mergeSummary = null;
const demoBadge = document.getElementById('demo-badge');
if (demoBadge) demoBadge.style.display = 'none';
}
for (const item of parsedBatch) {
const { file, rawText, trips, mapperMapping } = item;
const existingIdx = appState.files.findIndex(f => f.name === file.name && f.size === file.size);
const id = existingIdx >= 0 ? appState.files[existingIdx].id : `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const record = {
id,
name: file.name,
size: file.size,
addedAt: Date.now(),
rawText,
trips,
mapperMapping: mapperMapping || undefined
};
if (existingIdx >= 0) appState.files[existingIdx] = record;
else appState.files.push(record);
await NS.db.saveFile({
id: record.id,
name: record.name,
size: record.size,
addedAt: record.addedAt,
rawText: record.rawText,
mapperMapping: record.mapperMapping
});
}
}
} catch (err) {
lastError = err && err.message ? err.message : String(err);
lastErrorCode = 'read_error';
} finally {
if (loading) loading.style.display = 'none';
const fi = document.getElementById('finput');
const fia = document.getElementById('finput-add');
if (fi) fi.value = '';
if (fia) fia.value = '';
}
const addedCount = parsedBatch.length;
if (!addedCount) {
if (lastErrorCode === 'unrecognized_format' && appState.pendingMapperFile && NS.csvMapper) {
if (!appState.files.length) {
showUploadError(
NS.i18n.getLang() === 'pl' ? 'Niestandardowy format CSV' : 'Custom CSV format',
lastError,
'',
true
);
}
openCsvMapper(appState.pendingMapperFile.file, appState.pendingMapperFile.rawText);
return;
}
trackEvent('csv_upload_err', { source: 'app', reason: lastErrorCode });
const errMsg = lastError || (NS.i18n.getLang() === 'pl'
? 'Sprawdź czy plik pochodzi z MyToyota / Lexus Link+ (Przejazdy → Eksportuj do Excela) albo Volvo Cars (Dziennik podróży → CSV).'
: 'Make sure the file is exported from MyToyota / Lexus Link+ (Trips → Export to Excel) or Volvo Cars (Driving journal → CSV).');
if (!appState.files.length) {
showUploadError(
NS.i18n.getLang() === 'pl' ? 'Nie wczytano danych' : 'Failed to load CSV',
errMsg,
'',
Boolean(appState.pendingMapperFile)
);
}
NS.ui.showToast('⚠️', errMsg, 4500);
return;
}
resetFilterControlsQuiet();
showAppView();
goTab('ov');
recomputeAll(true);
const nowUnique = appState.mergeSummary ? appState.mergeSummary.uniqueCount : 0;
const newAdded = Math.max(0, nowUnique - prevUnique);
const skippedDups = Math.max(0, uploadedRawRows - newAdded);
appState.lastImportCounts = { newAdded, skippedDups };
const msg = formatImportStatusMsg(newAdded, skippedDups, NS.i18n.getLang());
showImportStatus(msg);
NS.ui.showToast('✅', msg, 4500);
const batchBrands = new Set(parsedBatch.map(it => it.brand || 'unknown'));
const batchBrand = batchBrands.size === 1 ? Array.from(batchBrands)[0] : 'mixed';
trackEvent('csv_upload_ok', { source: 'app', brand: batchBrand, files: addedCount });
if (typeof window !== 'undefined' && window.scrollTo) {
window.scrollTo({ top: 0, behavior: 'smooth' });
}
if (lastErrorCode === 'unrecognized_format' && appState.pendingMapperFile && NS.csvMapper) {
openCsvMapper(appState.pendingMapperFile.file, appState.pendingMapperFile.rawText);
}
}
async function removeFile(fileId) {
appState.files = appState.files.filter(f => f.id !== fileId);
await NS.db.deleteFile(fileId);
if (!appState.files.length) {
appState.mergeSummary = null;
appState.mergedRawTrips = [];
appState.stitchedTrips = [];
showUploadView();
return;
}
recomputeAll(true);
NS.ui.showToast('🗑️', NS.i18n.getLang() === 'pl' ? 'Plik usunięty z bazy' : 'File removed');
}
async function clearAllDatabase() {
appState.isDemo = false;
const demoBadge = document.getElementById('demo-badge');
if (demoBadge) demoBadge.style.display = 'none';
appState.files = [];
appState.refuels = [];
appState.applyFuelCorrection = false;
appState.manualCorrPct = null;
appState.mergeSummary = null;
appState.mergedRawTrips = [];
appState.stitchedTrips = [];
appState.filterState = NS.filters.createDefaultFilterState();
await Promise.all([
NS.db.clearFiles(),
NS.db.clearRefuels(),
NS.db.saveSetting('applyFuelCorrection', false),
NS.db.saveSetting('manualCorrPct', '')
]);
updateTopbarAndBadges();
showUploadView();
}
function recomputeAll(rebuildAdvOptions) {
const merged = NS.merge.mergeFileRecords(appState.files);
appState.mergedRawTrips = merged.trips;
appState.mergeSummary = merged.summary;
const stitched = NS.stitch.stitchTrips(appState.mergedRawTrips, appState.stitchOptions);
appState.stitchedTrips = stitched.trips;
appState.stitchStats = stitched.stats;
if (rebuildAdvOptions) {
buildAdvancedFilterCheckboxes(appState.stitchedTrips);
}
syncYearCardButton();
applyFiltersAndRender();
}
function getActiveFuelCorrectionFactor() {
if (!appState.applyFuelCorrection || appState.isDemo) return 1;
if (appState.manualCorrPct !== null && Number.isFinite(appState.manualCorrPct)) {
return Math.max(0.7, Math.min(1.4, 1 + appState.manualCorrPct / 100));
}
if (NS.views && NS.views.fuelLog && typeof NS.views.fuelLog.computeFuelLogSummary === 'function') {
return NS.views.fuelLog.computeFuelLogSummary(appState.refuels, appState.stitchedTrips, { fuelType: appState.fuelType }).correctionFactor;
}
return 1;
}
function applyFiltersAndRender() {
appState.filteredTrips = NS.filters.applyGlobalFilters(appState.stitchedTrips, appState.filterState);
const corrFactor = getActiveFuelCorrectionFactor();
const displayTrips = (corrFactor !== 1 && NS.stats.applyFuelCorrection)
? NS.stats.applyFuelCorrection(appState.filteredTrips, corrFactor)
: appState.filteredTrips;
appState.activeStats = NS.stats.computeStats(appState.filteredTrips, {
addressMode: appState.addressMode,
fuelCorrectionFactor: corrFactor,
fuelType: appState.fuelType
});
updateTopbarAndBadges();
updateStitchUI();
updateFilterUI();
const visibleRefuels = appState.isDemo ? [] : appState.refuels;
const opts = { addressMode: appState.addressMode, units: NS.utils.getUnits(), isDemo: appState.isDemo, refuelsCount: visibleRefuels.length };
NS.views.overview.renderOverview(displayTrips, appState.activeStats, opts);
NS.views.trips.renderTripsTable(displayTrips, opts);
NS.views.analytics.renderAnalytics(displayTrips, appState.activeStats, opts);
NS.views.compare.renderFilesAndCompare(appState.files, appState.mergeSummary, opts);
if (NS.views && NS.views.fuelLog && typeof NS.views.fuelLog.renderFuelLog === 'function') {
NS.views.fuelLog.renderFuelLog(visibleRefuels, appState.stitchedTrips, appState.activeStats, {
units: opts.units,
fuelType: appState.fuelType,
applyFuelCorrection: appState.isDemo ? false : appState.applyFuelCorrection,
manualCorrPct: appState.isDemo ? null : appState.manualCorrPct
});
}
}
function updateTopbarAndBadges() {
const s = appState.activeStats;
const tsub = document.getElementById('tsub');
if (tsub && s) {
const u = NS.utils.getUnits();
const dLbl = NS.utils.distUnitLabel(u.distUnit);
const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
const fDec = u.fuelUnit === 'l100' ? 2 : 1;
tsub.textContent = `${s.count} ${NS.utils.pluralTrips(s.count, NS.i18n.getLang())} · ${NS.utils.convertDist(s.totalDist, u.distUnit).toFixed(0)} ${dLbl} · ${NS.utils.convertFuelEconNum(s.weightedFuel, fDec, u.fuelUnit)} ${fShort}`;
}
const bt = document.getElementById('badge-trips');
const bf = document.getElementById('badge-files');
const br = document.getElementById('badge-refuels');
const mbt = document.getElementById('mob-badge-trips');
const mbf = document.getElementById('mob-badge-files');
const mbr = document.getElementById('mob-badge-refuels');
const visibleRefuelCount = appState.isDemo ? 0 : appState.refuels.length;
if (bt) bt.textContent = String(appState.filteredTrips.length);
if (bf) bf.textContent = String(appState.files.length);
if (br) br.textContent = String(visibleRefuelCount);
if (mbt) mbt.textContent = String(appState.filteredTrips.length);
if (mbf) mbf.textContent = String(appState.files.length);
if (mbr) mbr.textContent = String(visibleRefuelCount);
}
function updateStitchUI() {
const info = document.getElementById('stitch-pill-info');
const areaWrap = document.getElementById('stitch-area-wrap');
const st = appState.stitchStats;
if (areaWrap) {
areaWrap.style.display = appState.stitchOptions.enabled ? 'inline-flex' : 'none';
}
if (info && st) {
if (appState.stitchOptions.enabled && st.stitchedGroups > 0) {
const saved = st.rawCount - st.outputCount;
info.style.display = 'inline-block';
info.textContent = NS.i18n.getLang() === 'pl'
? `Sklejono ${st.mergedSegments} odc. → −${saved} postojów`
: `Stitched ${st.mergedSegments} segs → −${saved} stops`;
} else {
info.style.display = 'none';
}
}
}
function syncSettingsControls() {
const stitchSel = document.getElementById('stitch-select');
const stitchAreaCb = document.getElementById('stitch-area-cb');
if (stitchSel) {
stitchSel.value = appState.stitchOptions.enabled ? String(appState.stitchOptions.maxGapMinutes) : 'off';
}
if (stitchAreaCb) stitchAreaCb.checked = Boolean(appState.stitchOptions.requireSameArea);
}
function onStitchSettingChange() {
const val = document.getElementById('stitch-select')?.value;
const areaCb = document.getElementById('stitch-area-cb');
if (val === 'off') {
appState.stitchOptions.enabled = false;
} else {
appState.stitchOptions.enabled = true;
appState.stitchOptions.maxGapMinutes = parseInt(val, 10) || 10;
}
if (areaCb) appState.stitchOptions.requireSameArea = areaCb.checked;
NS.db.saveSetting('stitchOptions', appState.stitchOptions);
recomputeAll(true);
}
function buildAdvancedFilterCheckboxes(trips) {
const lang = NS.i18n.getLang();
const monthsLoc = NS.i18n.DICT[lang].months;
const daysLoc = NS.i18n.DICT[lang].daysFull;
const yCount = {}, mCount = {}, dCount = {};
for (const t of trips) {
const y = t.fromTime.getFullYear();
const m = t.fromTime.getMonth();
const d = t.fromTime.getDay();
yCount[y] = (yCount[y] || 0) + 1;
mCount[m] = (mCount[m] || 0) + 1;
dCount[d] = (dCount[d] || 0) + 1;
}
const years = Object.keys(yCount).map(Number).sort((a, b) => b - a);
const yEl = document.getElementById('cb-year');
if (yEl) {
yEl.innerHTML = years.map(y => {
const chk = !appState.filterState.years || appState.filterState.years.has(y) ? 'checked' : '';
return `<label class="cb-item">
<input type="checkbox" value="${y}" ${chk} data-onchange="MyAutoStats.app.onAdvCbChange('years')">
<span>${y}</span><span class="cb-count">${yCount[y]}</span>
</label>`;
}).join('');
}
const mEl = document.getElementById('cb-month');
if (mEl) {
mEl.innerHTML = Array.from({ length: 12 }, (_, m) => {
const chk = !appState.filterState.months || appState.filterState.months.has(m) ? 'checked' : '';
return `<label class="cb-item">
<input type="checkbox" value="${m}" ${chk} data-onchange="MyAutoStats.app.onAdvCbChange('months')">
<span>${monthsLoc[m]}</span><span class="cb-count">${mCount[m] || 0}</span>
</label>`;
}).join('');
}
const dEl = document.getElementById('cb-dow');
if (dEl) {
const dowOrder = [1, 2, 3, 4, 5, 6, 0];
dEl.innerHTML = dowOrder.map(d => {
const chk = !appState.filterState.dows || appState.filterState.dows.has(d) ? 'checked' : '';
return `<label class="cb-item">
<input type="checkbox" value="${d}" ${chk} data-onchange="MyAutoStats.app.onAdvCbChange('dows')">
<span>${daysLoc[d]}</span><span class="cb-count">${dCount[d] || 0}</span>
</label>`;
}).join('');
}
if (trips.length) {
const sorted = [...trips].sort((a, b) => a.fromMs - b.fromMs);
const minISO = NS.utils.toISODate(sorted[0].fromTime);
const maxISO = NS.utils.toISODate(sorted[sorted.length - 1].fromTime);
const df = document.getElementById('f-date-from');
const dt = document.getElementById('f-date-to');
if (df) { df.min = minISO; df.max = maxISO; }
if (dt) { dt.min = minISO; dt.max = maxISO; }
}
}
function onAdvCbChange(group) {
const containerId = group === 'years' ? 'cb-year' : group === 'months' ? 'cb-month' : 'cb-dow';
const cbs = Array.from(document.querySelectorAll(`#${containerId} input[type="checkbox"]`));
const checkedVals = cbs.filter(c => c.checked).map(c => Number(c.value));
appState.filterState[group] = checkedVals.length === cbs.length ? null : new Set(checkedVals);
applyFiltersAndRender();
}
function selectAllAdvGroup(group, checkAll) {
const containerId = group === 'years' ? 'cb-year' : group === 'months' ? 'cb-month' : 'cb-dow';
document.querySelectorAll(`#${containerId} input[type="checkbox"]`).forEach(c => { c.checked = checkAll; });
appState.filterState[group] = checkAll ? null : new Set();
applyFiltersAndRender();
}
function onDateInputChange() {
let from = document.getElementById('f-date-from')?.value || '';
let to = document.getElementById('f-date-to')?.value || '';
if (from && to && from > to) {
[from, to] = [to, from];
document.getElementById('f-date-from').value = from;
document.getElementById('f-date-to').value = to;
}
appState.filterState.dateFrom = from;
appState.filterState.dateTo = to;
appState.filterState.preset = (from || to) ? 'custom' : 'all';
document.querySelectorAll('[data-preset]').forEach(b => b.classList.remove('on'));
applyFiltersAndRender();
}
function applyDatePreset(preset) {
const trips = appState.stitchedTrips;
const latestMs = trips.length ? Math.max(...trips.map(t => t.fromMs)) : Date.now();
const latestDate = new Date(latestMs);
let from = '';
let to = '';
if (preset === '30d') {
const d = new Date(latestDate);
d.setDate(d.getDate() - 30);
from = NS.utils.toISODate(d);
to = NS.utils.toISODate(latestDate);
} else if (preset === '90d') {
const d = new Date(latestDate);
d.setDate(d.getDate() - 90);
from = NS.utils.toISODate(d);
to = NS.utils.toISODate(latestDate);
} else if (preset === 'year') {
const yr = latestDate.getFullYear();
from = `${yr}-01-01`;
to = NS.utils.toISODate(latestDate);
}
appState.filterState.dateFrom = from;
appState.filterState.dateTo = to;
appState.filterState.preset = preset || 'all';
const df = document.getElementById('f-date-from');
const dt = document.getElementById('f-date-to');
if (df) df.value = from;
if (dt) dt.value = to;
document.querySelectorAll('[data-preset]').forEach(b => {
b.classList.toggle('on', b.dataset.preset === preset);
});
applyFiltersAndRender();
}
function highlightSearchMatch(label, rawQuery) {
const { escapeHtml } = NS.utils;
const { tokenizeSearchQuery } = NS.filters;
const tokens = tokenizeSearchQuery(rawQuery);
const raw = String(label || '');
if (!tokens.length || !raw) return escapeHtml(raw);
const foldMap = { 'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ó': 'o', 'ś': 's', 'ź': 'z', 'ż': 'z' };
const folded = raw.toLowerCase().replace(/[ąćęłńóśźż]/g, ch => foldMap[ch] || ch);
if (folded.length !== raw.length) return escapeHtml(raw);
const ranges = [];
for (let i = 0; i < tokens.length; i++) {
const tok = tokens[i];
if (!tok) continue;
let idx = folded.indexOf(tok);
while (idx !== -1) {
ranges.push([idx, idx + tok.length]);
idx = folded.indexOf(tok, idx + tok.length);
}
}
if (!ranges.length) return escapeHtml(raw);
ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
const merged = [];
for (let i = 0; i < ranges.length; i++) {
const r = ranges[i];
if (!merged.length || r[0] > merged[merged.length - 1][1]) {
merged.push([r[0], r[1]]);
} else if (r[1] > merged[merged.length - 1][1]) {
merged[merged.length - 1][1] = r[1];
}
}
let html = '';
let cursor = 0;
for (let i = 0; i < merged.length; i++) {
const [start, end] = merged[i];
if (start > cursor) html += escapeHtml(raw.slice(cursor, start));
html += `<mark>${escapeHtml(raw.slice(start, end))}</mark>`;
cursor = end;
}
if (cursor < raw.length) html += escapeHtml(raw.slice(cursor));
return html;
}
function syncSearchInputUI() {
const inp = document.getElementById('f-search');
const clr = document.getElementById('search-clear-btn');
if (clr) clr.style.display = inp && inp.value.trim() ? 'inline-flex' : 'none';
if (inp) inp.classList.toggle('exact-lock', Boolean(appState.filterState.searchMatch));
}
function getSearchSuggestionBaseTrips() {
const baseState = Object.assign({}, appState.filterState, { search: '', searchMatch: null });
if (!NS.filters.isFilterActive(baseState)) return appState.stitchedTrips;
return NS.filters.applyGlobalFilters(appState.stitchedTrips, baseState);
}
function renderSearchSuggestions(openBox) {
const box = document.getElementById('searchSuggest');
const inp = document.getElementById('f-search');
syncSearchInputUI();
if (!box || !inp) return;
if (!openBox) {
box.classList.remove('open');
appState.searchActiveIdx = -1;
return;
}
const q = inp.value || '';
const baseTrips = getSearchSuggestionBaseTrips();
const rawList = NS.filters.buildSearchSuggestions(baseTrips, q, 15);
const list = appState.addressMode === 'masked'
? rawList.filter(item => item.kind === 'city')
: rawList;
appState.searchSuggestions = list;
appState.searchActiveIdx = -1;
if (!list.length) {
box.innerHTML = '';
box.classList.remove('open');
return;
}
const lang = NS.i18n.getLang();
const { escapeHtml } = NS.utils;
const kindLabels = lang === 'pl'
? { street: 'Cała ulica', city: 'Miasto', address: 'Dokładny adres', zip: 'Kod' }
: { street: 'Entire street', city: 'City', address: 'Exact address', zip: 'ZIP' };
const hdText = q.trim()
? (lang === 'pl' ? 'Podpowiedzi z Twoich tras' : 'Suggestions from your trips')
: (lang === 'pl' ? 'Najczęstsze miejsca' : 'Most visited places');
const lockedNorm = appState.filterState.searchMatch ? appState.filterState.searchMatch.norm : '';
box.innerHTML = `<div class="search-suggest-hd">${escapeHtml(hdText)}</div>` +
list.map((item, idx) => {
const isSel = lockedNorm && lockedNorm === item.norm;
return `
<button type="button" class="search-opt${isSel ? ' selected' : ''}" data-idx="${idx}" data-onclick="MyAutoStats.app.pickSearchSuggestion(${idx})">
<span class="search-opt-main">
<span class="search-opt-kind k-${escapeHtml(item.kind)}">${escapeHtml(kindLabels[item.kind] || '')}</span>
<span class="search-opt-lbl">${highlightSearchMatch(item.label, q)}</span>
</span>
<span class="search-opt-cnt">${item.count}×</span>
</button>`;
}).join('');
box.classList.add('open');
}
function closeSearchSuggest() {
renderSearchSuggestions(false);
}
function syncActiveSuggestionClass() {
const box = document.getElementById('searchSuggest');
if (!box) return;
box.querySelectorAll('.search-opt').forEach((el, idx) => {
el.classList.toggle('active', idx === appState.searchActiveIdx);
});
}
function onSearchFocus() {
renderSearchSuggestions(true);
}
function onSearchInput() {
appState.filterState.searchMatch = null;
onFilterFieldChange();
renderSearchSuggestions(true);
}
function onSearchKeyDown(e) {
const list = appState.searchSuggestions || [];
if (e.key === 'Escape') {
closeSearchSuggest();
return;
}
if (e.key === 'Enter' && appState.searchActiveIdx < 0) {
closeSearchSuggest();
return;
}
if (!list.length) return;
if (e.key === 'ArrowDown') {
e.preventDefault();
appState.searchActiveIdx = (appState.searchActiveIdx + 1) % list.length;
syncActiveSuggestionClass();
} else if (e.key === 'ArrowUp') {
e.preventDefault();
appState.searchActiveIdx = appState.searchActiveIdx <= 0 ? list.length - 1 : appState.searchActiveIdx - 1;
syncActiveSuggestionClass();
} else if (e.key === 'Enter' && appState.searchActiveIdx >= 0) {
e.preventDefault();
pickSearchSuggestion(appState.searchActiveIdx);
}
}
function pickSearchSuggestion(idx) {
const item = (appState.searchSuggestions || [])[idx];
const inp = document.getElementById('f-search');
if (!item || !inp) return;
inp.value = item.label;
appState.filterState.searchMatch = {
kind: item.kind,
norm: item.norm,
label: item.label
};
onFilterFieldChange();
closeSearchSuggest();
}
function clearSearchInput() {
const inp = document.getElementById('f-search');
if (!inp) return;
inp.value = '';
appState.filterState.searchMatch = null;
onFilterFieldChange();
renderSearchSuggestions(true);
inp.focus();
}
function openCorridorInTrips(labelA, labelB, isLoop) {
const lang = NS.i18n.getLang();
const localSuffix = lang === 'pl' ? ' (w mieście)' : ' (local)';
const displayLabel = isLoop ? `${labelA}${localSuffix}` : `${labelA} ↔ ${labelB}`;
const normA = NS.filters.normalizeSearchText(labelA);
const normB = NS.filters.normalizeSearchText(isLoop ? labelA : labelB);
const inp = document.getElementById('f-search');
if (inp) inp.value = displayLabel;
appState.filterState.search = displayLabel;
appState.filterState.searchMatch = {
kind: 'corridor',
norm: `${normA}__${normB}`,
normA,
normB,
label: displayLabel
};
closeSearchSuggest();
syncSearchInputUI();
applyFiltersAndRender();
goTab('tr');
if (typeof window !== 'undefined' && window.scrollTo) {
window.scrollTo({ top: 0, behavior: 'smooth' });
}
}
function onFilterFieldChange() {
const val = document.getElementById('f-search')?.value || '';
appState.filterState.search = val;
if (
appState.filterState.searchMatch &&
NS.filters.normalizeSearchText(val) !== NS.filters.normalizeSearchText(appState.filterState.searchMatch.label || '')
) {
appState.filterState.searchMatch = null;
}
appState.filterState.distBucket = document.getElementById('f-dist')?.value || 'all';
appState.filterState.fuelTier = document.getElementById('f-fuel')?.value || 'all';
syncSearchInputUI();
applyFiltersAndRender();
}
function toggleAdvFilters() {
const panel = document.getElementById('f-adv-panel');
const btn = document.getElementById('f-adv-btn');
if (panel) {
const open = panel.classList.toggle('open');
if (btn) btn.classList.toggle('on', open);
}
}
function toggleHideShortMoves() {
appState.filterState.hideShortMoves = !appState.filterState.hideShortMoves;
applyFiltersAndRender();
}
function resetFilterControlsQuiet() {
appState.filterState = NS.filters.createDefaultFilterState();
const df = document.getElementById('f-date-from');
const dt = document.getElementById('f-date-to');
const sr = document.getElementById('f-search');
const fd = document.getElementById('f-dist');
const ff = document.getElementById('f-fuel');
if (df) df.value = '';
if (dt) dt.value = '';
if (sr) sr.value = '';
if (fd) fd.value = 'all';
if (ff) ff.value = 'all';
closeSearchSuggest();
document.querySelectorAll('[data-preset]').forEach(b => b.classList.toggle('on', b.dataset.preset === 'all'));
}
function resetAllFilters() {
resetFilterControlsQuiet();
buildAdvancedFilterCheckboxes(appState.stitchedTrips);
applyFiltersAndRender();
}
function removeFilterPill(kind) {
const f = appState.filterState;
if (kind === 'date') {
f.dateFrom = '';
f.dateTo = '';
f.preset = 'all';
const df = document.getElementById('f-date-from');
const dt = document.getElementById('f-date-to');
if (df) df.value = '';
if (dt) dt.value = '';
document.querySelectorAll('[data-preset]').forEach(b => b.classList.toggle('on', b.dataset.preset === 'all'));
} else if (kind === 'dist') {
f.distBucket = 'all';
const fd = document.getElementById('f-dist');
if (fd) fd.value = 'all';
} else if (kind === 'fuel') {
f.fuelTier = 'all';
const ff = document.getElementById('f-fuel');
if (ff) ff.value = 'all';
} else if (kind === 'short') {
f.hideShortMoves = false;
} else if (kind === 'adv') {
f.years = null;
f.months = null;
f.dows = null;
buildAdvancedFilterCheckboxes(appState.stitchedTrips);
} else if (kind === 'search') {
clearSearchInput();
return;
} else if (kind === 'stitch') {
appState.stitchOptions.enabled = false;
syncSettingsControls();
NS.db.saveSetting('stitchOptions', appState.stitchOptions);
recomputeAll(true);
return;
} else if (kind === 'privacy') {
appState.addressMode = 'exact';
NS.db.saveSetting('privacyMask', false);
syncPrivacyMaskUI();
}
applyFiltersAndRender();
}
function renderActiveFilterPills() {
const box = document.getElementById('active-filter-pills');
const countBadge = document.getElementById('f-active-count');
const btnLbl = document.getElementById('i-btn-filters');
const f = appState.filterState;
const esc = NS.utils.escapeHtml;
const pills = [];
let drawerActiveCount = 0;
if (appState.addressMode === 'masked') {
pills.push(`<span class="active-pill pill-privacy">${esc(NS.i18n.t('pillPrivacy'))} <button type="button" data-onclick="MyAutoStats.app.removeFilterPill('privacy')" aria-label="Show addresses">✕</button></span>`);
}
if (f.dateFrom || f.dateTo) {
if (f.preset === 'custom' || !f.preset) drawerActiveCount++;
const range = `${f.dateFrom || '…'} – ${f.dateTo || '…'}`;
pills.push(`<span class="active-pill">${esc(range)} <button type="button" data-onclick="MyAutoStats.app.removeFilterPill('date')" aria-label="Clear">✕</button></span>`);
}
if (f.distBucket && f.distBucket !== 'all') {
drawerActiveCount++;
const sel = document.getElementById('f-dist');
const txt = sel && sel.selectedOptions && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : f.distBucket;
pills.push(`<span class="active-pill">${esc(txt)} <button type="button" data-onclick="MyAutoStats.app.removeFilterPill('dist')" aria-label="Clear">✕</button></span>`);
}
if (f.fuelTier && f.fuelTier !== 'all') {
drawerActiveCount++;
const sel = document.getElementById('f-fuel');
const txt = sel && sel.selectedOptions && sel.selectedOptions[0] ? sel.selectedOptions[0].textContent : f.fuelTier;
pills.push(`<span class="active-pill">${esc(txt)} <button type="button" data-onclick="MyAutoStats.app.removeFilterPill('fuel')" aria-label="Clear">✕</button></span>`);
}
if (f.hideShortMoves) {
drawerActiveCount++;
pills.push(`<span class="active-pill">${esc(NS.i18n.t('hideShortMoves'))} <button type="button" data-onclick="MyAutoStats.app.removeFilterPill('short')" aria-label="Clear">✕</button></span>`);
}
if (f.years || f.months || f.dows) {
drawerActiveCount++;
pills.push(`<span class="active-pill">${esc(NS.i18n.t('advFilters'))} <button type="button" data-onclick="MyAutoStats.app.removeFilterPill('adv')" aria-label="Clear">✕</button></span>`);
}
if (btnLbl) {
const baseLbl = NS.i18n.t('btnFilters');
btnLbl.textContent = drawerActiveCount > 0 ? `${baseLbl} (${drawerActiveCount})` : baseLbl;
}
if (countBadge) {
countBadge.style.display = 'none';
}
if (box) {
box.innerHTML = pills.join('');
box.style.display = pills.length ? 'flex' : 'none';
}
}
function updateFilterUI() {
const active = NS.filters.isFilterActive(appState.filterState);
const shortBtn = document.getElementById('f-short-btn');
if (shortBtn) shortBtn.classList.toggle('on', Boolean(appState.filterState.hideShortMoves));
const clr = document.getElementById('f-clear-btn');
if (clr) clr.style.display = active ? 'inline-flex' : 'none';
const sum = document.getElementById('f-summary-txt');
if (sum) {
const total = appState.stitchedTrips.length;
const shown = appState.filteredTrips.length;
sum.textContent = active
? (NS.i18n.getLang() === 'pl' ? `${shown} z ${total} tras` : `${shown} of ${total} trips`)
: `${total} ${NS.utils.pluralTrips(total, NS.i18n.getLang())}`;
}
renderActiveFilterPills();
}
function syncHintsUI() {
const enabled = NS.ui.getHintsEnabled();
const title = NS.i18n.t('hintsToggleTitle');
document.querySelectorAll('.hints-toggle-btn').forEach(btn => {
btn.classList.toggle('on', enabled);
btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
btn.title = title;
});
}
function toggleHints() {
const next = !NS.ui.getHintsEnabled();
NS.ui.setHintsEnabled(next);
syncHintsUI();
NS.db.saveSetting('hintsEnabled', next);
NS.ui.showToast(next ? '💬' : '🔇', NS.i18n.t(next ? 'hintsOnToast' : 'hintsOffToast'), 2200);
}
function goTab(id) {
appState.activeTab = id;
document.querySelectorAll('.tab').forEach(el => {
const active = el.dataset.tab === id;
el.classList.toggle('on', active);
if (el.getAttribute('role') === 'tab') el.setAttribute('aria-selected', String(active));
});
document.querySelectorAll('.mob-tab').forEach(el => el.classList.toggle('on', el.dataset.tab === id));
document.querySelectorAll('.panel').forEach(el => el.classList.toggle('on', el.id === `p-${id}`));
closeMobileMenu();
if (id === 'an' && NS.views && NS.views.analytics && typeof NS.views.analytics.resizeScatter === 'function') {
requestAnimationFrame(() => NS.views.analytics.resizeScatter());
}
const appVisible = document.getElementById('app')?.style.display === 'block';
if (appVisible) {
trackEvent('cockpit_tab_view', { tab: id, isDemo: Boolean(appState.isDemo) });
}
}
function isMultiPageSite() {
const ds = document.documentElement ? document.documentElement.dataset : null;
return Boolean((ds && ds.multipage === 'true') || root.__MULTIPAGE__);
}
function syncBlogLinks(lang) {
const ds = document.documentElement ? document.documentElement.dataset : null;
const depth = ds && ds.depth === '0' ? 0 : 1;
const prefix = depth === 0 ? './' : '../';
const multi = isMultiPageSite();
const blogHref = multi
? (lang === 'en' ? `${prefix}en/insights/` : `${prefix}pl/analizy/`)
: (lang === 'en' ? 'https://myautostats.com/en/insights/' : 'https://myautostats.com/pl/analizy/');
const faqHref = multi
? (lang === 'en' ? `${prefix}en/faq/` : `${prefix}pl/faq/`)
: (lang === 'en' ? 'https://myautostats.com/en/faq/' : 'https://myautostats.com/pl/faq/');
const wrappedHref = multi
? (lang === 'en' ? `${prefix}en/re-auto/` : `${prefix}pl/re-auto/`)
: (lang === 'en' ? 'https://myautostats.com/en/re-auto/' : 'https://myautostats.com/pl/re-auto/');
const privHref = multi
? (lang === 'en' ? `${prefix}en/privacy/` : `${prefix}pl/prywatnosc/`)
: (lang === 'en' ? 'https://myautostats.com/en/privacy/' : 'https://myautostats.com/pl/prywatnosc/');
const guideHref = multi
? (lang === 'en' ? `${prefix}en/guide/` : `${prefix}pl/instrukcja/`)
: (lang === 'en' ? 'https://myautostats.com/en/guide/' : 'https://myautostats.com/pl/instrukcja/');
const aboutHref = multi
? (lang === 'en' ? `${prefix}en/about/` : `${prefix}pl/o-projekcie/`)
: (lang === 'en' ? 'https://myautostats.com/en/about/' : 'https://myautostats.com/pl/o-projekcie/');
const contactHref = multi
? (lang === 'en' ? `${prefix}en/contact/` : `${prefix}pl/kontakt/`)
: (lang === 'en' ? 'https://myautostats.com/en/contact/' : 'https://myautostats.com/pl/kontakt/');
const termsHref = multi
? (lang === 'en' ? `${prefix}en/terms/` : `${prefix}pl/regulamin/`)
: (lang === 'en' ? 'https://myautostats.com/en/terms/' : 'https://myautostats.com/pl/regulamin/');
const blogTxt = NS.i18n.t('tabBlog');
const privTxt = lang === 'en' ? 'Privacy' : 'Prywatność';
const guideTxt = lang === 'en' ? 'Guide' : 'Instrukcja';
const aboutTxt = lang === 'en' ? 'About' : 'O projekcie';
const contactTxt = lang === 'en' ? 'Contact' : 'Kontakt';
const termsTxt = lang === 'en' ? 'Terms' : 'Regulamin';
const blogTab = document.getElementById('tab-blog-link');
if (blogTab) blogTab.setAttribute('href', blogHref);
const faqTab = document.getElementById('tab-faq-link');
if (faqTab) faqTab.setAttribute('href', faqHref);
if (typeof document.querySelectorAll === 'function') {
document.querySelectorAll('[data-blog-link]').forEach(el => el.setAttribute('href', blogHref));
document.querySelectorAll('[data-faq-link]').forEach(el => el.setAttribute('href', faqHref));
document.querySelectorAll('[data-blog-txt]').forEach(el => { el.textContent = blogTxt; });
document.querySelectorAll('[data-wrapped-link]').forEach(el => el.setAttribute('href', wrappedHref));
document.querySelectorAll('[data-priv-link]').forEach(el => el.setAttribute('href', privHref));
document.querySelectorAll('[data-priv-txt]').forEach(el => { el.textContent = privTxt; });
document.querySelectorAll('[data-guide-link]').forEach(el => el.setAttribute('href', guideHref));
document.querySelectorAll('[data-guide-txt]').forEach(el => { el.textContent = guideTxt; });
document.querySelectorAll('[data-about-link]').forEach(el => el.setAttribute('href', aboutHref));
document.querySelectorAll('[data-about-txt]').forEach(el => { el.textContent = aboutTxt; });
document.querySelectorAll('[data-contact-link]').forEach(el => el.setAttribute('href', contactHref));
document.querySelectorAll('[data-contact-txt]').forEach(el => { el.textContent = contactTxt; });
document.querySelectorAll('[data-terms-link]').forEach(el => el.setAttribute('href', termsHref));
document.querySelectorAll('[data-terms-txt]').forEach(el => { el.textContent = termsTxt; });
document.querySelectorAll('[data-articles-lang]').forEach(el => {
el.style.display = el.dataset.articlesLang === lang ? 'flex' : 'none';
});
document.querySelectorAll('[data-pl-only]').forEach(el => {
el.style.display = lang === 'pl' ? '' : 'none';
});
}
}
function switchLang(lang) {
const ds = document.documentElement ? document.documentElement.dataset : null;
const isSubdirLangPage = Boolean(ds && ds.depth === '1');
const isRootLangPage = Boolean(ds && ds.depth === '0');
if (isMultiPageSite() && !appState.files.length && typeof window !== 'undefined' && window.location) {
if (isSubdirLangPage && NS.i18n.getLang() !== lang) {
window.location.href = lang === 'en' ? '../en/' : '../pl/';
return;
}
if (isRootLangPage && lang === 'en') {
window.location.href = './en/';
return;
}
}
NS.i18n.setLang(lang);
NS.db.saveSetting('lang', lang);
document.documentElement.lang = lang;
document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
applyI18nToDOM();
syncUnitUI();
if (appState.files.length) {
buildAdvancedFilterCheckboxes(appState.stitchedTrips);
applyFiltersAndRender();
if (document.getElementById('year-card-modal')?.classList.contains('open')) {
renderYearCardModal();
}
}
}
function applyI18nToDOM() {
const { t, DICT, getLang } = NS.i18n;
const L = DICT[getLang()];
const set = (id, val) => { const el = document.getElementById(id); if (el && el.textContent !== val) el.textContent = val; };
set('i-bsub', t('appSub'));
set('i-hero-title', t('heroTitle'));
set('i-hero-lead', t('heroLead'));
set('i-trust-1', t('trust1'));
set('i-trust-2', t('trust2'));
set('i-trust-3', t('trust3'));
set('i-trust-4', t('trust4'));
set('i-demo-btn-txt', t('demoBtn'));
set('i-demo-hint', t('demoHint'));
set('i-other-brands-title', t('otherBrandsTitle'));
set('i-other-brands-desc', t('otherBrandsDesc'));
set('i-other-brands-btn-txt', t('otherBrandsBtn'));
const otherBrandsBtn = document.getElementById('i-other-brands-btn');
if (otherBrandsBtn) otherBrandsBtn.setAttribute('href', t('otherBrandsMailto'));
set('i-dtitle', t('uploadTitle'));
set('i-dsub', t('uploadSub'));
set('i-dbtn', t('uploadBtn'));
set('i-dnote', t('uploadNote'));
set('i-steps-title', t('stepsTitle'));
const stepsList = document.getElementById('i-steps-list');
if (stepsList) {
const nextStepsHtml = L.steps.map((s, i) => `<div class="instr-step"><span class="instr-num">${String(i + 1).padStart(2, '0')}</span><span class="instr-txt">${s.text}</span></div>`).join('');
if (stepsList.innerHTML.replace(/\s+/g, ' ').trim() !== nextStepsHtml.replace(/\s+/g, ' ').trim()) {
stepsList.innerHTML = nextStepsHtml;
}
}
set('i-loading', t('loading'));
set('i-global-drop-title', getLang() === 'pl' ? 'Upuść pliki CSV (MyToyota / Lexus / Volvo)' : 'Drop CSV files (MyToyota / Lexus / Volvo)');
set('i-global-drop-sub', getLang() === 'pl'
? 'Dane zostaną połączone lokalnie i od razu otworzą podsumowanie'
: 'Data merges locally and jumps straight to your dashboard');
set('i-btn-add', t('btnAddFiles'));
set('i-btn-exp', t('btnExport'));
set('i-btn-help-upload-txt', t('btnHelpUpload'));
set('i-btn-support-top-txt', t('btnSupportTop'));
const supportTopBtn = document.getElementById('i-btn-support-top');
if (supportTopBtn) supportTopBtn.title = t('btnSupportTopTitle');
set('i-mob-support', t('btnSupportMob'));
set('i-footer-support-txt', t('btnSupportFull'));
set('yc-support-txt', t('btnSupportFull'));
set('i-support-badge', t('supportBadge'));
set('i-support-title', t('supportTitle'));
set('i-support-sub', t('supportSub'));
set('i-support-btn-txt', t('btnSupportFull'));
set('i-backup-ics-btn', getLang() === 'en' ? 'Remind in 90 days (.ics)' : 'Przypomnij za 90 dni (.ics)');
const ovSupportBtn = document.getElementById('ov-support-btn');
if (ovSupportBtn) ovSupportBtn.classList.toggle('support-btn-primary', getLang() === 'en');
const ovSupportSlot = document.getElementById('ov-support-slot');
if (ovSupportSlot) ovSupportSlot.setAttribute('aria-label', t('supportBadge'));
const helpBtn = document.getElementById('i-btn-help');
if (helpBtn) { helpBtn.title = t('btnHelp'); helpBtn.setAttribute('aria-label', t('btnHelp')); }
const resetBtn = document.getElementById('i-btn-reset');
if (resetBtn) { resetBtn.title = t('btnReset'); resetBtn.setAttribute('aria-label', t('btnReset')); }
set('i-btn-reset-txt', t('btnResetShort'));
syncPrivacyMaskUI();
syncHintsUI();
syncUploadSavedBanner();
const importBar = document.getElementById('csv-import-status');
if (importBar && importBar.classList.contains('show') && appState.lastImportCounts) {
const impTxt = document.getElementById('csv-import-status-txt');
if (impTxt) {
impTxt.textContent = formatImportStatusMsg(
appState.lastImportCounts.newAdded,
appState.lastImportCounts.skippedDups,
getLang()
);
}
}
if (document.getElementById('csv-mapper-modal')?.classList.contains('open')) {
syncMapperLabels();
if (appState.mapperState) renderMapperPreview();
}
const tabFuelEl = document.getElementById('i-tab-fuel');
if (tabFuelEl) tabFuelEl.textContent = getLang() === 'en' ? 'Fuel Log' : 'Tankowania';
const upBakEl = document.getElementById('i-upload-backup-link');
if (upBakEl) upBakEl.textContent = getLang() === 'en'
? 'Have a backup? Restore database (.json) →'
: 'Masz plik backupu? Przywróć bazę (.json) →';
const mtabFuelEl = document.getElementById('i-mtab-fuel');
if (mtabFuelEl) mtabFuelEl.textContent = getLang() === 'en' ? 'Fuel' : 'Paliwo';
const rfDateInp = document.getElementById('rf-date');
if (rfDateInp && !rfDateInp.value) {
const now = new Date();
rfDateInp.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}
const rfManualInp = document.getElementById('fuel-manual-corr');
if (rfManualInp && appState.manualCorrPct !== null && Number.isFinite(appState.manualCorrPct) && document.activeElement !== rfManualInp) {
rfManualInp.value = String(appState.manualCorrPct);
}
const mapperBtn = document.getElementById('uerr-mapper-btn');
if (mapperBtn) {
mapperBtn.textContent = getLang() === 'pl' ? 'Mapuj kolumny ręcznie →' : 'Map CSV columns manually →';
}
set('i-btn-filters', t('btnFilters'));
set('i-mob-export-lbl', t('mobExportLbl'));
set('i-mob-yearcard', t('mobYearCard'));
set('i-mob-png', t('mobPng'));
set('i-mob-pdf', t('mobPdf'));
set('i-mob-csv', t('mobCsv'));
set('i-mob-monthly', t('mobMonthly'));
set('i-mob-copy', t('mobCopy'));
set('i-mob-help', t('btnHelp'));
set('i-mob-reset', t('btnReset'));
set('yc-sub', t('ycSub'));
set('yc-preset-12m', t('ycPreset12m'));
set('yc-preset-active', t('ycPresetActive'));
set('yc-download-txt', t('ycDownload'));
set('yc-share-txt', t('ycShare'));
set('yc-copy-txt', t('ycCopy'));
set('yc-close-btn', t('ycClose'));
set('yc-empty-title', t('ycEmptyTitle'));
set('yc-empty-desc', t('ycEmptyDesc'));
set('i-exp-png', t('expPng'));
set('i-exp-png-sub', t('expPngSub'));
set('i-exp-print', t('expPrint'));
set('i-exp-print-sub', t('expPrintSub'));
set('i-exp-csv', t('expCsv'));
set('i-exp-csv-sub', t('expCsvSub'));
set('i-exp-monthly', t('expMonthly'));
set('i-exp-monthly-sub', t('expMonthlySub'));
set('i-exp-share', t('expShare'));
set('i-exp-share-sub', t('expShareSub'));
set('i-tab-ov', t('tabOverview'));
set('i-tab-tr', t('tabTrips'));
set('i-tab-an', t('tabAnalytics'));
set('i-tab-files', t('tabFiles'));
set('i-tab-blog', t('tabBlog'));
syncBlogLinks(getLang());
set('i-mtab-ov', t('mtabOverview'));
set('i-mtab-tr', t('mtabTrips'));
set('i-mtab-an', t('mtabAnalytics'));
set('i-mtab-files', t('mtabFiles'));
set('i-stitch-lbl', t('stitchLabel'));
set('i-stitch-off', t('stitchOff'));
set('i-stitch-5', t('stitch5'));
set('i-stitch-10', t('stitch10'));
set('i-stitch-15', t('stitch15'));
set('i-stitch-30', t('stitch30'));
set('i-stitch-area', t('stitchArea'));
set('i-f-from', t('filterDateFrom'));
set('i-f-to', t('filterDateTo'));
set('preset-all', t('presetAll'));
set('preset-30', t('preset30'));
set('preset-90', t('preset90'));
set('preset-year', t('presetYear'));
const sr = document.getElementById('f-search');
if (sr) sr.placeholder = t('searchPlaceholder');
set('i-dist-all', t('distAll'));
set('i-dist-lt5', t('distLt5'));
set('i-dist-5_20', t('dist5_20'));
set('i-dist-20_50', t('dist20_50'));
set('i-dist-gt50', t('distGt50'));
set('i-fuel-all', t('fuelAll'));
set('i-fuel-eco', t('fuelEco'));
set('i-fuel-mid', t('fuelMid'));
set('i-fuel-high', t('fuelHigh'));
set('f-short-btn', t('hideShortMoves'));
set('f-adv-btn', t('advFilters'));
set('f-clear-btn', t('clearFilters'));
set('i-adv-year', t('filterYear'));
set('i-adv-month', t('filterMonth'));
set('i-adv-dow', t('filterDow'));
document.querySelectorAll('.f-adv-links span[data-act="all"]').forEach(el => { el.title = t('all'); });
document.querySelectorAll('.f-adv-links span[data-act="none"]').forEach(el => { el.title = t('none'); });
set('i-card-monthly', t('cardMonthly'));
set('i-seg-m-count', t('segTrips'));
set('i-card-fuel', t('cardFuel'));
set('i-card-hours', t('cardHours'));
set('i-seg-a-count', t('segTrips'));
set('i-card-dow', t('cardDow'));
set('i-card-corridors', t('cardCorridors'));
set('i-btn-see-routes', t('seeAllRoutes'));
set('i-card-freqroutes', t('cardFreqRoutes'));
set('i-card-triplist', t('cardTripsList'));
set('i-card-scatter', t('cardScatter'));
set('i-seg-sc-log', t('scatterLog'));
set('i-seg-sc-linear', t('scatterLinear'));
set('i-card-heatmap', t('cardHeatmap'));
set('i-card-calheat', t('cardCalHeat'));
set('i-card-fueltrend', t('cardFuelTrend'));
set('i-card-lenfuel', t('cardLenFuel'));
set('i-card-spdfuel', t('cardSpdFuel'));
set('i-card-records', t('cardRecords'));
set('i-hm-less', t('hmLess'));
set('i-hm-more', t('hmMore'));
set('i-calhm-less', t('hmLess'));
set('i-calhm-more', t('hmMore'));
set('i-files-title', t('filesTitle'));
set('i-files-add-btn', t('filesAddBtn'));
set('i-compare-title', t('compareTitle'));
set('i-compare-hint', t('compareHint'));
set('i-compare-run-btn', t('compareRunBtn'));
set('i-compare-drop-btn', t('compareDropBtn'));
set('i-help-title', t('helpTitle'));
set('i-help-sub', t('helpSub'));
const helpBody = document.getElementById('help-modal-body');
if (helpBody && Array.isArray(L.helpSections)) {
const esc = NS.utils.escapeHtml;
helpBody.innerHTML = L.helpSections.map(sec => `
<div class="help-section${sec.highlight ? ' highlight' : ''}">
<div class="help-sec-title">${esc(sec.title)}</div>
<div class="help-items">
${sec.items.map(it => `
<div class="help-item">
<div class="help-item-lbl">${esc(it.lbl)}</div>
<div class="help-item-desc">${esc(it.desc)}</div>
</div>`).join('')}
</div>
</div>`).join('');
}
}
function openHelpModal() {
document.getElementById('help-modal')?.classList.add('open');
document.documentElement?.classList.add('modal-open');
document.body?.classList.add('modal-open');
const body = document.getElementById('help-modal-body');
if (body) body.scrollTop = 0;
}
function closeHelpModal() {
document.getElementById('help-modal')?.classList.remove('open');
document.documentElement?.classList.remove('modal-open');
document.body?.classList.remove('modal-open');
}
function syncUnitUI() {
if (!NS.utils || !NS.utils.getUnits) return;
const u = NS.utils.getUnits();
const isEn = NS.i18n.getLang() === 'en';
const btnTxt = document.getElementById('unitBtnTxt');
if (btnTxt) btnTxt.textContent = NS.utils.unitSummaryLabel(u);
document.querySelectorAll('[data-fuel-unit]').forEach(b => {
b.classList.toggle('on', b.dataset.fuelUnit === u.fuelUnit);
});
document.querySelectorAll('[data-dist-unit]').forEach(b => {
b.classList.toggle('on', b.dataset.distUnit === u.distUnit);
});
document.querySelectorAll('[data-currency]').forEach(b => {
b.classList.toggle('on', b.dataset.currency === u.currency);
});
const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
setTxt('i-unit-fuel-lbl', isEn ? 'Fuel economy' : 'Spalanie');
setTxt('i-unit-dist-lbl', isEn ? 'Distance' : 'Dystans');
setTxt('i-unit-cur-lbl', isEn ? 'Currency' : 'Waluta');
setTxt('i-mob-units-lbl', isEn ? 'Units & currency' : 'Jednostki i waluta');
const volUnit = NS.utils.volUnitShort(u.fuelUnit);
const curSym = NS.utils.currencySymbol(u.currency);
setTxt('i-unit-price-lbl', isEn ? `Fuel price (opt. ${curSym}/${volUnit})` : `Cena paliwa (opc. ${curSym}/${volUnit})`);
const priceInp = document.getElementById('unit-price-input');
if (priceInp) {
const savedPrice = u.fuelPrices && u.fuelPrices[u.currency];
priceInp.value = savedPrice ? String(savedPrice) : '';
const exPfx = isEn ? 'e.g.' : 'np.';
priceInp.placeholder = u.currency === 'PLN'
? `${exPfx} 6.00`
: (u.currency === 'GBP' ? `${exPfx} 1.45` : (u.currency === 'USD' ? `${exPfx} 3.50` : `${exPfx} 1.65`));
}
}
function toggleUnitMenu() {
const menu = document.getElementById('unitMenu');
const btn = document.getElementById('unitBtn');
if (!menu) return;
document.getElementById('expMenu')?.classList.remove('open');
const isOpen = menu.classList.toggle('open');
if (btn) btn.setAttribute('aria-expanded', String(isOpen));
if (isOpen) syncUnitUI();
}
function setUnitOption(key, val) {
if (!NS.utils || !NS.utils.setUnits) return;
const patch = {};
patch[key] = val;
if (key === 'fuelUnit') {
patch.distUnit = val === 'l100' ? 'km' : 'mi';
}
NS.utils.setUnits(patch);
syncUnitUI();
if (appState.files.length) {
applyFiltersAndRender();
if (document.getElementById('year-card-modal')?.classList.contains('open')) {
renderYearCardModal();
}
} else if (NS.views && NS.views.fuelLog && typeof NS.views.fuelLog.renderFuelLog === 'function') {
NS.views.fuelLog.renderFuelLog(appState.refuels, appState.stitchedTrips, appState.activeStats, {
units: NS.utils.getUnits(),
fuelType: appState.fuelType,
applyFuelCorrection: appState.applyFuelCorrection,
manualCorrPct: appState.manualCorrPct
});
}
}
function onFuelPriceInput(rawVal) {
if (!NS.utils || !NS.utils.setUnits || !NS.utils.getUnits) return;
const u = NS.utils.getUnits();
const num = Number(String(rawVal || '').replace(',', '.'));
const nextPrices = {};
nextPrices[u.currency] = Number.isFinite(num) && num > 0 ? num : null;
NS.utils.setUnits({ fuelPrices: nextPrices });
if (appState.files.length) {
const opts = { addressMode: appState.addressMode, units: NS.utils.getUnits(), isDemo: appState.isDemo };
NS.views.overview.renderOverview(appState.filteredTrips, appState.activeStats, opts);
}
}
function toggleExpMenu() {
document.getElementById('unitMenu')?.classList.remove('open');
document.getElementById('unitBtn')?.setAttribute('aria-expanded', 'false');
document.getElementById('expMenu')?.classList.toggle('open');
}
function downloadTextFile(content, mimeType, filename) {
const blob = new Blob([content], { type: mimeType });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = filename;
a.click();
URL.revokeObjectURL(url);
}
function exportPNG() {
document.getElementById('expMenu')?.classList.remove('open');
const s = appState.activeStats;
const lang = NS.i18n.getLang();
if (!s || !s.count) {
NS.ui.showToast('⚠️', lang === 'pl' ? 'Brak danych do eksportu' : 'No data to export');
return;
}
try {
const W = 1200;
const H = 740;
const scale = 2;
const canvas = document.createElement('canvas');
canvas.width = W * scale;
canvas.height = H * scale;
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('Canvas 2D unavailable');
ctx.scale(scale, scale);
const stLbl = appState.stitchOptions.enabled
? (lang === 'pl'
? `Sklejanie: ≤${appState.stitchOptions.maxGapMinutes} min`
: `Stitched: ≤${appState.stitchOptions.maxGapMinutes} min`)
: (lang === 'pl' ? 'Surowe odcinki' : 'Raw trips');
NS.exp.drawSummaryCard(ctx, W, H, s, {
lang,
theme: appState.theme,
addressMode: appState.addressMode,
stitchLabel: stLbl,
units: NS.utils.getUnits()
});
const a = document.createElement('a');
a.download = `myautostats_card_${new Date().toISOString().slice(0, 10)}.png`;
a.href = canvas.toDataURL('image/png');
a.click();
NS.ui.showToast('🖼️', lang === 'pl' ? 'Zapisano kartę statystyk PNG' : 'Saved PNG summary card');
} catch (err) {
NS.ui.showToast('❌', err.message);
}
}
function exportPrintPDF() {
document.getElementById('expMenu')?.classList.remove('open');
window.print();
}
function exportMergedCSV() {
document.getElementById('expMenu')?.classList.remove('open');
const lang = NS.i18n.getLang();
const { csv, count } = NS.exp.buildTripsExcelCSV(appState.filteredTrips, lang, { addressMode: appState.addressMode, units: NS.utils.getUnits() });
if (!count) {
NS.ui.showToast('⚠️', lang === 'pl' ? 'Brak przejazdów do eksportu' : 'No trips to export');
return;
}
const stamp = NS.utils.toISODate(new Date());
downloadTextFile(csv, 'text/csv;charset=utf-8;', `myautostats_trips_${stamp}.csv`);
NS.ui.showToast('📥', lang === 'pl' ? `Wyeksportowano ${count} tras do CSV` : `Exported ${count} trips to CSV`);
}
function exportMonthlyCSV() {
document.getElementById('expMenu')?.classList.remove('open');
const lang = NS.i18n.getLang();
const { csv, count } = NS.exp.buildMonthlyExcelCSV(appState.activeStats, lang, { units: NS.utils.getUnits() });
if (!count) {
NS.ui.showToast('⚠️', lang === 'pl' ? 'Brak miesięcy do eksportu' : 'No months to export');
return;
}
const stamp = NS.utils.toISODate(new Date());
downloadTextFile(csv, 'text/csv;charset=utf-8;', `myautostats_monthly_${stamp}.csv`);
NS.ui.showToast('📅', lang === 'pl' ? `Wyeksportowano ${count} mies. do CSV` : `Exported ${count} months to CSV`);
}
function fallbackCopyText(text) {
const ta = document.createElement('textarea');
ta.value = text;
ta.setAttribute('readonly', '');
ta.style.position = 'fixed';
ta.style.opacity = '0';
document.body.appendChild(ta);
ta.select();
let ok = false;
try {
ok = document.execCommand('copy');
} catch (_) {
ok = false;
}
ta.remove();
return ok;
}
function copySummaryText() {
document.getElementById('expMenu')?.classList.remove('open');
const lang = NS.i18n.getLang();
const text = NS.exp.buildClipboardSummary(appState.activeStats, lang, { units: NS.utils.getUnits() });
if (!text) return;
const onCopied = () => NS.ui.showToast('📋', lang === 'pl' ? 'Skopiowano podsumowanie!' : 'Summary copied!');
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(text).then(onCopied).catch(() => {
if (fallbackCopyText(text)) onCopied();
});
} else if (fallbackCopyText(text)) {
onCopied();
}
}
function syncYearCardButton() {
if (!NS.yearCard) return;
const yr = NS.yearCard.yearCardGetLatestYear(appState.stitchedTrips);
const btnTxt = document.getElementById('year-card-btn-txt');
if (btnTxt) btnTxt.textContent = '[re:auto]';
const presetYr = document.getElementById('yc-preset-year');
if (presetYr) presetYr.textContent = String(yr);
const ycTitle = document.getElementById('yc-title');
if (ycTitle) ycTitle.textContent = `[re:auto] ${yr}`;
}
function openYearCardModal() {
if (!NS.yearCard) return;
closeMobileMenu();
document.getElementById('expMenu')?.classList.remove('open');
syncYearCardButton();
appState.yearCardPreset = NS.yearCard.yearCardGetDefaultPreset(appState.stitchedTrips, appState.filterState);
const modal = document.getElementById('year-card-modal');
if (modal) modal.classList.add('open');
document.documentElement?.classList.add('modal-open');
document.body?.classList.add('modal-open');
renderYearCardModal();
}
function closeYearCardModal() {
document.getElementById('year-card-modal')?.classList.remove('open');
document.documentElement?.classList.remove('modal-open');
document.body?.classList.remove('modal-open');
}
function setYearCardPreset(preset) {
if (preset === 'year' || preset === '12m' || preset === 'active') {
appState.yearCardPreset = preset;
renderYearCardModal();
}
}
function canUseWebSharePng() {
if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) return false;
try {
const dummy = new File([new Uint8Array([137, 80, 78, 71])], 'test.png', { type: 'image/png' });
return Boolean(navigator.canShare({ files: [dummy] }));
} catch (_) {
return false;
}
}
function canUseClipboardPng() {
return Boolean(
typeof navigator !== 'undefined' &&
navigator.clipboard &&
typeof navigator.clipboard.write === 'function' &&
typeof ClipboardItem !== 'undefined'
);
}
async function renderYearCardModal() {
if (!NS.yearCard) return;
const lang = NS.i18n.getLang();
const hasActive = NS.yearCard.yearCardHasActiveDateFilter(appState.filterState);
const activeBtn = document.getElementById('yc-preset-active');
if (activeBtn) activeBtn.style.display = hasActive ? '' : 'none';
if (appState.yearCardPreset === 'active' && !hasActive) {
appState.yearCardPreset = 'year';
}
document.querySelectorAll('#yc-presets .chip').forEach(btn => {
btn.classList.toggle('on', btn.dataset.preset === appState.yearCardPreset);
});
const filtered = NS.yearCard.yearCardFilterByRange(
appState.stitchedTrips,
appState.yearCardPreset,
appState.filterState
);
const data = NS.yearCard.yearCardComputeData(filtered, appState.yearCardPreset, lang);
appState.yearCardData = data;
const wrap = document.getElementById('yc-canvas-wrap');
const empty = document.getElementById('yc-empty');
const dlBtn = document.getElementById('yc-download-btn');
const shareBtn = document.getElementById('yc-share-btn');
const copyBtn = document.getElementById('yc-copy-btn');
if (!data.eligible) {
if (wrap) wrap.style.display = 'none';
if (empty) empty.classList.add('show');
if (dlBtn) dlBtn.style.display = 'none';
if (shareBtn) shareBtn.style.display = 'none';
if (copyBtn) copyBtn.style.display = 'none';
return;
}
if (wrap) wrap.style.display = 'flex';
if (empty) empty.classList.remove('show');
if (dlBtn) dlBtn.style.display = '';
if (shareBtn) shareBtn.style.display = canUseWebSharePng() ? '' : 'none';
if (copyBtn) copyBtn.style.display = canUseClipboardPng() ? '' : 'none';
NS.yearCard.yearCardMaybeDebugLog(data);
const canvas = document.getElementById('year-card-canvas');
await NS.yearCard.yearCardDrawCanvas(canvas, data, appState.theme, 'telemetry', { units: NS.utils.getUnits() });
}
async function downloadYearCardPNG() {
const canvas = document.getElementById('year-card-canvas');
const data = appState.yearCardData;
if (!canvas || !data || !data.eligible) return;
try {
const blob = await NS.yearCard.yearCardCanvasToBlob(canvas);
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = `myautostats-${data.slug}.png`;
a.click();
setTimeout(() => URL.revokeObjectURL(url), 1000);
NS.ui.showToast('check', NS.i18n.t('ycSavedToast'));
} catch (err) {
NS.ui.showToast('⚠️', err.message);
}
}
async function shareYearCardPNG() {
const canvas = document.getElementById('year-card-canvas');
const data = appState.yearCardData;
if (!canvas || !data || !data.eligible || !canUseWebSharePng()) return;
try {
const blob = await NS.yearCard.yearCardCanvasToBlob(canvas);
const file = new File([blob], `myautostats-${data.slug}.png`, { type: 'image/png' });
await navigator.share({
files: [file],
title: data.title
});
} catch (err) {
if (err && err.name !== 'AbortError') {
NS.ui.showToast('⚠️', err.message);
}
}
}
async function copyYearCardPNG() {
const canvas = document.getElementById('year-card-canvas');
const data = appState.yearCardData;
if (!canvas || !data || !data.eligible || !canUseClipboardPng()) return;
try {
const blob = await NS.yearCard.yearCardCanvasToBlob(canvas);
await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
NS.ui.showToast('check', NS.i18n.t('ycCopiedToast'));
} catch (err) {
NS.ui.showToast('⚠️', err.message);
}
}
const MAPPER_FIELD_IDS = ['fromTime', 'dist', 'fuel', 'kwh', 'toTime', 'duration', 'fromAddr', 'toAddr', 'cat', 'odometer'];
function syncMapperLabels() {
const isEn = NS.i18n.getLang() === 'en';
const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
setTxt('mapper-title', isEn ? 'CSV Column Mapper (Any Car Brand / App)' : 'Mapowanie kolumn CSV (dowolna marka / aplikacja)');
setTxt('mapper-sub', isEn
? 'Fuelio, Drivvo, Spritmonitor, Hyundai/Kia/VW scripts & EU Data Act exports — 100% local in your browser'
: 'Fuelio, Drivvo, Spritmonitor, skrypty Hyundai/Kia/VW oraz eksporty EU Data Act — 100% lokalnie w przeglądarce');
setTxt('mapper-delim-lbl', isEn ? 'Delimiter:' : 'Separator:');
setTxt('ml-fromTime', isEn ? 'Start / trip date' : 'Data startu / przejazdu');
setTxt('ml-dist', isEn ? 'Distance' : 'Dystans');
setTxt('ml-fuel', isEn ? 'Fuel (optional)' : 'Paliwo (opcjonalnie)');
setTxt('ml-kwh', isEn ? 'Electric energy (kWh)' : 'Energia kWh (PHEV/EV)');
setTxt('ml-toTime', isEn ? 'End date' : 'Data zakończenia');
setTxt('ml-duration', isEn ? 'Duration (HH:MM:SS)' : 'Czas trwania (HH:MM:SS)');
setTxt('ml-fromAddr', isEn ? 'Start address / city' : 'Adres wyjazdu / miasto');
setTxt('ml-toAddr', isEn ? 'End address' : 'Adres celu');
setTxt('ml-cat', isEn ? 'Category / notes' : 'Kategoria / notatki');
setTxt('ml-odometer', isEn ? 'Odometer' : 'Licznik (odometer)');
setTxt('mapper-save-lbl', isEn ? 'Remember this column layout in browser' : 'Zapamiętaj ten układ kolumn w przeglądarce');
setTxt('mapper-preview-lbl', isEn ? 'Preview of first 5 rows' : 'Podgląd pierwszych 5 wierszy');
setTxt('mapper-privacy-note', isEn
? 'Your file and saved column layout stay strictly on this device (localStorage + IndexedDB). Zero server uploads.'
: 'Plik oraz zapisany układ kolumn pozostają wyłącznie na Twoim urządzeniu (localStorage + IndexedDB). Zero wysyłki na serwer.');
setTxt('mapper-cancel-btn', isEn ? 'Cancel' : 'Anuluj');
setTxt('mapper-apply-btn', isEn ? 'Import mapped CSV →' : 'Importuj zmapowany CSV →');
const lblInp = document.getElementById('mapper-profile-label');
if (lblInp) lblInp.placeholder = isEn ? 'e.g. Fuelio / Skoda EU Data Act' : 'np. Fuelio / Skoda EU Data Act';
}
function populateMapperSelects(headerCells, mapping) {
const noneLbl = NS.i18n.getLang() === 'en' ? '— none —' : '— brak —';
const esc = NS.utils.escapeHtml;
const optsHtml = `<option value="-1">${esc(noneLbl)}</option>` +
headerCells.map((h, i) => `<option value="${i}">${i + 1}. ${esc(h || `(col ${i + 1})`)}</option>`).join('');
MAPPER_FIELD_IDS.forEach(fid => {
const sel = document.getElementById(`map-${fid}`);
if (!sel) return;
sel.innerHTML = optsHtml;
const v = mapping[fid];
sel.value = (Number.isInteger(v) && v >= 0 && v < headerCells.length) ? String(v) : '-1';
});
const distUnitSel = document.getElementById('map-distUnit');
if (distUnitSel) distUnitSel.value = mapping.distUnit || 'km';
const fuelModeSel = document.getElementById('map-fuelMode');
if (fuelModeSel) fuelModeSel.value = mapping.fuelMode || 'l100';
}
function readMapperMappingFromDOM() {
const delim = (appState.mapperState && appState.mapperState.delimiter) || ';';
const m = { delimiter: delim };
MAPPER_FIELD_IDS.forEach(fid => {
const sel = document.getElementById(`map-${fid}`);
m[fid] = sel ? Number(sel.value) : -1;
});
m.distUnit = document.getElementById('map-distUnit')?.value || 'km';
m.fuelMode = document.getElementById('map-fuelMode')?.value || 'l100';
return NS.csvMapper.sanitizeMapping(m);
}
function renderMapperPreview() {
const st = appState.mapperState;
if (!st || !NS.csvMapper) return;
const mapping = readMapperMappingFromDOM();
const isEn = NS.i18n.getLang() === 'en';
const esc = NS.utils.escapeHtml;
const sampleRows = st.insp.previewRows || [];
const tbl = document.getElementById('mapper-preview-tbl');
const badge = document.getElementById('mapper-preview-status');
const applyBtn = document.getElementById('mapper-apply-btn');
const activeCols = [
{ key: 'fromTime', lbl: isEn ? 'Date' : 'Data' },
{ key: 'dist', lbl: `${isEn ? 'Dist' : 'Dyst.'} (${mapping.distUnit})` },
{ key: 'fuel', lbl: isEn ? 'Fuel' : 'Paliwo' },
{ key: 'kwh', lbl: 'kWh' },
{ key: 'fromAddr', lbl: isEn ? 'From' : 'Wyjazd' },
{ key: 'toAddr', lbl: isEn ? 'To' : 'Cel' },
{ key: 'cat', lbl: isEn ? 'Cat' : 'Kat.' }
].filter(c => mapping[c.key] >= 0);
const sampleCsv = [st.insp.headerCells.join(mapping.delimiter)]
.concat(sampleRows.map(r => r.map(c => `"${String(c || '').replace(/"/g, '""')}"`).join(mapping.delimiter)))
.join('\n');
const previewParsed = NS.csvMapper.parseMappedCSV(sampleCsv, mapping, st.file.name);
const validCount = previewParsed.trips.length;
if (badge) {
badge.textContent = `${validCount} / ${sampleRows.length} OK`;
badge.className = `mapper-preview-badge ${validCount > 0 ? 'ok' : 'warn'}`;
}
if (applyBtn) applyBtn.disabled = validCount === 0;
if (!tbl) return;
if (!activeCols.length) {
tbl.innerHTML = `<tbody><tr><td>${esc(isEn ? 'Select at least Start Date and Distance.' : 'Wybierz co najmniej Datę startu i Dystans.')}</td></tr></tbody>`;
return;
}
const thead = `<thead><tr>${activeCols.map(c => `<th>${esc(c.lbl)}</th>`).join('')}</tr></thead>`;
const tbody = `<tbody>${sampleRows.map(row => {
const hasDate = mapping.fromTime >= 0 && Boolean(NS.csvMapper.parseFlexDate(row[mapping.fromTime]));
const distVal = mapping.dist >= 0 ? NS.csvParser.parseUnitNum(row[mapping.dist]).value : NaN;
const ok = hasDate && !Number.isNaN(distVal) && distVal >= 0;
return `<tr class="${ok ? '' : 'is-bad'}">${activeCols.map(c => `<td>${esc(String(row[mapping[c.key]] ?? '—'))}</td>`).join('')}</tr>`;
}).join('')}</tbody>`;
tbl.innerHTML = thead + tbody;
}
function openCsvMapper(file, rawText, overrideDelimiter) {
if (!NS.csvMapper || !file || !rawText) return;
const insp = NS.csvMapper.inspectCSV(rawText, overrideDelimiter);
const initialMapping = (insp.matchedProfile && insp.matchedProfile.mapping) || insp.guessed;
appState.mapperState = { file, rawText, delimiter: insp.delimiter, insp };
syncMapperLabels();
const isEn = NS.i18n.getLang() === 'en';
const fnEl = document.getElementById('mapper-file-name');
if (fnEl) fnEl.textContent = file.name;
const riEl = document.getElementById('mapper-rows-info');
if (riEl) riEl.textContent = isEn
? `${insp.totalRows} data rows · ${insp.headerCells.length} columns`
: `${insp.totalRows} wierszy danych · ${insp.headerCells.length} kolumn`;
document.querySelectorAll('[data-mapper-delim]').forEach(btn => {
const d = btn.dataset.mapperDelim === 'tab' ? '\t' : btn.dataset.mapperDelim;
btn.classList.toggle('on', d === insp.delimiter);
});
const lblInp = document.getElementById('mapper-profile-label');
if (lblInp) lblInp.value = (insp.matchedProfile && insp.matchedProfile.label) || '';
const bhLbl = document.getElementById('ml-brandHint');
if (bhLbl) bhLbl.textContent = isEn ? 'Brand / app (optional, anonymous stats only)' : 'Marka / aplikacja (opcjonalnie, tylko do statystyk)';
const bhSel = document.getElementById('mapper-brand-hint');
if (bhSel) {
bhSel.value = '';
if (bhSel.options[0]) bhSel.options[0].textContent = isEn ? 'Prefer not to say' : 'Nie chcę podawać';
const lastOpt = bhSel.options[bhSel.options.length - 1];
if (lastOpt && lastOpt.value === 'other') lastOpt.textContent = isEn ? 'Other brand / custom sheet' : 'Inna marka / własny arkusz';
}
populateMapperSelects(insp.headerCells, initialMapping);
renderMapperPreview();
document.getElementById('csv-mapper-modal')?.classList.add('open');
trackEvent('csv_mapper_open', { source: 'app', cols: insp.headerCells.length });
}
function openMapperForLastFile() {
if (appState.pendingMapperFile) {
openCsvMapper(appState.pendingMapperFile.file, appState.pendingMapperFile.rawText);
}
}
function setMapperDelimiter(token) {
if (!appState.mapperState) return;
const d = token === 'tab' ? '\t' : token;
openCsvMapper(appState.mapperState.file, appState.mapperState.rawText, d);
}
function onMapperFieldChange() {
renderMapperPreview();
}
function closeCsvMapper() {
document.getElementById('csv-mapper-modal')?.classList.remove('open');
appState.mapperState = null;
}
async function applyCsvMapper() {
const st = appState.mapperState;
if (!st || !NS.csvMapper) return;
const mapping = readMapperMappingFromDOM();
const parsed = NS.csvMapper.parseMappedCSV(st.rawText, mapping, st.file.name);
const isEn = NS.i18n.getLang() === 'en';
if (!parsed.trips.length) {
NS.ui.showToast('⚠️', isEn ? 'No valid rows parsed with this mapping.' : 'Nie udało się sparsować żadnego wiersza przy tym mapowaniu.', 4000);
return;
}
if (document.getElementById('mapper-save-cb')?.checked) {
const label = document.getElementById('mapper-profile-label')?.value || st.file.name.replace(/\.csv$/i, '');
NS.csvMapper.saveProfile(st.insp.headerCells, mapping, label);
}
const wasDemo = appState.isDemo;
const prevUnique = wasDemo ? 0 : (appState.mergeSummary ? appState.mergeSummary.uniqueCount : 0);
if (wasDemo) {
appState.isDemo = false;
appState.files = [];
appState.mergeSummary = null;
const demoBadge = document.getElementById('demo-badge');
if (demoBadge) demoBadge.style.display = 'none';
}
const existingIdx = appState.files.findIndex(f => f.name === st.file.name && f.size === st.file.size);
const id = existingIdx >= 0 ? appState.files[existingIdx].id : `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const record = {
id,
name: st.file.name,
size: st.file.size,
addedAt: Date.now(),
rawText: st.rawText,
trips: parsed.trips,
mapperMapping: mapping
};
if (existingIdx >= 0) appState.files[existingIdx] = record;
else appState.files.push(record);
await NS.db.saveFile({
id: record.id,
name: record.name,
size: record.size,
addedAt: record.addedAt,
rawText: record.rawText,
mapperMapping: record.mapperMapping
});
const rawBh = document.getElementById('mapper-brand-hint')?.value || '';
const allowedBh = ['vw_skoda', 'bmw', 'hyundai_kia', 'renault', 'ford', 'stellantis', 'spritmonitor_fuelio', 'tesla', 'other'];
const brandHint = allowedBh.indexOf(rawBh) >= 0 ? rawBh : 'unspecified';
closeCsvMapper();
appState.pendingMapperFile = null;
hideUploadError();
resetFilterControlsQuiet();
showAppView();
goTab('ov');
recomputeAll(true);
const nowUnique = appState.mergeSummary ? appState.mergeSummary.uniqueCount : 0;
const newAdded = Math.max(0, nowUnique - prevUnique);
const skippedDups = Math.max(0, parsed.trips.length - newAdded);
appState.lastImportCounts = { newAdded, skippedDups };
const msg = formatImportStatusMsg(newAdded, skippedDups, NS.i18n.getLang());
showImportStatus(msg);
NS.ui.showToast('✅', msg, 4500);
trackEvent('csv_mapper_ok', {
source: 'app',
distUnit: mapping.distUnit,
fuelMode: mapping.fuelMode,
hasFuel: mapping.fuel >= 0,
hasKwh: mapping.kwh >= 0,
brandHint
});
if (typeof window !== 'undefined' && window.scrollTo) {
window.scrollTo({ top: 0, behavior: 'smooth' });
}
}
async function addRefuelFromForm(e) {
if (e && typeof e.preventDefault === 'function') e.preventDefault();
const isEn = NS.i18n.getLang() === 'en';
const u = NS.utils.getUnits();
const dateVal = document.getElementById('rf-date')?.value || '';
const rawVol = Number(String(document.getElementById('rf-liters')?.value || '').replace(',', '.'));
if (!dateVal || !Number.isFinite(rawVol) || rawVol <= 0) {
NS.ui.showToast('⚠️', isEn ? 'Enter a valid date and fuel volume.' : 'Podaj poprawną datę i ilość paliwa.', 3000);
return;
}
const liters = u.fuelUnit === 'mpg_uk' ? rawVol * 4.54609 : (u.fuelUnit === 'mpg_us' ? rawVol * 3.785411784 : rawVol);
const rawCostStr = String(document.getElementById('rf-cost')?.value || '').trim().replace(',', '.');
const costVal = rawCostStr === '' ? null : Number(rawCostStr);
const rawOdoStr = String(document.getElementById('rf-odo')?.value || '').trim().replace(',', '.');
const odoVal = rawOdoStr === '' ? null : Number(rawOdoStr);
const odoKm = (odoVal !== null && Number.isFinite(odoVal) && odoVal > 0)
? (u.distUnit === 'mi' ? odoVal * 1.609344 : odoVal)
: null;
const rawDistStr = String(document.getElementById('rf-dist')?.value || '').trim().replace(',', '.');
const distVal = rawDistStr === '' ? null : Number(rawDistStr);
const distKm = (distVal !== null && Number.isFinite(distVal) && distVal > 0)
? (u.distUnit === 'mi' ? distVal * 1.609344 : distVal)
: null;
const fullTank = Boolean(document.getElementById('rf-full')?.checked);
const note = String(document.getElementById('rf-note')?.value || '').trim().slice(0, 60);
const rec = {
id: `rf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
date: dateVal,
liters: Number(liters.toFixed(3)),
cost: costVal !== null && Number.isFinite(costVal) && costVal >= 0 ? Number(costVal.toFixed(2)) : null,
currency: u.currency,
odo: odoKm !== null ? Number(odoKm.toFixed(1)) : null,
dist: distKm !== null ? Number(distKm.toFixed(1)) : null,
fullTank,
note
};
appState.refuels.push(rec);
await NS.db.saveRefuel(rec);
['rf-liters', 'rf-cost', 'rf-odo', 'rf-dist', 'rf-note'].forEach(id => {
const el = document.getElementById(id);
if (el) el.value = '';
});
trackEvent('fuel_log_add', { source: 'app', hasOdo: rec.odo !== null, fullTank });
applyFiltersAndRender();
NS.ui.showToast('✅', isEn ? 'Refuel saved locally' : 'Zapisano tankowanie lokalnie', 2400);
}
async function deleteRefuel(id) {
if (!id) return;
appState.refuels = appState.refuels.filter(r => r.id !== id);
await NS.db.deleteRefuel(id);
applyFiltersAndRender();
}
async function clearAllRefuels() {
if (!appState.refuels.length) return;
const isEn = NS.i18n.getLang() === 'en';
if (typeof confirm === 'function' && !confirm(isEn ? 'Delete all saved refuels from this browser?' : 'Usunąć wszystkie zapisane tankowania z tej przeglądarki?')) return;
appState.refuels = [];
await NS.db.clearRefuels();
applyFiltersAndRender();
NS.ui.showToast('🗑️', isEn ? 'Refuel log cleared' : 'Wyczyszczono dziennik tankowań', 2400);
}
function onFuelCorrToggle(checked) {
appState.applyFuelCorrection = Boolean(checked);
NS.db.saveSetting('applyFuelCorrection', appState.applyFuelCorrection);
trackEvent('fuel_corr_toggle', { source: 'app', enabled: appState.applyFuelCorrection });
applyFiltersAndRender();
}
function onManualFuelCorrInput(rawVal) {
const s = String(rawVal || '').trim().replace(',', '.');
if (s === '') {
appState.manualCorrPct = null;
NS.db.saveSetting('manualCorrPct', null);
} else {
const n = Number(s);
if (Number.isFinite(n) && n >= -30 && n <= 40) {
appState.manualCorrPct = n;
NS.db.saveSetting('manualCorrPct', n);
}
}
applyFiltersAndRender();
}
function onFuelTypeChange(val) {
if (val === 'petrol' || val === 'diesel' || val === 'lpg') {
appState.fuelType = val;
NS.db.saveSetting('fuelType', val);
applyFiltersAndRender();
}
}
async function exportJsonBackup() {
const isEn = NS.i18n.getLang() === 'en';
try {
const payload = await NS.db.exportBackupData();
const d = new Date();
const dateTag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
downloadTextFile(JSON.stringify(payload, null, 2), 'application/json;charset=utf-8', `myautostats-backup-${dateTag}.json`);
trackEvent('backup_export_json', {
source: 'app',
hasFiles: payload.files.length > 0,
hasRefuels: payload.refuels.length > 0
});
NS.ui.showToast('💾', isEn
? `Backup exported (${payload.files.length} CSV, ${payload.refuels.length} refuels)`
: `Zapisano backup (${payload.files.length} CSV, ${payload.refuels.length} tankowań)`, 3400);
} catch (e) {
NS.ui.showToast('⚠️', isEn ? `Backup failed: ${e.message}` : `Nie udało się zapisać backupu: ${e.message}`, 4000);
}
}
function downloadReminderIcs() {
const lang = NS.i18n.getLang();
const isEn = lang === 'en';
const pad2 = n => String(n).padStart(2, '0');
const now = new Date();
const dtStart = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);
const dtEnd = new Date(dtStart.getTime() + 24 * 60 * 60 * 1000);
const fmtDate = d => `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}`;
const fmtStamp = d => `${fmtDate(d)}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}Z`;
const url = `https://myautostats.com/${isEn ? 'en' : 'pl'}/?utm_source=calendar&utm_medium=retention`;
const summary = isEn
? 'MyAutoStats: Export fresh car CSV & save JSON backup'
: 'MyAutoStats: Zgraj nowy plik CSV i zrób backup JSON';
const desc = isEn
? `Quarterly check-in: export your latest trip CSV from your car app (MyToyota / Lexus Link+ / Volvo Cars), drop it into MyAutoStats to track seasonal fuel trends, and save a local .json backup.\\n\\n${url}`
: `Kwartalne przypomnienie: wyeksportuj świeży plik CSV z aplikacji auta (MyToyota / Lexus Link+ / Volvo Cars), wrzuć go do MyAutoStats (porównanie sezonów) i zapisz lokalny backup .json.\\n\\n${url}`;
const uid = `myautostats-90d-${fmtDate(dtStart)}@myautostats.com`;
const ics = [
'BEGIN:VCALENDAR',
'VERSION:2.0',
'PRODID:-//MyAutoStats//Retention Reminder//EN',
'CALSCALE:GREGORIAN',
'METHOD:PUBLISH',
'BEGIN:VEVENT',
`UID:${uid}`,
`DTSTAMP:${fmtStamp(now)}`,
`DTSTART;VALUE=DATE:${fmtDate(dtStart)}`,
`DTEND;VALUE=DATE:${fmtDate(dtEnd)}`,
`SUMMARY:${summary}`,
`DESCRIPTION:${desc}`,
`URL:${url}`,
'BEGIN:VALARM',
'ACTION:DISPLAY',
`DESCRIPTION:${summary}`,
'TRIGGER:PT9H',
'END:VALARM',
'END:VEVENT',
'END:VCALENDAR',
''
].join('\r\n');
downloadTextFile(ics, 'text/calendar;charset=utf-8', `myautostats-reminder-${fmtDate(dtStart)}.ics`);
trackEvent('reminder_ics_download', { lang });
NS.ui.showToast('📅', isEn
? 'Calendar reminder (.ics) saved — import to Google / Apple Calendar'
: 'Zapisano przypomnienie (.ics) — dodaj do Kalendarza Google / Apple', 4000);
}
async function importJsonBackupFile(file) {
if (!file) return;
const isEn = NS.i18n.getLang() === 'en';
const mode = document.getElementById('backup-restore-mode')?.value === 'merge' ? 'merge' : 'replace';
try {
const text = await file.text();
const parsed = JSON.parse(text);
const res = await NS.db.importBackupData(parsed, { mode });
const [settings, refuels, savedFiles] = await Promise.all([
NS.db.getSettings(),
NS.db.getAllRefuels(),
NS.db.getAllFiles()
]);
if (settings.stitchOptions) appState.stitchOptions = Object.assign(appState.stitchOptions, settings.stitchOptions);
appState.addressMode = settings.privacyMask ? 'masked' : 'exact';
appState.applyFuelCorrection = Boolean(settings.applyFuelCorrection);
appState.manualCorrPct = (settings.manualCorrPct !== undefined && settings.manualCorrPct !== null && settings.manualCorrPct !== '')
? Number(settings.manualCorrPct)
: null;
if (settings.fuelType === 'diesel' || settings.fuelType === 'lpg' || settings.fuelType === 'petrol') {
appState.fuelType = settings.fuelType;
}
if (settings.theme === 'dark' || settings.theme === 'light') applyTheme(settings.theme);
appState.refuels = refuels;
appState.isDemo = false;
appState.files = savedFiles.map(parseStoredFileRecord).filter(f => f.trips.length > 0);
syncSettingsControls();
syncUnitUI();
syncPrivacyMaskUI();
if (appState.files.length) {
hideUploadError();
resetFilterControlsQuiet();
showAppView();
goTab('files');
recomputeAll(true);
} else {
updateTopbarAndBadges();
syncUploadSavedBanner();
}
trackEvent('backup_import_json', {
source: 'app',
mode,
hasFiles: res.filesCount > 0,
hasRefuels: res.refuelsCount > 0
});
NS.ui.showToast('✅', isEn
? `Restored ${res.filesCount} CSV, ${res.refuelsCount} refuels, ${res.profilesCount} mapper profiles`
: `Przywrócono ${res.filesCount} CSV, ${res.refuelsCount} tankowań, ${res.profilesCount} profili mappera`, 4500);
} catch (e) {
NS.ui.showToast('⚠️', isEn ? `Invalid backup file: ${e.message}` : `Nieprawidłowy plik backupu: ${e.message}`, 4500);
}
}
NS.app = {
init,
showUploadView,
showAppView,
getFiles,
loadDemoData,
removeFile,
clearAllDatabase,
onStitchSettingChange,
onAdvCbChange,
selectAllAdvGroup,
onDateInputChange,
applyDatePreset,
onFilterFieldChange,
onSearchFocus,
onSearchInput,
onSearchKeyDown,
pickSearchSuggestion,
clearSearchInput,
openCorridorInTrips,
toggleFilterDrawer,
hideImportStatus,
removeFilterPill,
toggleAdvFilters,
toggleHideShortMoves,
resetAllFilters,
goTab,
switchLang,
toggleTheme,
toggleHints,
togglePrivacyMask,
toggleMobileMenu,
closeMobileMenu,
openHelpModal,
closeHelpModal,
openYearCardModal,
closeYearCardModal,
setYearCardPreset,
downloadYearCardPNG,
shareYearCardPNG,
copyYearCardPNG,
toggleUnitMenu,
setUnitOption,
onFuelPriceInput,
openCsvMapper,
openMapperForLastFile,
setMapperDelimiter,
onMapperFieldChange,
closeCsvMapper,
applyCsvMapper,
addRefuelFromForm,
deleteRefuel,
clearAllRefuels,
onFuelCorrToggle,
onManualFuelCorrInput,
onFuelTypeChange,
exportJsonBackup,
downloadReminderIcs,
importJsonBackupFile,
toggleExpMenu,
exportPNG,
exportPrintPDF,
exportMergedCSV,
exportMonthlyCSV,
copySummaryText
};
if (typeof document !== 'undefined') {
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', init);
} else {
init();
}
}
})(typeof window !== 'undefined' ? window : globalThis);