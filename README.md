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
extension/theme.css       structure only, driven by variables
extension/themes/         one CSS file per look, plus index.json
extension/art.js          league mark as data URI
extension/skin.js         layers, theme loading, stage, header
extension/popup.html/js   UI, theme picker, debug report
extension/assets/         files a theme may reference
extension/icons/          extension icons
docs/THEMES.md            how to add and swap themes
docs/DESIGN.md            values of the CGL theme
docs/LESSONS.md           constraints that matter
```

## Themes

One extension, many looks: `extension/themes/<id>.css` holds only variables,
`theme.css` holds the structure. Add a file, list it in `themes/index.json`,
pick it in the popup. See `docs/THEMES.md`.

## Rules

- Camera characters and the page's friend list are hidden on purpose; nicknames
  and the game's own damage number stay.
- Test with a freshly loaded tab. A reloaded extension keeps the old script.
- Top edge colour must equal the OBS bar colour, or the stream shows a seam.
- Design changes go into `theme.css` only. `skin.js` contains no colours.
