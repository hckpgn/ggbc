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
| `--cgl-accent` | accent colour | `#FFFFFF` |
| `--cgl-text` | text on dark | `#FFFFFF` |
| `--cgl-hud-blue` | game blue (frames, borders, bars) | open |
| `--cgl-hud-red` | game red | open |

Current values are matched to the CGL mark, which is black and white only.
The HUD override block in `theme.css` is commented out: one colour per side has
to come from the final design, two identical values would make both teams look
the same. Enable the block and fill both tokens when the colours are known.

## Stage

Taken over from the HSMW build. The game root is laid out at 1920 design pixels
and scaled to the window, so the zones hold their place at any size.

| Variable | Current |
|---|---|
| `--cgl-frame-w` | `1920px` |
| `--cgl-head-h` | `400px` |
| `--cgl-band-h` | `85px` |
| `--cgl-foot-h` | `24px` |
| `--cgl-rail-inset`, `--cgl-rail-gap` | `26px`, `24px` |
| `--cgl-card-w/h/top/inset` | `180px`, `186px`, `34px`, `26px` |
| `--cgl-title-size` | `42px` |
| `--cgl-card-l` | `none` |
| `--cgl-card-r` | `builtin` (mark from `art.js`) |

The header title is typed in the popup, it is not read from the sheet. Player
characters are hidden inside their tile, and the tile loses its background,
border and shadow, so only the nickname stays on screen. The corner logo
steps aside while the game shows its damage number, which is drawn across the
same band. The rails are only sized while no one has locked in, so the game
keeps its own big view after a guess.

## Constraints

- `--cgl-bg-top` equals the OBS bar colour. A mismatch shows as a seam.
- Two HUD colours only. Both are used by the game for camera frames, field
  borders, bars and damage layers. Pick values with enough separation so the
  two sides stay readable.
- Text minimum contrast against `--cgl-bg-base`: 4.5:1 for body size, 3:1 for
  the header title.
- Corner marks are optional. Add files to `assets/` and enable the commented
  block at the end of `theme.css`.

## After the swap

1. Reload the extension and the GeoGuessr tab.
2. Open the popup, press Debug, copy the report.
3. Check: `overlay on`, `label` uses the expected size and opacity, every
   `camera` line says `video paused=false`.
