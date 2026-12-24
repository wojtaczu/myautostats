(function (root) {
  'use strict';

  const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});

  let lastReport = null;
  let lastAddrMode = 'exact';

  function renderFilesAndCompare(fileRecords, mergeSummary, options) {
    lastAddrMode = (options && options.addressMode) || 'exact';
    const isMasked = lastAddrMode === 'masked';
    const { formatDateFull, maskFileName, escapeHtml } = NS.utils;
    const { getLang } = NS.i18n;
    const lang = getLang();

    const filesListEl = document.getElementById('files-list');
    const summaryEl = document.getElementById('merge-summary-box');
    const selA = document.getElementById('cmp-select-a');
    const selB = document.getElementById('cmp-select-b');

    if (summaryEl && mergeSummary) {
      summaryEl.innerHTML = `
        <div class="compare-grid" style="margin:0">
          <div class="cmp-stat"><div class="cmp-stat-val">${mergeSummary.fileCount}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Wgrane pliki' : 'Loaded files'}</div></div>
          <div class="cmp-stat"><div class="cmp-stat-val">${mergeSummary.totalRawRows}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Wierszy łącznie' : 'Total CSV rows'}</div></div>
          <div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--grn)">${mergeSummary.uniqueCount}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Unikalnych jazd' : 'Unique trips'}</div></div>
          <div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--ylw)">${mergeSummary.duplicateCount}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Odfiltrowanych duplikatów' : 'Duplicates removed'}</div></div>
          <div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--blu)">${mergeSummary.precisionUpgrades}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Wyższa precyzja (2 dec.)' : 'Higher precision kept'}</div></div>
        </div>`;
    }

    if (filesListEl) {
      if (!fileRecords.length) {
        filesListEl.innerHTML = `<div class="empty-state">Brak plików</div>`;
      } else {
        const statsById = new Map((mergeSummary?.perFileStats || []).map(s => [s.id, s]));
        filesListEl.innerHTML = fileRecords.map(f => {
          const st = statsById.get(f.id);
          const spanStr = st && st.minMs
            ? `${formatDateFull(new Date(st.minMs), lang)} – ${formatDateFull(new Date(st.maxMs), lang)}`
            : '–';
          const contribStr = st
            ? `${st.rawCount} ${lang === 'pl' ? 'wierszy' : 'rows'} · +${st.newContributed} ${lang === 'pl' ? 'unikalnych' : 'unique'} · ${st.overlapCount} ${lang === 'pl' ? 'duplikatów z innymi' : 'overlapping'}`
            : '';
          const dispName = maskFileName(f.name, isMasked);
          return `<div class="file-row">
            <div>
              <div style="font-size:13px;font-weight:600">${escapeHtml(dispName)}</div>
              <div class="file-meta">${escapeHtml(spanStr)} · ${escapeHtml(contribStr)}</div>
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              <button class="tbtn ghost" data-file-id="${escapeHtml(f.id)}" data-onclick="MyAutoStats.app.removeFile(this.dataset.fileId)">✕ ${lang === 'pl' ? 'Usuń' : 'Remove'}</button>
            </div>
          </div>`;
        }).join('');
      }
    }

    if (selA && selB) {
      const prevA = selA.value;
      const prevB = selB.value;
      const optsHtml = fileRecords.map(f => `<option value="${escapeHtml(f.id)}">${escapeHtml(maskFileName(f.name, isMasked))} (${f.trips.length})</option>`).join('');
      selA.innerHTML = optsHtml;
      selB.innerHTML = optsHtml;
      if (fileRecords.length >= 2) {
        selA.value = fileRecords.some(f => f.id === prevA) ? prevA : fileRecords[0].id;
        selB.value = fileRecords.some(f => f.id === prevB && f.id !== selA.value) ? prevB : fileRecords[1].id;
      }
    }
    if (lastReport) renderComparisonReport(lastReport);

    const isEn = lang === 'en';
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setTxt('i-backup-title', isEn ? 'Local Backup & Portability (.json)' : 'Backup i przenośność lokalnej bazy (.json)');
    setTxt('i-backup-sub', isEn
      ? 'Export or restore everything stored in this browser (CSV files, refuel log, CSV mapper profiles, and settings) in one portable .json file. Zero server uploads.'
      : 'Eksportuj lub przywróć całą lokalną bazę (pliki CSV, dziennik tankowań, profile mappera i ustawienia) jednym plikiem .json. Zero wysyłki na serwer.');
    setTxt('i-backup-export-btn', isEn ? 'Download backup (.json)' : 'Pobierz backup (.json)');
    setTxt('i-backup-import-btn', isEn ? 'Restore from .json' : 'Przywróć z .json');
    const modeSel = document.getElementById('backup-restore-mode');
    if (modeSel && modeSel.options.length >= 2) {
      modeSel.options[0].textContent = isEn ? 'Replace local DB' : 'Zastąp lokalną bazę';
      modeSel.options[1].textContent = isEn ? 'Merge with current' : 'Połącz z obecną';
    }
    const statEl = document.getElementById('backup-summary-txt');
    if (statEl) {
      const refCount = options && typeof options.refuelsCount === 'number' ? options.refuelsCount : 0;
      const profCount = NS.csvMapper && typeof NS.csvMapper.getProfiles === 'function'
        ? Object.keys(NS.csvMapper.getProfiles() || {}).length
        : 0;
      statEl.textContent = isEn
        ? `Currently stored: ${fileRecords.length} CSV file${fileRecords.length === 1 ? '' : 's'} · ${refCount} refuel${refCount === 1 ? '' : 's'} · ${profCount} mapper profile${profCount === 1 ? '' : 's'}`
        : `W pamięci przeglądarki: ${fileRecords.length} CSV · ${refCount} tankowań · ${profCount} ${profCount === 1 ? 'profil' : 'profili'} mappera`;
    }
  }

  function formatVerdict(rep, lang, isMasked) {
    const { maskFileName, escapeHtml } = NS.utils;
    const a = `<strong>${escapeHtml(maskFileName(rep.nameA, isMasked))}</strong>`;
    const b = `<strong>${escapeHtml(maskFileName(rep.nameB, isMasked))}</strong>`;
    if (lang === 'en') {
      switch (rep.relation) {
        case 'identical_set':
          return `Both files contain the <strong>exact same set of ${rep.commonCount} trips</strong> (${rep.roundingDiffs.length} have rounding differences, ${rep.addressDiffs.length} have updated addresses).`;
        case 'a_subset_of_b':
          return `${b} contains <strong>100% of trips from ${a}</strong> (${rep.commonCount}/${rep.totalA}), plus <strong>${rep.onlyInB.length}</strong> additional trips.`;
        case 'b_subset_of_a':
          return `${a} contains <strong>100% of trips from ${b}</strong> (${rep.commonCount}/${rep.totalB}), plus <strong>${rep.onlyInA.length}</strong> additional trips.`;
        case 'disjoint':
          return `Files have <strong>0 overlapping trips</strong> — completely separate periods.`;
        default:
          return `Partial overlap: <strong>${rep.commonCount} common trips</strong> (${rep.coverageAtoB.toFixed(1)}% of ${a}, ${rep.coverageBtoA.toFixed(1)}% of ${b}). ${rep.onlyInA.length} trips unique to A, ${rep.onlyInB.length} unique to B.`;
      }
    }

    switch (rep.relation) {
      case 'identical_set':
        return `Oba pliki zawierają <strong>dokładnie ten sam zestaw ${rep.commonCount} przejazdów</strong> (w tym ${rep.roundingDiffs.length} z różnicą zaokrągleń i ${rep.addressDiffs.length} z odświeżonym adresem).`;
      case 'a_subset_of_b':
        return `${b} zawiera w sobie <strong>100% przejazdów z ${a}</strong> (${rep.commonCount}/${rep.totalA}) oraz dodatkowo <strong>${rep.onlyInB.length}</strong> nowych przejazdów.`;
      case 'b_subset_of_a':
        return `${a} zawiera w sobie <strong>100% przejazdów z ${b}</strong> (${rep.commonCount}/${rep.totalB}) oraz dodatkowo <strong>${rep.onlyInA.length}</strong> nowych przejazdów.`;
      case 'disjoint':
        return `Pliki są <strong>całkowicie rozłączne (0 wspólnych przejazdów)</strong> — obejmują różne okresy.`;
      default:
        return `Pliki częściowo się nakładają: <strong>${rep.commonCount} wspólnych przejazdów</strong> (${rep.coverageAtoB.toFixed(1)}% pliku ${a} i ${rep.coverageBtoA.toFixed(1)}% pliku ${b}). Unikalnych tylko w A: <strong>${rep.onlyInA.length}</strong>, tylko w B: <strong>${rep.onlyInB.length}</strong>.`;
    }
  }

  function renderComparisonReport(rep) {
    lastReport = rep;
    const out = document.getElementById('compare-result');
    if (!out || !rep) return;

    const { formatDateTime, placeLabel, escapeHtml } = NS.utils;
    const lang = NS.i18n.getLang();
    const u = NS.utils.getUnits();
    const dLbl = NS.utils.distUnitLabel(u.distUnit);
    const fShort = NS.utils.fuelUnitShort(u.fuelUnit);
    const fDec = u.fuelUnit === 'l100' ? 2 : 1;
    const isMasked = lastAddrMode === 'masked';

    const makeTripPreviewRows = (list, limit) => {
      if (!list.length) return `<tr><td colspan="5" class="empty-state">${lang === 'pl' ? 'Brak' : 'None'}</td></tr>`;
      return list.slice(0, limit).map(t => `<tr>
        <td style="font-family:var(--font-mono);font-size:11px;white-space:nowrap">${formatDateTime(t.fromTime, lang)}</td>
        <td><div class="raddr">${escapeHtml(placeLabel(t, 'from', lastAddrMode))}</div></td>
        <td><div class="raddr">${escapeHtml(placeLabel(t, 'to', lastAddrMode))}</div></td>
        <td style="text-align:right;font-family:var(--font-mono)">${NS.utils.convertDist(t.dist, u.distUnit).toFixed(2)} ${dLbl}</td>
        <td style="text-align:right;font-family:var(--font-mono)">${t.hasFuel ? NS.utils.convertFuelEconNum(t.fuel, fDec, u.fuelUnit) : '–'}</td>
      </tr>`).join('');
    };

    const makeDiffRows = (pairs, limit) => {
      if (!pairs.length) return `<tr><td colspan="4" class="empty-state">${lang === 'pl' ? 'Brak różnic' : 'No differences'}</td></tr>`;
      return pairs.slice(0, limit).map(p => `<tr>
        <td style="font-family:var(--font-mono);font-size:11px;white-space:nowrap">${formatDateTime(p.a.fromTime, lang)}</td>
        <td>
          <div>${escapeHtml(placeLabel(p.a, 'from', lastAddrMode))} → ${escapeHtml(placeLabel(p.a, 'to', lastAddrMode))}</div>
          ${!p.addrSame ? `<div style="color:var(--ylw);font-size:10px">vs: ${escapeHtml(placeLabel(p.b, 'from', lastAddrMode))} → ${escapeHtml(placeLabel(p.b, 'to', lastAddrMode))}</div>` : ''}
        </td>
        <td style="text-align:right;font-family:var(--font-mono)">${NS.utils.convertDist(p.a.dist, u.distUnit).toFixed(2)} ${dLbl} / ${p.a.hasFuel ? NS.utils.convertFuelEconNum(p.a.fuel, fDec, u.fuelUnit) : '–'}</td>
        <td style="text-align:right;font-family:var(--font-mono)">${NS.utils.convertDist(p.b.dist, u.distUnit).toFixed(2)} ${dLbl} / ${p.b.hasFuel ? NS.utils.convertFuelEconNum(p.b.fuel, fDec, u.fuelUnit) : '–'}</td>
      </tr>`).join('');
    };

    const diffsToShow = [...rep.valueConflicts, ...rep.roundingDiffs, ...rep.addressDiffs.filter(x => x.distDelta < 0.001)];

    out.innerHTML = `
      <div class="verdict-box">${formatVerdict(rep, lang, isMasked)}</div>
      <div class="compare-grid">
        <div class="cmp-stat"><div class="cmp-stat-val">${rep.commonCount}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Wspólnych jazd' : 'Common trips'}</div></div>
        <div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--blu)">${rep.onlyInA.length}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Tylko w pliku A' : 'Only in file A'}</div></div>
        <div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--grn)">${rep.onlyInB.length}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Tylko w pliku B' : 'Only in file B'}</div></div>
        <div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--ylw)">${rep.roundingDiffs.length}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Różnice zaokrągleń' : 'Rounding diffs'}</div></div>
        <div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--org)">${rep.addressDiffs.length}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Odświeżone nazwy adresów' : 'Address text updates'}</div></div>
        <div class="cmp-stat"><div class="cmp-stat-val" style="color:var(--red)">${rep.valueConflicts.length}</div><div class="cmp-stat-lbl">${lang === 'pl' ? 'Istotne konflikty' : 'Value conflicts'}</div></div>
      </div>

      <div class="g2" style="margin-top:14px">
        <div class="card">
          <div class="ctitle"><span class="ctitle-left">${lang === 'pl' ? 'Unikalne tylko w A' : 'Only in A'} (${rep.onlyInA.length})</span></div>
          <div class="rtbl-wrap"><table class="rtbl">
            <thead><tr><th>Data</th><th>Z</th><th>Do</th><th style="text-align:right">${dLbl}</th><th style="text-align:right">${fShort}</th></tr></thead>
            <tbody>${makeTripPreviewRows(rep.onlyInA, 15)}</tbody>
          </table></div>
        </div>
        <div class="card">
          <div class="ctitle"><span class="ctitle-left">${lang === 'pl' ? 'Unikalne tylko w B' : 'Only in B'} (${rep.onlyInB.length})</span></div>
          <div class="rtbl-wrap"><table class="rtbl">
            <thead><tr><th>Data</th><th>Z</th><th>Do</th><th style="text-align:right">${dLbl}</th><th style="text-align:right">${fShort}</th></tr></thead>
            <tbody>${makeTripPreviewRows(rep.onlyInB, 15)}</tbody>
          </table></div>
        </div>
      </div>

      ${diffsToShow.length ? `
        <div class="card" style="margin-top:16px">
          <div class="ctitle"><span class="ctitle-left">${lang === 'pl' ? 'Przykłady wspólnych jazd z różnicą zaokrągleń / adresu' : 'Common trips with rounding or address differences'} (${diffsToShow.length})</span></div>
          <div class="rtbl-wrap"><table class="rtbl">
            <thead><tr><th>Data</th><th>Trasa (A vs B)</th><th style="text-align:right">Plik A (${dLbl} / ${fShort})</th><th style="text-align:right">Plik B (${dLbl} / ${fShort})</th></tr></thead>
            <tbody>${makeDiffRows(diffsToShow, 20)}</tbody>
          </table></div>
        </div>` : ''}
    `;
  }

  function runCompareFromSelects() {
    const idA = document.getElementById('cmp-select-a')?.value;
    const idB = document.getElementById('cmp-select-b')?.value;
    const files = NS.app.getFiles();
    const fA = files.find(f => f.id === idA);
    const fB = files.find(f => f.id === idB);
    if (!fA || !fB) return;
    if (fA.id === fB.id) {
      NS.ui.showToast('ℹ️', NS.i18n.getLang() === 'pl' ? 'Wybierz dwa różne pliki do porównania' : 'Pick two different files to compare');
      return;
    }
    const rep = NS.merge.compareFiles(fA.trips, fB.trips, fA.name, fB.name);
    renderComparisonReport(rep);
    const out = document.getElementById('compare-result');
    if (out && typeof out.scrollIntoView === 'function') {
      out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  async function compareTwoDiskFiles(fileList) {
    const lang = NS.i18n.getLang();
    if (!fileList || fileList.length < 2) {
      NS.ui.showToast('⚠️', lang === 'pl' ? 'Wybierz dokładnie 2 pliki CSV do porównania' : 'Select 2 CSV files to compare');
      return;
    }
    const picked = [fileList[0], fileList[1]];
    for (const f of picked) {
      const ext = (f.name || '').split('.').pop().toLowerCase();
      if (ext !== 'csv') {
        NS.ui.showToast('⚠️', lang === 'pl' ? `Plik "${f.name}" nie ma rozszerzenia .csv` : `File "${f.name}" is not a .csv file`);
        return;
      }
      if (f.size > 20 * 1024 * 1024) {
        NS.ui.showToast('⚠️', lang === 'pl' ? `Plik "${f.name}" przekracza 20 MB` : `File "${f.name}" exceeds 20 MB`);
        return;
      }
    }
    const readText = f => new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = e => res(e.target.result);
      r.onerror = rej;
      r.readAsText(f, 'UTF-8');
    });
    try {
      const [txtA, txtB] = await Promise.all([readText(picked[0]), readText(picked[1])]);
      const pA = NS.csvParser.parseCSV(txtA, picked[0].name);
      const pB = NS.csvParser.parseCSV(txtB, picked[1].name);
      const rep = NS.merge.compareFiles(pA.trips, pB.trips, picked[0].name, picked[1].name);
      renderComparisonReport(rep);
      const out = document.getElementById('compare-result');
      if (out && typeof out.scrollIntoView === 'function') {
        out.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      NS.ui.showToast('✅', lang === 'pl' ? 'Wygenerowano raport porównania 2 plików' : 'Comparison report generated');
    } catch (_) {
      NS.ui.showToast('❌', lang === 'pl' ? 'Nie udało się odczytać plików do porównania' : 'Failed to read files for comparison');
    }
  }

  NS.views = NS.views || {};
  NS.views.compare = {
    renderFilesAndCompare,
    renderComparisonReport,
    runCompareFromSelects,
    compareTwoDiskFiles
  };
})(typeof window !== 'undefined' ? window : globalThis);
