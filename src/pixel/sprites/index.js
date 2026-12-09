// Registry of every sprite (icons, badges, lab sprites, atoms, biome tiles) by id.
import { icons, achievementIcons, achievementIconsGrey } from './icons.js'
import { biomes, biomeSprites } from '../biomes/index.js'
import { badgeSprites } from './badges.js'
import { areaIcons } from './area-icons.js'
import { labSprites } from './lab.js'
import { atomSprites } from './atoms.js'

export const allSprites = [...icons, ...achievementIcons, ...achievementIconsGrey, ...badgeSprites, ...areaIcons, ...labSprites, ...atomSprites, ...Object.values(biomes).flatMap(biomeSprites)]
const byId = new Map(allSprites.map((s) => [s.id, s]))

export function getSprite(id) {
  return byId.get(id)
}
