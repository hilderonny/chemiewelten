// Content schemas shared by the app (runtime validation) and the
// content checker (npm run validate).
import { z } from 'zod'
import { PRIMARY_KEYS, ACCENT_KEYS } from '../pixel/palette.js'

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

export const Exercise = z.discriminatedUnion('type', [
  ChoiceExercise, MultiExercise, TrueFalseExercise, GapExercise,
  OrderExercise, MatchExercise, InputExercise,
])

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
// `tech` is a placeholder taken over from Lernwelten until the biome `lab` is drawn (plan M1b).
export const BIOMES = ['tech']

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
