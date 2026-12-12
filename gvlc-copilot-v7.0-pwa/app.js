// GVLC Co-Pilot v7.0 Unified Mobile & Desktop PWA — 100% Offline, Zero External CDNs/APIs
// Features: Query & Script Library, Promotions & NPI Launch (Photo/PDF + DSR Targeting + 50/Day Safe-Send),
// Point Expiry, e-KYC Priority Filter & Sorter, CCRP/GVLC Meets, Interactive GPS Locator Map & Multi-Segment Filters.

const AppStore = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem("gvlc_mob_" + key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  },
  set(key, val) {
    try {
      localStorage.setItem("gvlc_mob_" + key, JSON.stringify(val));
    } catch (e) {
      console.warn("Storage write failed:", e);
    }
  },
  remove(key) {
    try {
      localStorage.removeItem("gvlc_mob_" + key);
    } catch (e) {}
  }
};

// ==================== STATE ====================
let activeMemberRecord = null;
let activeGroupTemplateOverride = null;
let replyLanguage = "hi";
let currentSelectedScriptKey = "";
let includeHelplineNote = true;
let brandProfile = { ...DEFAULT_BRAND_PROFILE };

let pendingMasterParsed = null;
let pendingMasterFileName = "";

// Promotions & NPI Launch State
let promoSchemes = [];
let promoQueueItems = [];
let promoMediaAsset = null; // { key, blob, name, type, size }
let promoSelectedSegments = new Set();
let promoSelectedTiers = new Set();

let npiCampaigns = [];
let npiQueueItems = [];
let npiMediaAsset = null;
let npiSelectedSegments = new Set();
let npiSelectedTiers = new Set();

let pennyDropItems = [];
let pennyDropTemplate = DEFAULT_PENNY_DROP_TEMPLATE;
let pointExpiryItems = [];
let pointExpiryTemplate = "";

// eKYC v6.0 State
let ekycAllMembers = [];
let ekycQuickList = null;
let ekycCurrentMode = "not_submitted";
let ekycDateField = "firstScan"; // "firstScan" | "enrollment"
let ekycRecencyDays = "all";     // "all" | "30" | "90" | "180" | "365" | "custom"
let ekycSortBy = "points_desc";  // "points_desc" | "first_scan_desc" | "enroll_desc"
let ekycScannedOnly = false;

let sentTracker = { promo: {}, npi: {}, penny: {}, expiry: {}, ekyc: {} };
let tallyFilterState = { promo: "all", npi: "all", penny: "all", expiry: "all", ekyc: "all" };

// Daily WhatsApp Safe-Send Guard State (Default: 50/day)
let safeSendState = { dateKey: "", count: 0, limit: 50 };

// Locator State
let locatorRecords = [];
let locatorLastResults = [];
let locatorLastMeta = {};
let locatorSortBy = "distance";
let locatorVisitFilter = "all";
let locatorViewMode = "list"; // "list" | "map"
let locSelectedSegments = new Set();
let visitHistoryCache = { byKey: new Map(), byMobile: new Map() };
let selectedRouteStops = new Map();
const REVISIT_DAYS_THRESHOLD = 90;
const MAX_ROUTE_STOPS = 9;
const MAX_MEDIA_BYTES = 10 * 1024 * 1024; // 10 MB

let deferredInstallPrompt = null;
let libActiveMember = null;

// ==================== DOM REFS ====================
const pwaInstallBtn = document.getElementById("pwaInstallBtn");
const replyLangSelect = document.getElementById("replyLangSelect");
const replyLangBadge = document.getElementById("replyLangBadge");
const footerBrandText = document.getElementById("footerBrandText");

// Safe-Send Progress Bar
const safeSendLabel = document.getElementById("safeSendLabel");
const safeSendBarFill = document.getElementById("safeSendBarFill");
const safeSendWarnText = document.getElementById("safeSendWarnText");
const safeSendAdjustBtn = document.getElementById("safeSendAdjustBtn");
const safeSendLimitBtn = document.getElementById("safeSendLimitBtn");

// Drawers
const masterToggleBtn = document.getElementById("masterToggleBtn");
const masterPanel = document.getElementById("masterPanel");
const masterStatusBox = document.getElementById("masterStatusBox");
const masterFileInput = document.getElementById("masterFileInput");
const masterMapperBox = document.getElementById("masterMapperBox");
const mapMasterMobile = document.getElementById("mapMasterMobile");
const mapMasterId = document.getElementById("mapMasterId");
const mapMasterName = document.getElementById("mapMasterName");
const mapMasterType = document.getElementById("mapMasterType");
const mapMasterCC = document.getElementById("mapMasterCC");
const mapMasterBDE = document.getElementById("mapMasterBDE");
const mapMasterKyc = document.getElementById("mapMasterKyc");
const mapMasterCity = document.getElementById("mapMasterCity");
const mapMasterEnrollDate = document.getElementById("mapMasterEnrollDate");
const mapMasterFirstScanDate = document.getElementById("mapMasterFirstScanDate");
const mapMasterPointsEarned = document.getElementById("mapMasterPointsEarned");
const mapMasterBank = document.getElementById("mapMasterBank");
const mapMasterFirstLogin = document.getElementById("mapMasterFirstLogin");
const v7QueryPillarsWrap = document.getElementById("v7QueryPillarsWrap");
const v7QueryRedemptionsBox = document.getElementById("v7QueryRedemptionsBox");
const confirmMasterImportBtn = document.getElementById("confirmMasterImportBtn");

const settingsToggleBtn = document.getElementById("settingsToggleBtn");
const settingsPanel = document.getElementById("settingsPanel");
const creatorNameInput = document.getElementById("creatorNameInput");
const cityBadgeInput = document.getElementById("cityBadgeInput");
const dailyLimitSettingInput = document.getElementById("dailyLimitSettingInput");
const saveSettingsBtn = document.getElementById("saveSettingsBtn");
const resetDailyCounterBtn = document.getElementById("resetDailyCounterBtn");

// Tab 1: Query + Library
const quickLookupInput = document.getElementById("quickLookupInput");
const openMasterFromBarBtn = document.getElementById("openMasterFromBarBtn");
const quickLookupResults = document.getElementById("quickLookupResults");
const matchedMemberBanner = document.getElementById("matchedMemberBanner");
const clearQueryBtn = document.getElementById("clearQueryBtn");
const verificationSplitBanner = document.getElementById("verificationSplitBanner");
const verifBannerTitle = document.getElementById("verifBannerTitle");
const verifStatusDetails = document.getElementById("verifStatusDetails");
const chooseCCBtn = document.getElementById("chooseCCBtn");
const chooseBDEBtn = document.getElementById("chooseBDEBtn");
const chooseBothBtn = document.getElementById("chooseBothBtn");
const gvlcIdInput = document.getElementById("gvlcIdInput");
const mobileInput = document.getElementById("mobileInput");
const scriptOverrideSelect = document.getElementById("scriptOverrideSelect");
const aiSummaryBox = document.getElementById("aiSummaryBox");
const shortcutTag = document.getElementById("shortcutTag");
const idModeBadge = document.getElementById("idModeBadge");
const helplineNoteToggle = document.getElementById("helplineNoteToggle");
const carpenterReplyBox = document.getElementById("carpenterReplyBox");
const groupQuickPills = document.getElementById("groupQuickPills");
const groupReplyBox = document.getElementById("groupReplyBox");
const waCarpenterBtn = document.getElementById("waCarpenterBtn");
const callCarpenterBtn = document.getElementById("callCarpenterBtn");
const copyCarpenterBtn = document.getElementById("copyCarpenterBtn");
const copyGroupBtn = document.getElementById("copyGroupBtn");
const waGroupBtn = document.getElementById("waGroupBtn");

const libGvlcIdInput = document.getElementById("libGvlcIdInput");
const libMobileInput = document.getElementById("libMobileInput");
const libClearIdBtn = document.getElementById("libClearIdBtn");
const libMatchedBanner = document.getElementById("libMatchedBanner");
const librarySearch = document.getElementById("librarySearch");
const libraryList = document.getElementById("libraryList");

// Tab 2A: Promotions
const promoSchemeSelect = document.getElementById("promoSchemeSelect");
const toggleSchemeEditorBtn = document.getElementById("toggleSchemeEditorBtn");
const schemeEditorBox = document.getElementById("schemeEditorBox");
const schemeTitleInput = document.getElementById("schemeTitleInput");
const schemeBodyInput = document.getElementById("schemeBodyInput");
const saveSchemeBtn = document.getElementById("saveSchemeBtn");
const deleteSchemeBtn = document.getElementById("deleteSchemeBtn");
const promoMediaInput = document.getElementById("promoMediaInput");
const promoMediaRemoveBtn = document.getElementById("promoMediaRemoveBtn");
const promoMediaPreview = document.getElementById("promoMediaPreview");
const promoDsrTargetBox = document.getElementById("promoDsrTargetBox");
const promoUploadBox = document.getElementById("promoUploadBox");
const promoDsrStatusNote = document.getElementById("promoDsrStatusNote");
const promoSegChips = document.getElementById("promoSegChips");
const promoTierChips = document.getElementById("promoTierChips");
const promoDsrCity = document.getElementById("promoDsrCity");
const promoDsrTopN = document.getElementById("promoDsrTopN");
const promoDsrRadius = document.getElementById("promoDsrRadius");
const promoDsrRole = document.getElementById("promoDsrRole");
const promoDsrLat = document.getElementById("promoDsrLat");
const promoDsrLng = document.getElementById("promoDsrLng");
const promoUseGpsBtn = document.getElementById("promoUseGpsBtn");
const promoBuildDsrQueueBtn = document.getElementById("promoBuildDsrQueueBtn");
const promoFileInput = document.getElementById("promoFileInput");
const promoTallyBar = document.getElementById("promoTallyBar");
const promoTallyText = document.getElementById("promoTallyText");
const promoResetTallyBtn = document.getElementById("promoResetTallyBtn");
const promoClearListBtn = document.getElementById("promoClearListBtn");
const promoQueueContainer = document.getElementById("promoQueueContainer");

// Tab 2B: NPI Launch
const npiCampaignSelect = document.getElementById("npiCampaignSelect");
const toggleNpiEditorBtn = document.getElementById("toggleNpiEditorBtn");
const npiEditorBox = document.getElementById("npiEditorBox");
const npiProductNameInput = document.getElementById("npiProductNameInput");
const npiSegmentInput = document.getElementById("npiSegmentInput");
const npiBodyInput = document.getElementById("npiBodyInput");
const saveNpiBtn = document.getElementById("saveNpiBtn");
const deleteNpiBtn = document.getElementById("deleteNpiBtn");
const npiMediaInput = document.getElementById("npiMediaInput");
const npiMediaRemoveBtn = document.getElementById("npiMediaRemoveBtn");
const npiMediaPreview = document.getElementById("npiMediaPreview");
const npiDsrTargetBox = document.getElementById("npiDsrTargetBox");
const npiUploadBox = document.getElementById("npiUploadBox");
const npiDsrStatusNote = document.getElementById("npiDsrStatusNote");
const npiSegChips = document.getElementById("npiSegChips");
const npiTierChips = document.getElementById("npiTierChips");
const npiDsrCity = document.getElementById("npiDsrCity");
const npiDsrTopN = document.getElementById("npiDsrTopN");
const npiDsrRadius = document.getElementById("npiDsrRadius");
const npiDsrRole = document.getElementById("npiDsrRole");
const npiDsrLat = document.getElementById("npiDsrLat");
const npiDsrLng = document.getElementById("npiDsrLng");
const npiUseGpsBtn = document.getElementById("npiUseGpsBtn");
const npiBuildDsrQueueBtn = document.getElementById("npiBuildDsrQueueBtn");
const npiFileInput = document.getElementById("npiFileInput");
const npiTallyBar = document.getElementById("npiTallyBar");
const npiTallyText = document.getElementById("npiTallyText");
const npiResetTallyBtn = document.getElementById("npiResetTallyBtn");
const npiClearListBtn = document.getElementById("npiClearListBtn");
const npiQueueContainer = document.getElementById("npiQueueContainer");

// Tab 2C: Penny Drop
const togglePennyTplBtn = document.getElementById("togglePennyTplBtn");
const pennyStatusBox = document.getElementById("pennyStatusBox");
const pennyFileInput = document.getElementById("pennyFileInput");
const pennyTplBox = document.getElementById("pennyTplBox");
const pennyTplInput = document.getElementById("pennyTplInput");
const savePennyTplBtn = document.getElementById("savePennyTplBtn");
const pennyTallyBar = document.getElementById("pennyTallyBar");
const pennyTallyText = document.getElementById("pennyTallyText");
const pennyResetTallyBtn = document.getElementById("pennyResetTallyBtn");
const pennyClearListBtn = document.getElementById("pennyClearListBtn");
const pennySearchWrap = document.getElementById("pennySearchWrap");
const pennySearchInput = document.getElementById("pennySearchInput");
const pennyQueueContainer = document.getElementById("pennyQueueContainer");

// Tab 3: Point Expiry
const toggleExpiryTplBtn = document.getElementById("toggleExpiryTplBtn");
const expiryStatusBox = document.getElementById("expiryStatusBox");
const expiryDateInput = document.getElementById("expiryDateInput");
const expiryFileInput = document.getElementById("expiryFileInput");
const expiryTplBox = document.getElementById("expiryTplBox");
const expiryTplInput = document.getElementById("expiryTplInput");
const saveExpiryTplBtn = document.getElementById("saveExpiryTplBtn");
const resetExpiryTplBtn = document.getElementById("resetExpiryTplBtn");
const expiryTallyBar = document.getElementById("expiryTallyBar");
const expiryTallyText = document.getElementById("expiryTallyText");
const expiryResetTallyBtn = document.getElementById("expiryResetTallyBtn");
const expiryClearListBtn = document.getElementById("expiryClearListBtn");
const expirySearchWrap = document.getElementById("expirySearchWrap");
const expirySearchInput = document.getElementById("expirySearchInput");
const expiryQueueContainer = document.getElementById("expiryQueueContainer");

// Tab 4: Pending eKYC
const ekycRefreshBtn = document.getElementById("ekycRefreshBtn");
const ekycStatusBox = document.getElementById("ekycStatusBox");
const ekycCountNotSub = document.getElementById("ekycCountNotSub");
const ekycCountRej = document.getElementById("ekycCountRej");
const ekycCountPend = document.getElementById("ekycCountPend");
const ekycDateFieldSelect = document.getElementById("ekycDateFieldSelect");
const ekycSortSelect = document.getElementById("ekycSortSelect");
const ekycCustomDatesRow = document.getElementById("ekycCustomDatesRow");
const ekycDateFrom = document.getElementById("ekycDateFrom");
const ekycDateTo = document.getElementById("ekycDateTo");
const ekycScannedOnlyToggle = document.getElementById("ekycScannedOnlyToggle");
const ekycQuickModeBanner = document.getElementById("ekycQuickModeBanner");
const ekycQuickModeText = document.getElementById("ekycQuickModeText");
const ekycExitQuickBtn = document.getElementById("ekycExitQuickBtn");
const ekycTallyBar = document.getElementById("ekycTallyBar");
const ekycTallyText = document.getElementById("ekycTallyText");
const ekycResetTallyBtn = document.getElementById("ekycResetTallyBtn");
const ekycSearchWrap = document.getElementById("ekycSearchWrap");
const ekycSearchInput = document.getElementById("ekycSearchInput");
const ekycQueueContainer = document.getElementById("ekycQueueContainer");

// Tab 7: Locator
const locatorFileStatus = document.getElementById("locatorFileStatus");
const locatorFileInput = document.getElementById("locatorFileInput");
const usePhoneGpsBtn = document.getElementById("usePhoneGpsBtn");
const locLatInput = document.getElementById("locLatInput");
const locLngInput = document.getElementById("locLngInput");
const locRadiusSelect = document.getElementById("locRadiusSelect");
const locCustomRadiusWrap = document.getElementById("locCustomRadiusWrap");
const locCustomRadiusInput = document.getElementById("locCustomRadiusInput");
const locatorFiltersWrap = document.getElementById("locatorFiltersWrap");
const locFilterBranch = document.getElementById("locFilterBranch");
const locFilterMemberType = document.getElementById("locFilterMemberType");
const locDateFrom = document.getElementById("locDateFrom");
const locDateTo = document.getElementById("locDateTo");
const locSegChips = document.getElementById("locSegChips");
const locSegCountBadge = document.getElementById("locSegCountBadge");
const locClearSegsBtn = document.getElementById("locClearSegsBtn");
const locSearchBtn = document.getElementById("locSearchBtn");
const locOpenMapBtn = document.getElementById("locOpenMapBtn");
const locExportBtn = document.getElementById("locExportBtn");
const locatorErrorBanner = document.getElementById("locatorErrorBanner");
const locatorControlsBar = document.getElementById("locatorControlsBar");
const locatorSummaryBox = document.getElementById("locatorSummaryBox");
const locatorMapContainer = document.getElementById("locatorMapContainer");
const locatorResultsContainer = document.getElementById("locatorResultsContainer");
const routeStickyBar = document.getElementById("routeStickyBar");
const routeStopCountText = document.getElementById("routeStopCountText");
const routeClearBtn = document.getElementById("routeClearBtn");
const routeLaunchBtn = document.getElementById("routeLaunchBtn");

const toastEl = document.getElementById("toast");

// ==================== HELPERS & DAILY SAFE-SEND PROGRESS TRACKER ====================
let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add("hidden"), 2600);
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getLocalDateKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function loadSafeSendState() {
  const today = getLocalDateKey();
  const saved = AppStore.get("safeSendState");
  if (saved && typeof saved === "object") {
    const limit = Number(saved.limit) >= 10 ? Number(saved.limit) : 50;
    if (saved.dateKey === today) {
      safeSendState = { dateKey: today, count: Math.max(0, Number(saved.count) || 0), limit };
    } else {
      // Midnight auto-reset!
      safeSendState = { dateKey: today, count: 0, limit };
    }
  } else {
    safeSendState = { dateKey: today, count: 0, limit: 50 };
  }
  AppStore.set("safeSendState", safeSendState);
  renderSafeSendBar();
}

function recordSafeSend(delta = 1) {
  const today = getLocalDateKey();
  if (safeSendState.dateKey !== today) {
    safeSendState.dateKey = today;
    safeSendState.count = 0;
  }
  safeSendState.count = Math.max(0, safeSendState.count + delta);
  AppStore.set("safeSendState", safeSendState);
  renderSafeSendBar();
}

