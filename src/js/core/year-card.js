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
      nightOwlPct: 20,          // % of trips starting 22:00–04:59
      nightStartHour: 22,
      nightEndHour: 4,
      weekendKmPct: 45,         // % of km on Sat/Sun
      earlyBirdPct: 25,         // % of trips starting 05:00–07:59
      earlyStartHour: 5,
      earlyEndHour: 7,
      urbanMedianKm: 5,         // median trip dist < 5 km
      urbanShortDistKm: 10,     // trips < 10 km
      urbanShortKmPct: 15,      // >= 15% of total km
      highwayLongDistKm: 50,    // trips >= 50 km
      highwayLongKmPct: 75,     // >= 75% of total km
      highwayWeightedSpeed: 60  // OR weighted speed >= 60 km/h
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
      // 12 inclusive calendar months ending at maxTime's month
      const start = new Date(maxTime.getFullYear(), maxTime.getMonth() - 11, 1, 0, 0, 0, 0);
      const startMs = start.getTime();
      const endMs = maxTime.getTime();
      return base.filter(t => t.fromMs >= startMs && t.fromMs <= endMs);
    }

    // Default: latest calendar year in base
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
    // Single-part city name without street/number (e.g. "Zakopane, Polska")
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

    // Qualify months & skip incomplete edge months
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
        // Ties: earlier month wins (strict < and >)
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

    // Dynamic title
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

    // Default 'wrapped': dynamic archetype-driven Neon Telemetry palette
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

  /* ── LAYOUT 1 (DEFAULT): APEX CHRONOGRAPH 360° + F1 TELEMETRY STRIP ── */
  function drawLayoutTelemetry(ctx, data, theme, L, sans, mono, opts) {
    const W = YEAR_CARD_CONFIG.canvasWidth;
    const H = YEAR_CARD_CONFIG.canvasHeight;
    const M = 48;
    const innerW = W - M * 2;
    const isEn = L.isEn;
    const stripMetric = (opts && opts.stripMetric === 'km') ? 'km' : 'liters';
    const pal = getChronoPalette(theme, data.archetype && data.archetype.id);

    // 1. Cockpit background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, W * 0.45, H);
    bgGrad.addColorStop(0, pal.bg1);
    bgGrad.addColorStop(0.55, pal.bg2);
    bgGrad.addColorStop(1, pal.bg3);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Radial ambient glows (dial aura + corner accent)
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

    // Precision cockpit grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let gx = 48; gx < W; gx += 48) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
    }
    for (let gy = 48; gy < H; gy += 48) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }

    // Subtle outer collector frame
    drawRoundRect(ctx, 22, 22, W - 44, H - 44, 26, null, pal.panelBrd, 1.5);

    // 2. Top Header Bar: [re:auto] + range + prominent myautostats.com domain pill (left) | Archetype pill (right)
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

    // Prominent top-left myautostats.com domain badge (safe from Stories/IG bottom overlays)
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

    // Right Archetype Status Pill with glowing LED dot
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

    // 3. CENTERPIECE: 360° APEX CHRONOGRAPH DIAL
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

    // 60 Precision Chronograph Bezel Ticks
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

    // Outer subtle guide ring
    ctx.beginPath();
    ctx.arc(cx, cy, spokeMaxR, 0, Math.PI * 2);
    ctx.strokeStyle = pal.ringSub;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Compute monthly spokes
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

      // Dashed Weighted Average Orbit Ring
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

      // Translucent Radar Web Polygon connecting all tips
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

      // Radial Spokes + Month Labels around bezel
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

        // Crisp tip node dot
        ctx.beginPath();
        ctx.arc(pt.x2, pt.y2, (m.isBest || m.isWorst) ? 6.5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = pal.isLight ? '#FFFFFF' : '#FFFFFF';
        ctx.fill();
        if (pal.isLight) {
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Clean Month label around outer bezel
        ctx.font = `${(m.isBest || m.isWorst) ? 700 : 600} 18px ${mono}`;
        ctx.fillStyle = (m.isBest || m.isWorst) ? col : pal.mu;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(m.label, pt.lx, pt.ly);
      });
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
    }

    // Center Hub: Earth Orbit Glowing Ring + Glass Instrument Face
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

    // Hub glass face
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

    // Hub Typography: TOTAL DIST + Weighted Fuel | Total Burned Volume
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
      // Dual hub readout: Weighted Fuel (left) | Total Volume (right)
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

    // 4 Flanking Cockpit HUD Corner Callouts (spacious corners outside the circular bezel)
    // Top-Left HUD: Burned Fuel & Tanks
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

    // Bottom-Left HUD: Earth Circumference & Drive Time
    ctx.font = `600 15px ${mono}`;
    ctx.fillStyle = pal.mu;
    ctx.fillText(isEn ? 'EARTH CIRCUMFERENCE' : 'OBWÓD ZIEMI', M, 608);
    yearCardDrawTextFit(ctx, earthValTxt, M, 646, 200, {
      weight: 800, maxSize: 34, minSize: 22, family: mono, color: pal.c3
    });
    yearCardDrawTextFit(ctx, L.driveStr, M, 674, 220, {
      weight: 600, maxSize: 16, minSize: 14, family: mono, color: pal.tx2
    });

    // Top-Right HUD: Season Range (Best – Worst)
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

    // Bottom-Right HUD: Trips & Streak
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

    // 4. F1 12-MONTH PRECISION TELEMETRY STRIP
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
        // Row 1: Month short name
        ctx.font = `700 ${compactCols ? 15 : 18}px ${mono}`;
        ctx.fillStyle = (m.isBest || m.isWorst) ? valCol : pal.mu;
        ctx.fillText(m.label, colCx, stY + 78);

        // Row 2: Fuel economy
        ctx.font = `800 ${compactCols ? 21 : 25}px ${mono}`;
        ctx.fillStyle = valCol;
        ctx.fillText(L.fmtFuel(m.weightedFuel), colCx, stY + 112);

        // Row 3: Burned volume or Distance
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

    // 5. 3 COCKPIT BENTO RECORD CARDS (Glowing Top Accent Bar)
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

      // Glowing top accent stripe clipped inside rounded top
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

    // 6. WEEKDAY VS WEEKEND NEON SPLIT BAR + BEST/WORST SUMMARY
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

    // 7. FOOTER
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

  /* ── LAYOUT 2: LICZNIK / RISOGRAPH SWISS TICKET ── */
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

    // Header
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

    // Archetype stamp ribbon
    ctx.fillStyle = pal.c1;
    ctx.fillRect(M, 134, innerW, 60);
    yearCardDrawTextFit(ctx, `${isEn ? 'DRIVER PROFILE' : 'ARCHETYP'}:  ${data.archetype.label.toUpperCase()}`, M + 22, 173, innerW - 44, {
      weight: 700, maxSize: 26, minSize: 16, family: mono, color: '#FFFFFF'
    });

    // Odometer Hero Card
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

    // Row 2: Fuel + Time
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

    // Row 3: Best vs Worst Month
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

    // Row 4: 3-Column Records (Longest | Shortest | Eco) with city-only routes!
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

    // Row 5: Weekday vs Weekend Bar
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

    // Footer
    yearCardDrawTextFit(ctx, L.rangeNote, M, 1252, innerW, {
      weight: 500, maxSize: 18, minSize: 14, family: sans, color: pal.tx2
    });
    yearCardDrawTextFit(ctx, L.footBrand, M, 1286, innerW, {
      weight: 700, maxSize: 18, minSize: 14, family: mono, color: pal.mu
    });
  }

  /* ── LAYOUT 3: PLAKAT / BOLD COLOR-BLOCK POSTER ── */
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

    // Block 1: Hero Poster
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

    // Row 2: Asymmetric Fuel + Time blocks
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

    // Row 3: 3 Bold Solid Color Record Blocks (Longest | Shortest | Eco) with city routes!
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

    // Row 4: Best vs Worst Month (left) + Dominant Rhythm % (right)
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

    // Right: Dominant Rhythm %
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

    // Footer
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

    // 1. Subtle diagonal watermark across lower half (keeps the 360° chronograph hero crisp)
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

    // 2. Crisp rounded DEMO badge in bottom-right footer area (always legible even in small thumbnail)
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
