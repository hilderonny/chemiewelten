// Chemistry data (elements, substances, reactions, no-reaction hints) with lookups.
// Validated by the content checker; shapes in src/content/schema.js.
import elements from './elements.json'
import substances from './substances.json'
import reactions from './reactions.json'
import noReaction from './no-reaction.json'
import chains from './chains.json'

export { elements, substances, reactions, noReaction, chains }
export const chemData = { elements, substances, reactions, noReaction, chains }

const elementBySymbol = new Map(elements.map((e) => [e.symbol, e]))
const substanceById = new Map(substances.map((s) => [s.id, s]))
const reactionById = new Map(reactions.map((r) => [r.id, r]))

export const getElement = (symbol) => elementBySymbol.get(symbol)
export const getSubstance = (id) => substanceById.get(id)
export const getReaction = (id) => reactionById.get(id)
export const formulaOf = (id) => substanceById.get(id)?.formula
export const valenceOf = (symbol) => elementBySymbol.get(symbol)?.valence ?? 0
/** Elements the molecule builder can use (those with a valence). */
export const builderElements = elements.filter((e) => e.valence)

/** Elements that can be discovered in the game (they occur in a substance). */
export const discoverableElements = elements.filter((e) => e.discoverable)

// German labels.
export const KIND_NAMES = {
  burning: 'Verbrennung', 'acid-base': 'Säuren und Laugen', precipitation: 'Fällung', redox: 'Elektronen wandern (Redox)',
  decomposition: 'Zerlegung', dissolving: 'Lösen', indicator: 'Nachweise und Anzeiger', electrolysis: 'Elektrolyse',
}
export const CATEGORY_NAMES = {
  alkali: 'Alkalimetalle', 'alkaline-earth': 'Erdalkalimetalle', transition: 'Übergangsmetalle', 'post-transition': 'Andere Metalle',
  metalloid: 'Halbmetalle', nonmetal: 'Nichtmetalle', halogen: 'Halogene', 'noble-gas': 'Edelgase', lanthanide: 'Lanthanoide', actinide: 'Actinoide',
}
/** Palette key of each element category (light colours, dark text on top). */
export const CATEGORY_COLORS = {
  alkali: 'p', 'alkaline-earth': 'O', transition: 's', 'post-transition': '4', metalloid: 'l',
  nonmetal: 'Y', halogen: 'T', 'noble-gas': 'c', lanthanide: 'a', actinide: 'A',
}
export const STATE_NAMES = { solid: 'fest', liquid: 'flüssig', gas: 'gasförmig', unknown: 'unbekannt' }