function renderSafeSendBar() {
  const today = getLocalDateKey();
  if (safeSendState.dateKey !== today) {
    safeSendState.dateKey = today;
    safeSendState.count = 0;
    AppStore.set("safeSendState", safeSendState);
  }
  const c = safeSendState.count;
  const lim = safeSendState.limit || 50;
  const pct = Math.round((c / lim) * 100);
  const clampedPct = Math.min(100, pct);

  safeSendLabel.innerHTML = `🛡️ Daily WhatsApp Progress: <strong>${c} / ${lim}</strong> (${pct}%)`;
  safeSendBarFill.style.width = `${clampedPct}%`;
  safeSendBarFill.className = "safe-progress-fill " + (pct >= 100 ? "safe-red" : pct >= 80 ? "safe-amber" : "safe-green");

  if (pct >= 100) {
    safeSendWarnText.textContent = `⚠️ Daily safe cap (${lim}) reached! Pause bulk messaging to avoid a 24h WhatsApp restriction — your Pending queues are saved for tomorrow.`;
    safeSendWarnText.classList.remove("hidden");
  } else if (pct >= 80) {
    safeSendWarnText.textContent = `⏳ Approaching daily safe cap (${lim - c} messages remaining today).`;
    safeSendWarnText.classList.remove("hidden");
  } else {
    safeSendWarnText.classList.add("hidden");
  }
  if (dailyLimitSettingInput) dailyLimitSettingInput.value = lim;
}

safeSendAdjustBtn.addEventListener("click", () => {
  const raw = prompt("Add messages sent from your other device today (or negative number to subtract):", "10");
  if (raw === null) return;
  const n = parseInt(raw, 10);
  if (Number.isNaN(n)) {
    showToast("Enter a valid whole number.");
    return;
  }
  recordSafeSend(n);
  showToast(`Daily WhatsApp count updated to ${safeSendState.count} / ${safeSendState.limit}.`);
});

safeSendLimitBtn.addEventListener("click", () => {
  const raw = prompt("Set Daily WhatsApp Safe-Send Limit (Recommended: 40–60):", String(safeSendState.limit));
  if (raw === null) return;
  const n = parseInt(raw, 10);
  if (Number.isNaN(n) || n < 10 || n > 500) {
    showToast("Enter a limit between 10 and 500.");
    return;
  }
  safeSendState.limit = n;
  AppStore.set("safeSendState", safeSendState);
  renderSafeSendBar();
  showToast(`Daily safe cap set to ${n} messages/day.`);
});

function buildDirectCallBtnHtml(mobile) {
  const clean = XLSXParser.normalizePhone(mobile || "");
  if (!clean || clean.length !== 10) return "";
  return `<a class="btn btn-call btn-sm" href="tel:+91${clean}" title="Call +91${clean}" style="text-decoration:none; flex:0 0 44px; padding:0;">📞</a>`;
}

function updateQueryCallButton() {
  const clean = XLSXParser.normalizePhone(mobileInput.value || "");
  if (clean && clean.length === 10) {
    callCarpenterBtn.href = `tel:+91${clean}`;
    callCarpenterBtn.title = `Call +91${clean}`;
    callCarpenterBtn.classList.remove("hidden");
  } else {
    callCarpenterBtn.href = "#";
    callCarpenterBtn.classList.add("hidden");
  }
}

async function copyText(text) {
  if (!text || !text.trim()) {
    showToast("Nothing to copy");
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast("Copied to clipboard!");
  } catch (e) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand("copy");
      showToast("Copied to clipboard!");
    } catch (err) {
      showToast("Tap and hold the text box to copy.");
    }
    document.body.removeChild(ta);
  }
}

function openNativeWhatsApp(mobile, text, opts = {}) {
  const clean = XLSXParser.normalizePhone(mobile || "");
  const encoded = encodeURIComponent(text || "");
  let url = "";
  if (clean && clean.length === 10) {
    url = `https://wa.me/91${clean}${encoded ? `?text=${encoded}` : ""}`;
  } else if (encoded) {
    url = `https://wa.me/?text=${encoded}`;
  } else {
    showToast("Enter a mobile number or select a script first.");
    return;
  }
  if (opts && opts.trackSafeSend) {
    recordSafeSend(1);
  }
  window.open(url, "_blank", "noopener");
}

function saveSentTracker() {
  AppStore.set("sentTracker", sentTracker);
}

function applyBrandFooter() {
  const parts = [];
  if (brandProfile.creatorName && brandProfile.creatorName.trim()) {
    parts.push(`Crafted by ${brandProfile.creatorName.trim()}`);
  }
  if (brandProfile.cityBadge && brandProfile.cityBadge.trim()) {
    parts.push(brandProfile.cityBadge.trim());
  }
  parts.push("GVLC Co-Pilot v7.0");
  footerBrandText.textContent = parts.join(" • ");
}

function getEffectiveExpiryTemplate() {
  if (pointExpiryTemplate && pointExpiryTemplate.trim()) return pointExpiryTemplate;
  return DEFAULT_POINT_EXPIRY_TEMPLATES[replyLanguage] || DEFAULT_POINT_EXPIRY_TEMPLATES.hi;
}

// ==================== PLATFORM-AWARE MEDIA (PHOTO / PDF) HELPERS ====================
function isMobileDevice() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "") || window.innerWidth < 900;
}

function formatBytes(bytes) {
  if (!bytes) return "0 KB";
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  return Math.max(1, Math.round(bytes / 1024)) + " KB";
}

// Compress large images locally via Canvas so IndexedDB stays light on iOS & Redmi A3
async function compressImageIfNeeded(file) {
  if (!file.type || !file.type.startsWith("image/") || file.size <= 950 * 1024) {
    return file;
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = url;
    });
    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const compressed = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.84));
    if (compressed && compressed.size < file.size) {
      return new File([compressed], file.name.replace(/\.\w+$/, ".jpg"), { type: "image/jpeg" });
    }
    return file;
  } catch (e) {
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function renderMediaPreview(asset, previewEl, removeBtn) {
  if (!asset || !asset.blob) {
    previewEl.classList.add("hidden");
    previewEl.innerHTML = "";
    removeBtn.classList.add("hidden");
    return;
  }
  removeBtn.classList.remove("hidden");
  previewEl.classList.remove("hidden");
  const isPdf = asset.type === "application/pdf" || /\.pdf$/i.test(asset.name || "");
  if (isPdf) {
    previewEl.innerHTML = `
      <div class="media-pdf-ico">PDF</div>
      <div class="media-meta">
        <strong>${escapeHtml(asset.name)}</strong><br/>
        <span style="color:#6b5b65;">PDF Brochure • ${formatBytes(asset.size)} • Saved Offline</span>
      </div>
    `;
  } else {
    const thumbUrl = URL.createObjectURL(asset.blob);
    previewEl.innerHTML = `
      <img src="${thumbUrl}" class="media-thumb" alt="Attached Flyer" />
      <div class="media-meta">
        <strong>${escapeHtml(asset.name)}</strong><br/>
        <span style="color:#6b5b65;">Flyer Image • ${formatBytes(asset.size)} • Saved Offline</span>
      </div>
    `;
  }
}

async function handleMediaUpload(file, assetKey, onSaved) {
  if (!file) return;
  const isImg = file.type && file.type.startsWith("image/");
  const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  if (!isImg && !isPdf) {
    showToast("Only Photo (JPG/PNG/WebP) or PDF files are supported (no video uploads).");
    return;
  }
  if (file.size > MAX_MEDIA_BYTES) {
    showToast("File exceeds 10 MB limit. Please use a smaller Photo or PDF.");
    return;
  }
  const processed = isImg ? await compressImageIfNeeded(file) : file;
  const saved = await MasterDB.saveMediaAsset(assetKey, processed, {
    name: processed.name || file.name,
    type: processed.type || file.type,
    size: processed.size
  });
  onSaved(saved);
  showToast(`Attached ${saved.name} (${formatBytes(saved.size)})!`);
}

async function shareOrCopyMediaForCard(asset, mobile, message) {
  if (!asset || !asset.blob) {
    showToast("Attach a Photo or PDF first.");
    return;
  }
  const cleanMob = XLSXParser.normalizePhone(mobile || "");
  const isPdf = asset.type === "application/pdf" || /\.pdf$/i.test(asset.name || "");
  const fileObj = new File([asset.blob], asset.name || (isPdf ? "brochure.pdf" : "flyer.jpg"), {
    type: asset.type || (isPdf ? "application/pdf" : "image/jpeg")
  });

  // Mobile: Use Web Share API with file + text (and copy 10-digit mobile first for quick search)
  if (isMobileDevice() && navigator.canShare && navigator.canShare({ files: [fileObj] })) {
    try {
      if (cleanMob) {
        try { await navigator.clipboard.writeText(cleanMob); } catch (e) {}
      }
      await navigator.share({
        files: [fileObj],
        title: asset.name || "Godrej GVLC",
        text: message || ""
      });
      showToast("Shared via native sheet!");
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }

  // Desktop Web (or fallback when Web Share with files isn't supported)
  if (!isPdf && navigator.clipboard && window.ClipboardItem) {
    try {
      // Convert to PNG blob for maximum desktop ClipboardItem compatibility (WhatsApp Web Ctrl+V!)
      const pngBlob = await new Promise((resolve, reject) => {
        const imgUrl = URL.createObjectURL(asset.blob);
        const img = new Image();
        img.onload = () => {
          const c = document.createElement("canvas");
          c.width = img.width;
          c.height = img.height;
          c.getContext("2d").drawImage(img, 0, 0);
          URL.revokeObjectURL(imgUrl);
          c.toBlob((b) => (b ? resolve(b) : reject(new Error("PNG fail"))), "image/png");
        };
        img.onerror = (e) => { URL.revokeObjectURL(imgUrl); reject(e); };
        img.src = imgUrl;
      });
      await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);
      showToast("📋 Image copied! Press Ctrl+V in WhatsApp Web chat.");
      return;
    } catch (e) {
      // Fall through to quick download
    }
  }

  // Fallback for PDF on Desktop (or unsupported clipboard): instant local download for drag & drop
  const dlUrl = URL.createObjectURL(asset.blob);
  const a = document.createElement("a");
  a.href = dlUrl;
  a.download = fileObj.name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(dlUrl);
  }, 500);
  showToast(`⬇ Saved ${fileObj.name} — attach or drag into WhatsApp!`);
}

// ==================== PWA SERVICE WORKER & INSTALL PROMPT ====================
if ("serviceWorker" in navigator && location.protocol !== "chrome-extension:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.warn("SW registration skipped:", err);
    });
  });
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  pwaInstallBtn.classList.remove("hidden");
});

pwaInstallBtn.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  const choice = await deferredInstallPrompt.userChoice;
  if (choice && choice.outcome === "accepted") {
    pwaInstallBtn.classList.add("hidden");
    showToast("Installing GVLC Co-Pilot v7.0...");
  }
  deferredInstallPrompt = null;
});

window.addEventListener("appinstalled", () => {
  pwaInstallBtn.classList.add("hidden");
  showToast("GVLC Co-Pilot v7.0 installed!");
});

// ==================== 7-LANGUAGE SWITCHER ====================
function renderActiveQueryReply() {
  if (!currentSelectedScriptKey || !GVLC_SCRIPTS[currentSelectedScriptKey]) return;
  const memberName = activeMemberRecord ? activeMemberRecord.name : "";
  const gvlcId = (activeMemberRecord && activeMemberRecord.gvlcId) || gvlcIdInput.value.trim();
  carpenterReplyBox.value = getScriptBody(currentSelectedScriptKey, replyLanguage, memberName, {
    gvlcId,
    appendStandardFooter: true,
    includeHelplineNote
  });
}

function setReplyLanguage(lang, save = true) {
  const valid = SUPPORTED_LANGUAGES.some((l) => l.code === lang);
  replyLanguage = valid ? lang : "hi";
  if (replyLangSelect) replyLangSelect.value = replyLanguage;
  if (replyLangBadge) replyLangBadge.textContent = getLangLabel(replyLanguage);
  if (save) AppStore.set("replyLanguage", replyLanguage);

  renderActiveQueryReply();
  if (!pointExpiryTemplate) {
    expiryTplInput.value = getEffectiveExpiryTemplate();
  }
  renderLibrary(librarySearch.value);
  if (pointExpiryItems.length) renderExpiryQueue(expirySearchInput.value);
  if (ekycAllMembers.length || ekycQuickList) renderEkycQueue(ekycSearchInput.value);
  if (typeof EngagementModule !== "undefined") EngagementModule.onLanguageChanged();
}

replyLangSelect.addEventListener("change", () => {
  setReplyLanguage(replyLangSelect.value, true);
  showToast(`Language: ${getLangLabel(replyLanguage)}`);
});

helplineNoteToggle.addEventListener("change", () => {
  includeHelplineNote = helplineNoteToggle.checked;
  AppStore.set("includeHelplineNote", includeHelplineNote);
  renderActiveQueryReply();
  renderLibrary(librarySearch.value);
  showToast(includeHelplineNote ? "Helpline WhatsApp note ON" : "Helpline WhatsApp note OFF");
});

// ==================== INITIALIZATION ====================
async function initUI() {
  MasterDB.requestPersistentStorage();
  QuickAddEngine.initModalListeners();
  loadSafeSendState();

  scriptOverrideSelect.innerHTML = `<option value="">-- Select Any Script --</option>`;
  Object.entries(GVLC_SCRIPTS).forEach(([key, item]) => {
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = `${item.shortcut} — ${item.title}`;
    scriptOverrideSelect.appendChild(opt);
  });

  groupQuickPills.innerHTML = "";
  QUICK_GROUP_TEMPLATES.forEach((item) => {
    const btn = document.createElement("button");
    btn.className = "pill-btn";
    btn.textContent = item.label;
    btn.addEventListener("click", () => {
      activeGroupTemplateOverride = item.template;
      updateGroupBoxOnly();
    });
    groupQuickPills.appendChild(btn);
  });

  const savedBrand = AppStore.get("brandProfile");
  if (savedBrand && typeof savedBrand === "object") {
    brandProfile = { ...DEFAULT_BRAND_PROFILE, ...savedBrand };
  }
  creatorNameInput.value = brandProfile.creatorName || "";
  cityBadgeInput.value = brandProfile.cityBadge || "Designed in Ahmedabad";
  applyBrandFooter();

  includeHelplineNote = AppStore.get("includeHelplineNote", true) !== false;
  helplineNoteToggle.checked = includeHelplineNote;

  const savedSent = AppStore.get("sentTracker");
  if (savedSent && typeof savedSent === "object") {
    sentTracker = {
      promo: savedSent.promo || {},
      npi: savedSent.npi || {},
      penny: savedSent.penny || {},
      expiry: savedSent.expiry || {},
      ekyc: savedSent.ekyc || {}
    };
  }

  const savedSchemes = AppStore.get("promoSchemes");
  promoSchemes = Array.isArray(savedSchemes) && savedSchemes.length ? savedSchemes : [...DEFAULT_PROMO_SCHEMES];
  renderPromoDropdown();

  const savedNpis = AppStore.get("npiCampaigns");
  npiCampaigns = Array.isArray(savedNpis) && savedNpis.length ? savedNpis : [...DEFAULT_NPI_CAMPAIGNS];
  renderNpiDropdown();

  pennyDropTemplate = AppStore.get("pennyDropTemplate", DEFAULT_PENNY_DROP_TEMPLATE);
  pennyTplInput.value = pennyDropTemplate;

  pointExpiryTemplate = AppStore.get("pointExpiryTemplate", "");
  const savedExpDate = AppStore.get("expiryDateLabel");
  if (savedExpDate) expiryDateInput.value = savedExpDate;

  mountSharedQuickAddBars();
  setReplyLanguage(AppStore.get("replyLanguage", "hi"), false);
  expiryTplInput.value = getEffectiveExpiryTemplate();

  // Restore saved media attachments (Photo/PDF)
  promoMediaAsset = await MasterDB.getMediaAsset("promo_media");
  renderMediaPreview(promoMediaAsset, promoMediaPreview, promoMediaRemoveBtn);
  npiMediaAsset = await MasterDB.getMediaAsset("npi_media");
  renderMediaPreview(npiMediaAsset, npiMediaPreview, npiMediaRemoveBtn);

  // Restore persistent queues
  const savedPromoQ = await MasterDB.getPromoQueue();
  if (savedPromoQ && Array.isArray(savedPromoQ.items) && savedPromoQ.items.length) {
    promoQueueItems = savedPromoQ.items;
    renderPromoQueue();
  }
  const savedNpiQ = await MasterDB.getNpiQueue();
  if (savedNpiQ && Array.isArray(savedNpiQ.items) && savedNpiQ.items.length) {
    npiQueueItems = savedNpiQ.items;
    renderNpiQueue();
  }

  visitHistoryCache = await MasterDB.getAllVisitsMap();
  await refreshMasterStatusUI();
  await loadEkycFromMasterDB();

  const savedPenny = await MasterDB.getPennyDropList();
  if (savedPenny && Array.isArray(savedPenny.items) && savedPenny.items.length) {
    pennyDropItems = savedPenny.items;
    pennyStatusBox.textContent = `✅ ${pennyDropItems.length} pending accounts loaded (${savedPenny.fileName} • ${savedPenny.updatedAt})`;
    pennySearchWrap.classList.remove("hidden");
    renderPennyQueue("");
  }

  const savedExpiry = await MasterDB.getPointExpiryList();
  if (savedExpiry && Array.isArray(savedExpiry.items) && savedExpiry.items.length) {
    pointExpiryItems = savedExpiry.items;
    expiryStatusBox.textContent = `✅ ${pointExpiryItems.length} accounts loaded (${savedExpiry.fileName} • ${savedExpiry.updatedAt})`;
    expirySearchWrap.classList.remove("hidden");
    renderExpiryQueue("");
  }

  async function loadLocatorDataFromDB() {
    const scanInfo = await MasterDB.getScanProfilesInfo();
    const scanProfiles = await MasterDB.getAllScanProfiles();
    if (scanProfiles && scanProfiles.length) {
      locatorRecords = scanProfiles;
      const rawTxt = scanInfo && scanInfo.rawRowCount ? ` (from ${scanInfo.rawRowCount.toLocaleString("en-IN")} rows)` : "";
      const riskTxt = scanInfo && scanInfo.atRiskCount ? ` • ⚠️ ${scanInfo.atRiskCount} At-Risk` : "";
      const flagTxt = scanInfo && scanInfo.suspiciousCount ? ` • 🚩 ${scanInfo.suspiciousCount} Audit Flags` : "";
      locatorFileStatus.textContent = `✅ ${scanProfiles.length.toLocaleString("en-IN")} pre-aggregated carpenter profiles${rawTxt}${riskTxt}${flagTxt}`;
      populateLocatorFilters(locatorRecords);
      return;
    }
    const savedLoc = await MasterDB.getLocatorRecords();
    if (savedLoc && Array.isArray(savedLoc.rows) && savedLoc.rows.length) {
      const masterLookup = await MasterDB.getAllMembersLookup();
      locatorRecords = GVLCLocator.enrichMemberTypes(savedLoc.rows, masterLookup);
      locatorFileStatus.textContent = `✅ ${locatorRecords.length.toLocaleString("en-IN")} scan rows loaded • ${savedLoc.fileName} (${savedLoc.updatedAt})`;
      populateLocatorFilters(locatorRecords);
    }
  }

  await loadLocatorDataFromDB();
  if (typeof GVLCv7 !== "undefined") {
    GVLCv7.initUI();
    await GVLCv7.refreshCaches();
  }
  await refreshPromoNpiDsrOptions();
  await EngagementModule.init();
  EngagementModule.refreshCityDropdown(locatorRecords);

  window.onV7DataReloaded = async () => {
    visitHistoryCache = await MasterDB.getAllVisitsMap();
    await refreshMasterStatusUI();
    await loadEkycFromMasterDB();
    await loadLocatorDataFromDB();
    await refreshPromoNpiDsrOptions();
    EngagementModule.refreshCityDropdown(locatorRecords);
    if (activeMemberRecord) renderQueryV7Panels(activeMemberRecord);
    if (locatorLastResults.length) renderLocatorResults(locatorLastResults, { resetMapView: false });
  };
}

