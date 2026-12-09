// Chemistry data (elements, substances, reactions, no-reaction hints) with lookups.
// Validated by the content checker; shapes in src/content/schema.js.
import elements from './elements.json'
import substances from './substances.json'
import reactions from './reactions.json'
import noReaction from './no-reaction.json'

export { elements, substances, reactions, noReaction }
export const chemData = { elements, substances, reactions, noReaction }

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
