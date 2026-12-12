// Local IndexedDB storage for GVLC Co-Pilot v7.0 (handles 200,000+ scan rows via Smart Pre-Aggregation)
// Safely upgrades v6.1 (DB v3) -> v7.0 (DB v4) preserving all existing members, visit_history & engagement_meets.

const MasterDB = (() => {
  const DB_NAME = "gvlc_copilot_v3_db";
  const DB_VERSION = 4;
  const STORE_META = "meta";
  const STORE_MEMBERS = "members";
  const STORE_VISITS = "visit_history";
  const STORE_ENGAGEMENT = "engagement_meets";
  const STORE_ENROLL = "enroll_queue";
  const STORE_MEDIA = "media_assets";
  // V7.0 Stores
  const STORE_SCAN_PROFILES = "scan_profiles";
  const STORE_PERSONAL_MEETS = "personal_meets";
  const STORE_REDEMPTIONS = "redemptions";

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
        // V7.0 Object Stores
        if (!db.objectStoreNames.contains(STORE_SCAN_PROFILES)) {
          const sp = db.createObjectStore(STORE_SCAN_PROFILES, { keyPath: "key" });
          sp.createIndex("gvlcId", "membershipId", { unique: false });
          sp.createIndex("mobile", "mobile", { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_PERSONAL_MEETS)) {
          const pm = db.createObjectStore(STORE_PERSONAL_MEETS, { keyPath: "id" });
          pm.createIndex("gvlcId", "gvlcId", { unique: false });
          pm.createIndex("slotKey", "slotKey", { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_REDEMPTIONS)) {
          const rd = db.createObjectStore(STORE_REDEMPTIONS, { keyPath: "refKey" });
          rd.createIndex("gvlcId", "gvlcId", { unique: false });
          rd.createIndex("mobile", "mobile", { unique: false });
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

  // Generic chunked batch writer (keeps iOS Safari RAM flat!)
  async function clearStore(storeName) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function putBatch(storeName, records, batchSize = 500) {
    const db = await openDB();
    let saved = 0;
    for (let i = 0; i < records.length; i += batchSize) {
      const slice = records.slice(i, i + batchSize);
      await new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, "readwrite");
        const st = tx.objectStore(storeName);
        for (let j = 0; j < slice.length; j++) {
          st.put(slice[j]);
          saved++;
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }
    return saved;
  }

  async function getAllFromStore(storeName) {
    const db = await openDB();
    return new Promise((resolve) => {
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  }

  // ==================== MASTER DSR ====================
  async function saveMasterRecords(records, fileName) {
    await clearStore(STORE_MEMBERS);
    const valid = records.filter((r) => r && r.mobile);
    const savedCount = await putBatch(STORE_MEMBERS, valid, 500);
    return putMeta("master_info", {
      count: savedCount,
      fileName: fileName || "Master Report"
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
    return getAllFromStore(STORE_MEMBERS);
  }

  // ==================== V7.0: PRE-AGGREGATED SCAN PROFILES ====================
  async function saveScanProfiles(profiles, metaInfo = {}) {
    await clearStore(STORE_SCAN_PROFILES);
    const savedCount = await putBatch(STORE_SCAN_PROFILES, profiles, 500);
    return putMeta("scan_profiles_info", {
      profileCount: savedCount,
      rawRowCount: metaInfo.rawRowCount || savedCount,
      fileName: metaInfo.fileName || "GVLC Sales Report",
      latestScanDateMs: metaInfo.latestScanDateMs || null,
      atRiskCount: metaInfo.atRiskCount || 0,
      suspiciousCount: metaInfo.suspiciousCount || 0
    });
  }

  async function getScanProfilesInfo() {
    return getMeta("scan_profiles_info");
  }

  async function getAllScanProfiles() {
    return getAllFromStore(STORE_SCAN_PROFILES);
  }

  async function getScanProfileByIdOrMobile(gvlcId, mobile) {
    const db = await openDB();
    const cleanId = String(gvlcId || "").trim().toUpperCase();
    const cleanMob = XLSXParser.normalizePhone(mobile || "");
    if (cleanId) {
      const direct = await new Promise((resolve) => {
        const tx = db.transaction(STORE_SCAN_PROFILES, "readonly");
        const req = tx.objectStore(STORE_SCAN_PROFILES).get(`ID::${cleanId}`);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
      if (direct) return direct;
    }
    if (cleanMob) {
      const byMobKey = await new Promise((resolve) => {
        const tx = db.transaction(STORE_SCAN_PROFILES, "readonly");
        const idx = tx.objectStore(STORE_SCAN_PROFILES).index("mobile");
        const req = idx.get(cleanMob);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
      if (byMobKey) return byMobKey;
    }
    return null;
  }

  // ==================== V7.0: QUARTERLY / 3-SLOT PERSONAL MEET REPORTS ====================
  async function savePersonalMeetSlot(slotKey, records, fileName) {
    // Delete previous records for this slotKey only
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PERSONAL_MEETS, "readwrite");
      const store = tx.objectStore(STORE_PERSONAL_MEETS);
      const idx = store.index("slotKey");
      const req = idx.openCursor(IDBKeyRange.only(slotKey));
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (!cursor) return;
        cursor.delete();
        cursor.continue();
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    const tagged = records.map((r) => ({ ...r, slotKey }));
    const saved = await putBatch(STORE_PERSONAL_MEETS, tagged, 500);

    const slotsMeta = (await getMeta("personal_meet_slots")) || { slots: {} };
    const nextSlots = { ...(slotsMeta.slots || {}) };
    nextSlots[slotKey] = {
      fileName: fileName || slotKey,
      count: saved,
      updatedAt: nowLabel()
    };
    return putMeta("personal_meet_slots", { slots: nextSlots });
  }

  async function deletePersonalMeetSlot(slotKey) {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PERSONAL_MEETS, "readwrite");
      const store = tx.objectStore(STORE_PERSONAL_MEETS);
      const idx = store.index("slotKey");
      const req = idx.openCursor(IDBKeyRange.only(slotKey));
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (!cursor) return;
        cursor.delete();
        cursor.continue();
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    const slotsMeta = (await getMeta("personal_meet_slots")) || { slots: {} };
    const nextSlots = { ...(slotsMeta.slots || {}) };
    delete nextSlots[slotKey];
    return putMeta("personal_meet_slots", { slots: nextSlots });
  }

  async function getPersonalMeetSlotsMeta() {
    const m = await getMeta("personal_meet_slots");
    return (m && m.slots) ? m.slots : {};
  }

  async function getAllPersonalMeets() {
    return getAllFromStore(STORE_PERSONAL_MEETS);
  }

  async function getAllPersonalMeetsSummary() {
    const rows = await getAllFromStore(STORE_PERSONAL_MEETS);
    const byId = new Map();
    const byMobile = new Map();
    const cutoff90d = Date.now() - 90 * 24 * 60 * 60 * 1000;

    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const gid = (r.gvlcId || "").trim().toUpperCase();
      const mob = XLSXParser.normalizePhone(r.mobile || "");

      const addToMap = (map, k) => {
        if (!k) return;
        let entry = map.get(k);
        if (!entry) {
          entry = { lastMeetMs: null, lastMeetStr: "", submittedBy: "", role: "", count90d: 0, totalVisits: 0, history: [] };
          map.set(k, entry);
        }
        // Deduplicate same-day same-ID entries across overlapping monthly sheets
        const dup = entry.history.some((h) => h.dateMs === r.dateMs && (h.submittedBy || "") === (r.submittedBy || ""));
        if (dup) return;
        entry.history.push(r);
        entry.totalVisits++;
        if (r.dateMs && r.dateMs >= cutoff90d) entry.count90d++;
        if (r.dateMs !== null && (entry.lastMeetMs === null || r.dateMs > entry.lastMeetMs)) {
          entry.lastMeetMs = r.dateMs;
          entry.lastMeetStr = r.dateStr || "";
          entry.submittedBy = r.submittedBy || "";
          entry.role = r.role || "";
        }
      };

      if (gid) addToMap(byId, gid);
      if (mob) addToMap(byMobile, mob);
    }

    // Sort histories newest first
    byId.forEach((e) => e.history.sort((a, b) => (b.dateMs || 0) - (a.dateMs || 0)));
    byMobile.forEach((e) => e.history.sort((a, b) => (b.dateMs || 0) - (a.dateMs || 0)));

    return { byId, byMobile, totalRows: rows.length };
  }

  // ==================== V7.0: REDEMPTION REPORT ====================
  async function saveRedemptions(records, fileName) {
    await clearStore(STORE_REDEMPTIONS);
    const saved = await putBatch(STORE_REDEMPTIONS, records, 500);
    const bankCount = records.filter((r) => r.isBankTransfer).length;
    const pendingCount = records.filter((r) => /pending/i.test(r.status || "")).length;
    return putMeta("redemptions_info", {
      count: saved,
      bankCount,
      pendingCount,
      fileName: fileName || "Redemption Report"
    });
  }

  async function getRedemptionsInfo() {
    return getMeta("redemptions_info");
  }

  async function getAllRedemptions() {
    return getAllFromStore(STORE_REDEMPTIONS);
  }

  async function getRedemptionsByGvlcId(gvlcId, mobile) {
    const db = await openDB();
    const cleanId = String(gvlcId || "").trim().toUpperCase();
    const cleanMob = XLSXParser.normalizePhone(mobile || "");
    const results = [];
    const seen = new Set();

    if (cleanId) {
      const byId = await new Promise((resolve) => {
        const tx = db.transaction(STORE_REDEMPTIONS, "readonly");
        const req = tx.objectStore(STORE_REDEMPTIONS).index("gvlcId").getAll(cleanId);
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
      byId.forEach((r) => { seen.add(r.refKey); results.push(r); });
    }
    if (cleanMob && results.length === 0) {
      const byMob = await new Promise((resolve) => {
        const tx = db.transaction(STORE_REDEMPTIONS, "readonly");
        const req = tx.objectStore(STORE_REDEMPTIONS).index("mobile").getAll(cleanMob);
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
      byMob.forEach((r) => { if (!seen.has(r.refKey)) { seen.add(r.refKey); results.push(r); } });
    }
    results.sort((a, b) => (b.dateMs || 0) - (a.dateMs || 0));
    return results;
  }

  async function getBankVerifiedSet() {
    const all = await getAllFromStore(STORE_REDEMPTIONS);
    const ids = new Set();
    const mobiles = new Set();
    for (let i = 0; i < all.length; i++) {
      if (all[i].isBankTransfer) {
        if (all[i].gvlcId) ids.add(all[i].gvlcId.toUpperCase());
        if (all[i].mobile) mobiles.add(all[i].mobile);
      }
    }
    return { ids, mobiles };
  }

  // ==================== QUEUES & LEGACY STORES ====================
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

  // Persistent Visit History (manual ticks — survives DSR re-uploads)
  function makeVisitKey(gvlcId, mobile) {
    const cleanId = String(gvlcId || "").trim().toUpperCase();
    if (cleanId) return `ID::${cleanId}`;
    const cleanMob = XLSXParser.normalizePhone(mobile || "");
    if (cleanMob) return `MOB::${cleanMob}`;
    return "";
  }

  async function saveVisit({ gvlcId, mobile, name, metAtMs, submittedBy }) {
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
      submittedBy: submittedBy || "Manual Tick",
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

  // Rapid-Enroll Queue Persistence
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

  // Local Photo / PDF Media Assets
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
    STORE_MEMBERS,
    STORE_SCAN_PROFILES,
    STORE_PERSONAL_MEETS,
    STORE_REDEMPTIONS,
    requestPersistentStorage,
    putMeta,
    getMeta,
    clearStore,
    putBatch,
    getAllFromStore,
    saveMasterRecords,
    getMasterInfo,
    findByMobile,
    findByGvlcId,
    getAllMembers,
    getAllMembersLookup,
    searchMembers,
    // V7.0 APIs
    saveScanProfiles,
    getScanProfilesInfo,
    getAllScanProfiles,
    getScanProfileByIdOrMobile,
    savePersonalMeetSlot,
    deletePersonalMeetSlot,
    getPersonalMeetSlotsMeta,
    getAllPersonalMeets,
    getAllPersonalMeetsSummary,
    saveRedemptions,
    getRedemptionsInfo,
    getAllRedemptions,
    getRedemptionsByGvlcId,
    getBankVerifiedSet,
    // Queues & Visits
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
