// Exposes the palette and UI tokens as CSS custom properties, so style.css
// has no colour values of its own: --c-<key> per colour, --<token> per UI token.
import { palette, ui } from './palette.js'

export function applyPaletteVars(el) {
  for (const [k, c] of Object.entries(palette)) el.style.setProperty(`--c-${k}`, c)
  for (const [name, k] of Object.entries(ui)) el.style.setProperty(`--${name.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}`, palette[k])
}
