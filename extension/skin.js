/* CGL Broadcast Skin — engine. Colours and sizes come from theme.css. */

const CGL_VER = "0.5.0";
const LAYER_ID = "__cgl_bg";
const BAND_ID = "__cgl_band";
const STAGE_ID = "__cgl_stage";
const L_CAMROW = '[class*="_root_10ud6_"]';
const THEME_LINK_ID = "__cgl_theme_css";
const MARK = "data-cgl-hidden";
const WALL = "data-cgl-wall";
const PSEUDO = "data-cgl-pseudo";
const HIDDEN_BRAND = [
  /* dark patterned rail and its wordmark */
  '[class*="_root_aras2_"]',
  '[class*="_root_q84om_"]',
  '[class*="_lockup_"]',
  '[class*="_brandingLogo_"]',
  '[class*="_brandTxt_"]',
  '[class*="_wordmark_"]',
  '[class*="_logoImage_"]',
  '[class*="_logoBackground_"]',
  /* friend list and side rails */
  'aside[class*="_sidebar_"]',
  '[class*="_friendsList_"]',
  '[class*="_friendList_"]',
  '[class*="_friends_"]',
  '[class*="_sideRail_"]',
  '[class*="_iconRail_"]',
  '[class*="_rightRail_"]',
];

/* A stylesheet outlives the nodes: the page remounts its background layers,
   which drops inline styles, so the rules have to come from CSS. */
const KILL_ID = "__cgl_kill";
const KILL_CSS = `
html, body { background: transparent !important; background-image: none !important; }
[class*="_root_14ood_"], [class*="_fadeContainer_"], [class*="_root_x47pz_"],
[class*="_backgroundParty_"], [class*="_root_aras2_"], [class*="_pattern_aras2_"],
[class*="_fadeGradient_aras2_"], [class*="_root_q84om_"] {
  visibility: hidden !important;
}
aside[class*="_sidebar"], [class*="_sidebar_"], [class*="_sidebarContent_"],
[class*="_primaryPanel_"], [class*="_secondaryPanel_"], [class*="_socialHub"] {
  display: none !important;
}
/* Layout shells paint the purple gradient from their stylesheet. They hold the
   game, so they are made transparent instead of hidden. */
main, [class*="_layout_"], [class*="_main_"], [class*="_chrome_"], [class*="_page_"],
[class*="_app_"], [class*="_scaledRoot_"], [class*="_root_2pi8c_"],
[class*="_background_"] {
  background: transparent !important;
  background-image: none !important;
}
[class*="_layout_"]::before, [class*="_layout_"]::after,
[class*="_main_"]::before, [class*="_main_"]::after,
[class*="_chrome_"]::before, [class*="_chrome_"]::after {
  background: none !important;
  background-image: none !important;
}`;

function killCss() {
  if (document.getElementById(KILL_ID)) return;
  const st = document.createElement("style");
  st.id = KILL_ID;
  st.textContent = KILL_CSS;
  (document.head || document.documentElement).appendChild(st);
}

/* Big containers that paint a background but hold no media: strip the paint
   so our layer shows through, without hiding the game inside them. */
function clearBigBackgrounds() {
  document.querySelectorAll("div, main, section, footer, aside").forEach(el => {
    if (el.closest("#" + LAYER_ID) || el.hasAttribute(MARK)) return;
    if (el.closest('[class*="_camWrapper_"]')) return;
    if (el.querySelector("img, canvas, video, iframe, svg")) return;
    const box = el.getBoundingClientRect();
    if (box.width < innerWidth * 0.6 || box.height < innerHeight * 0.4) return;
    const css = getComputedStyle(el);
    const painted = css.backgroundColor !== "rgba(0, 0, 0, 0)" || css.backgroundImage !== "none";
    if (!painted) return;
    el.style.setProperty("background", "transparent", "important");
    el.style.setProperty("background-image", "none", "important");
    el.setAttribute(MARK, "wall");
  });
}

/* Large layers that hold nothing but artwork: no image, canvas, video, frame,
   control or text. Catches renamed decorative wrappers after game updates. */
