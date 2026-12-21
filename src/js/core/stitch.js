(function (root) {
  'use strict';

  const NS = (root.Roadlytics = root.Roadlytics || {});

  function isSameStopArea(addrA, addrB) {
    if (!addrA || !addrB) return true;
    if (addrA.raw && addrB.raw && addrA.raw === addrB.raw) return true;
    if (addrA.postalCode && addrB.postalCode && addrA.postalCode === addrB.postalCode) return true;

    const cityA = (addrA.city || '').toLowerCase();
    const cityB = (addrB.city || '').toLowerCase();
    if (cityA && cityB && cityA !== '?' && cityA === cityB) {
      // Within a large city, also verify street similarity if both have streets
      const sbA = (addrA.streetBase || '').toLowerCase();
      const sbB = (addrB.streetBase || '').toLowerCase();
      if (!sbA || !sbB) return true;
      if (sbA === sbB) return true;
      // Nearby corner streets inside the same city/district if gap was small
      return Boolean(addrA.postalCode && addrB.postalCode && addrA.postalCode === addrB.postalCode);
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
    }

    const totalElapsedMs = Math.max(totalDriveMs, last.toMs - first.fromMs);
    const stopMs = Math.max(0, totalElapsedMs - totalDriveMs);
    const reliableFuel = hasAnyFuel && fuelCoveredDist > 0 && missingFuelDist <= fuelCoveredDist;
    const weightedFuel = reliableFuel ? (totalLiters / fuelCoveredDist) * 100 : NaN;
    const mins = totalDriveMs / 60000;
    const avgSpd = mins > 0 && totalDist > 0 ? (totalDist / mins) * 60 : 0;

    return {
      id: `${first.fromMs}_${last.toMs}_stitched_${segments.length}`,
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
      hasFuel: reliableFuel,
      fuelLiters: reliableFuel ? totalLiters : NaN,
      isEvZero: reliableFuel && allEvZero && totalLiters === 0 && missingFuelDist === 0,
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
