// Content schemas shared by the app (runtime validation) and the
// content checker (npm run validate).
import { z } from 'zod'
import { PRIMARY_KEYS, ACCENT_KEYS, PALETTE_KEYS } from '../pixel/palette.js'

const base = {
  id: z.string().describe('Unique id within the lesson, e.g. "e1"'),
  explanation: z.string().describe('Short explanation shown after answering'),
  code: z.string().optional().describe('Code snippet shown as a code block below the prompt'),
  format: z.enum(['text', 'code']).optional().describe('"code" renders answer elements (options, gap text and chips, order and match items) in monospace; default "text"'),
}

export const ChoiceExercise = z.object({
  ...base,
  type: z.literal('choice'),
  prompt: z.string(),
  options: z.array(z.string()).min(2).max(5),
  answer: z.number().int().describe('Index of the correct option'),
})

export const MultiExercise = z.object({
  ...base,
  type: z.literal('multi'),
  prompt: z.string(),
  options: z.array(z.string()).min(3).max(6),
  answers: z.array(z.number().int()).min(1).describe('Indices of all correct options'),
})

export const TrueFalseExercise = z.object({
  ...base,
  type: z.literal('truefalse'),
  statement: z.string(),
  answer: z.boolean(),
})

export const GapExercise = z.object({
  ...base,
  type: z.literal('gap'),
  prompt: z.string(),
  text: z.string().describe('Text with one or more "___" placeholders'),
  answers: z.array(z.string()).min(1).describe('Correct word per placeholder, in order'),
  distractors: z.array(z.string()).describe('Wrong words added to the word bank'),
  anyOrder: z.boolean().optional().describe('true: the answers are interchangeable (e.g. joined by „und“), any order counts'),
})

export const OrderExercise = z.object({
  ...base,
  type: z.literal('order'),
  prompt: z.string(),
  items: z.array(z.string()).min(3).max(7).describe('Items in the CORRECT order'),
})

export const MatchExercise = z.object({
  ...base,
  type: z.literal('match'),
  prompt: z.string(),
  pairs: z.array(z.object({ left: z.string(), right: z.string() })).min(3).max(5),
})

export const InputExercise = z.object({
  ...base,
  type: z.literal('input'),
  prompt: z.string(),
  answers: z.array(z.string()).min(1).describe('Accepted answers (case-insensitive)'),
})

// ---------- interactive exercises (lab) ----------

// Controls a coach step can point at, and the events that end a step.
export const TOOL_IDS = ['tray', 'stage', 'bond', 'shelf', 'beaker', 'heat', 'stir', 'catalyst', 'light', 'current', 'coef', 'check']
export const COACH_EVENTS = ['tap', 'atom-placed', 'bond-changed', 'added', 'heat-on', 'stirred', 'catalyst-added', 'light-on', 'current-on', 'reaction', 'coef-changed']
export const LAB_TOOLS = ['heat', 'stir', 'catalyst', 'light', 'current']

export const CoachStep = z.object({
  target: z.enum(TOOL_IDS).describe('Control to highlight'),
  text: z.string().describe('Short instruction (German, du), at most two sentences'),
  until: z.enum(COACH_EVENTS).describe('Event that ends the step; "tap" shows a „Weiter“ button'),
})
const interactive = {
  coach: z.array(CoachStep).min(1).max(5).optional().describe('Guided steps; a coached exercise costs no hearts'),
  hint: z.string().optional().describe('Short help shown by the „?“ button when there is no coach'),
}

export const BuildExercise = z.object({
  ...base,
  ...interactive,
  type: z.literal('build'),
  prompt: z.string(),
  elements: z.array(z.string()).min(1).max(6).describe('Element symbols in the tray (builder elements only)'),
  target: z.union([
    z.object({ formula: z.string() }).strict(),
    z.object({ substance: z.string() }).strict(),
  ]).describe('{ formula }: any molecule with this formula; { substance }: exactly that molecule'),
  accept: z.array(z.string()).optional().describe('Substance ids whose molecules count as right (limits a formula target to these isomers)'),
})