function sweepDeco() {
  document.body.querySelectorAll("div, svg, picture, section").forEach(el => {
    if (el.closest("#" + LAYER_ID) || el.hasAttribute(MARK)) return;
    if (el.closest('[class*="_camWrapper_"]')) return;
    if (el.querySelector("img, canvas, video, iframe, button, input, a, [contenteditable]")) return;
    if ((el.textContent || "").trim().length > 2) return;
    const box = el.getBoundingClientRect();
    if (box.width < innerWidth * 0.5 || box.height < innerHeight * 0.5) return;
    const css = getComputedStyle(el);
    const painted = css.backgroundImage !== "none" || el.tagName.toLowerCase() === "svg";
    if (!painted) return;
    el.style.setProperty("visibility", "hidden", "important");
    el.setAttribute(MARK, "deco");
  });
}

/* Pure backdrops. Allowed to be full-screen; the camera guard still protects
   anything that actually holds the game. */
const HIDDEN_BACKDROP = [
  '[class*="_root_14ood_"]',
  '[class*="_fadeContainer_"]',
  '[class*="_root_x47pz_"]',
  '[class*="_backgroundParty_"]',
  /* Purple artwork layer: the SVG pattern and its fade sit inside the wrapper,
     so clearing the wrapper's background leaves both of them visible. */
  '[class*="_root_aras2_"]',
  '[class*="_pattern_aras2_"]',
  '[class*="_fadeGradient_"]'
];

/* Only the file name and the alt text count. Testing the whole URL used to
   match every image, because they are all served from www.geoguessr.com. */
function hideLogoImages() {
  document.querySelectorAll("img").forEach(img => {
    const src = img.getAttribute("src") || "";
    if (/^data:/i.test(src)) return;
    if (img.closest('[class*="_camWrapper_"], [class*="_playerCamWrapper_"]')) return;
    const alt = img.getAttribute("alt") || "";
    const file = src.split("?")[0].split("/").pop() || "";
    const isLogo = /(^|[-_.])(logo|wordmark)([-_.]|$)/i.test(file) || /logo|wordmark/i.test(alt);
    if (!isLogo) return;
    const box = img.closest("a") || img.parentElement || img;
    hide(box, true);
  });
}

let BAND = { on: false, a: "", b: "", every: 6, size: 42, opacity: 1, flip: false, timer: null };
let THEME = "cgl";
let HEAD = { on: false, text: "" };
try {
  window.__cglScripts = (window.__cglScripts || 0) + 1;
  window.__cglBand = BAND;
} catch (e) {}

const $ = id => document.getElementById(id);
const isParty = () =>
  /\/party(\/|$)/.test(location.pathname) ||
  !!document.querySelector('[class*="_camWrapper_"], [class*="_playerCamWrapper_"]');
const inGame = () =>
  !!document.querySelector('[class*="_root_sprgb_"], [class*="_camWrapper_"], [class*="_playerViews_"]');

/* ---------- theme ---------- */

/* Theme files hold variables only, theme.css holds the structure.
   Exactly one theme stylesheet is active at any time: the new one is appended,
   and only after it has loaded are all others removed. That avoids a half
   applied state and stops two themes from fighting. */
function applyTheme(id) {
  const want = (id || "cgl").replace(/[^a-z0-9_-]/gi, "") || "cgl";
  const active = document.querySelector(`link[data-cgl-theme="${want}"]`);
  if (want === THEME && active) return;

  const href = chrome.runtime.getURL("themes/" + want + ".css");
  const next = document.createElement("link");
  next.rel = "stylesheet";
  next.href = href;
  next.setAttribute("data-cgl-theme", want);

  const drop = () => {
    document.querySelectorAll("link[data-cgl-theme]").forEach(l => { if (l !== next) l.remove(); });
    const legacy = $(THEME_LINK_ID);                 /* older builds */
    if (legacy && legacy !== next) legacy.remove();
  };

  next.addEventListener("load", () => {
    THEME = want;
    document.documentElement.setAttribute("data-cgl-theme", want);
    drop();
    if ($(STAGE_ID)) paintStage();
  });
  next.addEventListener("error", () => { next.remove(); });

  (document.head || document.documentElement).appendChild(next);
}

