(function (root) {
  'use strict';

  const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});

  function svgIco(paths, cls) {
    const c = cls ? `ico ${cls}` : 'ico';
    return `<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  }

  const ICONS = {
    sun: svgIco('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'),
    snowflake: svgIco('<line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/><path d="m20 16-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4"/>'),
    route: svgIco('<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>'),
    calendar: svgIco('<rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>'),
    flame: svgIco('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'),
    zap: svgIco('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'),
    leaf: svgIco('<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>'),
    fuel: svgIco('<line x1="3" y1="22" x2="15" y2="22"/><line x1="4" y1="9" x2="14" y2="9"/><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"/>'),
    gauge: svgIco('<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>'),
    pin: svgIco('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>', 'ico-sm'),
    map: svgIco('<polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/>', 'ico-sm')
  };

  function fuelColor(fuel) {
    if (fuel === null || fuel === undefined || Number.isNaN(fuel) || fuel <= 0) return 'var(--mu)';
    if (fuel < 5.5) return 'var(--grn)';
    if (fuel <= 8.0) return 'var(--ylw)';
    return 'var(--red)';
  }

  function formatFuelCell(trip, units) {
    if (!trip.hasFuel) return '<span style="color:var(--mu)">–</span>';
    if (trip.fuel === 0) return '<span style="color:var(--mu)">0.00</span>';
    const u = units || (NS.utils && NS.utils.getUnits ? NS.utils.getUnits() : { fuelUnit: 'l100' });
    const col = fuelColor(trip.fuel);
    const val = NS.utils && NS.utils.convertFuelEconNum
      ? NS.utils.convertFuelEconNum(trip.fuel, u.fuelUnit === 'l100' ? 2 : 1, u.fuelUnit)
      : trip.fuel.toFixed(2);
    return `<span style="color:${col};font-weight:600">${val}</span>`;
  }

  function renderBarList(el, rows, color, maxOverride) {
    const { escapeHtml } = NS.utils;
    if (!el) return;
    if (!rows.length) {
      el.innerHTML = `<div class="empty-state">${escapeHtml(NS.i18n.t('noMatches'))}</div>`;
      return;
    }
    const maxVal = maxOverride || Math.max(1, ...rows.map(r => r.value));
    el.innerHTML = rows.map(r => {
      const pct = Math.max(0, Math.min(100, (r.value / maxVal) * 100));
      const c = r.color || color || 'var(--accent)';
      return `<div>
        <div class="brow">
          <div class="blbl" title="${escapeHtml(r.label)}">${escapeHtml(r.label)}</div>
          <div class="bval">${escapeHtml(r.displayValue)}</div>
        </div>
        <div class="btrk"><div class="bfil" style="width:${pct.toFixed(1)}%;background:${c}"></div></div>
      </div>`;
    }).join('');
  }

  let hintsEnabled = true;

  function setHintsEnabled(enabled) {
    hintsEnabled = enabled !== false;
    if (!hintsEnabled) hideTT();
  }

  function getHintsEnabled() {
    return hintsEnabled;
  }

  function getHintTarget(el) {
    if (!el || !el.closest) return null;
    const chartTarget = el.closest('[data-tt-title]');
    if (chartTarget) return { type: 'chart', el: chartTarget };
    if (!hintsEnabled) return null;
    const hintTarget = el.closest('[data-hint-key]');
    if (hintTarget) return { type: 'hint', el: hintTarget };
    return null;
  }

  function bindTooltips(rootEl) {
    if (!rootEl || rootEl.dataset.ttBound) return;
    rootEl.dataset.ttBound = '1';

    rootEl.addEventListener('mouseover', (e) => {
      const hit = getHintTarget(e.target);
      if (!hit) return;
      if (hit.type === 'chart') {
        showTT(e, hit.el.dataset.ttTitle, hit.el.dataset.ttVal || '', hit.el.dataset.ttSub || '', false);
      } else {
        const lang = NS.i18n ? NS.i18n.getLang() : 'pl';
        const hints = NS.i18n && NS.i18n.DICT && NS.i18n.DICT[lang] && NS.i18n.DICT[lang].hints;
        const item = hints && hints[hit.el.dataset.hintKey];
        if (!item) return;
        showTT(e, item.title, '', item.desc, true);
      }
    });
    rootEl.addEventListener('mousemove', (e) => {
      const hit = getHintTarget(e.target);
      if (!hit) {
        hideTT();
        return;
      }
      moveTT(e);
    });
    rootEl.addEventListener('mouseout', (e) => {
      const hit = getHintTarget(e.target);
      if (hit && !hit.el.contains(e.relatedTarget)) {
        hideTT();
      }
    });
    rootEl.addEventListener('mousedown', () => hideTT());

    // Touch-friendly tooltip inspection for charts on mobile
    rootEl.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      const chartTarget = e.target && e.target.closest ? e.target.closest('[data-tt-title]') : null;
      if (!chartTarget) {
        hideTT();
        return;
      }
      showTT(e, chartTarget.dataset.ttTitle, chartTarget.dataset.ttVal || '', chartTarget.dataset.ttSub || '', false);
      clearTimeout(rootEl._touchTtTimer);
      rootEl._touchTtTimer = setTimeout(hideTT, 3200);
    }, { passive: true });
  }

  function showTT(e, title, val, sub, isHint) {
    const tt = document.getElementById('chart-tooltip');
    if (!tt) return;
    const valEl = document.getElementById('tt-val');
    document.getElementById('tt-title').textContent = title || '';
    if (valEl) {
      valEl.textContent = val || '';
      valEl.style.display = val ? '' : 'none';
    }
    document.getElementById('tt-sub').textContent = sub || '';
    tt.classList.toggle('hint-mode', !!isHint);
    tt.classList.add('show');
    moveTT(e);
  }

  function moveTT(e) {
    const tt = document.getElementById('chart-tooltip');
    if (!tt) return;
    const pad = 14;
    const tw = tt.offsetWidth;
    const th = tt.offsetHeight;
    let x = (e.clientX || 0) + pad;
    let y = (e.clientY || 0) - th / 2;
    if (x + tw > window.innerWidth - 8) x = (e.clientX || 0) - tw - pad;
    if (x < 8) x = 8;
    if (y < 8) y = 8;
    if (y + th > window.innerHeight - 8) y = window.innerHeight - th - 8;
    tt.style.left = x + 'px';
    tt.style.top = y + 'px';
  }

  function hideTT() {
    const tt = document.getElementById('chart-tooltip');
    if (tt) tt.classList.remove('show');
  }

  function showToast(icon, msg, duration) {
    const el = document.getElementById('toast');
    if (!el) return;
    const icoEl = document.getElementById('toast-icon');
    if (ICONS[icon]) icoEl.innerHTML = ICONS[icon];
    else icoEl.textContent = icon || '';
    document.getElementById('toast-msg').textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), duration || 3000);
  }

  NS.ui = {
    ICONS,
    fuelColor,
    formatFuelCell,
    renderBarList,
    bindTooltips,
    setHintsEnabled,
    getHintsEnabled,
    showTT,
    moveTT,
    hideTT,
    showToast
  };
})(typeof window !== 'undefined' ? window : globalThis);