function mountSharedQuickAddBars() {
  // 1. Promotions Quick-Add
  QuickAddEngine.mountBar({
    containerId: "promoQuickAddContainer",
    title: "Review Promotions Contacts",
    confirmLabel: "✅ Load into Promo Queue",
    showPointsField: false,
    onConfirm: async (items) => {
      const scheme = getSelectedScheme();
      if (!scheme) return;
      promoQueueItems = items.map((m) => ({
        trackKey: m.mobile || m.gvlcId,
        title: m.name || `Mobile: ${m.mobile}`,
        subtitle: `${m.mobile || "No Mobile"}${m.gvlcId ? " • " + m.gvlcId : ""}${m.memberType ? " • " + m.memberType : ""}`,
        mobile: m.mobile,
        message: fillPromoNpiPlaceholders(scheme.body, {
          name: m.name, gvlcId: m.gvlcId, memberType: m.memberType, city: m.city, mobile: m.mobile
        })
      }));
      await MasterDB.savePromoQueue(promoQueueItems, "Smart Paste List");
      renderPromoQueue();
      showToast(`Loaded ${promoQueueItems.length} Promo contact(s)!`);
    }
  });

  // 2. NPI Launch Quick-Add
  QuickAddEngine.mountBar({
    containerId: "npiQuickAddContainer",
    title: "Review NPI Launch Contacts",
    confirmLabel: "✅ Load into NPI Queue",
    showPointsField: false,
    onConfirm: async (items) => {
      const camp = getSelectedNpi();
      if (!camp) return;
      npiQueueItems = items.map((m) => ({
        trackKey: m.mobile || m.gvlcId,
        title: m.name || `Mobile: ${m.mobile}`,
        subtitle: `${m.mobile || "No Mobile"}${m.gvlcId ? " • " + m.gvlcId : ""}${m.memberType ? " • " + m.memberType : ""}`,
        mobile: m.mobile,
        message: fillPromoNpiPlaceholders(camp.body, {
          name: m.name, gvlcId: m.gvlcId, memberType: m.memberType, city: m.city,
          segment: camp.segment, productName: camp.productName, mobile: m.mobile
        })
      }));
      await MasterDB.saveNpiQueue(npiQueueItems, "Smart Paste List");
      renderNpiQueue();
      showToast(`Loaded ${npiQueueItems.length} NPI contact(s)!`);
    }
  });

  // 3. Penny Drop Quick-Add
  QuickAddEngine.mountBar({
    containerId: "pennyQuickAddContainer",
    title: "Review Penny Drop Contacts",
    confirmLabel: "✅ Load into Penny Drop Queue",
    showPointsField: false,
    onConfirm: async (items) => {
      const todayStr = XLSXParser.formatMsToDateStr(Date.now());
      pennyDropItems = items.map((m) => ({
        name: m.name || "",
        mobile: m.mobile || "",
        gvlcId: m.gvlcId || "",
        date: todayStr
      }));
      await MasterDB.savePennyDropList(pennyDropItems, "Quick-Add List");
      pennyStatusBox.textContent = `✅ ${pennyDropItems.length} Quick-Add Penny Drop contact(s) loaded`;
      pennySearchWrap.classList.remove("hidden");
      renderPennyQueue("");
      showToast(`Loaded ${pennyDropItems.length} Penny Drop contact(s)!`);
    }
  });

  // 4. Point Expiry Quick-Add
  QuickAddEngine.mountBar({
    containerId: "expiryQuickAddContainer",
    title: "Review Point Expiry Contacts",
    confirmLabel: "✅ Load into Point Expiry Queue",
    showPointsField: true,
    onConfirm: async (items) => {
      pointExpiryItems = items.map((m) => ({
        name: m.name || "",
        gvlcId: m.gvlcId || "",
        mobile: m.mobile || "",
        currentPoints: "",
        expiringPoints: m.expiringPoints || ""
      }));
      await MasterDB.savePointExpiryList(pointExpiryItems, "Quick-Add List");
      expiryStatusBox.textContent = `✅ ${pointExpiryItems.length} Quick-Add Point Expiry account(s) loaded`;
      expirySearchWrap.classList.remove("hidden");
      renderExpiryQueue("");
      showToast(`Loaded ${pointExpiryItems.length} Point Expiry account(s)!`);
    }
  });

  // 5. eKYC Quick-Add
  QuickAddEngine.mountBar({
    containerId: "ekycQuickAddContainer",
    title: "Review eKYC Quick-Add Contacts",
    confirmLabel: "✅ Load into eKYC Queue",
    showPointsField: false,
    onConfirm: (items) => {
      ekycQuickList = items.map((m) => ({
        name: m.name || "",
        gvlcId: m.gvlcId || "",
        mobile: m.mobile || "",
        memberType: m.memberType || "",
        kycStatus: m.kycStatus || (ekycCurrentMode === "rejected" ? "Rejected" : ekycCurrentMode === "pending" ? "Pending" : "Not Submitted"),
        kycCategory: ekycCurrentMode,
        pointsEarned: 0,
        enrollmentDateMs: null,
        enrollmentDateStr: "",
        firstScanDateMs: null,
        firstScanDateStr: ""
      }));
      ekycQuickModeText.textContent = `⚡ Quick-Add List Active (${ekycQuickList.length} contact(s))`;
      ekycQuickModeBanner.classList.remove("hidden");
      ekycSearchWrap.classList.remove("hidden");
      renderEkycQueue("");
      showToast(`Loaded ${ekycQuickList.length} Quick-Add eKYC contact(s)!`);
    }
  });
}

async function refreshMasterStatusUI() {
  const info = await MasterDB.getMasterInfo();
  if (info && info.count) {
    masterStatusBox.textContent = `✅ ${info.count.toLocaleString("en-IN")} accounts loaded • ${info.fileName} (${info.updatedAt})`;
  } else {
    masterStatusBox.textContent = "No Detailed Sales Report uploaded yet. Upload your Excel file below.";
  }
}

// ==================== DRAWERS, NAVIGATION & GLOBAL TALLY / CLEAR CONTROLS ====================
masterToggleBtn.addEventListener("click", () => {
  settingsPanel.classList.add("hidden");
  const sh = document.getElementById("syncHubPanel"); if (sh) sh.classList.add("hidden");
  masterPanel.classList.toggle("hidden");
});

openMasterFromBarBtn.addEventListener("click", () => {
  settingsPanel.classList.add("hidden");
  masterPanel.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

settingsToggleBtn.addEventListener("click", () => {
  masterPanel.classList.add("hidden");
  const sh = document.getElementById("syncHubPanel"); if (sh) sh.classList.add("hidden");
  settingsPanel.classList.toggle("hidden");
});

document.querySelectorAll(".close-drawer-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById(btn.dataset.target).classList.add("hidden");
  });
});

saveSettingsBtn.addEventListener("click", () => {
  brandProfile = {
    ...brandProfile,
    creatorName: creatorNameInput.value.trim(),
    cityBadge: cityBadgeInput.value.trim() || "Designed in Ahmedabad"
  };
  AppStore.set("brandProfile", brandProfile);
  applyBrandFooter();

  const lim = parseInt(dailyLimitSettingInput.value, 10);
  if (Number.isFinite(lim) && lim >= 10 && lim <= 500) {
    safeSendState.limit = lim;
    AppStore.set("safeSendState", safeSendState);
    renderSafeSendBar();
  }
  settingsPanel.classList.add("hidden");
  showToast("Settings saved!");
});

resetDailyCounterBtn.addEventListener("click", () => {
  if (!confirm("Reset today's Daily WhatsApp Safe-Send counter back to 0?")) return;
  safeSendState.count = 0;
  safeSendState.dateKey = getLocalDateKey();
  AppStore.set("safeSendState", safeSendState);
  renderSafeSendBar();
  showToast("Daily WhatsApp counter reset to 0.");
});

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (typeof GVLCMapView !== "undefined") GVLCMapView.exitFullScreenIfOpen();
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach((c) => c.classList.add("hidden"));
    btn.classList.add("active");
    const targetTab = btn.dataset.tab;
    document.getElementById(`tab-${targetTab}`).classList.remove("hidden");
    updateRouteStickyBar();
    window.scrollTo({ top: 0, behavior: "instant" });
  });
});

document.querySelectorAll(".subtab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const parentTab = btn.closest(".tab-content");
    if (!parentTab) return;
    parentTab.querySelectorAll(".subtab-btn").forEach((b) => b.classList.remove("active"));
    parentTab.querySelectorAll(".subtab-content").forEach((c) => c.classList.add("hidden"));
    btn.classList.add("active");
    const target = parentTab.querySelector(`#subtab-${btn.dataset.subtab}`);
    if (target) target.classList.remove("hidden");
  });
});

document.querySelectorAll(".tally-filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    const scope = btn.dataset.scope;
    const filter = btn.dataset.filter;
    tallyFilterState[scope] = filter;
    document.querySelectorAll(`.tally-filter[data-scope="${scope}"]`).forEach((b) => {
      b.classList.toggle("active", b.dataset.filter === filter);
    });
    if (scope === "promo") renderPromoQueue();
    if (scope === "npi") renderNpiQueue();
    if (scope === "penny") renderPennyQueue(pennySearchInput.value);
    if (scope === "expiry") renderExpiryQueue(expirySearchInput.value);
    if (scope === "ekyc") renderEkycQueue(ekycSearchInput.value);
  });
});

// Reset Ticks (preserves list)
promoResetTallyBtn.addEventListener("click", () => {
  sentTracker.promo = {}; saveSentTracker(); renderPromoQueue(); showToast("Promotions ticks reset!");
});
npiResetTallyBtn.addEventListener("click", () => {
  sentTracker.npi = {}; saveSentTracker(); renderNpiQueue(); showToast("NPI Launch ticks reset!");
});
pennyResetTallyBtn.addEventListener("click", () => {
  sentTracker.penny = {}; saveSentTracker(); renderPennyQueue(pennySearchInput.value); showToast("Penny Drop ticks reset!");
});
expiryResetTallyBtn.addEventListener("click", () => {
  sentTracker.expiry = {}; saveSentTracker(); renderExpiryQueue(expirySearchInput.value); showToast("Point Expiry ticks reset!");
});
ekycResetTallyBtn.addEventListener("click", () => {
  sentTracker.ekyc = {}; saveSentTracker(); renderEkycQueue(ekycSearchInput.value); showToast("Pending eKYC ticks reset!");
});

// Feature #11: Global "🗑️ Clear List" Controls (with confirmation + file input reset)
promoClearListBtn.addEventListener("click", async () => {
  if (!promoQueueItems.length) return;
  if (!confirm(`Remove all ${promoQueueItems.length} contact(s) from the Promotions list?`)) return;
  promoQueueItems = [];
  sentTracker.promo = {};
  saveSentTracker();
  promoFileInput.value = "";
  await MasterDB.clearPromoQueue();
  renderPromoQueue();
  showToast("Promotions list cleared!");
});

npiClearListBtn.addEventListener("click", async () => {
  if (!npiQueueItems.length) return;
  if (!confirm(`Remove all ${npiQueueItems.length} contact(s) from the NPI Launch list?`)) return;
  npiQueueItems = [];
  sentTracker.npi = {};
  saveSentTracker();
  npiFileInput.value = "";
  await MasterDB.clearNpiQueue();
  renderNpiQueue();
  showToast("NPI Launch list cleared!");
});

pennyClearListBtn.addEventListener("click", async () => {
  if (!pennyDropItems.length) return;
  if (!confirm(`Remove all ${pennyDropItems.length} contact(s) from the Penny Drop list?`)) return;
  pennyDropItems = [];
  sentTracker.penny = {};
  saveSentTracker();
  pennyFileInput.value = "";
  pennySearchInput.value = "";
  pennySearchWrap.classList.add("hidden");
  pennyStatusBox.textContent = "No Penny Drop Excel uploaded yet.";
  await MasterDB.clearPennyDropList();
  renderPennyQueue("");
  showToast("Penny Drop list cleared!");
});

expiryClearListBtn.addEventListener("click", async () => {
  if (!pointExpiryItems.length) return;
  if (!confirm(`Remove all ${pointExpiryItems.length} account(s) from the Point Expiry list?`)) return;
  pointExpiryItems = [];
  sentTracker.expiry = {};
  saveSentTracker();
  expiryFileInput.value = "";
  expirySearchInput.value = "";
  expirySearchWrap.classList.add("hidden");
  expiryStatusBox.textContent = "No Point Expiry Excel uploaded yet.";
  await MasterDB.clearPointExpiryList();
  renderExpiryQueue("");
  showToast("Point Expiry list cleared!");
});

// ==================== DETAILED SALES REPORT UPLOAD (EXPANDED V6.0) ====================
function fillSelectOptions(selectEl, headers, selectedVal) {
  selectEl.innerHTML = `<option value="">-- None --</option>`;
  headers.forEach((h) => {
    const opt = document.createElement("option");
    opt.value = h;
    opt.textContent = h;
    if (h === selectedVal) opt.selected = true;
    selectEl.appendChild(opt);
  });
}

masterFileInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  masterFileInput.value = "";
  masterStatusBox.textContent = `⏳ Reading ${file.name}...`;
  try {
    const parsed = await XLSXParser.parseFile(file);
    pendingMasterParsed = parsed;
    pendingMasterFileName = file.name;
    const detected = XLSXParser.detectColumns(parsed.headers);
    fillSelectOptions(mapMasterMobile, parsed.headers, detected.mobile);
    fillSelectOptions(mapMasterId, parsed.headers, detected.gvlcId);
    fillSelectOptions(mapMasterName, parsed.headers, detected.name);
    fillSelectOptions(mapMasterType, parsed.headers, detected.memberType);
    fillSelectOptions(mapMasterCC, parsed.headers, detected.ccVerified);
    fillSelectOptions(mapMasterBDE, parsed.headers, detected.bdeVerified);
    fillSelectOptions(mapMasterKyc, parsed.headers, detected.kycStatus);
    fillSelectOptions(mapMasterCity, parsed.headers, detected.city);
    fillSelectOptions(mapMasterEnrollDate, parsed.headers, detected.enrollmentDate);
    fillSelectOptions(mapMasterFirstScanDate, parsed.headers, detected.firstScanDate);
    fillSelectOptions(mapMasterPointsEarned, parsed.headers, detected.pointsEarned);
    if (mapMasterBank) fillSelectOptions(mapMasterBank, parsed.headers, detected.bankStatus);
    if (mapMasterFirstLogin) fillSelectOptions(mapMasterFirstLogin, parsed.headers, detected.firstLoginDate);
    masterStatusBox.textContent = `Found ${parsed.rows.length.toLocaleString("en-IN")} rows in ${file.name}. Confirm columns below:`;
    masterMapperBox.classList.remove("hidden");
  } catch (err) {
    masterStatusBox.textContent = `❌ Error: ${err.message}`;
  }
});

confirmMasterImportBtn.addEventListener("click", async () => {
  if (!pendingMasterParsed) return;
  const colMob = mapMasterMobile.value;
  const colId = mapMasterId.value;
  const colName = mapMasterName.value;
  const colType = mapMasterType.value;
  const colCC = mapMasterCC.value;
  const colBDE = mapMasterBDE.value;
  const colKyc = mapMasterKyc.value;
  const colCity = mapMasterCity.value;
  const colEnroll = mapMasterEnrollDate.value;
  const colFirstScan = mapMasterFirstScanDate.value;
  const colPoints = mapMasterPointsEarned.value;
  const colBank = mapMasterBank ? mapMasterBank.value : "";
  const colFirstLogin = mapMasterFirstLogin ? mapMasterFirstLogin.value : "";

  if (!colMob) {
    showToast("Please select the Mobile Number column!");
    return;
  }

  confirmMasterImportBtn.disabled = true;
  confirmMasterImportBtn.textContent = "⏳ Importing on device...";
  try {
    const records = [];
    for (const row of pendingMasterParsed.rows) {
      const mobile = XLSXParser.normalizePhone(row[colMob]);
      if (!mobile || mobile.length < 10) continue;

      const rawEnroll = colEnroll ? row[colEnroll] : "";
      const enrollMs = XLSXParser.parseDateMs(rawEnroll);
      const enrollStr = enrollMs !== null ? XLSXParser.formatMsToDateStr(enrollMs) : XLSXParser.formatExcelDate(rawEnroll);

      const rawFirstScan = colFirstScan ? row[colFirstScan] : "";
      const firstScanMs = XLSXParser.parseDateMs(rawFirstScan);
      const firstScanStr = firstScanMs !== null ? XLSXParser.formatMsToDateStr(firstScanMs) : XLSXParser.formatExcelDate(rawFirstScan);

      const pointsEarned = colPoints ? XLSXParser.parsePointsNumber(row[colPoints]) : 0;
      const bankStatus = colBank ? String(row[colBank] || "").trim() : "";
      const rawFirstLogin = colFirstLogin ? row[colFirstLogin] : "";
      const firstLoginDateMs = XLSXParser.parseDateMs(rawFirstLogin);
      const firstLoginDateStr = firstLoginDateMs !== null ? XLSXParser.formatMsToDateStr(firstLoginDateMs) : XLSXParser.formatExcelDate(rawFirstLogin);

      records.push({
        mobile,
        gvlcId: colId ? String(row[colId] || "").trim() : "",
        name: colName ? String(row[colName] || "").trim() : "",
        memberType: colType ? String(row[colType] || "").trim() : "",
        ccVerified: colCC ? String(row[colCC] || "").trim().toUpperCase() : "",
        bdeVerified: colBDE ? String(row[colBDE] || "").trim().toUpperCase() : "",
        kycStatus: colKyc ? String(row[colKyc] || "").trim() : "",
        city: colCity ? String(row[colCity] || "").trim() : "",
        enrollmentDateMs: enrollMs,
        enrollmentDateStr: enrollStr,
        firstScanDateMs: firstScanMs,
        firstScanDateStr: firstScanStr,
        pointsEarned,
        bankStatus,
        firstLoginDateMs,
        firstLoginDateStr
      });
    }
    const meta = await MasterDB.saveMasterRecords(records, pendingMasterFileName);
    masterMapperBox.classList.add("hidden");
    pendingMasterParsed = null;
    await refreshMasterStatusUI();
    await loadEkycFromMasterDB();
    if (locatorRecords.length) {
      const lookup = await MasterDB.getAllMembersLookup();
      locatorRecords = GVLCLocator.enrichMemberTypes(locatorRecords, lookup);
      populateLocatorFilters(locatorRecords);
      EngagementModule.refreshCityDropdown(locatorRecords);
    }
    await refreshPromoNpiDsrOptions();
    showToast(`Imported ${meta.count.toLocaleString("en-IN")} GVLC accounts!`);
  } catch (err) {
    masterStatusBox.textContent = `❌ Import failed: ${err.message}`;
  } finally {
    confirmMasterImportBtn.disabled = false;
    confirmMasterImportBtn.textContent = "✅ Import All Accounts";
  }
});