/* ---------- layers ---------- */

function layer(on) {
  let el = $(LAYER_ID);
  if (on && !el) {
    el = document.createElement("div");
    el.id = LAYER_ID;
    const host = document.body || document.documentElement;
    host.insertBefore(el, host.firstChild);
  }
  if (!on && el) el.remove();
}

/* ---------- camera guard ---------- */

function cams() {
  return [...document.querySelectorAll('[class*="_camWrapper_"], [class*="_playerCamWrapper_"]')]
    .map(el => ({ el, r: el.getBoundingClientRect() }))
    .filter(c => c.r.width > 40 && c.r.height > 40);
}

/* Nothing containing a video may be hidden, cameras would freeze. */
function hide(el, force, allowBig) {
  if (!el || el.tagName === "VIDEO" || el.hasAttribute(MARK)) return false;
  /* Refuse anything spanning most of the screen in both directions unless the
     caller says it is a known backdrop: that is the game surface otherwise. */
  const box = el.getBoundingClientRect && el.getBoundingClientRect();
  if (!allowBig && box && box.width > innerWidth * 0.6 && box.height > innerHeight * 0.6) return false;
  if (el.querySelector && el.querySelector("video")) return false;
  /* Never hide a container that holds camera tiles, even without a video
     (lobby draws avatars on canvas). */
  if (el.querySelector && el.querySelector('[class*="_camWrapper_"], [class*="_playerCamWrapper_"]')) return false;
  if (el.querySelector("button, input, select, textarea, [role=button]")) return false;
  if (!force && el.querySelector("a")) return false;
  el.style.setProperty("visibility", "hidden", "important");
  el.setAttribute(MARK, "1");
  return true;
}

function hideBranding() {
  HIDDEN_BRAND.forEach(sel =>
    document.querySelectorAll(sel).forEach(e => {
      if (hide(e, true)) e.setAttribute(MARK, "force");
    })
  );
  killCss();
  clearBigBackgrounds();
  sweepDeco();

  HIDDEN_BACKDROP.forEach(sel =>
    document.querySelectorAll(sel).forEach(e => { if (hide(e, true, true)) e.setAttribute(MARK, "force"); })
  );

  hideLogoImages();

  /* Narrow icon rails on the right edge. */
  document.querySelectorAll("div, nav, ul").forEach(n => {
    const r = n.getBoundingClientRect();
    if (r.width > 90 || r.width < 20) return;
    if (r.height < innerHeight * 0.5) return;
    if (r.left < innerWidth * 0.85) return;
    hide(n, true);
  });

  /* Side panels: tall blocks pinned to the right edge. */
  document.querySelectorAll("aside, [class*='_sidebar_']").forEach(a => {
    const r = a.getBoundingClientRect();
    if (r.width > 40 && r.height > 200 && r.left > innerWidth * 0.55) hide(a, true);
  });
}

/* Strips our markers from camera tiles and their ancestors, restarts stalled videos. */
function repairCameras() {
  /* The camera row is hidden on purpose by the layout. Repair must not force it
     back: an inline important would beat the stylesheet rule. */
  document.querySelectorAll(L_CAMROW).forEach(e => e.style.removeProperty("visibility"));
  let fixed = 0;
  cams().forEach(({ el: tile }) => {
    for (let e = tile; e && e !== document.documentElement; e = e.parentElement) {
      if (e.matches(L_CAMROW)) continue;
      if (e.hasAttribute(MARK)) {
        e.style.removeProperty("visibility");
        e.style.removeProperty("opacity");
        e.style.removeProperty("pointer-events");
        e.removeAttribute(MARK);
        fixed++;
      }
      if (getComputedStyle(e).opacity === "0") e.style.removeProperty("opacity");
    }
    /* Force ancestors of the tile visible, whoever hid them. */
    for (let e = tile; e && e !== document.documentElement; e = e.parentElement) {
      if (e.matches(L_CAMROW)) continue;
      const cs = getComputedStyle(e);
      if (cs.visibility === "hidden") { e.style.setProperty("visibility", "visible", "important"); fixed++; }
      if (cs.opacity === "0") { e.style.setProperty("opacity", "1", "important"); fixed++; }
    }
    tile.querySelectorAll("video").forEach(v => {
      if (v.paused && v.readyState >= 2) { try { v.play().catch(() => {}); fixed++; } catch (e) {} }
    });
  });
  return fixed;
}

