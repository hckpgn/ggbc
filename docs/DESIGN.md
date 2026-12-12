# Design handover

Design is not final. When it arrives, only `extension/theme.css` changes.

## Values to fill in

| Variable | Used for | Current |
|---|---|---|
| `--cgl-bg-top` | solid top edge, must match the OBS bar | `#05021A` |
| `--cgl-bg-base` | background below the gradient | `#140F2B` |
| `--cgl-bar-height` | height of the solid top edge | `6%` |
| `--cgl-bar-fade` | where the gradient ends | `40%` |
| `--cgl-bg-glow` | depth bottom right | `rgba(90,70,190,.35)` |
| `--cgl-pattern` | corner dot pattern | `assets/pattern.png` |
| `--cgl-pattern-opacity` | strength of the pattern | `.30` |
| `--cgl-accent` | accent colour | `#7C6CE0` |
| `--cgl-text` | text on dark | `#FFFFFF` |
| `--cgl-band-font-family` | edge label face | `GeoGuessr` |
| `--cgl-band-tracking` | edge label spacing | `.06em` |
| `--cgl-hud-blue` | game blue (frames, borders, bars) | `#5336C9` |
| `--cgl-hud-red` | game red | `#D46687` |

Default edge label size and opacity are set in the popup, not in CSS.

## Constraints

- `--cgl-bg-top` equals the OBS bar colour. A mismatch shows as a seam.
- Provide the pattern as a square PNG with transparency. It is placed in the
  corners, centre on the screen corner, one quarter visible.
- Two HUD colours only. Both are used by the game for camera frames, field
  borders, bars and damage layers. Pick values with enough separation so the
  two sides stay readable.
- Text minimum contrast against `--cgl-bg-base`: 4.5:1 for body size, 3:1 for
  the large edge label.
- Corner marks are optional. Add files to `assets/` and enable the commented
  block at the end of `theme.css`.

## After the swap

1. Reload the extension and the GeoGuessr tab.
2. Open the popup, press Debug, copy the report.
3. Check: `overlay on`, `label` uses the expected size and opacity, every
   `camera` line says `video paused=false`.
