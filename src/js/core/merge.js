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
    // Preserve valid fuel if best had NaN while other had numeric value, recomputing liters against clone.dist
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