/* Opaque full-screen surfaces of the page would cover our layer. */
function clearWallpaper() {
  const W = innerWidth, H = innerHeight;
  document.querySelectorAll('body > *, body > * > *, [class*="_root_"], [class*="_layout_"], [class*="_background"], [class*="_wrapper_"]').forEach(e => {
    if (e.id === LAYER_ID || e.closest("#" + LAYER_ID)) return;
    const r = e.getBoundingClientRect();
    if (r.width < W * 0.85 || r.height < H * 0.85) return;
    const c = getComputedStyle(e);
    if (parseInt(c.zIndex || "0", 10) > 1000) return;
    const hasColor = c.backgroundColor && c.backgroundColor !== "rgba(0, 0, 0, 0)";
    const hasImage = c.backgroundImage && c.backgroundImage !== "none";
    if (!hasColor && !hasImage) return;
    if (hasColor) e.style.setProperty("background-color", "transparent", "important");
    if (hasImage) e.style.setProperty("background-image", "none", "important");
    e.setAttribute(WALL, "1");
  });
}

/* Gradients often sit on ::before / ::after of full-screen wrappers. Inline
   styles cannot reach those, so mark the element and neutralise it in CSS. */
const PSEUDO_HOSTS = '[class*="_root_"], [class*="_layout_"], [class*="_wrapper_"], [class*="_background"], [class*="_centerContent_"], [class*="_fade"]';

function clearPseudo() {
  const W = innerWidth, H = innerHeight;
  document.querySelectorAll(PSEUDO_HOSTS).forEach(el => {
    if (el.id && el.id.indexOf("__cgl") === 0) return;
    if (el.closest("#" + LAYER_ID)) return;
    const r = el.getBoundingClientRect();
    if (r.width < W * 0.85 || r.height < H * 0.85) return;
    ["::before", "::after"].forEach(pe => {
      let cs;
      try { cs = getComputedStyle(el, pe); } catch (e) { return; }
      if (!cs || cs.content === "none") return;
      const img = cs.backgroundImage && cs.backgroundImage !== "none";
      const col = cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)";
      if (img || col) el.setAttribute(PSEUDO, "1");
    });
  });
}

function healBranding() {
  document.querySelectorAll(`[${PSEUDO}]`).forEach(el => el.removeAttribute(PSEUDO));
  /* Wall markers stay: stripping them here brought the purple back on every
     repaint, and the band switch repaints the page every few seconds. */
  document.querySelectorAll(`[${MARK}]`).forEach(el => {
    if (el.getAttribute(MARK) === "force") return;
    if (el.querySelector("video, button, a, input, select, textarea, [role=button]")) {
      el.style.removeProperty("visibility");
      el.removeAttribute(MARK);
    }
  });
}

/* ---------- edge label ---------- */

function bandText() {
  const a = (BAND.a || "").trim(), b = (BAND.b || "").trim();
  if (!a && !b) return "";
  if (a && b) return BAND.flip ? b : a;
  return a || b;
}

function paintBand() {
  const t = bandText();
  let el = $(BAND_ID);
  if (!BAND.on || !t) { if (el) el.remove(); return null; }
  if (!el) {
    el = document.createElement("div");
    el.id = BAND_ID;
    el.setAttribute("data-cgl-band", CGL_VER);
    (document.body || document.documentElement).appendChild(el);
  }
  if (el.getAttribute("data-cgl-band") !== CGL_VER) el.setAttribute("data-cgl-band", CGL_VER);

  let inner = el.querySelector(":scope > .in");
  if (!inner) {
    el.textContent = "";
    inner = document.createElement("span");
    inner.className = "in";
    el.appendChild(inner);
  }
  if (inner.textContent !== t) inner.textContent = t;

  el.style.setProperty("font-size", Math.max(14, Math.min(160, Number(BAND.size) || 42)) + "px", "important");
  el.style.setProperty("opacity", String(Math.max(0.05, Math.min(1, Number(BAND.opacity) || 1))), "important");

  /* A stale build writes plain inline values over ours; put them back. */
  if (!el.__cglGuard) {
    el.__cglGuard = new MutationObserver(() => {
      const wantOp = String(Math.max(0.05, Math.min(1, Number(BAND.opacity) || 1)));
      const wantFs = Math.max(14, Math.min(160, Number(BAND.size) || 42)) + "px";
      if (el.style.opacity !== wantOp) el.style.setProperty("opacity", wantOp, "important");
      if (el.style.fontSize !== wantFs) el.style.setProperty("font-size", wantFs, "important");
    });
    el.__cglGuard.observe(el, { attributes: true, attributeFilter: ["style"] });
  }
  return el;
}

