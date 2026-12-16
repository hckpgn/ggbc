# Constraints that cost time

- `hide()` refuses elements with a `<video>`, a camera wrapper or a button.
  Cameras are hidden on purpose by `hideCams()`, which sets visibility on the
  whole grid cell, and `repairCameras()` skips those cells.
- A reloaded extension keeps the old content script in open tabs. Two scripts
  then fight over the same DOM node. Always reload the tab, and keep the
  `data-cgl-stage` stamp so a stale node gets replaced.
- `!important` does not survive someone writing `el.style.opacity = x`; that
  clears the priority. Restore the value with a MutationObserver instead.
- GeoGuessr colours the HUD from two CSS variables,
  `--ds-color-blue-50` and `--ds-color-red-50`. Override those, never individual
  elements.
- The game ships its own font family `GeoGuessr` (400/700/900 plus italics).
  Labels in the HUD are italic 900. No need to bundle it on geoguessr.com.
- Reduced motion is a system setting. If character animation stops, check
  `matchMedia('(prefers-reduced-motion: reduce)')` before blaming the skin.
- Read sizes and colours from screenshots pixel by pixel instead of guessing.
