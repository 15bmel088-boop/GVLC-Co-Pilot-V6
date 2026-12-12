// Offline GPS-Based Carpenter & Contractor Locator + GVLC Meet Ranking Engine (v6.1)
// 100% Local JavaScript — ZERO Google Maps APIs, ZERO external APIs.
// Features: Haversine distance, strict Membership ID deduplication, Tier column mapping,
// City offline median centroid calculation, Kitchen+Furniture Fittings value tracking,
// Multi-Site (>1.5 km within 30 days) Contractor vs Carpenter detection,
// Strict GVLC Meet Priority Ranking (Gold/Platinum equal -> Kitchen+Furniture MRP -> Total MRP -> Silver -> Bronze -> Other),
// & pure-JS .xlsx export.

const GVLCLocator = (() => {
  const EARTH_RADIUS_KM = 6371.0088;
  const MULTI_SITE_MIN_KM = 1.5;
  const MULTI_SITE_WINDOW_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

  function haversineKm(lat1, lon1, lat2, lon2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const rLat1 = toRad(lat1);
    const rLat2 = toRad(lat2);

    const sinDLat = Math.sin(dLat / 2);
    const sinDLon = Math.sin(dLon / 2);
    const a = sinDLat * sinDLat + Math.cos(rLat1) * Math.cos(rLat2) * sinDLon * sinDLon;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
    return EARTH_RADIUS_KM * c;
  }

  function parseCoord(val, minVal, maxVal) {
    if (val === null || val === undefined) return null;
    const s = String(val).trim();
    if (!s) return null;
    const n = Number(s);
    if (!Number.isFinite(n)) return null;
    if (n < minVal || n > maxVal) return null;
    return n;
  }

  function parseNumber(val) {
    if (val === null || val === undefined) return 0;
    const cleaned = String(val).replace(/[,₹\s]/g, "").trim();
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : 0;
  }

  function isKitchenOrFurnitureSegment(seg) {
    const s = String(seg || "").trim().toLowerCase();
    if (!s) return false;
    return (
      s.includes("kitchen") ||
      s.includes("furniture") ||
      s.includes("kf") ||
      s.includes("ff")
    );
  }

  function classifyTierPool(rawTier) {
    const t = String(rawTier || "").trim().toLowerCase();
    if (!t || t === "na" || t === "n/a" || t === "-" || t === "not identified" || t === "unidentified") {
      return { pool: 4, label: rawTier && String(rawTier).trim() ? String(rawTier).trim() : "NA", norm: "other" };
    }
    if (t.includes("platinum")) return { pool: 1, label: "Platinum", norm: "platinum" };
    if (t.includes("gold")) return { pool: 1, label: "Gold", norm: "gold" };
    if (t.includes("silver")) return { pool: 2, label: "Silver", norm: "silver" };
    if (t.includes("bronze")) return { pool: 3, label: "Bronze", norm: "bronze" };
    return { pool: 4, label: String(rawTier).trim(), norm: "other" };
  }

  function detectSalesColumns(headers) {
    const norm = (h) => String(h || "").trim().toLowerCase().replace(/\s+/g, " ");
    const findExactOrPattern = (exactList, patterns) => {
      for (const ex of exactList) {
        const hit = headers.find((h) => norm(h) === ex);
        if (hit) return hit;
      }
      for (const pat of patterns) {
        const hit = headers.find((h) => pat.test(norm(h)));
        if (hit) return hit;
      }
      return "";
    };

    return {
      branchName: findExactOrPattern(["branch name"], [/branch/]),
      city: findExactOrPattern(["city", "town", "district"], [/\bcity\b/, /\btown\b/, /district/]),
      zone: findExactOrPattern(["zone"], [/\bzone\b/]),
      membershipId: findExactOrPattern(["membership id", "gvlc id"], [/membership\s*id/, /gvlc/, /member\s*id/]),
      carpenterName: findExactOrPattern(["carpenter name", "member name"], [/carpenter/, /contractor/, /member\s*name/, /\bname\b/]),
      mobile: findExactOrPattern(["mobile", "mobile no", "mobile number"], [/mobile/, /phone/, /contact/]),
      memberType: findExactOrPattern(["tier", "member tier", "member type"], [/\btier\b/, /member\s*type/, /\btype\b/]),
      scanDate: findExactOrPattern(["transaction date", "scan date", "date"], [/transaction\s*date/, /scan\s*date/, /\bdate\b/]),
      mappedBde: findExactOrPattern(["mapped bde"], [/mapped\s*bde(?!.*code)/, /\bbde\b(?!.*code)/]),
      mappedBdeCode: findExactOrPattern(["mapped bde salary code"], [/salary\s*code/, /bde.*code/]),
      productCode: findExactOrPattern(["product code"], [/product\s*code/, /sku/]),
      productSegment: findExactOrPattern(["product segment"], [/product\s*segment/, /segment/, /category/]),
      sellingPrice: findExactOrPattern(["selling price", "mrp", "mrp value", "scanned mrp"], [/selling\s*price/, /\bmrp\b/, /amount/, /price/, /value/]),
      pointsAwarded: findExactOrPattern(["points awarded"], [/points\s*awarded/, /points/]),
      latitude: findExactOrPattern(["lattitude", "latitude"], [/latt?itude/, /\blat\b/]),
      longitude: findExactOrPattern(["longitude"], [/long?itude/, /\blon\b/, /\blng\b/])
    };
  }

  function normalizeRows(rawRows, colMap, masterLookup = null) {
    const out = [];
    for (let i = 0; i < rawRows.length; i++) {
      const r = rawRows[i];
      const membershipId = colMap.membershipId ? String(r[colMap.membershipId] || "").trim() : "";
      const mobile = colMap.mobile ? XLSXParser.normalizePhone(r[colMap.mobile]) : "";
      if (!membershipId && !mobile) continue;

      const lat = colMap.latitude ? parseCoord(r[colMap.latitude], -90, 90) : null;
      const lng = colMap.longitude ? parseCoord(r[colMap.longitude], -180, 180) : null;
      const validGps = lat !== null && lng !== null && !(lat === 0 && lng === 0);

      let memberType = colMap.memberType ? String(r[colMap.memberType] || "").trim() : "";
      let city = colMap.city ? String(r[colMap.city] || "").trim() : "";
      if ((!memberType || !city) && masterLookup) {
        const byIdHit = membershipId ? masterLookup.byId.get(membershipId.toUpperCase()) : null;
        const byMobHit = mobile ? masterLookup.byMobile.get(mobile) : null;
        const hit = byIdHit || byMobHit;
        if (hit) {
          if (!memberType && hit.memberType) memberType = hit.memberType;
          if (!city && hit.city) city = hit.city;
        }
      }

      const rawDate = colMap.scanDate ? r[colMap.scanDate] : "";
      const scanDateMs = XLSXParser.parseDateMs(rawDate);
      const scanDateStr = scanDateMs !== null ? XLSXParser.formatMsToDateStr(scanDateMs) : XLSXParser.formatExcelDate(rawDate);

      out.push({
        branchName: colMap.branchName ? String(r[colMap.branchName] || "").trim() : "",
        city,
        zone: colMap.zone ? String(r[colMap.zone] || "").trim() : "",
        membershipId,
        carpenterName: colMap.carpenterName ? String(r[colMap.carpenterName] || "").trim() : "",
        mobile,
        memberType,
        scanDateMs,
        scanDateStr,
        mappedBde: colMap.mappedBde ? String(r[colMap.mappedBde] || "").trim() : "",
        mappedBdeCode: colMap.mappedBdeCode ? String(r[colMap.mappedBdeCode] || "").trim() : "",
        productCode: colMap.productCode ? String(r[colMap.productCode] || "").trim() : "",
        productSegment: colMap.productSegment ? String(r[colMap.productSegment] || "").trim() : "",
        sellingPrice: colMap.sellingPrice ? parseNumber(r[colMap.sellingPrice]) : 0,
        pointsAwarded: colMap.pointsAwarded ? parseNumber(r[colMap.pointsAwarded]) : 0,
        lat: validGps ? lat : null,
        lng: validGps ? lng : null
      });
    }
    return out;
  }

  function enrichMemberTypes(records, masterLookup) {
    if (!masterLookup) return records;
    for (let i = 0; i < records.length; i++) {
      const rec = records[i];
      if (rec.memberType && rec.city) continue;
      const byIdHit = rec.membershipId ? masterLookup.byId.get(rec.membershipId.toUpperCase()) : null;
      const byMobHit = rec.mobile ? masterLookup.byMobile.get(rec.mobile) : null;
      const hit = byIdHit || byMobHit;
      if (hit) {
        if (!rec.memberType && hit.memberType) rec.memberType = hit.memberType;
        if (!rec.city && hit.city) rec.city = hit.city;
      }
    }
    return records;
  }

  function computeActiveSites(gpsScans, originLat, originLng) {
    if (!gpsScans.length) return [];
    const sorted = [...gpsScans].sort((a, b) => {
      const da = a.scanDateMs !== null ? a.scanDateMs : -1;
      const db = b.scanDateMs !== null ? b.scanDateMs : -1;
      return db - da;
    });

    const latest = sorted[0];
    const latestMs = latest.scanDateMs;
    const sites = [
      {
        label: "Site A",
        lat: latest.lat,
        lng: latest.lng,
        dateStr: latest.scanDateStr || "-",
        distanceKm: Number(haversineKm(originLat, originLng, latest.lat, latest.lng).toFixed(2))
      }
    ];

    for (let i = 1; i < sorted.length; i++) {
      const sc = sorted[i];
      if (latestMs !== null && sc.scanDateMs !== null) {
        if (Math.abs(latestMs - sc.scanDateMs) > MULTI_SITE_WINDOW_MS) continue;
      }
      let isDistinct = true;
      for (let s = 0; s < sites.length; s++) {
        if (haversineKm(sites[s].lat, sites[s].lng, sc.lat, sc.lng) <= MULTI_SITE_MIN_KM) {
          isDistinct = false;
          break;
        }
      }
      if (isDistinct) {
        const letter = String.fromCharCode(65 + sites.length);
        sites.push({
          label: `Site ${letter}`,
          lat: sc.lat,
          lng: sc.lng,
          dateStr: sc.scanDateStr || "-",
          distanceKm: Number(haversineKm(originLat, originLng, sc.lat, sc.lng).toFixed(2))
        });
        if (sites.length >= 6) break;
      }
    }
    return sites;
  }

  function searchNearby(records, originLat, originLng, radiusKm, filters = {}, masterLookup = null) {
    if (records && records.length && Array.isArray(records[0].groupedPins)) {
      return searchNearbyFromProfiles(records, originLat, originLng, radiusKm, filters, masterLookup);
    }
    const groups = new Map();
    let invalidGpsRows = 0;
    let dateFilteredRows = 0;

    const fromMs = filters.fromDateMs !== null && filters.fromDateMs !== undefined ? filters.fromDateMs : null;
    const toMs = filters.toDateMs !== null && filters.toDateMs !== undefined ? filters.toDateMs : null;

    for (let i = 0; i < records.length; i++) {
      const rec = records[i];

      if (fromMs !== null || toMs !== null) {
        if (rec.scanDateMs === null) {
          dateFilteredRows += 1;
          continue;
        }
        if (fromMs !== null && rec.scanDateMs < fromMs) {
          dateFilteredRows += 1;
          continue;
        }
        if (toMs !== null && rec.scanDateMs > toMs) {
          dateFilteredRows += 1;
          continue;
        }
      }

      const key = rec.membershipId
        ? `ID::${rec.membershipId.toUpperCase()}`
        : `MOB::${rec.mobile}`;

      let g = groups.get(key);
      if (!g) {
        let mType = rec.memberType || "";
        let city = rec.city || "";
        if ((!mType || !city) && masterLookup) {
          const hit = (rec.membershipId && masterLookup.byId.get(rec.membershipId.toUpperCase())) ||
                      (rec.mobile && masterLookup.byMobile.get(rec.mobile));
          if (hit) {
            if (!mType && hit.memberType) mType = hit.memberType;
            if (!city && hit.city) city = hit.city;
          }
        }
        g = {
          membershipId: rec.membershipId || "",
          carpenterName: rec.carpenterName || "",
          mobile: rec.mobile || "",
          memberType: mType,
          city,
          branchName: rec.branchName || "",
          zone: rec.zone || "",
          mappedBde: rec.mappedBde || "",
          mappedBdeCode: rec.mappedBdeCode || "",
          totalScans: 0,
          qualifyingScans: 0,
          totalSellingPrice: 0,
          kitchenFurnitureValue: 0,
          kitchenFurnitureScans: 0,
          totalPointsAwarded: 0,
          segmentsSet: new Set(),
          nearestDistanceKm: Infinity,
          nearestLat: null,
          nearestLng: null,
          lastScanDateMs: null,
          lastScanDateStr: "",
          gpsScans: []
        };
        groups.set(key, g);
      }

      if (!g.carpenterName && rec.carpenterName) g.carpenterName = rec.carpenterName;
      if (!g.mobile && rec.mobile) g.mobile = rec.mobile;
      if (!g.memberType && rec.memberType) g.memberType = rec.memberType;
      if (!g.city && rec.city) g.city = rec.city;
      if (!g.branchName && rec.branchName) g.branchName = rec.branchName;
      if (!g.zone && rec.zone) g.zone = rec.zone;
      if (!g.mappedBde && rec.mappedBde) g.mappedBde = rec.mappedBde;
      if (!g.mappedBdeCode && rec.mappedBdeCode) g.mappedBdeCode = rec.mappedBdeCode;

      g.totalScans += 1;
      g.totalSellingPrice += rec.sellingPrice;
      g.totalPointsAwarded += rec.pointsAwarded;
      if (rec.productSegment) {
        g.segmentsSet.add(rec.productSegment);
        if (isKitchenOrFurnitureSegment(rec.productSegment)) {
          g.kitchenFurnitureValue += rec.sellingPrice;
          g.kitchenFurnitureScans += 1;
        }
      }

      if (rec.scanDateMs !== null) {
        if (g.lastScanDateMs === null || rec.scanDateMs > g.lastScanDateMs) {
          g.lastScanDateMs = rec.scanDateMs;
          g.lastScanDateStr = rec.scanDateStr;
        }
      } else if (!g.lastScanDateStr && rec.scanDateStr) {
        g.lastScanDateStr = rec.scanDateStr;
      }

      if (rec.lat !== null && rec.lng !== null) {
        g.gpsScans.push({
          lat: rec.lat,
          lng: rec.lng,
          scanDateMs: rec.scanDateMs,
          scanDateStr: rec.scanDateStr
        });

        const dist = haversineKm(originLat, originLng, rec.lat, rec.lng);
        if (dist <= radiusKm) {
          g.qualifyingScans += 1;
          if (dist < g.nearestDistanceKm) {
            g.nearestDistanceKm = dist;
            g.nearestLat = rec.lat;
            g.nearestLng = rec.lng;
          }
        }
      } else {
        invalidGpsRows += 1;
      }
    }

    const filterBranch = (filters.branch || "").trim().toLowerCase();
    const filterMemberType = (filters.memberType || "").trim().toLowerCase();
    const filterSeg = (filters.segment || "").trim().toLowerCase();
    const filterSegsSet = new Set(
      Array.isArray(filters.segments)
        ? filters.segments.map((s) => String(s || "").trim().toLowerCase()).filter(Boolean)
        : []
    );
    if (filterSeg) filterSegsSet.add(filterSeg);

    const matched = [];
    for (const g of groups.values()) {
      if (g.qualifyingScans === 0) continue;
      const finalMemberType = g.memberType || "NA";
      if (filterBranch && g.branchName.toLowerCase() !== filterBranch) continue;
      if (filterMemberType && finalMemberType.toLowerCase() !== filterMemberType) continue;
      if (filterSegsSet.size > 0 && !Array.from(g.segmentsSet).some((s) => filterSegsSet.has(s.trim().toLowerCase()))) continue;

      const activeSites = computeActiveSites(g.gpsScans, originLat, originLng);
      const latestSite = activeSites[0] || {
        lat: g.nearestLat,
        lng: g.nearestLng,
        dateStr: g.lastScanDateStr || "-",
        distanceKm: Number(g.nearestDistanceKm.toFixed(2))
      };

      const tierInfo = classifyTierPool(finalMemberType);

      matched.push({
        membershipId: g.membershipId,
        carpenterName: g.carpenterName,
        mobile: g.mobile,
        memberType: finalMemberType,
        tierPool: tierInfo.pool,
        tierNorm: tierInfo.norm,
        city: g.city || g.branchName || "",
        branchName: g.branchName,
        zone: g.zone,
        mappedBde: g.mappedBde,
        mappedBdeCode: g.mappedBdeCode,
        latestDistanceKm: latestSite.distanceKm,
        nearestDistanceKm: Number(g.nearestDistanceKm.toFixed(2)),
        nearestLat: g.nearestLat,
        nearestLng: g.nearestLng,
        lastScanDate: g.lastScanDateStr || "NA",
        latestLat: latestSite.lat,
        latestLng: latestSite.lng,
        activeSites,
        isContractor: activeSites.length > 1,
        totalScans: g.totalScans,
        qualifyingScans: g.qualifyingScans,
        totalSellingPrice: Number(g.totalSellingPrice.toFixed(2)),
        kitchenFurnitureValue: Number(g.kitchenFurnitureValue.toFixed(2)),
        kitchenFurnitureScans: g.kitchenFurnitureScans,
        totalPointsAwarded: Number(g.totalPointsAwarded.toFixed(2)),
        productSegments: Array.from(g.segmentsSet).sort().join(", ")
      });
    }

    matched.sort((a, b) => a.latestDistanceKm - b.latestDistanceKm);

    return {
      results: matched,
      totalUniqueMembersInFile: groups.size,
      totalRowsProcessed: records.length - dateFilteredRows,
      invalidGpsRows
    };
  }

  // Offline median scan centroid per City (fallback to Branch Name if City column absent)
  function getCityCentroids(records) {
    if (records && records.length && Array.isArray(records[0].groupedPins)) {
      return getCityCentroidsFromProfiles(records);
    }
    const map = new Map();
    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      if (r.lat === null || r.lng === null) continue;
      const label = (r.city || r.branchName || "").trim();
      if (!label) continue;
      const key = label.toLowerCase();
      if (!map.has(key)) map.set(key, { name: label, lats: [], lngs: [] });
      const bucket = map.get(key);
      bucket.lats.push(r.lat);
      bucket.lngs.push(r.lng);
    }

    const median = (arr) => {
      const sorted = arr.slice().sort((a, b) => a - b);
      const mid = Math.floor(sorted.length / 2);
      return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    };

    const list = [];
    for (const bucket of map.values()) {
      list.push({
        name: bucket.name,
        lat: Number(median(bucket.lats).toFixed(6)),
        lng: Number(median(bucket.lngs).toFixed(6)),
        scanCount: bucket.lats.length
      });
    }
    list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }

  // Strict GVLC Meet Priority Ranking Engine:
  // Pool 1: Gold & Platinum treated equally -> Kitchen+Furniture MRP desc -> Total MRP desc -> Distance asc
  // Pool 2: Silver -> Total MRP desc -> Distance asc
  // Pool 3: Bronze -> Total MRP desc -> Distance asc
  // Pool 4: Unidentified/Blank/Other -> Total MRP desc -> Distance asc
  function rankMembersForGvlcMeet(records, originLat, originLng, radiusKm, masterLookup = null) {
    if (records && records.length && Array.isArray(records[0].groupedPins)) {
      return rankMembersForGvlcMeetFromProfiles(records, originLat, originLng, radiusKm, masterLookup);
    }
    const nearby = searchNearby(records, originLat, originLng, radiusKm, {}, masterLookup);
    // Enrolled GVLC members only (must have membershipId or match in masterLookup)
    const enrolled = nearby.results.filter((m) => {
      if (m.membershipId && m.membershipId.trim()) return true;
      if (masterLookup && m.mobile && masterLookup.byMobile.has(m.mobile)) return true;
      return false;
    });

    enrolled.sort((a, b) => {
      const pa = a.tierPool || 4;
      const pb = b.tierPool || 4;
      if (pa !== pb) return pa - pb;
      if (pa === 1) {
        // Gold & Platinum equal importance: Kitchen + Furniture MRP first, then Total MRP
        if (b.kitchenFurnitureValue !== a.kitchenFurnitureValue) {
          return b.kitchenFurnitureValue - a.kitchenFurnitureValue;
        }
        if (b.totalSellingPrice !== a.totalSellingPrice) {
          return b.totalSellingPrice - a.totalSellingPrice;
        }
        return a.latestDistanceKm - b.latestDistanceKm;
      }
      // Silver, Bronze, Unidentified: Total overall scanned MRP descending
      if (b.totalSellingPrice !== a.totalSellingPrice) {
        return b.totalSellingPrice - a.totalSellingPrice;
      }
      return a.latestDistanceKm - b.latestDistanceKm;
    });

    return enrolled.map((m, idx) => ({
      ...m,
      rank: idx + 1
    }));
  }

  function getFilterOptions(records) {
    if (records && records.length && Array.isArray(records[0].groupedPins)) {
      return getFilterOptionsFromProfiles(records);
    }
    const branches = new Set();
    const memberTypes = new Set();
    const segments = new Set();

    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      if (r.branchName) branches.add(r.branchName);
      memberTypes.add(r.memberType || "NA");
      if (r.productSegment) segments.add(r.productSegment);
    }
    return {
      branches: Array.from(branches).sort(),
      memberTypes: Array.from(memberTypes).sort(),
      segments: Array.from(segments).sort()
    };
  }

  // ==========================================
  // PURE-JS ZERO-DEPENDENCY .XLSX EXPORTER
  // ==========================================
  function xmlEsc(v) {
    return String(v === null || v === undefined ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function colIdxToLetter(idx) {
    let s = "";
    let n = idx + 1;
    while (n > 0) {
      const rem = (n - 1) % 26;
      s = String.fromCharCode(65 + rem) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  }

  const crcTable = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function buildStoredZip(filesMap) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const [name, content] of Object.entries(filesMap)) {
      const nameBytes = encoder.encode(name);
      const dataBytes = encoder.encode(content);
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      const lh = new ArrayBuffer(30 + nameBytes.length);
      const lv = new DataView(lh);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      new Uint8Array(lh, 30).set(nameBytes);

      localParts.push(new Uint8Array(lh), dataBytes);

      const ch = new ArrayBuffer(46 + nameBytes.length);
      const cv = new DataView(ch);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      new Uint8Array(ch, 46).set(nameBytes);

      centralParts.push(new Uint8Array(ch));
      offset += lh.byteLength + size;
    }

    const cdOffset = offset;
    let cdSize = 0;
    centralParts.forEach((p) => (cdSize += p.length));
    const entryCount = Object.keys(filesMap).length;

    const eocd = new ArrayBuffer(22);
    const ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entryCount, true);
    ev.setUint16(10, entryCount, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, cdOffset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...localParts, ...centralParts, new Uint8Array(eocd)], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    });
  }

  function exportResultsToXlsx(results, meta = {}) {
    const headers = [
      "Membership ID",
      "Carpenter Name",
      "Mobile",
      "Tier",
      "Branch Name",
      "Mapped BDE",
      "Mapped BDE Salary Code",
      "Latest Scan Distance (KM)",
      "Last Scan Date",
      "Latest Scan Latitude",
      "Latest Scan Longitude",
      "Active Sites (>1.5km, 30d)",
      "Total Scans",
      "Total Selling Price",
      "Total Points Awarded",
      "Product Segments",
      "Visit Status"
    ];

    const numericCols = new Set([7, 9, 10, 12, 13, 14]);
    let rowsXml = "";

    rowsXml += `<row r="1">`;
    headers.forEach((h, cIdx) => {
      const ref = `${colIdxToLetter(cIdx)}1`;
      rowsXml += `<c r="${ref}" t="inlineStr" s="1"><is><t>${xmlEsc(h)}</t></is></c>`;
    });
    rowsXml += `</row>`;

    results.forEach((m, rIdx) => {
      const rowNum = rIdx + 2;
      const sitesText = (m.activeSites || [])
        .map((s) => `${s.label}: ${s.lat}, ${s.lng} (${s.dateStr} | ${s.distanceKm} km)`)
        .join(" | ");
      const vals = [
        m.membershipId,
        m.carpenterName,
        m.mobile,
        m.memberType || "NA",
        m.branchName,
        m.mappedBde,
        m.mappedBdeCode,
        m.latestDistanceKm,
        m.lastScanDate || "NA",
        m.latestLat,
        m.latestLng,
        sitesText,
        m.totalScans,
        m.totalSellingPrice,
        m.totalPointsAwarded,
        m.productSegments,
        m.visitStatusLabel || "Not Met"
      ];
      rowsXml += `<row r="${rowNum}">`;
      vals.forEach((v, cIdx) => {
        const ref = `${colIdxToLetter(cIdx)}${rowNum}`;
        if (numericCols.has(cIdx) && v !== null && v !== undefined && v !== "" && Number.isFinite(Number(v))) {
          rowsXml += `<c r="${ref}"><v>${Number(v)}</v></c>`;
        } else {
          rowsXml += `<c r="${ref}" t="inlineStr"><is><t>${xmlEsc(v)}</t></is></c>`;
        }
      });
      rowsXml += `</row>`;
    });

    const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  <sheetData>${rowsXml}</sheetData>
</worksheet>`;

    const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font>
  </fonts>
  <fills count="3">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF810055"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/>
  </cellXfs>
</styleSheet>`;

    const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Nearby GVLC Members" sheetId="1" r:id="rId1"/></sheets>
</workbook>`;

    const workbookRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

    const blob = buildStoredZip({
      "[Content_Types].xml": contentTypes,
      "_rels/.rels": rootRels,
      "xl/workbook.xml": workbookXml,
      "xl/_rels/workbook.xml.rels": workbookRels,
      "xl/styles.xml": stylesXml,
      "xl/worksheets/sheet1.xml": sheetXml
    });

    const radiusTag = meta.radiusKm ? `${meta.radiusKm}km` : "nearby";
    const dateTag = new Date().toISOString().slice(0, 10);
    const filename = `GVLC_Nearby_Members_${radiusTag}_${dateTag}.xlsx`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 500);
    return filename;
  }


  // =========================================================================
  // V7.0: SMART DESKTOP PRE-AGGREGATION + AUTHENTICITY AUDIT + AT-RISK RADAR
  // Compresses 1.91L+ raw scan rows into ~3,000-6,000 compact per-carpenter cards
  // =========================================================================
  const AT_RISK_SILENT_DAYS = 45;
  const AT_RISK_ACTIVE_WINDOW_DAYS = 180;
  const AUTH_MIN_GPS_SCANS = 10;
  const AUTH_SINGLE_SPOT_PCT = 80;
  const AUTH_SAME_DAY_JUMP_KM = 100;

  function aggregateScanProfiles(rawRows, colMap, masterLookup = null) {
    const groups = new Map();
    let globalMaxScanMs = 0;

    for (let i = 0; i < rawRows.length; i++) {
      const r = rawRows[i];
      const membershipId = colMap.membershipId ? String(r[colMap.membershipId] || "").trim() : "";
      const mobile = colMap.mobile ? XLSXParser.normalizePhone(r[colMap.mobile]) : "";
      if (!membershipId && !mobile) continue;

      const key = membershipId ? `ID::${membershipId.toUpperCase()}` : `MOB::${mobile}`;
      let g = groups.get(key);
      if (!g) {
        const hit = masterLookup
          ? ((membershipId && masterLookup.byId.get(membershipId.toUpperCase())) ||
             (mobile && masterLookup.byMobile.get(mobile)))
          : null;
        g = {
          key,
          membershipId: membershipId || (hit?.gvlcId || ""),
          carpenterName: (colMap.carpenterName ? String(r[colMap.carpenterName] || "").trim() : "") || (hit?.name || ""),
          mobile: mobile || (hit?.mobile || ""),
          memberType: (colMap.memberType ? String(r[colMap.memberType] || "").trim() : "") || (hit?.memberType || ""),
          city: (colMap.city ? String(r[colMap.city] || "").trim() : "") || (hit?.city || ""),
          branchName: colMap.branchName ? String(r[colMap.branchName] || "").trim() : "",
          zone: colMap.zone ? String(r[colMap.zone] || "").trim() : "",
          mappedBde: colMap.mappedBde ? String(r[colMap.mappedBde] || "").trim() : "",
          mappedBdeCode: colMap.mappedBdeCode ? String(r[colMap.mappedBdeCode] || "").trim() : "",
          totalScans: 0,
          gpsScanCount: 0,
          totalSellingPrice: 0,
          kitchenFurnitureValue: 0,
          kitchenFurnitureScans: 0,
          totalPointsAwarded: 0,
          firstScanDateMs: null,
          firstScanDateStr: "",
          lastScanDateMs: null,
          lastScanDateStr: "",
          segMap: new Map(),      // segment -> { scans, mrp, points, skus: Map(sku -> count) }
          pinMap: new Map(),      // "lat4,lng4" -> { lat, lng, count, lastDateMs, lastDateStr }
          dayCoords: new Map()    // dayKey -> [{lat, lng}]
        };
        groups.set(key, g);
      }

      const cName = colMap.carpenterName ? String(r[colMap.carpenterName] || "").trim() : "";
      if (!g.carpenterName && cName) g.carpenterName = cName;
      if (!g.mobile && mobile) g.mobile = mobile;
      const mType = colMap.memberType ? String(r[colMap.memberType] || "").trim() : "";
      if (!g.memberType && mType) g.memberType = mType;
      const cityVal = colMap.city ? String(r[colMap.city] || "").trim() : "";
      if (!g.city && cityVal) g.city = cityVal;
      const brVal = colMap.branchName ? String(r[colMap.branchName] || "").trim() : "";
      if (!g.branchName && brVal) g.branchName = brVal;
      const bdeVal = colMap.mappedBde ? String(r[colMap.mappedBde] || "").trim() : "";
      if (!g.mappedBde && bdeVal) g.mappedBde = bdeVal;
      const bdeCodeVal = colMap.mappedBdeCode ? String(r[colMap.mappedBdeCode] || "").trim() : "";
      if (!g.mappedBdeCode && bdeCodeVal) g.mappedBdeCode = bdeCodeVal;

      const sp = colMap.sellingPrice ? parseNumber(r[colMap.sellingPrice]) : 0;
      const pts = colMap.pointsAwarded ? parseNumber(r[colMap.pointsAwarded]) : 0;
      const seg = colMap.productSegment ? String(r[colMap.productSegment] || "").trim() : "";
      const sku = colMap.productCode ? String(r[colMap.productCode] || "").trim() : "";

      g.totalScans += 1;
      g.totalSellingPrice += sp;
      g.totalPointsAwarded += pts;

      if (seg) {
        let sObj = g.segMap.get(seg);
        if (!sObj) {
          sObj = { segment: seg, scans: 0, mrp: 0, points: 0, skus: new Map() };
          g.segMap.set(seg, sObj);
        }
        sObj.scans += 1;
        sObj.mrp += sp;
        sObj.points += pts;
        if (sku) sObj.skus.set(sku, (sObj.skus.get(sku) || 0) + 1);

        if (isKitchenOrFurnitureSegment(seg)) {
          g.kitchenFurnitureValue += sp;
          g.kitchenFurnitureScans += 1;
        }
      }

      const rawDate = colMap.scanDate ? r[colMap.scanDate] : "";
      const scanMs = XLSXParser.parseDateMs(rawDate);
      const scanStr = scanMs !== null ? XLSXParser.formatMsToDateStr(scanMs) : XLSXParser.formatExcelDate(rawDate);

      if (scanMs !== null) {
        if (scanMs > globalMaxScanMs) globalMaxScanMs = scanMs;
        if (g.firstScanDateMs === null || scanMs < g.firstScanDateMs) {
          g.firstScanDateMs = scanMs;
          g.firstScanDateStr = scanStr;
        }
        if (g.lastScanDateMs === null || scanMs > g.lastScanDateMs) {
          g.lastScanDateMs = scanMs;
          g.lastScanDateStr = scanStr;
        }
      }

      const lat = colMap.latitude ? parseCoord(r[colMap.latitude], -90, 90) : null;
      const lng = colMap.longitude ? parseCoord(r[colMap.longitude], -180, 180) : null;
      if (lat !== null && lng !== null && !(lat === 0 && lng === 0)) {
        g.gpsScanCount += 1;
        // Group pins at 4 decimal places (~11m grid)
        const lat4 = Number(lat.toFixed(4));
        const lng4 = Number(lng.toFixed(4));
        const pKey = `${lat4},${lng4}`;
        let p = g.pinMap.get(pKey);
        if (!p) {
          p = { lat: lat4, lng: lng4, count: 0, lastDateMs: null, lastDateStr: "" };
          g.pinMap.set(pKey, p);
        }
        p.count += 1;
        if (scanMs !== null && (p.lastDateMs === null || scanMs > p.lastDateMs)) {
          p.lastDateMs = scanMs;
          p.lastDateStr = scanStr;
        } else if (!p.lastDateStr && scanStr) {
          p.lastDateStr = scanStr;
        }

        // Track same-day coordinates for jump detection (cap 12 unique spots per day)
        if (scanMs !== null) {
          let dc = g.dayCoords.get(scanMs);
          if (!dc) {
            dc = [];
            g.dayCoords.set(scanMs, dc);
          }
          if (dc.length < 12 && !dc.some((c) => Math.abs(c.lat - lat4) < 0.005 && Math.abs(c.lng - lng4) < 0.005)) {
            dc.push({ lat: lat4, lng: lng4 });
          }
        }
      }
    }

    const refNowMs = globalMaxScanMs > 0 ? globalMaxScanMs : Date.now();
    const silentCutoffMs = refNowMs - AT_RISK_SILENT_DAYS * 24 * 60 * 60 * 1000;
    const activeWindowCutoffMs = refNowMs - AT_RISK_ACTIVE_WINDOW_DAYS * 24 * 60 * 60 * 1000;

    const profiles = [];
    let atRiskCount = 0;
    let suspiciousCount = 0;

    for (const g of groups.values()) {
      const pins = Array.from(g.pinMap.values()).sort((a, b) => (b.lastDateMs || 0) - (a.lastDateMs || 0));
      const latestPin = pins[0] || null;

      // Active distinct sites (>1.5 km within 30 days of latest scan)
      const activeSites = [];
      if (latestPin) {
        activeSites.push({
          label: "Site A",
          lat: latestPin.lat,
          lng: latestPin.lng,
          dateStr: latestPin.lastDateStr || "-",
          count: latestPin.count
        });
        for (let i = 1; i < pins.length && activeSites.length < 6; i++) {
          const p = pins[i];
          if (latestPin.lastDateMs && p.lastDateMs && Math.abs(latestPin.lastDateMs - p.lastDateMs) > MULTI_SITE_WINDOW_MS) {
            continue;
          }
          if (!activeSites.some((s) => haversineKm(s.lat, s.lng, p.lat, p.lng) <= MULTI_SITE_MIN_KM)) {
            activeSites.push({
              label: `Site ${String.fromCharCode(65 + activeSites.length)}`,
              lat: p.lat,
              lng: p.lng,
              dateStr: p.lastDateStr || "-",
              count: p.count
            });
          }
        }
      }

      // Authenticity Red-Flag Computation
      let maxPinCount = 0;
      for (let i = 0; i < pins.length; i++) {
        if (pins[i].count > maxPinCount) maxPinCount = pins[i].count;
      }
      const singleSpotPct = g.gpsScanCount > 0 ? Math.round((maxPinCount / g.gpsScanCount) * 100) : 0;

      let maxSameDayJumpKm = 0;
      for (const coords of g.dayCoords.values()) {
        if (coords.length < 2) continue;
        for (let a = 0; a < coords.length; a++) {
          for (let b = a + 1; b < coords.length; b++) {
            const d = haversineKm(coords[a].lat, coords[a].lng, coords[b].lat, coords[b].lng);
            if (d > maxSameDayJumpKm) maxSameDayJumpKm = d;
          }
        }
      }
      maxSameDayJumpKm = Math.round(maxSameDayJumpKm);

      const authFlags = [];
      if (g.gpsScanCount >= AUTH_MIN_GPS_SCANS && singleSpotPct > AUTH_SINGLE_SPOT_PCT) {
        authFlags.push(`Single-Spot Cluster (${singleSpotPct}% of ${g.gpsScanCount} GPS scans at 1 spot)`);
      }
      if (maxSameDayJumpKm > AUTH_SAME_DAY_JUMP_KM) {
        authFlags.push(`Same-Day Jump (${maxSameDayJumpKm} km in 1 day)`);
      }
      const isSuspicious = authFlags.length > 0;
      if (isSuspicious) suspiciousCount++;

      // At-Risk High-Value Radar (Gold/Platinum or >=25k MRP, active in last 6m, 0 scans in last 45d)
      const tierInfo = classifyTierPool(g.memberType);
      const isHighValue = tierInfo.pool === 1 || g.totalSellingPrice >= 25000;
      const isAtRisk = Boolean(
        isHighValue &&
        g.lastScanDateMs !== null &&
        g.lastScanDateMs < silentCutoffMs &&
        g.lastScanDateMs >= activeWindowCutoffMs
      );
      if (isAtRisk) atRiskCount++;

      // Segment & top SKU breakdown
      const segmentBreakdown = Array.from(g.segMap.values())
        .map((s) => ({
          segment: s.segment,
          scans: s.scans,
          mrp: Math.round(s.mrp),
          points: Math.round(s.points),
          topSkus: Array.from(s.skus.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([code, cnt]) => ({ code, count: cnt }))
        }))
        .sort((a, b) => b.mrp - a.mrp);

      // Keep top 50 pins (prioritizing newest + highest count) so mobile sync stays tiny
      const compactPins = pins.slice(0, 50);

      profiles.push({
        key: g.key,
        membershipId: g.membershipId,
        carpenterName: g.carpenterName,
        mobile: g.mobile,
        memberType: g.memberType || "NA",
        tierPool: tierInfo.pool,
        tierNorm: tierInfo.norm,
        city: g.city || g.branchName || "",
        branchName: g.branchName,
        zone: g.zone,
        mappedBde: g.mappedBde,
        mappedBdeCode: g.mappedBdeCode,
        totalScans: g.totalScans,
        gpsScanCount: g.gpsScanCount,
        totalSellingPrice: Number(g.totalSellingPrice.toFixed(2)),
        kitchenFurnitureValue: Number(g.kitchenFurnitureValue.toFixed(2)),
        kitchenFurnitureScans: g.kitchenFurnitureScans,
        totalPointsAwarded: Number(g.totalPointsAwarded.toFixed(2)),
        firstScanDateMs: g.firstScanDateMs,
        firstScanDateStr: g.firstScanDateStr || "NA",
        lastScanDateMs: g.lastScanDateMs,
        lastScanDateStr: g.lastScanDateStr || "NA",
        latestLat: latestPin ? latestPin.lat : null,
        latestLng: latestPin ? latestPin.lng : null,
        activeSites,
        isContractor: activeSites.length > 1,
        productSegments: segmentBreakdown.map((s) => s.segment).sort().join(", "),
        segmentsArr: segmentBreakdown.map((s) => s.segment),
        segmentBreakdown,
        groupedPins: compactPins,
        singleSpotPct,
        maxSameDayJumpKm,
        authFlags,
        isSuspicious,
        isAtRisk
      });
    }

    return {
      profiles,
      rawRowCount: rawRows.length,
      latestScanDateMs: globalMaxScanMs || null,
      atRiskCount,
      suspiciousCount
    };
  }

  function searchNearbyFromProfiles(profiles, originLat, originLng, radiusKm, filters = {}, masterLookup = null) {
    const fromMs = filters.fromDateMs !== null && filters.fromDateMs !== undefined ? filters.fromDateMs : null;
    const toMs = filters.toDateMs !== null && filters.toDateMs !== undefined ? filters.toDateMs : null;
    const filterBranch = (filters.branch || "").trim().toLowerCase();
    const filterMemberType = (filters.memberType || "").trim().toLowerCase();
    const filterSegsSet = new Set(
      Array.isArray(filters.segments)
        ? filters.segments.map((s) => String(s || "").trim().toLowerCase()).filter(Boolean)
        : []
    );

    const matched = [];
    for (let i = 0; i < profiles.length; i++) {
      const p = profiles[i];
      if (!p.groupedPins || !p.groupedPins.length) continue;

      if (fromMs !== null && (p.lastScanDateMs === null || p.lastScanDateMs < fromMs)) continue;
      if (toMs !== null && (p.firstScanDateMs === null || p.firstScanDateMs > toMs)) continue;

      let mType = p.memberType || "NA";
      if ((mType === "NA" || !mType) && masterLookup) {
        const hit = (p.membershipId && masterLookup.byId.get(p.membershipId.toUpperCase())) ||
                    (p.mobile && masterLookup.byMobile.get(p.mobile));
        if (hit && hit.memberType) mType = hit.memberType;
      }

      if (filterBranch && (p.branchName || "").toLowerCase() !== filterBranch) continue;
      if (filterMemberType && mType.toLowerCase() !== filterMemberType) continue;
      if (filterSegsSet.size > 0 && !(p.segmentsArr || []).some((s) => filterSegsSet.has(s.toLowerCase()))) continue;

      let nearestDist = Infinity;
      let nearestPin = null;
      let qualifyingScans = 0;

      for (let j = 0; j < p.groupedPins.length; j++) {
        const pin = p.groupedPins[j];
        const d = haversineKm(originLat, originLng, pin.lat, pin.lng);
        if (d <= radiusKm) {
          qualifyingScans += pin.count || 1;
          if (d < nearestDist) {
            nearestDist = d;
            nearestPin = pin;
          }
        }
      }
      if (qualifyingScans === 0) continue;

      const latestLat = p.latestLat !== null ? p.latestLat : (nearestPin ? nearestPin.lat : null);
      const latestLng = p.latestLng !== null ? p.latestLng : (nearestPin ? nearestPin.lng : null);
      const latestDist = latestLat !== null ? Number(haversineKm(originLat, originLng, latestLat, latestLng).toFixed(2)) : Number(nearestDist.toFixed(2));

      const sitesWithDist = (p.activeSites || []).map((s) => ({
        ...s,
        distanceKm: Number(haversineKm(originLat, originLng, s.lat, s.lng).toFixed(2))
      }));

      matched.push({
        ...p,
        memberType: mType,
        lastScanDate: p.lastScanDateStr || "NA",
        latestDistanceKm: latestDist,
        nearestDistanceKm: Number(nearestDist.toFixed(2)),
        nearestLat: nearestPin ? nearestPin.lat : latestLat,
        nearestLng: nearestPin ? nearestPin.lng : latestLng,
        activeSites: sitesWithDist,
        qualifyingScans
      });
    }

    matched.sort((a, b) => a.latestDistanceKm - b.latestDistanceKm);
    return {
      results: matched,
      totalUniqueMembersInFile: profiles.length,
      totalRowsProcessed: profiles.length,
      invalidGpsRows: 0
    };
  }

  function getCityCentroidsFromProfiles(profiles) {
    const map = new Map();
    for (let i = 0; i < profiles.length; i++) {
      const p = profiles[i];
      if (p.latestLat === null || p.latestLng === null) continue;
      const label = (p.city || p.branchName || "").trim();
      if (!label) continue;
      const key = label.toLowerCase();
      if (!map.has(key)) map.set(key, { name: label, lats: [], lngs: [], scanCount: 0 });
      const b = map.get(key);
      b.lats.push(p.latestLat);
      b.lngs.push(p.latestLng);
      b.scanCount += p.totalScans || 1;
    }
    const median = (arr) => {
      const s = arr.slice().sort((a, b) => a - b);
      const mid = Math.floor(s.length / 2);
      return s.length % 2 !== 0 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
    };
    return Array.from(map.values())
      .map((b) => ({
        name: b.name,
        lat: Number(median(b.lats).toFixed(6)),
        lng: Number(median(b.lngs).toFixed(6)),
        scanCount: b.scanCount
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  function getFilterOptionsFromProfiles(profiles) {
    const branches = new Set();
    const memberTypes = new Set();
    const segments = new Set();
    for (let i = 0; i < profiles.length; i++) {
      const p = profiles[i];
      if (p.branchName) branches.add(p.branchName);
      memberTypes.add(p.memberType || "NA");
      (p.segmentsArr || []).forEach((s) => segments.add(s));
    }
    return {
      branches: Array.from(branches).sort(),
      memberTypes: Array.from(memberTypes).sort(),
      segments: Array.from(segments).sort()
    };
  }

  function rankMembersForGvlcMeetFromProfiles(profiles, originLat, originLng, radiusKm, masterLookup = null) {
    const nearby = searchNearbyFromProfiles(profiles, originLat, originLng, radiusKm, {}, masterLookup);
    const enrolled = nearby.results.filter((m) => {
      if (m.membershipId && m.membershipId.trim()) return true;
      if (masterLookup && m.mobile && masterLookup.byMobile.has(m.mobile)) return true;
      return false;
    });

    enrolled.sort((a, b) => {
      const pa = a.tierPool || 4;
      const pb = b.tierPool || 4;
      if (pa !== pb) return pa - pb;
      if (pa === 1) {
        if (b.kitchenFurnitureValue !== a.kitchenFurnitureValue) return b.kitchenFurnitureValue - a.kitchenFurnitureValue;
        if (b.totalSellingPrice !== a.totalSellingPrice) return b.totalSellingPrice - a.totalSellingPrice;
        return a.latestDistanceKm - b.latestDistanceKm;
      }
      if (b.totalSellingPrice !== a.totalSellingPrice) return b.totalSellingPrice - a.totalSellingPrice;
      return a.latestDistanceKm - b.latestDistanceKm;
    });

    return enrolled.map((m, idx) => ({ ...m, rank: idx + 1 }));
  }

  return {
    aggregateScanProfiles,
    searchNearbyFromProfiles,
    getCityCentroidsFromProfiles,
    getFilterOptionsFromProfiles,
    rankMembersForGvlcMeetFromProfiles,
    haversineKm,
    isKitchenOrFurnitureSegment,
    classifyTierPool,
    detectSalesColumns,
    normalizeRows,
    enrichMemberTypes,
    searchNearby,
    getCityCentroids,
    rankMembersForGvlcMeet,
    getFilterOptions,
    exportResultsToXlsx
  };
})();
