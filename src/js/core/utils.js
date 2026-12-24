(function (root) {
  'use strict';

  const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});
  root.Roadlytics = NS; // Legacy alias kept for backward compatibility

  function parseNum(s) {
    if (s === undefined || s === null) return NaN;
    const raw = String(s).trim().replace(/^["']|["']$/g, '').replace(/[\s\u00A0]/g, '');
    if (!raw || raw === '-' || raw === '—') return NaN;
    const lastComma = raw.lastIndexOf(',');
    const lastDot = raw.lastIndexOf('.');
    let normalized = raw;
    if (lastComma >= 0 && lastDot >= 0) {
      if (lastComma > lastDot) {
        // European format: 1.234,56 -> 1234.56
        normalized = raw.replace(/\./g, '').replace(',', '.');
      } else {
        // US/UK format: 1,234.56 -> 1234.56
        normalized = raw.replace(/,/g, '');
      }
    } else if (lastComma >= 0) {
      const commaCount = (raw.match(/,/g) || []).length;
      // Multiple commas mean thousands grouping (e.g. 1,000,000); single comma means decimal (e.g. 4,32)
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

    // Handle "05-334, Town" (separate postal code, no street) or "Town, 05-334, Country"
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

  // ── Units & Currency conversion engine (F1.3) ──
  const UNITS_STORAGE_KEY = 'myautostats_units';
  const KM_TO_MI = 0.621371192237334;
  const L_TO_GAL_UK = 0.219969248299088;
  const L_TO_GAL_US = 0.264172052358148;
  const L100_TO_MPG_UK = 282.4809363; // 100 * KM_TO_MI / L_TO_GAL_UK
  const L100_TO_MPG_US = 235.2145833; // 100 * KM_TO_MI / L_TO_GAL_US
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
