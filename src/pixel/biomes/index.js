// Biome tilesets by id. Every id in BIOMES (content/schema.js) needs one here.
import lab from './lab.js'

export const biomes = { lab }

/** All sprites of a biome (for the registry and the tests). */
export function biomeSprites(b) {
  const t = b.tiles
  return [...t.ground, t.path, t.water, ...t.decorations, t.landmark, t.node.open, t.node.done, t.node.locked]
}