// ==================== TAB 1: QUERY HANDLER & SCRIPT LIBRARY ====================
async function renderQueryV7Panels(member) {
  if (!v7QueryPillarsWrap || !v7QueryRedemptionsBox || typeof GVLCv7 === "undefined") return;
  if (!member) {
    v7QueryPillarsWrap.classList.add("hidden");
    v7QueryPillarsWrap.innerHTML = "";
    v7QueryRedemptionsBox.classList.add("hidden");
    v7QueryRedemptionsBox.innerHTML = "";
    return;
  }
  const redemptions = await MasterDB.getRedemptionsByGvlcId(member.gvlcId, member.mobile);
  v7QueryPillarsWrap.innerHTML = GVLCv7.buildFourPillarHtml(member, redemptions, true);
  v7QueryPillarsWrap.classList.remove("hidden");
  v7QueryPillarsWrap.querySelectorAll("[data-bank-script]").forEach((el) => {
    el.addEventListener("click", () => {
      const sc = el.dataset.bankScript;
      if (sc) {
        verificationSplitBanner.classList.add("hidden");
        applyScriptToBoxes(sc);
        showToast("Auto-loaded matching Bank script!");
      }
    });
  });

  if (redemptions && redemptions.length) {
    v7QueryRedemptionsBox.innerHTML = `
      <div class="reply-header" style="margin-bottom:4px;">
        <span class="small-label" style="margin:0;">🏦 Redemptions (${redemptions.length})</span>
        <button type="button" class="btn btn-primary btn-xs" id="v7QueryOpenProfBtn2">👤 360° Audit</button>
      </div>
      ${GVLCv7.buildRedemptionListHtml(redemptions, 8)}
    `;
    v7QueryRedemptionsBox.classList.remove("hidden");
    const b2 = document.getElementById("v7QueryOpenProfBtn2");
    if (b2) b2.onclick = () => GVLCv7.openCarpenterProfile(member.gvlcId, member.mobile);
  } else {
    v7QueryRedemptionsBox.classList.add("hidden");
    v7QueryRedemptionsBox.innerHTML = "";
  }
}