export const LabExercise = z.object({
  ...base,
  ...interactive,
  type: z.literal('lab'),
  prompt: z.string(),
  shelf: z.array(z.string()).min(1).max(8).describe('Substance ids on the shelf'),
  tools: z.array(z.enum(LAB_TOOLS)).describe('Lab tools offered besides shelf and beaker'),
  goal: z.union([
    z.object({ reaction: z.array(z.string()).min(1) }).strict(),
    z.object({ question: z.object({ options: z.array(z.string()).min(2).max(4), answer: z.number().int() }) }).strict(),
  ]).describe('{ reaction: [ids] }: one of them must happen; { question }: experiment, then answer'),
})

export const BalanceExercise = z.object({
  ...base,
  ...interactive,
  type: z.literal('balance'),
  prompt: z.string(),
  reaction: z.string().describe('Reaction id with an equation'),
})

export const Exercise = z.discriminatedUnion('type', [
  ChoiceExercise, MultiExercise, TrueFalseExercise, GapExercise,
  OrderExercise, MatchExercise, InputExercise,
  BuildExercise, LabExercise, BalanceExercise,
])

export const INTERACTIVE_TYPES = ['build', 'lab', 'balance']

/** Tools an exercise uses; each must be introduced by a coach step first (tutorial guard). */
export function toolsOf(ex) {
  if (ex.type === 'build') return ['tray', 'stage', 'bond', 'check']
  if (ex.type === 'lab') return ['shelf', 'beaker', ...ex.tools, 'check']
  if (ex.type === 'balance') return ['coef', 'check']
  return []
}

export const EXERCISE_TYPES = Exercise.options.map((o) => o.shape.type.value)

// Teaching card shown between exercises; not graded, no hearts, no XP.
export const LearnStep = z.object({
  id: z.string().describe('Unique id within the lesson, e.g. "l1"'),
  type: z.literal('learn'),
  title: z.string().optional().describe('Short heading of the card'),
  text: z.string().describe('Teaching text. A blank line starts a new paragraph; `backticks` mark inline code'),
  code: z.string().optional().describe('Example code shown as a code block below the text'),
  tip: z.string().optional().describe('"Merke" box: the one key fact of this card'),
})

// A lesson is a sequence of learn cards and exercises.
export const Step = z.discriminatedUnion('type', [LearnStep, ...Exercise.options])

export const isExercise = (step) => step.type !== 'learn'
export const exercisesOf = (lesson) => lesson.steps.filter(isExercise)

export const Audience = z.object({
  minAge: z.number().int(),
  maxAge: z.number().int(),
}).describe('Recommended age range; informational only, never a lock')

export const Lesson = z.object({
  id: z.string(),
  title: z.string(),
  intro: z.string().describe('One sentence on the start screen: what you will learn'),
  audience: Audience.optional(),
  steps: z.array(Step).min(5).describe('Learn cards and exercises in play order; starts with a learn card'),
})

// Map tilesets (src/pixel/biomes/<id>.js). New biome → tileset first, then add it here.
export const BIOMES = ['lab']

export const Theme = z.object({
  primary: z.enum(PRIMARY_KEYS).describe('Palette key; buttons with white text'),
  accent: z.enum(ACCENT_KEYS).describe('Palette key; bars and highlights with dark text'),
  biome: z.enum(BIOMES).describe('Map tileset; also sets the page background'),
  icon: z.string().describe('Emoji'),
})

// src/content/areas.json: the game's default theme and the area ids in display order.
export const AreaIndex = z.object({
  theme: Theme,
  areas: z.array(z.string()).describe('Area ids in display order'),
})

// An area is one learning path (e.g. "Laborführerschein").
export const Area = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  audience: Audience,
  theme: Theme.partial().optional().describe('Overrides the default theme (areas.json) field by field'),
  badgeIcon: z.string().optional().describe('Sprite id of the 16×16 badge symbol; default: biome landmark'),
  unlock: z.object({
    minLevel: z.number().int().optional(),
    after: z.array(z.string()).optional().describe('Ids of areas that must be done first'),
  }).default({}),
  lessons: z.array(z.string()).describe('Lesson ids in path order (only lessons whose file exists)'),
})

