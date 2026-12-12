// GVLC Co-Pilot v6.0 — Shared Quick-Add Engine (Streamlined 2-Mode Input: Smart Paste / Manual + DSR Auto-Match)
// 100% Offline from first launch. Zero external OCR CDN, zero paid APIs.

const QuickAddEngine = (() => {
  let activeModalContext = null;
  let reviewItems = [];
  let cachedMasterLookup = null;

  // Extract deduplicated 10-digit Indian mobile numbers & GVLC IDs from pasted/typed text
  function extractTokensFromText(rawText) {
    const text = String(rawText || "");
    const phones = [];
    const seenPhones = new Set();
    const gvlcIds = [];
    const seenIds = new Set();

    // 1. Extract GVLC IDs (e.g., GVLC198557, GVLC-123456)
    const idMatches = text.match(/\bGVLC[-_\s]?[A-Z0-9]{4,12}\b/gi) || [];
    for (const rawId of idMatches) {
      const cleaned = rawId.replace(/[\s_-]+/g, "").toUpperCase();
      if (!seenIds.has(cleaned)) {
        seenIds.add(cleaned);
        gvlcIds.push(cleaned);
      }
    }

    // 2. Extract 10-digit Indian mobile numbers (starting 6-9), tolerating +91, 0, spaces, hyphens
    const phonePattern = /(?:\+?91[\s\-./]*)?(?:0[\s\-./]*)?([6-9]\d{2}[\s\-./]*\d{3}[\s\-./]*\d{4}|[6-9]\d{4}[\s\-./]*\d{5}|[6-9]\d{9})\b/g;
    let m;
    while ((m = phonePattern.exec(text)) !== null) {
      const digits = m[1].replace(/\D/g, "");
      if (digits.length === 10 && !seenPhones.has(digits)) {
        seenPhones.add(digits);
        phones.push(digits);
      }
    }

    // 3. Fallback line-by-line scan for spaced digits (e.g., 98 76 54 32 10)
    const lines = text.split(/\r?\n/);
    for (const line of lines) {
      const onlyDigits = line.replace(/\D/g, "");
      if (onlyDigits.length === 10 && /^[6-9]/.test(onlyDigits) && !seenPhones.has(onlyDigits)) {
        seenPhones.add(onlyDigits);
        phones.push(onlyDigits);
      } else if (onlyDigits.length === 12 && onlyDigits.startsWith("91") && /^[6-9]/.test(onlyDigits.slice(2))) {
        const d10 = onlyDigits.slice(2);
        if (!seenPhones.has(d10)) {
          seenPhones.add(d10);
          phones.push(d10);
        }
      }
    }

    return { phones, gvlcIds };
  }

  function matchAgainstMaster(mobile, gvlcId, masterLookup) {
    const cleanMob = XLSXParser.normalizePhone(mobile || "");
    const cleanId = String(gvlcId || "").trim().toUpperCase();
    let hit = null;
    if (cleanMob && cleanMob.length === 10 && masterLookup.byMobile.has(cleanMob)) {
      hit = masterLookup.byMobile.get(cleanMob);
    } else if (cleanId && masterLookup.byId.has(cleanId)) {
      hit = masterLookup.byId.get(cleanId);
    }
    return hit;
  }

  async function buildReviewListFromTokens({ phones, gvlcIds }) {
    cachedMasterLookup = await MasterDB.getAllMembersLookup();
    const list = [];
    const seenKeys = new Set();

    for (const p of phones) {
      const hit = matchAgainstMaster(p, "", cachedMasterLookup);
      const key = hit && hit.gvlcId ? `ID:${hit.gvlcId.toUpperCase()}` : `MOB:${p}`;
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      list.push({
        mobile: hit?.mobile || p,
        gvlcId: hit?.gvlcId || "",
        name: hit?.name || "",
        memberType: hit?.memberType || "",
        city: hit?.city || "",
        kycStatus: hit?.kycStatus || "",
        matched: Boolean(hit),
        expiringPoints: ""
      });
    }

    for (const gid of gvlcIds) {
      const hit = matchAgainstMaster("", gid, cachedMasterLookup);
      const key = `ID:${(hit?.gvlcId || gid).toUpperCase()}`;
      if (seenKeys.has(key)) continue;
      if (hit?.mobile && seenKeys.has(`MOB:${hit.mobile}`)) continue;
      seenKeys.add(key);
      list.push({
        mobile: hit?.mobile || "",
        gvlcId: hit?.gvlcId || gid,
        name: hit?.name || "",
        memberType: hit?.memberType || "",
        city: hit?.city || "",
        kycStatus: hit?.kycStatus || "",
        matched: Boolean(hit),
        expiringPoints: ""
      });
    }

    return list;
  }

  function getModalEls() {
    return {
      overlay: document.getElementById("quickAddReviewModal"),
      title: document.getElementById("qaModalTitle"),
      summary: document.getElementById("qaModalSummary"),
      list: document.getElementById("qaModalList"),
      addRowBtn: document.getElementById("qaAddBlankRowBtn"),
      cancelBtn: document.getElementById("qaModalCancelBtn"),
      closeBtn: document.getElementById("qaModalCloseBtn"),
      confirmBtn: document.getElementById("qaModalConfirmBtn")
    };
  }

  function renderReviewModal() {
    const els = getModalEls();
    if (!els.overlay) return;
    const showPoints = Boolean(activeModalContext && activeModalContext.showPointsField);
    const matchedCount = reviewItems.filter((x) => x.matched).length;
    const unmatchedCount = reviewItems.length - matchedCount;

    els.summary.innerHTML = `Found <strong>${reviewItems.length}</strong> contact(s) • <span style="color:#0b5d1e;">✅ ${matchedCount} DSR Matched</span> • <span style="color:#b45309;">⚠️ ${unmatchedCount} Unmatched / Check</span>`;
    els.list.innerHTML = "";

    if (!reviewItems.length) {
      els.list.innerHTML = `<div class="muted-note" style="text-align:center; padding:14px;">No valid 10-digit mobile numbers or GVLC IDs found. Tap "➕ Add Row" below to enter manually.</div>`;
      els.confirmBtn.disabled = true;
      return;
    }

    els.confirmBtn.disabled = false;
    const frag = document.createDocumentFragment();
    reviewItems.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "qa-review-row " + (item.matched ? "qa-matched" : "qa-unmatched");
      row.innerHTML = `
        <div class="qa-row-head">
          <span class="qa-status-pill ${item.matched ? "ok" : "warn"}">${item.matched ? "✅ DSR Match" : "⚠️ Check / New"}</span>
          <span class="qa-row-name">${escapeHtml(item.name || "Unmatched Member")}${item.gvlcId ? ` • <strong>${escapeHtml(item.gvlcId)}</strong>` : ""}${item.memberType ? ` (${escapeHtml(item.memberType)})` : ""}</span>
          <button class="btn btn-danger btn-xs qa-del-btn" data-idx="${idx}" title="Remove">✕</button>
        </div>
        <div class="qa-row-inputs">
          <div class="qa-input-col">
            <label>Mobile (10 digits)</label>
            <input type="tel" class="qa-mob-input" data-idx="${idx}" value="${escapeHtml(item.mobile)}" placeholder="10-digit mobile" />
          </div>
          ${showPoints ? `
          <div class="qa-input-col" style="max-width:125px;">
            <label>Expiring Pts (Opt)</label>
            <input type="number" class="qa-pts-input" data-idx="${idx}" value="${escapeHtml(item.expiringPoints)}" placeholder="Optional" />
          </div>` : `
          <div class="qa-input-col">
            <label>Name (Optional)</label>
            <input type="text" class="qa-name-input" data-idx="${idx}" value="${escapeHtml(item.name)}" placeholder="Auto or type" />
          </div>`}
        </div>
      `;

      row.querySelector(".qa-del-btn").addEventListener("click", () => {
        reviewItems.splice(idx, 1);
        renderReviewModal();
      });

      const mobInput = row.querySelector(".qa-mob-input");
      mobInput.addEventListener("input", () => {
        const clean = XLSXParser.normalizePhone(mobInput.value);
        item.mobile = mobInput.value.trim();
        if (clean.length === 10 && cachedMasterLookup) {
          const hit = matchAgainstMaster(clean, item.gvlcId, cachedMasterLookup);
          if (hit) {
            item.mobile = hit.mobile;
            item.gvlcId = hit.gvlcId || "";
            item.name = hit.name || "";
            item.memberType = hit.memberType || "";
            item.city = hit.city || "";
            item.kycStatus = hit.kycStatus || "";
            item.matched = true;
            renderReviewModal();
            return;
          } else {
            item.matched = false;
            row.className = "qa-review-row qa-unmatched";
          }
        }
      });

      if (showPoints) {
        row.querySelector(".qa-pts-input").addEventListener("input", (e) => {
          item.expiringPoints = e.target.value.trim();
        });
      } else {
        row.querySelector(".qa-name-input").addEventListener("input", (e) => {
          item.name = e.target.value.trim();
        });
      }

      frag.appendChild(row);
    });
    els.list.appendChild(frag);
  }

  function openReviewModal(items, context) {
    reviewItems = items.map((x) => ({ ...x }));
    activeModalContext = context;
    const els = getModalEls();
    els.title.textContent = context.title || "Review Quick-Add Contacts";
    els.confirmBtn.textContent = context.confirmLabel || "✅ Load into Queue";
    els.overlay.classList.remove("hidden");
    renderReviewModal();
  }

  function closeReviewModal() {
    const els = getModalEls();
    if (els.overlay) els.overlay.classList.add("hidden");
    activeModalContext = null;
    reviewItems = [];
  }

  function initModalListeners() {
    const els = getModalEls();
    if (!els.overlay) return;
    els.cancelBtn.addEventListener("click", closeReviewModal);
    els.closeBtn.addEventListener("click", closeReviewModal);
    els.addRowBtn.addEventListener("click", () => {
      reviewItems.push({
        mobile: "",
        gvlcId: "",
        name: "",
        memberType: "",
        city: "",
        kycStatus: "",
        matched: false,
        expiringPoints: ""
      });
      renderReviewModal();
    });
    els.confirmBtn.addEventListener("click", () => {
      const cleaned = [];
      const seen = new Set();
      for (const it of reviewItems) {
        const mob = XLSXParser.normalizePhone(it.mobile);
        const gid = String(it.gvlcId || "").trim();
        if (mob.length < 10 && !gid) continue;
        const dedupKey = mob.length === 10 ? `M:${mob}` : `I:${gid.toUpperCase()}`;
        if (seen.has(dedupKey)) continue;
        seen.add(dedupKey);
        cleaned.push({
          ...it,
          mobile: mob.length === 10 ? mob : "",
          gvlcId: gid
        });
      }
      if (!cleaned.length) {
        if (typeof showToast === "function") showToast("Enter at least one valid 10-digit mobile number.");
        return;
      }
      const cb = activeModalContext && activeModalContext.onConfirm;
      closeReviewModal();
      if (cb) cb(cleaned);
    });
  }

  // Mount upgraded 100% offline Smart Paste / Manual Entry bar (Zero Photo OCR)
  function mountBar({ containerId, title, confirmLabel, showPointsField = false, onConfirm }) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const uid = `qa_${containerId}`;
    container.innerHTML = `
      <div class="qa-bar">
        <div class="qa-bar-header">
          <span class="small-label" style="margin:0;">⚡ Quick Add (Smart Paste / Manual)</span>
          <span class="qa-badge">100% Offline • DSR Auto-Match</span>
        </div>
        <div class="qa-bar-actions">
          <button type="button" id="${uid}_clip_btn" class="btn btn-plum-soft btn-sm" style="flex:1;">📋 1-Tap Paste &amp; Match</button>
          <button type="button" id="${uid}_review_btn" class="btn btn-secondary btn-sm" style="flex:1;">✅ Review Entered</button>
        </div>
        <textarea id="${uid}_paste" rows="2" class="qa-paste-input" placeholder="Paste WhatsApp / Excel / Google Lens text or type 10-digit numbers &amp; GVLC IDs..."></textarea>
        <div id="${uid}_live_count" class="qa-live-count">Type or paste numbers above — duplicates &amp; junk text are cleaned automatically.</div>
      </div>
    `;

    const pasteBox = document.getElementById(`${uid}_paste`);
    const clipBtn = document.getElementById(`${uid}_clip_btn`);
    const reviewBtn = document.getElementById(`${uid}_review_btn`);
    const liveCount = document.getElementById(`${uid}_live_count`);

    function updateLiveCount() {
      const raw = pasteBox.value.trim();
      if (!raw) {
        liveCount.textContent = "Type or paste numbers above — duplicates & junk text are cleaned automatically.";
        liveCount.className = "qa-live-count";
        return;
      }
      const { phones, gvlcIds } = extractTokensFromText(raw);
      const total = phones.length + gvlcIds.length;
      if (total > 0) {
        liveCount.textContent = `✅ Detected: ${phones.length} mobile(s)${gvlcIds.length ? ` • ${gvlcIds.length} GVLC ID(s)` : ""}`;
        liveCount.className = "qa-live-count has-hits";
      } else {
        liveCount.textContent = "⚠️ No valid 10-digit Indian mobile numbers or GVLC IDs detected yet.";
        liveCount.className = "qa-live-count no-hits";
      }
    }

    pasteBox.addEventListener("input", updateLiveCount);

    async function reviewText(rawText) {
      const cleanRaw = String(rawText || "").trim();
      if (!cleanRaw) {
        if (typeof showToast === "function") showToast("Paste or type at least one mobile number / GVLC ID first.");
        pasteBox.focus();
        return;
      }
      const tokens = extractTokensFromText(cleanRaw);
      const items = await buildReviewListFromTokens(tokens);
      pasteBox.value = "";
      updateLiveCount();
      openReviewModal(items, { title, confirmLabel, showPointsField, onConfirm });
    }

    clipBtn.addEventListener("click", async () => {
      if (navigator.clipboard && navigator.clipboard.readText) {
        try {
          const clipText = await navigator.clipboard.readText();
          if (clipText && clipText.trim()) {
            pasteBox.value = clipText;
            updateLiveCount();
            await reviewText(clipText);
            return;
          }
          if (typeof showToast === "function") showToast("Clipboard is empty — copy numbers first or paste in box.");
          pasteBox.focus();
          return;
        } catch (err) {
          // Graceful fallback on browsers/contexts blocking clipboard read
          pasteBox.focus();
          if (typeof showToast === "function") showToast("Tap & Paste inside the text box, then tap Review Entered.");
          return;
        }
      }
      pasteBox.focus();
      if (typeof showToast === "function") showToast("Paste inside the text box below, then tap Review Entered.");
    });

    reviewBtn.addEventListener("click", () => reviewText(pasteBox.value));
  }

  return {
    initModalListeners,
    mountBar,
    extractTokensFromText,
    buildReviewListFromTokens,
    openReviewModal
  };
})();