function setMatchedMember(member) {
  activeMemberRecord = member;
  if (!member) {
    matchedMemberBanner.classList.add("hidden");
    renderQueryV7Panels(null);
    updateQueryCallButton();
    if (currentSelectedScriptKey) renderActiveQueryReply();
    return;
  }
  const typeTag = member.memberType ? ` (${member.memberType})` : "";
  matchedMemberBanner.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
      <span>✅ <strong>${escapeHtml(member.name || "Member")}</strong>${escapeHtml(typeTag)} • <strong>${escapeHtml(member.gvlcId || "No ID")}</strong></span>
      <button type="button" class="btn btn-primary btn-xs" id="v7QueryOpenProfBtn">👤 360° Profile</button>
    </div>
  `;
  matchedMemberBanner.classList.remove("hidden");
  const pBtn = document.getElementById("v7QueryOpenProfBtn");
  if (pBtn && typeof GVLCv7 !== "undefined") {
    pBtn.onclick = () => GVLCv7.openCarpenterProfile(member.gvlcId, member.mobile);
  }
  if (member.mobile) mobileInput.value = member.mobile;
  if (member.gvlcId) gvlcIdInput.value = member.gvlcId;
  updateQueryCallButton();
  renderQueryV7Panels(member);
  if (currentSelectedScriptKey) applyScriptToBoxes(currentSelectedScriptKey);
  else updateGroupBoxOnly();
}

async function lookupAndApplyPhone(phone) {
  const clean = XLSXParser.normalizePhone(phone);
  if (!clean) return null;
  const member = await MasterDB.findByMobile(clean);
  setMatchedMember(member || null);
  return member;
}

let lookupDebounce = null;
quickLookupInput.addEventListener("input", () => {
  clearTimeout(lookupDebounce);
  const q = quickLookupInput.value.trim();
  if (q.length < 3) {
    quickLookupResults.classList.add("hidden");
    return;
  }
  lookupDebounce = setTimeout(async () => {
    const hits = await MasterDB.searchMembers(q, 8);
    if (!hits.length) {
      quickLookupResults.innerHTML = `<div class="lookup-item" style="color:#6b5b65;">No match in Detailed Sales Report</div>`;
      quickLookupResults.classList.remove("hidden");
      return;
    }
    quickLookupResults.innerHTML = "";
    hits.forEach((m) => {
      const div = document.createElement("div");
      div.className = "lookup-item";
      div.innerHTML = `<strong>${escapeHtml(m.name || "Member")}</strong> (${escapeHtml(m.gvlcId || "-")}) — ${escapeHtml(m.mobile)}`;
      div.addEventListener("click", () => {
        setMatchedMember(m);
        quickLookupInput.value = "";
        quickLookupResults.classList.add("hidden");
        showToast("Member loaded!");
      });
      quickLookupResults.appendChild(div);
    });
    quickLookupResults.classList.remove("hidden");
  }, 180);
});

function updateGroupBoxOnly() {
  const script = GVLC_SCRIPTS[currentSelectedScriptKey];
  const tpl = activeGroupTemplateOverride !== null ? activeGroupTemplateOverride : (script ? script.groupTemplate : "");
  const gvlcId = gvlcIdInput.value.trim();
  const mobile = mobileInput.value.trim();
  if (gvlcId) {
    idModeBadge.textContent = activeMemberRecord && activeMemberRecord.gvlcId === gvlcId ? "Master GVLC ID" : "Using GVLC ID";
  } else if (mobile) {
    idModeBadge.textContent = "Using Mobile No";
  } else {
    idModeBadge.textContent = "No ID / Mobile";
  }
  groupReplyBox.value = formatGroupMessage(tpl, gvlcId, mobile);
}

function clearReplyBoxesForSelection() {
  currentSelectedScriptKey = "";
  scriptOverrideSelect.value = "";
  shortcutTag.textContent = "";
  carpenterReplyBox.value = "";
  activeGroupTemplateOverride = "";
  groupReplyBox.value = "";
  updateGroupBoxOnly();
}

function applyScriptToBoxes(scriptKey) {
  const script = GVLC_SCRIPTS[scriptKey];
  if (!script) {
    clearReplyBoxesForSelection();
    return;
  }
  currentSelectedScriptKey = scriptKey;
  scriptOverrideSelect.value = scriptKey;
  shortcutTag.textContent = script.shortcut;
  renderActiveQueryReply();
  activeGroupTemplateOverride = null;
  updateGroupBoxOnly();
  if (scriptKey === "bde_verification" || scriptKey === "personal_meet") {
    activeGroupTemplateOverride = "";
    groupReplyBox.value = "";
  }
}

clearQueryBtn.addEventListener("click", () => {
  activeMemberRecord = null;
  matchedMemberBanner.classList.add("hidden");
  renderQueryV7Panels(null);
  verificationSplitBanner.classList.add("hidden");
  aiSummaryBox.classList.add("hidden");
  gvlcIdInput.value = "";
  mobileInput.value = "";
  quickLookupInput.value = "";
  updateQueryCallButton();
  document.querySelectorAll(".scenario-btn").forEach((b) => b.classList.remove("active"));
  clearReplyBoxesForSelection();
  showToast("Query cleared");
});

gvlcIdInput.addEventListener("input", async () => {
  updateGroupBoxOnly();
  const val = gvlcIdInput.value.trim();
  if (val.length >= 6) {
    const hit = await MasterDB.findByGvlcId(val);
    if (hit) { setMatchedMember(hit); return; }
  }
  if (activeMemberRecord && activeMemberRecord.gvlcId && activeMemberRecord.gvlcId.toUpperCase() !== val.toUpperCase()) {
    activeMemberRecord = null;
    matchedMemberBanner.classList.add("hidden");
  }
  renderActiveQueryReply();
});

mobileInput.addEventListener("input", async () => {
  updateQueryCallButton();
  updateGroupBoxOnly();
  const clean = XLSXParser.normalizePhone(mobileInput.value);
  if (clean.length === 10) {
    await lookupAndApplyPhone(clean);
  } else if (activeMemberRecord) {
    activeMemberRecord = null;
    matchedMemberBanner.classList.add("hidden");
    renderActiveQueryReply();
  }
});

scriptOverrideSelect.addEventListener("change", () => {
  const val = scriptOverrideSelect.value;
  if (!val) { clearReplyBoxesForSelection(); return; }
  verificationSplitBanner.classList.add("hidden");
  applyScriptToBoxes(val);
});

async function handleAccountVerificationAutoRouting() {
  if (!activeMemberRecord) {
    const mob = XLSXParser.normalizePhone(mobileInput.value);
    const gid = gvlcIdInput.value.trim();
    if (mob.length === 10) activeMemberRecord = await MasterDB.findByMobile(mob);
    else if (gid) activeMemberRecord = await MasterDB.findByGvlcId(gid);
    if (activeMemberRecord) setMatchedMember(activeMemberRecord);
  }

  const m = activeMemberRecord;
  const ccRaw = m && m.ccVerified ? m.ccVerified.toUpperCase() : "";
  const bdeRaw = m && m.bdeVerified ? m.bdeVerified.toUpperCase() : "";
  const hasVerifData = Boolean(ccRaw || bdeRaw);

  verificationSplitBanner.classList.remove("hidden");
  aiSummaryBox.classList.remove("hidden");

  if (hasVerifData) {
    const ccIsNo = ccRaw === "NO" || ccRaw === "N" || ccRaw === "PENDING" || ccRaw === "FALSE";
    const bdeIsNo = bdeRaw === "NO" || bdeRaw === "N" || bdeRaw === "PENDING" || bdeRaw === "FALSE";
    const idDisplay = (m && m.gvlcId) || gvlcIdInput.value.trim() || mobileInput.value.trim() || "Member";

    verifBannerTitle.textContent = `📋 Verification Status for ${idDisplay}`;
    verifStatusDetails.innerHTML = `Call Centre (CC): <strong>${escapeHtml(ccRaw || "NA")}</strong> &nbsp;|&nbsp; BDE: <strong>${escapeHtml(bdeRaw || "NA")}</strong>`;

    if (ccIsNo && bdeIsNo) {
      applyScriptToBoxes("cc_and_bde_verification");
      aiSummaryBox.innerHTML = `<strong>Auto-Matched:</strong> Both CC &amp; BDE are <strong>NO</strong> → Combined BDE Cleared + CC Verification reply &amp; CC group message ready.`;
      showToast("Both Pending → Combined reply ready!");
    } else if (ccIsNo) {
      applyScriptToBoxes("cc_verification");
      aiSummaryBox.innerHTML = `<strong>Auto-Matched:</strong> CC = <strong>NO</strong>, BDE = <strong>${escapeHtml(bdeRaw || "YES")}</strong> → CC Verification selected.`;
      showToast("CC Verification selected!");
    } else if (bdeIsNo) {
      applyScriptToBoxes("bde_verification");
      aiSummaryBox.innerHTML = `<strong>Auto-Matched:</strong> CC = <strong>${escapeHtml(ccRaw || "YES")}</strong>, BDE = <strong>NO</strong> → BDE Verification selected (No group msg).`;
      showToast("BDE Verification selected!");
    } else {
      clearReplyBoxesForSelection();
      aiSummaryBox.innerHTML = `Detailed Sales Report shows CC=<strong>${escapeHtml(ccRaw)}</strong>, BDE=<strong>${escapeHtml(bdeRaw)}</strong>. Tap a button above if needed.`;
    }
  } else {
    verifBannerTitle.textContent = `⚠️ Account Verification — Choose Type:`;
    verifStatusDetails.innerHTML = `Enter/select a member above for auto-check, or pick manually:`;
    clearReplyBoxesForSelection();
    aiSummaryBox.innerHTML = `<strong>Account Verification:</strong> Tap <strong>CC Only</strong>, <strong>BDE Only</strong>, or <strong>Both Pending</strong> above.`;
  }
}

document.querySelectorAll(".scenario-btn").forEach((btn) => {
  btn.addEventListener("click", async () => {
    document.querySelectorAll(".scenario-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const sc = btn.dataset.scenario;
    if (sc === "account_verification") {
      await handleAccountVerificationAutoRouting();
      return;
    }
    verificationSplitBanner.classList.add("hidden");
    applyScriptToBoxes(sc);
    const scriptObj = GVLC_SCRIPTS[sc];
    aiSummaryBox.classList.remove("hidden");
    aiSummaryBox.innerHTML = `<strong>Selected:</strong> ${escapeHtml(scriptObj ? scriptObj.title : sc)} (${escapeHtml(getLangLabel(replyLanguage))})`;
  });
});

chooseCCBtn.addEventListener("click", () => { applyScriptToBoxes("cc_verification"); showToast("CC Verification selected"); });
chooseBDEBtn.addEventListener("click", () => { applyScriptToBoxes("bde_verification"); showToast("BDE Verification selected"); });
chooseBothBtn.addEventListener("click", () => { applyScriptToBoxes("cc_and_bde_verification"); showToast("Both Pending selected"); });

waCarpenterBtn.addEventListener("click", () => openNativeWhatsApp(mobileInput.value, carpenterReplyBox.value));
copyCarpenterBtn.addEventListener("click", () => copyText(carpenterReplyBox.value));
copyGroupBtn.addEventListener("click", () => copyText(groupReplyBox.value));
waGroupBtn.addEventListener("click", () => {
  if (!groupReplyBox.value.trim()) { showToast("No group message for this case."); return; }
  openNativeWhatsApp("", groupReplyBox.value);
});

// ==================== REUSABLE QUEUE CARD (+ SINGLE REMOVE, MEDIA SHARE & SAFE-SEND) ====================
function buildTrackedQueueCard({ scope, trackKey, title, subtitle, badgesHtml, mobile, message, extraGroupMsg, mediaAsset, onStatusChange, onRemove }) {
  const isSent = Boolean(sentTracker[scope] && sentTracker[scope][trackKey]);
  const card = document.createElement("div");
  card.className = "queue-card" + (isSent ? " sent" : "");

  const hasMedia = Boolean(mediaAsset && mediaAsset.blob);
  const isPdf = hasMedia && (mediaAsset.type === "application/pdf" || /\.pdf$/i.test(mediaAsset.name || ""));
  const mediaBtnLabel = isMobileDevice()
    ? (isPdf ? "📤 Share PDF" : "📤 Share Photo")
    : (isPdf ? "⬇ Save PDF" : "📋 Copy Photo");

  card.innerHTML = `
    <div class="queue-top">
      <div style="min-width:0; flex:1;">
        <div class="queue-name">${isSent ? `<span class="sent-pill-badge">✓ SENT</span>` : ""}${escapeHtml(title)}</div>
        <div class="queue-meta">${escapeHtml(subtitle)}</div>
      </div>
      <div class="queue-top-btns">
        <button class="btn btn-secondary btn-xs mark-sent-btn" title="Toggle Sent status">${isSent ? "↺" : "✓"}</button>
        ${onRemove ? `<button class="btn btn-danger btn-xs remove-item-btn" title="Remove from this list">✕</button>` : ""}
      </div>
    </div>
    ${badgesHtml || ""}
    <div class="queue-preview">${escapeHtml(message)}</div>
    <div class="reply-actions">
      <button class="btn btn-whatsapp btn-sm open-wa-btn">💬 Direct Text</button>
      ${hasMedia ? `<button class="btn btn-plum-soft btn-sm share-media-btn">${mediaBtnLabel}</button>` : ""}
      ${buildDirectCallBtnHtml(mobile)}
      <button class="btn btn-secondary btn-sm copy-wa-btn" style="flex:0.55;">📋</button>
    </div>
    ${extraGroupMsg ? `
    <div class="lib-group-box">
      <div class="lib-group-label">📢 Group Escalation:</div>
      <div class="lib-group-preview">${escapeHtml(extraGroupMsg)}</div>
      <div class="reply-actions" style="margin-top:4px;">
        <button class="btn btn-primary btn-xs q-group-copy">📋 Copy Group</button>
        <button class="btn btn-whatsapp btn-xs q-group-wa">💬 Share</button>
      </div>
    </div>` : ""}
  `;

  function setSent(val) {
    if (!sentTracker[scope]) sentTracker[scope] = {};
    if (val) sentTracker[scope][trackKey] = true;
    else delete sentTracker[scope][trackKey];
    saveSentTracker();
    if (onStatusChange) onStatusChange();
  }

  card.querySelector(".mark-sent-btn").addEventListener("click", () => {
    setSent(!(sentTracker[scope] && sentTracker[scope][trackKey]));
  });

  if (onRemove) {
    card.querySelector(".remove-item-btn").addEventListener("click", () => onRemove());
  }

  card.querySelector(".open-wa-btn").addEventListener("click", () => {
    if (!mobile) {
      showToast("No mobile number available — upload Detailed Sales Report in 📊.");
      return;
    }
    if (sentTracker[scope] && sentTracker[scope][trackKey]) {
      if (!confirm(`Already marked as SENT to ${title} (${mobile}). Open WhatsApp again?`)) return;
    }
    openNativeWhatsApp(mobile, message, { trackSafeSend: true, source: scope });
    setSent(true);
  });

  if (hasMedia) {
    card.querySelector(".share-media-btn").addEventListener("click", async () => {
      await shareOrCopyMediaForCard(mediaAsset, mobile, message);
      if (!(sentTracker[scope] && sentTracker[scope][trackKey])) {
        recordSafeSend(1);
        setSent(true);
      }
    });
  }

  card.querySelector(".copy-wa-btn").addEventListener("click", () => copyText(message));

  if (extraGroupMsg) {
    card.querySelector(".q-group-copy").addEventListener("click", () => copyText(extraGroupMsg));
    card.querySelector(".q-group-wa").addEventListener("click", () => openNativeWhatsApp("", extraGroupMsg));
  }

  return card;
}

function updateTallyUI(scope, totalCount, sentCount) {
  const pendingCount = Math.max(0, totalCount - sentCount);
  const text = `Sent: ${sentCount} / ${totalCount} • Pending: ${pendingCount}`;
  if (scope === "promo") {
    promoTallyBar.classList.toggle("hidden", totalCount === 0);
    promoTallyText.textContent = text;
  } else if (scope === "npi") {
    npiTallyBar.classList.toggle("hidden", totalCount === 0);
    npiTallyText.textContent = text;
  } else if (scope === "penny") {
    pennyTallyBar.classList.toggle("hidden", totalCount === 0);
    pennyTallyText.textContent = text;
  } else if (scope === "expiry") {
    expiryTallyBar.classList.toggle("hidden", totalCount === 0);
    expiryTallyText.textContent = text;
  } else if (scope === "ekyc") {
    ekycTallyBar.classList.toggle("hidden", totalCount === 0);
    ekycTallyText.textContent = text;
  }
}

// ==================== SHARED DSR PRECISION TARGETING ENGINE (PROMO & NPI) ====================
async function refreshPromoNpiDsrOptions() {
  const masterMembers = await MasterDB.getAllMembers();
  const hasScanData = locatorRecords && locatorRecords.length > 0;
  const segmentsSet = new Set();
  const citiesSet = new Set();

  masterMembers.forEach((m) => { if (m.city) citiesSet.add(m.city.trim()); });
  if (hasScanData) {
    locatorRecords.forEach((r) => {
      if (Array.isArray(r.segmentsArr)) r.segmentsArr.forEach((s) => segmentsSet.add(s));
      else if (r.productSegment) segmentsSet.add(r.productSegment.trim());
      if (r.city) citiesSet.add(r.city.trim());
      else if (r.branchName) citiesSet.add(r.branchName.trim());
    });
  }

  const segments = Array.from(segmentsSet).sort();
  const cities = Array.from(citiesSet).sort();
  const statusMsg = hasScanData
    ? `✅ Ready: ${masterMembers.length.toLocaleString("en-IN")} DSR accounts + ${locatorRecords.length.toLocaleString("en-IN")} scan rows (Segments & GPS Radius unlocked).`
    : masterMembers.length
      ? `ℹ️ ${masterMembers.length.toLocaleString("en-IN")} Master DSR accounts loaded (Tier & City active). Upload Scan Report in 📍 Locator to unlock Product Segment & Radius filters.`
      : `⚠️ Upload Detailed Sales Report in 📊 (and Scan Report in 📍 Locator) to use DSR Precision Targeting.`;

  promoDsrStatusNote.textContent = statusMsg;
  npiDsrStatusNote.textContent = statusMsg;

  function renderSegChips(container, selectedSet) {
    container.innerHTML = "";
    if (!segments.length) {
      container.innerHTML = `<span class="muted-note" style="margin:0;">Upload Scan Report in 📍 Locator to load Product Segments.</span>`;
      return;
    }
    segments.forEach((seg) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-toggle" + (selectedSet.has(seg) ? " active" : "");
      btn.textContent = seg;
      btn.addEventListener("click", () => {
        if (selectedSet.has(seg)) selectedSet.delete(seg);
        else selectedSet.add(seg);
        btn.classList.toggle("active", selectedSet.has(seg));
      });
      container.appendChild(btn);
    });
  }

  renderSegChips(promoSegChips, promoSelectedSegments);
  renderSegChips(npiSegChips, npiSelectedSegments);

  populateSelectWithList(promoDsrCity, "All Cities", cities);
  populateSelectWithList(npiDsrCity, "All Cities", cities);
}

// Bind tier chips once
function bindTierChips(container, selectedSet) {
  container.querySelectorAll(".chip-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.val;
      if (selectedSet.has(val)) selectedSet.delete(val);
      else selectedSet.add(val);
      btn.classList.toggle("active", selectedSet.has(val));
    });
  });
}
bindTierChips(promoTierChips, promoSelectedTiers);
bindTierChips(npiTierChips, npiSelectedTiers);

async function buildTargetedAudienceFromDsr({ segmentsSet, tiersSet, city, topNVal, radiusStr, role, latStr, lngStr }) {
  const masterMembers = await MasterDB.getAllMembers();
  const masterLookup = await MasterDB.getAllMembersLookup();
  const hasScan = locatorRecords && locatorRecords.length > 0;
  const wantCity = (city || "").trim().toLowerCase();
  const wantRadius = Number(radiusStr);
  let originLat = Number(latStr);
  let originLng = Number(lngStr);

  // Auto-fill city centroid if radius set with city but no lat/lng
  if (hasScan && wantRadius > 0 && (!latStr || !lngStr) && wantCity) {
    const centroids = GVLCLocator.getCityCentroids(locatorRecords);
    const hit = centroids.find((c) => c.name.toLowerCase() === wantCity);
    if (hit) { originLat = hit.lat; originLng = hit.lng; }
  }
  const useGpsRadius = hasScan && Number.isFinite(wantRadius) && wantRadius > 0 &&
    Number.isFinite(originLat) && Number.isFinite(originLng) && !(originLat === 0 && originLng === 0);

  let pool = [];

  if (hasScan && Array.isArray(locatorRecords[0].groupedPins)) {
    // V7.0 Fast Path: Already pre-aggregated scan profiles!
    pool = locatorRecords.map((p) => {
      const hit = (p.membershipId && masterLookup.byId.get(p.membershipId.toUpperCase())) ||
                  (p.mobile && masterLookup.byMobile.get(p.mobile));
      let nearestDist = Infinity;
      if (useGpsRadius && p.groupedPins) {
        for (let j = 0; j < p.groupedPins.length; j++) {
          const d = GVLCLocator.haversineKm(originLat, originLng, p.groupedPins[j].lat, p.groupedPins[j].lng);
          if (d < nearestDist) nearestDist = d;
        }
      }
      return {
        mobile: p.mobile || hit?.mobile || "",
        gvlcId: p.membershipId || hit?.gvlcId || "",
        name: p.carpenterName || hit?.name || "",
        memberType: p.memberType || hit?.memberType || "",
        city: p.city || hit?.city || p.branchName || "",
        totalMrp: p.totalSellingPrice || 0,
        segmentsArr: p.segmentsArr || [],
        tierNorm: GVLCLocator.classifyTierPool(p.memberType || hit?.memberType || "").norm,
        nearestDist,
        isContractor: Boolean(p.isContractor)
      };
    });
  } else if (hasScan) {
    // Aggregate scan rows per unique member (joins with MasterDB for Tier, City, Mobile)
    const groups = new Map();
    for (let i = 0; i < locatorRecords.length; i++) {
      const r = locatorRecords[i];
      const key = r.membershipId ? `ID::${r.membershipId.toUpperCase()}` : `MOB::${r.mobile}`;
      let g = groups.get(key);
      if (!g) {
        const hit = (r.membershipId && masterLookup.byId.get(r.membershipId.toUpperCase())) ||
                    (r.mobile && masterLookup.byMobile.get(r.mobile));
        g = {
          mobile: r.mobile || hit?.mobile || "",
          gvlcId: r.membershipId || hit?.gvlcId || "",
          name: r.carpenterName || hit?.name || "",
          memberType: r.memberType || hit?.memberType || "",
          city: r.city || hit?.city || r.branchName || "",
          totalMrp: 0,
          segments: new Set(),
          nearestDist: Infinity,
          sites: []
        };
        groups.set(key, g);
      }
      g.totalMrp += r.sellingPrice || 0;
      if (r.productSegment) g.segments.add(r.productSegment.trim());
      if (r.lat !== null && r.lng !== null) {
        if (useGpsRadius) {
          const d = GVLCLocator.haversineKm(originLat, originLng, r.lat, r.lng);
          if (d < g.nearestDist) g.nearestDist = d;
        }
        if (g.sites.length < 4 && !g.sites.some((s) => GVLCLocator.haversineKm(s.lat, s.lng, r.lat, r.lng) <= 1.5)) {
          g.sites.push({ lat: r.lat, lng: r.lng });
        }
      }
    }
    pool = Array.from(groups.values()).map((g) => ({
      ...g,
      tierNorm: GVLCLocator.classifyTierPool(g.memberType).norm,
      isContractor: g.sites.length > 1,
      segmentsArr: Array.from(g.segments)
    }));
  } else {
    // Graceful fallback using Master DSR only (Tier & City filters work!)
    pool = masterMembers.map((m) => ({
      mobile: m.mobile || "",
      gvlcId: m.gvlcId || "",
      name: m.name || "",
      memberType: m.memberType || "",
      city: m.city || "",
      totalMrp: m.pointsEarned || 0,
      segmentsArr: [],
      tierNorm: GVLCLocator.classifyTierPool(m.memberType).norm,
      nearestDist: Infinity,
      isContractor: false
    }));
  }

  let filtered = pool.filter((m) => {
    if (!m.mobile || m.mobile.length !== 10) return false;
    if (segmentsSet.size > 0) {
      if (!m.segmentsArr.some((s) => segmentsSet.has(s))) return false;
    }
    if (tiersSet.size > 0 && !tiersSet.has(m.tierNorm)) return false;
    if (wantCity && !useGpsRadius && m.city.toLowerCase() !== wantCity) return false;
    if (useGpsRadius && m.nearestDist > wantRadius) return false;
    if (role === "contractor" && !m.isContractor) return false;
    if (role === "carpenter" && m.isContractor) return false;
    return true;
  });

  // Highest Scanned MRP / Points first!
  filtered.sort((a, b) => (b.totalMrp - a.totalMrp) || (a.nearestDist - b.nearestDist));

  if (topNVal !== "all") {
    const cap = Number(topNVal) || 50;
    filtered = filtered.slice(0, cap);
  }
  return filtered;
}

function attachGpsButton(btn, latInput, lngInput) {
  btn.addEventListener("click", () => {
    if (!navigator.geolocation) { showToast("GPS unavailable on this browser."); return; }
    btn.disabled = true;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        latInput.value = pos.coords.latitude.toFixed(6);
        lngInput.value = pos.coords.longitude.toFixed(6);
        btn.disabled = false;
        showToast("GPS coordinates filled!");
      },
      () => { btn.disabled = false; showToast("Allow Location access or pick a City."); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}
attachGpsButton(promoUseGpsBtn, promoDsrLat, promoDsrLng);
attachGpsButton(npiUseGpsBtn, npiDsrLat, npiDsrLng);

// ==================== TAB 2A: PROMOTIONS (SCHEMES) ====================
function renderPromoDropdown() {
  promoSchemeSelect.innerHTML = "";
  promoSchemes.forEach((s) => {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.title;
    promoSchemeSelect.appendChild(opt);
  });
}
function getSelectedScheme() {
  return promoSchemes.find((s) => s.id === promoSchemeSelect.value) || promoSchemes[0];
}

toggleSchemeEditorBtn.addEventListener("click", () => {
  const isHidden = schemeEditorBox.classList.toggle("hidden");
  if (!isHidden) {
    const current = getSelectedScheme();
    schemeTitleInput.value = current ? current.title : "";
    schemeBodyInput.value = current ? current.body : "";
  }
});

saveSchemeBtn.addEventListener("click", () => {
  const title = schemeTitleInput.value.trim();
  const body = schemeBodyInput.value.trim();
  if (!title || !body) { showToast("Enter both Scheme Title and Message!"); return; }
  const existingIdx = promoSchemes.findIndex((s) => s.title.toLowerCase() === title.toLowerCase());
  let savedId;
  if (existingIdx >= 0) {
    promoSchemes[existingIdx].body = body;
    savedId = promoSchemes[existingIdx].id;
  } else {
    savedId = "scheme_" + Date.now();
    promoSchemes.unshift({ id: savedId, title, body });
  }
  AppStore.set("promoSchemes", promoSchemes);
  renderPromoDropdown();
  promoSchemeSelect.value = savedId;
  schemeEditorBox.classList.add("hidden");
  showToast("Promotional scheme saved!");
});

deleteSchemeBtn.addEventListener("click", () => {
  if (promoSchemes.length <= 1) { showToast("Keep at least one promotional scheme."); return; }
  promoSchemes = promoSchemes.filter((s) => s.id !== promoSchemeSelect.value);
  AppStore.set("promoSchemes", promoSchemes);
  renderPromoDropdown();
  schemeEditorBox.classList.add("hidden");
  showToast("Scheme deleted.");
});

promoMediaInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  promoMediaInput.value = "";
  await handleMediaUpload(file, "promo_media", (saved) => {
    promoMediaAsset = saved;
    renderMediaPreview(promoMediaAsset, promoMediaPreview, promoMediaRemoveBtn);
    if (promoQueueItems.length) renderPromoQueue();
  });
});

promoMediaRemoveBtn.addEventListener("click", async () => {
  await MasterDB.deleteMediaAsset("promo_media");
  promoMediaAsset = null;
  renderMediaPreview(null, promoMediaPreview, promoMediaRemoveBtn);
  if (promoQueueItems.length) renderPromoQueue();
  showToast("Promo attachment removed.");
});

document.querySelectorAll(".promo-aud-mode").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".promo-aud-mode").forEach((b) => b.classList.toggle("active", b === btn));
    const isDsr = btn.dataset.mode === "dsr";
    promoDsrTargetBox.classList.toggle("hidden", !isDsr);
    promoUploadBox.classList.toggle("hidden", isDsr);
  });
});

promoBuildDsrQueueBtn.addEventListener("click", async () => {
  const scheme = getSelectedScheme();
  if (!scheme) return;
  const members = await buildTargetedAudienceFromDsr({
    segmentsSet: promoSelectedSegments,
    tiersSet: promoSelectedTiers,
    city: promoDsrCity.value,
    topNVal: promoDsrTopN.value,
    radiusStr: promoDsrRadius.value,
    role: promoDsrRole.value,
    latStr: promoDsrLat.value,
    lngStr: promoDsrLng.value
  });
  if (!members.length) {
    showToast("No DSR members match these filters. Try widening City/Tier/Segment.");
    return;
  }
  promoQueueItems = members.map((m) => ({
    trackKey: m.mobile,
    title: m.name || `Mobile: ${m.mobile}`,
    subtitle: `${m.mobile}${m.gvlcId ? " • " + m.gvlcId : ""}${m.memberType ? " • " + m.memberType : ""}${m.totalMrp ? " • ₹" + Math.round(m.totalMrp).toLocaleString("en-IN") : ""}`,
    mobile: m.mobile,
    message: fillPromoNpiPlaceholders(scheme.body, {
      name: m.name, gvlcId: m.gvlcId, memberType: m.memberType,
      city: m.city, segment: m.segmentsArr.join(", "), mobile: m.mobile
    })
  }));
  await MasterDB.savePromoQueue(promoQueueItems, "DSR Targeted Queue");
  renderPromoQueue();
  showToast(`Targeted ${promoQueueItems.length} high-value member(s)!`);
});

promoFileInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  promoFileInput.value = "";
  const scheme = getSelectedScheme();
  if (!scheme) return;
  try {
    const parsed = await XLSXParser.parseFile(file);
    const detected = XLSXParser.detectColumns(parsed.headers);
    const mobCol = detected.mobile || parsed.headers[0];
    const lookup = await MasterDB.getAllMembersLookup();
    const seen = new Set();
    const items = [];
    for (const r of parsed.rows) {
      const mobile = XLSXParser.normalizePhone(r[mobCol]);
      if (!mobile || mobile.length !== 10 || seen.has(mobile)) continue;
      seen.add(mobile);
      const member = lookup.byMobile.get(mobile);
      items.push({
        trackKey: mobile,
        title: member?.name || (detected.name ? String(r[detected.name] || "").trim() : "") || `Mobile: ${mobile}`,
        subtitle: `${mobile}${member?.gvlcId ? " • " + member.gvlcId : ""}${member?.memberType ? " • " + member.memberType : ""}`,
        mobile,
        message: fillPromoNpiPlaceholders(scheme.body, {
          name: member?.name || "", gvlcId: member?.gvlcId || "", memberType: member?.memberType || "", city: member?.city || "", mobile
        })
      });
    }
    promoQueueItems = items;
    await MasterDB.savePromoQueue(promoQueueItems, file.name);
    renderPromoQueue();
    showToast(`Loaded ${items.length} Promo contact(s) from ${file.name}!`);
  } catch (err) {
    showToast(`Upload failed: ${err.message}`);
  }
});

function renderPromoQueue() {
  promoQueueContainer.innerHTML = "";
  const total = promoQueueItems.length;
  let sentCount = 0;
  promoQueueItems.forEach((it) => { if (sentTracker.promo && sentTracker.promo[it.trackKey]) sentCount++; });
  updateTallyUI("promo", total, sentCount);

  const f = tallyFilterState.promo;
  const visible = promoQueueItems.filter((it) => {
    const isSent = Boolean(sentTracker.promo && sentTracker.promo[it.trackKey]);
    if (f === "pending") return !isSent;
    if (f === "sent") return isSent;
    return true;
  });
  if (!visible.length && total > 0) {
    promoQueueContainer.innerHTML = `<div class="muted-note" style="text-align:center; padding:12px;">No items in "${f}" filter.</div>`;
    return;
  }
  const frag = document.createDocumentFragment();
  visible.slice(0, 150).forEach((it) => {
    frag.appendChild(buildTrackedQueueCard({
      scope: "promo",
      trackKey: it.trackKey,
      title: it.title,
      subtitle: it.subtitle,
      mobile: it.mobile,
      message: it.message,
      mediaAsset: promoMediaAsset,
      onStatusChange: () => renderPromoQueue(),
      onRemove: async () => {
        promoQueueItems = promoQueueItems.filter((x) => x.trackKey !== it.trackKey);
        await MasterDB.savePromoQueue(promoQueueItems, "Updated Queue");
        renderPromoQueue();
        showToast("Removed from Promotions queue.");
      }
    }));
  });
  promoQueueContainer.appendChild(frag);
}

// ==================== TAB 2B: NPI LAUNCH (NEW PRODUCT PROMOTIONS) ====================
function renderNpiDropdown() {
  npiCampaignSelect.innerHTML = "";
  npiCampaigns.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = `${c.productName}${c.segment ? ` (${c.segment})` : ""}`;
    npiCampaignSelect.appendChild(opt);
  });
}
function getSelectedNpi() {
  return npiCampaigns.find((c) => c.id === npiCampaignSelect.value) || npiCampaigns[0];
}

toggleNpiEditorBtn.addEventListener("click", () => {
  const isHidden = npiEditorBox.classList.toggle("hidden");
  if (!isHidden) {
    const cur = getSelectedNpi();
    npiProductNameInput.value = cur ? cur.productName : "";
    npiSegmentInput.value = cur ? cur.segment : "";
    npiBodyInput.value = cur ? cur.body : "";
  }
});

saveNpiBtn.addEventListener("click", () => {
  const productName = npiProductNameInput.value.trim();
  const segment = npiSegmentInput.value.trim();
  const body = npiBodyInput.value.trim();
  if (!productName || !body) { showToast("Enter both Product Name and Launch Message!"); return; }
  const idx = npiCampaigns.findIndex((c) => c.productName.toLowerCase() === productName.toLowerCase());
  let savedId;
  if (idx >= 0) {
    npiCampaigns[idx].segment = segment;
    npiCampaigns[idx].body = body;
    savedId = npiCampaigns[idx].id;
  } else {
    savedId = "npi_" + Date.now();
    npiCampaigns.unshift({ id: savedId, productName, segment, body });
  }
  AppStore.set("npiCampaigns", npiCampaigns);
  renderNpiDropdown();
  npiCampaignSelect.value = savedId;
  npiEditorBox.classList.add("hidden");
  showToast("NPI Launch campaign saved!");
});

deleteNpiBtn.addEventListener("click", () => {
  if (npiCampaigns.length <= 1) { showToast("Keep at least one NPI campaign."); return; }
  npiCampaigns = npiCampaigns.filter((c) => c.id !== npiCampaignSelect.value);
  AppStore.set("npiCampaigns", npiCampaigns);
  renderNpiDropdown();
  npiEditorBox.classList.add("hidden");
  showToast("NPI campaign deleted.");
});

npiMediaInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  npiMediaInput.value = "";
  await handleMediaUpload(file, "npi_media", (saved) => {
    npiMediaAsset = saved;
    renderMediaPreview(npiMediaAsset, npiMediaPreview, npiMediaRemoveBtn);
    if (npiQueueItems.length) renderNpiQueue();
  });
});

npiMediaRemoveBtn.addEventListener("click", async () => {
  await MasterDB.deleteMediaAsset("npi_media");
  npiMediaAsset = null;
  renderMediaPreview(null, npiMediaPreview, npiMediaRemoveBtn);
  if (npiQueueItems.length) renderNpiQueue();
  showToast("NPI attachment removed.");
});

document.querySelectorAll(".npi-aud-mode").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".npi-aud-mode").forEach((b) => b.classList.toggle("active", b === btn));
    const isDsr = btn.dataset.mode === "dsr";
    npiDsrTargetBox.classList.toggle("hidden", !isDsr);
    npiUploadBox.classList.toggle("hidden", isDsr);
  });
});

npiBuildDsrQueueBtn.addEventListener("click", async () => {
  const camp = getSelectedNpi();
  if (!camp) return;
  const members = await buildTargetedAudienceFromDsr({
    segmentsSet: npiSelectedSegments,
    tiersSet: npiSelectedTiers,
    city: npiDsrCity.value,
    topNVal: npiDsrTopN.value,
    radiusStr: npiDsrRadius.value,
    role: npiDsrRole.value,
    latStr: npiDsrLat.value,
    lngStr: npiDsrLng.value
  });
  if (!members.length) {
    showToast("No DSR members match these filters. Try widening City/Tier/Segment.");
    return;
  }
  npiQueueItems = members.map((m) => ({
    trackKey: m.mobile,
    title: m.name || `Mobile: ${m.mobile}`,
    subtitle: `${m.mobile}${m.gvlcId ? " • " + m.gvlcId : ""}${m.memberType ? " • " + m.memberType : ""}${m.totalMrp ? " • ₹" + Math.round(m.totalMrp).toLocaleString("en-IN") : ""}`,
    mobile: m.mobile,
    message: fillPromoNpiPlaceholders(camp.body, {
      name: m.name, gvlcId: m.gvlcId, memberType: m.memberType,
      city: m.city, segment: camp.segment || m.segmentsArr.join(", "),
      productName: camp.productName, mobile: m.mobile
    })
  }));
  await MasterDB.saveNpiQueue(npiQueueItems, "DSR Targeted NPI Queue");
  renderNpiQueue();
  showToast(`Built NPI queue for ${npiQueueItems.length} targeted member(s)!`);
});

npiFileInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  npiFileInput.value = "";
  const camp = getSelectedNpi();
  if (!camp) return;
  try {
    const parsed = await XLSXParser.parseFile(file);
    const detected = XLSXParser.detectColumns(parsed.headers);
    const mobCol = detected.mobile || parsed.headers[0];
    const lookup = await MasterDB.getAllMembersLookup();
    const seen = new Set();
    const items = [];
    for (const r of parsed.rows) {
      const mobile = XLSXParser.normalizePhone(r[mobCol]);
      if (!mobile || mobile.length !== 10 || seen.has(mobile)) continue;
      seen.add(mobile);
      const member = lookup.byMobile.get(mobile);
      items.push({
        trackKey: mobile,
        title: member?.name || (detected.name ? String(r[detected.name] || "").trim() : "") || `Mobile: ${mobile}`,
        subtitle: `${mobile}${member?.gvlcId ? " • " + member.gvlcId : ""}${member?.memberType ? " • " + member.memberType : ""}`,
        mobile,
        message: fillPromoNpiPlaceholders(camp.body, {
          name: member?.name || "", gvlcId: member?.gvlcId || "", memberType: member?.memberType || "",
          city: member?.city || "", segment: camp.segment, productName: camp.productName, mobile
        })
      });
    }
    npiQueueItems = items;
    await MasterDB.saveNpiQueue(npiQueueItems, file.name);
    renderNpiQueue();
    showToast(`Loaded ${items.length} NPI contact(s) from ${file.name}!`);
  } catch (err) {
    showToast(`Upload failed: ${err.message}`);
  }
});

function renderNpiQueue() {
  npiQueueContainer.innerHTML = "";
  const total = npiQueueItems.length;
  let sentCount = 0;
  npiQueueItems.forEach((it) => { if (sentTracker.npi && sentTracker.npi[it.trackKey]) sentCount++; });
  updateTallyUI("npi", total, sentCount);

  const f = tallyFilterState.npi;
  const visible = npiQueueItems.filter((it) => {
    const isSent = Boolean(sentTracker.npi && sentTracker.npi[it.trackKey]);
    if (f === "pending") return !isSent;
    if (f === "sent") return isSent;
    return true;
  });
  if (!visible.length && total > 0) {
    npiQueueContainer.innerHTML = `<div class="muted-note" style="text-align:center; padding:12px;">No items in "${f}" filter.</div>`;
    return;
  }
  const frag = document.createDocumentFragment();
  visible.slice(0, 150).forEach((it) => {
    frag.appendChild(buildTrackedQueueCard({
      scope: "npi",
      trackKey: it.trackKey,
      title: it.title,
      subtitle: it.subtitle,
      mobile: it.mobile,
      message: it.message,
      mediaAsset: npiMediaAsset,
      onStatusChange: () => renderNpiQueue(),
      onRemove: async () => {
        npiQueueItems = npiQueueItems.filter((x) => x.trackKey !== it.trackKey);
        await MasterDB.saveNpiQueue(npiQueueItems, "Updated NPI Queue");
        renderNpiQueue();
        showToast("Removed from NPI queue.");
      }
    }));
  });
  npiQueueContainer.appendChild(frag);
}

// ==================== TAB 2C: PENNY DROP ====================
togglePennyTplBtn.addEventListener("click", () => pennyTplBox.classList.toggle("hidden"));

savePennyTplBtn.addEventListener("click", () => {
  const tpl = pennyTplInput.value.trim();
  if (!tpl) return;
  pennyDropTemplate = tpl;
  AppStore.set("pennyDropTemplate", pennyDropTemplate);
  pennyTplBox.classList.add("hidden");
  renderPennyQueue(pennySearchInput.value);
  showToast("Penny Drop template saved!");
});

pennyFileInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  pennyFileInput.value = "";
  pennyStatusBox.textContent = `⏳ Reading ${file.name}...`;
  try {
    const parsed = await XLSXParser.parseFile(file);
    const col = XLSXParser.detectColumns(parsed.headers);
    const masterLookup = await MasterDB.getAllMembersLookup();
    const items = [];
    for (const row of parsed.rows) {
      let mobile = col.mobile ? XLSXParser.normalizePhone(row[col.mobile]) : "";
      const gvlcId = col.gvlcId ? String(row[col.gvlcId] || "").trim() : "";
      const name = col.name ? String(row[col.name] || "").trim() : "";
      const date = col.pennyDate ? XLSXParser.formatExcelDate(row[col.pennyDate]) : "";
      if (!mobile && gvlcId) {
        const hit = masterLookup.byId.get(gvlcId.toUpperCase());
        if (hit && hit.mobile) mobile = hit.mobile;
      }
      if (!mobile && !name && !gvlcId) continue;
      items.push({ name, mobile, gvlcId, date });
    }
    pennyDropItems = items;
    await MasterDB.savePennyDropList(items, file.name);
    pennyStatusBox.textContent = `✅ ${items.length} pending carpenter(s) loaded from ${file.name}`;
    pennySearchWrap.classList.remove("hidden");
    renderPennyQueue("");
    showToast(`Loaded ${items.length} Penny Drop pending accounts!`);
  } catch (err) {
    pennyStatusBox.textContent = `❌ Error: ${err.message}`;
  }
});

function renderPennyQueue(filterText) {
  const q = (filterText || "").trim().toLowerCase();
  pennyQueueContainer.innerHTML = "";
  const total = pennyDropItems.length;
  let sentCount = 0;
  pennyDropItems.forEach((it) => {
    const tk = it.gvlcId || it.mobile || it.name;
    if (sentTracker.penny && sentTracker.penny[tk]) sentCount++;
  });
  updateTallyUI("penny", total, sentCount);

  const f = tallyFilterState.penny;
  const filtered = pennyDropItems.filter((item) => {
    const tk = item.gvlcId || item.mobile || item.name;
    const isSent = Boolean(sentTracker.penny && sentTracker.penny[tk]);
    if (f === "pending" && isSent) return false;
    if (f === "sent" && !isSent) return false;
    if (!q) return true;
    return (
      (item.name && item.name.toLowerCase().includes(q)) ||
      (item.mobile && item.mobile.includes(q)) ||
      (item.gvlcId && item.gvlcId.toLowerCase().includes(q))
    );
  });

  if (!filtered.length) {
    if (total > 0) pennyQueueContainer.innerHTML = `<div class="muted-note" style="text-align:center; padding:12px;">No matching records.</div>`;
    return;
  }

  const frag = document.createDocumentFragment();
  filtered.slice(0, 120).forEach((item) => {
    const tk = item.gvlcId || item.mobile || item.name;
    const msg = fillPersonalPlaceholders(pennyDropTemplate, {
      name: item.name, gvlcId: item.gvlcId, date: item.date, mobile: item.mobile
    });
    frag.appendChild(buildTrackedQueueCard({
      scope: "penny",
      trackKey: tk,
      title: item.name || "Carpenter",
      subtitle: `${item.mobile || "No Mobile"} • ${item.gvlcId || "No ID"} • Date: ${item.date || "-"}`,
      mobile: item.mobile,
      message: msg,
      onStatusChange: () => renderPennyQueue(pennySearchInput.value),
      onRemove: async () => {
        pennyDropItems = pennyDropItems.filter((x) => (x.gvlcId || x.mobile || x.name) !== tk);
        await MasterDB.savePennyDropList(pennyDropItems, "Updated Penny Drop List");
        renderPennyQueue(pennySearchInput.value);
        showToast("Removed from Penny Drop list.");
      }
    }));
  });
  pennyQueueContainer.appendChild(frag);
}
pennySearchInput.addEventListener("input", (e) => renderPennyQueue(e.target.value));

// ==================== TAB 3: POINT EXPIRY ====================
toggleExpiryTplBtn.addEventListener("click", () => {
  const isHidden = expiryTplBox.classList.toggle("hidden");
  if (!isHidden) expiryTplInput.value = getEffectiveExpiryTemplate();
});

saveExpiryTplBtn.addEventListener("click", () => {
  const tpl = expiryTplInput.value.trim();
  if (!tpl) return;
  pointExpiryTemplate = tpl;
  AppStore.set("pointExpiryTemplate", pointExpiryTemplate);
  expiryTplBox.classList.add("hidden");
  renderExpiryQueue(expirySearchInput.value);
  showToast("Point Expiry template saved!");
});

resetExpiryTplBtn.addEventListener("click", () => {
  pointExpiryTemplate = "";
  AppStore.remove("pointExpiryTemplate");
  expiryTplInput.value = getEffectiveExpiryTemplate();
  renderExpiryQueue(expirySearchInput.value);
  showToast("Reset to default 7-language template!");
});

expiryDateInput.addEventListener("input", () => {
  AppStore.set("expiryDateLabel", expiryDateInput.value.trim());
  if (pointExpiryItems.length) renderExpiryQueue(expirySearchInput.value);
});

expiryFileInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  expiryFileInput.value = "";
  expiryStatusBox.textContent = `⏳ Reading ${file.name}...`;
  try {
    const parsed = await XLSXParser.parseFile(file);
    const col = XLSXParser.detectColumns(parsed.headers);
    const masterLookup = await MasterDB.getAllMembersLookup();
    const items = [];
    let matchedMobileCount = 0;
    for (const row of parsed.rows) {
      const gvlcId = col.gvlcId ? String(row[col.gvlcId] || "").trim() : "";
      const name = col.name ? String(row[col.name] || "").trim() : "";
      let mobile = col.mobile ? XLSXParser.normalizePhone(row[col.mobile]) : "";
      const currentPoints = col.currentPoints ? String(row[col.currentPoints] || "").trim() : "";
      const expiringPoints = col.expiringPoints ? String(row[col.expiringPoints] || "").trim() : "";
      if (!mobile && gvlcId) {
        const hit = masterLookup.byId.get(gvlcId.toUpperCase());
        if (hit && hit.mobile) { mobile = hit.mobile; matchedMobileCount++; }
      }
      if (!gvlcId && !name && !mobile) continue;
      items.push({ name, gvlcId, mobile, currentPoints, expiringPoints });
    }
    pointExpiryItems = items;
    await MasterDB.savePointExpiryList(items, file.name);
    expiryStatusBox.textContent = `✅ ${items.length} accounts loaded (${matchedMobileCount} mobiles auto-matched)`;
    expirySearchWrap.classList.remove("hidden");
    renderExpiryQueue("");
    showToast(`Loaded ${items.length} Point Expiry accounts!`);
  } catch (err) {
    expiryStatusBox.textContent = `❌ Error: ${err.message}`;
  }
});

function renderExpiryQueue(filterText) {
  const q = (filterText || "").trim().toLowerCase();
  expiryQueueContainer.innerHTML = "";
  const total = pointExpiryItems.length;
  let sentCount = 0;
  pointExpiryItems.forEach((it) => {
    const tk = it.gvlcId || it.mobile || it.name;
    if (sentTracker.expiry && sentTracker.expiry[tk]) sentCount++;
  });
  updateTallyUI("expiry", total, sentCount);

  const f = tallyFilterState.expiry;
  const filtered = pointExpiryItems.filter((item) => {
    const tk = item.gvlcId || item.mobile || item.name;
    const isSent = Boolean(sentTracker.expiry && sentTracker.expiry[tk]);
    if (f === "pending" && isSent) return false;
    if (f === "sent" && !isSent) return false;
    if (!q) return true;
    return (
      (item.name && item.name.toLowerCase().includes(q)) ||
      (item.mobile && item.mobile.includes(q)) ||
      (item.gvlcId && item.gvlcId.toLowerCase().includes(q))
    );
  });

  if (!filtered.length) {
    if (total > 0) expiryQueueContainer.innerHTML = `<div class="muted-note" style="text-align:center; padding:12px;">No matching Point Expiry records.</div>`;
    return;
  }

  const tpl = getEffectiveExpiryTemplate();
  const expDate = expiryDateInput.value.trim() || "Month End";
  const frag = document.createDocumentFragment();
  filtered.slice(0, 120).forEach((item) => {
    const tk = item.gvlcId || item.mobile || item.name;
    const msg = fillPointExpiryPlaceholders(tpl, {
      name: item.name, gvlcId: item.gvlcId, currentPoints: item.currentPoints,
      expiringPoints: item.expiringPoints, expiryDate: expDate, mobile: item.mobile
    });
    const ptsMeta = [
      item.currentPoints ? `Bal: ${item.currentPoints}` : "",
      item.expiringPoints ? `Exp: ${item.expiringPoints}` : ""
    ].filter(Boolean).join(" • ");
    frag.appendChild(buildTrackedQueueCard({
      scope: "expiry",
      trackKey: tk,
      title: item.name || "GVLC Member",
      subtitle: `${item.gvlcId || "No ID"} • ${item.mobile || "No Mobile"}${ptsMeta ? " • " + ptsMeta : ""}`,
      mobile: item.mobile,
      message: msg,
      onStatusChange: () => renderExpiryQueue(expirySearchInput.value),
      onRemove: async () => {
        pointExpiryItems = pointExpiryItems.filter((x) => (x.gvlcId || x.mobile || x.name) !== tk);
        await MasterDB.savePointExpiryList(pointExpiryItems, "Updated Point Expiry List");
        renderExpiryQueue(expirySearchInput.value);
        showToast("Removed from Point Expiry list.");
      }
    }));
  });
  expiryQueueContainer.appendChild(frag);
}
expirySearchInput.addEventListener("input", (e) => renderExpiryQueue(e.target.value));

// ==================== TAB 4: PENDING eKYC (+ V6.0 PRIORITY FILTER & SORTER) ====================
function classifyKycStatus(rawStatus) {
  const s = String(rawStatus || "").trim().toLowerCase();
  if (!s || s === "no" || s === "n" || s === "na" || s === "n/a" || s === "-" || s.includes("not submit") || s.includes("unsubmit") || s.includes("not upload")) {
    return "not_submitted";
  }
  if (s.includes("reject") || s.includes("disapprov") || s.includes("decline") || s.includes("fail")) {
    return "rejected";
  }
  if (s.includes("verif") && !s.includes("not") && !s.includes("pending") && !s.includes("unverif")) {
    return "verified";
  }
  if (s === "yes" || s === "y" || s === "approved" || s === "completed" || s === "done") {
    return "verified";
  }
  if (s.includes("pending") || s.includes("submit") || s.includes("review") || s.includes("progress")) {
    return "pending";
  }
  return "not_submitted";
}

function passesEkycPriorityFilters(m) {
  if (ekycScannedOnly && (m.firstScanDateMs === null || m.firstScanDateMs === undefined)) {
    return false;
  }
  if (ekycRecencyDays === "all") return true;

  const targetMs = ekycDateField === "enrollment" ? m.enrollmentDateMs : m.firstScanDateMs;
  if (targetMs === null || targetMs === undefined) return false;

  if (ekycRecencyDays === "custom") {
    const fromMs = ekycDateFrom.value ? XLSXParser.parseDateMs(ekycDateFrom.value) : null;
    const toMs = ekycDateTo.value ? XLSXParser.parseDateMs(ekycDateTo.value) : null;
    if (fromMs !== null && targetMs < fromMs) return false;
    if (toMs !== null && targetMs > toMs) return false;
    return true;
  }

  const days = Number(ekycRecencyDays);
  if (Number.isFinite(days) && days > 0) {
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return targetMs >= cutoff;
  }
  return true;
}

function updateEkycModeCounters() {
  const pool = ekycQuickList ? ekycQuickList : ekycAllMembers.filter(passesEkycPriorityFilters);
  const countNotSub = pool.filter((m) => m.kycCategory === "not_submitted").length;
  const countRej = pool.filter((m) => m.kycCategory === "rejected").length;
  const countPend = pool.filter((m) => m.kycCategory === "pending").length;
  ekycCountNotSub.textContent = countNotSub.toLocaleString("en-IN");
  ekycCountRej.textContent = countRej.toLocaleString("en-IN");
  ekycCountPend.textContent = countPend.toLocaleString("en-IN");
  return { countNotSub, countRej, countPend };
}

async function loadEkycFromMasterDB() {
  const members = await MasterDB.getAllMembers();
  ekycAllMembers = members.map((m) => ({
    ...m,
    kycCategory: classifyKycStatus(m.kycStatus),
    pointsEarned: Number(m.pointsEarned) || 0,
    enrollmentDateMs: m.enrollmentDateMs !== undefined ? m.enrollmentDateMs : XLSXParser.parseDateMs(m.enrollmentDateStr),
    firstScanDateMs: m.firstScanDateMs !== undefined ? m.firstScanDateMs : XLSXParser.parseDateMs(m.firstScanDateStr)
  }));

  const { countNotSub, countRej, countPend } = updateEkycModeCounters();

  if (!ekycAllMembers.length && !ekycQuickList) {
    ekycStatusBox.textContent = "Upload Detailed Sales Report in 📊 (with KYC Status, Enrollment Date, First Scan Date & Total Points Earned).";
    ekycSearchWrap.classList.add("hidden");
    ekycTallyBar.classList.add("hidden");
    ekycQueueContainer.innerHTML = "";
    return;
  }

  if (ekycAllMembers.length) {
    const totalActionable = countNotSub + countRej + countPend;
    ekycStatusBox.textContent = `✅ ${totalActionable.toLocaleString("en-IN")} prioritized eKYC account(s) matching filters`;
  }
  ekycSearchWrap.classList.remove("hidden");
  renderEkycQueue(ekycSearchInput.value);
}

ekycDateFieldSelect.addEventListener("change", () => {
  ekycDateField = ekycDateFieldSelect.value;
  renderEkycQueue(ekycSearchInput.value);
});

ekycSortSelect.addEventListener("change", () => {
  ekycSortBy = ekycSortSelect.value;
  renderEkycQueue(ekycSearchInput.value);
});

ekycScannedOnlyToggle.addEventListener("change", () => {
  ekycScannedOnly = ekycScannedOnlyToggle.checked;
  renderEkycQueue(ekycSearchInput.value);
});

document.querySelectorAll(".ekyc-recency-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".ekyc-recency-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    ekycRecencyDays = btn.dataset.days;
    ekycCustomDatesRow.classList.toggle("hidden", ekycRecencyDays !== "custom");
    renderEkycQueue(ekycSearchInput.value);
  });
});

ekycDateFrom.addEventListener("change", () => renderEkycQueue(ekycSearchInput.value));
ekycDateTo.addEventListener("change", () => renderEkycQueue(ekycSearchInput.value));

ekycRefreshBtn.addEventListener("click", async () => {
  ekycQuickList = null;
  ekycQuickModeBanner.classList.add("hidden");
  await loadEkycFromMasterDB();
  showToast("Refreshed Pending eKYC list!");
});

ekycExitQuickBtn.addEventListener("click", () => {
  if (ekycQuickList && !confirm(`Clear the ${ekycQuickList.length} Quick-Add eKYC contact(s) and return to full DSR?`)) return;
  ekycQuickList = null;
  ekycQuickModeBanner.classList.add("hidden");
  renderEkycQueue(ekycSearchInput.value);
  showToast("Quick-Add eKYC list cleared.");
});

document.querySelectorAll(".ekyc-mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".ekyc-mode-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    ekycCurrentMode = btn.dataset.mode;
    renderEkycQueue(ekycSearchInput.value);
  });
});

function renderEkycQueue(filterText) {
  const q = (filterText || "").trim().toLowerCase();
  ekycQueueContainer.innerHTML = "";

  const counts = updateEkycModeCounters();
  if (ekycAllMembers.length && !ekycQuickList) {
    const totalActionable = counts.countNotSub + counts.countRej + counts.countPend;
    ekycStatusBox.textContent = `✅ ${totalActionable.toLocaleString("en-IN")} prioritized eKYC account(s) matching filters`;
  }

  let bucket = ekycQuickList
    ? ekycQuickList.slice()
    : ekycAllMembers.filter((m) => m.kycCategory === ekycCurrentMode && passesEkycPriorityFilters(m));

  // Priority Sorting
  bucket.sort((a, b) => {
    const ptsA = Number(a.pointsEarned) || 0;
    const ptsB = Number(b.pointsEarned) || 0;
    const scanA = a.firstScanDateMs !== null && a.firstScanDateMs !== undefined ? a.firstScanDateMs : -1;
    const scanB = b.firstScanDateMs !== null && b.firstScanDateMs !== undefined ? b.firstScanDateMs : -1;
    const enrA = a.enrollmentDateMs !== null && a.enrollmentDateMs !== undefined ? a.enrollmentDateMs : -1;
    const enrB = b.enrollmentDateMs !== null && b.enrollmentDateMs !== undefined ? b.enrollmentDateMs : -1;

    if (ekycSortBy === "first_scan_desc") {
      return (scanB - scanA) || (ptsB - ptsA);
    }
    if (ekycSortBy === "enroll_desc") {
      return (enrB - enrA) || (ptsB - ptsA);
    }
    // Default: Total Points Earned (Highest First), tie-break by newest scan
    return (ptsB - ptsA) || (scanB - scanA);
  });

  const total = bucket.length;
  let sentCount = 0;
  bucket.forEach((m) => {
    const tk = `${ekycCurrentMode}::${m.gvlcId || m.mobile}`;
    if (sentTracker.ekyc && sentTracker.ekyc[tk]) sentCount++;
  });
  updateTallyUI("ekyc", total, sentCount);

  const f = tallyFilterState.ekyc;
  const filtered = bucket.filter((m) => {
    const tk = `${ekycCurrentMode}::${m.gvlcId || m.mobile}`;
    const isSent = Boolean(sentTracker.ekyc && sentTracker.ekyc[tk]);
    if (f === "pending" && isSent) return false;
    if (f === "sent" && !isSent) return false;
    if (!q) return true;
    return (
      (m.name && m.name.toLowerCase().includes(q)) ||
      (m.mobile && m.mobile.includes(q)) ||
      (m.gvlcId && m.gvlcId.toLowerCase().includes(q))
    );
  });

  if (!filtered.length) {
    ekycQueueContainer.innerHTML = `<div class="muted-note" style="text-align:center; padding:12px;">No matching carpenters for this status &amp; date/points filter.</div>`;
    return;
  }

  const scriptKeyForMode =
    ekycCurrentMode === "rejected" ? "kyc_rejected" : ekycCurrentMode === "pending" ? "kyc" : "kyc_steps";

  const frag = document.createDocumentFragment();
  filtered.slice(0, 120).forEach((m) => {
    const tk = `${ekycCurrentMode}::${m.gvlcId || m.mobile}`;
    const msg = getScriptBody(scriptKeyForMode, replyLanguage, m.name || "", {
      gvlcId: m.gvlcId || "",
      appendStandardFooter: true,
      includeHelplineNote
    });
    const extraGroupMsg =
      ekycCurrentMode === "pending" ? formatGroupMessage(GVLC_SCRIPTS.kyc.groupTemplate, m.gvlcId, m.mobile) : "";

    const ptsBadge = `<span class="ekyc-badge pts">⭐ ${Math.round(Number(m.pointsEarned) || 0).toLocaleString("en-IN")} Pts</span>`;
    const enrBadge = m.enrollmentDateStr ? `<span class="ekyc-badge">📅 Enrolled: ${escapeHtml(m.enrollmentDateStr)}</span>` : "";
    const scanBadge = m.firstScanDateStr
      ? `<span class="ekyc-badge scan">🔍 1st Scan: ${escapeHtml(m.firstScanDateStr)}</span>`
      : `<span class="ekyc-badge noscan">No Scan Yet</span>`;
    const badgesHtml = `<div class="ekyc-meta-strip">${ptsBadge}${scanBadge}${enrBadge}</div>`;

    frag.appendChild(buildTrackedQueueCard({
      scope: "ekyc",
      trackKey: tk,
      title: m.name || "Carpenter",
      subtitle: `${m.gvlcId || "No ID"} • ${m.mobile || "No Mobile"} • KYC: ${m.kycStatus || "Not Submitted"}`,
      badgesHtml,
      mobile: m.mobile,
      message: msg,
      extraGroupMsg,
      onStatusChange: () => renderEkycQueue(ekycSearchInput.value),
      onRemove: ekycQuickList ? () => {
        ekycQuickList = ekycQuickList.filter((x) => `${ekycCurrentMode}::${x.gvlcId || x.mobile}` !== tk);
        if (!ekycQuickList.length) {
          ekycQuickList = null;
          ekycQuickModeBanner.classList.add("hidden");
        }
        renderEkycQueue(ekycSearchInput.value);
      } : null
    }));
  });
  ekycQueueContainer.appendChild(frag);
}
ekycSearchInput.addEventListener("input", (e) => renderEkycQueue(e.target.value));

// ==================== SUBTAB 1B: QUICK SCRIPTS LIBRARY ====================
function setLibMatchedMember(member) {
  libActiveMember = member;
  if (!member) { libMatchedBanner.classList.add("hidden"); return; }
  const typeTag = member.memberType ? ` (${member.memberType})` : "";
  libMatchedBanner.innerHTML = `✅ Master Match: <strong>${escapeHtml(member.name || "Member")}</strong>${escapeHtml(typeTag)} • <strong>${escapeHtml(member.gvlcId || "No ID")}</strong>`;
  libMatchedBanner.classList.remove("hidden");
  if (member.gvlcId) libGvlcIdInput.value = member.gvlcId;
  if (member.mobile) libMobileInput.value = member.mobile;
}

libClearIdBtn.addEventListener("click", () => {
  libGvlcIdInput.value = "";
  libMobileInput.value = "";
  setLibMatchedMember(null);
  renderLibrary(librarySearch.value);
});

libGvlcIdInput.addEventListener("input", async () => {
  const val = libGvlcIdInput.value.trim();
  if (val.length >= 6) {
    const hit = await MasterDB.findByGvlcId(val);
    if (hit) setLibMatchedMember(hit);
  }
  renderLibrary(librarySearch.value);
});

libMobileInput.addEventListener("input", async () => {
  const clean = XLSXParser.normalizePhone(libMobileInput.value);
  if (clean.length === 10) {
    const member = await MasterDB.findByMobile(clean);
    setLibMatchedMember(member || null);
  } else {
    setLibMatchedMember(null);
  }
  renderLibrary(librarySearch.value);
});

function renderLibrary(query) {
  const q = (query || "").trim().toLowerCase();
  libraryList.innerHTML = "";
  const gvlcId = libGvlcIdInput ? libGvlcIdInput.value.trim() : "";
  const mobile = libMobileInput ? libMobileInput.value.trim() : "";
  const memberName = libActiveMember ? libActiveMember.name : "";
  const langLabel = getLangLabel(replyLanguage);

  Object.entries(GVLC_SCRIPTS).forEach(([key, item]) => {
    const replyBody = getScriptBody(key, replyLanguage, memberName, {
      gvlcId, appendStandardFooter: true, includeHelplineNote
    });
    const match =
      !q ||
      item.shortcut.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      replyBody.toLowerCase().includes(q) ||
      (item.keywordsHint && item.keywordsHint.toLowerCase().includes(q)) ||
      (item.groupTemplate && item.groupTemplate.toLowerCase().includes(q));
    if (!match) return;

    const hasGroup = Boolean(item.groupTemplate && item.groupTemplate.trim());
    const formattedGroup = hasGroup ? formatGroupMessage(item.groupTemplate, gvlcId, mobile) : "";

    const card = document.createElement("div");
    card.className = "library-item";
    card.innerHTML = `
      <div class="library-item-top">
        <span class="library-item-title">${escapeHtml(item.title)}</span>
        <span class="shortcut-tag">${escapeHtml(item.shortcut)}</span>
      </div>
      <div class="library-item-cat">${escapeHtml(item.category)} • ${escapeHtml(langLabel)}</div>
      <div class="library-item-preview">${escapeHtml(replyBody)}</div>
      <div class="reply-actions">
        <button class="btn btn-whatsapp btn-sm lib-wa">💬 WhatsApp</button>
        ${buildDirectCallBtnHtml(mobile)}
        <button class="btn btn-secondary btn-sm lib-copy" style="flex:0.65;">📋 Copy</button>
      </div>
      ${hasGroup ? `
      <div class="lib-group-box">
        <div class="lib-group-label">📢 Company Query Group:</div>
        <div class="lib-group-preview">${escapeHtml(formattedGroup)}</div>
        <div class="reply-actions" style="margin-top:4px;">
          <button class="btn btn-primary btn-xs lib-group-copy">📋 Copy Group</button>
          <button class="btn btn-whatsapp btn-xs lib-group-wa">💬 Share</button>
        </div>
      </div>` : ""}
    `;
    card.querySelector(".lib-wa").addEventListener("click", () => openNativeWhatsApp(mobile, replyBody));
    card.querySelector(".lib-copy").addEventListener("click", () => copyText(replyBody));
    if (hasGroup) {
      card.querySelector(".lib-group-copy").addEventListener("click", () => copyText(formattedGroup));
      card.querySelector(".lib-group-wa").addEventListener("click", () => openNativeWhatsApp("", formattedGroup));
    }
    libraryList.appendChild(card);
  });
}
librarySearch.addEventListener("input", (e) => renderLibrary(e.target.value));

// ==================== TAB 7: OFFLINE GPS CONTRACTOR LOCATOR ====================
function getVisitInfoForMember(m) {
  if (typeof GVLCv7 !== "undefined") {
    return GVLCv7.getMergedVisitInfo(m.membershipId, m.mobile, visitHistoryCache);
  }
  const k = MasterDB.makeVisitKey(m.membershipId, m.mobile);
  let rec = k ? visitHistoryCache.byKey.get(k) : null;
  if (!rec && m.mobile) rec = visitHistoryCache.byMobile.get(XLSXParser.normalizePhone(m.mobile));
  if (!rec) return { isMet: false, isDueRevisit: false, daysAgo: 0, record: null, submittedBy: "" };
  const daysAgo = Math.floor((Date.now() - rec.metAtMs) / (24 * 60 * 60 * 1000));
  const isDueRevisit = daysAgo > REVISIT_DAYS_THRESHOLD;
  return { isMet: true, isDueRevisit, daysAgo, record: rec, submittedBy: rec.submittedBy || "" };
}

function updateRouteStickyBar() {
  const isLocatorActive = !document.getElementById("tab-locator").classList.contains("hidden");
  const count = selectedRouteStops.size;
  if (isLocatorActive && count > 0) {
    routeStopCountText.textContent = `🗺️ ${count}/${MAX_ROUTE_STOPS} Stop${count > 1 ? "s" : ""} Selected`;
    routeStickyBar.classList.remove("hidden");
  } else {
    routeStickyBar.classList.add("hidden");
  }
}

routeClearBtn.addEventListener("click", () => {
  selectedRouteStops.clear();
  updateRouteStickyBar();
  if (locatorLastResults.length) renderLocatorResults(locatorLastResults);
  showToast("Route stops cleared.");
});

routeLaunchBtn.addEventListener("click", () => {
  if (!selectedRouteStops.size) return;
  const originLat = Number(locLatInput.value.trim());
  const originLng = Number(locLngInput.value.trim());
  const hasOrigin = Number.isFinite(originLat) && Number.isFinite(originLng) && !(originLat === 0 && originLng === 0);

  const stops = Array.from(selectedRouteStops.values()).map((st) => ({
    ...st,
    distFromOrigin: hasOrigin ? GVLCLocator.haversineKm(originLat, originLng, st.lat, st.lng) : (st.distKm || 0)
  }));
  stops.sort((a, b) => a.distFromOrigin - b.distFromOrigin);

  const last = stops[stops.length - 1];
  const waypoints = stops.slice(0, -1).map((s) => `${s.lat},${s.lng}`).join("|");
  let url = `https://www.google.com/maps/dir/?api=1`;
  if (hasOrigin) url += `&origin=${originLat},${originLng}`;
  url += `&destination=${last.lat},${last.lng}`;
  if (waypoints) url += `&waypoints=${encodeURIComponent(waypoints)}`;
  url += `&travelmode=driving`;
  window.open(url, "_blank", "noopener");
});

