/* Unit & integration tests for Roadlytics core modules executed via macOS jsc */
load('src/js/core/utils.js');
load('src/js/core/csv-parser.js');
load('src/js/core/merge.js');
load('src/js/core/stitch.js');
load('src/js/core/stats.js');
load('src/js/core/filters.js');
load('src/js/core/export.js');
load('src/js/core/year-card.js');

var R = Roadlytics;
var passed = 0;
var failed = 0;

function assert(cond, msg) {
  if (!cond) {
    print('FAIL: ' + msg);
    failed++;
  } else {
    passed++;
  }
}

function assertClose(a, b, eps, msg) {
  if (Math.abs(a - b) > eps) {
    print('FAIL: ' + msg + ' (got ' + a + ', expected ' + b + ')');
    failed++;
  } else {
    passed++;
  }
}

// 1. Utils tests
assert(Number.isNaN(R.utils.parseNum('')), 'parseNum empty string -> NaN');
assert(Number.isNaN(R.utils.parseNum('-')), 'parseNum dash -> NaN');
assert(R.utils.parseNum('0') === 0, 'parseNum "0" -> 0');
assertClose(R.utils.parseNum('4,32'), 4.32, 0.0001, 'parseNum "4,32"');
assert(R.utils.countDecimals('75,48') === 2, 'countDecimals 75,48 === 2');
assert(R.utils.countDecimals('75,5') === 1, 'countDecimals 75,5 === 1');
assert(R.utils.countDecimals('') === -1, 'countDecimals empty === -1');

var dab = R.utils.parseAddress('05-334, Dąbrówka, województwo mazowieckie, Polska');
assert(dab.shortLabel === 'Dąbrówka (05-334)', 'Dąbrówka shortLabel without street should not be bare zip: ' + dab.shortLabel);
assert(dab.groupedLabel === 'Dąbrówka', 'Dąbrówka groupedLabel: ' + dab.groupedLabel);

var targ = R.utils.parseAddress('Targowa 69/71, 03-729 Warszawa, województwo mazowieckie, Polska');
assert(targ.streetBase === 'Targowa', 'Targowa streetBase: ' + targ.streetBase);
assert(targ.groupedLabel === 'Targowa, Warszawa', 'Targowa groupedLabel: ' + targ.groupedLabel);

var maja = R.utils.parseAddress('1 Maja 24, 05-340 Kołbiel, województwo mazowieckie, Polska');
assert(maja.streetBase === '1 Maja', '1 Maja streetBase keeps leading 1: ' + maja.streetBase);

// 2. Real CSV parsing
var txt1 = readFile('local_export_1.csv');
var txt2 = readFile('local_export_2.csv');

var p1 = R.csvParser.parseToyotaCSV(txt1, 'file1.csv');
var p2 = R.csvParser.parseToyotaCSV(txt2, 'file2.csv');

assert(p1.colsDetected === true, 'File 1 headers detected');
assert(p2.colsDetected === true, 'File 2 headers detected');
assert(p1.trips.length === 532, 'File 1 trip count === 532, got ' + p1.trips.length);
assert(p2.trips.length === 586, 'File 2 trip count === 586, got ' + p2.trips.length);

// Empty fuel in File 2 must be NaN (hasFuel=false), not 0
var emptyFuelRow = p2.trips.find(function (t) { return t.fromMs === new Date('2026-05-03T14:17:04.000+02:00').getTime(); });
assert(emptyFuelRow && emptyFuelRow.hasFuel === false, 'Empty fuel cell in File 2 has hasFuel=false');
var zeroFuelRow = p1.trips.find(function (t) { return t.fromMs === new Date('2026-05-03T14:17:04.000+02:00').getTime(); });
assert(zeroFuelRow && zeroFuelRow.hasFuel === true && zeroFuelRow.isEvZero === true, 'Explicit 0 fuel in File 1 isEvZero=true');

// 3. Merge & precision preservation (order-independent!)
var m12 = R.merge.mergeFileRecords([
  { id: '1', name: 'f1.csv', trips: p1.trips },
  { id: '2', name: 'f2.csv', trips: p2.trips }
]);
var m21 = R.merge.mergeFileRecords([
  { id: '2', name: 'f2.csv', trips: p2.trips },
  { id: '1', name: 'f1.csv', trips: p1.trips }
]);

assert(m12.summary.uniqueCount === 695, 'Merged unique trips === 695, got ' + m12.summary.uniqueCount);
assert(m12.summary.duplicateCount === 423, 'Duplicate count === 423, got ' + m12.summary.duplicateCount);
assert(m21.summary.uniqueCount === 695, 'Reverse merge unique === 695');

// Check that even when File 2 (1 decimal) comes first, File 1's 2-decimal precision wins
var sampleId = new Date('2025-08-02T09:15:48.000+02:00').getTime() + '_' + new Date('2025-08-02T10:40:13.000+02:00').getTime();
var mergedSample = m21.trips.find(function (t) { return t.id === sampleId; });
assert(mergedSample && Math.abs(mergedSample.dist - 75.48) < 0.001, 'Higher precision dist 75.48 kept over 75.5, got ' + (mergedSample && mergedSample.dist));
assert(mergedSample && Math.abs(mergedSample.fuel - 4.04) < 0.001, 'Higher precision fuel 4.04 kept over 4.0, got ' + (mergedSample && mergedSample.fuel));

