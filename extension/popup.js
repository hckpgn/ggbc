const $ = id => document.getElementById(id);
const on = $("on");
const headOn = $("headOn");
const headText = $("headText");
const headGear = $("headGear");
const headPanel = $("headPanel");
const headRow = $("headRow");
const themeSel = $("theme");
const dbgToggle = $("dbgToggle");
const dbgWrap = $("dbgWrap");
const debugBox = $("debug");
const copyDebug = $("copyDebug");

const DEFAULTS = {
  enabled: true,
  theme: "cgl",
  headOn: false,
  headText: ""
};

const num = (v, lo, hi, fallback) => Math.max(lo, Math.min(hi, Number(v) || fallback));

/* Set only after the stored values are loaded, so the first paint never
   writes defaults over them. Declared before anything that touches it. */
let ready = false;

/* Themes come from themes/index.json, so adding a theme needs no code change. */
fetch(chrome.runtime.getURL("themes/index.json"))
  .then(r => r.json())
  .then(list => {
    themeSel.innerHTML = "";
    list.forEach(t => {
      const o = document.createElement("option");
      o.value = t.id;
      o.textContent = t.name || t.id;
      themeSel.appendChild(o);
    });
    chrome.storage.local.get({ theme: "cgl" }, v => {
      const want = v.theme || "cgl";
      if ([...themeSel.options].some(o => o.value === want)) themeSel.value = want;
      else themeSel.value = themeSel.options[0].value;
    });
  })
  .catch(() => { themeSel.innerHTML = "<option value='cgl'>CGL Blue</option>"; });

chrome.storage.local.get(DEFAULTS, v => {
  on.checked = !!v.enabled;
  themeSel.value = v.theme || "cgl";
  headOn.checked = !!v.headOn;
  headText.value = v.headText || "";
  ready = true;                       /* from here on, changes are saved */
});

let saveT = null;
function save() {
  if (!ready) return;
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    chrome.storage.local.set({
      enabled: on.checked,
      theme: themeSel.value || "cgl",
      headOn: headOn.checked,
      headText: headText.value.trim()
    });
  }, 250);
}

[on, headOn, themeSel].forEach(el => el.addEventListener("change", save));
headText.addEventListener("input", save);

headGear.addEventListener("click", e => {
  e.preventDefault();
  e.stopPropagation();
  const open = headPanel.classList.toggle("open");
  headGear.classList.toggle("on", open);
});
headRow.querySelector("span").addEventListener("click", () => {
  headOn.checked = !headOn.checked;
  save();
});

/* ---------- debug ---------- */

function line(label, value) {
  return label.padEnd(9) + value + "\n";
}

async function check() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url || !/geoguessr\.com/.test(tab.url)) {
    debugBox.textContent = "no geoguessr tab";
    return;
  }
  try {
    const [res] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => (typeof window.__cglDebug === "function" ? window.__cglDebug() : null)
    });
    const d = res && res.result;
    if (!d) { debugBox.textContent = "skin not loaded in this tab"; return; }

    let out = "";
    out += line("path", d.url);
    out += line("version", "script " + d.version + " / addon " + chrome.runtime.getManifest().version +
      (d.scripts > 1 ? "  WARNING: " + d.scripts + "x loaded, reload the tab" : ""));
    out += line("overlay", d.layer ? "on" : "off") .replace("\n", "  ") 
      + "game " + (d.game ? "detected" : "not detected") + "\n";
    out += line("theme", d.theme);
    out += line("motion", d.motion + " / tab " + d.visibility);
    out += line("header", d.stage
      ? (d.stage.shown ? "\"" + d.stage.title + "\"" : "no title") + " | scale " + d.stage.scale +
        " | logo " + d.stage.logo
      : "none");
    if (d.tiles.length) {
      d.tiles.forEach(t => {
        if (t.off) { out += line("camera " + t.n, t.size + " hidden"); return; }
        out += line("camera " + t.n, t.size + " " + (t.video
          ? "video paused=" + t.video.paused + " ready=" + t.video.ready + " width=" + t.video.width +
            " stream=" + t.video.stream
          : "NO VIDEO (canvas " + t.canvas + ", img " + t.img + ")") +
          (t.problems.length ? "  PROBLEM " + t.problems.join(", ") : ""));
      });
    } else {
      out += line("camera", "no tile found");
    }
    debugBox.textContent = out.replace(/\n+$/, "");
  } catch (e) {
    debugBox.textContent = "check failed: " + e.message;
  }
}

dbgToggle.addEventListener("click", () => {
  const open = dbgWrap.classList.toggle("open");
  if (open) check();
});

copyDebug.addEventListener("click", async () => {
  const text = debugBox.textContent || "";
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  copyDebug.classList.add("done");
  setTimeout(() => copyDebug.classList.remove("done"), 1200);
});

$("ver").textContent = chrome.runtime.getManifest().version;

/* ---------- update hint ---------- */

/* One fetch to the manifest on the main branch. Quiet: no badge, no alert, no
   error text when offline or rate limited. Cached for six hours. */
const UPDATE_URL = "https://raw.githubusercontent.com/hckpgn/ggbc/main/extension/manifest.json";
const UPDATE_EVERY = 6 * 3600 * 1000;

function isNewer(a, b) {
  const pa = String(a).split(".").map(Number), pb = String(b).split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d > 0;
  }
  return false;
}

function showNewer(latest) {
  if ($("verNew") || !isNewer(latest, chrome.runtime.getManifest().version)) return;
  const s = document.createElement("span");
  s.id = "verNew";
  s.textContent = "\u2192 " + latest;
  s.title = "Version " + latest + " is on GitHub";
  $("ver").parentElement.appendChild(s);
}

async function checkUpdate() {
  chrome.storage.local.get({ updAt: 0, updLatest: "" }, async c => {
    if (Date.now() - c.updAt < UPDATE_EVERY) { if (c.updLatest) showNewer(c.updLatest); return; }
    try {
      const res = await fetch(UPDATE_URL, { cache: "no-store" });
      if (!res.ok) return;
      const j = await res.json();
      const latest = String(j.version || "").trim();
      if (!latest) return;
      chrome.storage.local.set({ updAt: Date.now(), updLatest: latest });
      showNewer(latest);
    } catch (e) { /* offline: stay quiet */ }
  });
}
checkUpdate();
