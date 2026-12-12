// GVLC Co-Pilot v7.0 — Intelligence, 360° Profile, Redemption, Personal Meet & QR P2P Sync Engine
// 100% Zero-CDN, Chrome Extension MV3 & iOS/Android PWA Compatible.

const GVLCv7 = (() => {
  // Cached lookups refreshed after any upload or sync
  let bankVerifiedCache = { ids: new Set(), mobiles: new Set() };
  let personalMeetsCache = { byId: new Map(), byMobile: new Map(), totalRows: 0 };
  let activeProfileMapState = null;

  // =========================================================================
  // 1. 4-PILLAR VERIFICATION & 3-TIER BANK PRIORITY LOGIC
  // =========================================================================
  function resolveBankStatus(member, redemptionsList = null) {
    const gid = String((member && (member.gvlcId || member.membershipId)) || "").trim().toUpperCase();
    const mob = XLSXParser.normalizePhone((member && member.mobile) || "");

    // Priority 1: Redemption Report — ANY BANK TRANSFER row proves bank account is verified
    let hasBankTransfer = false;
    if (Array.isArray(redemptionsList)) {
      hasBankTransfer = redemptionsList.some((r) => r.isBankTransfer);
    } else {
      if (gid && bankVerifiedCache.ids.has(gid)) hasBankTransfer = true;
      else if (mob && bankVerifiedCache.mobiles.has(mob)) hasBankTransfer = true;
    }
    if (hasBankTransfer) {
      return {
        label: "Verified (Bank Transfer)",
        shortLabel: "Verified",
        tone: "ok",
        source: "redemption",
        actionScript: null
      };
    }

    // Priority 2: Detailed Sales Report Bank Verification column
    const rawDsr = String((member && member.bankStatus) || "").trim();
    if (rawDsr) {
      const s = rawDsr.toLowerCase();
      if ((s.includes("verif") || s.includes("approv") || s === "yes" || s === "done") && !s.includes("not") && !s.includes("unverif") && !s.includes("pending")) {
        return { label: rawDsr, shortLabel: "Verified", tone: "ok", source: "dsr", actionScript: null };
      }
      if (s.includes("reject") || s.includes("fail") || s.includes("disapprov")) {
        return { label: rawDsr, shortLabel: "Rejected", tone: "bad", source: "dsr", actionScript: "bank_rejection" };
      }
      if (s.includes("pending") || s.includes("submit") || s.includes("review")) {
        return { label: rawDsr, shortLabel: "Pending", tone: "warn", source: "dsr", actionScript: "bank_verification" };
      }
      if (s.includes("not") || s === "no" || s === "na" || s === "-") {
        return { label: rawDsr, shortLabel: "Not Submitted", tone: "muted", source: "dsr", actionScript: "bank_verification" };
      }
      return { label: rawDsr, shortLabel: rawDsr, tone: "warn", source: "dsr", actionScript: "bank_verification" };
    }

    // Priority 3: Fallback
    return {
      label: "Bank detail data not available",
      shortLabel: "Data N/A",
      tone: "muted",
      source: "none",
      actionScript: null
    };
  }

  function classifySimpleYesNo(val) {
    const s = String(val || "").trim().toLowerCase();
    if (!s || s === "-" || s === "na" || s === "n/a") return { text: "N/A", tone: "muted" };
    if (s === "yes" || s === "y" || s === "true" || s.includes("verif") || s.includes("approv")) return { text: "Yes", tone: "ok" };
    return { text: "No", tone: "bad" };
  }

  function classifyKycPill(val) {
    const raw = String(val || "").trim();
    const s = raw.toLowerCase();
    if (!s || s === "-" || s === "na" || s === "no" || s.includes("not submit")) return { text: raw || "Not Submitted", tone: "muted" };
    if (s.includes("reject") || s.includes("fail")) return { text: raw, tone: "bad" };
    if ((s.includes("verif") || s.includes("approv") || s === "yes") && !s.includes("not") && !s.includes("pending")) return { text: raw, tone: "ok" };
    return { text: raw || "Pending", tone: "warn" };
  }

  function buildFourPillarHtml(member, redemptionsList = null, interactive = false) {
    const cc = classifySimpleYesNo(member?.ccVerified);
    const bde = classifySimpleYesNo(member?.bdeVerified);
    const bank = resolveBankStatus(member, redemptionsList);
    const kyc = classifyKycPill(member?.kycStatus);
    const bankClickable = interactive && bank.actionScript;

    return `
      <div class="v7-pillars-row">
        <span class="v7-pill tone-${cc.tone}" title="Call Centre Verification">📞 CC: <strong>${escapeHtml(cc.text)}</strong></span>
        <span class="v7-pill tone-${bde.tone}" title="BDE Verification">👤 BDE: <strong>${escapeHtml(bde.text)}</strong></span>
        <span class="v7-pill tone-${bank.tone} ${bankClickable ? "v7-pill-clickable" : ""}"
              ${bankClickable ? `data-bank-script="${bank.actionScript}" title="Tap to load matching Bank script"` : `title="${escapeHtml(bank.label)}"`}>
          🏦 Bank: <strong>${escapeHtml(bank.source === "none" ? "Data N/A" : bank.label)}</strong>${bankClickable ? " ↗" : ""}
        </span>
        <span class="v7-pill tone-${kyc.tone}" title="e-KYC Status">🪪 eKYC: <strong>${escapeHtml(kyc.text)}</strong></span>
      </div>
    `;
  }

  // =========================================================================
  // 2. PERSONAL MEET REPORT PARSER & MERGED VISIT ATTRIBUTION
  // =========================================================================
  function parsePersonalMeetRows(sheetResults) {
    const records = [];
    const seen = new Set();

    for (const sheet of sheetResults) {
      const headers = sheet.headers || [];
      const findCol = (patterns) => {
        for (const p of patterns) {
          const hit = headers.find((h) => p.test(String(h || "").trim().toLowerCase()));
          if (hit) return hit;
        }
        return "";
      };

      const colDate = findCol([/date\s*of\s*personal\s*meet/, /meet.*date/, /visit.*date/, /\bdate\b/]);
      const colId = findCol([/membership\s*id/, /gvlc\s*id/, /member\s*id/, /\bid\b/]);
      const colMob = findCol([/member\s*mobile/, /mobile/, /phone/, /contact/]);
      const colSub = findCol([/submitted\s*by/, /visited\s*by/, /officer/, /bde/, /employee/]);
      const colRole = findCol([/^\s*role\s*$/, /designation/]);
      const colPurpose = findCol([/purpose/, /objective/]);
      const colTopic = findCol([/topic/, /discussed/]);
      const colRemarks = findCol([/remark/, /note/, /comment/]);
      const colBranch = findCol([/branch/]);

      for (let i = 0; i < (sheet.rows || []).length; i++) {
        const r = sheet.rows[i];
        const gvlcId = colId ? String(r[colId] || "").trim().toUpperCase() : "";
        const mobile = colMob ? XLSXParser.normalizePhone(r[colMob]) : "";
        if (!gvlcId && !mobile) continue;

        const rawDate = colDate ? r[colDate] : "";
        const dateMs = XLSXParser.parseDateMs(rawDate);
        const dateStr = dateMs !== null ? XLSXParser.formatMsToDateStr(dateMs) : XLSXParser.formatExcelDate(rawDate);
        const submittedBy = colSub ? String(r[colSub] || "").trim() : "";
        const role = colRole ? String(r[colRole] || "").trim() : "";

        const dedupKey = `${gvlcId || mobile}::${dateMs || dateStr}::${submittedBy.toLowerCase()}`;
        if (seen.has(dedupKey)) continue;
        seen.add(dedupKey);

        records.push({
          id: dedupKey,
          gvlcId,
          mobile,
          dateMs,
          dateStr: dateStr || "-",
          submittedBy: submittedBy || "Team Member",
          role,
          purpose: colPurpose ? String(r[colPurpose] || "").trim() : "",
          topic: colTopic ? String(r[colTopic] || "").trim() : "",
          remarks: colRemarks ? String(r[colRemarks] || "").trim() : "",
          branch: colBranch ? String(r[colBranch] || "").trim() : "",
          sheetName: sheet.sheetName || ""
        });
      }
    }
    return records;
  }

  function getMergedVisitInfo(gvlcId, mobile, manualVisitsCache) {
    const cleanId = String(gvlcId || "").trim().toUpperCase();
    const cleanMob = XLSXParser.normalizePhone(mobile || "");

    // Manual tick
    const visitKey = MasterDB.makeVisitKey(cleanId, cleanMob);
    let manualRec = visitKey && manualVisitsCache ? manualVisitsCache.byKey.get(visitKey) : null;
    if (!manualRec && cleanMob && manualVisitsCache) manualRec = manualVisitsCache.byMobile.get(cleanMob);

    // Uploaded Personal Meet Report
    let pmEntry = cleanId ? personalMeetsCache.byId.get(cleanId) : null;
    if (!pmEntry && cleanMob) pmEntry = personalMeetsCache.byMobile.get(cleanMob);

    const manualMs = manualRec && Number.isFinite(manualRec.metAtMs) ? manualRec.metAtMs : null;
    const pmMs = pmEntry && Number.isFinite(pmEntry.lastMeetMs) ? pmEntry.lastMeetMs : null;

    if (manualMs === null && pmMs === null) {
      return { isMet: false, isDueRevisit: false, daysAgo: 0, record: null, submittedBy: "", count90d: 0, history: [] };
    }

    let bestMs, bestDateStr, submittedBy, source;
    if (pmMs !== null && (manualMs === null || pmMs >= manualMs)) {
      bestMs = pmMs;
      bestDateStr = pmEntry.lastMeetStr || XLSXParser.formatMsToDateStr(pmMs);
      submittedBy = pmEntry.submittedBy || "Team";
      source = "report";
    } else {
      bestMs = manualMs;
      bestDateStr = manualRec.metDateStr;
      submittedBy = manualRec.submittedBy || "Manual Tick";
      source = "manual";
    }

    const daysAgo = Math.max(0, Math.floor((Date.now() - bestMs) / (24 * 60 * 60 * 1000)));
    const isDueRevisit = daysAgo > 90;
    const count90d = (pmEntry ? pmEntry.count90d : 0) + (manualMs !== null && daysAgo <= 90 && source === "manual" ? 1 : 0);

    return {
      isMet: true,
      isDueRevisit,
      daysAgo,
      submittedBy,
      source,
      count90d,
      history: pmEntry ? pmEntry.history : [],
      record: {
        id: manualRec ? manualRec.id : visitKey,
        metAtMs: bestMs,
        metDateStr: bestDateStr,
        submittedBy
      }
    };
  }

  // =========================================================================
  // 3. REDEMPTION REPORT PARSER + STUCK REDEMPTIONS ALERT (>7 DAYS)
  // =========================================================================
  function parseRedemptionRows(parsed) {
    const headers = parsed.headers || [];
    const findCol = (patterns) => {
      for (const p of patterns) {
        const hit = headers.find((h) => p.test(String(h || "").trim().toLowerCase()));
        if (hit) return hit;
      }
      return "";
    };

    const colRef = findCol([/reference\s*number/, /ref.*no/, /order.*id/]);
    const colStatus = findCol([/redemption\s*status/, /\bstatus\b/]);
    const colDate = findCol([/^\s*date\s*$/, /redemption\s*date/, /order\s*date/, /\bdate\b/]);
    const colQty = findCol([/quantity/, /\bqty\b/]);
    const colPts = findCol([/points_?paid/, /points/]);
    const colVal = findCol([/^\s*value\s*$/, /amount/, /rupees/]);
    const colProd = findCol([/product_?name/, /product/, /reward/, /item/]);
    const colId = findCol([/membership\s*id/, /gvlc\s*id/, /member\s*id/]);
    const colName = findCol([/member_?name/, /carpenter/, /\bname\b/]);
    const colMob = findCol([/mobile/, /phone/]);
    const colBranch = findCol([/branch/]);
    const colBde = findCol([/mapped_?bde/, /bde/]);
    const colAppBde = findCol([/approved\s*bde/]);
    const colAppBh = findCol([/approved\s*bh/]);

    const out = [];
    for (let i = 0; i < (parsed.rows || []).length; i++) {
      const r = parsed.rows[i];
      const gvlcId = colId ? String(r[colId] || "").trim().toUpperCase() : "";
      const mobile = colMob ? XLSXParser.normalizePhone(r[colMob]) : "";
      if (!gvlcId && !mobile) continue;

      const refNo = colRef ? String(r[colRef] || "").trim() : `ROW-${i + 1}`;
      const productName = colProd ? String(r[colProd] || "").trim() : "";
      const status = colStatus ? String(r[colStatus] || "").trim() : "";
      const rawDate = colDate ? r[colDate] : "";
      const dateMs = XLSXParser.parseDateMs(rawDate);
      const dateStr = dateMs !== null ? XLSXParser.formatMsToDateStr(dateMs) : XLSXParser.formatExcelDate(rawDate);
      const isBankTransfer = /bank\s*transfer/i.test(productName);

      out.push({
        refKey: `${refNo}::${i}`,
        refNo,
        gvlcId,
        memberName: colName ? String(r[colName] || "").trim() : "",
        mobile,
        dateMs,
        dateStr: dateStr || "-",
        productName,
        status,
        qty: colQty ? Number(r[colQty]) || 1 : 1,
        pointsPaid: colPts ? XLSXParser.parsePointsNumber(r[colPts]) : 0,
        value: colVal ? XLSXParser.parsePointsNumber(r[colVal]) : 0,
        branch: colBranch ? String(r[colBranch] || "").trim() : "",
        mappedBde: colBde ? String(r[colBde] || "").trim() : "",
        approvedBde: colAppBde ? String(r[colAppBde] || "").trim() : "",
        approvedBh: colAppBh ? String(r[colAppBh] || "").trim() : "",
        isBankTransfer
      });
    }
    return out;
  }

  function renderRedemptionBadge(status) {
    const s = String(status || "").toLowerCase();
    if (s.includes("deliver") || s.includes("credit") || s.includes("success")) {
      return `<span class="v7-pill tone-ok">✅ ${escapeHtml(status)}</span>`;
    }
    if (s.includes("pending")) {
      return `<span class="v7-pill tone-warn">⏳ ${escapeHtml(status)}</span>`;
    }
    if (s.includes("cancel") || s.includes("reject") || s.includes("fail")) {
      return `<span class="v7-pill tone-bad">❌ ${escapeHtml(status)}</span>`;
    }
    return `<span class="v7-pill tone-muted">${escapeHtml(status || "Unknown")}</span>`;
  }

  function buildRedemptionListHtml(redemptions, cap = 25) {
    if (!redemptions || !redemptions.length) {
      return `<div class="muted-note" style="padding:6px 0;">No redemption entries found in uploaded Redemption Report.</div>`;
    }
    return redemptions.slice(0, cap).map((r) => `
      <div class="v7-red-row">
        <div class="v7-red-top">
          <strong>${r.isBankTransfer ? "🏦 " : "🎁 "}${escapeHtml(r.productName || "Redemption")}</strong>
          ${renderRedemptionBadge(r.status)}
        </div>
        <div class="v7-red-meta">
          <span>📅 ${escapeHtml(r.dateStr)}</span> •
          <span>💰 ₹${Math.round(r.value || 0).toLocaleString("en-IN")} (${Math.round(r.pointsPaid || 0).toLocaleString("en-IN")} pts)</span> •
          <span>Ref: ${escapeHtml(r.refNo)}</span>
        </div>
      </div>
    `).join("") + (redemptions.length > cap ? `<div class="muted-note">Showing latest ${cap} of ${redemptions.length} redemptions.</div>` : "");
  }

  async function openStuckRedemptionsModal(minDays = 7) {
    const modal = document.getElementById("v7ListModal");
    const titleEl = document.getElementById("v7ListModalTitle");
    const summaryEl = document.getElementById("v7ListModalSummary");
    const bodyEl = document.getElementById("v7ListModalBody");
    const actionBtn = document.getElementById("v7ListModalActionBtn");
    if (!modal) return;

    const all = await MasterDB.getAllRedemptions();
    const nowMs = Date.now();
    const pending = all
      .filter((r) => /pending/i.test(r.status || ""))
      .map((r) => {
        const days = r.dateMs ? Math.max(0, Math.floor((nowMs - r.dateMs) / 86400000)) : 0;
        return { ...r, daysPending: days };
      })
      .filter((r) => r.daysPending >= minDays)
      .sort((a, b) => b.daysPending - a.daysPending);

    titleEl.textContent = `⏳ Stuck Redemptions (Pending ≥ ${minDays} Days)`;
    summaryEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
        <span>Found <strong>${pending.length}</strong> stuck request(s)</span>
        <div style="display:flex; gap:5px;">
          <button type="button" class="pill-btn ${minDays === 7 ? "active" : ""}" id="stuckFilter7">≥ 7d</button>
          <button type="button" class="pill-btn ${minDays === 14 ? "active" : ""}" id="stuckFilter14">≥ 14d</button>
          <button type="button" class="pill-btn ${minDays === 0 ? "active" : ""}" id="stuckFilter0">All Pending</button>
        </div>
      </div>
    `;

    actionBtn.classList.remove("hidden");
    actionBtn.textContent = "📋 Copy Bulk Escalation";
    actionBtn.onclick = () => {
      if (!pending.length) { showToast("No stuck redemptions to copy."); return; }
      const lines = [
        `Kindly expedite the following ${pending.length} pending GVLC redemption(s):`,
        ...pending.map((r, i) => `${i + 1}. ${r.gvlcId} (${r.memberName || "-"}) | ${r.productName} ₹${Math.round(r.value)} | Ref: ${r.refNo} | ${r.status} since ${r.dateStr} (${r.daysPending}d)`)
      ];
      copyText(lines.join("\n"));
    };

    if (!pending.length) {
      bodyEl.innerHTML = `<div class="muted-note" style="text-align:center; padding:18px;">✅ Zero pending redemptions older than ${minDays} days!</div>`;
    } else {
      bodyEl.innerHTML = pending.map((r) => `
        <div class="v7-red-row" style="padding:10px; background:#fff; border:1px solid #ead1e1; border-radius:9px; margin-bottom:8px;">
          <div class="v7-red-top">
            <div>
              <strong>${escapeHtml(r.memberName || "Carpenter")}</strong> • <span style="color:#810055; font-weight:700;">${escapeHtml(r.gvlcId)}</span>
            </div>
            <span class="v7-pill tone-bad">${r.daysPending}d Pending</span>
          </div>
          <div class="v7-red-meta" style="margin:4px 0;">
            ${r.isBankTransfer ? "🏦" : "🎁"} <strong>${escapeHtml(r.productName)}</strong> • ₹${Math.round(r.value).toLocaleString("en-IN")} • ${escapeHtml(r.status)} • Req: ${escapeHtml(r.dateStr)} • Ref: ${escapeHtml(r.refNo)}
          </div>
          <div class="reply-actions" style="margin-top:6px;">
            <button type="button" class="btn btn-whatsapp btn-xs v7-stuck-wa" data-mob="${escapeHtml(r.mobile)}" data-msg="${escapeHtml(`नमस्कार ${r.memberName || ""} जी, आपकी GVLC रिडेम्प्शन रिक्वेस्ट (${r.productName} ₹${Math.round(r.value)}, Ref: ${r.refNo}) अभी ${r.status} स्टेज में है। हमने इसे जल्दी क्लियर करवाने के लिए कंपनी में शेयर कर दिया है। धन्यवाद।`)}">💬 Update Carpenter</button>
            <button type="button" class="btn btn-primary btn-xs v7-stuck-prof" data-id="${escapeHtml(r.gvlcId)}" data-mob="${escapeHtml(r.mobile)}">👤 360° Profile</button>
          </div>
        </div>
      `).join("");

      bodyEl.querySelectorAll(".v7-stuck-wa").forEach((b) => {
        b.addEventListener("click", () => openNativeWhatsApp(b.dataset.mob, b.dataset.msg));
      });
      bodyEl.querySelectorAll(".v7-stuck-prof").forEach((b) => {
        b.addEventListener("click", () => {
          modal.classList.add("hidden");
          openCarpenterProfile(b.dataset.id, b.dataset.mob);
        });
      });
    }

    modal.classList.remove("hidden");
    document.getElementById("stuckFilter7").onclick = () => openStuckRedemptionsModal(7);
    document.getElementById("stuckFilter14").onclick = () => openStuckRedemptionsModal(14);
    document.getElementById("stuckFilter0").onclick = () => openStuckRedemptionsModal(0);
  }

  // =========================================================================
  // 4. AT-RISK HIGH-VALUE CARPENTER RADAR MODAL
  // =========================================================================
  async function openAtRiskModal() {
    const modal = document.getElementById("v7ListModal");
    const titleEl = document.getElementById("v7ListModalTitle");
    const summaryEl = document.getElementById("v7ListModalSummary");
    const bodyEl = document.getElementById("v7ListModalBody");
    const actionBtn = document.getElementById("v7ListModalActionBtn");
    if (!modal) return;

    const profiles = await MasterDB.getAllScanProfiles();
    const atRisk = profiles
      .filter((p) => p.isAtRisk)
      .sort((a, b) => (b.totalSellingPrice || 0) - (a.totalSellingPrice || 0));

    titleEl.textContent = "⚠️ At-Risk High-Value Carpenters (Silent >45d)";
    summaryEl.innerHTML = `<strong>${atRisk.length}</strong> high-value carpenter(s) active in last 6 months with 0 scans in the last 45 days.`;
    actionBtn.classList.add("hidden");

    if (!atRisk.length) {
      bodyEl.innerHTML = `<div class="muted-note" style="text-align:center; padding:18px;">No At-Risk high-value carpenters detected yet. Upload your Scan Sales Report in 📍 Locator first.</div>`;
    } else {
      bodyEl.innerHTML = atRisk.slice(0, 120).map((p) => `
        <div class="v7-red-row" style="padding:10px; background:#fff; border:1px solid #fcd34d; border-left:4px solid #f59e0b; border-radius:9px; margin-bottom:8px;">
          <div class="v7-red-top">
            <div><strong>${escapeHtml(p.carpenterName || "Member")}</strong> • <span style="color:#810055;">${escapeHtml(p.membershipId)}</span></div>
            <span class="v7-pill tone-warn">${escapeHtml(p.memberType || "High-Value")}</span>
          </div>
          <div class="v7-red-meta" style="margin:4px 0;">
            💰 MRP: <strong>₹${Math.round(p.totalSellingPrice).toLocaleString("en-IN")}</strong> • Last Scan: <strong>${escapeHtml(p.lastScanDateStr)}</strong> • ${escapeHtml(p.city || p.branchName || "-")}
          </div>
          <div class="reply-actions" style="margin-top:6px;">
            <button type="button" class="btn btn-whatsapp btn-xs v7-ar-wa" data-mob="${escapeHtml(p.mobile)}">💬 WhatsApp</button>
            ${p.mobile ? `<a class="btn btn-call btn-xs" href="tel:+91${escapeHtml(p.mobile)}" style="text-decoration:none; flex:0 0 38px; padding:0;">📞</a>` : ""}
            <button type="button" class="btn btn-primary btn-xs v7-ar-prof" data-id="${escapeHtml(p.membershipId)}" data-mob="${escapeHtml(p.mobile)}">👤 360° Profile</button>
          </div>
        </div>
      `).join("");

      bodyEl.querySelectorAll(".v7-ar-wa").forEach((b) => {
        b.addEventListener("click", () => openNativeWhatsApp(b.dataset.mob, ""));
      });
      bodyEl.querySelectorAll(".v7-ar-prof").forEach((b) => {
        b.addEventListener("click", () => {
          modal.classList.add("hidden");
          openCarpenterProfile(b.dataset.id, b.dataset.mob);
        });
      });
    }
    modal.classList.remove("hidden");
  }

  // =========================================================================
  // 5. 360° CARPENTER PROFILE & AUTHENTICITY AUDIT + LAZY INDIVIDUAL SCAN MAP
  // =========================================================================
  async function openCarpenterProfile(gvlcId, mobile) {
    const modal = document.getElementById("v7ProfileModal");
    const bodyEl = document.getElementById("v7ProfileBody");
    const titleEl = document.getElementById("v7ProfileTitle");
    if (!modal || !bodyEl) return;

    titleEl.textContent = "👤 360° Carpenter Profile";
    bodyEl.innerHTML = `<div class="muted-note" style="padding:18px; text-align:center;">⏳ Loading 360° profile...</div>`;
    modal.classList.remove("hidden");

    const cleanId = String(gvlcId || "").trim().toUpperCase();
    const cleanMob = XLSXParser.normalizePhone(mobile || "");

    let member = null;
    if (cleanMob) member = await MasterDB.findByMobile(cleanMob);
    if (!member && cleanId) member = await MasterDB.findByGvlcId(cleanId);

    const finalId = (member && member.gvlcId) || cleanId;
    const finalMob = (member && member.mobile) || cleanMob;

    const scanProf = await MasterDB.getScanProfileByIdOrMobile(finalId, finalMob);
    const redemptions = await MasterDB.getRedemptionsByGvlcId(finalId, finalMob);
    const manualVisits = await MasterDB.getAllVisitsMap();
    const visitInfo = getMergedVisitInfo(finalId, finalMob, manualVisits);

    const displayName = (member && member.name) || (scanProf && scanProf.carpenterName) || "GVLC Carpenter";
    titleEl.textContent = `👤 ${displayName} (${finalId || finalMob || "Profile"})`;

    // Verification 4-Pillar Bar
    const pillarsHtml = buildFourPillarHtml(member || { gvlcId: finalId, mobile: finalMob }, redemptions, false);

    // Authenticity & At-Risk Audit Box
    let auditHtml = "";
    if (scanProf) {
      const flagPills = [];
      if (scanProf.isSuspicious) {
        (scanProf.authFlags || []).forEach((fl) => {
          flagPills.push(`<div class="v7-audit-alert bad">🚩 <strong>Red Flag:</strong> ${escapeHtml(fl)}</div>`);
        });
      } else if (scanProf.gpsScanCount > 0) {
        flagPills.push(`<div class="v7-audit-alert ok">✅ <strong>Genuine Scan Pattern</strong> (${scanProf.groupedPins.length} distinct GPS spot(s) • Max single-spot: ${scanProf.singleSpotPct}% • Max same-day jump: ${scanProf.maxSameDayJumpKm} km)</div>`);
      }
      if (scanProf.isAtRisk) {
        flagPills.push(`<div class="v7-audit-alert warn">⚠️ <strong>At-Risk High-Value Carpenter:</strong> Silent &gt;45 days (Last scan: ${escapeHtml(scanProf.lastScanDateStr)})</div>`);
      }
      auditHtml = flagPills.join("");
    }

    // Lifecycle Grid
    const enrollStr = (member && member.enrollmentDateStr) || "-";
    const firstLoginStr = (member && member.firstLoginDateStr) || "-";
    const firstScanStr = (scanProf && scanProf.firstScanDateStr) || (member && member.firstScanDateStr) || "-";
    const lastScanStr = (scanProf && scanProf.lastScanDateStr) || "-";
    const tierStr = (member && member.memberType) || (scanProf && scanProf.memberType) || "NA";
    const cityStr = (member && member.city) || (scanProf && scanProf.city) || "-";
    const bdeStr = (scanProf && scanProf.mappedBde) || "-";
    const lastMeetLabel = visitInfo.isMet
      ? `${visitInfo.record.metDateStr} (by ${visitInfo.submittedBy})`
      : "Not Met Yet";

    // Segment & Product Breakdown
    let segHtml = `<div class="muted-note">No scan sales data linked for this carpenter yet.</div>`;
    if (scanProf && scanProf.segmentBreakdown && scanProf.segmentBreakdown.length) {
      segHtml = `
        <div class="v7-seg-table-wrap">
          <table class="v7-seg-table">
            <thead><tr><th>Segment</th><th>Scans</th><th>MRP (₹)</th><th>Top SKUs</th></tr></thead>
            <tbody>
              ${scanProf.segmentBreakdown.map((s) => `
                <tr>
                  <td><strong>${escapeHtml(s.segment)}</strong></td>
                  <td>${s.scans.toLocaleString("en-IN")}</td>
                  <td>₹${Math.round(s.mrp).toLocaleString("en-IN")}</td>
                  <td style="font-size:11px; color:#543848;">${(s.topSkus || []).map((k) => `${escapeHtml(k.code)} (${k.count})`).join(", ") || "-"}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    }

    // Personal Meet History
    const meetHistoryHtml = (visitInfo.history && visitInfo.history.length)
      ? visitInfo.history.slice(0, 12).map((h) => `
          <div class="v7-red-row">
            <div class="v7-red-top">
              <strong>📅 ${escapeHtml(h.dateStr)}</strong>
              <span class="v7-pill tone-ok">👤 ${escapeHtml(h.submittedBy)}${h.role ? ` (${escapeHtml(h.role)})` : ""}</span>
            </div>
            <div class="v7-red-meta">${escapeHtml(h.purpose || h.topic || h.remarks || "Personal Meeting")}</div>
          </div>
        `).join("")
      : `<div class="muted-note">No uploaded Personal Meet records for this carpenter.</div>`;

    const hasPins = Boolean(scanProf && scanProf.groupedPins && scanProf.groupedPins.length > 0);

    bodyEl.innerHTML = `
      <div class="v7-prof-header-actions">
        <div style="font-size:12.5px; color:#4a3542;">
          <strong>ID:</strong> ${escapeHtml(finalId || "N/A")} &nbsp;|&nbsp; <strong>Mobile:</strong> ${escapeHtml(finalMob || "N/A")} &nbsp;|&nbsp; <strong>Tier:</strong> ${escapeHtml(tierStr)}
        </div>
        <div style="display:flex; gap:6px; margin-top:6px;">
          ${finalMob ? `<button type="button" class="btn btn-whatsapp btn-xs" id="v7ProfWaBtn">💬 WhatsApp</button>` : ""}
          ${finalMob ? `<a class="btn btn-call btn-xs" href="tel:+91${escapeHtml(finalMob)}" style="text-decoration:none;">📞 Call</a>` : ""}
          ${hasPins ? `<button type="button" class="btn btn-plum-soft btn-xs" id="v7ProfLoadMapBtn">🗺️ Load Scan History Map (${scanProf.groupedPins.length} Pins)</button>` : ""}
        </div>
      </div>

      ${pillarsHtml}
      ${auditHtml}

      <div id="v7ProfScanMapBox" class="v7-prof-map-box hidden"></div>

      <div class="v7-section-title">📅 Lifecycle &amp; Field Summary</div>
      <div class="v7-lifecycle-grid">
        <div><span>Enrollment</span><strong>${escapeHtml(enrollStr)}</strong></div>
        <div><span>First Login</span><strong>${escapeHtml(firstLoginStr)}</strong></div>
        <div><span>First Scan</span><strong>${escapeHtml(firstScanStr)}</strong></div>
        <div><span>Latest Scan</span><strong>${escapeHtml(lastScanStr)}</strong></div>
        <div><span>City / BDE</span><strong>${escapeHtml(cityStr)} / ${escapeHtml(bdeStr)}</strong></div>
        <div><span>Last Meet (90d: ${visitInfo.count90d})</span><strong>${escapeHtml(lastMeetLabel)}</strong></div>
      </div>

      ${scanProf ? `
      <div class="loc-stats" style="margin:8px 0;">
        <div><div class="loc-stat-val">${scanProf.totalScans.toLocaleString("en-IN")}</div><div class="loc-stat-lbl">Total Scans</div></div>
        <div><div class="loc-stat-val">₹${Math.round(scanProf.totalSellingPrice).toLocaleString("en-IN")}</div><div class="loc-stat-lbl">Total MRP</div></div>
        <div><div class="loc-stat-val">${Math.round(scanProf.totalPointsAwarded).toLocaleString("en-IN")}</div><div class="loc-stat-lbl">Scan Points</div></div>
      </div>` : ""}

      <div class="v7-section-title">📦 Segment &amp; Product Breakdown</div>
      ${segHtml}

      <div class="v7-section-title">🏦 Redemption History (${redemptions.length})</div>
      ${buildRedemptionListHtml(redemptions, 25)}

      <div class="v7-section-title">🤝 Personal Meet History (${visitInfo.history.length})</div>
      ${meetHistoryHtml}
    `;

    const waBtn = document.getElementById("v7ProfWaBtn");
    if (waBtn) waBtn.onclick = () => openNativeWhatsApp(finalMob, "");

    const mapBtn = document.getElementById("v7ProfLoadMapBtn");
    if (mapBtn && hasPins) {
      mapBtn.onclick = () => {
        const box = document.getElementById("v7ProfScanMapBox");
        if (!box.classList.contains("hidden")) {
          box.classList.add("hidden");
          mapBtn.textContent = `🗺️ Load Scan History Map (${scanProf.groupedPins.length} Pins)`;
          return;
        }
        box.classList.remove("hidden");
        mapBtn.textContent = "🗺️ Hide Scan Map";
        renderIndividualScanMap(box, scanProf.groupedPins);
      };
    }
  }

  // Lazy-loaded zero-dependency individual carpenter GPS scan history map
  function renderIndividualScanMap(container, pins) {
    if (!pins || !pins.length) return;
    let minLat = 90, maxLat = -90, minLng = 180, maxLng = -180;
    pins.forEach((p) => {
      if (p.lat < minLat) minLat = p.lat;
      if (p.lat > maxLat) maxLat = p.lat;
      if (p.lng < minLng) minLng = p.lng;
      if (p.lng > maxLng) maxLng = p.lng;
    });
    const cLat = (minLat + maxLat) / 2;
    const cLng = (minLng + maxLng) / 2;
    const spanKm = Math.max(1, GVLCLocator.haversineKm(minLat, minLng, maxLat, maxLng));
    const zoom = spanKm > 150 ? 7 : spanKm > 60 ? 9 : spanKm > 20 ? 11 : spanKm > 5 ? 12 : 14;

    container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 9px; background:#faf6f8; border-bottom:1px solid #ead1e1; font-size:11.5px; font-weight:700; color:#810055;">
        <span>📍 Historical GPS Scan Pins (${pins.length} spots • Span ~${Math.round(spanKm)} km)</span>
        <a href="https://maps.google.com/?q=${pins[0].lat},${pins[0].lng}" target="_blank" rel="noopener" style="color:#1d4ed8; text-decoration:none;">Open Latest ↗</a>
      </div>
      <div id="v7MiniMapStage" style="position:relative; width:100%; height:260px; overflow:hidden; background:#eef2f6;"></div>
      <div id="v7MiniMapPinInfo" style="padding:6px 9px; font-size:11.5px; background:#fff; border-top:1px solid #ead1e1; color:#3b2a34;">
        Tap any numbered pin to inspect scan count &amp; latest date at that location.
      </div>
    `;

    const stage = document.getElementById("v7MiniMapStage");
    const infoEl = document.getElementById("v7MiniMapPinInfo");
    const w = stage.clientWidth || 340;
    const h = 260;
    const TILE = 256;

    const toPx = (lat, lng, z) => {
      const scale = TILE * Math.pow(2, z);
      const sin = Math.sin((Math.max(-85, Math.min(85, lat)) * Math.PI) / 180);
      return {
        x: ((lng + 180) / 360) * scale,
        y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale
      };
    };

    const centerPx = toPx(cLat, cLng, zoom);
    const left = centerPx.x - w / 2;
    const top = centerPx.y - h / 2;
    const maxTile = Math.pow(2, zoom);

    // Load CARTO light tiles (clean & MV3 friendly)
    for (let tx = Math.floor(left / TILE) - 1; tx <= Math.floor((left + w) / TILE) + 1; tx++) {
      for (let ty = Math.floor(top / TILE) - 1; ty <= Math.floor((top + h) / TILE) + 1; ty++) {
        if (ty < 0 || ty >= maxTile) continue;
        const wx = ((tx % maxTile) + maxTile) % maxTile;
        const img = document.createElement("img");
        img.src = `https://a.basemaps.cartocdn.com/light_all/${zoom}/${wx}/${ty}.png`;
        img.referrerPolicy = "strict-origin-when-cross-origin";
        img.style.cssText = `position:absolute; width:256px; height:256px; left:${Math.round(tx * TILE - left)}px; top:${Math.round(ty * TILE - top)}px; pointer-events:none;`;
        stage.appendChild(img);
      }
    }

    // Plot grouped pins with scan counts
    pins.forEach((p, idx) => {
      const pt = toPx(p.lat, p.lng, zoom);
      const sx = pt.x - left;
      const sy = pt.y - top;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "v7-mini-pin" + (idx === 0 ? " latest" : "");
      btn.style.left = `${sx.toFixed(1)}px`;
      btn.style.top = `${sy.toFixed(1)}px`;
      btn.textContent = p.count > 99 ? "99+" : String(p.count);
      btn.title = `${p.count} scan(s) • Latest: ${p.lastDateStr}`;
      btn.onclick = () => {
        infoEl.innerHTML = `<strong>📍 Spot #${idx + 1}:</strong> ${p.count} scan(s) • Latest: <strong>${escapeHtml(p.lastDateStr || "-")}</strong> • GPS: <code>${p.lat}, ${p.lng}</code> <a href="https://maps.google.com/?q=${p.lat},${p.lng}" target="_blank" rel="noopener" style="margin-left:6px; color:#810055; font-weight:700;">Maps ↗</a>`;
      };
      stage.appendChild(btn);
    });
  }

  // =========================================================================
  // 6. PURE-JS QR CODE RENDERER (Zero External CDN — 100% MV3 Compliant)
  // Generates crisp Version 2 (25x25) QR Code for short sync codes ("GVLC-XXXXXX")
  // =========================================================================
  function drawSimpleQRCode(canvas, text) {
    // Minimal Reed-Solomon + Byte-mode QR Version 2-L (up to 32 ASCII bytes)
    const dataBytes = Array.from(new TextEncoder().encode(text));
    const version = 2;
    const size = 25;
    const totalCodewords = 44;
    const dataCodewords = 34;
    const ecCodewords = 10;

    // Encode byte mode bitstream
    const bits = [];
    const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    pushBits(4, 4); // Byte mode
    pushBits(dataBytes.length, 8);
    dataBytes.forEach((b) => pushBits(b, 8));
    pushBits(0, Math.min(4, dataCodewords * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);
    const bytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      bytes.push(b);
    }
    const pads = [0xec, 0x11];
    let pi = 0;
    while (bytes.length < dataCodewords) bytes.push(pads[pi++ % 2]);

    // GF(256) Reed-Solomon for 10 EC codewords
    const exp = new Uint8Array(512);
    const log = new Uint8Array(256);
    let x = 1;
    for (let i = 0; i < 255; i++) {
      exp[i] = x;
      log[x] = i;
      x <<= 1;
      if (x & 256) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) exp[i] = exp[i - 255];
    const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : exp[log[a] + log[b]]);

    let gen = [1];
    for (let i = 0; i < ecCodewords; i++) {
      const next = new Array(gen.length + 1).fill(0);
      for (let j = 0; j < gen.length; j++) {
        next[j] ^= gen[j];
        next[j + 1] ^= gfMul(gen[j], exp[i]);
      }
      gen = next;
    }

    const msg = bytes.concat(new Array(ecCodewords).fill(0));
    for (let i = 0; i < dataCodewords; i++) {
      const coef = msg[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) msg[i + j] ^= gfMul(gen[j], coef);
      }
    }
    const allBytes = bytes.concat(msg.slice(dataCodewords));

    // Build 25x25 matrix
    const mat = Array.from({ length: size }, () => new Array(size).fill(null));
    const setMod = (r, c, v) => { if (r >= 0 && r < size && c >= 0 && c < size) mat[r][c] = v ? 1 : 0; };
    const drawFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inB = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const dark = inB && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
          setMod(r0 + r, c0 + c, dark);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment pattern at (18,18) for Version 2
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        setMod(18 + r, 18 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
      }
    }
    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setMod(6, i, i % 2 === 0);
      setMod(i, 6, i % 2 === 0);
    }
    // Dark module & reserve format info
    setMod(size - 8, 8, 1);
    for (let i = 0; i < 9; i++) {
      if (mat[8][i] === null) mat[8][i] = 0;
      if (mat[i][8] === null) mat[i][8] = 0;
    }
    for (let i = size - 8; i < size; i++) {
      if (mat[8][i] === null) mat[8][i] = 0;
      if (mat[i][8] === null) mat[i][8] = 0;
    }

    // Place data bits with mask 0 ((r + c) % 2 === 0)
    const allBits = [];
    allBytes.forEach((b) => { for (let i = 7; i >= 0; i--) allBits.push((b >>> i) & 1); });
    let bi = 0;
    let up = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let k = 0; k < size; k++) {
        const row = up ? size - 1 - k : k;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (mat[row][c] === null) {
            const bit = bi < allBits.length ? allBits[bi++] : 0;
            mat[row][c] = bit ^ ((row + c) % 2 === 0 ? 1 : 0);
          }
        }
      }
      up = !up;
    }

    // Format info for EC Level L (01) + Mask 0 (000) -> 0x77c4
    const fmt = 0x77c4;
    const fBits = [];
    for (let i = 14; i >= 0; i--) fBits.push((fmt >>> i) & 1);
    const coords1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    const coords2 = [[size-1,8],[size-2,8],[size-3,8],[size-4,8],[size-5,8],[size-6,8],[size-7,8],[8,size-8],[8,size-7],[8,size-6],[8,size-5],[8,size-4],[8,size-3],[8,size-2],[8,size-1]];
    for (let i = 0; i < 15; i++) {
      mat[coords1[i][0]][coords1[i][1]] = fBits[i];
      mat[coords2[i][0]][coords2[i][1]] = fBits[i];
    }

    // Render to canvas
    const scale = 6;
    const quiet = 3;
    const dim = (size + quiet * 2) * scale;
    canvas.width = dim;
    canvas.height = dim;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, dim, dim);
    ctx.fillStyle = "#1f141b";
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (mat[r][c]) ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
      }
    }
  }

  // =========================================================================
  // 7. QR CODE PEER-TO-PEER SYNC (NATIVE WEBRTC + PEERJS SIGNALING)
  //    + 1-TAP COMPRESSED SNAPSHOT (.gvlc.gz) FALLBACK
  // =========================================================================
  const CHUNK_SIZE = 500;
  let activeSyncWs = null;
  let activeSyncPc = null;

  function stopActiveSync() {
    try { if (activeSyncPc) activeSyncPc.close(); } catch (e) {}
    try { if (activeSyncWs) activeSyncWs.close(); } catch (e) {}
    activeSyncPc = null;
    activeSyncWs = null;
  }

  async function buildFullSyncSnapshot() {
    const members = await MasterDB.getAllMembers();
    const scanProfiles = await MasterDB.getAllScanProfiles();
    const personalMeets = await MasterDB.getAllPersonalMeets();
    const redemptions = await MasterDB.getAllRedemptions();
    const meta = {
      masterInfo: await MasterDB.getMasterInfo(),
      scanInfo: await MasterDB.getScanProfilesInfo(),
      pmSlots: await MasterDB.getPersonalMeetSlotsMeta(),
      redInfo: await MasterDB.getRedemptionsInfo()
    };
    return { version: "7.0", exportedAt: Date.now(), meta, members, scanProfiles, personalMeets, redemptions };
  }

  async function applyFullSyncSnapshot(snap, onProgress) {
    const datasets = [
      { store: MasterDB.STORE_MEMBERS, rows: snap.members || [], label: "DSR Accounts" },
      { store: MasterDB.STORE_SCAN_PROFILES, rows: snap.scanProfiles || [], label: "Scan Profiles" },
      { store: MasterDB.STORE_PERSONAL_MEETS, rows: snap.personalMeets || [], label: "Personal Meets" },
      { store: MasterDB.STORE_REDEMPTIONS, rows: snap.redemptions || [], label: "Redemptions" }
    ];
    const totalRows = datasets.reduce((acc, d) => acc + d.rows.length, 0);
    let done = 0;

    for (const d of datasets) {
      await MasterDB.clearStore(d.store);
      for (let i = 0; i < d.rows.length; i += CHUNK_SIZE) {
        const slice = d.rows.slice(i, i + CHUNK_SIZE);
        await MasterDB.putBatch(d.store, slice, CHUNK_SIZE);
        done += slice.length;
        if (onProgress) onProgress(done, totalRows, `Saving ${d.label}...`);
      }
    }

    if (snap.meta) {
      if (snap.meta.masterInfo) await MasterDB.putMeta("master_info", snap.meta.masterInfo);
      if (snap.meta.scanInfo) await MasterDB.putMeta("scan_profiles_info", snap.meta.scanInfo);
      if (snap.meta.pmSlots) await MasterDB.putMeta("personal_meet_slots", { slots: snap.meta.pmSlots });
      if (snap.meta.redInfo) await MasterDB.putMeta("redemptions_info", snap.meta.redInfo);
    }
    await refreshAllCachesAndUI();
  }

  // Export compressed .gvlc.gz file (guaranteed offline fallback!)
  async function exportCompressedSyncFile(statusEl) {
    statusEl.textContent = "⏳ Packing all 4 datasets into compressed sync file...";
    const snap = await buildFullSyncSnapshot();
    const jsonBytes = new TextEncoder().encode(JSON.stringify(snap));
    let blob;
    let ext = ".gvlc.json";
    if (typeof CompressionStream !== "undefined") {
      const cs = new CompressionStream("gzip");
      const writer = cs.writable.getWriter();
      writer.write(jsonBytes);
      writer.close();
      const gzBuf = await new Response(cs.readable).arrayBuffer();
      blob = new Blob([gzBuf], { type: "application/gzip" });
      ext = ".gvlc.gz";
    } else {
      blob = new Blob([jsonBytes], { type: "application/json" });
    }
    const dateTag = new Date().toISOString().slice(0, 10);
    const fileName = `GVLC_Sync_Snapshot_${dateTag}${ext}`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 600);
    const mb = (blob.size / (1024 * 1024)).toFixed(2);
    statusEl.textContent = `✅ Exported ${fileName} (${mb} MB) — contains ${snap.members.length} DSR, ${snap.scanProfiles.length} Scan Profiles, ${snap.personalMeets.length} Meets, ${snap.redemptions.length} Redemptions.`;
    showToast(`Exported ${fileName} (${mb} MB)!`);
  }

  async function importCompressedSyncFile(file, statusEl, progBarEl) {
    if (!file) return;
    statusEl.textContent = `⏳ Reading ${file.name}...`;
    try {
      let jsonText = "";
      if (file.name.toLowerCase().endsWith(".gz")) {
        const buf = await file.arrayBuffer();
        const ds = new DecompressionStream("gzip");
        const writer = ds.writable.getWriter();
        writer.write(new Uint8Array(buf));
        writer.close();
        const out = await new Response(ds.readable).arrayBuffer();
        jsonText = new TextDecoder("utf-8").decode(out);
      } else {
        jsonText = await file.text();
      }
      const snap = JSON.parse(jsonText);
      await applyFullSyncSnapshot(snap, (done, total, label) => {
        const pct = total ? Math.round((done / total) * 100) : 100;
        if (progBarEl) progBarEl.style.width = `${pct}%`;
        statusEl.textContent = `⏳ ${label} (${done.toLocaleString("en-IN")} / ${total.toLocaleString("en-IN")} • ${pct}%)`;
      });
      if (progBarEl) progBarEl.style.width = "100%";
      statusEl.textContent = `✅ Sync complete! All 4 datasets updated on this device.`;
      showToast("All 4 datasets synced cleanly!");
    } catch (err) {
      statusEl.textContent = `❌ Import failed: ${err.message}`;
    }
  }

  // Native WebRTC DataChannel P2P Sync (Desktop Sender)
  async function startQrP2PSender(qrCanvas, codeDisplayEl, statusEl, progBarEl) {
    stopActiveSync();
    const code = "GVLC-" + Math.random().toString(36).substring(2, 6).toUpperCase() + Math.floor(10 + Math.random() * 89);
    const token = Math.random().toString(36).substring(2, 12);

    drawSimpleQRCode(qrCanvas, code);
    qrCanvas.classList.remove("hidden");
    codeDisplayEl.innerHTML = `Sync Code: <strong style="font-size:16px; letter-spacing:1.5px; color:#810055;">${code}</strong>`;
    statusEl.textContent = "⏳ Connecting to P2P signaling relay (zero data stored on server)...";

    const snap = await buildFullSyncSnapshot();
    const queue = [
      { store: MasterDB.STORE_MEMBERS, rows: snap.members, label: "DSR Accounts" },
      { store: MasterDB.STORE_SCAN_PROFILES, rows: snap.scanProfiles, label: "Scan Profiles" },
      { store: MasterDB.STORE_PERSONAL_MEETS, rows: snap.personalMeets, label: "Personal Meets" },
      { store: MasterDB.STORE_REDEMPTIONS, rows: snap.redemptions, label: "Redemptions" }
    ];
    const totalRows = queue.reduce((a, q) => a + q.rows.length, 0);

    const wsUrl = `wss://0.peerjs.com/peerjs?key=peerjs&id=${encodeURIComponent(code)}&token=${token}`;
    const ws = new WebSocket(wsUrl);
    activeSyncWs = ws;

    ws.onopen = () => {
      statusEl.textContent = `📡 Ready! Scan this QR code or enter "${code}" on your iPhone PWA (${totalRows.toLocaleString("en-IN")} records queued).`;
    };
    ws.onerror = () => {
      statusEl.textContent = "⚠️ P2P relay unreachable (firewall/offline). Use the 1-Tap Compressed Sync File (.gvlc.gz) button below instead!";
    };

    ws.onmessage = async (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch (e) { return; }
      if (msg.type === "OFFER" && msg.payload && msg.payload.sdp) {
        const remoteId = msg.src;
        statusEl.textContent = "🔗 Mobile device connected! Establishing encrypted WebRTC tunnel...";
        const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
        activeSyncPc = pc;

        pc.onicecandidate = (ce) => {
          if (ce.candidate && ws.readyState === 1) {
            ws.send(JSON.stringify({ type: "CANDIDATE", dst: remoteId, payload: { candidate: ce.candidate, type: "data", connectionId: msg.payload.connectionId } }));
          }
        };

        pc.ondatachannel = (dce) => {
          const dc = dce.channel;
          let qIdx = 0;
          let rIdx = 0;
          let sentTotal = 0;

          const sendNext = () => {
            while (qIdx < queue.length && rIdx >= queue[qIdx].rows.length) {
              qIdx++;
              rIdx = 0;
            }
            if (qIdx >= queue.length) {
              dc.send(JSON.stringify({ type: "DONE", meta: snap.meta }));
              statusEl.textContent = `✅ P2P Sync Complete! Streamed ${sentTotal.toLocaleString("en-IN")} records directly to Mobile.`;
              if (progBarEl) progBarEl.style.width = "100%";
              showToast("QR P2P Sync Complete!");
              setTimeout(stopActiveSync, 1500);
              return;
            }
            const cur = queue[qIdx];
            const slice = cur.rows.slice(rIdx, rIdx + CHUNK_SIZE);
            const isFirst = rIdx === 0;
            rIdx += slice.length;
            sentTotal += slice.length;
            const pct = totalRows ? Math.round((sentTotal / totalRows) * 100) : 100;
            if (progBarEl) progBarEl.style.width = `${pct}%`;
            statusEl.textContent = `📤 Streaming ${cur.label}: ${sentTotal.toLocaleString("en-IN")} / ${totalRows.toLocaleString("en-IN")} (${pct}%)`;
            dc.send(JSON.stringify({ type: "CHUNK", store: cur.store, clearFirst: isFirst, rows: slice, sentTotal, totalRows, label: cur.label }));
          };

          dc.onopen = () => {
            dc.send(JSON.stringify({ type: "START", totalRows }));
          };
          dc.onmessage = (me) => {
            try {
              const ack = JSON.parse(me.data);
              if (ack.type === "ACK") sendNext();
            } catch (e) {}
          };
        };

        await pc.setRemoteDescription(new RTCSessionDescription(msg.payload.sdp));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        ws.send(JSON.stringify({ type: "ANSWER", dst: remoteId, payload: { sdp: pc.localDescription, type: "data", connectionId: msg.payload.connectionId } }));
      } else if (msg.type === "CANDIDATE" && activeSyncPc && msg.payload && msg.payload.candidate) {
        try { await activeSyncPc.addIceCandidate(new RTCIceCandidate(msg.payload.candidate)); } catch (e) {}
      }
    };
  }

  // Native WebRTC DataChannel P2P Sync (Mobile Receiver)
  async function connectQrP2PReceiver(desktopCode, statusEl, progBarEl) {
    const targetId = String(desktopCode || "").trim().toUpperCase();
    if (!targetId) {
      showToast("Enter the Sync Code shown on Desktop (e.g. GVLC-XXXX).");
      return;
    }
    stopActiveSync();
    const myId = "MOB-" + Math.random().toString(36).substring(2, 8).toUpperCase();
    const token = Math.random().toString(36).substring(2, 12);
    const connId = "dc_" + Date.now();

    statusEl.textContent = `⏳ Connecting to Desktop (${targetId})...`;
    const ws = new WebSocket(`wss://0.peerjs.com/peerjs?key=peerjs&id=${encodeURIComponent(myId)}&token=${token}`);
    activeSyncWs = ws;

    const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
    activeSyncPc = pc;
    const dc = pc.createDataChannel("gvlc-sync", { ordered: true });

    dc.onmessage = async (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch (e) { return; }

      if (msg.type === "START") {
        statusEl.textContent = `📥 Connected! Receiving ${(msg.totalRows || 0).toLocaleString("en-IN")} records in 500-row batches...`;
        dc.send(JSON.stringify({ type: "ACK" }));
      } else if (msg.type === "CHUNK") {
        if (msg.clearFirst) await MasterDB.clearStore(msg.store);
        await MasterDB.putBatch(msg.store, msg.rows || [], CHUNK_SIZE);
        const pct = msg.totalRows ? Math.round((msg.sentTotal / msg.totalRows) * 100) : 100;
        if (progBarEl) progBarEl.style.width = `${pct}%`;
        statusEl.textContent = `📥 Saving ${msg.label}: ${(msg.sentTotal || 0).toLocaleString("en-IN")} / ${(msg.totalRows || 0).toLocaleString("en-IN")} (${pct}%)`;
        dc.send(JSON.stringify({ type: "ACK" }));
      } else if (msg.type === "DONE") {
        if (msg.meta) {
          if (msg.meta.masterInfo) await MasterDB.putMeta("master_info", msg.meta.masterInfo);
          if (msg.meta.scanInfo) await MasterDB.putMeta("scan_profiles_info", msg.meta.scanInfo);
          if (msg.meta.pmSlots) await MasterDB.putMeta("personal_meet_slots", { slots: msg.meta.pmSlots });
          if (msg.meta.redInfo) await MasterDB.putMeta("redemptions_info", msg.meta.redInfo);
        }
        if (progBarEl) progBarEl.style.width = "100%";
        statusEl.textContent = "✅ P2P Sync Complete! All 4 datasets updated on your phone.";
        await refreshAllCachesAndUI();
        showToast("Sync complete! All data updated.");
        setTimeout(stopActiveSync, 1000);
      }
    };

    pc.onicecandidate = (ce) => {
      if (ce.candidate && ws.readyState === 1) {
        ws.send(JSON.stringify({ type: "CANDIDATE", dst: targetId, payload: { candidate: ce.candidate, type: "data", connectionId: connId } }));
      }
    };

    ws.onopen = async () => {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      ws.send(JSON.stringify({ type: "OFFER", dst: targetId, payload: { sdp: pc.localDescription, type: "data", connectionId: connId } }));
    };
    ws.onerror = () => {
      statusEl.textContent = "⚠️ Could not reach P2P relay. Use the Compressed Sync File (.gvlc.gz) import below instead.";
    };
    ws.onmessage = async (ev) => {
      let msg;
      try { msg = JSON.parse(ev.data); } catch (e) { return; }
      if (msg.type === "ANSWER" && msg.payload && msg.payload.sdp) {
        await pc.setRemoteDescription(new RTCSessionDescription(msg.payload.sdp));
      } else if (msg.type === "CANDIDATE" && msg.payload && msg.payload.candidate) {
        try { await pc.addIceCandidate(new RTCIceCandidate(msg.payload.candidate)); } catch (e) {}
      } else if (msg.type === "ERROR" || msg.type === "ID-TAKEN") {
        statusEl.textContent = `❌ Sync error: ${msg.payload ? msg.payload.msg : msg.type}`;
      }
    };
  }

  // Optional Camera QR Scanner using native BarcodeDetector when available
  async function startCameraQrScan(videoEl, onCodeFound, statusEl) {
    if (!("BarcodeDetector" in window)) {
      statusEl.textContent = "ℹ️ Tip: Point your iPhone Camera app at the Desktop QR code to read the code, or type the short GVLC-XXXX code directly above!";
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      videoEl.srcObject = stream;
      videoEl.classList.remove("hidden");
      await videoEl.play();
      const detector = new BarcodeDetector({ formats: ["qr_code"] });
      const scanLoop = async () => {
        if (videoEl.classList.contains("hidden")) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        try {
          const codes = await detector.detect(videoEl);
          if (codes && codes.length) {
            stream.getTracks().forEach((t) => t.stop());
            videoEl.classList.add("hidden");
            onCodeFound(codes[0].rawValue);
            return;
          }
        } catch (e) {}
        requestAnimationFrame(scanLoop);
      };
      requestAnimationFrame(scanLoop);
    } catch (e) {
      statusEl.textContent = "⚠️ Camera access unavailable — type the 6-char GVLC-XXXX code directly above.";
    }
  }

  // =========================================================================
  // 8. CACHE REFRESH & SYNC HUB UI WIRING
  // =========================================================================
  async function refreshCaches() {
    bankVerifiedCache = await MasterDB.getBankVerifiedSet();
    personalMeetsCache = await MasterDB.getAllPersonalMeetsSummary();
    await renderSyncHubStatus();
  }

  async function refreshAllCachesAndUI() {
    await refreshCaches();
    if (typeof window.onV7DataReloaded === "function") {
      await window.onV7DataReloaded();
    }
  }

  async function renderSyncHubStatus() {
    // Personal Meet Slots UI
    const pmSlots = await MasterDB.getPersonalMeetSlotsMeta();
    const pmStatusEl = document.getElementById("v7PmStatusBox");
    const pmSlotsEl = document.getElementById("v7PmSlotsList");
    if (pmStatusEl && pmSlotsEl) {
      const keys = Object.keys(pmSlots);
      pmStatusEl.textContent = personalMeetsCache.totalRows
        ? `✅ ${personalMeetsCache.totalRows.toLocaleString("en-IN")} Personal Meet rows merged (${personalMeetsCache.byId.size} unique carpenters)`
        : "No Personal Meet Report uploaded yet (supports multi-sheet workbook or 3 monthly slots).";
      pmSlotsEl.innerHTML = ["slot_1", "slot_2", "slot_3"].map((sk, idx) => {
        const info = pmSlots[sk];
        return `
          <div class="v7-slot-row">
            <div>
              <strong>Slot ${idx + 1}:</strong> ${info ? `${escapeHtml(info.fileName)} (${info.count} rows)` : `<span style="color:#6b5b65;">Empty</span>`}
            </div>
            <div style="display:flex; gap:4px;">
              <label for="v7PmInput_${sk}" class="btn btn-secondary btn-xs" style="margin:0;">📁 Upload</label>
              <input type="file" id="v7PmInput_${sk}" data-slot="${sk}" accept=".xlsx,.csv" class="hidden v7-pm-slot-input" />
              ${info ? `<button type="button" class="btn btn-danger btn-xs v7-pm-del-btn" data-slot="${sk}">✕</button>` : ""}
            </div>
          </div>
        `;
      }).join("");

      pmSlotsEl.querySelectorAll(".v7-pm-slot-input").forEach((inp) => {
        inp.addEventListener("change", async (e) => {
          const f = e.target.files[0];
          inp.value = "";
          if (!f) return;
          pmStatusEl.textContent = `⏳ Reading ${f.name}...`;
          try {
            const sheets = await XLSXParser.parseAllSheets(f);
            const recs = parsePersonalMeetRows(sheets);
            await MasterDB.savePersonalMeetSlot(inp.dataset.slot, recs, f.name);
            await refreshAllCachesAndUI();
            showToast(`Saved ${recs.length} Personal Meet rows to ${inp.dataset.slot.replace("_", " ")}!`);
          } catch (err) {
            pmStatusEl.textContent = `❌ Error: ${err.message}`;
          }
        });
      });

      pmSlotsEl.querySelectorAll(".v7-pm-del-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          await MasterDB.deletePersonalMeetSlot(btn.dataset.slot);
          await refreshAllCachesAndUI();
          showToast("Cleared Personal Meet slot.");
        });
      });
    }

    // Redemption Status & Stuck Alert Count
    const redInfo = await MasterDB.getRedemptionsInfo();
    const redStatusEl = document.getElementById("v7RedStatusBox");
    const stuckBtn = document.getElementById("v7OpenStuckBtn");
    if (redStatusEl) {
      if (redInfo && redInfo.count) {
        redStatusEl.textContent = `✅ ${redInfo.count.toLocaleString("en-IN")} redemptions loaded (${redInfo.bankCount.toLocaleString("en-IN")} Bank Transfers • ${bankVerifiedCache.ids.size} Bank-Verified IDs)`;
      } else {
        redStatusEl.textContent = "No Redemption Report uploaded yet.";
      }
    }
    if (stuckBtn) {
      const allRed = await MasterDB.getAllRedemptions();
      const cutoff7 = Date.now() - 7 * 86400000;
      const stuck7 = allRed.filter((r) => /pending/i.test(r.status || "") && r.dateMs && r.dateMs <= cutoff7).length;
      stuckBtn.textContent = `⏳ Stuck Redemptions (>7d): ${stuck7}`;
      stuckBtn.classList.toggle("btn-danger", stuck7 > 0);
      stuckBtn.classList.toggle("btn-secondary", stuck7 === 0);
    }

    // At-Risk Radar Count
    const scanInfo = await MasterDB.getScanProfilesInfo();
    const atRiskBtn = document.getElementById("v7OpenAtRiskBtn");
    if (atRiskBtn) {
      const ar = (scanInfo && scanInfo.atRiskCount) || 0;
      atRiskBtn.textContent = `⚠️ At-Risk High-Value (>45d): ${ar}`;
    }
  }

  function initUI() {
    // Sync Hub Toggle
    const syncToggleBtn = document.getElementById("syncHubToggleBtn");
    const syncPanel = document.getElementById("syncHubPanel");
    if (syncToggleBtn && syncPanel) {
      syncToggleBtn.addEventListener("click", () => {
        const mp = document.getElementById("masterPanel");
        const sp = document.getElementById("settingsPanel");
        if (mp) mp.classList.add("hidden");
        if (sp) sp.classList.add("hidden");
        syncPanel.classList.toggle("hidden");
        if (!syncPanel.classList.contains("hidden")) renderSyncHubStatus();
      });
    }

    // Multi-sheet 1-tap Personal Meet Upload (auto-populates Slot 1/2/3 from tabs!)
    const pmMultiInput = document.getElementById("v7PmMultiInput");
    if (pmMultiInput) {
      pmMultiInput.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        pmMultiInput.value = "";
        if (!file) return;
        const pmStatusEl = document.getElementById("v7PmStatusBox");
        if (pmStatusEl) pmStatusEl.textContent = `⏳ Reading all tabs in ${file.name}...`;
        try {
          const sheets = await XLSXParser.parseAllSheets(file);
          let totalSaved = 0;
          for (let i = 0; i < Math.min(3, sheets.length); i++) {
            const recs = parsePersonalMeetRows([sheets[i]]);
            await MasterDB.savePersonalMeetSlot(`slot_${i + 1}`, recs, `${sheets[i].sheetName} (${file.name})`);
            totalSaved += recs.length;
          }
          if (sheets.length > 3) {
            const extraRecs = parsePersonalMeetRows(sheets.slice(3));
            const existing3 = await MasterDB.getAllPersonalMeets();
            const s3 = existing3.filter((r) => r.slotKey === "slot_3").concat(extraRecs);
            await MasterDB.savePersonalMeetSlot("slot_3", s3, `Merged Tabs (${file.name})`);
            totalSaved += extraRecs.length;
          }
          await refreshAllCachesAndUI();
          showToast(`Auto-merged ${sheets.length} tab(s) (${totalSaved} Personal Meets)!`);
        } catch (err) {
          if (pmStatusEl) pmStatusEl.textContent = `❌ Error: ${err.message}`;
        }
      });
    }

    // Redemption Report Upload
    const redInput = document.getElementById("v7RedemptionFileInput");
    if (redInput) {
      redInput.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        redInput.value = "";
        if (!file) return;
        const redStatusEl = document.getElementById("v7RedStatusBox");
        if (redStatusEl) redStatusEl.textContent = `⏳ Reading ${file.name}...`;
        try {
          const parsed = await XLSXParser.parseFile(file);
          const recs = parseRedemptionRows(parsed);
          await MasterDB.saveRedemptions(recs, file.name);
          await refreshAllCachesAndUI();
          showToast(`Imported ${recs.length.toLocaleString("en-IN")} redemptions!`);
        } catch (err) {
          if (redStatusEl) redStatusEl.textContent = `❌ Error: ${err.message}`;
        }
      });
    }

    // Stuck Redemptions & At-Risk Radar Buttons
    const stuckBtn = document.getElementById("v7OpenStuckBtn");
    if (stuckBtn) stuckBtn.addEventListener("click", () => openStuckRedemptionsModal(7));
    const atRiskBtn = document.getElementById("v7OpenAtRiskBtn");
    if (atRiskBtn) atRiskBtn.addEventListener("click", openAtRiskModal);

    // QR P2P Sync Buttons
    const startSendBtn = document.getElementById("v7QrSendBtn");
    const connectRecvBtn = document.getElementById("v7QrConnectBtn");
    const scanCamBtn = document.getElementById("v7QrCamScanBtn");
    const codeInput = document.getElementById("v7QrCodeInput");
    const qrCanvas = document.getElementById("v7QrCanvas");
    const qrCodeDisplay = document.getElementById("v7QrCodeDisplay");
    const syncStatusEl = document.getElementById("v7SyncStatusText");
    const syncProgBar = document.getElementById("v7SyncProgFill");
    const qrVideo = document.getElementById("v7QrVideo");

    if (startSendBtn) {
      startSendBtn.addEventListener("click", () => {
        startQrP2PSender(qrCanvas, qrCodeDisplay, syncStatusEl, syncProgBar);
      });
    }
    if (connectRecvBtn) {
      connectRecvBtn.addEventListener("click", () => {
        connectQrP2PReceiver(codeInput.value, syncStatusEl, syncProgBar);
      });
    }
    if (scanCamBtn) {
      scanCamBtn.addEventListener("click", () => {
        startCameraQrScan(qrVideo, (scannedCode) => {
          codeInput.value = scannedCode;
          connectQrP2PReceiver(scannedCode, syncStatusEl, syncProgBar);
        }, syncStatusEl);
      });
    }

    // Compressed Snapshot Export/Import Fallback
    const expGzBtn = document.getElementById("v7ExportGzBtn");
    const impGzInput = document.getElementById("v7ImportGzInput");
    if (expGzBtn) expGzBtn.addEventListener("click", () => exportCompressedSyncFile(syncStatusEl));
    if (impGzInput) {
      impGzInput.addEventListener("change", (e) => {
        const f = e.target.files[0];
        impGzInput.value = "";
        if (f) importCompressedSyncFile(f, syncStatusEl, syncProgBar);
      });
    }

    // Close modals
    const closeProf = document.getElementById("v7ProfileCloseBtn");
    if (closeProf) closeProf.addEventListener("click", () => document.getElementById("v7ProfileModal").classList.add("hidden"));
    const closeList = document.getElementById("v7ListModalCloseBtn");
    if (closeList) closeList.addEventListener("click", () => document.getElementById("v7ListModal").classList.add("hidden"));
  }

  return {
    initUI,
    refreshCaches,
    resolveBankStatus,
    buildFourPillarHtml,
    buildRedemptionListHtml,
    getMergedVisitInfo,
    openCarpenterProfile,
    openStuckRedemptionsModal,
    openAtRiskModal
  };
})();
