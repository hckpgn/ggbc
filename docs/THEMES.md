# Themes

One extension, many looks. A theme is a CSS file with variables only.
`extension/theme.css` holds the structure and never changes between themes.

## How it works

1. `theme.css` is injected as a content-script stylesheet: layout, corners,
   edge label, all driven by variables.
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
| `--cgl-pattern` | image for the corners |
| `--cgl-pattern-size` | diameter of the corner disc |
| `--cgl-pattern-opacity` | strength of the pattern |
| `--cgl-pattern-speed`, `--cgl-pattern-speed-alt` | rotation time per corner |
| `--cgl-accent`, `--cgl-accent-soft` | accent colour |
| `--cgl-text` | text colour |
| `--cgl-band-*` | edge label font, tracking, colour |
| `--cgl-hud-blue`, `--cgl-hud-red` | game HUD tokens, see note in the theme file |
| `--cgl-z-layer`, `--cgl-z-band` | stacking |

## Theme-specific assets

Paths in a theme file resolve relative to that file, so a theme can carry its
own pattern:

```
themes/blue.css       --cgl-pattern: url("../assets/pattern.png");
themes/blue/dots.png  --cgl-pattern: url("blue/dots.png");
```

Both are inside `themes/`, which is already whitelisted.

## Checking a theme

Open the popup, press Debug, copy the report. First lines show `theme <id>`,
`overlay on` and the label size and opacity. Then look at the frame: the top
edge has to sit flush against the OBS bar.
