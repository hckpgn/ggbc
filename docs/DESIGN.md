# Design handover

The values below belong to the CGL theme, `extension/themes/cgl.css`. A new look
is a new theme file, not a change to the extension.

## Values to fill in

| Variable | Used for | Current |
|---|---|---|
| `--cgl-bg-top` | solid top edge, must match the OBS bar | `#000000` |
| `--cgl-bg-base` | background below the gradient | `#0B0B0C` |
| `--cgl-bar-height` | height of the solid top edge | `6%` |
| `--cgl-bar-fade` | where the gradient ends | `40%` |
| `--cgl-bg-glow` | depth bottom right | `rgba(255,255,255,.05)` |
| `--cgl-pattern` | corner dot pattern | `assets/pattern.png` |
| `--cgl-pattern-opacity` | strength of the pattern | `.22` |
| `--cgl-accent` | accent colour | `#FFFFFF` |
| `--cgl-text` | text on dark | `#FFFFFF` |
| `--cgl-band-font-family` | edge label face | `GeoGuessr` |
| `--cgl-band-tracking` | edge label spacing | `.06em` |
| `--cgl-hud-blue` | game blue (frames, borders, bars) | open |
| `--cgl-hud-red` | game red | open |

Current values are matched to the CGL mark, which is black and white only.
The HUD override block in `theme.css` is commented out: one colour per side has
to come from the final design, two identical values would make both teams look
the same. Enable the block and fill both tokens when the colours are known.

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
