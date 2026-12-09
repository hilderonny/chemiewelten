// Biome tilesets by id. Every id in BIOMES (content/schema.js) needs one here.
import tech from './tech.js'

// `tech` is a placeholder from Lernwelten until the biome `lab` is drawn (plan M1b).
export const biomes = { tech }

/** All sprites of a biome (for the registry and the tests). */
export function biomeSprites(b) {
  const t = b.tiles
  return [...t.ground, t.path, t.water, ...t.decorations, t.landmark, t.node.open, t.node.done, t.node.locked]
}
