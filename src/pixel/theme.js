// Area theme (palette keys + biome) → CSS custom properties.
import { hex } from './palette.js'
import { biomes } from './biomes/index.js'

export function themeStyle(theme) {
  return {
    '--primary': hex(theme.primary),
    '--accent': hex(theme.accent),
    '--bg': hex(biomes[theme.biome].background),
  }
}
