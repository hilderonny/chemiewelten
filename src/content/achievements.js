// Achievements: derived from the save only (lessons, stars, badges, level,
// discovered reactions and the elements derived from them).
// None depend on time, speed, days or streaks. Ids are stored in saves:
// never rename one. Rules live in `progression.js` (`gameStats`,
// `achievementProgress`, `newAchievements`).
import { reactions, chains, discoverableElements, KIND_NAMES } from './chem/index.js'
import { REACTION_KINDS } from './schema.js'

export const CATEGORIES = {
  milestone: { name: 'Meilensteine', sprite: 'ach-milestone' },
  perfect: { name: 'Perfektion', sprite: 'ach-perfect' },
  // discoveries in the free lab and in lab exercises (M3)
  explorer: { name: 'Entdecker', sprite: 'ach-explorer' },
}

// stat: key of `gameStats`; goal: number.
const kinds = REACTION_KINDS.filter((k) => reactions.some((r) => r.kind === k))
export const STATS = ['lessons', 'perfectLessons', 'areas', 'perfectAreas', 'level', 'reactions', 'elements',
  ...kinds.map((k) => `kind-${k}`), ...chains.map((c) => `chain-${c.id}`)]

// Unit shown in the progress text („23/50 Lektionen“).
export const STAT_UNITS = {
  lessons: 'Lektionen', perfectLessons: 'Lektionen mit 3 Sternen', areas: 'Abzeichen',
  perfectAreas: 'Gebiete mit 3 Sternen', level: 'Level', reactions: 'Reaktionen', elements: 'Elemente',
  ...Object.fromEntries(kinds.map((k) => [`kind-${k}`, `Reaktionen: ${KIND_NAMES[k]}`])),
  ...Object.fromEntries(chains.map((c) => [`chain-${c.id}`, `Reaktionen der Kette „${c.name}“`])),
}

// One achievement per reaction kind (all of that kind discovered); titles by kind.
const KIND_TITLES = {
  burning: 'Feuermeister', 'acid-base': 'Säure-Profi', precipitation: 'Flockenfänger', redox: 'Elektronen-Jongleur',
  decomposition: 'Zerlegungskünstler', dissolving: 'Lösungsfinder', indicator: 'Farbdetektiv', electrolysis: 'Stromforscher',
}
const count = (kind) => reactions.filter((r) => r.kind === kind).length

export const achievements = [
  { id: 'first-lesson', category: 'milestone', title: 'Erste Schritte', description: 'Schließe deine erste Lektion ab.', stat: 'lessons', goal: 1 },
  { id: 'lessons-10', category: 'milestone', title: 'Fleißig', description: 'Schließe 10 Lektionen ab.', stat: 'lessons', goal: 10 },
  { id: 'lessons-50', category: 'milestone', title: 'Wissensdurst', description: 'Schließe 50 Lektionen ab.', stat: 'lessons', goal: 50 },
  { id: 'lessons-100', category: 'milestone', title: 'Hundert!', description: 'Schließe 100 Lektionen ab.', stat: 'lessons', goal: 100 },
  { id: 'first-area', category: 'milestone', title: 'Gebiet erobert', description: 'Verdiene dein erstes Gebiets-Abzeichen.', stat: 'areas', goal: 1 },
  { id: 'areas-5', category: 'milestone', title: 'Abzeichen-Sammlung', description: 'Verdiene 5 Gebiets-Abzeichen.', stat: 'areas', goal: 5 },
  { id: 'level-5', category: 'milestone', title: 'Level 5', description: 'Erreiche Level 5.', stat: 'level', goal: 5 },
  { id: 'level-10', category: 'milestone', title: 'Level 10', description: 'Erreiche Level 10.', stat: 'level', goal: 10 },
  { id: 'perfect-10', category: 'perfect', title: 'Sternensammler', description: 'Schließe 10 Lektionen mit 3 Sternen ab.', stat: 'perfectLessons', goal: 10 },
  { id: 'perfect-area', category: 'perfect', title: 'Makellos', description: 'Hol in allen Lektionen eines Gebiets 3 Sterne.', stat: 'perfectAreas', goal: 1 },
  { id: 'reactions-1', category: 'explorer', title: 'Erstes Experiment', description: 'Entdecke deine erste Reaktion.', stat: 'reactions', goal: 1 },
  { id: 'reactions-10', category: 'explorer', title: 'Experimentierfreude', description: 'Entdecke 10 Reaktionen.', stat: 'reactions', goal: 10 },
  { id: 'reactions-25', category: 'explorer', title: 'Forschergeist', description: 'Entdecke 25 Reaktionen.', stat: 'reactions', goal: 25 },
  { id: 'reactions-all', category: 'explorer', title: 'Das volle Buch', description: 'Entdecke alle Reaktionen im Reaktionsbuch.', stat: 'reactions', goal: reactions.length },
  ...kinds.map((k) => ({ id: `kind-${k}`, category: 'explorer', title: KIND_TITLES[k], description: `Entdecke alle Reaktionen der Art „${KIND_NAMES[k]}“.`, stat: `kind-${k}`, goal: count(k) })),
  { id: 'elements-10', category: 'explorer', title: 'Elementesammler', description: 'Entdecke 10 Elemente.', stat: 'elements', goal: 10 },
  { id: 'elements-25', category: 'explorer', title: 'Periodensystem-Profi', description: 'Entdecke 25 Elemente.', stat: 'elements', goal: 25 },
  { id: 'elements-all', category: 'explorer', title: 'Alle gefunden', description: 'Entdecke alle Elemente, die im Spiel vorkommen.', stat: 'elements', goal: discoverableElements.length },
  ...chains.map((c) => ({ id: `chain-${c.id}`, category: 'explorer', title: c.name, description: `Entdecke alle Reaktionen der Kette „${c.name}“.`, stat: `chain-${c.id}`, goal: c.reactions.length })),
]

export const achievementById = (id) => achievements.find((a) => a.id === id)