// 4. Compare 2 files
var cmp = R.merge.compareFiles(p1.trips, p2.trips, 'May', 'Jul');
assert(cmp.commonCount === 423, 'Compare commonCount === 423, got ' + cmp.commonCount);
assert(cmp.onlyInA.length === 109, 'Only in May === 109, got ' + cmp.onlyInA.length);
assert(cmp.onlyInB.length === 163, 'Only in Jul === 163, got ' + cmp.onlyInB.length);
assert(cmp.relation === 'partial_overlap', 'Relation is partial_overlap');
assert(cmp.addressDiffs.length === 40, 'Address re-geocoding diffs === 40, got ' + cmp.addressDiffs.length);
assert(cmp.valueConflicts.length === 0, 'No big value conflicts, got ' + cmp.valueConflicts.length);

// 5. Stats (weighted fuel & full 24h)
var rawStats = R.stats.computeStats(m12.trips, { addressMode: 'exact' });
assertClose(rawStats.totalDist, 12717.5, 0.2, 'Total merged distance ~12717.5 km');
assertClose(rawStats.weightedFuel, 5.09, 0.03, 'Weighted fuel ~5.09 l/100km (not 6.17!)');
assert(rawStats.hours.length === 24, '24 hours tracked');
assert(rawStats.hours[23].count >= 1, 'Night hour 23:00 captured in stats');

// 6. Trip stitching conservation laws
var stitched = R.stitch.stitchTrips(m12.trips, { enabled: true, maxGapMinutes: 10, requireSameArea: true });
assert(stitched.stats.stitchedGroups > 0, 'Stitched groups > 0: ' + stitched.stats.stitchedGroups);
assert(stitched.trips.length < m12.trips.length, 'Stitched count < raw count');

var stitchedStats = R.stats.computeStats(stitched.trips, { addressMode: 'grouped' });
assertClose(stitchedStats.totalDist, rawStats.totalDist, 0.01, 'Total km preserved identically after stitching');
assertClose(stitchedStats.totalLiters, rawStats.totalLiters, 0.01, 'Total fuel liters preserved identically after stitching');
assertClose(stitchedStats.weightedFuel, rawStats.weightedFuel, 0.01, 'Weighted l/100km preserved identically after stitching');

// 7. Global filters (eco tier + hideShortMoves < 0.5 km)
var fState = R.filters.createDefaultFilterState();
fState.fuelTier = 'eco';
var ecoTrips = R.filters.applyGlobalFilters(m12.trips, fState);
assert(ecoTrips.length === 334, 'Eco (<5.5, >0) filter finds 334 trips in merged set, got ' + ecoTrips.length);

var shortState = R.filters.createDefaultFilterState();
shortState.hideShortMoves = true;
assert(R.filters.isFilterActive(shortState) === true, 'hideShortMoves marks filter active');
var nonShortTrips = R.filters.applyGlobalFilters(m12.trips, shortState);
assert(nonShortTrips.length < m12.trips.length, 'hideShortMoves filters out < 0.5 km moves (' + nonShortTrips.length + ' < ' + m12.trips.length + ')');
assert(nonShortTrips.every(function (t) { return t.dist >= 0.5; }), 'All remaining trips after hideShortMoves are >= 0.5 km');

// 8. Enhanced stats (speed weighted fuel, seasonal, corridors, consistent >=5 km records, fuelTiers km)
var hasSpdFuel = rawStats.spdBuckets.some(function (b) { return b.count > 0 && b.weightedFuel > 0; });
assert(hasSpdFuel, 'Speed buckets track weightedFuel > 0');
assert(rawStats.seasonal && rawStats.seasonal.warm.count > 0 && rawStats.seasonal.cold.count > 0, 'Both warm and cold seasons populated');
assertClose(rawStats.seasonal.warm.dist + rawStats.seasonal.cold.dist, rawStats.totalDist, 0.01, 'Seasonal distances sum to totalDist');
assert(rawStats.corridors && rawStats.corridors.length > 0, 'Bidirectional corridors built');
var topCorr = rawStats.corridors[0];
assert(topCorr.totalCount === topCorr.ab.count + topCorr.ba.count, 'Corridor totalCount equals sum of both directions');
assertClose(rawStats.minFuel, rawStats.records.mostEfficient.fuel, 0.001, 'minFuel and records.mostEfficient share exact >=5 km threshold');
assertClose(rawStats.maxFuel, rawStats.records.worstEff.fuel, 0.001, 'maxFuel and records.worstEff share exact >=5 km threshold');
assert(rawStats.records.fastestTrip && rawStats.records.fastestTrip.avgSpd > 0, 'records.fastestTrip populated');
assertClose(rawStats.fuelTiers.ecoDist + rawStats.fuelTiers.midDist + rawStats.fuelTiers.highDist, rawStats.fuelTiers.iceDist, 0.01, 'fuelTiers distances sum cleanly');

