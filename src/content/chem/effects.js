// German sentences for reaction effects (aria-live summary under the lab stage).
import { COLOR_NAMES } from '../../pixel/palette.js'

const SENTENCES = {
  bubbles: 'Es sprudelt.', flame: 'Eine Flamme lodert.', glow: 'Es glüht hell.', smoke: 'Rauch steigt auf.',
  warm: 'Das Glas wird warm.', cold: 'Das Glas wird kalt.', spark: 'Es sprüht Funken.',
}

/** One sentence per effect, e.g. ["Es sprudelt.", "Die Farbe wird blau."]. */
export function effectSentences(effects) {
  return effects.map((e) => {
    const [name, key] = e.split(':')
    if (name === 'color') return `Die Farbe wird ${COLOR_NAMES[key]}.`
    if (name === 'precipitate') return `Ein Feststoff fällt aus (${COLOR_NAMES[key]}).`
    return SENTENCES[name]
  })
}
