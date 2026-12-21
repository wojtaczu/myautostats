(function (root) {
  'use strict';

  const NS = (root.Roadlytics = root.Roadlytics || {});

  function parseNum(s) {
    if (s === undefined || s === null) return NaN;
    const raw = String(s).trim().replace(/^["']|["']$/g, '').replace(/[\s\u00A0]/g, '');
    if (!raw || raw === '-' || raw === '—') return NaN;
    const n = parseFloat(raw.replace(',', '.'));
    return Number.isFinite(n) ? n : NaN;
  }

  function countDecimals(s) {
    if (s === undefined || s === null) return -1;
    const raw = String(s).trim().replace(/^["']|["']$/g, '').replace(/[\s\u00A0]/g, '');
    if (!raw || raw === '-' || raw === '—') return -1;
    const normalized = raw.replace(',', '.');
    const dot = normalized.indexOf('.');
    return dot >= 0 ? normalized.length - dot - 1 : 0;
  }

  function parseDate(s) {
    if (!s) return null;
    const str = String(s).trim().replace(/^["']|["']$/g, '');
    if (!str) return null;

    let m = str.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +(m[6] || 0));

    m = str.match(/^(\d{1,2})-(\d{1,2})-(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +(m[6] || 0));

    m = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +(m[6] || 0));

    m = str.match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?\s*$/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0));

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
      .replace(/,?\s*(Polska|Poland)$/i, '')
      .replace(/\s+/g, ' ')
      .trim();

    const parts = cleaned.split(',').map(p => p.trim()).filter(Boolean);
    let street = '';
    let postalCode = '';
    let city = '';

    for (const part of parts) {
      const pureZip = part.match(/^(\d{2}-\d{3})$/);
      if (pureZip) {
        postalCode = pureZip[1];
        continue;
      }
      const zipCity = part.match(/^(\d{2}-\d{3})\s+(.+)$/);
      if (zipCity) {
        postalCode = zipCity[1];
        city = zipCity[2].trim();
        continue;
      }
      if (!street && parts[0] === part && !/^\d{2}-\d{3}$/.test(part)) {
        street = part;
      } else if (!city) {
        city = part;
      }
    }

    // Handle "05-334, Dąbrówka" where postal code was separate and street wasn't provided
    if (!street && !city && parts.length) {
      city = parts[0];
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
    escapeHtml
  };
})(typeof window !== 'undefined' ? window : globalThis);
