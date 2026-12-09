// One atom sprite per builder element (`atom-<symbol>`), a palette swap of the
// atom template with the element's colours from elements.json (like skin tones).
import { recolor } from '../schema.js'
import { atom } from './lab.js'
import elements from '../../content/chem/elements.json'

export const atomSprites = elements.filter((e) => e.valence)
  .map((e) => recolor(atom, { B: e.color, b: e.shade }, `atom-${e.symbol.toLowerCase()}`))
