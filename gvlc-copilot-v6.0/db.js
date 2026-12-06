// Local IndexedDB storage for GVLC Co-Pilot v6.0 (handles 50,000+ rows effortlessly)
// Safely upgrades v5.0 (DB v2) -> v6.0 (DB v3) preserving all existing members, visit_history & engagement_meets.

const MasterDB = (() => {
  const DB_NAME = "gvlc_copilot_v3_db";
  const DB_VERSION = 3;
  const STORE_META = "meta";
  const STORE_MEMBERS = "members";
  const STORE_VISITS = "visit_history";
  const STORE_ENGAGEMENT = "engagement_meets";
  const STORE_ENROLL = "enroll_queue";
  const STORE_MEDIA = "media_assets";

  function openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_META)) {
          db.createObjectStore(STORE_META, { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains(STORE_MEMBERS)) {
          const store = db.createObjectStore(STORE_MEMBERS, { keyPath: "mobile" });
          store.createIndex("gvlcId", "gvlcId", { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_VISITS)) {
          db.createObjectStore(STORE_VISITS, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORE_ENGAGEMENT)) {
          db.createObjectStore(STORE_ENGAGEMENT, { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains(STORE_ENROLL)) {
          db.createObjectStore(STORE_ENROLL, { keyPath: "key" });
        }
        if (!db.objectStoreNames.contains(STORE_MEDIA)) {
          db.createObjectStore(STORE_MEDIA, { keyPath: "key" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function requestPersistentStorage() {
    try {
      if (navigator.storage && navigator.storage.persist) {
        return await navigator.storage.persist();
      }
    } catch (e) {}
    return false;
  }

  function nowLabel() {
    return new Date().toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  async function putMeta(key, payload) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_META, "readwrite");
      const obj = { key, ...payload, updatedAt: nowLabel() };
      tx.objectStore(STORE_META).put(obj);
      tx.oncomplete = () => resolve(obj);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getMeta(key) {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_META, "readonly");
      const req = tx.objectStore(STORE_META).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  }

  async function deleteMeta(key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_META, "readwrite");
      tx.objectStore(STORE_META).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function saveMasterRecords(records, fileName) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction([STORE_MEMBERS, STORE_META], "readwrite");
      const memberStore = tx.objectStore(STORE_MEMBERS);
      const metaStore = tx.objectStore(STORE_META);

      memberStore.clear();
      let savedCount = 0;

      for (const rec of records) {
        if (!rec.mobile) continue;
        memberStore.put(rec);
        savedCount++;
      }

      const metaObj = {
        key: "master_info",
        count: savedCount,
        fileName: fileName || "Master Report",
        updatedAt: nowLabel()
      };
      metaStore.put(metaObj);

      tx.oncomplete = () => resolve(metaObj);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getMasterInfo() {
    return getMeta("master_info");
  }

  async function findByMobile(mobile) {
    const clean = XLSXParser.normalizePhone(mobile);
    if (!clean) return null;
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_MEMBERS, "readonly");
      const req = tx.objectStore(STORE_MEMBERS).get(clean);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  }

  async function searchMembers(query, limit = 8) {
    const q = (query || "").trim().toLowerCase();
    if (!q) return [];
    const digits = q.replace(/\D/g, "");

    if (digits.length === 10) {
      const exact = await findByMobile(digits);
      if (exact) return [exact];
    }

    const db = await openDB();
    return new Promise((resolve) => {
      const results = [];
      const tx = db.transaction(STORE_MEMBERS, "readonly");
      const req = tx.objectStore(STORE_MEMBERS).openCursor();
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (!cursor || results.length >= limit) {
          resolve(results);
          return;
        }
        const m = cursor.value;
        if (
          (m.mobile && m.mobile.includes(digits || q)) ||
          (m.gvlcId && m.gvlcId.toLowerCase().includes(q)) ||
          (m.name && m.name.toLowerCase().includes(q))
        ) {
          results.push(m);
        }
        cursor.continue();
      };
      req.onerror = () => resolve(results);
    });
  }

  async function findByGvlcId(gvlcId) {
    const target = String(gvlcId || "").trim().toUpperCase();
    if (!target) return null;
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_MEMBERS, "readonly");
      const req = tx.objectStore(STORE_MEMBERS).openCursor();
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (!cursor) {
          resolve(null);
          return;
        }
        const m = cursor.value;
        if (m.gvlcId && m.gvlcId.trim().toUpperCase() === target) {
          resolve(m);
          return;
        }
        cursor.continue();
      };
      req.onerror = () => resolve(null);
    });
  }

  async function getAllMembersLookup() {
    const db = await openDB();
    return new Promise((resolve) => {
      const byId = new Map();
      const byMobile = new Map();
      const tx = db.transaction(STORE_MEMBERS, "readonly");
      const req = tx.objectStore(STORE_MEMBERS).openCursor();
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (!cursor) {
          resolve({ byId, byMobile });
          return;
        }
        const m = cursor.value;
        if (m.gvlcId) byId.set(m.gvlcId.trim().toUpperCase(), m);
        if (m.mobile) byMobile.set(m.mobile, m);
        cursor.continue();
      };
      req.onerror = () => resolve({ byId, byMobile });
    });
  }

  async function getAllMembers() {
    const db = await openDB();
    return new Promise((resolve) => {
      const list = [];
      const tx = db.transaction(STORE_MEMBERS, "readonly");
      const req = tx.objectStore(STORE_MEMBERS).openCursor();
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (!cursor) {
          resolve(list);
          return;
        }
        list.push(cursor.value);
        cursor.continue();
      };
      req.onerror = () => resolve(list);
    });
  }

  // Queue storage (Promotions, NPI Launch, Penny Drop, Point Expiry, Locator)
  async function savePromoQueue(items, sourceLabel) {
    return putMeta("promo_queue_list", { items, sourceLabel: sourceLabel || "Promotions Queue" });
  }
  async function getPromoQueue() { return getMeta("promo_queue_list"); }
  async function clearPromoQueue() { return deleteMeta("promo_queue_list"); }

  async function saveNpiQueue(items, sourceLabel) {
    return putMeta("npi_queue_list", { items, sourceLabel: sourceLabel || "NPI Launch Queue" });
  }
  async function getNpiQueue() { return getMeta("npi_queue_list"); }
  async function clearNpiQueue() { return deleteMeta("npi_queue_list"); }

  async function savePennyDropList(items, fileName) {
    return putMeta("penny_drop_list", { items, fileName: fileName || "Penny Drop List" });
  }
  async function getPennyDropList() { return getMeta("penny_drop_list"); }
  async function clearPennyDropList() { return deleteMeta("penny_drop_list"); }

  async function savePointExpiryList(items, fileName) {
    return putMeta("point_expiry_list", { items, fileName: fileName || "Point Expiry List" });
  }
  async function getPointExpiryList() { return getMeta("point_expiry_list"); }
  async function clearPointExpiryList() { return deleteMeta("point_expiry_list"); }

  async function saveLocatorRecords(rows, fileName, colMap) {
    return putMeta("locator_sales_report", {
      rows,
      colMap,
      count: rows.length,
      fileName: fileName || "GVLC Sales Report"
    });
  }
  async function getLocatorRecords() { return getMeta("locator_sales_report"); }

  // Persistent Visit History (survives DSR re-uploads)
  function makeVisitKey(gvlcId, mobile) {
    const cleanId = String(gvlcId || "").trim().toUpperCase();
    if (cleanId) return `ID::${cleanId}`;
    const cleanMob = XLSXParser.normalizePhone(mobile || "");
    if (cleanMob) return `MOB::${cleanMob}`;
    return "";
  }

  async function saveVisit({ gvlcId, mobile, name, metAtMs }) {
    const id = makeVisitKey(gvlcId, mobile);
    if (!id) return null;
    const ts = Number.isFinite(metAtMs) ? metAtMs : Date.now();
    const d = new Date(ts);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const metDateStr = `${String(d.getDate()).padStart(2, "0")} ${months[d.getMonth()]} ${d.getFullYear()}`;
    const record = {
      id,
      gvlcId: String(gvlcId || "").trim(),
      mobile: XLSXParser.normalizePhone(mobile || ""),
      name: String(name || "").trim(),
      metAtMs: ts,
      metDateStr,
      updatedAtMs: Date.now()
    };
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_VISITS, "readwrite");
      tx.objectStore(STORE_VISITS).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function deleteVisit(id) {
    if (!id) return;
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_VISITS, "readwrite");
      tx.objectStore(STORE_VISITS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getAllVisitsMap() {
    const db = await openDB();
    return new Promise((resolve) => {
      const byKey = new Map();
      const byMobile = new Map();
      const tx = db.transaction(STORE_VISITS, "readonly");
      const req = tx.objectStore(STORE_VISITS).openCursor();
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (!cursor) {
          resolve({ byKey, byMobile });
          return;
        }
        const v = cursor.value;
        byKey.set(v.id, v);
        if (v.mobile) byMobile.set(v.mobile, v);
        cursor.continue();
      };
      req.onerror = () => resolve({ byKey, byMobile });
    });
  }

  // Engagement Activity Persistence
  async function saveEngagementState(key, data) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_ENGAGEMENT, "readwrite");
      tx.objectStore(STORE_ENGAGEMENT).put({ key, ...data, savedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getEngagementState(key) {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_ENGAGEMENT, "readonly");
      const req = tx.objectStore(STORE_ENGAGEMENT).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  }

  // V6.0: Rapid-Enroll Queue Persistence
  async function saveEnrollQueue(stateObj) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_ENROLL, "readwrite");
      tx.objectStore(STORE_ENROLL).put({ key: "rapid_enroll_active", ...stateObj, savedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getEnrollQueue() {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_ENROLL, "readonly");
      const req = tx.objectStore(STORE_ENROLL).get("rapid_enroll_active");
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  }

  async function clearEnrollQueue() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_ENROLL, "readwrite");
      tx.objectStore(STORE_ENROLL).delete("rapid_enroll_active");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // V6.0: Local Photo / PDF Media Assets (Promotions & NPI Launch — No Video)
  async function saveMediaAsset(key, blob, meta = {}) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, "readwrite");
      const rec = {
        key,
        blob,
        name: meta.name || "attachment",
        type: meta.type || blob.type || "application/octet-stream",
        size: meta.size || blob.size || 0,
        savedAt: Date.now()
      };
      tx.objectStore(STORE_MEDIA).put(rec);
      tx.oncomplete = () => resolve(rec);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getMediaAsset(key) {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_MEDIA, "readonly");
      const req = tx.objectStore(STORE_MEDIA).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  }

  async function deleteMediaAsset(key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, "readwrite");
      tx.objectStore(STORE_MEDIA).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  return {
    requestPersistentStorage,
    saveMasterRecords,
    getMasterInfo,
    findByMobile,
    findByGvlcId,
    getAllMembers,
    getAllMembersLookup,
    searchMembers,
    savePromoQueue,
    getPromoQueue,
    clearPromoQueue,
    saveNpiQueue,
    getNpiQueue,
    clearNpiQueue,
    savePennyDropList,
    getPennyDropList,
    clearPennyDropList,
    savePointExpiryList,
    getPointExpiryList,
    clearPointExpiryList,
    saveLocatorRecords,
    getLocatorRecords,
    makeVisitKey,
    saveVisit,
    deleteVisit,
    getAllVisitsMap,
    saveEngagementState,
    getEngagementState,
    saveEnrollQueue,
    getEnrollQueue,
    clearEnrollQueue,
    saveMediaAsset,
    getMediaAsset,
    deleteMediaAsset
  };
})();