document.querySelectorAll(".loc-sort-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    locatorSortBy = btn.dataset.sort;
    document.querySelectorAll(".loc-sort-btn").forEach((b) => b.classList.toggle("active", b === btn));
    if (locatorLastResults.length) renderLocatorResults(locatorLastResults);
  });
});

document.querySelectorAll(".loc-visit-filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    locatorVisitFilter = btn.dataset.vfilter;
    document.querySelectorAll(".loc-visit-filter").forEach((b) => b.classList.toggle("active", b === btn));
    if (locatorLastResults.length) renderLocatorResults(locatorLastResults);
  });
});

usePhoneGpsBtn.addEventListener("click", () => {
  if (!navigator.geolocation) { showToast("GPS not supported — enter Lat/Long manually."); return; }
  usePhoneGpsBtn.disabled = true;
  usePhoneGpsBtn.textContent = "⏳ Getting GPS...";
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      locLatInput.value = pos.coords.latitude.toFixed(6);
      locLngInput.value = pos.coords.longitude.toFixed(6);
      usePhoneGpsBtn.disabled = false;
      usePhoneGpsBtn.textContent = "🛰️ Use My Phone GPS";
      showToast("Phone GPS coordinates filled!");
    },
    () => {
      usePhoneGpsBtn.disabled = false;
      usePhoneGpsBtn.textContent = "🛰️ Use My Phone GPS";
      showToast("Could not read GPS — allow Location access or type manually.");
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
});