// 9. Export builders (Trips Excel CSV, Monthly Excel CSV, Clipboard summary, Canvas PNG card)
assert(R.exp.csvCell('foo; "bar"\nbaz') === '"foo; ""bar"" baz"', 'csvCell quotes semicolons, quotes, newlines cleanly');
var tripsCsvOut = R.exp.buildTripsExcelCSV(m12.trips, 'pl');
assert(tripsCsvOut.csv.charCodeAt(0) === 0xFEFF, 'Trips CSV starts with UTF-8 BOM');
var tripsCsvLines = tripsCsvOut.csv.slice(1).split('\r\n');
assert(tripsCsvOut.count === m12.trips.length, 'Trips CSV count matches trips length');
assert(tripsCsvLines.length === m12.trips.length + 1, 'Trips CSV lines === trips + header');
assert(tripsCsvLines[0].split(';').length === 12, 'Trips CSV header has 12 Excel columns');
assert(/^\d{4}-\d{2}-\d{2};\d{2}:\d{2};\d{2}:\d{2};/.test(tripsCsvLines[1]), 'Trips CSV row starts with local YYYY-MM-DD;HH:MM;HH:MM');
assert(tripsCsvLines[1].indexOf(',') !== -1, 'Trips CSV formats numbers with decimal comma');

// Verify synthetic trip with semicolon & quote in address is cleanly escaped as 12 columns
var dirtyTrip = Object.assign({}, m12.trips[0], { fromAddr: 'ul. Test; "Bramka" 1', toAddr: 'Cel\nNowy' });
var dirtyCsv = R.exp.buildTripsExcelCSV([dirtyTrip], 'en');
assert(dirtyCsv.csv.indexOf('"ul. Test; ""Bramka"" 1"') !== -1, 'Dirty address properly RFC4180 escaped');

var monCsvOut = R.exp.buildMonthlyExcelCSV(rawStats, 'pl');
assert(monCsvOut.csv.charCodeAt(0) === 0xFEFF, 'Monthly CSV starts with UTF-8 BOM');
var monCsvLines = monCsvOut.csv.slice(1).split('\r\n');
assert(monCsvOut.count === rawStats.monthly.length, 'Monthly CSV row count matches rawStats.monthly');
assert(monCsvLines.length === rawStats.monthly.length + 1, 'Monthly CSV lines === months + header');
assert(monCsvLines[0].split(';').length === 6, 'Monthly CSV header has 6 columns');
assert(/^\d{4}-\d{2};\d+;/.test(monCsvLines[1]), 'Monthly CSV row starts with YYYY-MM;count;');

var clipPl = R.exp.buildClipboardSummary(rawStats, 'pl');
var clipEn = R.exp.buildClipboardSummary(rawStats, 'en');
assert(clipPl.indexOf('Ciepłe (Kwi–Paź)') !== -1 && clipPl.indexOf('Rekord eko') !== -1 && clipPl.indexOf('Najczęstsze korytarze') !== -1, 'PL clipboard summary includes seasons, eco record, corridors');
assert(clipEn.indexOf('Warm (Apr–Oct)') !== -1 && clipEn.indexOf('Best efficiency') !== -1 && clipEn.indexOf('Top corridors') !== -1, 'EN clipboard summary includes seasons, eco record, corridors');

// Canvas 2D summary card smoke test
var drawnTexts = [];
var mockCtx = {
  createLinearGradient: function () { return { addColorStop: function () {} }; },
  createRadialGradient: function () { return { addColorStop: function () {} }; },
  fillRect: function () {},
  beginPath: function () {},
  moveTo: function () {},
  arcTo: function () {},
  closePath: function () {},
  fill: function () {},
  stroke: function () {},
  measureText: function (s) { return { width: String(s || '').length * 7 }; },
  fillText: function (s) { drawnTexts.push(String(s)); }
};
R.exp.drawSummaryCard(mockCtx, 1200, 740, rawStats, { lang: 'pl', stitchLabel: 'Wyłączone' });
assert(drawnTexts.some(function (t) { return t === 'MyAutoStats'; }), 'Canvas card renders MyAutoStats title');
assert(drawnTexts.some(function (t) { return t.indexOf('https://myautostats.com') !== -1; }), 'Canvas card renders website URL source');
assert(drawnTexts.some(function (t) { return t === 'Created by Wojciech Latacz'; }), 'Canvas card renders author attribution');

// 10. Search normalization, street-prefix tolerance & autocomplete suggestions
assert(JSON.stringify(R.filters.tokenizeSearchQuery('ul targow')) === '["targow"]', 'tokenizeSearchQuery strips standalone ul prefix');
assert(JSON.stringify(R.filters.tokenizeSearchQuery('ul. targowa, warszawa')) === '["targowa","warszawa"]', 'tokenizeSearchQuery strips ul. and splits tokens');
var ulTargowState = R.filters.createDefaultFilterState();
ulTargowState.search = 'ul targow';
var ulTargowHits = R.filters.applyGlobalFilters(m12.trips, ulTargowState);
assert(ulTargowHits.length > 0, '"ul targow" finds matching trips (' + ulTargowHits.length + ')');

var asciiDiacriticState = R.filters.createDefaultFilterState();
asciiDiacriticState.search = 'dabrowka';
var dabHits = R.filters.applyGlobalFilters(m12.trips, asciiDiacriticState);
assert(dabHits.length > 0, 'Diacritic-insensitive search "dabrowka" matches Dąbrówka (' + dabHits.length + ')');

var sugTargow = R.filters.buildSearchSuggestions(m12.trips, 'ul targow', 8);
assert(sugTargow.length > 0 && sugTargow[0].norm.indexOf('targow') !== -1, 'Autocomplete suggestions for "ul targow" start with matching street');
assert(sugTargow[0].count > 0, 'Autocomplete suggestion carries trip count');

