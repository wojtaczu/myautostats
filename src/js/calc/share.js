(function () {
  'use strict';

  var box = document.querySelector('.calc-box[data-calc]');
  if (!box) return;

  var calcId = box.getAttribute('data-calc') || 'calculator';
  var lang = box.getAttribute('data-lang') || (document.documentElement.lang || 'pl');
  var isPl = lang === 'pl';
  var trackTimer = null;

  function track(name, extra) {
    try {
      if (Array.isArray(window.dataLayer)) {
        var payload = { event: name, calc: calcId, lang: lang };
        if (extra) {
          for (var k in extra) {
            if (Object.prototype.hasOwnProperty.call(extra, k)) payload[k] = extra[k];
          }
        }
        window.dataLayer.push(payload);
      }
    } catch (_) {}
  }

  function getControls() {
    var map = [];
    var seen = {};
    var nodes = box.querySelectorAll('[data-in], [data-conv="l100"], [data-trip], [data-tco]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var key =
        el.getAttribute('data-in') ||
        el.getAttribute('data-conv') ||
        el.getAttribute('data-trip') ||
        el.getAttribute('data-tco');
      if (!key || seen[key]) continue;
      seen[key] = true;
      map.push({ key: key, el: el });
    }
    return map;
  }

  var controls = getControls();
  var defaults = {};
  controls.forEach(function (c) {
    defaults[c.key] = c.el.type === 'checkbox' ? (c.el.checked ? '1' : '0') : String(c.el.value);
  });

  function clampNumber(el, rawVal) {
    var num = parseFloat(String(rawVal).replace(',', '.'));
    if (!Number.isFinite(num)) return null;
    if (el.min !== '' && el.min !== undefined) {
      var mn = parseFloat(el.min);
      if (Number.isFinite(mn) && num < mn) num = mn;
    }
    if (el.max !== '' && el.max !== undefined) {
      var mx = parseFloat(el.max);
      if (Number.isFinite(mx) && num > mx) num = mx;
    }
    return String(num);
  }

  function readActiveTcoPreset() {
    var active = box.querySelector('[data-tco-preset].is-active');
    return active ? active.getAttribute('data-tco-preset') : '';
  }

  function buildShareParams(includeUtm) {
    var params = new URLSearchParams();
    if (calcId === 'tco-5yr') {
      var p = readActiveTcoPreset();
      if (p) params.set('preset', p);
    }
    controls.forEach(function (c) {
      var val = c.el.type === 'checkbox' ? (c.el.checked ? '1' : '0') : String(c.el.value);
      params.set(c.key, val);
    });
    if (includeUtm) {
      params.set('utm_source', 'calc_share');
      params.set('utm_medium', 'referral');
    }
    return params;
  }

  function buildShareUrl(includeUtm) {
    var base = window.location.origin + window.location.pathname;
    var qs = buildShareParams(includeUtm).toString();
    return qs ? (base + '?' + qs) : base;
  }

  function hasCustomValues() {
    if (calcId === 'tco-5yr' && readActiveTcoPreset() === 'used') return true;
    for (var i = 0; i < controls.length; i++) {
      var c = controls[i];
      var cur = c.el.type === 'checkbox' ? (c.el.checked ? '1' : '0') : String(c.el.value);
      if (cur !== defaults[c.key]) return true;
    }
    return false;
  }

  // Hydrate state from URLSearchParams on load
  var hydrated = false;
  try {
    var incoming = new URLSearchParams(window.location.search);
    if (calcId === 'tco-5yr' && incoming.has('preset')) {
      var wantPreset = incoming.get('preset');
      if (wantPreset === 'used' || wantPreset === 'compact') {
        var presetBtn = box.querySelector('[data-tco-preset="' + wantPreset + '"]');
        if (presetBtn) {
          presetBtn.click();
          hydrated = true;
        }
      }
    }
    controls.forEach(function (c) {
      if (!incoming.has(c.key)) return;
      var raw = incoming.get(c.key);
      var el = c.el;
      if (el.type === 'checkbox') {
        el.checked = raw === '1' || raw === 'true';
        el.dispatchEvent(new Event('change', { bubbles: true }));
        hydrated = true;
      } else if (el.tagName === 'SELECT') {
        for (var j = 0; j < el.options.length; j++) {
          if (el.options[j].value === raw) {
            el.value = raw;
            el.dispatchEvent(new Event('change', { bubbles: true }));
            hydrated = true;
            break;
          }
        }
      } else {
        var clamped = clampNumber(el, raw);
        if (clamped !== null) {
          el.value = clamped;
          el.dispatchEvent(new Event('input', { bubbles: true }));
          el.dispatchEvent(new Event('change', { bubbles: true }));
          hydrated = true;
        }
      }
    });
  } catch (_) {}

  // Build crisp share bar UI
  var bar = document.createElement('div');
  bar.className = 'calc-share-bar';

  var btnCopy = document.createElement('button');
  btnCopy.type = 'button';
  btnCopy.className = 'calc-share-btn calc-share-btn--primary';
  btnCopy.textContent = isPl ? 'Kopiuj link z wynikiem' : 'Copy result link';

  var btnPng = document.createElement('button');
  btnPng.type = 'button';
  btnPng.className = 'calc-share-btn';
  btnPng.textContent = isPl ? 'Pobierz kartę PNG' : 'Download PNG card';

  var btnReset = document.createElement('button');
  btnReset.type = 'button';
  btnReset.className = 'calc-share-btn calc-share-btn--ghost';
  btnReset.textContent = isPl ? 'Resetuj' : 'Reset';
  btnReset.style.display = (hydrated || hasCustomValues()) ? 'inline-flex' : 'none';

  var statusEl = document.createElement('span');
  statusEl.className = 'calc-share-status';
  statusEl.setAttribute('role', 'status');
  statusEl.setAttribute('aria-live', 'polite');

  bar.appendChild(btnCopy);
  bar.appendChild(btnPng);
  bar.appendChild(btnReset);
  bar.appendChild(statusEl);
  box.appendChild(bar);

  function setStatus(msg) {
    statusEl.textContent = msg;
    setTimeout(function () {
      if (statusEl.textContent === msg) statusEl.textContent = '';
    }, 2800);
  }

  function syncAddressBar() {
    btnReset.style.display = hasCustomValues() ? 'inline-flex' : 'none';
    if (!window.history || typeof window.history.replaceState !== 'function') return;
    try {
      var nextUrl = hasCustomValues() ? buildShareUrl(false) : (window.location.origin + window.location.pathname);
      window.history.replaceState(null, '', nextUrl);
    } catch (_) {}
  }

  controls.forEach(function (c) {
    var evName = c.el.tagName === 'SELECT' || c.el.type === 'checkbox' ? 'change' : 'input';
    c.el.addEventListener(evName, function () {
      if (trackTimer) clearTimeout(trackTimer);
      trackTimer = setTimeout(syncAddressBar, 250);
    });
  });

  if (calcId === 'tco-5yr') {
    box.querySelectorAll('[data-tco-preset]').forEach(function (b) {
      b.addEventListener('click', function () {
        setTimeout(syncAddressBar, 60);
      });
    });
  }

  function copyText(txt, done) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(txt).then(function () { done(true); }).catch(function () { fallbackCopy(txt, done); });
    } else {
      fallbackCopy(txt, done);
    }
  }

  function fallbackCopy(txt, done) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      done(Boolean(ok));
    } catch (_) {
      done(false);
    }
  }

  btnCopy.addEventListener('click', function () {
    var shareUrl = buildShareUrl(true);
    copyText(shareUrl, function (ok) {
      if (ok) {
        setStatus(isPl ? 'Skopiowano link do schowka' : 'Link copied to clipboard');
      } else {
        setStatus(isPl ? 'Skopiuj adres z paska przeglądarki' : 'Copy the URL from your address bar');
      }
      track('calc_share_link', { method: 'link' });
    });
  });

  btnReset.addEventListener('click', function () {
    if (calcId === 'tco-5yr') {
      var defPreset = box.querySelector('[data-tco-preset="compact"]');
      if (defPreset) defPreset.click();
    }
    controls.forEach(function (c) {
      var el = c.el;
      if (el.type === 'checkbox') {
        el.checked = defaults[c.key] === '1';
        el.dispatchEvent(new Event('change', { bubbles: true }));
      } else if (el.tagName === 'SELECT') {
        el.value = defaults[c.key];
        el.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        el.value = defaults[c.key];
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
    if (window.history && typeof window.history.replaceState === 'function') {
      try {
        window.history.replaceState(null, '', window.location.origin + window.location.pathname);
      } catch (_) {}
    }
    btnReset.style.display = 'none';
    setStatus(isPl ? 'Przywrócono domyślne' : 'Defaults restored');
  });

  // Canvas PNG Summary Card (1200x630, exact MyAutoStats design language)
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function truncate(ctx, text, maxW) {
    var s = String(text || '').replace(/\s+/g, ' ').trim();
    if (ctx.measureText(s).width <= maxW) return s;
    while (s.length > 4 && ctx.measureText(s + '…').width > maxW) s = s.slice(0, -1);
    return s.trim() + '…';
  }

  function collectInputsSummary() {
    var parts = [];
    box.querySelectorAll('.calc-field-top').forEach(function (row) {
      var spans = row.querySelectorAll('span');
      if (spans.length >= 2) {
        var lbl = spans[0].textContent.trim();
        var val = spans[spans.length - 1].textContent.trim();
        if (lbl && val) parts.push(lbl + ': ' + val);
      }
    });
    if (!parts.length && calcId === 'unit-trip-cost') {
      var l100 = box.querySelector('[data-conv="l100"]');
      var dist = box.querySelector('[data-trip="dist"]');
      var du = box.querySelector('[data-trip="dist-unit"]');
      var pr = box.querySelector('[data-trip="price"]');
      var cur = box.querySelector('[data-trip="currency"]');
      if (l100) parts.push(l100.value + ' l/100km');
      if (dist && du) parts.push(dist.value + ' ' + du.value);
      if (pr && cur) parts.push(pr.value + ' ' + cur.value);
    }
    return parts.slice(0, 5).join('  ·  ');
  }

  function downloadPngCard() {
    var W = 1200;
    var H = 630;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var sans = '"IBM Plex Sans", system-ui, -apple-system, sans-serif';
    var mono = '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace';

    ctx.fillStyle = '#EAE8E1';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#EFEDE6';
    roundRect(ctx, 32, 32, W - 64, H - 64, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(28,25,23,0.18)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Top bar
    ctx.fillStyle = '#C84B28';
    roundRect(ctx, 76, 72, 42, 4, 2);
    ctx.fill();
    ctx.font = '700 14px ' + mono;
    ctx.fillStyle = '#C84B28';
    ctx.fillText(isPl ? 'MYAUTOSTATS · KALKULATOR' : 'MYAUTOSTATS · CALCULATOR', 132, 79);

    ctx.font = '500 13px ' + mono;
    ctx.fillStyle = '#78716C';
    ctx.textAlign = 'right';
    var today = new Date().toISOString().slice(0, 10);
    ctx.fillText(today, W - 76, 79);
    ctx.textAlign = 'left';

    // Title
    var h1 = document.querySelector('.art-h1');
    var titleEl = box.querySelector('.calc-title');
    var titleTxt = (titleEl && titleEl.textContent) || (h1 && h1.textContent) || 'MyAutoStats Calculator';
    ctx.font = '700 32px ' + sans;
    ctx.fillStyle = '#1C1917';
    ctx.fillText(truncate(ctx, titleTxt, W - 152), 76, 134);

    // Inputs summary subtitle
    var subTxt = collectInputsSummary();
    if (subTxt) {
      ctx.font = '500 15px ' + mono;
      ctx.fillStyle = '#57534E';
      ctx.fillText(truncate(ctx, subTxt, W - 152), 76, 168);
    }

    var resCards = box.querySelectorAll('.calc-res-card');
    var tcoRows = box.querySelectorAll('.tco-bar-row');

    if (tcoRows.length >= 3) {
      var y = 212;
      var maxRows = Math.min(5, tcoRows.length);
      for (var r = 0; r < maxRows; r++) {
        var row = tcoRows[r];
        var nameStrong = row.querySelector('.tco-bar-head strong');
        var valEl = row.querySelector('.tco-bar-val');
        var fillEl = row.querySelector('.tco-bar-fill');
        var col = (fillEl && fillEl.style.backgroundColor) || '#C84B28';
        var pctW = (fillEl && parseFloat(fillEl.style.width)) || 50;

        ctx.font = '700 17px ' + sans;
        ctx.fillStyle = r === 0 ? '#5F6E2A' : '#1C1917';
        ctx.fillText(nameStrong ? nameStrong.textContent.trim() : '', 76, y + 18);

        ctx.font = '700 17px ' + mono;
        ctx.textAlign = 'right';
        ctx.fillText(valEl ? valEl.textContent.replace(/\s+/g, ' ').trim() : '', W - 76, y + 18);
        ctx.textAlign = 'left';

        ctx.fillStyle = 'rgba(28,25,23,0.08)';
        roundRect(ctx, 76, y + 28, W - 152, 16, 8);
        ctx.fill();

        ctx.fillStyle = col;
        roundRect(ctx, 76, y + 28, Math.max(24, ((W - 152) * pctW) / 100), 16, 8);
        ctx.fill();
        y += 58;
      }
    } else if (resCards.length > 0) {
      var n = Math.min(3, resCards.length);
      var gap = 24;
      var cardW = (W - 152 - gap * (n - 1)) / n;
      var accents = ['#5F6E2A', '#C84B28', '#9A6B16'];
      for (var i = 0; i < n; i++) {
        var rc = resCards[i];
        var cx = 76 + i * (cardW + gap);
        var cy = 224;
        var ch = 200;
        ctx.fillStyle = '#F6F4EE';
        roundRect(ctx, cx, cy, cardW, ch, 14);
        ctx.fill();
        ctx.strokeStyle = 'rgba(28,25,23,0.14)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = accents[i % accents.length];
        roundRect(ctx, cx, cy, cardW, 5, 2.5);
        ctx.fill();

        var lbl = rc.querySelector('.calc-res-lbl');
        var val = rc.querySelector('.calc-res-val');
        var sub = rc.querySelector('.calc-res-sub');

        ctx.font = '600 13px ' + mono;
        ctx.fillStyle = '#57534E';
        ctx.fillText(truncate(ctx, lbl ? lbl.textContent.toUpperCase() : '', cardW - 44), cx + 22, cy + 40);

        ctx.font = '700 34px ' + mono;
        ctx.fillStyle = accents[i % accents.length];
        ctx.fillText(truncate(ctx, val ? val.textContent : '', cardW - 44), cx + 22, cy + 110);

        ctx.font = '400 14px ' + sans;
        ctx.fillStyle = '#57534E';
        ctx.fillText(truncate(ctx, sub ? sub.textContent : '', cardW - 44), cx + 22, cy + 162);
      }
    }

    // Verdict strip
    var verdictEl = box.querySelector('.calc-verdict');
    if (verdictEl && verdictEl.textContent.trim()) {
      ctx.fillStyle = '#F6F4EE';
      roundRect(ctx, 76, 456, W - 152, 54, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(28,25,23,0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.font = '600 16px ' + sans;
      ctx.fillStyle = '#1C1917';
      ctx.fillText(truncate(ctx, verdictEl.textContent, W - 192), 96, 489);
    }

    // Footer
    ctx.strokeStyle = 'rgba(28,25,23,0.12)';
    ctx.beginPath();
    ctx.moveTo(76, 542);
    ctx.lineTo(W - 76, 542);
    ctx.stroke();

    ctx.font = '600 14px ' + sans;
    ctx.fillStyle = '#57534E';
    ctx.fillText(isPl ? 'Szacunkowa kalkulacja w przeglądarce · bez wysyłki danych' : 'Editable browser estimate · zero data uploaded', 76, 572);

    ctx.font = '700 17px ' + mono;
    ctx.fillStyle = '#C84B28';
    ctx.textAlign = 'right';
    ctx.fillText('myautostats.com', W - 76, 572);

    var fname = 'myautostats-' + calcId + '-' + lang + '.png';
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob(function (blob) {
        if (!blob) return;
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        setTimeout(function () {
          URL.revokeObjectURL(a.href);
          document.body.removeChild(a);
        }, 300);
      }, 'image/png');
    } else {
      var a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = fname;
      a.click();
    }
    setStatus(isPl ? 'Pobrano kartę PNG' : 'PNG card downloaded');
    track('calc_share_link', { method: 'png' });
  }

  btnPng.addEventListener('click', downloadPngCard);
})();