function populateSelectWithList(selectEl, allLabel, items) {
  if (!selectEl) return;
  selectEl.innerHTML = `<option value="">${escapeHtml(allLabel)}</option>`;
  items.forEach((v) => {
    const opt = document.createElement("option");
    opt.value = v;
    opt.textContent = v;
    selectEl.appendChild(opt);
  });
}

function updateLocSegBadgeUI() {
  if (!locSegCountBadge || !locClearSegsBtn) return;
  const cnt = locSelectedSegments.size;
  locSegCountBadge.textContent = cnt > 0 ? `${cnt} Selected` : "All";
  locClearSegsBtn.classList.toggle("hidden", cnt === 0);
}

if (locClearSegsBtn) {
  locClearSegsBtn.addEventListener("click", () => {
    locSelectedSegments.clear();
    if (locSegChips) {
      locSegChips.querySelectorAll(".chip-toggle").forEach((b) => b.classList.remove("active"));
    }
    updateLocSegBadgeUI();
    if (locatorLastResults.length) runLocatorSearch(false);
  });
}

function populateLocatorFilters(records) {
  const opts = GVLCLocator.getFilterOptions(records);
  populateSelectWithList(locFilterBranch, "All Branches", opts.branches);
  populateSelectWithList(locFilterMemberType, "All Tiers", opts.memberTypes);

  // Render Multi-Select Product Segment Chips
  const validSegs = new Set(opts.segments);
  for (const s of Array.from(locSelectedSegments)) {
    if (!validSegs.has(s)) locSelectedSegments.delete(s);
  }
  locSegChips.innerHTML = "";
  if (!opts.segments.length) {
    locSegChips.innerHTML = `<span class="muted-note" style="margin:0;">No Product Segment column detected in uploaded report.</span>`;
  } else {
    opts.segments.forEach((seg) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip-toggle" + (locSelectedSegments.has(seg) ? " active" : "");
      btn.textContent = seg;
      btn.addEventListener("click", () => {
        if (locSelectedSegments.has(seg)) locSelectedSegments.delete(seg);
        else locSelectedSegments.add(seg);
        btn.classList.toggle("active", locSelectedSegments.has(seg));
        updateLocSegBadgeUI();
      });
      locSegChips.appendChild(btn);
    });
  }
  updateLocSegBadgeUI();
  locatorFiltersWrap.classList.remove("hidden");
}

function setLocatorViewMode(mode, resetMapView = false) {
  locatorViewMode = mode === "map" ? "map" : "list";
  document.querySelectorAll(".loc-view-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.view === locatorViewMode);
  });
  locatorMapContainer.classList.toggle("hidden", locatorViewMode !== "map");
  locatorResultsContainer.classList.toggle("hidden", locatorViewMode === "map");
  if (locatorViewMode === "map" && locatorLastResults.length) {
    renderLocatorResults(locatorLastResults, { resetMapView });
  }
}