var sugTop = R.filters.buildSearchSuggestions(m12.trips, '', 6);
assert(sugTop.length === 6 && sugTop[0].count >= sugTop[1].count, 'Empty query suggestions return top 6 places sorted by count desc');

// 11. Per-endpoint search isolation, house-number boundaries & 1:1 suggestion match
var freeTarg69 = R.filters.createDefaultFilterState();
freeTarg69.search = 'targowa 69';
var freeTarg69Hits = R.filters.applyGlobalFilters(m12.trips, freeTarg69);
assert(freeTarg69Hits.length === 302, 'Free search "targowa 69" excludes cross-endpoint 03-694 zip leaks (302 trips), got ' + freeTarg69Hits.length);

var freeTarg6 = R.filters.createDefaultFilterState();
freeTarg6.search = 'targowa 6';
var freeTarg6Hits = R.filters.applyGlobalFilters(m12.trips, freeTarg6);
assert(!freeTarg6Hits.some(function (t) {
  return (t.fromParsed.shortLabel === 'Targowa 76, Warszawa' || t.toParsed.shortLabel === 'Targowa 76, Warszawa') &&
    t.fromParsed.shortLabel.indexOf('Targowa 6') === -1 && t.toParsed.shortLabel.indexOf('Targowa 6') === -1;
}), 'Numeric prefix "targowa 6" does not match Targowa 76');

var zipSearchState = R.filters.createDefaultFilterState();
zipSearchState.search = '03-694';
var zipHits = R.filters.applyGlobalFilters(m12.trips, zipSearchState);
assert(zipHits.length > 0, 'Explicit ZIP search "03-694" finds trips (' + zipHits.length + ')');

var zipCompactState = R.filters.createDefaultFilterState();
zipCompactState.search = '03694';
var zipCompactHits = R.filters.applyGlobalFilters(m12.trips, zipCompactState);
assert(zipCompactHits.length === zipHits.length, 'Compact ZIP "03694" matches "03-694" trips');

var sugTarg15 = R.filters.buildSearchSuggestions(m12.trips, 'targowa', 15);
assert(sugTarg15.length >= 12, 'Higher limit (15) surfaces full Targowa street + numbers list (' + sugTarg15.length + ')');
sugTarg15.forEach(function (sug) {
  var st = R.filters.createDefaultFilterState();
  st.search = sug.label;
  st.searchMatch = { kind: sug.kind, norm: sug.norm, label: sug.label };
  var exactHits = R.filters.applyGlobalFilters(m12.trips, st);
  assert(exactHits.length === sug.count, '1:1 exact pick "' + sug.label + '" returns ' + sug.count + ' trips, got ' + exactHits.length);
});

var staleExactState = R.filters.createDefaultFilterState();
staleExactState.search = 'targowa';
staleExactState.searchMatch = { kind: 'address', norm: 'targowa 69, warszawa', label: 'Targowa 69, Warszawa' };
assert(R.filters.applyGlobalFilters(m12.trips, staleExactState).length === 382, 'Stale searchMatch falls back to free text "targowa" (382)');

var sugTarg6 = R.filters.buildSearchSuggestions(m12.trips, 'targowa 6', 15);
assert(!sugTarg6.some(function (s) { return s.label === 'Targowa 76, Warszawa'; }), 'Autocomplete "targowa 6" excludes Targowa 76');

// 8. Security: CSV Formula Injection Protection
var maliciousTrip = Object.assign({}, m12.trips[0], {
  fromAddr: '=CMD|\' /C calc\'!A0',
  toAddr: '+10+20',
  cat: '  @SUM(A1:A2)'
});
var csvOut = R.exp.buildTripsExcelCSV([maliciousTrip], 'pl').csv;
assert(csvOut.indexOf("'=CMD") !== -1, 'CSV export neutralizes "=" formula prefix');
assert(csvOut.indexOf("'+10+20") !== -1, 'CSV export neutralizes "+" formula prefix');
assert(R.exp.csvCell('-5*5') === "'-5*5", 'CSV export neutralizes "-" formula prefix');
assert(csvOut.indexOf("'  @SUM") !== -1, 'CSV export neutralizes leading-whitespace "@" formula prefix');

// 9. DST transition streak accuracy (25-hour / 23-hour day boundaries)
var d1 = new Date(2025, 9, 25, 12, 0);
var d2 = new Date(2025, 9, 26, 12, 0);
var d3 = new Date(2025, 9, 27, 12, 0);
var dstTrips = [
  Object.assign({}, m12.trips[0], { fromTime: d1, toTime: d1, fromMs: d1.getTime(), toMs: d1.getTime(), dist: 10 }),
  Object.assign({}, m12.trips[0], { fromTime: d2, toTime: d2, fromMs: d2.getTime(), toMs: d2.getTime(), dist: 12 }),
  Object.assign({}, m12.trips[0], { fromTime: d3, toTime: d3, fromMs: d3.getTime(), toMs: d3.getTime(), dist: 15 })
];
var dstStats = R.stats.computeStats(dstTrips);
assert(dstStats.records.bestStreak === 3, 'DST transition does not break 3-day consecutive streak');
assert(
  R.utils.toISODate(dstStats.records.bestStreakStart) === '2025-10-25' &&
  R.utils.toISODate(dstStats.records.bestStreakEnd) === '2025-10-27',
  'DST streak tracks exact start and end dates'
);

