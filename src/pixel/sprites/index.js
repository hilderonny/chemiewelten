// Registry of every sprite (icons, badges, biome tiles) by id.
import { icons, achievementIcons, achievementIconsGrey } from './icons.js'
import { biomes, biomeSprites } from '../biomes/index.js'
import { badgeSprites } from './badges.js'
import { areaIcons } from './area-icons.js'

export const allSprites = [...icons, ...achievementIcons, ...achievementIconsGrey, ...badgeSprites, ...areaIcons, ...Object.values(biomes).flatMap(biomeSprites)]
const byId = new Map(allSprites.map((s) => [s.id, s]))

export function getSprite(id) {
  return byId.get(id)
}
