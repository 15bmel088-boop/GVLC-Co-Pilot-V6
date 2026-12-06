// GVLC Co-Pilot v5.0 — Engagement Activity Module (CCRP Retail Showroom Meets & GVLC Carpenter Meets)
// 100% Offline, IndexedDB persisted, 7-language invites, RSVP/Attendance toggles & Excel-ready CSV Export.

const EngagementModule = (() => {
  let ccrpState = {
    form: { storeName: "", date: "", time: "", address: "", mapLink: "" },
    invitees: [] // { key, mobile, gvlcId, name, memberType, isExisting, sent, confirmed, attended }
  };

  let gvlcState = {
    form: { city: "", lat: "", lng: "", radiusKm: "15", customRadius: "", topN: "50", venue: "", date: "", time: "", mapLink: "" },
    candidates: [] // ranked enrolled members with { key, rank, membershipId, carpenterName, mobile, memberType, tierNorm, latestDistanceKm, kitchenFurnitureValue, totalSellingPrice, productSegments, selected, sent, confirmed, attended }
  };

  let ccrpFilter = "all"; // all | existing | new | pending | sent
  let gvlcFilter = "all"; // all | selected | pending | sent | confirmed | attended
  let cityCentroids = [];

  // Helpers
  function buildCallLinkHtml(mobile) {
    const clean = XLSXParser.normalizePhone(mobile || "");
    if (!clean || clean.length !== 10) return "";
    return `<a class="btn btn-call btn-sm" href="tel:+91${clean}" title="Call +91${clean}" style="text-decoration:none; flex:0 0 44px; padding:0;">📞</a>`;
  }

  function csvCell(v) {
    const s = String(v === null || v === undefined ? "" : v);
    if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  function downloadCsv(filename, headers, rows) {
    const lines = [headers.map(csvCell).join(",")];
    rows.forEach((r) => lines.push(r.map(csvCell).join(",")));
    const csvContent = "\uFEFF" + lines.join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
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
  }

  async function saveCcrp() {
    await MasterDB.saveEngagementState("ccrp_active", ccrpState);
  }

  async function saveGvlc() {
    await MasterDB.saveEngagementState("gvlc_active", gvlcState);
  }

  // ==========================================
  // CCRP TAB LOGIC
  // ==========================================
  function readCcrpForm() {
    ccrpState.form = {
      storeName: (document.getElementById("ccrpStoreInput").value || "").trim(),
      date: (document.getElementById("ccrpDateInput").value || "").trim(),
      time: (document.getElementById("ccrpTimeInput").value || "").trim(),
      address: (document.getElementById("ccrpAddressInput").value || "").trim(),
      mapLink: (document.getElementById("ccrpMapLinkInput").value || "").trim()
    };
  }

  function writeCcrpForm() {
    document.getElementById("ccrpStoreInput").value = ccrpState.form.storeName || "";
    document.getElementById("ccrpDateInput").value = ccrpState.form.date || "";
    document.getElementById("ccrpTimeInput").value = ccrpState.form.time || "";
    document.getElementById("ccrpAddressInput").value = ccrpState.form.address || "";
    document.getElementById("ccrpMapLinkInput").value = ccrpState.form.mapLink || "";
  }

  async function ingestCcrpContacts(items, replace = false) {
    const masterLookup = await MasterDB.getAllMembersLookup();
    const existingMap = new Map();
    if (!replace) {
      ccrpState.invitees.forEach((inv) => existingMap.set(inv.key, inv));
    }

    for (const raw of items) {
      const mobile = XLSXParser.normalizePhone(raw.mobile || "");
      const gvlcIdIn = String(raw.gvlcId || "").trim();
      if (mobile.length < 10 && !gvlcIdIn) continue;

      const hit =
        (mobile.length === 10 && masterLookup.byMobile.get(mobile)) ||
        (gvlcIdIn && masterLookup.byId.get(gvlcIdIn.toUpperCase())) ||
        null;

      const finalMobile = hit?.mobile || mobile;
      const finalId = hit?.gvlcId || gvlcIdIn;
      const finalName = hit?.name || String(raw.name || "").trim();
      const finalTier = hit?.memberType || String(raw.memberType || "").trim();
      const isExisting = Boolean(hit);
      const key = finalMobile ? `M:${finalMobile}` : `I:${finalId.toUpperCase()}`;

      if (existingMap.has(key)) {
        const prev = existingMap.get(key);
        existingMap.set(key, {
          ...prev,
          mobile: finalMobile || prev.mobile,
          gvlcId: finalId || prev.gvlcId,
          name: finalName || prev.name,
          memberType: finalTier || prev.memberType,
          isExisting: isExisting || prev.isExisting
        });
      } else {
        existingMap.set(key, {
          key,
          mobile: finalMobile,
          gvlcId: finalId,
          name: finalName,
          memberType: finalTier,
          isExisting,
          sent: false,
          confirmed: false,
          attended: false
        });
      }
    }

    ccrpState.invitees = Array.from(existingMap.values());
    await saveCcrp();
    renderCcrp();
    showToast(`CCRP list updated (${ccrpState.invitees.length} invitee(s))!`);
  }

  function renderCcrp() {
    const summaryEl = document.getElementById("ccrpSummaryBar");
    const listEl = document.getElementById("ccrpInviteeList");
    const exportBtn = document.getElementById("ccrpExportCsvBtn");
    const list = ccrpState.invitees || [];

    exportBtn.disabled = list.length === 0;

    if (!list.length) {
      summaryEl.classList.add("hidden");
      listEl.innerHTML = `<div class="muted-note" style="text-align:center; padding:14px;">Upload retailer carpenter list via Excel or Quick-Add above to check GVLC accounts &amp; send CCRP invites.</div>`;
      return;
    }

    const total = list.length;
    const existingCnt = list.filter((i) => i.isExisting).length;
    const newCnt = total - existingCnt;
    const sentCnt = list.filter((i) => i.sent).length;
    const confirmedCnt = list.filter((i) => i.confirmed).length;
    const attendedCnt = list.filter((i) => i.attended).length;

    // Soft compliance indicator for Min 6 – Max 12 attendees (checks Attended if >0, else Confirmed, else Total)
    const activeMetric = attendedCnt > 0 ? attendedCnt : (confirmedCnt > 0 ? confirmedCnt : total);
    const metricLabel = attendedCnt > 0 ? "Attended" : (confirmedCnt > 0 ? "Confirmed" : "Invited");
    const inRange = activeMetric >= 6 && activeMetric <= 12;
    const badgeClass = inRange ? "compliance-ok" : "compliance-warn";
    const badgeText = inRange
      ? `✅ CCRP Guideline Met (${metricLabel}: ${activeMetric} • Target 6–12)`
      : `⚠️ CCRP Guideline: 6–12 Attendees (${metricLabel}: ${activeMetric})`;

    summaryEl.classList.remove("hidden");
    summaryEl.innerHTML = `
      <div class="compliance-pill ${badgeClass}">${badgeText}</div>
      <div class="eng-stats-grid">
        <div><strong>${total}</strong><span>Invited</span></div>
        <div><strong style="color:#0b5d1e;">${existingCnt}</strong><span>GVLC Active</span></div>
        <div><strong style="color:#b45309;">${newCnt}</strong><span>New Lead</span></div>
        <div><strong>${sentCnt}/${total}</strong><span>Sent</span></div>
        <div><strong style="color:#1e40af;">${confirmedCnt}</strong><span>Confirmed</span></div>
        <div><strong style="color:#810055;">${attendedCnt}</strong><span>Attended</span></div>
      </div>
    `;

    const visible = list.filter((inv) => {
      if (ccrpFilter === "existing") return inv.isExisting;
      if (ccrpFilter === "new") return !inv.isExisting;
      if (ccrpFilter === "pending") return !inv.sent;
      if (ccrpFilter === "sent") return inv.sent;
      return true;
    });

    listEl.innerHTML = "";
    if (!visible.length) {
      listEl.innerHTML = `<div class="muted-note" style="text-align:center; padding:12px;">No CCRP invitees in this filter.</div>`;
      return;
    }

    const frag = document.createDocumentFragment();
    visible.forEach((inv) => {
      const msg = buildCcrpInviteMessage({
        lang: replyLanguage,
        isExisting: inv.isExisting,
        name: inv.name,
        gvlcId: inv.gvlcId,
        storeName: ccrpState.form.storeName,
        date: ccrpState.form.date,
        time: ccrpState.form.time,
        address: ccrpState.form.address,
        mapLink: ccrpState.form.mapLink
      });

      const statusBadge = inv.isExisting
        ? `<span class="eng-badge active-gvlc">✅ GVLC Active</span>`
        : `<span class="eng-badge new-lead">🪪 New — Needs Enrollment</span>`;

      const card = document.createElement("div");
      card.className = "queue-card" + (inv.sent ? " sent" : "");
      card.innerHTML = `
        <div class="queue-top">
          <div>
            <div class="queue-name">
              ${inv.sent ? `<span class="sent-pill-badge">✓ SENT</span>` : ""}
              ${escapeHtml(inv.name || (inv.mobile ? `Mobile: ${inv.mobile}` : "Carpenter"))}
            </div>
            <div class="queue-meta">
              ${statusBadge}
              ${inv.gvlcId ? ` • <strong>${escapeHtml(inv.gvlcId)}</strong>` : ""}
              ${inv.mobile ? ` • ${escapeHtml(inv.mobile)}` : ""}
              ${inv.memberType ? ` • ${escapeHtml(inv.memberType)}` : ""}
            </div>
          </div>
          <button class="btn btn-danger btn-xs ccrp-del-btn" title="Remove">✕</button>
        </div>
        <div class="rsvp-row">
          <button class="rsvp-chip ${inv.confirmed ? "on-conf" : ""} ccrp-conf-btn">${inv.confirmed ? "✓ Confirmed" : "○ Confirmed"}</button>
          <button class="rsvp-chip ${inv.attended ? "on-att" : ""} ccrp-att-btn">${inv.attended ? "✓ Attended" : "○ Attended"}</button>
          <button class="rsvp-chip ${inv.sent ? "on-sent" : ""} ccrp-sent-btn">${inv.sent ? "✓ Sent" : "○ Mark Sent"}</button>
        </div>
        <div class="queue-preview">${escapeHtml(msg)}</div>
        <div class="reply-actions">
          <button class="btn btn-whatsapp btn-sm ccrp-wa-btn">💬 WhatsApp Invite</button>
          ${buildCallLinkHtml(inv.mobile)}
          <button class="btn btn-secondary btn-sm ccrp-copy-btn" style="flex:0.65;">📋 Copy</button>
        </div>
      `;

      card.querySelector(".ccrp-conf-btn").addEventListener("click", async () => {
        inv.confirmed = !inv.confirmed;
        await saveCcrp();
        renderCcrp();
      });

      card.querySelector(".ccrp-att-btn").addEventListener("click", async () => {
        inv.attended = !inv.attended;
        if (inv.attended) inv.confirmed = true;
        await saveCcrp();
        renderCcrp();
      });

      card.querySelector(".ccrp-sent-btn").addEventListener("click", async () => {
        inv.sent = !inv.sent;
        await saveCcrp();
        renderCcrp();
      });

      card.querySelector(".ccrp-del-btn").addEventListener("click", async () => {
        ccrpState.invitees = ccrpState.invitees.filter((x) => x.key !== inv.key);
        await saveCcrp();
        renderCcrp();
      });

      card.querySelector(".ccrp-wa-btn").addEventListener("click", async () => {
        if (!inv.mobile) {
          showToast("No valid 10-digit mobile number.");
          return;
        }
        if (inv.sent && !confirm(`Invite already marked SENT to ${inv.name || inv.mobile}. Send again?`)) return;
        openNativeWhatsApp(inv.mobile, msg, { trackSafeSend: true, source: "ccrp_meet" });
        inv.sent = true;
        await saveCcrp();
        renderCcrp();
      });

      card.querySelector(".ccrp-copy-btn").addEventListener("click", () => copyText(msg));
      frag.appendChild(card);
    });
    listEl.appendChild(frag);
  }

  // ==========================================
  // GVLC CARPENTER MEET TAB LOGIC
  // ==========================================
  function readGvlcForm() {
    gvlcState.form = {
      city: (document.getElementById("gvlcCitySelect").value || document.getElementById("gvlcCityTextInput").value || "").trim(),
      lat: (document.getElementById("gvlcLatInput").value || "").trim(),
      lng: (document.getElementById("gvlcLngInput").value || "").trim(),
      radiusKm: document.getElementById("gvlcRadiusSelect").value,
      customRadius: (document.getElementById("gvlcCustomRadiusInput").value || "").trim(),
      topN: (document.getElementById("gvlcTopNSelect").value || "50"),
      venue: (document.getElementById("gvlcVenueInput").value || "").trim(),
      date: (document.getElementById("gvlcDateInput").value || "").trim(),
      time: (document.getElementById("gvlcTimeInput").value || "").trim(),
      mapLink: (document.getElementById("gvlcMapLinkInput").value || "").trim()
    };
  }

  function writeGvlcForm() {
    document.getElementById("gvlcCityTextInput").value = gvlcState.form.city || "";
    document.getElementById("gvlcLatInput").value = gvlcState.form.lat || "";
    document.getElementById("gvlcLngInput").value = gvlcState.form.lng || "";
    document.getElementById("gvlcRadiusSelect").value = gvlcState.form.radiusKm || "15";
    document.getElementById("gvlcCustomRadiusWrap").classList.toggle("hidden", gvlcState.form.radiusKm !== "custom");
    document.getElementById("gvlcCustomRadiusInput").value = gvlcState.form.customRadius || "";
    document.getElementById("gvlcTopNSelect").value = gvlcState.form.topN || "50";
    document.getElementById("gvlcVenueInput").value = gvlcState.form.venue || "";
    document.getElementById("gvlcDateInput").value = gvlcState.form.date || "";
    document.getElementById("gvlcTimeInput").value = gvlcState.form.time || "";
    document.getElementById("gvlcMapLinkInput").value = gvlcState.form.mapLink || "";
  }

  function refreshCityDropdown(records) {
    cityCentroids = GVLCLocator.getCityCentroids(records || []);
    const sel = document.getElementById("gvlcCitySelect");
    const prev = sel.value || gvlcState.form.city || "";
    sel.innerHTML = `<option value="">-- Pick City from Sales Report (${cityCentroids.length}) --</option>`;
    cityCentroids.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.name;
      opt.textContent = `${c.name} (${c.scanCount.toLocaleString("en-IN")} GPS scans)`;
      if (c.name.toLowerCase() === prev.toLowerCase()) opt.selected = true;
      sel.appendChild(opt);
    });

    const statusEl = document.getElementById("gvlcDataStatus");
    if (records && records.length) {
      statusEl.textContent = `✅ Connected to GVLC Sales Report (${records.length.toLocaleString("en-IN")} scan rows • ${cityCentroids.length} cities/branches detected).`;
    } else {
      statusEl.textContent = `⚠️ Upload GVLC Sales Report (with Lat/Long) in the 📍 Locator tab first to rank nearby Top Scanners.`;
    }
  }

  async function generateGvlcShortlist() {
    readGvlcForm();
    if (!locatorRecords || !locatorRecords.length) {
      showToast("Upload your GVLC Sales Report in the 📍 Locator tab first!");
      return;
    }

    let lat = Number(gvlcState.form.lat);
    let lng = Number(gvlcState.form.lng);

    // If user selected a City without manually typing Lat/Long, auto-fill offline median centroid
    if ((!gvlcState.form.lat || !gvlcState.form.lng) && gvlcState.form.city) {
      const hit = cityCentroids.find((c) => c.name.toLowerCase() === gvlcState.form.city.toLowerCase());
      if (hit) {
        lat = hit.lat;
        lng = hit.lng;
        gvlcState.form.lat = String(hit.lat);
        gvlcState.form.lng = String(hit.lng);
        document.getElementById("gvlcLatInput").value = hit.lat;
        document.getElementById("gvlcLngInput").value = hit.lng;
      }
    }

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180 || (lat === 0 && lng === 0)) {
      showToast("Select a City or enter valid Meet Lat/Long (or tap 🛰️ GPS).");
      return;
    }

    const radiusKm = gvlcState.form.radiusKm === "custom"
      ? Number(gvlcState.form.customRadius)
      : Number(gvlcState.form.radiusKm);
    if (!Number.isFinite(radiusKm) || radiusKm <= 0) {
      showToast("Enter a valid radius in KM.");
      return;
    }

    const masterLookup = await MasterDB.getAllMembersLookup();
    const ranked = GVLCLocator.rankMembersForGvlcMeet(locatorRecords, lat, lng, radiusKm, masterLookup);

    // Preserve previous Sent / Confirmed / Attended status for matching members
    const prevMap = new Map();
    (gvlcState.candidates || []).forEach((c) => prevMap.set(c.key, c));

    const topNVal = gvlcState.form.topN === "all" ? ranked.length : Number(gvlcState.form.topN || 50);

    gvlcState.candidates = ranked.map((m, idx) => {
      const key = m.membershipId ? `ID:${m.membershipId.toUpperCase()}` : `M:${m.mobile}`;
      const prev = prevMap.get(key);
      return {
        key,
        rank: idx + 1,
        membershipId: m.membershipId,
        carpenterName: m.carpenterName,
        mobile: m.mobile,
        memberType: m.memberType || "NA",
        tierPool: m.tierPool,
        tierNorm: m.tierNorm,
        latestDistanceKm: m.latestDistanceKm,
        kitchenFurnitureValue: m.kitchenFurnitureValue || 0,
        totalSellingPrice: m.totalSellingPrice || 0,
        productSegments: m.productSegments || "",
        selected: idx < topNVal,
        sent: prev ? Boolean(prev.sent) : false,
        confirmed: prev ? Boolean(prev.confirmed) : false,
        attended: prev ? Boolean(prev.attended) : false
      };
    });

    await saveGvlc();
    renderGvlc();
    showToast(`Ranked ${ranked.length} enrolled member(s) within ${radiusKm} km!`);
  }

  function renderGvlc() {
    const summaryEl = document.getElementById("gvlcSummaryBar");
    const listEl = document.getElementById("gvlcCandidateList");
    const exportBtn = document.getElementById("gvlcExportCsvBtn");
    const list = gvlcState.candidates || [];

    exportBtn.disabled = list.length === 0;

    if (!list.length) {
      summaryEl.classList.add("hidden");
      listEl.innerHTML = `<div class="muted-note" style="text-align:center; padding:14px;">Pick a City or Lat/Long + Radius and tap <strong>🔍 Rank Top GVLC Members</strong> to shortlist enrolled invitees.</div>`;
      return;
    }

    const selectedList = list.filter((c) => c.selected);
    const platCnt = selectedList.filter((c) => c.tierNorm === "platinum").length;
    const goldCnt = selectedList.filter((c) => c.tierNorm === "gold").length;
    const silverCnt = selectedList.filter((c) => c.tierNorm === "silver").length;
    const kfCnt = selectedList.filter((c) => c.kitchenFurnitureValue > 0).length;
    const sentCnt = selectedList.filter((c) => c.sent).length;
    const confCnt = selectedList.filter((c) => c.confirmed).length;
    const attCnt = selectedList.filter((c) => c.attended).length;

    summaryEl.classList.remove("hidden");
    summaryEl.innerHTML = `
      <div class="eng-stats-grid">
        <div><strong>${list.length}</strong><span>In Radius</span></div>
        <div><strong style="color:#810055;">${selectedList.length}</strong><span>Selected</span></div>
        <div><strong>${sentCnt}/${selectedList.length}</strong><span>Sent</span></div>
        <div><strong style="color:#1e40af;">${confCnt}</strong><span>Confirmed</span></div>
        <div><strong style="color:#0b5d1e;">${attCnt}</strong><span>Attended</span></div>
        <div><strong style="color:#b45309;">${kfCnt}</strong><span>Kit/Furn</span></div>
      </div>
      <div class="tier-split-line">Selected Tier Split: 💎 Platinum <strong>${platCnt}</strong> • 🥇 Gold <strong>${goldCnt}</strong> • 🥈 Silver <strong>${silverCnt}</strong></div>
    `;

    const visible = list.filter((c) => {
      if (gvlcFilter === "selected") return c.selected;
      if (gvlcFilter === "pending") return c.selected && !c.sent;
      if (gvlcFilter === "sent") return c.sent;
      if (gvlcFilter === "confirmed") return c.confirmed;
      if (gvlcFilter === "attended") return c.attended;
      return true;
    });

    listEl.innerHTML = "";
    if (!visible.length) {
      listEl.innerHTML = `<div class="muted-note" style="text-align:center; padding:12px;">No members match this filter.</div>`;
      return;
    }

    const frag = document.createDocumentFragment();
    visible.slice(0, 150).forEach((m) => {
      const msg = buildGvlcMeetInviteMessage({
        lang: replyLanguage,
        name: m.carpenterName,
        gvlcId: m.membershipId,
        city: gvlcState.form.city,
        venue: gvlcState.form.venue,
        date: gvlcState.form.date,
        time: gvlcState.form.time,
        mapLink: gvlcState.form.mapLink
      });

      const tierClass = m.tierNorm === "platinum" ? "tier-plat"
        : m.tierNorm === "gold" ? "tier-gold"
        : m.tierNorm === "silver" ? "tier-silver"
        : "tier-other";

      const card = document.createElement("div");
      card.className = "queue-card" + (m.sent ? " sent" : "") + (!m.selected ? " gvlc-unselected" : "");
      card.innerHTML = `
        <div class="queue-top">
          <div style="display:flex; gap:8px; align-items:flex-start;">
            <input type="checkbox" class="gvlc-sel-chk" ${m.selected ? "checked" : ""} style="width:20px; height:20px; margin-top:2px; flex-shrink:0;" title="Include in Invite List" />
            <div>
              <div class="queue-name">
                <span class="rank-pill">#${m.rank}</span>
                ${m.sent ? `<span class="sent-pill-badge">✓ SENT</span>` : ""}
                ${escapeHtml(m.carpenterName || "GVLC Member")}
              </div>
              <div class="queue-meta">
                <span class="tier-badge ${tierClass}">${escapeHtml(m.memberType)}</span>
                • <strong>${escapeHtml(m.membershipId || "No ID")}</strong>
                • ${escapeHtml(m.mobile || "No Mobile")}
              </div>
            </div>
          </div>
          <span class="loc-dist-badge">${m.latestDistanceKm} km</span>
        </div>
        <div class="gvlc-val-strip">
          <span>🛋️ Kitchen+Furniture: <strong>₹${Math.round(m.kitchenFurnitureValue).toLocaleString("en-IN")}</strong></span>
          <span>💰 Total MRP: <strong>₹${Math.round(m.totalSellingPrice).toLocaleString("en-IN")}</strong></span>
        </div>
        <div class="rsvp-row">
          <button class="rsvp-chip ${m.confirmed ? "on-conf" : ""} gvlc-conf-btn">${m.confirmed ? "✓ Confirmed" : "○ Confirmed"}</button>
          <button class="rsvp-chip ${m.attended ? "on-att" : ""} gvlc-att-btn">${m.attended ? "✓ Attended" : "○ Attended"}</button>
          <button class="rsvp-chip ${m.sent ? "on-sent" : ""} gvlc-sent-btn">${m.sent ? "✓ Sent" : "○ Mark Sent"}</button>
        </div>
        <div class="queue-preview">${escapeHtml(msg)}</div>
        <div class="reply-actions">
          <button class="btn btn-whatsapp btn-sm gvlc-wa-btn">💬 WhatsApp Invite</button>
          ${buildCallLinkHtml(m.mobile)}
          <button class="btn btn-secondary btn-sm gvlc-copy-btn" style="flex:0.65;">📋 Copy</button>
        </div>
      `;

      card.querySelector(".gvlc-sel-chk").addEventListener("change", async (e) => {
        m.selected = e.target.checked;
        await saveGvlc();
        renderGvlc();
      });

      card.querySelector(".gvlc-conf-btn").addEventListener("click", async () => {
        m.confirmed = !m.confirmed;
        await saveGvlc();
        renderGvlc();
      });

      card.querySelector(".gvlc-att-btn").addEventListener("click", async () => {
        m.attended = !m.attended;
        if (m.attended) m.confirmed = true;
        await saveGvlc();
        renderGvlc();
      });

      card.querySelector(".gvlc-sent-btn").addEventListener("click", async () => {
        m.sent = !m.sent;
        await saveGvlc();
        renderGvlc();
      });

      card.querySelector(".gvlc-wa-btn").addEventListener("click", async () => {
        if (!m.mobile) {
          showToast("No mobile number available for this member.");
          return;
        }
        if (m.sent && !confirm(`Invite already marked SENT to ${m.carpenterName || m.mobile}. Send again?`)) return;
        openNativeWhatsApp(m.mobile, msg, { trackSafeSend: true, source: "gvlc_meet" });
        m.sent = true;
        m.selected = true;
        await saveGvlc();
        renderGvlc();
      });

      card.querySelector(".gvlc-copy-btn").addEventListener("click", () => copyText(msg));
      frag.appendChild(card);
    });

    if (visible.length > 150) {
      const note = document.createElement("div");
      note.className = "muted-note";
      note.style.textAlign = "center";
      note.textContent = `Showing top 150 members. Use "📥 Export Meet Sheet (CSV)" to download all ${visible.length} members.`;
      frag.appendChild(note);
    }
    listEl.appendChild(frag);
  }

  // ==========================================
  // INITIALIZE LISTENERS & RESTORE STATE
  // ==========================================
  async function init() {
    // Restore saved states
    const savedCcrp = await MasterDB.getEngagementState("ccrp_active");
    if (savedCcrp) {
      ccrpState = {
        form: { ...ccrpState.form, ...(savedCcrp.form || {}) },
        invitees: Array.isArray(savedCcrp.invitees) ? savedCcrp.invitees : []
      };
    }
    writeCcrpForm();

    const savedGvlc = await MasterDB.getEngagementState("gvlc_active");
    if (savedGvlc) {
      gvlcState = {
        form: { ...gvlcState.form, ...(savedGvlc.form || {}) },
        candidates: Array.isArray(savedGvlc.candidates) ? savedGvlc.candidates : []
      };
    }
    writeGvlcForm();

    // CCRP Form auto-save & live preview refresh
    ["ccrpStoreInput", "ccrpDateInput", "ccrpTimeInput", "ccrpAddressInput", "ccrpMapLinkInput"].forEach((id) => {
      document.getElementById(id).addEventListener("input", async () => {
        readCcrpForm();
        await saveCcrp();
        if (ccrpState.invitees.length) renderCcrp();
      });
    });

    // CCRP Excel upload
    document.getElementById("ccrpFileInput").addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      e.target.value = "";
      try {
        const parsed = await XLSXParser.parseFile(file);
        const col = XLSXParser.detectColumns(parsed.headers);
        const mobCol = col.mobile || parsed.headers[0];
        const items = parsed.rows.map((r) => ({
          mobile: r[mobCol],
          gvlcId: col.gvlcId ? r[col.gvlcId] : "",
          name: col.name ? r[col.name] : ""
        }));
        await ingestCcrpContacts(items, false);
      } catch (err) {
        showToast(`CCRP upload failed: ${err.message}`);
      }
    });

    // Mount Quick-Add inside CCRP
    QuickAddEngine.mountBar({
      containerId: "ccrpQuickAddContainer",
      title: "Review CCRP Invitee Contacts",
      confirmLabel: "✅ Add to CCRP Meet List",
      showPointsField: false,
      onConfirm: (items) => ingestCcrpContacts(items, false)
    });

    // CCRP Filter pills
    document.querySelectorAll(".ccrp-filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        ccrpFilter = btn.dataset.filter;
        document.querySelectorAll(".ccrp-filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderCcrp();
      });
    });

    const gvlcClearBtn = document.getElementById("gvlcClearListBtn");
    if (gvlcClearBtn) {
      gvlcClearBtn.addEventListener("click", async () => {
        if (!gvlcState.candidates.length) return;
        if (!confirm(`Remove all ${gvlcState.candidates.length} ranked member(s) from the GVLC Meet list?`)) return;
        gvlcState.candidates = [];
        await saveGvlc();
        renderGvlc();
        showToast("GVLC Meet list cleared.");
      });
    }

    document.getElementById("ccrpClearListBtn").addEventListener("click", async () => {
      if (!ccrpState.invitees.length) return;
      if (!confirm("Clear all invitees from the current CCRP meet list?")) return;
      ccrpState.invitees = [];
      const cfi = document.getElementById("ccrpFileInput"); if (cfi) cfi.value = "";
      await saveCcrp();
      renderCcrp();
      showToast("CCRP list cleared.");
    });

    document.getElementById("ccrpExportCsvBtn").addEventListener("click", () => {
      if (!ccrpState.invitees.length) return;
      const f = ccrpState.form;
      const headers = [
        "Meet Type", "Date", "Time", "Venue / Store", "Address", "Member Name",
        "GVLC ID", "Mobile Number", "Tier", "Account Status",
        "Invite Sent", "Confirmed", "Attended"
      ];
      const rows = ccrpState.invitees.map((inv) => [
        "CCRP", f.date, f.time, f.storeName, f.address,
        inv.name || "", inv.gvlcId || "", inv.mobile || "", inv.memberType || "NA",
        inv.isExisting ? "Existing GVLC" : "New Enrollment Lead",
        inv.sent ? "Yes" : "No", inv.confirmed ? "Yes" : "No", inv.attended ? "Yes" : "No"
      ]);
      const dateTag = new Date().toISOString().slice(0, 10);
      downloadCsv(`CCRP_Meet_Sheet_${dateTag}.csv`, headers, rows);
      showToast("Exported CCRP Meet Sheet (CSV)!");
    });

    // GVLC City Dropdown auto-centroid fill
    document.getElementById("gvlcCitySelect").addEventListener("change", async (e) => {
      const cityName = e.target.value;
      if (cityName) {
        document.getElementById("gvlcCityTextInput").value = cityName;
        const hit = cityCentroids.find((c) => c.name === cityName);
        if (hit) {
          document.getElementById("gvlcLatInput").value = hit.lat;
          document.getElementById("gvlcLngInput").value = hit.lng;
          showToast(`Offline centroid set for ${hit.name}!`);
        }
      }
      readGvlcForm();
      await saveGvlc();
    });

    document.getElementById("gvlcUseGpsBtn").addEventListener("click", () => {
      if (!navigator.geolocation) {
        showToast("GPS not available — pick a City or enter Lat/Long.");
        return;
      }
      const btn = document.getElementById("gvlcUseGpsBtn");
      btn.disabled = true;
      btn.textContent = "⏳ Getting GPS...";
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          document.getElementById("gvlcLatInput").value = pos.coords.latitude.toFixed(6);
          document.getElementById("gvlcLngInput").value = pos.coords.longitude.toFixed(6);
          btn.disabled = false;
          btn.textContent = "🛰️ Use My GPS";
          readGvlcForm();
          await saveGvlc();
          showToast("Meet GPS coordinates filled!");
        },
        () => {
          btn.disabled = false;
          btn.textContent = "🛰️ Use My GPS";
          showToast("Could not read GPS — allow location or pick a City.");
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });

    document.getElementById("gvlcRadiusSelect").addEventListener("change", (e) => {
      document.getElementById("gvlcCustomRadiusWrap").classList.toggle("hidden", e.target.value !== "custom");
    });

    ["gvlcCityTextInput", "gvlcVenueInput", "gvlcDateInput", "gvlcTimeInput", "gvlcMapLinkInput"].forEach((id) => {
      document.getElementById(id).addEventListener("input", async () => {
        readGvlcForm();
        await saveGvlc();
        if (gvlcState.candidates.length) renderGvlc();
      });
    });

    document.getElementById("gvlcRankBtn").addEventListener("click", generateGvlcShortlist);

    document.querySelectorAll(".gvlc-filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        gvlcFilter = btn.dataset.filter;
        document.querySelectorAll(".gvlc-filter-btn").forEach((b) => b.classList.toggle("active", b === btn));
        renderGvlc();
      });
    });

    document.getElementById("gvlcExportCsvBtn").addEventListener("click", () => {
      if (!gvlcState.candidates.length) return;
      const f = gvlcState.form;
      const toExport = gvlcState.candidates.filter((c) => c.selected);
      const source = toExport.length ? toExport : gvlcState.candidates;
      const headers = [
        "Meet Type", "Rank", "Date", "Time", "City", "Venue",
        "Member Name", "GVLC ID", "Mobile Number", "Tier",
        "Distance (KM)", "Kitchen+Furniture MRP", "Total Scanned MRP",
        "Account Status", "Invite Sent", "Confirmed", "Attended"
      ];
      const rows = source.map((m) => [
        "GVLC Meet", m.rank, f.date, f.time, f.city, f.venue,
        m.carpenterName || "", m.membershipId || "", m.mobile || "", m.memberType || "NA",
        m.latestDistanceKm, Math.round(m.kitchenFurnitureValue || 0), Math.round(m.totalSellingPrice || 0),
        "Existing GVLC", m.sent ? "Yes" : "No", m.confirmed ? "Yes" : "No", m.attended ? "Yes" : "No"
      ]);
      const dateTag = new Date().toISOString().slice(0, 10);
      downloadCsv(`GVLC_Meet_Sheet_${dateTag}.csv`, headers, rows);
      showToast(`Exported ${source.length} GVLC Meet rows (CSV)!`);
    });

    renderCcrp();
    renderGvlc();
  }

  function onLanguageChanged() {
    if (ccrpState.invitees.length) renderCcrp();
    if (gvlcState.candidates.length) renderGvlc();
  }

  return {
    init,
    refreshCityDropdown,
    onLanguageChanged,
    renderCcrp,
    renderGvlc
  };
})();