// 10. Google Maps address sanitization for HERE highway/road prefixes
assert(
  R.utils.sanitizeAddressForGoogleMaps('Trasa Bohaterów Bitwy Warszawskiej 1920 r., 55-095 Łosice, województwo dolnośląskie, Polska') ===
    '55-095 Łosice, dolnośląskie, Polska',
  'Strips ceremonial S8 expressway name while preserving postal code + village + voivodeship'
);
assert(
  R.utils.sanitizeAddressForGoogleMaps('Autostrada Wolności, 95-061 Nowostawy Dolne, województwo łódzkie, Polska') ===
    '95-061 Nowostawy Dolne, łódzkie, Polska',
  'Strips Autostrada Wolności prefix for Google Maps'
);
assert(
  R.utils.sanitizeAddressForGoogleMaps('A4, 47-154 Wysoka, województwo opolskie, Polska') ===
    '47-154 Wysoka, opolskie, Polska',
  'Strips bare A4 road code for Google Maps'
);
assert(
  R.utils.sanitizeAddressForGoogleMaps('46, 57-251 Laski, województwo dolnośląskie, Polska') ===
    '57-251 Laski, dolnośląskie, Polska',
  'Strips bare numeric road code 46 for Google Maps'
);
assert(
  R.utils.sanitizeAddressForGoogleMaps('Targowa 69/71, 03-729 Warszawa, województwo mazowieckie, Polska') ===
    'Targowa 69/71, 03-729 Warszawa, mazowieckie, Polska',
  'Preserves normal street + house number addresses for Google Maps'
);

// 11. Screenshot Privacy Masking (cities-only + VIN filename masking)
assert(
  R.utils.placeLabel('Targowa 69/71, 03-729 Warszawa, województwo mazowieckie, Polska', 'from', 'masked') === 'Warszawa',
  'Masked placeLabel hides street, house number, and postal code, leaving city only'
);
assert(
  R.utils.maskFileName('SB1EXAMPLE0000123_2025-12-01_2026-11-11.csv', true) === 'SB1•••••••••••123_2025-12-01_2026-11-11.csv',
  'maskFileName redacts 17-character VIN in MyToyota CSV filenames'
);
assert(
  R.utils.maskFileName('SB1EXAMPLE0000123_2025-12-01_2026-11-11.csv', false) === 'SB1EXAMPLE0000123_2025-12-01_2026-11-11.csv',
  'maskFileName preserves filename when masking is off'
);
var maskedStats = R.stats.computeStats(m12.trips, { addressMode: 'masked' });
assert(
  maskedStats.corridors.every(function (c) {
    return c.labelA.indexOf('Targowa') === -1 && c.labelB.indexOf('Targowa') === -1 && !/\d/.test(c.labelA);
  }),
  'Masked stats corridors contain zero street names or house numbers'
);
var maskedCardTexts = [];
var maskedCtx = Object.assign({}, mockCtx, { fillText: function (s) { maskedCardTexts.push(String(s)); } });
R.exp.drawSummaryCard(maskedCtx, 1200, 740, maskedStats, { lang: 'pl', addressMode: 'masked', stitchLabel: 'Surowe odcinki' });
assert(
  maskedCardTexts.every(function (txt) { return txt.indexOf('Targowa') === -1 && txt.indexOf('Inflancka') === -1; }),
  'Masked PNG summary card leaks zero street names'
);
var maskedCsv = R.exp.buildTripsExcelCSV(m12.trips.slice(0, 5), 'pl', { addressMode: 'masked' }).csv;
assert(maskedCsv.indexOf('Targowa') === -1 && maskedCsv.indexOf('03-729') === -1, 'Masked Excel CSV export omits streets and postal codes');

// 12. Annual Summary Card (MyAutoStats {rok}) — MUST HAVE acceptance criteria
var yc = R.yearCard;
function makeSynthTrip(y, m, d, hr, dist, fuel, durMin) {
  var fromTime = new Date(y, m, d, hr, 15, 0);
  var dms = (durMin || 25) * 60000;
  var toTime = new Date(fromTime.getTime() + dms);
  return {
    id: fromTime.getTime() + '_' + toTime.getTime(),
    fromAddr: 'ul. Testowa 1, 00-001 Warszawa',
    toAddr: 'ul. Celowa 2, 30-001 Kraków',
    fromTime: fromTime,
    fromMs: fromTime.getTime(),
    toTime: toTime,
    toMs: toTime.getTime(),
    dist: dist,
    fuel: fuel,
    hasFuel: typeof fuel === 'number' && !isNaN(fuel),
    fuelLiters: typeof fuel === 'number' ? (dist * fuel) / 100 : NaN,
    dms: dms,
    avgSpd: dms > 0 ? (dist / (dms / 3600000)) : 0
  };
}

// 12.1 Pluralization PL (1, 2, 5, 12, 22, 25 dób; 1 dzień / 2 dni)
assert(yc.yearCardPluralPlDoba(1) === 'doba', 'PL doba: 1 doba');
assert(yc.yearCardPluralPlDoba(2) === 'doby', 'PL doba: 2 doby');
assert(yc.yearCardPluralPlDoba(5) === 'dób', 'PL doba: 5 dób');
assert(yc.yearCardPluralPlDoba(12) === 'dób', 'PL doba: 12 dób');
assert(yc.yearCardPluralPlDoba(22) === 'doby', 'PL doba: 22 doby');
assert(yc.yearCardPluralPlDoba(25) === 'dób', 'PL doba: 25 dób');
assert(yc.yearCardPluralPlDzien(1) === 'dzień', 'PL dzien: 1 dzień');
assert(yc.yearCardPluralPlDzien(2) === 'dni', 'PL dzien: 2 dni');