document.querySelectorAll(".loc-view-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    setLocatorViewMode(btn.dataset.view, btn.dataset.view === "map");
  });
});

locRadiusSelect.addEventListener("change", () => {
  locCustomRadiusWrap.classList.toggle("hidden", locRadiusSelect.value !== "custom");
});

locatorFileInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  locatorFileInput.value = "";
  locatorErrorBanner.classList.add("hidden");
  locatorFileStatus.textContent = `⏳ Reading ${file.name}...`;
  try {
    const parsed = await XLSXParser.parseFile(file);
    const colMap = GVLCLocator.detectSalesColumns(parsed.headers);
    if (!colMap.latitude || !colMap.longitude) {
      throw new Error(`GPS columns not found! Expected "Lattitude"/"Latitude" & "Longitude".`);
    }
    const masterLookup = await MasterDB.getAllMembersLookup();
    locatorFileStatus.textContent = `⏳ Pre-aggregating ${parsed.rows.length.toLocaleString("en-IN")} scan rows into fast carpenter cards...`;
    const agg = GVLCLocator.aggregateScanProfiles(parsed.rows, colMap, masterLookup);
    locatorRecords = agg.profiles;
    await MasterDB.saveScanProfiles(agg.profiles, {
      rawRowCount: agg.rawRowCount,
      fileName: file.name,
      latestScanDateMs: agg.latestScanDateMs,
      atRiskCount: agg.atRiskCount,
      suspiciousCount: agg.suspiciousCount
    });
    locatorFileStatus.textContent = `✅ ${agg.profiles.length.toLocaleString("en-IN")} carpenter profiles (from ${agg.rawRowCount.toLocaleString("en-IN")} rows) • ⚠️ ${agg.atRiskCount} At-Risk • 🚩 ${agg.suspiciousCount} Audit Flags`;
    populateLocatorFilters(locatorRecords);
    EngagementModule.refreshCityDropdown(locatorRecords);
    await refreshPromoNpiDsrOptions();
    if (typeof GVLCv7 !== "undefined") await GVLCv7.refreshCaches();
    showToast(`Pre-aggregated ${agg.rawRowCount.toLocaleString("en-IN")} rows into ${agg.profiles.length.toLocaleString("en-IN")} fast cards!`);
  } catch (err) {
    locatorFileStatus.textContent = "Failed to load GPS sales report.";
    locatorErrorBanner.textContent = `❌ ${err.message}`;
    locatorErrorBanner.classList.remove("hidden");
  }
});

async function runLocatorSearch(openMapAfter = false) {
  locatorErrorBanner.classList.add("hidden");
  if (!locatorRecords.length) {
    locatorErrorBanner.textContent = "Please upload your GVLC Sales Report (.xlsx / .csv) first.";
    locatorErrorBanner.classList.remove("hidden");
    return false;
  }
  const lat = Number(locLatInput.value.trim());
  const lng = Number(locLngInput.value.trim());
  if (!locLatInput.value.trim() || !Number.isFinite(lat) || lat < -90 || lat > 90) {
    locatorErrorBanner.textContent = "Enter a valid Latitude (or tap 🛰️ Use My Phone GPS).";
    locatorErrorBanner.classList.remove("hidden");
    return false;
  }
  if (!locLngInput.value.trim() || !Number.isFinite(lng) || lng < -180 || lng > 180) {
    locatorErrorBanner.textContent = "Enter a valid Longitude (or tap 🛰️ Use My Phone GPS).";
    locatorErrorBanner.classList.remove("hidden");
    return false;
  }
  const radiusKm = locRadiusSelect.value === "custom" ? Number(locCustomRadiusInput.value) : Number(locRadiusSelect.value);
  if (!Number.isFinite(radiusKm) || radiusKm <= 0) {
    locatorErrorBanner.textContent = "Enter a valid search radius in KM.";
    locatorErrorBanner.classList.remove("hidden");
    return false;
  }

  const fromDateMs = locDateFrom.value ? XLSXParser.parseDateMs(locDateFrom.value) : null;
  const toDateMs = locDateTo.value ? XLSXParser.parseDateMs(locDateTo.value) : null;
  const filters = {
    branch: locFilterBranch.value,
    memberType: locFilterMemberType.value,
    segments: Array.from(locSelectedSegments),
    fromDateMs,
    toDateMs
  };

  visitHistoryCache = await MasterDB.getAllVisitsMap();
  const masterLookup = await MasterDB.getAllMembersLookup();
  const out = GVLCLocator.searchNearby(locatorRecords, lat, lng, radiusKm, filters, masterLookup);
  locatorLastResults = out.results;
  locatorLastMeta = { lat, lng, radiusKm };
  selectedRouteStops.clear();
  updateRouteStickyBar();

  locExportBtn.disabled = out.results.length === 0;
  locatorControlsBar.classList.toggle("hidden", out.results.length === 0);
  locatorSummaryBox.classList.remove("hidden");

  if (openMapAfter && out.results.length > 0) {
    locatorViewMode = "map";
    document.querySelectorAll(".loc-view-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === "map");
    });
    locatorMapContainer.classList.remove("hidden");
    locatorResultsContainer.classList.add("hidden");
  } else if (out.results.length === 0) {
    locatorMapContainer.classList.add("hidden");
    locatorResultsContainer.classList.remove("hidden");
  }

  renderLocatorResults(out.results, { resetMapView: true });
  showToast(`Found ${out.results.length} nearby member(s)!`);
  return true;
}

locSearchBtn.addEventListener("click", () => runLocatorSearch(false));
locOpenMapBtn.addEventListener("click", () => runLocatorSearch(true));

async function toggleLocatorMemberMet(m) {
  const v = getVisitInfoForMember(m);
  const visitKey = MasterDB.makeVisitKey(m.membershipId, m.mobile);
  if (!v.isMet) {
    await MasterDB.saveVisit({ gvlcId: m.membershipId, mobile: m.mobile, name: m.carpenterName });
    showToast(`Marked ${m.carpenterName || "Member"} as Met!`);
  } else {
    if (v.record && v.record.id) await MasterDB.deleteVisit(v.record.id);
    else if (visitKey) await MasterDB.deleteVisit(visitKey);
    showToast("Visit mark removed.");
  }
  visitHistoryCache = await MasterDB.getAllVisitsMap();
  renderLocatorResults(locatorLastResults, { resetMapView: false });
}

function toggleLocatorMemberRoute(m) {
  const visitKey = MasterDB.makeVisitKey(m.membershipId, m.mobile);
  if (selectedRouteStops.has(visitKey)) {
    selectedRouteStops.delete(visitKey);
    showToast("Removed from route.");
  } else {
    if (selectedRouteStops.size >= MAX_ROUTE_STOPS) {
      showToast(`Max ${MAX_ROUTE_STOPS} stops allowed in Google Maps route.`);
      return;
    }
    selectedRouteStops.set(visitKey, {
      key: visitKey, name: m.carpenterName || m.membershipId,
      lat: m.latestLat, lng: m.latestLng, distKm: m.latestDistanceKm
    });
    showToast(`Added ${m.carpenterName || "Member"} to route!`);
  }
  updateRouteStickyBar();
  renderLocatorResults(locatorLastResults, { resetMapView: false });
}

function renderLocatorResults(results, opts = {}) {
  locatorResultsContainer.innerHTML = "";
  if (!results.length) {
    locatorSummaryBox.textContent = `📍 Found 0 unique members within ${locatorLastMeta.radiusKm || "-"} km.`;
    locatorMapContainer.classList.add("hidden");
    locatorResultsContainer.classList.remove("hidden");
    locatorResultsContainer.innerHTML = `<div class="muted-note" style="text-align:center; padding:14px;">No unique GVLC members found for this radius &amp; segment filter.</div>`;
    return;
  }

  let metCount = 0;
  let revisitCount = 0;
  const enriched = results.map((m) => {
    const v = getVisitInfoForMember(m);
    if (v.isMet) metCount++;
    if (v.isDueRevisit) revisitCount++;
    const visitStatusLabel = !v.isMet
      ? "Not Met"
      : v.isDueRevisit
        ? `Due for Revisit (Met ${v.record.metDateStr})`
        : `Met on ${v.record.metDateStr}`;
    return { ...m, _visit: v, visitStatusLabel };
  });

  const pendingCount = enriched.length - metCount;
  const sortLabel = locatorSortBy === "value" ? "Scanned Value ↓" : "Distance ↑";
  const segLabel = locSelectedSegments.size ? ` • ${locSelectedSegments.size} Seg(s)` : "";
  locatorSummaryBox.textContent = `📍 ${enriched.length} Found • ✅ ${metCount} Met • ⏳ ${pendingCount} Pending${revisitCount ? ` • 🔔 ${revisitCount} Due Revisit` : ""}${segLabel} (${sortLabel})`;

  const visible = enriched.filter((m) => {
    if (locatorVisitFilter === "not_met") return !m._visit.isMet;
    if (locatorVisitFilter === "met") return m._visit.isMet;
    if (locatorVisitFilter === "revisit") return m._visit.isDueRevisit;
    if (locatorVisitFilter === "at_risk") return Boolean(m.isAtRisk);
    if (locatorVisitFilter === "suspicious") return Boolean(m.isSuspicious);
    return true;
  });

  if (locatorSortBy === "value") {
    visible.sort((a, b) => (b.totalSellingPrice - a.totalSellingPrice) || (a.latestDistanceKm - b.latestDistanceKm));
  } else {
    visible.sort((a, b) => (a.latestDistanceKm - b.latestDistanceKm) || (b.totalSellingPrice - a.totalSellingPrice));
  }

  // Lazy-update Map View ONLY when active
  if (locatorViewMode === "map" && typeof GVLCMapView !== "undefined") {
    locatorMapContainer.classList.remove("hidden");
    locatorResultsContainer.classList.add("hidden");
    GVLCMapView.updateData({
      containerId: "locatorMapContainer",
      originLat: locatorLastMeta.lat,
      originLng: locatorLastMeta.lng,
      radiusKm: locatorLastMeta.radiusKm,
      visibleMembers: visible,
      resetView: Boolean(opts.resetMapView),
      hooks: {
        isInRoute: (vk) => selectedRouteStops.has(vk),
        onToggleMet: toggleLocatorMemberMet,
        onToggleRoute: toggleLocatorMemberRoute,
        onSwitchToList: () => setLocatorViewMode("list", false)
      }
    });
    return;
  }

  locatorMapContainer.classList.add("hidden");
  locatorResultsContainer.classList.remove("hidden");

  if (!visible.length) {
    locatorResultsContainer.innerHTML = `<div class="muted-note" style="text-align:center; padding:14px;">No members match the selected visit filter.</div>`;
    return;
  }

  const frag = document.createDocumentFragment();
  const displayCap = 150;
  visible.slice(0, displayCap).forEach((m) => {
    const v = m._visit;
    const visitKey = MasterDB.makeVisitKey(m.membershipId, m.mobile);
    const hasCoords = m.latestLat !== null && m.latestLng !== null;
    const latestCoords = hasCoords ? `${m.latestLat},${m.latestLng}` : "";
    const latestCoordsDisplay = hasCoords ? `${m.latestLat}, ${m.latestLng}` : "";
    const isInRoute = selectedRouteStops.has(visitKey);

    const sitesHtml = (m.activeSites && m.activeSites.length > 0)
      ? `<div class="sites-box">
          ${m.activeSites.map((s, idx) => `
            <div class="site-row">
              <div>
                <strong>${escapeHtml(s.label)}${idx === 0 ? " (Latest)" : ""}:</strong>
                <span class="site-coords">${s.lat}, ${s.lng}</span><br/>
                <span style="color:#6b5b65; font-size:11px;">Last Scan: ${escapeHtml(s.dateStr)}</span>
                <span class="site-dist-tag">${s.distanceKm} km</span>
              </div>
              <div style="display:flex; gap:4px;">
                <button class="btn btn-secondary btn-xs copy-site-btn" data-coords="${s.lat}, ${s.lng}" title="Copy GPS">📋</button>
                <a class="btn btn-primary btn-xs" href="https://maps.google.com/?q=${s.lat},${s.lng}" target="_blank" rel="noopener" style="text-decoration:none;" title="Open in Maps">🗺️</a>
              </div>
            </div>
          `).join("")}
        </div>`
      : "";

    const rolePill = m.isContractor
      ? `<span class="contractor-pill">🏗️ Contractor (${m.activeSites.length} Sites)</span>`
      : "";

    const bySuffix = v.submittedBy ? ` • by ${escapeHtml(v.submittedBy)}` : "";
    const visitBadgeHtml = v.isDueRevisit
      ? `<span class="visit-badge-revisit">🔔 Due for Revisit (${v.daysAgo}d ago • ${escapeHtml(v.record.metDateStr)}${bySuffix})</span>`
      : v.isMet
        ? `<span class="visit-badge-met">✓ Met on ${escapeHtml(v.record.metDateStr)}${bySuffix}</span>`
        : "";
    const v7FlagsHtml = (m.isAtRisk ? `<span class="v7-pill tone-warn" style="margin-left:4px;">⚠️ At-Risk</span>` : "")
      + (m.isSuspicious ? `<span class="v7-pill tone-bad" style="margin-left:4px;">🚩 Audit Flag</span>` : "");

    const card = document.createElement("div");
    card.className = "loc-card";
    card.innerHTML = `
      <div class="loc-top">
        <div>
          <div class="queue-name">${escapeHtml(m.carpenterName || "GVLC Member")}${rolePill}${v7FlagsHtml}</div>
          <div class="queue-meta"><strong>${escapeHtml(m.membershipId || "No ID")}</strong> • ${escapeHtml(m.mobile || "No Mobile")}</div>
        </div>
        <span class="loc-dist-badge">${m.latestDistanceKm} km</span>
      </div>
      <div class="loc-visit-bar">
        <label class="loc-chk-label">
          <input type="checkbox" class="loc-met-chk" ${v.isMet ? "checked" : ""} />
          <span>Meeting Done</span>
        </label>
        ${hasCoords ? `
        <label class="loc-chk-label">
          <input type="checkbox" class="loc-route-chk" ${isInRoute ? "checked" : ""} />
          <span>🗺️ Add to Route</span>
        </label>` : ""}
      </div>
      ${visitBadgeHtml ? `
      <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:6px; flex-wrap:wrap;">
        ${visitBadgeHtml}
        ${v.isMet ? `<button class="btn btn-secondary btn-xs loc-revisit-today-btn">↻ Mark Revisited Today</button>` : ""}
      </div>` : ""}
      <div class="loc-stats">
        <div>
          <div class="loc-stat-val">${m.totalScans.toLocaleString("en-IN")}</div>
          <div class="loc-stat-lbl">Total Scans</div>
        </div>
        <div>
          <div class="loc-stat-val">₹${Math.round(m.totalSellingPrice).toLocaleString("en-IN")}</div>
          <div class="loc-stat-lbl">Scanned Value</div>
        </div>
        <div>
          <div class="loc-stat-val">${Math.round(m.totalPointsAwarded).toLocaleString("en-IN")}</div>
          <div class="loc-stat-lbl">Total Points</div>
        </div>
      </div>
      <div class="loc-details">
        <div><strong>Last Scan:</strong> ${escapeHtml(m.lastScanDate || "NA")} &nbsp;|&nbsp; <strong>Branch:</strong> ${escapeHtml(m.branchName || "-")}</div>
        <div><strong>BDE:</strong> ${escapeHtml(m.mappedBde || "-")}${m.mappedBdeCode ? ` (${escapeHtml(m.mappedBdeCode)})` : ""} &nbsp;|&nbsp; <strong>Tier:</strong> ${escapeHtml(m.memberType || "NA")}</div>
        <div><strong>Segments:</strong> ${escapeHtml(m.productSegments || "-")}</div>
      </div>
      ${sitesHtml}
      <div class="reply-actions" style="margin-top:6px;">
        <button class="btn btn-whatsapp btn-sm loc-wa-btn">💬 WA</button>
        ${buildDirectCallBtnHtml(m.mobile)}
        <button class="btn btn-primary btn-sm loc-prof-btn">👤 360°</button>
        <button class="btn btn-secondary btn-sm loc-copy-gps-btn" style="flex:0.6;">📍 GPS</button>
        ${latestCoords ? `<a class="btn btn-secondary btn-sm" href="https://maps.google.com/?q=${latestCoords}" target="_blank" rel="noopener" style="text-decoration:none; flex:0.55;">🗺️</a>` : ""}
      </div>
    `;

    card.querySelector(".loc-met-chk").addEventListener("change", () => toggleLocatorMemberMet(m));

    const revBtn = card.querySelector(".loc-revisit-today-btn");
    if (revBtn) {
      revBtn.addEventListener("click", async () => {
        await MasterDB.saveVisit({ gvlcId: m.membershipId, mobile: m.mobile, name: m.carpenterName, metAtMs: Date.now() });
        visitHistoryCache = await MasterDB.getAllVisitsMap();
        renderLocatorResults(locatorLastResults);
        showToast("Updated visit date to today!");
      });
    }

    const routeChk = card.querySelector(".loc-route-chk");
    if (routeChk) {
      routeChk.addEventListener("change", () => toggleLocatorMemberRoute(m));
    }

    card.querySelector(".loc-prof-btn").addEventListener("click", () => {
      if (typeof GVLCv7 !== "undefined") GVLCv7.openCarpenterProfile(m.membershipId, m.mobile);
    });

    card.querySelector(".loc-wa-btn").addEventListener("click", () => {
      if (!m.mobile) { showToast("No mobile number for this member."); return; }
      openNativeWhatsApp(m.mobile, "");
    });

    card.querySelector(".loc-copy-gps-btn").addEventListener("click", () => {
      if (!latestCoordsDisplay) { showToast("No GPS coordinates available."); return; }
      copyText(latestCoordsDisplay);
    });

    card.querySelectorAll(".copy-site-btn").forEach((sBtn) => {
      sBtn.addEventListener("click", () => copyText(sBtn.dataset.coords));
    });

    frag.appendChild(card);
  });

  if (visible.length > displayCap) {
    const note = document.createElement("div");
    note.className = "muted-note";
    note.style.textAlign = "center";
    note.style.padding = "8px";
    note.textContent = `Showing top ${displayCap} members. Tap "📥 Excel" to download all ${visible.length.toLocaleString("en-IN")} members.`;
    frag.appendChild(note);
  }
  locatorResultsContainer.appendChild(frag);
}

locExportBtn.addEventListener("click", () => {
  if (!locatorLastResults.length) return;
  const enrichedForExport = locatorLastResults.map((m) => {
    const v = getVisitInfoForMember(m);
    return {
      ...m,
      visitStatusLabel: !v.isMet ? "Not Met" : v.isDueRevisit ? `Due for Revisit (Met ${v.record.metDateStr})` : `Met on ${v.record.metDateStr}`
    };
  });
  const filename = GVLCLocator.exportResultsToXlsx(enrichedForExport, locatorLastMeta);
  showToast(`Exported ${filename}!`);
});

initUI();
