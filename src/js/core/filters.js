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
      dateFrom: '',     // YYYY-MM-DD
      dateTo: '',       // YYYY-MM-DD
      search: '',       // free-text query or selected suggestion label
      searchMatch: null, // optional { kind, norm, label } locked when user picks a suggestion
      distBucket: 'all', // 'all' | 'lt5' | '5_20' | '20_50' | 'gt50'
      fuelTier: 'all',  // 'all' | 'eco' | 'mid' | 'high'
      hideShortMoves: false, // hide parking/shunting moves < 0.5 km
      years: null,      // Set<number> | null (null = all)
      months: null,     // Set<number> | null (null = all)
      dows: null        // Set<number> | null (null = all)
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
      // Increment once per trip regardless of both directions hitting same norm label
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