// 12.2 Single calendar year 1.01–2.12.2026: incomplete December skipped
var yr2026Trips = [];
for (var mo = 0; mo < 11; mo++) {
  for (var k = 0; k < 12; k++) {
    yr2026Trips.push(makeSynthTrip(2026, mo, 1 + k * 2, 10, 22, mo === 5 ? 4.2 : mo === 0 ? 6.4 : 5.1, 28));
  }
}
// Partial December (ends Dec 2 -> should be skipped as incomplete last edge month!)
for (var dk = 0; dk < 12; dk++) {
  yr2026Trips.push(makeSynthTrip(2026, 11, dk < 6 ? 1 : 2, 9 + (dk % 6), 25, 3.1, 25));
}
var d1a = yc.yearCardComputeData(yr2026Trips, 'year', 'pl');
assert(d1a.eligible === true, '1a: 2026 dataset is eligible');
assert(d1a.title === 'MyAutoStats 2026', '1a: title is MyAutoStats 2026');
assert(d1a.rangeInfo.monthCount === 12, '1a: range covers 12 calendar months');
assert(d1a.bestMonth && d1a.bestMonth.month === 5, '1a: incomplete December (3.1) skipped, June (4.2) wins best month');
assert(d1a.worstMonth && d1a.worstMonth.month === 0, '1a: January (6.4) is worst month');

// 12.3 Multi-year span (Jan 2026 – Jan 2027): latest year = 2027, >12 months includes year in month names
var multiYrTrips = yr2026Trips.concat([
  makeSynthTrip(2027, 0, 15, 11, 30, 5.8, 35)
]);
assert(yc.yearCardGetLatestYear(multiYrTrips) === 2027, '1b: latest year detected as 2027');
var d1bAll = yc.yearCardComputeData(multiYrTrips, 'active', 'pl');
assert(d1bAll.includeMonthYear === true, '1b: >12 months sets includeMonthYear=true');
assert(d1bAll.title === 'MyAutoStats' && d1bAll.subtitle.indexOf('13 mies.') !== -1, '1b: multi-year active range uses subtitle with 13 mies.');
var d1b12m = yc.yearCardComputeData(yc.yearCardFilterByRange(multiYrTrips, '12m', null), '12m', 'pl');
assert(d1b12m.title === 'MyAutoStats · ostatnie 12 mies.', '1b: 12m preset uses proper PL title');

// 12.4 Single month dataset: months block hidden (bestMonth/worstMonth null)
var oneMonthTrips = [];
for (var om = 0; om < 35; om++) {
  oneMonthTrips.push(makeSynthTrip(2026, 4, 1 + (om % 28), 10, 10, 5.0, 18));
}
var dOneMo = yc.yearCardComputeData(oneMonthTrips, 'year', 'pl');
assert(dOneMo.eligible === true && dOneMo.bestMonth === null && dOneMo.worstMonth === null, '3: single month hides best/worst month block');

// 12.5 No trips >= 15 km: lowestFuelTrip null, longestTrip present
assert(dOneMo.lowestFuelTrip === null && dOneMo.longestTrip !== null, '4: no >=15 km trips hides lowest fuel record while keeping longest trip');

// 12.6 < 30 trips or < 200 km: ineligible
var tooFew = oneMonthTrips.slice(0, 20);
assert(yc.yearCardComputeData(tooFew, 'year', 'pl').eligible === false, '5: <30 trips is ineligible');
var tooShort = [];
for (var ts = 0; ts < 35; ts++) tooShort.push(makeSynthTrip(2026, 4, 1 + (ts % 20), 10, 2.0, 5.0, 6));
assert(yc.yearCardComputeData(tooShort, 'year', 'pl').eligible === false, '5: <200 km is ineligible');

// 12.7 DST-safe consecutive driving days streak (March & October transitions)
var dstTrips = [
  makeSynthTrip(2026, 2, 28, 12, 5, 5.0, 10),
  makeSynthTrip(2026, 2, 29, 12, 5, 5.0, 10), // Spring forward DST in Europe
  makeSynthTrip(2026, 2, 30, 12, 5, 5.0, 10),
  makeSynthTrip(2026, 9, 24, 12, 5, 5.0, 10),
  makeSynthTrip(2026, 9, 25, 12, 5, 5.0, 10), // Fall back DST in Europe
  makeSynthTrip(2026, 9, 26, 12, 5, 5.0, 10),
  makeSynthTrip(2026, 9, 27, 12, 5, 5.0, 10)
];
assert(yc.yearCardComputeStreak(dstTrips) === 4, '6: DST-safe streak counts 4 consecutive days across October DST change');

// 12.8 Non-date filters ignored by yearCardFilterByRange
var fWithNonDate = Object.assign(R.filters.createDefaultFilterState(), {
  distBucket: 'gt50',
  fuelTier: 'high',
  dows: new Set([0]),
  search: 'Warszawa'
});
assert(yc.yearCardHasActiveDateFilter(fWithNonDate) === false, '7: non-date filters do not trigger active date filter preset');
assert(yc.yearCardFilterByRange(yr2026Trips, 'year', fWithNonDate).length === yr2026Trips.length, '7: yearCard ignores dist/fuel/dow/search filters');

