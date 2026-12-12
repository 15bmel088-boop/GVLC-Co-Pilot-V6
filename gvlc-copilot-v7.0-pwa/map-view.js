// GVLC Co-Pilot v6.1 — Zero-Dependency Interactive Field Map Engine (map-view.js)
// Lazy-initialized only when Map View is opened. Zero external JS/CSS CDNs — 100% MV3 & PWA compatible.
// Supports: OpenStreetMap & CARTO Clean Light tiles (with strict-origin-when-cross-origin referrer),
// smooth mouse/touch pan & pinch-to-zoom, automatic marker clustering, custom Carpenter & Contractor
// person SVG icons, optional label tags, 1-tap action popups (WhatsApp/Call/Navigate/Met/Route),
// and graceful offline radar fallback with Retry banner.

const GVLCMapView = (() => {
  const TILE_SIZE = 256;
  const MIN_ZOOM = 5;
  const MAX_ZOOM = 18;
  const CLUSTER_RADIUS_PX = 44;

  const TILE_PROVIDERS = {
    streets: {
      name: "Streets",
      url: (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`,
      attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    },
    light: {
      name: "Clean Light",
      url: (z, x, y) => `https://a.basemaps.cartocdn.com/light_all/${z}/${x}/${y}.png`,
      attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> • © <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>'
    }
  };

  let mounted = false;
  let containerEl = null;
  let stageEl = null;
  let tileLayerEl = null;
  let radiusLayerEl = null;
  let markerLayerEl = null;
  let errorBannerEl = null;
  let popupEl = null;
  let attrEl = null;
  let legendEl = null;
  let tagsBtnEl = null;
  let styleBtnEl = null;
  let fsBtnEl = null;

  let centerLat = 23.0225;
  let centerLng = 72.5714;
  let zoom = 13;
  let originLat = null;
  let originLng = null;
  let radiusKm = 8;
  let members = [];
  let callbacks = {};

  let showTags = false;
  let tileStyle = location.protocol === "chrome-extension:" ? "light" : "streets";
  let isFullScreen = false;
  let selectedMemberKey = null;

  let tileStats = { total: 0, errors: 0 };
  let tileDomCache = new Map(); // "style/z/x/y" -> img element

  // Drag / Pinch state
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartCenterPx = null;
  let pinchStartDist = 0;
  let pinchStartZoom = 13;

  // ==================== WEB MERCATOR PROJECTION ====================
  function latLngToWorldPx(lat, lng, z) {
    const scale = TILE_SIZE * Math.pow(2, z);
    const clampedLat = Math.max(-85.05112878, Math.min(85.05112878, lat));
    const sinLat = Math.sin((clampedLat * Math.PI) / 180);
    const x = ((lng + 180) / 360) * scale;
    const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
    return { x, y };
  }

  function worldPxToLatLng(x, y, z) {
    const scale = TILE_SIZE * Math.pow(2, z);
    const lng = (x / scale) * 360 - 180;
    const n = Math.PI - (2 * Math.PI * y) / scale;
    const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
    return { lat, lng };
  }

  function metersPerPixel(lat, z) {
    return (156543.03392 * Math.cos((lat * Math.PI) / 180)) / Math.pow(2, z);
  }

  function computeBestZoomForRadius(lat, rKm, w, h) {
    const minDim = Math.max(220, Math.min(w || 360, h || 420));
    const desiredDiameterPx = minDim * 0.78;
    const diameterMeters = Math.max(500, rKm * 2000);
    const cosLat = Math.cos((lat * Math.PI) / 180);
    const zFloat = Math.log2((156543.03392 * cosLat * desiredDiameterPx) / diameterMeters);
    return Math.max(MIN_ZOOM, Math.min(16, Math.floor(zFloat)));
  }

  // ==================== CUSTOM SVG PERSON ("MAN") ICONS ====================
  function buildPersonSvg(isContractor) {
    if (isContractor) {
      // Contractor: Hard-hat worker silhouette in Gold/Indigo
      return `<svg viewBox="0 0 36 42" width="32" height="37" aria-hidden="true">
        <defs><filter id="shC" x="-20%" y="-10%" width="140%" height="140%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.3" flood-color="#1e1b4b" flood-opacity="0.35"/></filter></defs>
        <g filter="url(#shC)">
          <path d="M18 40 C18 40 32 28 32 17 A14 14 0 1 0 4 17 C4 28 18 40 18 40 Z" fill="#312e81" stroke="#ffffff" stroke-width="2"/>
          <!-- Hard Hat -->
          <path d="M12.2 12.2 A5.8 5.8 0 0 1 23.8 12.2 Z" fill="#f59e0b"/>
          <rect x="11" y="11.6" width="14" height="2" rx="1" fill="#fbbf24"/>
          <!-- Head -->
          <circle cx="18" cy="15.8" r="3.2" fill="#ffffff"/>
          <!-- Torso / Shoulders -->
          <path d="M11.6 26.2 C11.6 21.8 14.4 19.8 18 19.8 C21.6 19.8 24.4 21.8 24.4 26.2 Z" fill="#fde68a"/>
        </g>
      </svg>`;
    }
    // Carpenter: Standing person worker silhouette in GVLC Plum/White
    return `<svg viewBox="0 0 36 42" width="30" height="35" aria-hidden="true">
      <defs><filter id="shP" x="-20%" y="-10%" width="140%" height="140%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.3" flood-color="#4a0031" flood-opacity="0.35"/></filter></defs>
      <g filter="url(#shP)">
        <path d="M18 40 C18 40 32 28 32 17 A14 14 0 1 0 4 17 C4 28 18 40 18 40 Z" fill="#810055" stroke="#ffffff" stroke-width="2"/>
        <!-- Head -->
        <circle cx="18" cy="13.2" r="3.6" fill="#ffffff"/>
        <!-- Body / Standing Worker -->
        <path d="M12 25.8 C12 20.8 14.5 18.2 18 18.2 C21.5 18.2 24 20.8 24 25.8 Z" fill="#ffffff"/>
      </g>
    </svg>`;
  }

  // ==================== MOUNT MAP DOM (LAZY INIT) ====================
  function ensureMounted(targetId) {
    if (mounted && containerEl) return;
    containerEl = document.getElementById(targetId);
    if (!containerEl) return;

    containerEl.innerHTML = `
      <div class="gvlc-map-wrap" id="gvlcMapWrap">
        <div class="gvlc-map-toolbar">
          <div class="gvlc-map-tb-left">
            <button type="button" class="map-ctrl-btn" id="mapZoomInBtn" title="Zoom In">＋</button>
            <button type="button" class="map-ctrl-btn" id="mapZoomOutBtn" title="Zoom Out">－</button>
            <button type="button" class="map-ctrl-btn" id="mapRecenterBtn" title="Fit Radius">🎯 Fit</button>
          </div>
          <div class="gvlc-map-tb-right">
            <button type="button" class="map-ctrl-btn" id="mapTagsToggleBtn" title="Show/Hide Carpenter &amp; Contractor Labels">🏷️ Tags</button>
            <button type="button" class="map-ctrl-btn" id="mapStyleToggleBtn" title="Switch Street / Clean Light Map">🗺️ Light</button>
            <button type="button" class="map-ctrl-btn" id="mapFsToggleBtn" title="Expand Full Screen">⛶</button>
          </div>
        </div>

        <div id="mapErrorBanner" class="map-error-banner hidden">
          <span id="mapErrorMsg">⚠️ Weak/no internet — street tiles couldn't load. Worker pins still work on radar grid.</span>
          <div style="display:flex; gap:5px; flex-shrink:0;">
            <button type="button" id="mapRetryBtn" class="btn btn-primary btn-xs">↻ Retry</button>
            <button type="button" id="mapFallbackListBtn" class="btn btn-secondary btn-xs">📋 List View</button>
          </div>
        </div>

        <div class="gvlc-map-stage" id="gvlcMapStage">
          <div class="gvlc-map-tiles" id="gvlcMapTiles"></div>
          <svg class="gvlc-map-radius-svg" id="gvlcMapRadiusSvg"></svg>
          <div class="gvlc-map-markers" id="gvlcMapMarkers"></div>
          <div class="gvlc-map-popup hidden" id="gvlcMapPopup"></div>
          <div class="gvlc-map-attr" id="gvlcMapAttr"></div>
        </div>

        <div class="gvlc-map-legend" id="gvlcMapLegend">
          <span><i class="leg-dot leg-you"></i> You</span>
          <span><i class="leg-dot leg-carp"></i> Carpenter</span>
          <span><i class="leg-dot leg-cont"></i> Contractor</span>
          <span><i class="leg-dot leg-met"></i> Met</span>
          <span><i class="leg-dot leg-rev"></i> 90d+ Revisit</span>
          <span><i class="leg-dot leg-route"></i> In Route</span>
        </div>
      </div>
    `;

    stageEl = document.getElementById("gvlcMapStage");
    tileLayerEl = document.getElementById("gvlcMapTiles");
    radiusLayerEl = document.getElementById("gvlcMapRadiusSvg");
    markerLayerEl = document.getElementById("gvlcMapMarkers");
    errorBannerEl = document.getElementById("mapErrorBanner");
    popupEl = document.getElementById("gvlcMapPopup");
    attrEl = document.getElementById("gvlcMapAttr");
    legendEl = document.getElementById("gvlcMapLegend");
    tagsBtnEl = document.getElementById("mapTagsToggleBtn");
    styleBtnEl = document.getElementById("mapStyleToggleBtn");
    fsBtnEl = document.getElementById("mapFsToggleBtn");

    updateToolbarLabels();
    bindInteractions();
    mounted = true;
  }

  function updateToolbarLabels() {
    if (tagsBtnEl) tagsBtnEl.classList.toggle("active", showTags);
    if (styleBtnEl) {
      styleBtnEl.textContent = tileStyle === "streets" ? "🗺️ Light" : "🗺️ Streets";
    }
    if (fsBtnEl) {
      fsBtnEl.textContent = isFullScreen ? "✕ Exit" : "⛶";
    }
    if (attrEl) {
      attrEl.innerHTML = TILE_PROVIDERS[tileStyle].attribution;
    }
  }

  function bindInteractions() {
    document.getElementById("mapZoomInBtn").addEventListener("click", () => setZoom(zoom + 1));
    document.getElementById("mapZoomOutBtn").addEventListener("click", () => setZoom(zoom - 1));
    document.getElementById("mapRecenterBtn").addEventListener("click", () => fitToOriginAndRadius());

    tagsBtnEl.addEventListener("click", () => {
      showTags = !showTags;
      updateToolbarLabels();
      renderMarkers();
    });

    styleBtnEl.addEventListener("click", () => {
      tileStyle = tileStyle === "streets" ? "light" : "streets";
      tileDomCache.clear();
      tileLayerEl.innerHTML = "";
      hideErrorBanner();
      updateToolbarLabels();
      render();
    });

    fsBtnEl.addEventListener("click", () => {
      isFullScreen = !isFullScreen;
      const wrap = document.getElementById("gvlcMapWrap");
      if (wrap) wrap.classList.toggle("fullscreen", isFullScreen);
      document.body.classList.toggle("map-fs-open", isFullScreen);
      updateToolbarLabels();
      setTimeout(() => render(), 60);
    });

    document.getElementById("mapRetryBtn").addEventListener("click", () => {
      tileDomCache.clear();
      tileLayerEl.innerHTML = "";
      hideErrorBanner();
      render();
    });

    document.getElementById("mapFallbackListBtn").addEventListener("click", () => {
      if (isFullScreen) fsBtnEl.click();
      if (callbacks.onSwitchToList) callbacks.onSwitchToList();
    });

    // Mouse pan
    stageEl.addEventListener("mousedown", (e) => {
      if (e.target.closest(".map-marker-btn, .map-cluster-btn, .gvlc-map-popup")) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartCenterPx = latLngToWorldPx(centerLat, centerLng, zoom);
      stageEl.classList.add("dragging");
    });

    window.addEventListener("mousemove", (e) => {
      if (!isDragging || !dragStartCenterPx) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      const next = worldPxToLatLng(dragStartCenterPx.x - dx, dragStartCenterPx.y - dy, zoom);
      centerLat = Math.max(-84, Math.min(84, next.lat));
      centerLng = ((next.lng + 540) % 360) - 180;
      render();
    });

    window.addEventListener("mouseup", () => {
      if (!isDragging) return;
      isDragging = false;
      dragStartCenterPx = null;
      if (stageEl) stageEl.classList.remove("dragging");
    });

    // Mouse wheel zoom
    stageEl.addEventListener("wheel", (e) => {
      if (e.target.closest(".gvlc-map-popup")) return;
      e.preventDefault();
      if (e.deltaY < 0) setZoom(zoom + 1);
      else if (e.deltaY > 0) setZoom(zoom - 1);
    }, { passive: false });

    // Touch pan & two-finger pinch zoom
    stageEl.addEventListener("touchstart", (e) => {
      if (e.target.closest(".map-marker-btn, .map-cluster-btn, .gvlc-map-popup")) return;
      if (e.touches.length === 1) {
        isDragging = true;
        dragStartX = e.touches[0].clientX;
        dragStartY = e.touches[0].clientY;
        dragStartCenterPx = latLngToWorldPx(centerLat, centerLng, zoom);
      } else if (e.touches.length === 2) {
        isDragging = false;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchStartDist = Math.hypot(dx, dy);
        pinchStartZoom = zoom;
      }
    }, { passive: true });

    stageEl.addEventListener("touchmove", (e) => {
      if (e.target.closest(".gvlc-map-popup")) return;
      if (e.touches.length === 1 && isDragging && dragStartCenterPx) {
        e.preventDefault();
        const dx = e.touches[0].clientX - dragStartX;
        const dy = e.touches[0].clientY - dragStartY;
        const next = worldPxToLatLng(dragStartCenterPx.x - dx, dragStartCenterPx.y - dy, zoom);
        centerLat = Math.max(-84, Math.min(84, next.lat));
        centerLng = ((next.lng + 540) % 360) - 180;
        render();
      } else if (e.touches.length === 2 && pinchStartDist > 10) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        const ratio = dist / pinchStartDist;
        const deltaZ = Math.round(Math.log2(ratio));
        const targetZ = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, pinchStartZoom + deltaZ));
        if (targetZ !== zoom) {
          zoom = targetZ;
          render();
        }
      }
    }, { passive: false });

    stageEl.addEventListener("touchend", () => {
      isDragging = false;
      dragStartCenterPx = null;
      pinchStartDist = 0;
    });

    // Clicking empty map area closes popup
    stageEl.addEventListener("click", (e) => {
      if (!e.target.closest(".map-marker-btn, .map-cluster-btn, .gvlc-map-popup")) {
        closePopup();
      }
    });

    window.addEventListener("resize", () => {
      if (mounted && containerEl && !containerEl.classList.contains("hidden")) {
        render();
      }
    });

    window.addEventListener("offline", () => {
      if (mounted && containerEl && !containerEl.classList.contains("hidden")) {
        showErrorBanner("⚠️ You appear offline — street map tiles can't load, but worker pins remain active on the radar grid.");
      }
    });
    window.addEventListener("online", () => {
      if (mounted && containerEl && !containerEl.classList.contains("hidden")) {
        hideErrorBanner();
        tileDomCache.clear();
        tileLayerEl.innerHTML = "";
        render();
      }
    });
  }

  function showErrorBanner(msg) {
    if (!errorBannerEl) return;
    const m = document.getElementById("mapErrorMsg");
    if (m && msg) m.textContent = msg;
    errorBannerEl.classList.remove("hidden");
  }

  function hideErrorBanner() {
    if (errorBannerEl) errorBannerEl.classList.add("hidden");
  }

  function setZoom(nextZ) {
    const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZ));
    if (clamped === zoom) return;
    zoom = clamped;
    render();
  }

  function fitToOriginAndRadius() {
    if (!stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    if (Number.isFinite(originLat) && Number.isFinite(originLng)) {
      centerLat = originLat;
      centerLng = originLng;
      zoom = computeBestZoomForRadius(originLat, radiusKm || 8, rect.width, rect.height);
    }
    render();
  }

  // ==================== RENDERING: TILES, RADIUS RING & CLUSTERED PERSON MARKERS ====================
  function renderTiles(w, h, centerPx) {
    if (!navigator.onLine) {
      showErrorBanner("⚠️ No internet connection — street map tiles unavailable. Worker pins still work on radar grid, or switch to List View.");
    }
    const maxTile = Math.pow(2, zoom);
    const left = centerPx.x - w / 2;
    const top = centerPx.y - h / 2;
    const startCol = Math.floor(left / TILE_SIZE) - 1;
    const endCol = Math.floor((left + w) / TILE_SIZE) + 1;
    const startRow = Math.floor(top / TILE_SIZE) - 1;
    const endRow = Math.floor((top + h) / TILE_SIZE) + 1;

    const neededKeys = new Set();
    tileStats = { total: 0, errors: 0 };

    for (let tx = startCol; tx <= endCol; tx++) {
      for (let ty = startRow; ty <= endRow; ty++) {
        if (ty < 0 || ty >= maxTile) continue;
        const wrappedX = ((tx % maxTile) + maxTile) % maxTile;
        const key = `${tileStyle}/${zoom}/${wrappedX}/${ty}`;
        neededKeys.add(key);

        const screenX = Math.round(tx * TILE_SIZE - left);
        const screenY = Math.round(ty * TILE_SIZE - top);
        tileStats.total++;

        let img = tileDomCache.get(key);
        if (!img) {
          img = document.createElement("img");
          img.className = "map-tile-img";
          img.alt = "";
          img.draggable = false;
          img.referrerPolicy = "strict-origin-when-cross-origin";
          img.decoding = "async";
          img.src = TILE_PROVIDERS[tileStyle].url(zoom, wrappedX, ty);
          img.addEventListener("load", () => {
            img.dataset.loaded = "1";
            if (navigator.onLine) hideErrorBanner();
          });
          img.addEventListener("error", () => {
            img.dataset.failed = "1";
            tileStats.errors++;
            if (tileStats.errors >= 2 || !navigator.onLine) {
              showErrorBanner("⚠️ Weak/no internet or tile server busy — try switching to Clean Light / Retry, or use 100% offline List View.");
            }
          });
          tileDomCache.set(key, img);
          tileLayerEl.appendChild(img);
        }
        img.style.transform = `translate3d(${screenX}px, ${screenY}px, 0)`;
      }
    }

    // Prune off-screen / old zoom tiles cleanly to keep RAM low on mobile
    for (const [k, imgEl] of tileDomCache.entries()) {
      if (!neededKeys.has(k)) {
        if (imgEl.parentNode) imgEl.parentNode.removeChild(imgEl);
        tileDomCache.delete(k);
      }
    }
  }

  function renderRadiusOverlay(w, h, centerPx) {
    radiusLayerEl.setAttribute("width", w);
    radiusLayerEl.setAttribute("height", h);
    radiusLayerEl.setAttribute("viewBox", `0 0 ${w} ${h}`);
    if (!Number.isFinite(originLat) || !Number.isFinite(originLng)) {
      radiusLayerEl.innerHTML = "";
      return;
    }
    const origPx = latLngToWorldPx(originLat, originLng, zoom);
    const sx = origPx.x - (centerPx.x - w / 2);
    const sy = origPx.y - (centerPx.y - h / 2);
    const mpp = metersPerPixel(originLat, zoom);
    const radiusPx = Math.max(8, (radiusKm * 1000) / mpp);

    radiusLayerEl.innerHTML = `
      <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${radiusPx.toFixed(1)}"
              fill="rgba(129, 0, 85, 0.08)" stroke="#810055" stroke-width="1.75" stroke-dasharray="6 5" />
      <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="13" fill="rgba(29, 78, 216, 0.22)" />
      <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="6.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="2.2" />
    `;
  }

  function renderMarkers() {
    if (!stageEl || !markerLayerEl) return;
    const rect = stageEl.getBoundingClientRect();
    const w = rect.width || 360;
    const h = rect.height || 420;
    const centerPx = latLngToWorldPx(centerLat, centerLng, zoom);
    const left = centerPx.x - w / 2;
    const top = centerPx.y - h / 2;

    // Project visible members to screen coordinates
    const screenPts = [];
    for (let i = 0; i < members.length; i++) {
      const m = members[i];
      if (m.latestLat === null || m.latestLng === null) continue;
      const p = latLngToWorldPx(m.latestLat, m.latestLng, zoom);
      const sx = p.x - left;
      const sy = p.y - top;
      if (sx < -60 || sx > w + 60 || sy < -60 || sy > h + 60) continue;
      screenPts.push({ m, sx, sy });
    }

    // Fast greedy spatial clustering (disabled at max zoom 17-18 so user can tap everyone)
    const clusters = [];
    const doCluster = zoom < 17 && screenPts.length > 18;
    const rSq = CLUSTER_RADIUS_PX * CLUSTER_RADIUS_PX;

    for (let i = 0; i < screenPts.length; i++) {
      const pt = screenPts[i];
      let placed = false;
      if (doCluster) {
        for (let c = 0; c < clusters.length; c++) {
          const cl = clusters[c];
          const dx = cl.sx - pt.sx;
          const dy = cl.sy - pt.sy;
          if (dx * dx + dy * dy <= rSq) {
            cl.items.push(pt);
            cl.sx = (cl.sx * (cl.items.length - 1) + pt.sx) / cl.items.length;
            cl.sy = (cl.sy * (cl.items.length - 1) + pt.sy) / cl.items.length;
            placed = true;
            break;
          }
        }
      }
      if (!placed) {
        clusters.push({ sx: pt.sx, sy: pt.sy, items: [pt] });
      }
    }

    markerLayerEl.innerHTML = "";
    const frag = document.createDocumentFragment();

    clusters.forEach((cl) => {
      if (cl.items.length > 1) {
        const contCnt = cl.items.filter((x) => x.m.isContractor).length;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "map-cluster-btn" + (contCnt > 0 ? " has-cont" : "");
        btn.style.transform = `translate3d(${cl.sx.toFixed(1)}px, ${cl.sy.toFixed(1)}px, 0)`;
        btn.innerHTML = `<span>${cl.items.length}</span>`;
        btn.title = `${cl.items.length} members (${contCnt} Contractor, ${cl.items.length - contCnt} Carpenter) — Tap to zoom in`;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          let sumLat = 0, sumLng = 0;
          cl.items.forEach((it) => { sumLat += it.m.latestLat; sumLng += it.m.latestLng; });
          centerLat = sumLat / cl.items.length;
          centerLng = sumLng / cl.items.length;
          zoom = Math.min(MAX_ZOOM, zoom + 2);
          render();
        });
        frag.appendChild(btn);
      } else {
        const m = cl.items[0].m;
        const visitKey = MasterDB.makeVisitKey(m.membershipId, m.mobile);
        const inRoute = callbacks.isInRoute ? callbacks.isInRoute(visitKey) : false;
        const isSel = selectedMemberKey === visitKey;
        const v = m._visit || { isMet: false, isDueRevisit: false };
        const roleLabel = m.isContractor ? "Contractor" : "Carpenter";

        let statusDot = "";
        if (v.isDueRevisit) statusDot = `<span class="map-st-dot rev" title="Due Revisit (90d+)">🔔</span>`;
        else if (v.isMet) statusDot = `<span class="map-st-dot met" title="Already Met">✓</span>`;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "map-marker-btn" + (m.isContractor ? " is-contractor" : " is-carpenter") + (inRoute ? " in-route" : "") + (isSel ? " is-selected" : "");
        btn.style.transform = `translate3d(${cl.sx.toFixed(1)}px, ${cl.sy.toFixed(1)}px, 0)`;
        btn.title = `${m.carpenterName || "Member"} (${roleLabel}) • ${m.latestDistanceKm} km`;
        btn.innerHTML = `
          <div class="map-pin-ico">${buildPersonSvg(m.isContractor)}${statusDot}</div>
          ${showTags ? `<span class="map-pin-tag ${m.isContractor ? "tag-cont" : "tag-carp"}">${roleLabel}</span>` : ""}
        `;
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          openPopupForMember(m);
        });
        frag.appendChild(btn);
      }
    });

    markerLayerEl.appendChild(frag);
  }

  function openPopupForMember(m) {
    if (!popupEl) return;
    const visitKey = MasterDB.makeVisitKey(m.membershipId, m.mobile);
    selectedMemberKey = visitKey;
    const v = m._visit || { isMet: false, isDueRevisit: false, record: null };
    const inRoute = callbacks.isInRoute ? callbacks.isInRoute(visitKey) : false;
    const cleanMob = XLSXParser.normalizePhone(m.mobile || "");
    const roleChip = m.isContractor
      ? `<span class="contractor-pill" style="margin-left:0;">🏗️ Contractor (${(m.activeSites || []).length} Sites)</span>`
      : `<span class="eng-badge active-gvlc" style="background:#fce7f3; color:#810055;">👷 Carpenter</span>`;
    const byTag = v.submittedBy ? ` • ${escapeHtml(v.submittedBy)}` : "";
    const visitChip = v.isDueRevisit
      ? `<span class="visit-badge-revisit">🔔 Revisit (${v.daysAgo}d${byTag})</span>`
      : v.isMet
        ? `<span class="visit-badge-met">✓ Met ${escapeHtml(v.record.metDateStr)}${byTag}</span>`
        : `<span class="ekyc-badge noscan">Not Met</span>`;
    const flagChips = (m.isAtRisk ? ` <span class="v7-pill tone-warn">⚠️ At-Risk</span>` : "")
      + (m.isSuspicious ? ` <span class="v7-pill tone-bad">🚩 Audit</span>` : "");

    popupEl.innerHTML = `
      <div class="map-pop-head">
        <div style="min-width:0; flex:1;">
          <div style="display:flex; align-items:center; gap:5px; flex-wrap:wrap; margin-bottom:2px;">
            ${roleChip} ${visitChip}${flagChips}
          </div>
          <div class="map-pop-title">${escapeHtml(m.carpenterName || "GVLC Member")}</div>
          <div class="map-pop-sub"><strong>${escapeHtml(m.membershipId || "No ID")}</strong> • ${escapeHtml(m.mobile || "No Mobile")} • <strong>${m.latestDistanceKm} km</strong></div>
        </div>
        <button type="button" class="btn btn-secondary btn-xs" id="mapPopCloseBtn">✕</button>
      </div>
      <div class="map-pop-metrics">
        <span>💰 ₹${Math.round(m.totalSellingPrice || 0).toLocaleString("en-IN")}</span>
        <span>🏅 ${escapeHtml(m.memberType || "NA")}</span>
        <span>📅 ${escapeHtml(m.lastScanDate || "NA")}</span>
      </div>
      ${m.productSegments ? `<div class="map-pop-segs">📦 ${escapeHtml(m.productSegments)}</div>` : ""}
      <div class="map-pop-actions">
        <button type="button" class="btn btn-whatsapp btn-xs" id="mapPopWaBtn">💬 WhatsApp</button>
        ${cleanMob.length === 10 ? `<a class="btn btn-call btn-xs" href="tel:+91${cleanMob}" style="text-decoration:none; flex:0 0 38px; padding:0;">📞</a>` : ""}
        <a class="btn btn-primary btn-xs" href="https://maps.google.com/?q=${m.latestLat},${m.latestLng}" target="_blank" rel="noopener" style="text-decoration:none;">🗺️ Nav</a>
      </div>
      <div class="map-pop-actions" style="margin-top:5px;">
        <button type="button" class="btn btn-primary btn-xs" id="mapPopProfileBtn">👤 360°</button>
        <button type="button" class="btn btn-secondary btn-xs" id="mapPopMetBtn">${v.isMet ? "✓ Met" : "☑️ Met"}</button>
        <button type="button" class="btn ${inRoute ? "btn-plum-soft" : "btn-secondary"} btn-xs" id="mapPopRouteBtn">${inRoute ? "✓ Route" : "➕ Route"}</button>
      </div>
    `;
    popupEl.classList.remove("hidden");
    renderMarkers();

    document.getElementById("mapPopCloseBtn").addEventListener("click", closePopup);
    document.getElementById("mapPopWaBtn").addEventListener("click", () => {
      if (!m.mobile) { showToast("No mobile number available."); return; }
      openNativeWhatsApp(m.mobile, "");
    });
    document.getElementById("mapPopProfileBtn").addEventListener("click", () => {
      if (isFullScreen && fsBtnEl) fsBtnEl.click();
      if (typeof GVLCv7 !== "undefined") GVLCv7.openCarpenterProfile(m.membershipId, m.mobile);
    });
    document.getElementById("mapPopMetBtn").addEventListener("click", async () => {
      if (callbacks.onToggleMet) await callbacks.onToggleMet(m);
    });
    document.getElementById("mapPopRouteBtn").addEventListener("click", () => {
      if (callbacks.onToggleRoute) callbacks.onToggleRoute(m);
    });
  }

  function closePopup() {
    selectedMemberKey = null;
    if (popupEl) popupEl.classList.add("hidden");
    if (mounted) renderMarkers();
  }

  function render() {
    if (!mounted || !stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w < 40 || h < 40) return;

    const centerPx = latLngToWorldPx(centerLat, centerLng, zoom);
    renderTiles(w, h, centerPx);
    renderRadiusOverlay(w, h, centerPx);
    renderMarkers();
  }

  function updateData({ containerId, originLat: oLat, originLng: oLng, radiusKm: rKm, visibleMembers, resetView = false, hooks = {} }) {
    callbacks = { ...callbacks, ...hooks };
    ensureMounted(containerId);
    originLat = oLat;
    originLng = oLng;
    radiusKm = rKm || 8;
    members = Array.isArray(visibleMembers) ? visibleMembers : [];

    if (resetView && Number.isFinite(originLat) && Number.isFinite(originLng)) {
      fitToOriginAndRadius();
    } else {
      render();
    }

    // If a member popup is currently open, refresh its badges/buttons live
    if (selectedMemberKey) {
      const stillThere = members.find((m) => MasterDB.makeVisitKey(m.membershipId, m.mobile) === selectedMemberKey);
      if (stillThere) openPopupForMember(stillThere);
      else closePopup();
    }
  }

  function exitFullScreenIfOpen() {
    if (isFullScreen && fsBtnEl) fsBtnEl.click();
  }

  return {
    updateData,
    fitToOriginAndRadius,
    closePopup,
    exitFullScreenIfOpen
  };
})();
