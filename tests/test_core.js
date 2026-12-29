/* Unit & regression tests for MyAutoStats core modules (Node.js 18+ and macOS jsc) */
(function () {
  var isNode = typeof require === 'function' && typeof module === 'object';
  var loadScript;
  var outPrint;

  if (isNode) {
    var fs = require('fs');
    var path = require('path');
    var vm = require('vm');
    var rootDir = path.resolve(__dirname, '..');
    loadScript = function (relPath) {
      var absPath = path.join(rootDir, relPath);
      var code = fs.readFileSync(absPath, 'utf8');
      vm.runInThisContext(code, { filename: absPath });
    };
    outPrint = function (msg) { console.log(msg); };
  } else {
    loadScript = load;
    outPrint = print;
  }

  loadScript('src/js/core/utils.js');
  loadScript('src/js/core/csv-parser.js');
  loadScript('src/js/core/merge.js');
  loadScript('src/js/core/stitch.js');
  loadScript('src/js/core/stats.js');
  loadScript('src/js/core/filters.js');
  loadScript('src/js/core/export.js');
  loadScript('src/js/core/year-card.js');

  var R = globalThis.MyAutoStats;
  var passed = 0;
  var failed = 0;

  function assert(cond, msg) {
    if (!cond) {
      outPrint('FAIL: ' + msg);
      failed++;
    } else {
      passed++;
    }
  }

  assert(Boolean(R && globalThis.Roadlytics === R), 'MyAutoStats namespace exposes legacy Roadlytics alias');

  function assertClose(a, b, eps, msg) {
    if (Math.abs(a - b) > eps) {
      outPrint('FAIL: ' + msg + ' (got ' + a + ', expected ' + b + ')');
      failed++;
    } else {
      passed++;
    }
  }

  // 1. Utils & numeric / date / international address parsing
  assert(Number.isNaN(R.utils.parseNum('')), 'parseNum empty string -> NaN');
  assert(Number.isNaN(R.utils.parseNum('-')), 'parseNum dash -> NaN');
  assert(R.utils.parseNum('0') === 0, 'parseNum "0" -> 0');
  assertClose(R.utils.parseNum('4,32'), 4.32, 0.0001, 'parseNum "4,32"');
  assertClose(R.utils.parseNum('1,234.5'), 1234.5, 0.0001, 'parseNum US thousands "1,234.5"');
  assertClose(R.utils.parseNum('1.234,56'), 1234.56, 0.0001, 'parseNum EU thousands "1.234,56"');
  assertClose(R.utils.parseNum('1 000,50'), 1000.5, 0.0001, 'parseNum space thousands "1 000,50"');
  assertClose(R.utils.parseNum('1,000,000'), 1000000, 0.0001, 'parseNum multi-comma "1,000,000"');
  assert(R.utils.countDecimals('75,48') === 2, 'countDecimals 75,48 === 2');
  assert(R.utils.countDecimals('75,5') === 1, 'countDecimals 75,5 === 1');
  assert(R.utils.countDecimals('1,234.56') === 2, 'countDecimals 1,234.56 === 2');
  assert(R.utils.countDecimals('') === -1, 'countDecimals empty === -1');

  assert(R.utils.parseDate('32.01.2026 10:00') === null, 'parseDate rejects rollover 32.01.2026');
  assert(R.utils.parseDate('01/13/2026 10:00') !== null && R.utils.parseDate('01/13/2026 10:00').getMonth() === 0 && R.utils.parseDate('01/13/2026 10:00').getDate() === 13, 'parseDate disambiguates MM/DD/YYYY when second part > 12');
  assert(R.utils.parseDate('29.02.2026 10:00') === null, 'parseDate rejects non-leap Feb 29 2026');
  assert(R.utils.parseDate('15.05.2026 08:30') !== null, 'parseDate accepts valid DD.MM.YYYY');

  var townOnly = R.utils.parseAddress('05-999, Lipowa Górna, województwo mazowieckie, Polska');
  assert(townOnly.shortLabel === 'Lipowa Górna (05-999)', 'Town shortLabel without street should not be bare zip: ' + townOnly.shortLabel);
  assert(townOnly.groupedLabel === 'Lipowa Górna', 'Town groupedLabel: ' + townOnly.groupedLabel);

  var townFirst = R.utils.parseAddress('Brzeziny, 05-888, Polska');
  assert(townFirst.city === 'Brzeziny' && townFirst.postalCode === '05-888', 'Town-first PL address parses city & zip: ' + JSON.stringify(townFirst));

  var mainSt = R.utils.parseAddress('Główna 69/71, 00-123 Warszawa, województwo mazowieckie, Polska');
  assert(mainSt.streetBase === 'Główna', 'StreetBase strips house number: ' + mainSt.streetBase);
  assert(mainSt.groupedLabel === 'Główna, Warszawa', 'Street groupedLabel: ' + mainSt.groupedLabel);

  var maja = R.utils.parseAddress('1 Maja 24, 05-340 Kołbiel, województwo mazowieckie, Polska');
  assert(maja.streetBase === '1 Maja', '1 Maja streetBase keeps leading 1: ' + maja.streetBase);

  var usAddr = R.utils.parseAddress('123 Main St, Austin, TX 78701, USA');
  assert(usAddr.city === 'Austin' && usAddr.postalCode === '78701', 'US address extracts city & ZIP: ' + JSON.stringify(usAddr));

  var deAddr = R.utils.parseAddress('Alexanderplatz 1, 10178 Berlin, Deutschland');
  assert(deAddr.city === 'Berlin' && deAddr.postalCode === '10178', 'DE address extracts city & ZIP: ' + JSON.stringify(deAddr));

  var ukAddr = R.utils.parseAddress('10 Downing St, London SW1A 2AA, UK');
  assert(ukAddr.city === 'London' && ukAddr.postalCode === 'SW1A 2AA', 'UK address extracts city & postcode: ' + JSON.stringify(ukAddr));

  // 2. CSV parser edge cases & RFC 4180 multiline support
  var colOrderSwap = R.csvParser.detectToyotaColumns(['From', 'Start', 'To', 'End', 'Avg fuel (l/100km)', 'Trip length (km)', 'Category']);
  assert(colOrderSwap.fuel === 4 && colOrderSwap.dist === 5 && colOrderSwap.detected === true, 'detectToyotaColumns avoids dist/fuel collision when fuel column precedes km column');

  var multilineCsv =
    'Wyjazd;Data wyjazdu;Cel;Data przyjazdu;Dystans (km);Zużycie paliwa (l/100km);Kategoria\n' +
    '"Główna 1,\n00-123 Warszawa";"2026-05-01T10:00:00+02:00";"Rynek 2, 30-001 Kraków";"2026-05-01T10:20:00+02:00";"10,5";"5,2";"Prywatne"\n';
  var mlParsed = R.csvParser.parseToyotaCSV(multilineCsv, 'ml.csv');
  assert(mlParsed.trips.length === 1 && mlParsed.badDateRows === 0, 'Multiline quoted CSV field parsed cleanly');

  var edgeCsv =
    'From;Start;To;End;Distance (km);Fuel (l/100 km);Category\n' +
    'A, 00-001 Warszawa;2026-05-01T10:00:00+02:00;B, 00-002 Warszawa;2026-05-01T10:05:00+02:00;0;5.0;Private\n' +
    'A, 00-001 Warszawa;2026-05-01T11:00:00+02:00;B, 00-002 Warszawa;2026-05-01T11:10:00+02:00;10;-5.0;Private\n';
  var edgeParsed = R.csvParser.parseToyotaCSV(edgeCsv, 'edge.csv').trips;
  assert(edgeParsed[0].hasFuel === true && edgeParsed[0].fuelLiters === 0, 'dist=0 sets fuelLiters=0 instead of NaN');
  assert(edgeParsed[1].hasFuel === false && Number.isNaN(edgeParsed[1].fuel), 'Negative fuel normalized to NaN and hasFuel=false');

  // 3. Synthetic overlapping CSV exports (replaces private local exports)
  var header = 'Wyjazd;Data wyjazdu;Cel;Data przyjazdu;Dystans (km);Zużycie paliwa (l/100km);Kategoria podróży';
  var csv1Rows = [
    header,
    // Higher precision common row (2 decimals)
    'Główna 69/71, 00-123 Warszawa, Polska;2025-08-02T09:15:48.000+02:00;Parkowa 10, 30-001 Kraków, Polska;2025-08-02T10:40:13.000+02:00;75,48;4,04;Prywatne',
    // Explicit 0.0 EV row
    'Główna 69/71, 00-123 Warszawa, Polska;2026-05-03T14:17:04.000+02:00;Lipowa 5, 00-123 Warszawa, Polska;2026-05-03T14:25:04.000+02:00;1,40;0,00;Prywatne',
    // Two-segment trip with 6-min stop for stitching
    'Główna 69/71, 00-123 Warszawa, Polska;2026-01-12T08:00:00.000+01:00;Szkolna 1, 00-200 Warszawa, Polska;2026-01-12T08:15:00.000+01:00;6,00;6,50;Prywatne',
    'Szkolna 1, 00-200 Warszawa, Polska;2026-01-12T08:21:00.000+01:00;Główna 76, 00-123 Warszawa, Polska;2026-01-12T08:40:00.000+01:00;10,00;5,20;Prywatne',
    // Short move < 0.5 km (parking shunt)
    'Główna 69/71, 00-123 Warszawa, Polska;2026-01-13T23:10:00.000+01:00;Główna 69/71, 00-123 Warszawa, Polska;2026-01-13T23:13:00.000+01:00;0,25;12,00;Prywatne',
    // Short trip < 3 km (cold start penalty)
    'Główna 69/71, 00-123 Warszawa, Polska;2026-01-14T07:30:00.000+01:00;Ogrodowa 2, 00-694 Warszawa, Polska;2026-01-14T07:38:00.000+01:00;2,00;9,50;Prywatne',
    // Unique to File 1 (cold month)
    '05-999, Lipowa Górna, województwo mazowieckie, Polska;2026-02-10T18:00:00.000+01:00;Główna 69/71, 00-123 Warszawa, Polska;2026-02-10T18:50:00.000+01:00;40,00;5,80;Prywatne'
  ];

  var csv2Rows = [
    header,
    // Lower precision common row (1 decimal) + slightly updated address
    'Główna 69/71, 00-123 Warszawa, Polska;2025-08-02T09:15:48.000+02:00;Parkowa 10a, 30-001 Kraków, Polska;2025-08-02T10:40:13.000+02:00;75,5;4,0;Prywatne',
    // Empty fuel cell in File 2 (must become hasFuel=false, merged keeps EV 0.0 from File 1)
    'Główna 69/71, 00-123 Warszawa, Polska;2026-05-03T14:17:04.000+02:00;Lipowa 5, 00-123 Warszawa, Polska;2026-05-03T14:25:04.000+02:00;1,4;;Prywatne',
    // Unique to File 2 (warm month)
    'Główna 69/71, 00-123 Warszawa, Polska;2026-06-15T10:00:00.000+02:00;Parkowa 10, 30-001 Kraków, Polska;2026-06-15T11:10:00.000+02:00;85,00;4,50;Prywatne',
    'Parkowa 10, 30-001 Kraków, Polska;2026-06-16T15:00:00.000+02:00;Główna 69/71, 00-123 Warszawa, Polska;2026-06-16T16:15:00.000+02:00;85,00;4,30;Prywatne'
  ];

  var p1 = R.csvParser.parseToyotaCSV(csv1Rows.join('\n'), 'file1.csv');
  var p2 = R.csvParser.parseToyotaCSV(csv2Rows.join('\n'), 'file2.csv');

  assert(p1.colsDetected === true && p2.colsDetected === true, 'Both CSV headers detected');
  assert(p1.trips.length === 7, 'File 1 trip count === 7, got ' + p1.trips.length);
  assert(p2.trips.length === 4, 'File 2 trip count === 4, got ' + p2.trips.length);

  var emptyFuelRow = p2.trips.find(function (t) { return t.fromMs === new Date('2026-05-03T14:17:04.000+02:00').getTime(); });
  assert(emptyFuelRow && emptyFuelRow.hasFuel === false, 'Empty fuel cell in File 2 has hasFuel=false');
  var zeroFuelRow = p1.trips.find(function (t) { return t.fromMs === new Date('2026-05-03T14:17:04.000+02:00').getTime(); });
  assert(zeroFuelRow && zeroFuelRow.hasFuel === true && zeroFuelRow.isEvZero === true, 'Explicit 0 fuel in File 1 isEvZero=true');

  // 4. Merge, precision preservation & order-independence
  var m12 = R.merge.mergeFileRecords([
    { id: '1', name: 'f1.csv', trips: p1.trips },
    { id: '2', name: 'f2.csv', trips: p2.trips }
  ]);
  var m21 = R.merge.mergeFileRecords([
    { id: '2', name: 'f2.csv', trips: p2.trips },
    { id: '1', name: 'f1.csv', trips: p1.trips }
  ]);

  assert(m12.summary.uniqueCount === 9, 'Merged unique trips === 9, got ' + m12.summary.uniqueCount);
  assert(m12.summary.duplicateCount === 2, 'Duplicate count === 2, got ' + m12.summary.duplicateCount);
  assert(m21.summary.uniqueCount === 9, 'Reverse merge unique === 9');

  var sampleId = new Date('2025-08-02T09:15:48.000+02:00').getTime() + '_' + new Date('2025-08-02T10:40:13.000+02:00').getTime();
  var mergedSample = m21.trips.find(function (t) { return t.id === sampleId; });
  assert(mergedSample && Math.abs(mergedSample.dist - 75.48) < 0.001, 'Higher precision dist 75.48 kept over 75.5');
  assert(mergedSample && Math.abs(mergedSample.fuel - 4.04) < 0.001, 'Higher precision fuel 4.04 kept over 4.0');

  // Regression: recompute fuelLiters from best.dist when inheriting fuel from other
  var precA = R.csvParser.parseToyotaCSV('From;Start;To;End;Distance (km);Fuel (l/100 km)\nA;2026-05-01T10:00:00+02:00;B;2026-05-01T10:20:00+02:00;10.5000;\n', 'a.csv').trips;
  var precB = R.csvParser.parseToyotaCSV('From;Start;To;End;Distance (km);Fuel (l/100 km)\nA;2026-05-01T10:00:00+02:00;B;2026-05-01T10:20:00+02:00;10.1;5.0\n', 'b.csv').trips;
  var precMerged = R.merge.mergeFileRecords([{ id: '1', name: 'a', trips: precA }, { id: '2', name: 'b', trips: precB }]).trips[0];
  assertClose(precMerged.fuelLiters, 0.525, 0.0001, 'merge recomputes fuelLiters using winning clone.dist (10.5 * 5 / 100)');

  // Regression: order-independent tie-breaker
  var tieA = R.csvParser.parseToyotaCSV('From;Start;To;End;Distance (km);Fuel (l/100 km)\nA;2026-05-01T10:00:00+02:00;B;2026-05-01T10:20:00+02:00;10.1;5.0\n', 'a.csv').trips;
  var tieB = R.csvParser.parseToyotaCSV('From;Start;To;End;Distance (km);Fuel (l/100 km)\nA;2026-05-01T10:00:00+02:00;B;2026-05-01T10:20:00+02:00;10.2;5.4\n', 'b.csv').trips;
  var tieAB = R.merge.mergeFileRecords([{ id: '1', name: 'a', trips: tieA }, { id: '2', name: 'b', trips: tieB }]).trips[0];
  var tieBA = R.merge.mergeFileRecords([{ id: '2', name: 'b', trips: tieB }, { id: '1', name: 'a', trips: tieA }]).trips[0];
  assert(tieAB.fuel === tieBA.fuel && tieAB.dist === tieBA.dist, 'merge tie-breaker is independent of file order');

  // 5. Compare 2 files (consistent dedup key with merge)
  var cmp = R.merge.compareFiles(p1.trips, p2.trips, 'F1', 'F2');
  assert(cmp.commonCount === 2, 'Compare commonCount === 2');
  assert(cmp.onlyInA.length === 5, 'Only in F1 === 5');
  assert(cmp.onlyInB.length === 2, 'Only in F2 === 2');
  assert(cmp.relation === 'partial_overlap', 'Relation is partial_overlap');
  assert(cmp.addressDiffs.length === 1, 'Address diff detected === 1');

  var diffToA = R.csvParser.parseToyotaCSV('From;Start;To;End;Distance (km);Fuel (l/100 km)\nA;2026-05-01T10:00:00+02:00;B;2026-05-01T10:20:00+02:00;10.0;5.0\n', 'a.csv').trips;
  var diffToB = R.csvParser.parseToyotaCSV('From;Start;To;End;Distance (km);Fuel (l/100 km)\nA;2026-05-01T10:00:00+02:00;B;2026-05-01T10:21:00+02:00;10.0;5.0\n', 'b.csv').trips;
  assert(
    R.merge.compareFiles(diffToA, diffToB, 'a', 'b').commonCount === 1,
    'compareFiles matches mergeFileRecords dedupKey when fromMs matches and toMs differs'
  );

  // 6. Stats (weighted fuel, 24h, EV consistency, UTC spanDays)
  var rawStats = R.stats.computeStats(m12.trips, { addressMode: 'exact' });
  assertClose(rawStats.totalDist, 305.13, 0.01, 'Total merged distance === 305.13 km');
  var expectedLiters = (75.48 * 4.04 + 6 * 6.5 + 10 * 5.2 + 0.25 * 12 + 2 * 9.5 + 40 * 5.8 + 85 * 4.5 + 85 * 4.3) / 100;
  assertClose(rawStats.totalLiters, expectedLiters, 0.001, 'Total liters exact');
  assertClose(rawStats.weightedFuel, (expectedLiters / 305.13) * 100, 0.001, 'Weighted fuel exact');
  assert(rawStats.hours.length === 24 && rawStats.hours[23].count === 1, 'Night hour 23:00 captured in stats');

  // Regression: EV 0.0 trip included consistently in eco fuelTier & filter
  var evOnlyMix = R.csvParser.parseToyotaCSV(
    'From;Start;To;End;Distance (km);Fuel (l/100 km)\n' +
    'A;2026-05-01T00:05:00+02:00;B;2026-05-01T00:15:00+02:00;2.0;0.0\n' +
    'A;2026-05-01T23:30:00+02:00;B;2026-05-01T23:50:00+02:00;10.0;6.0\n',
    'ev.csv'
  ).trips;
  var evStats = R.stats.computeStats(evOnlyMix);
  assert(evStats.spanDays === 1 && evStats.activeDaysCount === 1, 'Same-day 00:05 to 23:30 has spanDays === 1');
  assert(evStats.fuelTiers.eco === 1 && evStats.fuelTiers.iceDist === 12, 'EV 0.0 trip included in fuelTiers.eco and iceDist');
  var fEcoOnly = R.filters.createDefaultFilterState();
  fEcoOnly.fuelTier = 'eco';
  assert(R.filters.applyGlobalFilters(evOnlyMix, fEcoOnly).length === 1, 'eco fuel filter includes EV 0.0 trip');

  // Regression: DST overnight spanDays >= activeDaysCount
  var dstOvernight = R.csvParser.parseToyotaCSV(
    'From;Start;To;End;Distance (km);Fuel (l/100 km)\n' +
    'A;2026-03-28T23:00:00+01:00;B;2026-03-28T23:20:00+01:00;10;5\n' +
    'A;2026-03-29T04:00:00+02:00;B;2026-03-29T04:20:00+02:00;10;5\n',
    'dst.csv'
  ).trips;
  var dstOvStats = R.stats.computeStats(dstOvernight);
  assert(dstOvStats.spanDays === 2 && dstOvStats.activeDaysCount === 2, 'DST overnight gives spanDays === 2 and activeDaysCount === 2');

  // 7. Trip stitching conservation laws & regressions
  var stitched = R.stitch.stitchTrips(m12.trips, { enabled: true, maxGapMinutes: 10, requireSameArea: true });
  assert(stitched.stats.stitchedGroups === 1, 'Stitched groups === 1');
  assert(stitched.trips.length === m12.trips.length - 1, 'Stitched count === raw - 1');
  var stitchedStats = R.stats.computeStats(stitched.trips, { addressMode: 'grouped' });
  assertClose(stitchedStats.totalDist, rawStats.totalDist, 0.01, 'Total km preserved after stitching');
  assertClose(stitchedStats.totalLiters, rawStats.totalLiters, 0.01, 'Total liters preserved after stitching');
  assertClose(stitchedStats.weightedFuel, rawStats.weightedFuel, 0.01, 'Weighted l/100km preserved after stitching');

  // Regression: EV 0.2 km + missing fuel 10.0 km must NOT become fake 10.2 km EV 0.00 trip
  var evNaN = R.csvParser.parseToyotaCSV(
    'From;Start;To;End;Distance (km);Fuel (l/100 km)\n' +
    'Lipowa 1, 00-001 Warszawa;2026-05-01T10:00:00+02:00;Lipowa 1, 00-001 Warszawa;2026-05-01T10:05:00+02:00;0.2;0.0\n' +
    'Lipowa 1, 00-001 Warszawa;2026-05-01T10:06:00+02:00;Parkowa 2, 00-002 Warszawa;2026-05-01T10:20:00+02:00;10.0;\n',
    'evnan.csv'
  ).trips;
  var stEvNaN = R.stitch.stitchTrips(evNaN, { enabled: true, maxGapMinutes: 10, requireSameArea: true }).trips[0];
  assert(stEvNaN.hasFuel === false && stEvNaN.isEvZero === false && Number.isNaN(stEvNaN.fuel), 'Stitching tiny EV leg with missing-fuel long leg does not fabricate 0.00 EV trip');

  // Regression: overlapping segments do not double-count drive time
  var ovlTrips = R.csvParser.parseToyotaCSV(
    'From;Start;To;End;Distance (km);Fuel (l/100 km)\n' +
    'Lipowa 1, 00-001 Warszawa;2026-05-01T10:00:00+02:00;Lipowa 2, 00-001 Warszawa;2026-05-01T10:20:00+02:00;5;5\n' +
    'Lipowa 2, 00-001 Warszawa;2026-05-01T10:19:30+02:00;Lipowa 3, 00-001 Warszawa;2026-05-01T10:30:00+02:00;5;5\n',
    'ovl.csv'
  ).trips;
  var ovlStitched = R.stitch.stitchTrips(ovlTrips, { enabled: true, maxGapMinutes: 10, requireSameArea: true }).trips[0];
  assertClose(ovlStitched.dms / 60000, 30, 0.001, 'Stitched overlapping segments count union duration (30 min, not 30.5)');

  // Regression: conservation law when stitching valid-fuel segment + missing-fuel segment (both <50% and >50% missing!)
  var partialLess = R.csvParser.parseToyotaCSV(
    'From;Start;To;End;Distance (km);Fuel (l/100 km)\n' +
    'Lipowa 1, 00-001 Warszawa;2026-05-01T10:00:00+02:00;Lipowa 2, 00-001 Warszawa;2026-05-01T10:15:00+02:00;10.0;6.0\n' +
    'Lipowa 2, 00-001 Warszawa;2026-05-01T10:18:00+02:00;Lipowa 5, 00-001 Warszawa;2026-05-01T10:30:00+02:00;8.0;\n',
    'pless.csv'
  ).trips;
  var plessSt = R.stitch.stitchTrips(partialLess, { enabled: true, maxGapMinutes: 10, requireSameArea: true }).trips;
  var plessRawS = R.stats.computeStats(partialLess);
  var plessStS = R.stats.computeStats(plessSt);
  assertClose(plessStS.totalLiters, plessRawS.totalLiters, 0.0001, 'Partial missing fuel (<50%) preserves totalLiters');
  assertClose(plessStS.fuelCoveredDist, 10.0, 0.0001, 'Partial missing fuel (<50%) keeps fuelCoveredDist === 10 km');
  assertClose(plessStS.weightedFuel, 6.0, 0.0001, 'Partial missing fuel (<50%) keeps weightedFuel === 6.00 (not 3.33)');

  var partialMore = R.csvParser.parseToyotaCSV(
    'From;Start;To;End;Distance (km);Fuel (l/100 km)\n' +
    'Lipowa 1, 00-001 Warszawa;2026-05-01T10:00:00+02:00;Lipowa 2, 00-001 Warszawa;2026-05-01T10:15:00+02:00;10.0;6.0\n' +
    'Lipowa 2, 00-001 Warszawa;2026-05-01T10:18:00+02:00;Lipowa 5, 00-001 Warszawa;2026-05-01T10:30:00+02:00;12.0;\n',
    'pmore.csv'
  ).trips;
  var pmoreSt = R.stitch.stitchTrips(partialMore, { enabled: true, maxGapMinutes: 10, requireSameArea: true }).trips;
  var pmoreStS = R.stats.computeStats(pmoreSt);
  assertClose(pmoreStS.totalLiters, 0.6, 0.0001, 'Partial missing fuel (>50%) does not drop burned liters');
  assertClose(pmoreStS.weightedFuel, 6.0, 0.0001, 'Partial missing fuel (>50%) preserves weightedFuel === 6.00');
  assertClose(R.stats.summarizeSubset(pmoreSt).weightedFuel, 6.0, 0.0001, 'summarizeSubset respects fuelCoveredDist on stitched trips');

  // Regression: isSameStopArea does not merge distinct streets sharing a postal code
  assert(
    R.stitch.isSameStopArea(
      R.utils.parseAddress('Marszałkowska 1, 00-001 Warszawa'),
      R.utils.parseAddress('Jerozolimskie 99, 00-001 Warszawa')
    ) === false,
    'isSameStopArea rejects different streets sharing same postal code'
  );
  assert(
    R.stitch.isSameStopArea(
      R.utils.parseAddress('Lipowa 1, 00-001 Warszawa'),
      R.utils.parseAddress('Lipowa 4, 00-001 Warszawa')
    ) === true,
    'isSameStopArea merges same street sharing postal code'
  );

  // Regression: fastestTrip excludes physically impossible timestamp glitch (>250 km/h)
  var speedGlitchTrips = R.csvParser.parseToyotaCSV(
    'From;Start;To;End;Distance (km);Fuel (l/100 km)\n' +
    'A, 00-001 Warszawa;2026-05-01T10:00:00+02:00;B, 00-002 Kraków;2026-05-01T10:02:00+02:00;12.0;5.0\n' +
    'A, 00-001 Warszawa;2026-05-02T10:00:00+02:00;B, 00-002 Kraków;2026-05-02T10:30:00+02:00;50.0;5.2\n',
    'spd.csv'
  ).trips;
  var spdGlitchStats = R.stats.computeStats(speedGlitchTrips);
  assert(spdGlitchStats.records.fastestTrip && Math.abs(spdGlitchStats.records.fastestTrip.avgSpd - 100) < 0.01, 'fastestTrip ignores 360 km/h glitch and picks 100 km/h trip');

  // 8. Global filters & search normalization
  var fState = R.filters.createDefaultFilterState();
  fState.fuelTier = 'eco';
  var ecoTrips = R.filters.applyGlobalFilters(m12.trips, fState);
  assert(ecoTrips.length === 5, 'Eco (<5.5 incl. EV 0.0) finds 5 trips, got ' + ecoTrips.length);

  var shortState = R.filters.createDefaultFilterState();
  shortState.hideShortMoves = true;
  assert(R.filters.isFilterActive(shortState) === true, 'hideShortMoves marks filter active');
  var nonShortTrips = R.filters.applyGlobalFilters(m12.trips, shortState);
  assert(nonShortTrips.length === m12.trips.length - 1 && nonShortTrips.every(function (t) { return t.dist >= 0.5; }), 'hideShortMoves removes < 0.5 km moves');

  assert(JSON.stringify(R.filters.tokenizeSearchQuery('ul glown')) === '["glown"]', 'tokenizeSearchQuery strips standalone ul prefix');
  assert(JSON.stringify(R.filters.tokenizeSearchQuery('ul. główna, warszawa')) === '["glowna","warszawa"]', 'tokenizeSearchQuery strips ul. and diacritics');

  var asciiState = R.filters.createDefaultFilterState();
  asciiState.search = 'lipowa gorna';
  assert(R.filters.applyGlobalFilters(m12.trips, asciiState).length === 1, 'Diacritic-insensitive search matches Lipowa Górna');

  var freeHouseZip = R.filters.createDefaultFilterState();
  freeHouseZip.search = 'glowna 69';
  var freeHouseHits = R.filters.applyGlobalFilters(m12.trips, freeHouseZip);
  assert(freeHouseHits.every(function (t) { return t.fromAddr.indexOf('69') !== -1 || t.toAddr.indexOf('69') !== -1; }), 'Free search "glowna 69" excludes 00-694 zip-only false positive');

  var sugList = R.filters.buildSearchSuggestions(m12.trips, 'glowna', 10);
  assert(sugList.length >= 2, 'Autocomplete returns street + exact suggestions');
  sugList.forEach(function (sug) {
    var st = R.filters.createDefaultFilterState();
    st.search = sug.label;
    st.searchMatch = { kind: sug.kind, norm: sug.norm, label: sug.label };
    assert(R.filters.applyGlobalFilters(m12.trips, st).length === sug.count, '1:1 exact match for suggestion ' + sug.label);
  });

  // 9. Enhanced stats & corridors
  assert(rawStats.spdBuckets.some(function (b) { return b.count > 0 && b.weightedFuel > 0; }), 'Speed buckets track weightedFuel > 0');
  assert(rawStats.seasonal.warm.count > 0 && rawStats.seasonal.cold.count > 0, 'Both warm and cold seasons populated');
  assertClose(rawStats.seasonal.warm.dist + rawStats.seasonal.cold.dist, rawStats.totalDist, 0.01, 'Seasonal distances sum to totalDist');
  assert(rawStats.corridors.length > 0 && rawStats.corridors[0].totalCount === rawStats.corridors[0].ab.count + rawStats.corridors[0].ba.count, 'Bidirectional corridors built accurately');
  assertClose(rawStats.minFuel, rawStats.records.mostEfficient.fuel, 0.001, 'minFuel shares >=5 km threshold');
  assertClose(rawStats.maxFuel, rawStats.records.worstEff.fuel, 0.001, 'maxFuel shares >=5 km threshold');
  assertClose(rawStats.fuelTiers.ecoDist + rawStats.fuelTiers.midDist + rawStats.fuelTiers.highDist, rawStats.fuelTiers.iceDist, 0.01, 'fuelTiers distances sum cleanly');
  assert(rawStats.shortTripSplit.lt3.weightedFuel > rawStats.shortTripSplit.ge3.weightedFuel, 'Short trips (< 3 km) burn more per 100 km');

  // 10. Export builders & CSV formula injection protection
  assert(R.exp.csvCell('foo; "bar"\nbaz') === '"foo; ""bar"" baz"', 'csvCell quotes semicolons, quotes, newlines cleanly');
  assert(R.exp.csvCell('-5') === '-5', 'csvCell keeps plain negative number unquoted');
  assert(R.exp.csvCell('-5*5') === "'-5*5", 'csvCell neutralizes "-" formula prefix');
  assert(R.exp.csvCell('|=1+1') === "'|=1+1", 'csvCell neutralizes "|" prefix');
  var maliciousTrip = Object.assign({}, m12.trips[0], {
    fromAddr: '=CMD|\' /C calc\'!A0',
    toAddr: '+10+20',
    cat: '  @SUM(A1:A2)'
  });
  var csvOut = R.exp.buildTripsExcelCSV([maliciousTrip], 'pl').csv;
  assert(csvOut.indexOf("'=CMD") !== -1 && csvOut.indexOf("'+10+20") !== -1 && csvOut.indexOf("'  @SUM") !== -1, 'CSV export neutralizes =, +, @ formula prefixes');

  var tripsCsvOut = R.exp.buildTripsExcelCSV(m12.trips, 'pl');
  assert(tripsCsvOut.csv.charCodeAt(0) === 0xFEFF && tripsCsvOut.count === m12.trips.length, 'Trips CSV starts with UTF-8 BOM and matches count');
  assert(tripsCsvOut.csv.indexOf('Licznik start') === -1 && tripsCsvOut.csv.indexOf('Licznik koniec') === -1, 'Trips CSV omits odometer columns when trips have no odometer data');
  var odoTrip = Object.assign({}, m12.trips[0], { startOdo: 12000, endOdo: 12015.5 });
  var odoCsvPl = R.exp.buildTripsExcelCSV([odoTrip], 'pl').csv;
  assert(odoCsvPl.indexOf('Licznik start (km);Licznik koniec (km)') !== -1 && odoCsvPl.indexOf('12000,0;12015,5') !== -1, 'Trips CSV (PL) includes start/end odometer columns when present');
  var odoCsvEnMi = R.exp.buildTripsExcelCSV([odoTrip], 'en', { units: { fuelUnit: 'mpg_us', distUnit: 'mi' } }).csv;
  assert(odoCsvEnMi.indexOf('Start odometer (mi);End odometer (mi)') !== -1 && odoCsvEnMi.indexOf('7456,5;7466,1') !== -1, 'Trips CSV (EN/mi) includes converted odometer columns when present');
  var mapperOdoOnlyTrip = Object.assign({}, m12.trips[0], { startOdo: null, endOdo: 50000 });
  var odoCsvPartial = R.exp.buildTripsExcelCSV([mapperOdoOnlyTrip], 'en').csv;
  assert(odoCsvPartial.indexOf('Start odometer (km);End odometer (km)') !== -1 && odoCsvPartial.indexOf(';50000,0') !== -1, 'Trips CSV includes odometer columns when only endOdo is present');
  var monCsvOut = R.exp.buildMonthlyExcelCSV(rawStats, 'pl');
  assert(monCsvOut.csv.charCodeAt(0) === 0xFEFF && monCsvOut.count === rawStats.monthly.length, 'Monthly CSV starts with UTF-8 BOM and matches count');

  var clipPl = R.exp.buildClipboardSummary(rawStats, 'pl');
  var clipEn = R.exp.buildClipboardSummary(rawStats, 'en');
  assert(clipPl.indexOf('Ciepłe (Kwi–Paź)') !== -1 && clipEn.indexOf('Warm (Apr–Oct)') !== -1, 'Clipboard summaries include seasonal breakdowns');

  // Mock Canvas 2D check for summary card & privacy masking
  var drawnTexts = [];
  var mockCtx = {
    save: function () {},
    restore: function () {},
    clip: function () {},
    translate: function () {},
    rotate: function () {},
    setLineDash: function () {},
    createLinearGradient: function () { return { addColorStop: function () {} }; },
    createRadialGradient: function () { return { addColorStop: function () {} }; },
    fillRect: function () {},
    strokeRect: function () {},
    beginPath: function () {},
    moveTo: function () {},
    lineTo: function () {},
    arc: function () {},
    arcTo: function () {},
    closePath: function () {},
    fill: function () {},
    stroke: function () {},
    measureText: function (s) { return { width: String(s || '').length * 7 }; },
    fillText: function (s) { drawnTexts.push(String(s)); }
  };
  R.exp.drawSummaryCard(mockCtx, 1200, 740, rawStats, { lang: 'pl', stitchLabel: 'Wyłączone' });
  assert(drawnTexts.indexOf('MyAutoStats') !== -1 && drawnTexts.some(function (t) { return t.indexOf('https://myautostats.com') !== -1; }), 'Summary card renders brand and source URL');

  var maskedStats = R.stats.computeStats(m12.trips, { addressMode: 'masked' });
  var maskedCardTexts = [];
  var maskedCtx = Object.assign({}, mockCtx, { fillText: function (s) { maskedCardTexts.push(String(s)); } });
  R.exp.drawSummaryCard(maskedCtx, 1200, 740, maskedStats, { lang: 'pl', addressMode: 'masked', stitchLabel: 'Surowe odcinki' });
  assert(maskedCardTexts.every(function (txt) { return txt.indexOf('Główna') === -1 && txt.indexOf('Parkowa') === -1; }), 'Masked PNG summary card leaks zero street names');
  assert(R.utils.maskFileName('SB1EXAMPLE0000123_2025-12-01_2026-11-11.csv', true) === 'SB1•••••••••••123_2025-12-01_2026-11-11.csv', 'maskFileName redacts 17-char VIN');
  assert(R.utils.maskFileName('SB1EXAMPLE0000123_2025-12-01_2026-11-11.csv', false) === 'SB1EXAMPLE0000123_2025-12-01_2026-11-11.csv', 'maskFileName preserves name when off');

  // 11. Google Maps address sanitization
  assert(
    R.utils.sanitizeAddressForGoogleMaps('A4, 47-154 Wysoka, województwo opolskie, Polska') === '47-154 Wysoka, opolskie, Polska',
    'Strips bare A4 road code for Google Maps'
  );
  assert(
    R.utils.sanitizeAddressForGoogleMaps('Główna 69/71, 00-123 Warszawa, województwo mazowieckie, Polska') === 'Główna 69/71, 00-123 Warszawa, mazowieckie, Polska',
    'Preserves normal street + house number for Google Maps'
  );

  // 12. DST transition streak accuracy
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
  assert(R.utils.toISODate(dstStats.records.bestStreakStart) === '2025-10-25' && R.utils.toISODate(dstStats.records.bestStreakEnd) === '2025-10-27', 'DST streak keeps exact start/end dates');

  // 13. Annual Card ([re:auto]) & regression tests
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

  assert(yc.yearCardPluralPlDoba(1) === 'doba' && yc.yearCardPluralPlDoba(2) === 'doby' && yc.yearCardPluralPlDoba(5) === 'dób' && yc.yearCardPluralPlDoba(12) === 'dób' && yc.yearCardPluralPlDoba(22) === 'doby', 'PL doba pluralization');
  assert(yc.yearCardPluralPlDzien(1) === 'dzień' && yc.yearCardPluralPlDzien(2) === 'dni', 'PL dzien pluralization');
  assert(yc.yearCardFormatDriveTime(23.6, 'en') === '24 h · 1 day', 'yearCardFormatDriveTime uses rounded hours consistently (23.6 -> 24 h · 1 day)');
  assert(yc.yearCardFormatEarthSubtitle(39999, 'en') === '= 1.0× around the Earth', 'yearCardFormatEarthSubtitle switches to × when rounded pct >= 100');

  var yr2026Trips = [];
  for (var mo = 0; mo < 11; mo++) {
    for (var k = 0; k < 12; k++) {
      yr2026Trips.push(makeSynthTrip(2026, mo, 1 + k * 2, 10, 22, mo === 5 ? 4.2 : mo === 0 ? 6.4 : 5.1, 28));
    }
  }
  for (var dk = 0; dk < 12; dk++) {
    yr2026Trips.push(makeSynthTrip(2026, 11, dk < 6 ? 1 : 2, 9 + (dk % 6), 25, 3.1, 25));
  }
  var d1a = yc.yearCardComputeData(yr2026Trips, 'year', 'pl');
  assert(d1a.eligible === true && d1a.title === 'MyAutoStats 2026', 'YearCard 2026 eligible and titled');
  assert(d1a.bestMonth && d1a.bestMonth.month === 5 && d1a.worstMonth && d1a.worstMonth.month === 0, 'Incomplete December skipped; June best, Jan worst');
  assert(yc.yearCardFormatNumber(24850, 'pl', 0).replace(/\u00A0/g, ' ') === '24 850' && yc.yearCardFormatNumber(24850, 'en', 0) === '24,850', '5-digit PL/EN formatting');
  assert(yc.yearCardCityOnly('Marszałkowska 10, 00-590 Warszawa, Polska') === 'Warszawa' && yc.yearCardCityOnly('ul. Polna 15A') === '', 'yearCardCityOnly never leaks street names');

  // ── Volvo Cars PHEV/EV dual-fuel parser, merge, stitch & stats tests ──
  assertClose(R.csvParser.parseUnitNum('1,2 l').value, 1.2, 0.0001, 'parseUnitNum "1,2 l" -> 1.2');
  assertClose(R.csvParser.parseUnitNum('2,5 kWh').value, 2.5, 0.0001, 'parseUnitNum "2,5 kWh" -> 2.5');
  assert(Number.isNaN(R.csvParser.parseUnitNum('1,2 foo').value), 'parseUnitNum rejects unknown unit suffix');
  assert(R.csvParser.parseDurationMs('0:30:00') === 1800000, 'parseDurationMs 0:30:00 -> 1800000');
  assert(R.csvParser.parseDurationMs('1:05:10') === 3910000, 'parseDurationMs 1:05:10 -> 3910000');

  var volvoCsv = [
    'Started;Stopped;Duration;Distance (km);Start address;End address;Start odometer;End odometer;Fuel consumption (litres);Battery consumption (kWh)',
    '2024-05-01 08:00;2024-05-01 08:20;0:20:00;10,0;Testowa 1, Warszawa;Prosta 2, Warszawa;10000;10010,0;0,8 l;1,5',
    '2024-05-01 08:25;;0:20:00;10,0;Prosta 2, Warszawa;Testowa 1, Warszawa;10010,0;10020,0;0 l;3,0',
    '2024-05-02 09:00;2024-05-02 09:30;0:30:00;20,0;Testowa 1, Warszawa;Nowa 5, Kraków;10020,0;10040,0;1,2 l;2,0'
  ].join('\n');
  var volvoParsed = R.csvParser.parseCSV(volvoCsv, 'volvo_test.csv');
  assert(volvoParsed.brand === 'volvo', 'parseCSV auto-detects Volvo format');
  assert(volvoParsed.colsDetected === true, 'Volvo columns detected');
  assert(volvoParsed.trips.length === 3, 'Volvo parsed 3 synthetic trips');
  var vt0 = volvoParsed.trips[0];
  assertClose(vt0.fuelLiters, 0.8, 0.0001, 'Volvo trip 0 fuelLiters = 0.8');
  assertClose(vt0.fuel, 8.0, 0.0001, 'Volvo trip 0 derived l/100km = 8.0');
  assert(vt0.hasKwh === true && Math.abs(vt0.kwh - 1.5) < 0.0001, 'Volvo trip 0 kWh = 1.5');
  assertClose(vt0.kwhPer100, 15.0, 0.0001, 'Volvo trip 0 kWh/100km = 15.0');
  assert(vt0.startOdo === 10000 && vt0.endOdo === 10010, 'Volvo trip 0 odometer parsed');
  var vt1 = volvoParsed.trips[1];
  assert(vt1.dms === 1200000, 'Volvo missing Stopped uses Duration fallback (20 min)');
  assert(vt1.isEvZero === true && vt1.cat === 'EV', 'Volvo 0 l + kWh trip flagged as EV');

  var volvoStitched = R.stitch.stitchTrips(volvoParsed.trips, { enabled: true, maxGapMinutes: 10, requireSameArea: true });
  assert(volvoStitched.trips.length === 2, 'Volvo short stop stitched into 2 trips');
  var vSt = volvoStitched.trips.find(function (t) { return t.isStitched; });
  assert(vSt && vSt.hasKwh === true && Math.abs(vSt.kwh - 4.5) < 0.0001, 'Volvo stitched kWh summed (1.5 + 3.0 = 4.5)');
  assertClose(vSt.kwhPer100, 22.5, 0.0001, 'Volvo stitched kWh/100km weighted (4.5 / 20 * 100 = 22.5)');
  assert(vSt.startOdo === 10000 && vSt.endOdo === 10020, 'Volvo stitched odometer spans first->last');

  var volvoStats = R.stats.computeStats(volvoStitched.trips, { addressMode: 'exact' });
  assert(volvoStats.hasElectric === true, 'Volvo stats.hasElectric is true');
  assertClose(volvoStats.totalKwh, 6.5, 0.0001, 'Volvo stats.totalKwh = 6.5');
  assertClose(volvoStats.weightedKwh, 16.25, 0.0001, 'Volvo stats.weightedKwh = 16.25');
  assertClose(volvoStats.weightedFuel, 5.0, 0.0001, 'Volvo stats.weightedFuel = 5.0');
  assert(volvoStats.odometerMin === 10000 && volvoStats.odometerMax === 10040, 'Volvo odometer span 10000->10040');
  assert(volvoStats.brands.indexOf('volvo') !== -1, 'Volvo stats.brands includes volvo');
  assert(volvoStats.monthly[0].weightedKwh !== null, 'Volvo monthly[0].weightedKwh populated');

  // Verify Toyota format stays untouched by Volvo auto-detection
  var toyStats = R.stats.computeStats(p1.trips, { addressMode: 'exact' });
  assert(toyStats.hasElectric === false && toyStats.odometerMin === null, 'Toyota stats keep hasElectric=false and odometerMin=null');
  assert(R.csvParser.parseCSV(csv1Rows.join('\n'), 't.csv').brand === 'toyota', 'parseCSV keeps MyToyota as toyota');

  // ── Lexus Link+ EN CSV regression tests (shared Toyota/Lexus format, ; and , delimiters) ──
  var lexusSemiCsv = [
    'From;;To;;Trip length (km);Fuel Consumption (l/100km);Trip Category',
    'Marszalkowska 1, Warsaw;2026-03-10T08:00:00+01:00;Pulawska 50, Warsaw;2026-03-10T08:25:00+01:00;12.40;4.90;Personal',
    'Pulawska 50, Warsaw;2026-03-10T17:10:00+01:00;Marszalkowska 1, Warsaw;2026-03-10T17:40:00+01:00;12.60;5.10;Business'
  ].join('\n');
  var lexSemi = R.csvParser.parseCSV(lexusSemiCsv, 'lexus_link_plus_en.csv');
  assert(lexSemi.brand === 'toyota' && lexSemi.colsDetected === true, 'Lexus Link+ semicolon EN detected as shared toyota/lexus format');
  assert(lexSemi.trips.length === 2 && lexSemi.badDateRows === 0, 'Lexus Link+ semicolon EN parsed 2 trips cleanly');
  assertClose(lexSemi.trips[0].dist, 12.4, 0.0001, 'Lexus semicolon trip 0 dist = 12.4');
  assertClose(lexSemi.trips[0].fuel, 4.9, 0.0001, 'Lexus semicolon trip 0 fuel = 4.9');
  assert(lexSemi.trips[1].cat === 'Business', 'Lexus semicolon trip 1 category preserved');

  var lexusCommaCsv = [
    'Start,Start time,End,End time,Trip length (km),Fuel Consumption (l/100km),Trip Category',
    '"High St 10, London",2026-04-02T09:00:00+01:00,"Station Rd 2, Reading",2026-04-02T10:00:00+01:00,60.0,4.5,Personal',
    '"Station Rd 2, Reading",2026-04-02T16:00:00+01:00,"High St 10, London",2026-04-02T17:00:00+01:00,60.0,4.8,Business'
  ].join('\n');
  var lexComma = R.csvParser.parseCSV(lexusCommaCsv, 'lexus_link_plus_comma.csv');
  assert(lexComma.brand === 'toyota' && lexComma.colsDetected === true, 'Lexus Link+ comma EN (Start/End) detected cleanly');
  assert(lexComma.trips.length === 2 && lexComma.badDateRows === 0, 'Lexus Link+ comma EN parsed 2 trips cleanly');
  assertClose(R.stats.computeStats(lexComma.trips, { addressMode: 'exact' }).weightedFuel, 4.65, 0.0001, 'Lexus comma weighted fuel = 4.65 l/100km');
  assert(lexComma.trips[0].toAddr === 'Station Rd 2, Reading', 'Lexus comma quoted End address preserved');

  // ── Units & Currency conversion tests (F1.3) ──
  assertClose(R.utils.convertDist(100, 'mi'), 62.1371, 0.001, '100 km -> 62.137 mi');
  assertClose(R.utils.convertDist(100, 'km'), 100, 0.0001, '100 km -> 100 km');
  assertClose(R.utils.convertSpeed(100, 'mi'), 62.1371, 0.001, '100 km/h -> 62.137 mph');
  assertClose(R.utils.convertFuelEcon(5.0, 'mpg_uk'), 56.4962, 0.01, '5.0 l/100km -> 56.50 MPG (UK)');
  assertClose(R.utils.convertFuelEcon(5.0, 'mpg_us'), 47.0429, 0.01, '5.0 l/100km -> 47.04 MPG (US)');
  assert(R.utils.convertFuelEcon(0, 'mpg_uk') === null, '0 l/100km does not divide by zero for MPG');
  assertClose(R.utils.convertVolume(10, 'mpg_uk'), 2.1997, 0.001, '10 L -> 2.20 gal (UK)');
  assertClose(R.utils.convertVolume(10, 'mpg_us'), 2.6417, 0.001, '10 L -> 2.64 gal (US)');
  assertClose(R.utils.convertEnergyEcon(15.0, 'mi'), 24.1402, 0.01, '15 kWh/100km -> 24.14 kWh/100mi');
  assert(R.utils.formatCurrency(1234.5, 'PLN', 'pl').replace(/\u00A0/g, ' ') === '1 235 zł', 'PLN formatting >= 100');
  assert(R.utils.formatCurrency(42.5, 'GBP', 'en') === '£42.50', 'GBP formatting < 100');
  var uSaved = R.utils.setUnits({ fuelUnit: 'mpg_uk', distUnit: 'mi', currency: 'GBP', fuelPrices: { GBP: 1.45 } });
  assert(uSaved.fuelUnit === 'mpg_uk' && uSaved.distUnit === 'mi' && uSaved.currency === 'GBP', 'setUnits validates & returns unit state');
  assertClose(R.utils.estimateFuelCost(10, uSaved), 3.1896, 0.01, 'estimateFuelCost uses UK gallons * GBP/gal');
  assert(R.utils.formatRangeBucketLabel('5–15 km', 'mi') === '3.1–9.3 mi', 'formatRangeBucketLabel converts km ranges to mi');
  assert(R.utils.formatRangeBucketLabel('> 50 km', 'mi') === '> 31 mi', 'formatRangeBucketLabel converts > 50 km to > 31 mi');
  assert(R.utils.formatRangeBucketLabel('50–80 km/h', 'mi') === '31–50 mph', 'formatRangeBucketLabel converts km/h ranges to mph');
  // Reset units back to default metric before card assertion
  R.utils.setUnits({ fuelUnit: 'l100', distUnit: 'km', currency: 'PLN', fuelPrices: { PLN: null, EUR: null, GBP: null, USD: null } });

  // Verify [re:auto] EN card renders EARTH CIRCUMFERENCE (not EARTH ORBIT) and discloses 43L tank
  var ycEnData = yc.yearCardComputeData(yr2026Trips, 'year', 'en');
  var ycTexts = [];
  var ycCanvas = { width: 0, height: 0, getContext: function () { return Object.assign({}, mockCtx, { fillText: function (s) { ycTexts.push(String(s)); } }); } };
  Promise.resolve(yc.yearCardDrawCanvas(ycCanvas, ycEnData, 'wrapped', 'telemetry', {})).then(function () {
    assert(ycTexts.indexOf('EARTH CIRCUMFERENCE') !== -1 && ycTexts.indexOf('EARTH ORBIT') === -1, 'EN telemetry card renders EARTH CIRCUMFERENCE (not EARTH ORBIT)');
    assert(ycTexts.some(function (t) { return t.indexOf('43L tank') !== -1; }), 'EN telemetry card explicitly states assumed 43L tank size');

    // F1.6: Dynamic emotional PayPal CTA copy (PL/EN, real CSV vs EV vs Demo)
    loadScript('src/js/i18n.js');
    loadScript('src/js/views/overview.js');
    var buildSupportCopy = R.views && R.views.overview && R.views.overview.buildSupportCopy;
    assert(typeof buildSupportCopy === 'function', 'overview.buildSupportCopy is exposed');
    R.i18n.setLang('pl');
    var plReal = buildSupportCopy({ totalDist: 10129.1, count: 527, totalLiters: 523.7 }, 'pl', { isDemo: false, units: { fuelUnit: 'l100', distUnit: 'km', currency: 'PLN' } });
    assert(plReal.isPersonal === true, 'PL real CSV CTA marked personal');
    assert(plReal.title.indexOf('Policzyliśmy Ci') === 0 && plReal.title.indexOf('10\u00A0129') !== -1 && plReal.title.indexOf('527') !== -1 && plReal.title.indexOf('524') !== -1, 'PL real CSV CTA includes km, trips, and liters');
    assert(plReal.sub.indexOf('Mubi') !== -1 && plReal.sub.indexOf('polecający') !== -1, 'PL real CSV CTA discloses Mubi referral link');

    R.i18n.setLang('en');
    var enReal = buildSupportCopy({ totalDist: 10000, count: 400, totalLiters: 500 }, 'en', { isDemo: false, units: { fuelUnit: 'mpg_uk', distUnit: 'mi', currency: 'GBP' } });
    assert(enReal.isPersonal === true && enReal.title.indexOf('6,214') !== -1 && enReal.title.indexOf('mi') !== -1 && enReal.title.indexOf('gal') !== -1, 'EN real CSV CTA converts to mi and gal');
    assert(enReal.sub.toLowerCase().indexOf('mubi') === -1, 'EN real CSV CTA never mentions Mubi');

    R.i18n.setLang('pl');
    var evReal = buildSupportCopy({ totalDist: 3200, count: 120, totalLiters: 0 }, 'pl', { isDemo: false, units: { fuelUnit: 'l100', distUnit: 'km', currency: 'PLN' } });
    assert(evReal.title.indexOf('postaw kawę') === -1 && evReal.title.indexOf('wesprzyj darmowy rozwój') !== -1, 'Pure EV real CSV CTA omits coffee phrasing');

    var demoCopy = buildSupportCopy({ totalDist: 4500, count: 180, totalLiters: 210 }, 'pl', { isDemo: true, units: { fuelUnit: 'l100', distUnit: 'km', currency: 'PLN' } });
    assert(demoCopy.isPersonal === false && demoCopy.title.indexOf('Podgląd demo') === 0, 'Demo mode CTA clearly states demo preview');

    R.i18n.setLang('en');
    var demoCopyEn = buildSupportCopy({ totalDist: 4500, count: 180, totalLiters: 210 }, 'en', { isDemo: true, units: { fuelUnit: 'l100', distUnit: 'km', currency: 'EUR' } });
    assert(demoCopyEn.isPersonal === false && demoCopyEn.title.indexOf('Demo preview') === 0, 'EN demo mode CTA clearly states demo preview');

    // F2.1: Universal CSV Mapper (Fuelio, Spritmonitor, EU Data Act PHEV, US MPG/mi, profiles)
    loadScript('src/js/core/csv-mapper.js');
    var mapper = R.csvMapper;
    assert(Boolean(mapper), 'csvMapper module exposed');

    var fuelioCsv = [
      'Date,Odometer (km),Distance (km),Fuel (litres),City,Notes',
      '2026-05-01,10500,450.5,22.5,Warszawa,Private',
      '2026-05-15,10980,480.0,25.2,Kraków,Work',
      '2026-06-01,11500,520.0,26.0,Gdańsk,Trip',
      '2026-06-10,11900,400.0,20.0,Poznań,Trip',
      '2026-06-20,12400,500.0,24.5,Wrocław,Trip',
      '2026-06-30,12800,400.0,20.8,Łódź,Private'
    ].join('\n');
    var inspFuelio = mapper.inspectCSV(fuelioCsv);
    assert(inspFuelio.delimiter === ',' && inspFuelio.totalRows === 6 && inspFuelio.previewRows.length === 5, 'inspectCSV handles comma delimiter and 5-row preview');
    assert(inspFuelio.guessed.fuelMode === 'liters' && inspFuelio.guessed.distUnit === 'km', 'guessMapping detects litres & km for Fuelio');
    var parsedFuelio = mapper.parseMappedCSV(fuelioCsv, inspFuelio.guessed, 'fuelio.csv');
    assert(parsedFuelio.trips.length === 6 && parsedFuelio.brand === 'custom', 'parseMappedCSV parses 6 Fuelio rows');
    assertClose(parsedFuelio.trips[0].fuelLiters, 22.5, 0.01, 'Fuelio preserves exact fuelLiters');
    assertClose(parsedFuelio.trips[0].fuel, (22.5 / 450.5) * 100, 0.01, 'Fuelio computes l/100km from litres/distance');
    assertClose(parsedFuelio.trips[0].endOdo, 10500, 0.1, 'Fuelio preserves odometer');

    var savedProf = mapper.saveProfile(inspFuelio.headerCells, inspFuelio.guessed, 'Fuelio');
    assert(savedProf && savedProf.label === 'Fuelio', 'saveProfile stores profile');
    var foundProf = mapper.findProfile(inspFuelio.headerCells);
    assert(foundProf && foundProf.label === 'Fuelio', 'findProfile matches normalized header signature');
    assert(mapper.deleteProfile(savedProf.sig) === true && mapper.findProfile(inspFuelio.headerCells) === null, 'deleteProfile removes saved profile');

    var spritCsv = [
      'Data;Dystans (km);Paliwo (l);Miasto',
      '01.04.2026 08:30;120,0;6,0;Katowice',
      '05.04.2026;200,0;10,4;Kraków'
    ].join('\n');
    var inspSprit = mapper.inspectCSV(spritCsv);
    assert(inspSprit.delimiter === ';' && inspSprit.guessed.fuelMode === 'liters', 'inspectCSV handles semicolon EU Spritmonitor');
    var parsedSprit = mapper.parseMappedCSV(spritCsv, inspSprit.guessed, 'sprit.csv');
    assert(parsedSprit.trips.length === 2, 'parseMappedCSV parses DD.MM.YYYY HH:mm and date-only rows');
    assertClose(parsedSprit.trips[0].fuel, 5.0, 0.01, 'Spritmonitor decimal comma computes exact l/100km');

    var phevCsv = [
      'Started\tDuration\tDistance (km)\tFuel (l/100km)\tBattery (kWh)\tStart location\tEnd location\tPurpose',
      '2026-09-01T07:45:00Z\t00:35:00\t32.0\t1.5\t4.8\tBerlin\tPotsdam\tBusiness',
      '2026-09-02T18:00:00Z\t00:25:00\t20.0\t0.0\t3.6\tPotsdam\tBerlin\tPrivate'
    ].join('\n');
    var inspPhev = mapper.inspectCSV(phevCsv);
    assert(inspPhev.delimiter === '\t' && inspPhev.guessed.kwh >= 0, 'inspectCSV handles tab-delimited EU Data Act PHEV CSV');
    var parsedPhev = mapper.parseMappedCSV(phevCsv, inspPhev.guessed, 'eu_phev.csv');
    assert(parsedPhev.trips.length === 2 && parsedPhev.trips[0].hasKwh && parsedPhev.trips[0].kwh === 4.8, 'EU Data Act PHEV preserves kWh');
    assert(parsedPhev.trips[1].isEvZero === true && parsedPhev.trips[0].dms === 2100000, 'EU Data Act PHEV parses duration and pure EV flag');

    var usCsv = [
      'Date,Distance (mi),Fuel (MPG US)',
      '2026-07-04,60,50'
    ].join('\n');
    var inspUs = mapper.inspectCSV(usCsv);
    assert(inspUs.guessed.distUnit === 'mi' && inspUs.guessed.fuelMode === 'mpg_us', 'guessMapping detects mi and MPG US');
    var parsedUs = mapper.parseMappedCSV(usCsv, inspUs.guessed, 'us.csv');
    assert(parsedUs.trips.length === 1, 'US CSV parses 1 row');
    assertClose(parsedUs.trips[0].dist, 96.5606, 0.05, 'US miles convert accurately to km');
    assertClose(parsedUs.trips[0].fuel, 4.7043, 0.02, 'US MPG converts accurately to l/100km');
    assertClose(parsedUs.trips[0].fuelLiters, (96.56064 * (235.2145833 / 50)) / 100, 0.05, 'US MPG computes accurate fuelLiters');

    // F2.2: Refuel log (computer vs pump), global fuel correction, CO2 emissions, IndexedDB memory fallback
    loadScript('src/js/storage/db.js');
    loadScript('src/js/views/fuel-log.js');
    assert(typeof R.stats.applyFuelCorrection === 'function' && typeof R.views.fuelLog.computeFuelLogSummary === 'function', 'F2.2 helpers exposed');

    var baseTripsForCorr = [
      { id: 'c1', brand: 'toyota', fromIso: '2026-06-05T10:00:00Z', fromTime: new Date(2026, 5, 5, 10, 0), fromMs: new Date(2026, 5, 5, 10, 0).getTime(), toTime: new Date(2026, 5, 5, 10, 30), toMs: new Date(2026, 5, 5, 10, 30).getTime(), dist: 300, distDec: 1, fuel: 5.0, fuelDec: 1, hasFuel: true, fuelLiters: 15.0, dms: 1800000, avgSpd: 60, fromAddr: 'A', toAddr: 'B', fromParsed: { city: 'A' }, toParsed: { city: 'B' }, cat: 'Prywatne' },
      { id: 'c2', brand: 'toyota', fromIso: '2026-06-15T10:00:00Z', fromTime: new Date(2026, 5, 15, 10, 0), fromMs: new Date(2026, 5, 15, 10, 0).getTime(), toTime: new Date(2026, 5, 15, 10, 30), toMs: new Date(2026, 5, 15, 10, 30).getTime(), dist: 400, distDec: 1, fuel: 5.0, fuelDec: 1, hasFuel: true, fuelLiters: 20.0, dms: 1800000, avgSpd: 60, fromAddr: 'B', toAddr: 'A', fromParsed: { city: 'B' }, toParsed: { city: 'A' }, cat: 'Prywatne' }
    ];
    var rawStats = R.stats.computeStats(baseTripsForCorr, { fuelType: 'petrol' });
    var corrStats = R.stats.computeStats(baseTripsForCorr, { fuelCorrectionFactor: 1.058, fuelType: 'petrol' });
    assertClose(rawStats.weightedFuel, 5.0, 0.001, 'Raw weighted fuel stays 5.00');
    assertClose(baseTripsForCorr[0].fuel, 5.0, 0.001, 'applyFuelCorrection never mutates raw trip');
    assertClose(corrStats.weightedFuel, 5.29, 0.005, 'Corrected weighted fuel reflects +5.8% factor');
    assertClose(corrStats.totalLiters, 35.0 * 1.058, 0.01, 'Corrected totalLiters scaled by 1.058');
    assertClose(corrStats.co2Kg, 35.0 * 1.058 * 2.31, 0.05, 'CO2 kg computed for petrol (2.31 kg/L)');
    var dieselStats = R.stats.computeStats(baseTripsForCorr, { fuelType: 'diesel' });
    assertClose(dieselStats.co2Kg, 35.0 * 2.68, 0.05, 'CO2 kg computed for diesel (2.68 kg/L)');
    var lpgStats = R.stats.computeStats(baseTripsForCorr, { fuelType: 'lpg' });
    assertClose(lpgStats.co2Kg, 35.0 * 1.61, 0.05, 'CO2 kg computed for lpg (1.61 kg/L)');

    var refuelsSample = [
      { id: 'r1', date: '2026-06-01', liters: 30, cost: 180, odo: 10000, fullTank: true },
      { id: 'r2', date: '2026-06-20', liters: 37.03, cost: 229.59, odo: 10700, fullTank: true }
    ];
    var flSum = R.views.fuelLog.computeFuelLogSummary(refuelsSample, baseTripsForCorr, { fuelType: 'petrol' });
    assert(flSum.fullSegmentsCount === 1 && flSum.totalDistKm === 700, 'FuelLog detects 1 full-tank segment of 700 km');
    assertClose(flSum.realWeightedL100, 5.29, 0.01, 'FuelLog realWeightedL100 excludes baseline initial fill-up');
    assertClose(flSum.realMatchedL100, 5.29, 0.01, 'FuelLog real pump consumption = 5.29 l/100km');
    assertClose(flSum.compMatchedL100, 5.0, 0.01, 'FuelLog matched computer consumption = 5.00 l/100km');
    assertClose(flSum.errorPct, 5.8, 0.05, 'FuelLog error % = +5.8%');
    assertClose(flSum.correctionFactor, 1.058, 0.002, 'FuelLog correctionFactor = 1.058');
    assertClose(flSum.totalCost, 409.59, 0.01, 'FuelLog sums total cost accurately');
    assertClose(flSum.pumpCo2Kg, 67.03 * 2.31, 0.05, 'FuelLog computes pump CO2 accurately');
    assertClose(flSum.realCo2GPerKm, 5.29 * 2.31 * 10, 0.5, 'FuelLog realCo2GPerKm excludes baseline initial fill-up');

    var mixedCurSum = R.views.fuelLog.computeFuelLogSummary([
      { id: 'mc1', date: '2026-06-01', liters: 30, cost: 180, currency: 'PLN', fullTank: true },
      { id: 'mc2', date: '2026-06-10', liters: 30, cost: 50, currency: 'EUR', fullTank: true }
    ], [], {});
    assert(mixedCurSum.hasMixedCurrencies === true && mixedCurSum.costCurrency === null, 'FuelLog detects mixed refuel currencies');
    var singleCurSum = R.views.fuelLog.computeFuelLogSummary([
      { id: 'sc1', date: '2026-06-01', liters: 30, cost: 180, currency: 'PLN', fullTank: true }
    ], [], {});
    assert(singleCurSum.hasMixedCurrencies === false && singleCurSum.costCurrency === 'PLN', 'FuelLog preserves single saved refuel currency');

    // F2.6: Static model benchmarks evaluation
    loadScript('src/js/core/benchmarks.js');
    assert(R.benchmarks && Array.isArray(R.benchmarks.MODEL_BENCHMARKS) && R.benchmarks.MODEL_BENCHMARKS.length >= 5, 'F2.6 static benchmarks table exposed');
    assert(R.benchmarks.evaluateAgainstBenchmark(4.6, 'corolla-hev-18').status === 'below', 'Benchmark flags 4.6 below Corolla 4.8-5.5 range');
    assert(R.benchmarks.evaluateAgainstBenchmark(5.1, 'corolla-hev-18').status === 'in_range', 'Benchmark flags 5.1 inside Corolla 4.8-5.5 range');
    assert(R.benchmarks.evaluateAgainstBenchmark(6.2, 'corolla-hev-18').status === 'above', 'Benchmark flags 6.2 above Corolla 4.8-5.5 range');

    // F2.3: JSON Backup & Portability (validate, export, replace & merge, unsafe key filter)
    assert(typeof R.db.exportBackupData === 'function' && typeof R.db.importBackupData === 'function', 'F2.3 db backup API exposed');
    assert(R.db.validateBackupPayload(null).valid === false && R.db.validateBackupPayload({ foo: 'bar' }).valid === false, 'validateBackupPayload rejects invalid JSON');
    var dirtyPayload = JSON.parse('{"app":"MyAutoStats","schemaVersion":2,"files":[{"id":"f1","name":"a.csv","rawText":"h\\nv"}],"refuels":[{"id":"rf1","date":"2026-07-01","liters":35.5,"cost":210,"currency":"PLN","odo":15000,"fullTank":true},{"id":"bad","date":"2026-07-02","liters":0}],"settings":{"fuelType":"diesel","__proto__":{"polluted":true}}}');
    var checkedBak = R.db.validateBackupPayload(dirtyPayload);
    assert(checkedBak.valid === true && checkedBak.files.length === 1 && checkedBak.refuels.length === 1, 'validateBackupPayload keeps valid records and drops invalid refuel');
    assert(checkedBak.settings.fuelType === 'diesel' && !Object.prototype.hasOwnProperty.call(checkedBak.settings, '__proto__') && !({}).polluted, 'validateBackupPayload strips __proto__ safely');

    return R.db.importBackupData(dirtyPayload, { mode: 'replace' }).then(function (impRes) {
      assert(impRes.filesCount === 1 && impRes.refuelsCount === 1 && impRes.settingsCount === 1, 'importBackupData replace restores exact counts');
      return R.db.exportBackupData();
    }).then(function (expBak) {
      assert(expBak.app === 'MyAutoStats' && expBak.files.length === 1 && expBak.refuels.length === 1 && expBak.settings.fuelType === 'diesel', 'exportBackupData round-trips files, refuels, settings');
      return R.db.importBackupData({
        app: 'MyAutoStats',
        files: [{ id: 'f2', name: 'b.csv', rawText: 'h2\nv2' }],
        refuels: [{ id: 'rf2', date: '2026-08-01', liters: 40, fullTank: true }],
        settings: {}
      }, { mode: 'merge' });
    }).then(function () {
      return R.db.exportBackupData();
    }).then(function (mergedBak) {
      assert(mergedBak.files.length === 2 && mergedBak.refuels.length === 2, 'importBackupData merge preserves existing records');
      return R.db.clearFiles().then(function () { return R.db.clearRefuels(); });
    }).then(function () {
      // Verify [re:auto] renders MPG (UK) and miles cleanly when units={ fuelUnit: 'mpg_uk', distUnit: 'mi' }
      var ycMpgTexts = [];
      var ycMpgCanvas = { width: 0, height: 0, getContext: function () { return Object.assign({}, mockCtx, { fillText: function (s) { ycMpgTexts.push(String(s)); } }); } };
      return yc.yearCardDrawCanvas(ycMpgCanvas, ycEnData, 'wrapped', 'telemetry', { units: { fuelUnit: 'mpg_uk', distUnit: 'mi', currency: 'GBP' } }).then(function () {
        assert(ycMpgTexts.indexOf('TOTAL MI') !== -1, 'EN telemetry card switches TOTAL KM -> TOTAL MI');
        assert(ycMpgTexts.indexOf('MPG (UK)') !== -1, 'EN telemetry card displays MPG (UK)');
        assert(ycMpgTexts.some(function (t) { return t.indexOf('gal tank') !== -1; }), 'EN telemetry card converts assumed tank to gallons');

        outPrint('Tests completed: ' + passed + ' passed, ' + failed + ' failed.');
        if (failed > 0) {
          if (isNode) process.exit(1);
          throw new Error(failed + ' test(s) failed');
        }
      });
    });
  });
})();