function placeBand() {
  const el = $(BAND_ID);
  if (!el) return;
  const tiles = cams();
  const margin = tiles.length ? Math.min(...tiles.map(t => t.r.left)) : 0;
  if (margin > 90) {
    const w = el.getBoundingClientRect().width || 24;
    el.style.left = Math.max(10, Math.round(margin / 2 - w / 2)) + "px";
  } else {
    el.style.left = "18px";
  }
}

function stopBand() {
  if (BAND.timer) { clearInterval(BAND.timer); BAND.timer = null; }
}

function startBand() {
  stopBand();
  if (!BAND.on) return;
  const a = (BAND.a || "").trim(), b = (BAND.b || "").trim();
  if (!a || !b) return;
  const ms = Math.max(2, Math.min(120, Number(BAND.every) || 6)) * 1000;
  BAND.timer = setInterval(() => {
    const box = $(BAND_ID);
    if (!box) { stopBand(); return; }
    BAND.flip = !BAND.flip;
    const nx = paintBand();
    const inner = nx && nx.querySelector(":scope > .in");
    if (inner) {
      inner.classList.remove("fade");
      void inner.offsetWidth;
      inner.classList.add("fade");
    }
  }, ms);
}

function syncBand() {
  const stale = $(BAND_ID);
  if (stale && stale.getAttribute("data-cgl-band") !== CGL_VER) stale.remove();

  if (!BAND.on || (!BAND.a && !BAND.b)) {
    stopBand();
    const old = $(BAND_ID);
    if (old) old.remove();
    return;
  }
  paintBand();
  placeBand();
  if (!BAND.timer) startBand();
}

/* ---------- apply ---------- */

/* ---------- stage: design width, title band, corner logos ---------- */

/* Root is laid out at the theme's design width and scaled to the window, so
   zones keep their place at any size. Height is the rest after scaling. */
function metrics() {
  const css = getComputedStyle(document.documentElement);
  const w = parseFloat(css.getPropertyValue("--cgl-frame-w")) || 1920;
  const k = Math.min(2, Math.max(0.4, (innerWidth || w) / w));
  const h = Math.max(500, Math.round((innerHeight || 1080) / k));
  const r = document.documentElement.style;
  r.setProperty("--cgl-k", String(Math.round(k * 1e4) / 1e4));
  r.setProperty("--cgl-h", h + "px");
  return k;
}