// Curriculum of an area (outline.json). Not loaded by the app at runtime,
// only by the content checker, the generator and the dev review page.
export const Outline = z.object({
  areaId: z.string(),
  lessons: z.array(z.object({
    id: z.string(),
    title: z.string(),
    topic: z.string().describe('One sentence: what the lesson covers'),
    goals: z.array(z.string()).min(1).describe('Checkable "Du kannst …" statements'),
  })).min(1),
})

// ---------- chemistry data (src/content/chem/) ----------

export const ELEMENT_CATEGORIES = ['alkali', 'alkaline-earth', 'transition', 'post-transition', 'metalloid', 'nonmetal', 'halogen', 'noble-gas', 'lanthanide', 'actinide']
export const REACTION_KINDS = ['burning', 'acid-base', 'precipitation', 'redox', 'decomposition', 'dissolving', 'indicator', 'electrolysis']
export const EFFECTS = ['bubbles', 'flame', 'glow', 'smoke', 'warm', 'cold', 'spark']
const paletteKey = z.enum(PALETTE_KEYS)

export const Element = z.object({
  number: z.number().int().min(1).max(118),
  symbol: z.string().regex(/^[A-Z][a-z]?$/),
  name: z.string().describe('German name'),
  group: z.number().int().min(1).max(18).nullable().describe('null for lanthanides and actinides'),
  period: z.number().int().min(1).max(7),
  category: z.enum(ELEMENT_CATEGORIES),
  state: z.enum(['solid', 'liquid', 'gas', 'unknown']).describe('At room temperature'),
  valence: z.number().int().min(1).max(4).optional().describe('Builder elements only: bonds the atom makes'),
  color: paletteKey.optional().describe('Builder elements: atom body colour'),
  shade: paletteKey.optional().describe('Builder elements: atom shade colour'),
  fact: z.string().optional().describe('One German sentence for children; required when discoverable'),
  discoverable: z.boolean().describe('True iff the element occurs in a substance'),
}).strict()

export const Molecule = z.object({
  atoms: z.array(z.string()).min(1).max(12),
  bonds: z.array(z.tuple([z.number().int(), z.number().int(), z.number().int().min(1).max(3)])),
}).strict()

export const Substance = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  formula: z.string().optional().describe('ASCII formula, e.g. "Ca(OH)2"; omitted for mixtures (e.g. red cabbage juice)'),
  state: z.enum(['solid', 'liquid', 'gas', 'solution']),
  look: z.object({ kind: z.enum(['bottle', 'powder', 'lump', 'gas', 'metal']), color: paletteKey }).strict(),
  molecule: Molecule.optional().describe('Covalent molecules only (builder)'),
  danger: z.string().optional().describe('German sentence: only ever used virtually'),
}).strict()

const Effect = z.string().refine((e) => EFFECTS.includes(e) || /^(color|precipitate):[^:]$/.test(e) && PALETTE_KEYS.includes(e.split(':')[1]),
  { message: 'effect must be one of ' + EFFECTS.join(', ') + ', color:<key> or precipitate:<key>' })
const Side = z.array(z.tuple([z.number().int().min(1), z.string()])).min(1)

export const Reaction = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  kind: z.enum(REACTION_KINDS),
  name: z.string(),
  reactants: z.array(z.string()).min(1).max(3),
  conditions: z.object({
    heat: z.enum(['low', 'high']).optional(),
    stir: z.literal(true).optional(),
    catalyst: z.string().optional().describe('Substance id'),
    light: z.literal(true).optional(),
    current: z.literal(true).optional(),
  }).strict(),
  products: z.array(z.string()).min(1),
  equation: z.object({ left: Side, right: Side }).optional().describe('Required unless kind is dissolving or indicator'),
  effects: z.array(Effect),
  text: z.string().describe('Explanation (German)'),
  hint: z.string().describe('Riddle shown in the reaction book before discovery'),
}).strict()

export const NoReaction = z.object({
  when: z.object({
    anyOf: z.array(z.string()).optional(),
    elementCategory: z.enum(ELEMENT_CATEGORIES).optional(),
    missing: z.enum(['heat', 'stir', 'catalyst', 'light', 'current']).optional(),
  }).strict(),
  text: z.string(),
}).strict()

// chains.json: reaction chains where each step uses a product of an earlier one (free lab, achievements).
export const Chain = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  reactions: z.array(z.string()).min(2),
}).strict()
