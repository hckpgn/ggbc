# Themes

One extension, many looks. A theme is a CSS file with variables only.
`extension/theme.css` holds the structure and never changes between themes.

## How it works

1. `theme.css` is injected as a content-script stylesheet: layout, corners,
   stage, header, all driven by variables.
2. `skin.js` reads the selected theme id from storage and injects
   `themes/<id>.css` into the page.
3. The popup lists whatever is in `themes/index.json`.

## Add a theme

1. Copy `themes/neutral.css` to `themes/<id>.css`.
2. Set the values. Keep every variable, even the ones you do not change.
3. Add an entry to `themes/index.json`:

```json
[
  { "id": "cgl",     "name": "CGL Blue" },
  { "id": "neutral", "name": "Neutral" },
  { "id": "mytheme", "name": "My Theme" }
]
```

4. Reload the extension, reopen the popup, pick the theme.

No JavaScript change is needed. `manifest.json` already exposes
`themes/*.css`, `themes/*.json` and `assets/*` to the page.

## Variables

| Variable | Meaning |
|---|---|
| `--cgl-bg-top` | solid top edge, must match the OBS bar |
| `--cgl-bg-base` | background below the gradient |
| `--cgl-bar-height` | height of the solid top edge |
| `--cgl-bar-fade` | where the gradient finishes |
| `--cgl-bg-glow` | soft depth bottom right |
| `--cgl-accent`, `--cgl-accent-soft` | accent colour |
| `--cgl-text` | text colour |
| `--cgl-hud-blue`, `--cgl-hud-red` | game HUD tokens, see note in the theme file |
| `--cgl-frame-w`, `--cgl-head-h`, `--cgl-band-h`, `--cgl-foot-h` | stage grid in design pixels |
| `--cgl-rail-inset`, `--cgl-rail-gap` | margins and gap of the guess rails |
| `--cgl-card-w/h/top/inset`, `--cgl-card-l/r`, `--cgl-card-shadow` | header logos |
| `--cgl-title-size/tracking/color/shadow` | header title |
| `--cgl-z-layer`, `--cgl-z-stage` | stacking |

## Theme-specific assets

Header logos take a value of `builtin` (the league mark embedded in
`art.js`), a file name from `extension/assets/`, or `none` for no logo on that
side. Example: `--cgl-card-r: builtin;`. Prefer `builtin`: it needs no path and
no extension URL, the same way the HSMW build does it.
