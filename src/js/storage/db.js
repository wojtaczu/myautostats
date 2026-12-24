(function (root) {
  'use strict';

  const NS = (root.MyAutoStats = root.MyAutoStats || root.Roadlytics || {});

  const DB_NAME = 'roadlytics_v2'; // Kept unchanged to preserve existing user IndexedDB stores
  const DB_VERSION = 2;
  const STORES = {
    FILES: 'files',
    SETTINGS: 'settings',
    REFUELS: 'refuels'
  };

  let dbPromise = null;
  let dbBlocked = false;
  const memoryFallback = {
    files: new Map(),
    settings: new Map(),
    refuels: new Map()
  };

  function openDB() {
    if (dbBlocked) return Promise.resolve(null);
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (typeof indexedDB === 'undefined') {
        resolve(null);
        return;
      }
      let settled = false;
      const finish = (val) => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve(val);
        }
      };
      const timer = setTimeout(() => {
        dbBlocked = true;
        finish(null);
      }, 1500);
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(STORES.FILES)) {
            db.createObjectStore(STORES.FILES, { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains(STORES.SETTINGS)) {
            db.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
          }
          if (!db.objectStoreNames.contains(STORES.REFUELS)) {
            db.createObjectStore(STORES.REFUELS, { keyPath: 'id' });
          }
        };
        req.onblocked = () => {
          dbBlocked = true;
          finish(null);
        };
        req.onsuccess = () => {
          const db = req.result;
          if (db && typeof db.onversionchange !== 'undefined') {
            db.onversionchange = () => {
              try { db.close(); } catch (_) {}
              dbPromise = null;
            };
          }
          finish(db);
        };
        req.onerror = () => finish(null);
      } catch (_) {
        finish(null);
      }
    });
    return dbPromise;
  }

  async function idbGetAll(storeName) {
    const db = await openDB();
    if (!db) {
      if (storeName === STORES.FILES) return Array.from(memoryFallback.files.values());
      if (storeName === STORES.REFUELS) return Array.from(memoryFallback.refuels.values());
      return Array.from(memoryFallback.settings.values());
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      } catch (_) {
        resolve([]);
      }
    });
  }

  async function idbPut(storeName, record) {
    const db = await openDB();
    if (!db) {
      if (storeName === STORES.FILES) memoryFallback.files.set(record.id, record);
      else if (storeName === STORES.REFUELS) memoryFallback.refuels.set(record.id, record);
      else memoryFallback.settings.set(record.key, record);
      return true;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).put(record);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function idbDelete(storeName, key) {
    const db = await openDB();
    if (!db) {
      if (storeName === STORES.FILES) memoryFallback.files.delete(key);
      else if (storeName === STORES.REFUELS) memoryFallback.refuels.delete(key);
      else memoryFallback.settings.delete(key);
      return true;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).delete(key);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function idbClear(storeName) {
    const db = await openDB();
    if (!db) {
      if (storeName === STORES.FILES) memoryFallback.files.clear();
      else if (storeName === STORES.REFUELS) memoryFallback.refuels.clear();
      else memoryFallback.settings.clear();
      return true;
    }
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).clear();
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

  function safeCloneDict(obj) {
    const out = {};
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return out;
    for (const k of Object.keys(obj)) {
      if (UNSAFE_KEYS.has(k)) continue;
      out[k] = obj[k];
    }
    return out;
  }

  function validateBackupPayload(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return { valid: false, error: 'Invalid JSON object' };
    }
    const isMyAutoStats = raw.app === 'MyAutoStats';
    const hasCollections = Array.isArray(raw.files) || Array.isArray(raw.refuels);
    if (!isMyAutoStats && !hasCollections) {
      return { valid: false, error: 'Not a MyAutoStats backup file' };
    }
    const files = Array.isArray(raw.files)
      ? raw.files
          .filter(f => f && typeof f === 'object' && typeof f.name === 'string' && typeof f.rawText === 'string' && f.rawText.length > 0)
          .map((f, idx) => ({
            id: typeof f.id === 'string' && f.id ? f.id : `bak_${Date.now()}_${idx}`,
            name: f.name,
            size: Number.isFinite(Number(f.size)) ? Number(f.size) : f.rawText.length,
            addedAt: Number.isFinite(Number(f.addedAt)) ? Number(f.addedAt) : Date.now(),
            rawText: f.rawText,
            mapperMapping: f.mapperMapping && typeof f.mapperMapping === 'object' ? safeCloneDict(f.mapperMapping) : undefined
          }))
      : [];
    const refuels = Array.isArray(raw.refuels)
      ? raw.refuels
          .filter(r => r && typeof r === 'object' && typeof r.date === 'string' && Number(r.liters) > 0)
          .map((r, idx) => ({
            id: typeof r.id === 'string' && r.id ? r.id : `rf_bak_${Date.now()}_${idx}`,
            date: r.date,
            liters: Number(r.liters),
            cost: r.cost === null || r.cost === undefined || r.cost === '' ? null : (Number.isFinite(Number(r.cost)) ? Number(r.cost) : null),
            currency: typeof r.currency === 'string' ? r.currency : 'PLN',
            odo: r.odo === null || r.odo === undefined || r.odo === '' ? null : (Number.isFinite(Number(r.odo)) ? Number(r.odo) : null),
            dist: r.dist === null || r.dist === undefined || r.dist === '' ? null : (Number.isFinite(Number(r.dist)) ? Number(r.dist) : null),
            fullTank: r.fullTank !== false,
            note: typeof r.note === 'string' ? r.note.slice(0, 60) : ''
          }))
      : [];
    const settings = safeCloneDict(raw.settings);
    const localPrefs = safeCloneDict(raw.localPrefs);
    return { valid: true, files, refuels, settings, localPrefs };
  }

  async function exportBackupData() {
    const [files, refuels, settingsArr] = await Promise.all([
      idbGetAll(STORES.FILES),
      idbGetAll(STORES.REFUELS),
      idbGetAll(STORES.SETTINGS)
    ]);
    const settings = {};
    for (const item of settingsArr) {
      if (item && typeof item.key === 'string' && !UNSAFE_KEYS.has(item.key)) {
        settings[item.key] = item.value;
      }
    }
    const localPrefs = {};
    try {
      if (typeof localStorage !== 'undefined' && localStorage) {
        const u = localStorage.getItem('myautostats_units');
        if (u) localPrefs.units = JSON.parse(u);
        const cp = localStorage.getItem('myautostats_csv_profiles');
        if (cp) localPrefs.csvProfiles = JSON.parse(cp);
        const th = localStorage.getItem('myautostats_theme');
        if (th === 'light' || th === 'dark') localPrefs.theme = th;
      }
    } catch (_) {}
    return {
      app: 'MyAutoStats',
      schemaVersion: DB_VERSION,
      exportedAt: new Date().toISOString(),
      files,
      refuels,
      settings,
      localPrefs
    };
  }

  async function importBackupData(raw, options) {
    const opts = Object.assign({ mode: 'replace' }, options || {});
    const checked = validateBackupPayload(raw);
    if (!checked.valid) {
      throw new Error(checked.error || 'Invalid backup');
    }
    if (opts.mode === 'replace') {
      await Promise.all([
        idbClear(STORES.FILES),
        idbClear(STORES.REFUELS),
        idbClear(STORES.SETTINGS)
      ]);
    }
    for (const f of checked.files) await idbPut(STORES.FILES, f);
    for (const r of checked.refuels) await idbPut(STORES.REFUELS, r);
    const settingsKeys = Object.keys(checked.settings);
    for (const k of settingsKeys) await idbPut(STORES.SETTINGS, { key: k, value: checked.settings[k] });

    let profilesCount = 0;
    try {
      if (typeof localStorage !== 'undefined' && localStorage) {
        if (checked.localPrefs.units && typeof checked.localPrefs.units === 'object') {
          localStorage.setItem('myautostats_units', JSON.stringify(safeCloneDict(checked.localPrefs.units)));
        }
        if (checked.localPrefs.csvProfiles && typeof checked.localPrefs.csvProfiles === 'object') {
          const cleanProfiles = safeCloneDict(checked.localPrefs.csvProfiles);
          if (opts.mode === 'merge') {
            const existingRaw = localStorage.getItem('myautostats_csv_profiles');
            const existing = existingRaw ? safeCloneDict(JSON.parse(existingRaw)) : {};
            const merged = Object.assign({}, existing, cleanProfiles);
            localStorage.setItem('myautostats_csv_profiles', JSON.stringify(merged));
            profilesCount = Object.keys(merged).length;
          } else {
            localStorage.setItem('myautostats_csv_profiles', JSON.stringify(cleanProfiles));
            profilesCount = Object.keys(cleanProfiles).length;
          }
        }
        if (checked.localPrefs.theme === 'light' || checked.localPrefs.theme === 'dark') {
          localStorage.setItem('myautostats_theme', checked.localPrefs.theme);
        }
      }
    } catch (_) {}

    return {
      filesCount: checked.files.length,
      refuelsCount: checked.refuels.length,
      settingsCount: settingsKeys.length,
      profilesCount
    };
  }

  NS.db = {
    isBlocked: () => dbBlocked,
    getAllFiles: () => idbGetAll(STORES.FILES),
    saveFile: (rec) => idbPut(STORES.FILES, rec),
    deleteFile: (id) => idbDelete(STORES.FILES, id),
    clearFiles: () => idbClear(STORES.FILES),

    getSettings: async () => {
      const list = await idbGetAll(STORES.SETTINGS);
      const out = {};
      for (const item of list) out[item.key] = item.value;
      return out;
    },
    saveSetting: (key, value) => idbPut(STORES.SETTINGS, { key, value }),

    getAllRefuels: () => idbGetAll(STORES.REFUELS),
    saveRefuel: (rec) => idbPut(STORES.REFUELS, rec),
    deleteRefuel: (id) => idbDelete(STORES.REFUELS, id),
    clearRefuels: () => idbClear(STORES.REFUELS),

    validateBackupPayload,
    exportBackupData,
    importBackupData
  };
})(typeof window !== 'undefined' ? window : globalThis);