function paintStage() {
  let el = $(STAGE_ID);
  if (!el || el.getAttribute("data-cgl-stage") !== CGL_VER) {
    if (el) el.remove();
    el = document.createElement("div");
    el.id = STAGE_ID;
    el.setAttribute("data-cgl-stage", CGL_VER);
    const title = document.createElement("div");
    title.className = "ttl";
    const card = cls => {
      const d = document.createElement("div");
      d.className = "card " + cls;
      d.appendChild(document.createElement("i"));
      return d;
    };
    el.appendChild(title);
    el.appendChild(card("l"));
    el.appendChild(card("r"));
    (document.body || document.documentElement).appendChild(el);
  }
  /* Logos come from the theme as a file name in assets/. The path is built here,
     relative urls in a custom property resolve against the wrong base. */
  ["l", "r"].forEach(cls => {
    const i = el.querySelector(".card." + cls + " > i");
    if (!i) return;
    const file = getComputedStyle(document.documentElement)
      .getPropertyValue("--cgl-card-" + cls).trim().replace(/^["']|["']$/g, "");
    const url = file && file !== "none" ? `url("${chrome.runtime.getURL("assets/" + file)}")` : "none";
    if (i.style.backgroundImage !== url) i.style.backgroundImage = url;
  });

  const t = el.querySelector(".ttl");
  const want = HEAD.on ? HEAD.text : "";
  if (t.textContent !== want) t.textContent = want;
  t.style.display = want ? "" : "none";
  placeCards();
  return el;
}

/* Logos sit above the tally row, one per side, pulled a bit towards the centre
   so they frame the block. The row comes from the game and changes width. */
function placeCards() {
  const st = $(STAGE_ID);
  if (!st) return;
  const l = st.querySelector(".card.l");
  const r = st.querySelector(".card.r");
  if (!l || !r) return;
  const k = Number(getComputedStyle(document.documentElement).getPropertyValue("--cgl-k")) || 1;
  const w = l.offsetWidth || 180;
  const tally = [...document.querySelectorAll('[class*="_tallyItem"]')];
  if (!tally.length) {
    l.style.left = ""; l.style.right = "";
    r.style.left = ""; r.style.right = "";
    return;
  }
  const mid = el => {
    const b = el.getBoundingClientRect();
    return (b.left + b.width / 2) / k;
  };
  const IN = 84;
  const put = (el, cx) => {
    el.style.right = "auto";
    el.style.left = Math.round(cx - w / 2) + "px";
  };
  put(l, mid(tally[0]) + IN);
  put(r, mid(tally[tally.length - 1]) - IN);
}

function restore() {
  stopBand();
  const band = $(BAND_ID);
  if (band) band.remove();
  document.querySelectorAll(`[${PSEUDO}]`).forEach(el => el.removeAttribute(PSEUDO));
  document.querySelectorAll(`[${WALL}]`).forEach(el => {
    el.style.removeProperty("background-color");
    el.style.removeProperty("background-image");
    el.removeAttribute(WALL);
  });
  document.querySelectorAll(`[${MARK}]`).forEach(el => {
    el.style.removeProperty("visibility");
    el.style.removeProperty("opacity");
    el.style.removeProperty("pointer-events");
    el.removeAttribute(MARK);
  });
  /* The kill sheet also makes the page transparent. Leaving it in place after
     switching off leaves a white page, so it has to go with the layer. */
  const sheet = document.getElementById(KILL_ID);
  if (sheet) sheet.remove();
  const stage = $(STAGE_ID);
  if (stage) stage.remove();
  document.documentElement.style.removeProperty("--cgl-k");
  document.documentElement.style.removeProperty("--cgl-h");
  document.documentElement.removeAttribute("data-cgl-on");
  layer(false);
}

function apply(on) {
  if (!on || !isParty() || !inGame()) { restore(); return; }
  document.documentElement.setAttribute("data-cgl-on", "1");
  layer(true);
  metrics();
  paintStage();
  clearWallpaper();
  clearPseudo();
  syncBand();
  repairCameras();
  hideBranding(); repairCameras();
}

function settings(cb) {
  chrome.storage.local.get({
    enabled: true,
    theme: "cgl",
    bandOn: false,
    bandA: "",
    bandB: "",
    bandEvery: 6,
    bandSize: 42,
    bandOpacity: 100,
    headOn: false,
    headText: ""
  }, v => {
    applyTheme(v.theme);
    BAND.on = !!v.bandOn;
    BAND.a = (v.bandA || "").trim();
    BAND.b = (v.bandB || "").trim();
    BAND.every = Math.max(2, Math.min(120, Number(v.bandEvery) || 6));
    BAND.size = Math.max(14, Math.min(160, Number(v.bandSize) || 42));
    BAND.opacity = Math.max(0.05, Math.min(1, (Number(v.bandOpacity) || 100) / 100));
    HEAD.on = !!v.headOn;
    HEAD.text = (v.headText || "").trim();
    cb(v);
  });
}

function run() {
  setTimeout(() => { if ($(LAYER_ID)) { clearWallpaper(); clearPseudo(); } }, 400);
  document.querySelectorAll("link[data-cgl-theme], #" + THEME_LINK_ID).forEach(l => l.remove());
  THEME = "";
  settings(v => apply(v.enabled));
}

function watch() {
  let t = null;
  new MutationObserver(() => {
    clearTimeout(t);
    t = setTimeout(() => settings(v => {
      if (!v.enabled || !isParty()) { if ($(LAYER_ID)) restore(); return; }
      if (!inGame()) return;
      if (!$(LAYER_ID)) apply(true);
      else { syncBand(); metrics(); paintStage(); clearWallpaper(); clearPseudo(); healBranding(); repairCameras(); hideBranding(); repairCameras(); }
    }), 120);
  }).observe(document.documentElement, { childList: true, subtree: true });

  addEventListener("resize", () => settings(v => {
    if (!v.enabled) return;
    metrics();
    placeBand();
    placeCards();
  }));

  /* Repeated pass: the page re-renders its wrappers and re-creates gradients. */
  setInterval(() => {
    if (!$(LAYER_ID)) return;
    repairCameras();
    clearWallpaper();
    clearPseudo();
  }, 2000);

  let last = location.pathname;
  setInterval(() => {
    if (location.pathname === last) return;
    last = location.pathname;
    settings(v => apply(!!v.enabled));
  }, 800);

  chrome.storage.onChanged.addListener(() => {
    BAND.flip = false;
    stopBand();
    settings(v => apply(v.enabled));
  });
}

/* ---------- diagnostics (read by popup.js) ---------- */

window.__cglDebug = function () {
  const band = $(BAND_ID);
  const bandInfo = band ? (function () {
    const cs = getComputedStyle(band);
    return {
      text: band.textContent.trim(),
      size: cs.fontSize,
      opacity: Math.round(Number(cs.opacity) * 100),
      stamp: band.getAttribute("data-cgl-band") || "none"
    };
  })() : null;

  const tiles = cams().map(({ el: tile, r }, i) => {
    const v = tile.querySelector("video");
    const bad = [];
    for (let e = tile; e && e !== document.body; e = e.parentElement) {
      if (e.matches(L_CAMROW)) continue;          /* hidden on purpose */
      const cs = getComputedStyle(e);
      if (cs.visibility === "hidden") bad.push("hidden:" + String(e.className).slice(0, 20) +
        " mark=" + (e.getAttribute(MARK) || "-"));
      else if (cs.opacity === "0") bad.push("opacity0:" + String(e.className).slice(0, 20));
    }
    return {
      n: i + 1,
      size: Math.round(r.width) + "x" + Math.round(r.height),
      video: v ? { paused: v.paused, ready: v.readyState, width: v.videoWidth, stream: !!v.srcObject } : null,
      canvas: tile.querySelectorAll("canvas").length,
      img: tile.querySelectorAll("img").length,
      problems: bad.slice(0, 2)
    };
  });

  return {
    url: location.pathname,
    layer: !!$(LAYER_ID),
    game: inGame(),
    scripts: window.__cglScripts || 0,
    version: CGL_VER,
    theme: THEME,
    motion: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "reduced" : matchMedia("(prefers-reduced-motion: no-preference)").matches ? "normal" : "unknown",
    visibility: document.visibilityState,
    band: bandInfo,
    stage: (function () {
      const st = $(STAGE_ID);
      if (!st) return null;
      const t = st.querySelector(".ttl");
      return {
        title: t ? t.textContent : "",
        shown: t ? getComputedStyle(t).display !== "none" : false,
        scale: getComputedStyle(document.documentElement).getPropertyValue("--cgl-k").trim()
      };
    })(),
    walls: document.querySelectorAll(`[${WALL}]`).length,
    hidden: document.querySelectorAll(`[${MARK}]`).length,
    tiles
  };
};

/* Each step is guarded: one exception must not stop the watchers from being
   installed, otherwise switches and the theme stop reacting. */
function boot() {
  try { run(); } catch (e) { window.__cglBootError = "run: " + e.message; }
  try { watch(); } catch (e) { window.__cglBootError = "watch: " + e.message; }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
