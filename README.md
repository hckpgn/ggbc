# CGL Broadcast Skin

Browser extension for Collegiate Geo League GeoGuessr party streams.
Base template. Design (colours, background, shapes) is not final and lives in
`extension/theme.css` as placeholders.

## Load

1. `chrome://extensions` or `brave://extensions`, developer mode on.
2. Load unpacked, choose `extension/`.
3. Reload the GeoGuessr tab.

## Structure

```
extension/manifest.json   MV3, injects theme.css then skin.js
extension/theme.css       all design values as CSS variables
extension/skin.js         layers, edge label, camera guard, diagnostics
extension/popup.html/js   UI and debug report
extension/assets/         dot pattern
extension/icons/          extension icons
docs/DESIGN.md            values to replace when the design lands
docs/LESSONS.md           constraints that matter
```

## Rules

- Never hide an element containing a `<video>`. Cameras freeze otherwise.
- Test with a freshly loaded tab. A reloaded extension keeps the old script.
- Top edge colour must equal the OBS bar colour, or the stream shows a seam.
- Design changes go into `theme.css` only. `skin.js` contains no colours.
