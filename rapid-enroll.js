// GVLC Co-Pilot v6.0 — SE GVLC Rapid-Enroll Module (Zero-Permission, Split-Screen 1-Tap Copy)
// 100% Offline: Excel/CSV & Single Quick-Add, Master DSR Duplicate Pre-Check, Random DOB (20-55 yrs),
// 1-Tap Blank Black Photo Generator, WhatsApp Welcome Handoff & CSV Exports.

const RapidEnrollModule = (() => {
  let state = {
    defaults: {
      memberType: "Carpenter",
      title: "Mr.",
      gender: "Male",
      branch: "Ahmedabad",
      language: "English"
    },
    rows: [],
    activeIndex: 0,
    filter: "pending" // pending | all | enrolled | dup_se | already_master | skipped
  };

  let copiedFlags = {}; // reset when moving to a different contractor

  function normalizeHeader(h) {
    return String(h || "").replace(/^\uFEFF/, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function generateRandomDob() {
    const now = new Date();
    const maxD = new Date(now.getFullYear() - 20, now.getMonth(), now.getDate());
    const minD = new Date(now.getFullYear() - 55, now.getMonth(), now.getDate());
    const ts = minD.getTime() + Math.floor(Math.random() * (maxD.getTime() - minD.getTime()));
    const d = new Date(ts);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${dd}/${mm}/${d.getFullYear()}`;
  }

  function normalizeDob(rawVal) {
    const s = String(rawVal || "").trim();
    if (!s) return generateRandomDob();
    const m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
    if (m) {
      return `${m[1].padStart(2, "0")}/${m[2].padStart(2, "0")}/${m[3]}`;
    }
    const ms = XLSXParser.parseDateMs(s);
    if (ms) {
      const d = new Date(ms);
      const age = new Date().getFullYear() - d.getUTCFullYear();
      if (age >= 18 && age <= 75) {
        return `${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}/${d.getUTCFullYear()}`;
      }
    }
    return generateRandomDob();
  }

  function csvCell(v) {
    const s = String(v === null || v === undefined ? "" : v);
    if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  }

  function downloadCsv(filename, headers, rows) {
    const lines = [headers.map(csvCell).join(",")];
    rows.forEach((r) => lines.push(r.map(csvCell).join(",")));
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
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

  function downloadBlankBlackPhoto() {
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 400;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, 400, 400);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "gvlc_black_photo.jpg";
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 500);
      showToast("⬛ Blank black photo saved! Check top of Gallery/Downloads.");
    }, "image/jpeg", 0.92);
  }

  async function saveState() {
    await MasterDB.saveEnrollQueue({
      defaults: state.defaults,
      rows: state.rows,
      activeIndex: state.activeIndex,
      filter: state.filter
    });
  }

  function readDefaultsFromUI() {
    const br = document.getElementById("enrollDefBranch");
    const lg = document.getElementById("enrollDefLang");
    if (br) state.defaults.branch = br.value.trim() || "Ahmedabad";
    if (lg) state.defaults.language = lg.value || "English";
  }

  function getFilteredRows() {
    if (state.filter === "all") return state.rows;
    return state.rows.filter((r) => r.status === state.filter);
  }

  function findNextPendingIndex(startFrom = 0) {
    for (let i = startFrom; i < state.rows.length; i++) {
      if (state.rows[i].status === "pending") return i;
    }
    for (let i = 0; i < startFrom; i++) {
      if (state.rows[i].status === "pending") return i;
    }
    return state.rows.length ? Math.min(startFrom, state.rows.length - 1) : 0;
  }

  async function ingestParsedRows(rawObjects, sourceLabel) {
    readDefaultsFromUI();
    const masterLookup = await MasterDB.getAllMembersLookup();
    const seenMobiles = new Set(state.rows.map((r) => r.mobile));
    let added = 0;
    let inMasterCount = 0;
    let invalidCount = 0;

    for (const raw of rawObjects) {
      const norm = {};
      Object.keys(raw).forEach((k) => {
        norm[normalizeHeader(k)] = String(raw[k] ?? "").trim();
      });

      const pick = (keys) => {
        for (const k of keys) {
          if (norm[k]) return norm[k];
        }
        return "";
      };

      const mobile = XLSXParser.normalizePhone(pick(["mobilenumber", "mobile", "phone", "contact", "whatsapp"]));
      const name = pick(["name", "contractorname", "carpentername", "fullname"]);
      if (!mobile && !name) continue;
      if (mobile.length !== 10) {
        invalidCount++;
        continue;
      }
      if (seenMobiles.has(mobile)) continue;
      seenMobiles.add(mobile);

      let memberType = pick(["membertype", "type"]) || state.defaults.memberType;
      if (/^carp/i.test(memberType)) memberType = "Carpenter";

      let title = pick(["title"]) || state.defaults.title;
      if (/^mr\.?$/i.test(title)) title = "Mr.";

      const gender = pick(["gender"]) || state.defaults.gender;
      const branch = pick(["branch"]) || state.defaults.branch;
      const address = pick(["currentaddress", "address"]);
      const pin = pick(["pin", "pincode", "zipcode"]).replace(/\D/g, "").slice(0, 6);
      const stateName = pick(["state"]);
      const district = pick(["district"]);
      const city = pick(["city"]);
      let language = pick(["language", "lang"]) || state.defaults.language;
      if (!/^(english|hindi)$/i.test(language)) language = state.defaults.language;
      const dob = normalizeDob(pick(["birthday", "dob", "dateofbirth"]));

      // Instant Master DSR Duplicate Pre-Check!
      const masterHit = masterLookup.byMobile.get(mobile);
      const isMaster = Boolean(masterHit);
      if (isMaster) inMasterCount++;

      state.rows.push({
        id: `enr_${mobile}_${Date.now()}_${added}`,
        mobile,
        name: name || (masterHit ? masterHit.name : ""),
        dob,
        memberType,
        title,
        gender,
        branch,
        address,
        pin,
        state: stateName,
        district,
        city,
        language,
        status: isMaster ? "already_master" : "pending",
        masterGvlcId: masterHit?.gvlcId || "",
        masterName: masterHit?.name || "",
        welcomeSent: false,
        updatedAt: isMaster ? new Date().toLocaleString("en-IN") : ""
      });
      added++;
    }

    state.activeIndex = findNextPendingIndex(0);
    copiedFlags = {};
    await saveState();
    render();
    showToast(
      `Loaded ${added} contractor(s) from ${sourceLabel}` +
      (inMasterCount ? ` • ${inMasterCount} already in DSR` : "") +
      (invalidCount ? ` • ${invalidCount} invalid skipped` : "")
    );
  }

  function renderCopyPill(fieldKey, label, value) {
    const valStr = String(value || "").trim();
    const isCopied = Boolean(copiedFlags[fieldKey]);
    return `
      <button type="button" class="enroll-copy-pill ${isCopied ? "copied" : ""} ${!valStr ? "empty" : ""}" data-copy-key="${fieldKey}" data-copy-val="${escapeHtml(valStr)}" ${!valStr ? "disabled" : ""}>
        <span class="enroll-pill-lbl">${escapeHtml(label)}</span>
        <span class="enroll-pill-val">${escapeHtml(valStr || "— Empty —")}</span>
        <span class="enroll-pill-act">${isCopied ? "✓ Copied" : "📋 Copy"}</span>
      </button>
    `;
  }

  function render() {
    const tallyEl = document.getElementById("enrollTallyBar");
    const activeWrap = document.getElementById("enrollActiveCardWrap");
    const listWrap = document.getElementById("enrollQueueList");
    const expRepBtn = document.getElementById("enrollExportReportBtn");
    const expCleanBtn = document.getElementById("enrollExportCleanBtn");
    const clearBtn = document.getElementById("enrollClearListBtn");
    if (!tallyEl || !activeWrap || !listWrap) return;

    const total = state.rows.length;
    const counts = { pending: 0, enrolled: 0, dup_se: 0, already_master: 0, skipped: 0 };
    state.rows.forEach((r) => {
      if (counts[r.status] !== undefined) counts[r.status]++;
    });

    expRepBtn.disabled = total === 0;
    expCleanBtn.disabled = counts.pending === 0;
    clearBtn.disabled = total === 0;

    if (!total) {
      tallyEl.classList.add("hidden");
      activeWrap.innerHTML = `<div class="card"><div class="muted-note" style="text-align:center; padding:12px;">Upload a contractor Excel/CSV file above (or tap <strong>➕ Single Add</strong>) to start SE GVLC Split-Screen Rapid-Enroll.</div></div>`;
      listWrap.innerHTML = "";
      return;
    }

    tallyEl.classList.remove("hidden");
    tallyEl.innerHTML = `
      <div class="tally-counts">
        Pending: <strong>${counts.pending}</strong> • ✅ Enrolled: <strong>${counts.enrolled}</strong> • ⚠️ SE Dup: <strong>${counts.dup_se}</strong> • 🗂️ In Master: <strong>${counts.already_master}</strong> • ⏭ Skip: <strong>${counts.skipped}</strong>
      </div>
    `;

    // Ensure activeIndex stays within bounds
    if (state.activeIndex < 0 || state.activeIndex >= total) {
      state.activeIndex = findNextPendingIndex(0);
    }
    const row = state.rows[state.activeIndex];
    const statusLabels = {
      pending: { txt: "⏳ PENDING", cls: "warn" },
      enrolled: { txt: "✅ ENROLLED", cls: "ok" },
      dup_se: { txt: "⚠️ DUPLICATE (SE GVLC)", cls: "err" },
      already_master: { txt: "🗂️ ALREADY IN DSR", cls: "info" },
      skipped: { txt: "⏭ SKIPPED", cls: "muted" }
    };
    const stInfo = statusLabels[row.status] || statusLabels.pending;
    const cleanMob = XLSXParser.normalizePhone(row.mobile);

    activeWrap.innerHTML = `
      <section class="card enroll-active-card">
        <div class="reply-header" style="margin-bottom:8px;">
          <div>
            <span class="enroll-status-chip ${stInfo.cls}">${stInfo.txt}</span>
            <strong style="margin-left:6px; font-size:13.5px;">#${state.activeIndex + 1} of ${total}</strong>
          </div>
          <div style="display:flex; gap:5px;">
            <button type="button" id="enrPrevBtn" class="btn btn-secondary btn-xs" ${state.activeIndex <= 0 ? "disabled" : ""}>◀ Prev</button>
            <button type="button" id="enrNextBtn" class="btn btn-secondary btn-xs" ${state.activeIndex >= total - 1 ? "disabled" : ""}>Next ▶</button>
          </div>
        </div>

        ${row.status === "already_master" ? `
          <div class="member-banner" style="margin-bottom:8px; background:#eff6ff; border-color:#93c5fd; color:#1e40af;">
            🗂️ Already in Local DSR: <strong>${escapeHtml(row.masterName || row.name)}</strong>${row.masterGvlcId ? ` • <strong>${escapeHtml(row.masterGvlcId)}</strong>` : ""} — skip typing in SE GVLC!
          </div>` : ""}

        <div class="small-label" style="margin-bottom:5px;">1-Tap Copy Fields (SE GVLC Fail-Fast Order)</div>
        <div class="enroll-copy-grid">
          ${renderCopyPill("mobile", "1. Mobile Number *", row.mobile)}
          ${renderCopyPill("name", "2. Name *", row.name)}
          ${renderCopyPill("dob", "3. Birthday (DD/MM/YYYY) *", row.dob)}
          ${renderCopyPill("address", "4. Current Address *", row.address)}
          ${renderCopyPill("pin", "5. PIN Code *", row.pin)}
        </div>

        <div class="small-label" style="margin:9px 0 4px;">Dropdown Reference (Select Manually in SE GVLC)</div>
        <div class="enroll-ref-chips">
          <span class="enroll-ref-chip">Type: <strong>${escapeHtml(row.memberType)}</strong></span>
          <span class="enroll-ref-chip">Title: <strong>${escapeHtml(row.title)}</strong></span>
          <span class="enroll-ref-chip">Gender: <strong>${escapeHtml(row.gender)}</strong></span>
          <span class="enroll-ref-chip">Branch: <strong>${escapeHtml(row.branch)}</strong></span>
          <span class="enroll-ref-chip">State: <strong>${escapeHtml(row.state || "-")}</strong></span>
          <span class="enroll-ref-chip">District: <strong>${escapeHtml(row.district || "-")}</strong></span>
          <span class="enroll-ref-chip">City: <strong>${escapeHtml(row.city || "-")}</strong></span>
          <span class="enroll-ref-chip">Lang: <strong>${escapeHtml(row.language)}</strong></span>
        </div>

        <div class="enroll-action-row" style="margin-top:10px;">
          <button type="button" id="enrMarkDoneBtn" class="btn btn-whatsapp btn-sm">✅ Mark Enrolled</button>
          <button type="button" id="enrMarkDupBtn" class="btn btn-danger btn-sm">⚠️ Duplicate</button>
          <button type="button" id="enrMarkSkipBtn" class="btn btn-secondary btn-sm">⏭ Skip</button>
        </div>

        <div class="reply-actions" style="margin-top:8px;">
          <button type="button" id="enrWelcomeWaBtn" class="btn btn-primary btn-sm" ${row.status !== "enrolled" ? 'style="opacity:0.9;"' : ""}>
            💬 ${row.welcomeSent ? "Welcome Sent ✓" : "Send Welcome WhatsApp"}
          </button>
          ${cleanMob.length === 10 ? `<a class="btn btn-call btn-sm" href="tel:+91${cleanMob}" title="Call +91${cleanMob}" style="text-decoration:none; flex:0 0 44px; padding:0;">📞</a>` : ""}
        </div>
      </section>
    `;

    // Bind active card actions
    activeWrap.querySelectorAll(".enroll-copy-pill").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const key = btn.dataset.copyKey;
        const val = btn.dataset.copyVal;
        if (!val) return;
        await copyText(val);
        copiedFlags[key] = true;
        render();
      });
    });

    const prevBtn = document.getElementById("enrPrevBtn");
    const nextBtn = document.getElementById("enrNextBtn");
    if (prevBtn) prevBtn.addEventListener("click", async () => {
      if (state.activeIndex > 0) {
        state.activeIndex--;
        copiedFlags = {};
        await saveState();
        render();
      }
    });
    if (nextBtn) nextBtn.addEventListener("click", async () => {
      if (state.activeIndex < state.rows.length - 1) {
        state.activeIndex++;
        copiedFlags = {};
        await saveState();
        render();
      }
    });

    async function setRowStatus(newStatus, autoAdvance = true) {
      row.status = newStatus;
      row.updatedAt = new Date().toLocaleString("en-IN");
      if (autoAdvance) {
        const nextIdx = findNextPendingIndex(state.activeIndex + 1);
        if (nextIdx !== state.activeIndex) {
          state.activeIndex = nextIdx;
          copiedFlags = {};
        }
      }
      await saveState();
      render();
    }

    document.getElementById("enrMarkDoneBtn").addEventListener("click", async () => {
      // Mark enrolled without jumping away immediately if user wants to tap Welcome WA, or advance if already enrolled
      if (row.status === "enrolled") {
        const nextIdx = findNextPendingIndex(state.activeIndex + 1);
        state.activeIndex = nextIdx;
        copiedFlags = {};
        await saveState();
        render();
        return;
      }
      row.status = "enrolled";
      row.updatedAt = new Date().toLocaleString("en-IN");
      await saveState();
      render();
      showToast(`✅ ${row.name || row.mobile} marked Enrolled! Tap Welcome WhatsApp or Next ▶`);
    });

    document.getElementById("enrMarkDupBtn").addEventListener("click", () => {
      showToast(`⚠️ Marked Duplicate: ${row.mobile}`);
      setRowStatus("dup_se", true);
    });

    document.getElementById("enrMarkSkipBtn").addEventListener("click", () => {
      setRowStatus("skipped", true);
    });

    document.getElementById("enrWelcomeWaBtn").addEventListener("click", async () => {
      if (!cleanMob || cleanMob.length !== 10) {
        showToast("Invalid 10-digit mobile number.");
        return;
      }
      const msg = buildRapidEnrollWelcomeMessage({ lang: replyLanguage, name: row.name });
      openNativeWhatsApp(cleanMob, msg, { trackSafeSend: true, source: "enroll_welcome" });
      row.welcomeSent = true;
      if (row.status === "pending") {
        row.status = "enrolled";
        row.updatedAt = new Date().toLocaleString("en-IN");
      }
      await saveState();
      render();
    });

    // Queue list below active card (hidden in Split-Screen compact mode via CSS)
    const filtered = getFilteredRows();
    listWrap.innerHTML = "";
    if (!filtered.length) {
      listWrap.innerHTML = `<div class="muted-note" style="text-align:center; padding:10px;">No contractors in "${state.filter}" filter.</div>`;
      return;
    }

    const frag = document.createDocumentFragment();
    filtered.slice(0, 100).forEach((item) => {
      const realIdx = state.rows.findIndex((x) => x.id === item.id);
      const isCurrent = realIdx === state.activeIndex;
      const s = statusLabels[item.status] || statusLabels.pending;
      const div = document.createElement("div");
      div.className = "queue-card enroll-list-item" + (isCurrent ? " is-active" : "");
      div.innerHTML = `
        <div class="queue-top" style="margin-bottom:0;">
          <div style="cursor:pointer; flex:1;" class="enr-select-row">
            <div class="queue-name">
              <span class="enroll-status-chip ${s.cls}" style="font-size:10px; margin-right:4px;">${s.txt}</span>
              ${escapeHtml(item.name || "Contractor")}
            </div>
            <div class="queue-meta">${escapeHtml(item.mobile)} • ${escapeHtml(item.city || item.district || item.branch)} • DOB: ${escapeHtml(item.dob)}</div>
          </div>
          <button type="button" class="btn btn-danger btn-xs enr-del-row" title="Remove from queue">✕</button>
        </div>
      `;
      div.querySelector(".enr-select-row").addEventListener("click", async () => {
        state.activeIndex = realIdx;
        copiedFlags = {};
        await saveState();
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      div.querySelector(".enr-del-row").addEventListener("click", async () => {
        state.rows = state.rows.filter((x) => x.id !== item.id);
        if (state.activeIndex >= state.rows.length) state.activeIndex = Math.max(0, state.rows.length - 1);
        await saveState();
        render();
        showToast("Removed contractor from Rapid-Enroll queue.");
      });
      frag.appendChild(div);
    });
    listWrap.appendChild(frag);
  }

  function toggleSplitMode(forceVal) {
    const next = typeof forceVal === "boolean" ? forceVal : !document.body.classList.contains("split-mode");
    document.body.classList.toggle("split-mode", next);
    const btn = document.getElementById("enrollSplitToggleBtn");
    if (btn) btn.textContent = next ? "↙ Exit Split Mode" : "📱 Split-Screen Mode";
    const exitBar = document.getElementById("splitModeExitBar");
    if (exitBar) exitBar.classList.toggle("hidden", !next);
  }

  async function init() {
    const saved = await MasterDB.getEnrollQueue();
    if (saved && Array.isArray(saved.rows)) {
      state.rows = saved.rows;
      state.defaults = { ...state.defaults, ...(saved.defaults || {}) };
      state.activeIndex = Number.isInteger(saved.activeIndex) ? saved.activeIndex : 0;
      state.filter = saved.filter || "pending";
    }

    const brEl = document.getElementById("enrollDefBranch");
    const lgEl = document.getElementById("enrollDefLang");
    if (brEl) {
      brEl.value = state.defaults.branch;
      brEl.addEventListener("input", () => { readDefaultsFromUI(); saveState(); });
    }
    if (lgEl) {
      lgEl.value = state.defaults.language;
      lgEl.addEventListener("change", () => { readDefaultsFromUI(); saveState(); });
    }

    const fileInput = document.getElementById("enrollFileInput");
    if (fileInput) {
      fileInput.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        fileInput.value = "";
        try {
          const parsed = await XLSXParser.parseFile(file);
          await ingestParsedRows(parsed.rows, file.name);
        } catch (err) {
          showToast(`Upload failed: ${err.message}`);
        }
      });
    }

    const blackBtn = document.getElementById("enrollBlackPhotoBtn");
    if (blackBtn) blackBtn.addEventListener("click", downloadBlankBlackPhoto);

    const splitBtn = document.getElementById("enrollSplitToggleBtn");
    if (splitBtn) splitBtn.addEventListener("click", () => toggleSplitMode());

    const splitExitBtn = document.getElementById("splitModeExitBtn");
    if (splitExitBtn) splitExitBtn.addEventListener("click", () => toggleSplitMode(false));

    // Toggle Single Add Form
    const toggleSingleBtn = document.getElementById("enrollToggleSingleBtn");
    const singleBox = document.getElementById("enrollSingleAddBox");
    if (toggleSingleBtn && singleBox) {
      toggleSingleBtn.addEventListener("click", () => singleBox.classList.toggle("hidden"));
    }

    const addSingleBtn = document.getElementById("enrollAddSingleSaveBtn");
    if (addSingleBtn) {
      addSingleBtn.addEventListener("click", async () => {
        const mob = (document.getElementById("enrSingleMob").value || "").trim();
        const name = (document.getElementById("enrSingleName").value || "").trim();
        if (XLSXParser.normalizePhone(mob).length !== 10 || !name) {
          showToast("Enter valid 10-digit Mobile and Name.");
          return;
        }
        await ingestParsedRows([{
          "Mobile Number": mob,
          "Name": name,
          "Current Address": (document.getElementById("enrSingleAddr").value || "").trim(),
          "PIN": (document.getElementById("enrSinglePin").value || "").trim(),
          "STATE": (document.getElementById("enrSingleState").value || "").trim(),
          "DISTRICT": (document.getElementById("enrSingleDist").value || "").trim(),
          "CITY": (document.getElementById("enrSingleCity").value || "").trim()
        }], "Manual Entry");
        ["enrSingleMob", "enrSingleName", "enrSingleAddr", "enrSinglePin", "enrSingleState", "enrSingleDist", "enrSingleCity"]
          .forEach((id) => { const el = document.getElementById(id); if (el) el.value = ""; });
        singleBox.classList.add("hidden");
      });
    }

    // Filter pills
    document.querySelectorAll(".enroll-filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".enroll-filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.filter = btn.dataset.filter;
        saveState();
        render();
      });
    });

    // Clear List (Feature #11)
    const clearBtn = document.getElementById("enrollClearListBtn");
    if (clearBtn) {
      clearBtn.addEventListener("click", async () => {
        if (!state.rows.length) return;
        if (!confirm(`Remove all ${state.rows.length} contractor(s) from the Rapid-Enroll queue?`)) return;
        state.rows = [];
        state.activeIndex = 0;
        copiedFlags = {};
        if (fileInput) fileInput.value = "";
        await MasterDB.clearEnrollQueue();
        render();
        showToast("Rapid-Enroll list cleared!");
      });
    }

    // Export Completion Report CSV
    const expRepBtn = document.getElementById("enrollExportReportBtn");
    if (expRepBtn) {
      expRepBtn.addEventListener("click", () => {
        if (!state.rows.length) return;
        const headers = ["Mobile Number", "Name", "DOB Used", "Member Type", "Title", "Gender", "Branch", "Current Address", "PIN", "State", "District", "City", "Language", "Status", "Master GVLC ID", "Welcome Sent", "Updated At"];
        const rows = state.rows.map((r) => [
          r.mobile, r.name, r.dob, r.memberType, r.title, r.gender, r.branch, r.address, r.pin, r.state, r.district, r.city, r.language,
          r.status, r.masterGvlcId || "", r.welcomeSent ? "Yes" : "No", r.updatedAt || ""
        ]);
        downloadCsv(`GVLC_Enrollment_Report_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
        showToast("Enrollment Report CSV downloaded!");
      });
    }

    // Export Cleaned Pending Queue CSV (for Desktop-to-Android prep)
    const expCleanBtn = document.getElementById("enrollExportCleanBtn");
    if (expCleanBtn) {
      expCleanBtn.addEventListener("click", () => {
        const pending = state.rows.filter((r) => r.status === "pending");
        if (!pending.length) {
          showToast("No pending rows to export.");
          return;
        }
        const headers = ["Mobile Number", "Member Type", "Title", "Birthday", "Name", "Gender", "Branch", "Current Address", "PIN", "STATE", "DISTRICT", "CITY", "LANGUAGE"];
        const rows = pending.map((r) => [
          r.mobile, r.memberType, r.title, r.dob, r.name, r.gender, r.branch, r.address, r.pin, r.state, r.district, r.city, r.language
        ]);
        downloadCsv(`GVLC_Cleaned_Pending_Enroll_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
        showToast(`Exported ${pending.length} clean pending row(s)!`);
      });
    }

    render();
  }

  return { init, render, toggleSplitMode };
})();
