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
function getLang() {
const htmlLang = (document.documentElement && document.documentElement.lang) || 'pl';
return htmlLang.toLowerCase().startsWith('en') ? 'en' : 'pl';
}
function buildFullYearDemoTrips() {
const lines = ['Wyjazd;Data wyjazdu;Cel;Data przyjazdu;Dystans (km);Średnie zużycie paliwa (l/100 km);Kategoria'];
const pad = n => String(n).padStart(2, '0');
const year = 2026;
const seasonalFuel = [5.65, 5.48, 5.05, 4.72, 4.46, 4.28, 4.22, 4.31, 4.58, 4.88, 5.26, 5.58];
const routes = [
{ from: 'Marszałkowska 10, Warszawa', to: 'Puławska 145, Warszawa', d: 14.4, mins: 26, fDelta: 0.15, h: 8 },
{ from: 'Puławska 145, Warszawa', to: 'Marszałkowska 10, Warszawa', d: 14.8, mins: 29, fDelta: 0.25, h: 17 },
{ from: 'Marszałkowska 10, Warszawa', to: 'Al. Jerozolimskie 179, Warszawa', d: 9.2, mins: 19, fDelta: 0.45, h: 12 },
{ from: 'Marszałkowska 10, Warszawa', to: 'Rynek 1, Kazimierz Dolny', d: 142.6, mins: 118, fDelta: -0.35, h: 9 },
{ from: 'Marszałkowska 10, Warszawa', to: 'Długa 28, Gdańsk', d: 338.4, mins: 224, fDelta: 0.55, h: 7 },
{ from: 'Marszałkowska 10, Warszawa', to: 'Krupówki 12, Zakopane', d: 396.2, mins: 278, fDelta: 0.40, h: 6 }
];
for (let m = 0; m < 12; m++) {
const daysInMo = new Date(year, m + 1, 0).getDate();
const baseFuel = seasonalFuel[m];
for (let day = 1; day <= daysInMo; day++) {
const inStreak = m === 6 && day >= 4 && day <= 17;
if (!inStreak && (day + m) % 3 === 0) continue;
const dtObj = new Date(year, m, day);
const dow = dtObj.getDay();
const isWeekend = dow === 0 || dow === 6;
let chosen = [];
if (m === 7 && day === 15) {
chosen = [routes[5]];
} else if (m === 5 && day === 12) {
chosen = [{ from: 'Marszałkowska 10, Warszawa', to: 'Rynek 1, Pułtusk', d: 64.2, mins: 68, fDelta: -0.92, h: 10 }];
} else if (m === 3 && day === 9) {
chosen = [{ from: 'Marszałkowska 10, Warszawa', to: 'Świętokrzyska 20, Warszawa', d: 0.85, mins: 4, fDelta: 2.1, h: 11, exact: true }];
} else if (isWeekend && day % 2 === 0) {
chosen = [routes[3]];
} else if (isWeekend) {
chosen = [routes[2]];
} else {
chosen = [routes[0], routes[1]];
}
chosen.forEach((r, idx) => {
const hh = r.h + (idx === 1 ? 0 : (day % 2));
const mm = (day * 7 + m * 5) % 45;
const start = new Date(year, m, day, hh, mm, 0);
const end = new Date(start.getTime() + r.mins * 60000);
const dist = r.exact ? r.d : Math.max(2.1, r.d + ((day % 5) - 2) * 0.35);
const fuel = Math.max(3.2, baseFuel + r.fDelta + ((day % 4) - 1.5) * 0.12);
const fmt = d => {
const offMin = -d.getTimezoneOffset();
const sign = offMin >= 0 ? '+' : '-';
const absMin = Math.abs(offMin);
const tz = `${sign}${pad(Math.floor(absMin / 60))}:${pad(absMin % 60)}`;
return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00${tz}`;
};
lines.push(
`"${r.from}";"${fmt(start)}";"${r.to}";"${fmt(end)}";"${dist.toFixed(2).replace('.', ',')}";"${fuel.toFixed(2).replace('.', ',')}";"Prywatne"`
);
});
}
}
const parsed = NS.csvParser.parseToyotaCSV(lines.join('\n'), 'demo_wrapped_2026.csv');
return NS.stitch.stitchTrips(parsed.trips, { enabled: true, maxGapMinutes: 10, requireSameArea: true }).trips;
}
function initWrappedPage() {
const canvas = document.getElementById('wrapped-canvas');
if (!canvas || !NS.yearCard || !NS.csvParser) return;
const REAUTO_THEME_KEY = 'myautostats_reauto_theme';
const REAUTO_DARK_THEME_KEY = 'myautostats_reauto_dark_theme';
function isValidTheme(t) {
return t === 'wrapped' || t === 'dark' || t === 'porsche' || t === 'light';
}
let savedTheme = null;
let savedDarkTheme = null;
try {
savedTheme = localStorage.getItem(REAUTO_THEME_KEY);
savedDarkTheme = localStorage.getItem(REAUTO_DARK_THEME_KEY);
} catch (_) {}
const initialDarkTheme = (savedDarkTheme && savedDarkTheme !== 'light' && isValidTheme(savedDarkTheme))
? savedDarkTheme
: 'wrapped';
const initialTheme = isValidTheme(savedTheme) ? savedTheme : initialDarkTheme;
const lang = getLang();
const isEn = lang === 'en';
const state = {
isDemo: true,
hasSavedFiles: false,
fileCount: 0,
trips: buildFullYearDemoTrips(),
preset: 'year',
theme: initialTheme,
lastDarkTheme: initialTheme !== 'light' ? initialTheme : initialDarkTheme,
layout: 'telemetry',
stripMetric: 'liters',
aspect: 'feed',
cardData: null
};
const statusEl = document.getElementById('wrapped-status');
const errEl = document.getElementById('wrapped-err');
const dropz = document.getElementById('wrapped-dropz');
const finput = document.getElementById('wrapped-finput');
const btnDemo = document.getElementById('wrapped-btn-demo');
const btnClear = document.getElementById('wrapped-btn-clear');
const btnDownload = document.getElementById('wrapped-btn-download');
const btnCopy = document.getElementById('wrapped-btn-copy');
const btnShare = document.getElementById('wrapped-btn-share');
const btnCaption = document.getElementById('wrapped-btn-caption');
const toastEl = document.getElementById('wrapped-toast');
let toastTimer = null;
function showToast(msg) {
if (!toastEl) return;
toastEl.textContent = msg;
toastEl.classList.add('show');
clearTimeout(toastTimer);
toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}
function setError(msg) {
if (!errEl) return;
if (!msg) {
errEl.style.display = 'none';
errEl.textContent = '';
} else {
errEl.style.display = 'block';
errEl.textContent = msg;
}
}
function updateStatus() {
if (btnClear) {
btnClear.style.display = (!state.isDemo || state.hasSavedFiles) ? 'inline-flex' : 'none';
}
if (!statusEl) return;
if (state.isDemo) {
statusEl.textContent = isEn
? 'Live Demo Preview · Upload your CSV to generate your personal [re:auto] card'
: 'Podgląd Demo · Wgraj swój plik CSV, aby wygenerować własną kartę [re:auto]';
statusEl.dataset.mode = 'demo';
} else {
const n = state.trips.length;
statusEl.textContent = isEn
? `Your CSV data loaded (${state.fileCount} file${state.fileCount === 1 ? '' : 's'} · ${n} trips · 100% local)`
: `Twoje dane CSV (${state.fileCount} ${state.fileCount === 1 ? 'plik' : 'pliki'} · ${n} tras · 100% lokalnie)`;
statusEl.dataset.mode = 'user';
}
}
function syncPresetPills() {
document.querySelectorAll('[data-wrapped-preset]').forEach(b => {
b.classList.toggle('on', b.dataset.wrappedPreset === state.preset);
});
}
function syncThemePills() {
document.querySelectorAll('[data-wrapped-theme]').forEach(b => {
b.classList.toggle('on', b.dataset.wrappedTheme === state.theme);
});
}
function syncHtmlTheme() {
if (!document.documentElement) return;
document.documentElement.setAttribute('data-theme', state.theme === 'light' ? 'light' : 'dark');
}
function saveReautoTheme() {
try {
localStorage.setItem(REAUTO_THEME_KEY, state.theme);
localStorage.setItem(REAUTO_DARK_THEME_KEY, state.lastDarkTheme);
} catch (_) {}
}
function setCardTheme(nextTheme, opts) {
const options = opts || {};
const resolved = isValidTheme(nextTheme) ? nextTheme : 'wrapped';
if (resolved !== 'light') {
state.lastDarkTheme = resolved;
}
state.theme = resolved;
syncThemePills();
syncHtmlTheme();
if (options.persist !== false) {
saveReautoTheme();
}
if (options.render !== false) {
return render();
}
return Promise.resolve(true);
}
function scrollToGeneratedCard() {
const target = document.querySelector('.wrapped-canvas-frame') || canvas;
if (target && typeof target.scrollIntoView === 'function') {
target.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
if (target && target.classList) {
target.classList.remove('just-generated');
void target.offsetWidth;
target.classList.add('just-generated');
setTimeout(() => target.classList.remove('just-generated'), 1200);
}
}
function syncPageAtmosphere(activeKey) {
if (!document.body || !document.body.dataset) return;
document.body.dataset.cardTheme = state.theme || 'wrapped';
document.body.dataset.activeArch = activeKey || 'weekend';
const stripGroup = document.getElementById('wrapped-strip-group');
if (stripGroup) {
stripGroup.style.display = state.layout === 'telemetry' ? '' : 'none';
}
}
function syncActiveArchetype(data) {
const idMap = {
night_owl: 'night',
weekend_explorer: 'weekend',
early_bird: 'early',
urban_sprinter: 'urban',
highway_cruiser: 'highway',
daily_rhythm: 'daily'
};
const rawId = data && data.archetype ? data.archetype.id : '';
const activeKey = idMap[rawId] || '';
const label = data && data.archetype ? data.archetype.label : '';
document.querySelectorAll('.wrapped-arch-card[data-arch]').forEach(card => {
card.classList.toggle('is-active', Boolean(activeKey && card.dataset.arch === activeKey));
});
syncPageAtmosphere(activeKey);
const liveEl = document.getElementById('wrapped-live-arch');
if (liveEl) {
if (label) {
liveEl.textContent = label;
liveEl.style.display = 'inline-block';
} else {
liveEl.textContent = '';
liveEl.style.display = 'none';
}
}
}
function syncUnitPills() {
const u = NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km' };
document.querySelectorAll('[data-wrapped-fuel-unit]').forEach(b => {
b.classList.toggle('on', b.dataset.wrappedFuelUnit === u.fuelUnit);
});
document.querySelectorAll('[data-wrapped-dist-unit]').forEach(b => {
b.classList.toggle('on', b.dataset.wrappedDistUnit === u.distUnit);
});
const kmMetricBtn = document.querySelector('[data-wrapped-metric="km"]');
if (kmMetricBtn) {
kmMetricBtn.textContent = u.distUnit === 'mi'
? (isEn ? 'Distance (mi)' : 'Dystans (mi)')
: (isEn ? 'Distance (km)' : 'Dystans (km)');
}
const litMetricBtn = document.querySelector('[data-wrapped-metric="liters"]');
if (litMetricBtn) {
const isGal = u.fuelUnit === 'mpg_uk' || u.fuelUnit === 'mpg_us';
litMetricBtn.textContent = isGal
? (isEn ? 'Burned (gal)' : 'Spalone (gal)')
: (isEn ? 'Burned (L)' : 'Spalone (L)');
}
}
function updateSupportStrip(data) {
const stripEl = document.getElementById('wrapped-support-strip');
const txtEl = document.getElementById('wrapped-support-text');
const btnTxtEl = document.getElementById('wrapped-support-btn-txt');
if (!txtEl) return;
if (!state.isDemo && data && data.eligible) {
const u = NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km' };
const dLbl = NS.utils && NS.utils.distUnitLabel ? NS.utils.distUnitLabel(u.distUnit) : 'km';
const fmtInt = n => Math.round(n).toLocaleString(isEn ? 'en-US' : 'pl-PL').replace(/\s/g, '\u00A0');
const distVal = NS.utils && NS.utils.convertDist ? NS.utils.convertDist(data.totalDist || 0, u.distUnit) : (data.totalDist || 0);
const distStr = fmtInt(distVal);
const count = data.tripCount || 0;
const tripsWord = NS.utils && NS.utils.pluralTrips ? NS.utils.pluralTrips(count, lang) : (isEn ? (count === 1 ? 'trip' : 'trips') : 'przejazdów');
const tripsStr = `${fmtInt(count)}\u00A0${tripsWord}`;
txtEl.textContent = isEn
? `Your [re:auto] card crunched ${distStr}\u00A0${dLbl} and ${tripsStr} — buy a coffee.`
: `Policzyliśmy Ci ${distStr}\u00A0${dLbl} i ${tripsStr} na karcie [re:auto] — postaw kawę.`;
if (btnTxtEl) btnTxtEl.textContent = isEn ? 'Buy a coffee' : 'Postaw kawę';
if (stripEl) stripEl.classList.add('is-personal');
} else {
txtEl.textContent = isEn
? 'Like your card? Upload your CSV — MyAutoStats is 100% free.'
: 'Podoba Ci się karta? Wgraj swój CSV — projekt jest w 100% darmowy.';
if (btnTxtEl) btnTxtEl.textContent = isEn ? 'Support project · buy a coffee' : 'Wesprzyj projekt · postaw kawę';
if (stripEl) stripEl.classList.remove('is-personal', 'is-highlight');
}
}
async function render(options) {
const opts = options || {};
setError('');
syncUnitPills();
let filtered = NS.yearCard.yearCardFilterByRange(state.trips, state.preset, { hideShortMoves: false });
let data = NS.yearCard.yearCardComputeData(filtered, state.preset, lang);
if (opts.autoFallback && (!data || !data.eligible) && state.preset === 'year') {
const altFiltered = NS.yearCard.yearCardFilterByRange(state.trips, '12m', { hideShortMoves: false });
const altData = NS.yearCard.yearCardComputeData(altFiltered, '12m', lang);
if (altData && altData.eligible) {
state.preset = '12m';
syncPresetPills();
filtered = altFiltered;
data = altData;
}
}
state.cardData = data;
updateStatus();
updateSupportStrip(data);
syncActiveArchetype(data && data.eligible ? data : null);
if (!data || !data.eligible) {
const count = data ? data.tripCount : 0;
const dist = data ? Math.round(data.totalDist || 0) : 0;
if (!state.isDemo && canvas && canvas.getContext) {
const ctx = canvas.getContext('2d');
if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
}
setError(
isEn
? `Not enough trips in this range (${count} trips, ${dist} km). At least 30 trips and 200 km are required to build a [re:auto] card.`
: `Za mało danych w wybranym zakresie (${count} tras, ${dist} km). Do wygenerowania karty [re:auto] potrzeba min. 30 tras i 200 km.`
);
if (opts.scrollOnDone && errEl && typeof errEl.scrollIntoView === 'function') {
errEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
return false;
}
if (state.aspect === 'story') {
const off = document.createElement('canvas');
off.width = 1080;
off.height = 1350;
await NS.yearCard.yearCardDrawCanvas(off, data, state.theme, state.layout, {
isDemo: state.isDemo,
stripMetric: state.stripMetric,
units: NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : undefined
});
canvas.width = 1080;
canvas.height = 1920;
const ctx = canvas.getContext('2d');
if (ctx) {
const isLightCard = state.theme === 'light';
const isWrappedCard = state.theme === 'wrapped';
if (isWrappedCard) {
const g = ctx.createLinearGradient(0, 0, 1080, 1920);
g.addColorStop(0, '#0b071d');
g.addColorStop(0.55, '#180d36');
g.addColorStop(1, '#0d1a2e');
ctx.fillStyle = g;
} else {
ctx.fillStyle = isLightCard ? '#EAE8E1' : '#0B0F14';
}
ctx.fillRect(0, 0, 1080, 1920);
const fgMain = isLightCard ? '#1C1917' : '#F5F5F4';
const fgSub = isLightCard ? '#57534E' : '#A8A29E';
const accentCol = isWrappedCard ? '#FF4D7D' : '#C84B28';
const mono = '"JetBrains Mono", ui-monospace, monospace';
const sans = '"IBM Plex Sans", system-ui, sans-serif';
ctx.textAlign = 'center';
ctx.font = `700 24px ${mono}`;
ctx.fillStyle = accentCol;
ctx.fillText(isEn ? '[RE:AUTO] · MY YEAR IN DRIVING' : '[RE:AUTO] · MÓJ ROK ZA KIEROWNICĄ', 540, 212);
const cardW = 940;
const cardH = Math.round(cardW * (1350 / 1080));
const cardX = Math.round((1080 - cardW) / 2);
const cardY = 252;
ctx.save();
ctx.beginPath();
ctx.roundRect(cardX, cardY, cardW, cardH, 28);
ctx.clip();
ctx.drawImage(off, cardX, cardY, cardW, cardH);
ctx.restore();
ctx.strokeStyle = isLightCard ? 'rgba(28,25,23,0.16)' : 'rgba(255,255,255,0.16)';
ctx.lineWidth = 2;
ctx.beginPath();
ctx.roundRect(cardX, cardY, cardW, cardH, 28);
ctx.stroke();
ctx.font = `700 32px ${mono}`;
ctx.fillStyle = fgMain;
ctx.fillText(isEn ? 'myautostats.com/en/re-auto' : 'myautostats.com/pl/re-auto', 540, 1510);
ctx.font = `500 22px ${sans}`;
ctx.fillStyle = fgSub;
ctx.fillText(
isEn ? 'Generate yours from CSV · 100% local in browser' : 'Wygeneruj swoją kartę z CSV · 100% lokalnie',
540,
1554
);
ctx.textAlign = 'left';
}
} else {
canvas.width = 1080;
canvas.height = 1350;
await NS.yearCard.yearCardDrawCanvas(canvas, data, state.theme, state.layout, {
isDemo: state.isDemo,
stripMetric: state.stripMetric,
units: NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : undefined
});
}
if (opts.scrollOnDone) scrollToGeneratedCard();
return true;
}
function trackEvent(name, data) {
try {
if (typeof window !== 'undefined' && Array.isArray(window.dataLayer)) {
window.dataLayer.push(Object.assign({ event: name }, data && typeof data === 'object' ? data : {}));
}
} catch (_) {}
}
async function handleFiles(fileList) {
const files = Array.from(fileList || []).filter(f => f && f.name.toLowerCase().endsWith('.csv'));
if (!files.length) {
trackEvent('csv_upload_err', { source: 're-auto', reason: 'not_csv' });
setError(isEn ? 'Please select one or more .csv files.' : 'Wybierz jeden lub kilka plików .csv.');
return;
}
try {
const existingSaved = (NS.db && typeof NS.db.getAllFiles === 'function') ? (await NS.db.getAllFiles()) : [];
const byId = new Map();
const brandsSet = new Set();
for (const rec of existingSaved) {
if (!rec || !rec.rawText) continue;
const parsedSaved = NS.csvParser.parseCSV(rec.rawText, rec.name);
if (parsedSaved.trips.length) {
brandsSet.add(parsedSaved.brand || 'unknown');
byId.set(rec.id, { id: rec.id, name: rec.name, size: rec.size, addedAt: rec.addedAt, rawText: rec.rawText, trips: parsedSaved.trips });
}
}
let addedAny = false;
for (let i = 0; i < files.length; i++) {
const f = files[i];
const text = await f.text();
const parsed = NS.csvParser.parseCSV(text, f.name);
if (parsed.trips.length) {
addedAny = true;
brandsSet.add(parsed.brand || 'unknown');
const match = existingSaved.find(rec => rec.name === f.name && rec.size === f.size);
const id = match ? match.id : `${Date.now()}_${i}_${Math.random().toString(36).slice(2, 7)}`;
const rec = { id, name: f.name, size: f.size, addedAt: Date.now(), rawText: text, trips: parsed.trips };
byId.set(id, rec);
if (NS.db && typeof NS.db.saveFile === 'function') {
await NS.db.saveFile({ id: rec.id, name: rec.name, size: rec.size, addedAt: rec.addedAt, rawText: rec.rawText });
}
}
}
if (!addedAny) {
trackEvent('csv_upload_err', { source: 're-auto', reason: 'no_trips' });
setError(
isEn
? 'No valid trip rows found in the selected CSV. Supported formats: MyToyota, Lexus Link+, and Volvo Cars (or email us a sample from another brand).'
: 'Nie znaleziono poprawnych wierszy przejazdów w wybranym CSV. Obsługiwane formaty: MyToyota, Lexus Link+ oraz Volvo Cars (albo podeślij plik z innej marki na info@myautostats.com).'
);
if (errEl && typeof errEl.scrollIntoView === 'function') {
errEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
return;
}
const records = Array.from(byId.values());
const merged = NS.merge.mergeFileRecords(records);
const settings = (NS.db && typeof NS.db.getSettings === 'function') ? await NS.db.getSettings() : {};
const stitchOpts = Object.assign({ enabled: true, maxGapMinutes: 10, requireSameArea: true }, settings.stitchOptions || {});
const stitched = NS.stitch.stitchTrips(merged.trips, stitchOpts);
state.isDemo = false;
state.hasSavedFiles = true;
state.fileCount = records.length;
state.trips = stitched.trips;
const ok = await render({ autoFallback: true, scrollOnDone: true });
if (ok) {
const bLabel = brandsSet.size === 1 ? Array.from(brandsSet)[0] : 'mixed';
trackEvent('csv_upload_ok', { source: 're-auto', brand: bLabel, files: records.length });
showToast(isEn ? 'Your [re:auto] card is ready!' : 'Twoja karta [re:auto] jest gotowa!');
}
} catch (e) {
trackEvent('csv_upload_err', { source: 're-auto', reason: 'read_error' });
setError(isEn ? `Could not read CSV file: ${e.message}` : `Nie udało się odczytać pliku CSV: ${e.message}`);
} finally {
if (finput) finput.value = '';
}
}
if (finput) {
finput.addEventListener('change', e => {
if (e.target.files && e.target.files.length) handleFiles(e.target.files);
});
}
if (dropz) {
dropz.addEventListener('click', e => {
if (e.target && e.target.closest && e.target.closest('label, button, input, a')) return;
if (finput) finput.click();
});
['dragenter', 'dragover'].forEach(ev => {
dropz.addEventListener(ev, e => {
e.preventDefault();
dropz.classList.add('ov');
});
});
['dragleave', 'drop'].forEach(ev => {
dropz.addEventListener(ev, e => {
e.preventDefault();
dropz.classList.remove('ov');
});
});
dropz.addEventListener('drop', e => {
if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
handleFiles(e.dataTransfer.files);
}
});
}
document.addEventListener('dragover', e => {
if (e.dataTransfer && e.dataTransfer.types && Array.from(e.dataTransfer.types).includes('Files')) {
e.preventDefault();
}
});
document.addEventListener('drop', e => {
if (dropz && dropz.contains(e.target)) return;
if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
e.preventDefault();
handleFiles(e.dataTransfer.files);
}
});
if (btnDemo) {
btnDemo.addEventListener('click', async () => {
state.isDemo = true;
state.fileCount = 0;
state.trips = buildFullYearDemoTrips();
trackEvent('demo_start', { source: 're-auto' });
await render();
showToast(isEn ? 'Demo preview loaded' : 'Załadowano podgląd Demo');
});
}
if (btnClear) {
btnClear.addEventListener('click', async () => {
try {
if (NS.db && typeof NS.db.clearFiles === 'function') {
await NS.db.clearFiles();
}
} catch (_) {}
state.isDemo = true;
state.hasSavedFiles = false;
state.fileCount = 0;
state.trips = buildFullYearDemoTrips();
state.preset = 'year';
syncPresetPills();
if (finput) finput.value = '';
await render();
showToast(isEn ? 'Saved CSV files cleared — Demo preview restored' : 'Usunięto pliki CSV — przywrócono podgląd Demo');
});
}
document.querySelectorAll('[data-wrapped-preset]').forEach(btn => {
btn.addEventListener('click', async () => {
state.preset = btn.dataset.wrappedPreset;
document.querySelectorAll('[data-wrapped-preset]').forEach(b => b.classList.toggle('on', b === btn));
await render();
});
});
document.querySelectorAll('[data-wrapped-theme]').forEach(btn => {
btn.addEventListener('click', async () => {
await setCardTheme(btn.dataset.wrappedTheme);
});
});
document.querySelectorAll('[data-wrapped-layout]').forEach(btn => {
btn.addEventListener('click', async () => {
state.layout = btn.dataset.wrappedLayout;
document.querySelectorAll('[data-wrapped-layout]').forEach(b => b.classList.toggle('on', b === btn));
await render();
});
});
document.querySelectorAll('[data-wrapped-metric]').forEach(btn => {
btn.addEventListener('click', async () => {
state.stripMetric = btn.dataset.wrappedMetric;
document.querySelectorAll('[data-wrapped-metric]').forEach(b => b.classList.toggle('on', b === btn));
await render();
});
});
document.querySelectorAll('[data-wrapped-fuel-unit]').forEach(btn => {
btn.addEventListener('click', async () => {
if (!NS.utils || !NS.utils.setUnits) return;
const fu = btn.dataset.wrappedFuelUnit;
const nextDist = fu === 'l100' ? 'km' : 'mi';
NS.utils.setUnits({ fuelUnit: fu, distUnit: nextDist });
syncUnitPills();
await render();
});
});
document.querySelectorAll('[data-wrapped-dist-unit]').forEach(btn => {
btn.addEventListener('click', async () => {
if (!NS.utils || !NS.utils.setUnits) return;
NS.utils.setUnits({ distUnit: btn.dataset.wrappedDistUnit });
syncUnitPills();
await render();
});
});
document.querySelectorAll('[data-wrapped-aspect]').forEach(btn => {
btn.addEventListener('click', async () => {
state.aspect = btn.dataset.wrappedAspect === 'story' ? 'story' : 'feed';
document.querySelectorAll('[data-wrapped-aspect]').forEach(b => b.classList.toggle('on', b === btn));
if (btnDownload) {
btnDownload.textContent = state.aspect === 'story'
? (isEn ? 'Download PNG (1080×1920)' : 'Pobierz PNG (1080×1920)')
: (isEn ? 'Download PNG (1080×1350)' : 'Pobierz PNG (1080×1350)');
}
await render();
});
});
function buildShareCaption(d) {
const u = NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100', distUnit: 'km' };
const distVal = NS.utils && NS.utils.convertDistance ? NS.utils.convertDistance(d.totalDist || 0, u.distUnit) : (d.totalDist || 0);
const distTxt = Math.round(distVal).toLocaleString(isEn ? 'en-US' : 'pl-PL');
const dUnit = u.distUnit === 'mi' ? 'mi' : 'km';
const fTxt = d.weightedFuel > 0
? (NS.utils && NS.utils.formatFuel ? NS.utils.formatFuel(d.weightedFuel, u.fuelUnit) : `${d.weightedFuel.toFixed(2).replace(isEn ? '.' : ',', isEn ? '.' : ',')} l/100km`)
: '';
const arch = d.archetype && d.archetype.label ? d.archetype.label : '';
const shareUrl = `https://myautostats.com/${isEn ? 'en' : 'pl'}/re-auto/?utm_source=reauto_share&utm_medium=social`;
if (isEn) {
return [
`My [re:auto] driving year in numbers${state.isDemo ? ' (demo)' : ''}:`,
`• ${distTxt} ${dUnit} across ${d.tripCount} trips`,
fTxt ? `• Distance-weighted fuel: ${fTxt}` : '',
arch ? `• Archetype: ${arch}` : '',
d.streakDays > 1 ? `• Best streak: ${d.streakDays} days` : '',
`Zero streets, VINs, or dates — generated 100% locally in browser: ${shareUrl}`
].filter(Boolean).join('\n');
}
return [
`Moje [re:auto] — podsumowanie jazdy z CSV${state.isDemo ? ' (demo)' : ''}:`,
`• ${distTxt} ${dUnit} w ${d.tripCount} przejazdach`,
fTxt ? `• Średnie spalanie (ważone dystansem): ${fTxt}` : '',
arch ? `• Archetyp kierowcy: ${arch}` : '',
d.streakDays > 1 ? `• Najdłuższa seria dni: ${d.streakDays}` : '',
`Bez ulic, VIN i dat — wygenerowane 100% lokalnie w przeglądarce: ${shareUrl}`
].filter(Boolean).join('\n');
}
function copyCaptionText(text) {
if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
}
try {
const ta = document.createElement('textarea');
ta.value = text;
ta.setAttribute('readonly', '');
ta.style.position = 'fixed';
ta.style.opacity = '0';
document.body.appendChild(ta);
ta.select();
const ok = document.execCommand('copy');
ta.remove();
return Promise.resolve(Boolean(ok));
} catch (_) {
return Promise.resolve(false);
}
}
if (btnDownload) {
btnDownload.addEventListener('click', async () => {
if (!state.cardData || !state.cardData.eligible) return;
const blob = await NS.yearCard.yearCardCanvasToBlob(canvas);
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
const aspectSuffix = state.aspect === 'story' ? '-story-9x16' : '';
a.download = `myautostats-re-auto-${state.cardData.slug}${aspectSuffix}.png`;
document.body.appendChild(a);
a.click();
a.remove();
setTimeout(() => URL.revokeObjectURL(url), 1500);
trackEvent('reauto_download_png', {
preset: state.preset,
theme: state.theme,
layout: state.layout,
aspect: state.aspect,
demo: state.isDemo
});
if (!state.isDemo) {
const stripEl = document.getElementById('wrapped-support-strip');
if (stripEl) stripEl.classList.add('is-highlight');
}
showToast(isEn ? '[re:auto] PNG downloaded!' : 'Zapisano kartę [re:auto] PNG!');
});
}
if (btnCopy) {
btnCopy.addEventListener('click', async () => {
if (!state.cardData || !state.cardData.eligible) return;
try {
if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
const blob = await NS.yearCard.yearCardCanvasToBlob(canvas);
await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
showToast(isEn ? 'Image copied to clipboard!' : 'Skopiowano obraz do schowka!');
return;
}
showToast(isEn ? 'Clipboard image copy not supported here — use Download PNG' : 'Ta przeglądarka nie obsługuje kopiowania PNG — użyj Pobierz PNG');
} catch (_) {
showToast(isEn ? 'Could not copy — use Download PNG' : 'Nie udało się skopiować — użyj Pobierz PNG');
}
});
}
if (btnShare) {
btnShare.addEventListener('click', async () => {
if (!state.cardData || !state.cardData.eligible) return;
try {
const blob = await NS.yearCard.yearCardCanvasToBlob(canvas);
const aspectSuffix = state.aspect === 'story' ? '-story-9x16' : '';
const file = new File([blob], `myautostats-re-auto-${state.cardData.slug}${aspectSuffix}.png`, { type: 'image/png' });
const caption = buildShareCaption(state.cardData);
if (navigator.canShare && navigator.canShare({ files: [file] })) {
await navigator.share({
files: [file],
title: String(state.cardData.title || '').replace(/^MyAutoStats/, '[re:auto]'),
text: caption
});
trackEvent('reauto_share', { aspect: state.aspect, layout: state.layout, demo: state.isDemo });
return;
}
if (btnDownload) btnDownload.click();
} catch (_) {}
});
}
if (btnCaption) {
btnCaption.addEventListener('click', async () => {
if (!state.cardData || !state.cardData.eligible) return;
const caption = buildShareCaption(state.cardData);
const ok = await copyCaptionText(caption);
trackEvent('reauto_copy_caption', { aspect: state.aspect, demo: state.isDemo });
showToast(
ok
? (isEn ? 'Post caption copied — paste on FB / Reddit / X!' : 'Opis posta skopiowany — wklej na FB / Reddit / Wykop!')
: (isEn ? 'Could not copy caption automatically' : 'Nie udało się skopiować opisu automatycznie')
);
});
}
async function restoreSavedFiles() {
if (!NS.db || typeof NS.db.getAllFiles !== 'function') return;
try {
const saved = await NS.db.getAllFiles();
if (!saved || !saved.length) return;
const records = [];
for (const rec of saved) {
const parsed = NS.csvParser.parseCSV(rec.rawText, rec.name);
if (parsed.trips.length) records.push({ id: rec.id, name: rec.name, trips: parsed.trips });
}
if (!records.length) return;
const merged = NS.merge.mergeFileRecords(records);
const settings = (typeof NS.db.getSettings === 'function') ? await NS.db.getSettings() : {};
const stitchOpts = Object.assign({ enabled: true, maxGapMinutes: 10, requireSameArea: true }, settings.stitchOptions || {});
const stitched = NS.stitch.stitchTrips(merged.trips, stitchOpts);
if (stitched.trips.length) {
state.isDemo = false;
state.hasSavedFiles = true;
state.fileCount = records.length;
state.trips = stitched.trips;
await render({ autoFallback: true });
}
} catch (_) {}
}
syncThemePills();
syncHtmlTheme();
if (typeof MutationObserver !== 'undefined' && document.documentElement) {
const themeObserver = new MutationObserver(() => {
const htmlTheme = document.documentElement.getAttribute('data-theme');
if (htmlTheme === 'light' && state.theme !== 'light') {
setCardTheme('light');
} else if (htmlTheme === 'dark' && state.theme === 'light') {
setCardTheme(state.lastDarkTheme || 'wrapped');
}
});
themeObserver.observe(document.documentElement, {
attributes: true,
attributeFilter: ['data-theme']
});
}
render();
restoreSavedFiles();
}
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', initWrappedPage);
} else {
initWrappedPage();
}
})(typeof window !== 'undefined' ? window : globalThis);