// 12.9 Archetypes priority
assert(yc.yearCardPickArchetype({ nightTripsPct: 25, weekendKmPct: 60, earlyTripsPct: 30, medianDistKm: 3, shortLt10KmPct: 50, longGe50KmPct: 80, weightedSpeedKmh: 80 }, 'pl').id === 'night_owl', 'Archetype priority: Night Owl wins first');
assert(yc.yearCardPickArchetype({ nightTripsPct: 5, weekendKmPct: 50, earlyTripsPct: 30, medianDistKm: 3, shortLt10KmPct: 50, longGe50KmPct: 80, weightedSpeedKmh: 80 }, 'en').label === 'Weekend Explorer', 'Archetype priority: Weekend Explorer wins second');
assert(yc.yearCardPickArchetype({ nightTripsPct: 5, weekendKmPct: 10, earlyTripsPct: 5, medianDistKm: 12, shortLt10KmPct: 10, longGe50KmPct: 10, weightedSpeedKmh: 38 }, 'pl').label === 'Codzienny rytm', 'Archetype fallback: Daily Rhythm');

// 12.10 Real CSV integration check (zero NaN/Infinity/undefined)
var realYc = yc.yearCardComputeData(yc.yearCardFilterByRange(m12.trips, 'year', null), 'year', 'pl');
assert(realYc.eligible === true && Number.isFinite(realYc.totalDist) && Number.isFinite(realYc.weightedFuel), 'Real CSV produces valid eligible YearCard data');

// 12.11 Criterion 2: ~7 months with incomplete first edge month (starts May 10)
var sevenMoTrips = [];
for (var sm = 4; sm <= 10; sm++) {
  for (var sk = 0; sk < 12; sk++) {
    var dayNum = sm === 4 ? 10 + sk : 2 + sk * 2;
    sevenMoTrips.push(makeSynthTrip(2026, sm, dayNum, 10, 22, sm === 4 ? 3.0 : sm === 6 ? 4.4 : 5.6, 25));
  }
}
var d7 = yc.yearCardComputeData(sevenMoTrips, 'year', 'pl');
assert(d7.eligible === true && d7.rangeInfo.monthCount === 7 && d7.rangeInfo.text.indexOf('(7 mies.)') !== -1, '2: 7 months dataset shows (7 mies.) in footer');
assert(d7.bestMonth && d7.bestMonth.month === 6, '2: incomplete first month May (3.0) skipped, July (4.4) wins best month');

// 12.12 Criterion 8 & 10: 4-digit & 5-digit PL/EN formatting + long month names
assert(yc.yearCardFormatNumber(1420, 'pl', 0).replace(/\u00A0/g, ' ') === '1 420', '10: PL 4-digit number uses space grouping (1 420)');
assert(yc.yearCardFormatNumber(24850, 'pl', 0).replace(/\u00A0/g, ' ') === '24 850', '8: PL 5-digit distance formatted with space grouping');
assert(yc.yearCardFormatNumber(24850, 'en', 0) === '24,850', '8: EN 5-digit distance formatted with comma grouping');
assert(yc.yearCardMonthName(2026, 9, 'pl', 'long') === 'Październik', '8: PL long month name capitalized (Październik)');
assert(yc.yearCardMonthName(2026, 8, 'en', 'long') === 'September', '8: EN long month name (September)');

// 12.13 Polish & English trip pluralization (jazda / jazdy / jazd)
assert(R.utils.pluralTrips(1, 'pl') === 'jazda', 'PL pluralTrips: 1 jazda');
assert(R.utils.pluralTrips(22, 'pl') === 'jazdy', 'PL pluralTrips: 22 jazdy');
assert(R.utils.pluralTrips(44, 'pl') === 'jazdy', 'PL pluralTrips: 44 jazdy');
assert(R.utils.pluralTrips(63, 'pl') === 'jazdy', 'PL pluralTrips: 63 jazdy');
assert(R.utils.pluralTrips(12, 'pl') === 'jazd', 'PL pluralTrips: 12 jazd');
assert(R.utils.pluralTrips(14, 'pl') === 'jazd', 'PL pluralTrips: 14 jazd');
assert(R.utils.pluralTrips(0, 'pl') === 'jazd', 'PL pluralTrips: 0 jazd');
assert(R.utils.pluralTrips(445, 'pl') === 'jazd', 'PL pluralTrips: 445 jazd');
assert(R.utils.pluralTrips(1, 'en') === 'trip' && R.utils.pluralTrips(22, 'en') === 'trips', 'EN pluralTrips: 1 trip / 22 trips');

// 13. NS.stats.summarizeSubset helper
var subEmpty = R.stats.summarizeSubset([]);
assert(subEmpty.count === 0 && subEmpty.totalDist === 0 && subEmpty.weightedFuel === 0 && subEmpty.totalDriveMs === 0, 'summarizeSubset empty array returns zeros');
var subSample = [
  { dist: 10, hasFuel: true, fuelLiters: 0.5, dms: 600000 },
  { dist: 30, hasFuel: true, fuelLiters: 1.5, dms: 1200000 },
  { dist: 5, hasFuel: false, fuelLiters: 0, dms: 300000 }
];
var subRes = R.stats.summarizeSubset(subSample);
assert(subRes.count === 3, 'summarizeSubset count === 3');
assert(Math.abs(subRes.totalDist - 45) < 1e-9, 'summarizeSubset totalDist === 45');
assert(Math.abs(subRes.fuelCoveredDist - 40) < 1e-9, 'summarizeSubset fuelCoveredDist excludes trips without fuel');
assert(Math.abs(subRes.totalLiters - 2.0) < 1e-9, 'summarizeSubset totalLiters === 2.0');
assert(Math.abs(subRes.weightedFuel - 5.0) < 1e-9, 'summarizeSubset weightedFuel === 5.0 l/100km');
assert(subRes.totalDriveMs === 2100000, 'summarizeSubset totalDriveMs === 2100000');

