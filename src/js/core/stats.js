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

      // Monthly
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

      // Seasonal (Warm: Apr–Oct [3..9], Cold: Nov–Mar)
      const sea = (mo >= 3 && mo <= 9) ? seasonAcc.warm : seasonAcc.cold;
      sea.count++;
      sea.dist += t.dist;
      if (t.dist < 5) sea.shortCount++;
      if (validFuel) {
        sea.liters += t.fuelLiters;
        sea.fuelDist += fDist;
      }

      // Hour & DOW
      const hr = t.fromTime.getHours();
      const dw = t.fromTime.getDay();
      hours[hr].count++;
      hours[hr].dist += t.dist;
      dow[dw].count++;
      dow[dw].dist += t.dist;
      heatmap[dw][hr]++;

      // Day key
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

      // Length buckets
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

      // Speed buckets (now also tracking weighted fuel!)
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

      // Bidirectional corridors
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

    // Consistent min/max fuel & efficiency records (>= 5 km preferred)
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

    // Records (DST-safe consecutive calendar days)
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
