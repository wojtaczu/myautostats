(function (root) {
  'use strict';

  const NS = (root.Roadlytics = root.Roadlytics || {});

  const DB_NAME = 'roadlytics_v2';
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
    clearRefuels: () => idbClear(STORES.REFUELS)
  };
})(typeof window !== 'undefined' ? window : globalThis);
