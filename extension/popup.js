const $ = id => document.getElementById(id);
const on = $("on");
const bandOn = $("bandOn");
const bandA = $("bandA");
const bandB = $("bandB");
const bandEvery = $("bandEvery");
const bandSize = $("bandSize");
const bandOpacity = $("bandOpacity");
const bandOpRange = $("bandOpRange");
const bandGear = $("bandGear");
const bandPanel = $("bandPanel");
const bandRow = $("bandRow");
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
  bandOn: false,
  bandA: "",
  bandB: "",
  bandEvery: 6,
  bandSize: 42,
  bandOpacity: 100,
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
  bandOn.checked = !!v.bandOn;
  bandA.value = v.bandA || "";
  bandB.value = v.bandB || "";
  bandEvery.value = num(v.bandEvery, 2, 120, 6);
  bandSize.value = num(v.bandSize, 14, 160, 42);
  bandOpacity.value = num(v.bandOpacity, 5, 100, 100);
  bandOpRange.value = bandOpacity.value;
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
      bandOn: bandOn.checked,
      bandA: bandA.value.trim(),
      bandB: bandB.value.trim(),
      bandEvery: num(bandEvery.value, 2, 120, 6),
      bandSize: num(bandSize.value, 14, 160, 42),
      bandOpacity: num(bandOpacity.value, 5, 100, 100),
      headOn: headOn.checked,
      headText: headText.value.trim()
    });
  }, 250);
}

[on, bandOn, headOn, themeSel].forEach(el => el.addEventListener("change", save));
headText.addEventListener("input", save);
themeSel.addEventListener("change", save);
[bandA, bandB, bandEvery, bandSize].forEach(el => el.addEventListener("input", save));

bandOpRange.addEventListener("input", () => { bandOpacity.value = bandOpRange.value; save(); });
bandOpacity.addEventListener("input", () => { bandOpRange.value = bandOpacity.value; save(); });

bandGear.addEventListener("click", e => {
  e.preventDefault();
  e.stopPropagation();
  const open = bandPanel.classList.toggle("open");
  bandGear.classList.toggle("on", open);
});
bandRow.querySelector("span").addEventListener("click", () => {
  bandOn.checked = !bandOn.checked;
  save();
});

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
    out += line("label", d.band
      ? d.band.text + " | " + d.band.size + " | opacity " + d.band.opacity + "% | stamp " + d.band.stamp
      : "none");
    out += line("header", d.stage
      ? (d.stage.shown ? "\"" + d.stage.title + "\"" : "no title") + " | scale " + d.stage.scale
      : "none");
    if (d.tiles.length) {
      d.tiles.forEach(t => {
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