// 14. Short-trip (< 3 km vs >= 3 km) fuel split & ISO 8601 start-timestamp deduplication
assert(rawStats.shortTripSplit && rawStats.shortTripSplit.thresholdKm === 3, 'shortTripSplit populated with 3 km threshold');
assert(
  rawStats.shortTripSplit.lt3.count + rawStats.shortTripSplit.ge3.count === rawStats.count,
  'shortTripSplit counts sum to total trip count'
);
assertClose(
  rawStats.shortTripSplit.lt3.dist + rawStats.shortTripSplit.ge3.dist,
  rawStats.totalDist,
  0.01,
  'shortTripSplit distances sum to totalDist'
);
assert(
  rawStats.shortTripSplit.lt3.weightedFuel > rawStats.shortTripSplit.ge3.weightedFuel,
  'Short trips (< 3 km) show higher weighted fuel than >= 3 km trips (' +
    rawStats.shortTripSplit.lt3.weightedFuel.toFixed(2) + ' vs ' + rawStats.shortTripSplit.ge3.weightedFuel.toFixed(2) + ')'
);

// Deduplication by start timestamp (column 1 ISO 8601) even if end timestamp varies
var dupCsvA = 'Wyjazd;;Cel;;Przejechany dystans (km);Zużycie paliwa (l/100km);Kategoria podróży\n' +
  'A, 00-001 Warszawa;2026-06-10T08:00:00.000+02:00;B, 00-002 Warszawa;2026-06-10T08:20:00.000+02:00;10,25;4,85;Prywatne\n';
var dupCsvB = 'Wyjazd;;Cel;;Przejechany dystans (km);Zużycie paliwa (l/100km);Kategoria podróży\n' +
  'A, 00-001 Warszawa;2026-06-10T08:00:00.000+02:00;B, 00-002 Warszawa;2026-06-10T08:20:05.000+02:00;10,3;4,9;Prywatne\n';
var dupMerged = R.merge.mergeFileRecords([
  { id: 'da', name: 'a.csv', trips: R.csvParser.parseToyotaCSV(dupCsvA, 'a.csv').trips },
  { id: 'db', name: 'b.csv', trips: R.csvParser.parseToyotaCSV(dupCsvB, 'b.csv').trips }
]);
assert(dupMerged.summary.uniqueCount === 1 && dupMerged.summary.duplicateCount === 1, 'Start-timestamp ISO 8601 deduplicates overlapping trip');
assertClose(dupMerged.trips[0].dist, 10.25, 0.001, 'Start-timestamp dedup retains higher-precision 10.25 km');

// 15. [re:auto] privacy-safe city-only routes, shortestTrip, longestRoute, monthlySeries
assert(
  R.yearCard.yearCardCityOnly('Marszałkowska 10, 00-590 Warszawa, Polska') === 'Warszawa',
  'yearCardCityOnly strips street, house number, postal code and country'
);
assert(
  R.yearCard.yearCardCityOnly('ul. Polna 15A') === '',
  'yearCardCityOnly never leaks street + house number when city is missing'
);
assert(
  R.yearCard.yearCardCityOnly('Zakopane, Polska') === 'Zakopane',
  'yearCardCityOnly accepts bare city name without street/digits'
);
var ycData = R.yearCard.yearCardComputeData(stitched.trips, 'year', 'pl');
assert(ycData && ycData.eligible, 'yearCardComputeData produces eligible card on stitched trips');
assert(ycData.shortestTrip && ycData.shortestTrip.dist >= 0.2, 'yearCardComputeData computes shortestTrip (>= 0.2 km)');
assert(
  typeof ycData.longestRoute === 'string' && ycData.longestRoute.indexOf('→') !== -1 && !/\d/.test(ycData.longestRoute),
  'longestRoute shows city → city without digits/street numbers: ' + ycData.longestRoute
);
assert(
  typeof ycData.shortestRoute === 'string' && ycData.shortestRoute.indexOf('→') !== -1 && !/\d/.test(ycData.shortestRoute),
  'shortestRoute shows city → city without digits/street numbers: ' + ycData.shortestRoute
);
assert(
  ycData.topCorridor && ycData.topCorridor.count >= 2 && !/\d/.test(ycData.topCorridor.route),
  'topCorridor populated with city-only route without street digits: ' + (ycData.topCorridor ? ycData.topCorridor.route : 'null')
);
assert(
  Array.isArray(ycData.monthlySeries) && ycData.monthlySeries.length >= 2,
  'monthlySeries populated for telemetry bar chart (' + (ycData.monthlySeries ? ycData.monthlySeries.length : 0) + ' months)'
);

print('Tests completed: ' + passed + ' passed, ' + failed + ' failed.');
if (failed > 0) throw new Error(failed + ' test(s) failed');
