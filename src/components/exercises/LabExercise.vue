<!-- Lab bench exercise: substances from the shelf go into the beaker (tap the
     substance, then the beaker – or drag it there), tools set the conditions.
     After every action the reaction rules (src/lib/chem.js `react`) decide what
     happens; products stay in the beaker. Emits `change` ({ reactions, option }
     or null), `tool` (coach events) and `reacted` (reaction, for discoveries).
     `free`: free lab mode (no goal; filter chips and search for a long shelf). -->
<script setup>
import { ref, computed, watch } from 'vue'
import { chemData, getSubstance } from '../../content/chem/index.js'
import { react, prettyFormula } from '../../lib/chem.js'
import { effectSentences } from '../../content/chem/effects.js'
import PixelSprite from '../pixel/PixelSprite.vue'
import LabStage from './LabStage.vue'

const props = defineProps({
  exercise: Object, // { id, shelf, tools, goal? }
  locked: Boolean,
  free: Boolean,
  initial: { type: Array, default: () => [] }, // substance ids put into the beaker at start
})
const emit = defineEmits(['change', 'tool', 'reacted'])

const MAX_CONTENTS = 3
const ex = computed(() => props.exercise)
const FILTERS = [
  { id: 'all', label: 'Alle', kinds: null },
  { id: 'metal', label: 'Metalle', kinds: ['metal'] },
  { id: 'powder', label: 'Pulver', kinds: ['powder', 'lump'] },
  { id: 'liquid', label: 'Flüssigkeiten', kinds: ['bottle'] },
  { id: 'gas', label: 'Gase', kinds: ['gas'] },
]
const FILTER_FROM = 12 // filters and search once the shelf holds more entries
const filter = ref('all')
const search = ref('')
const allShelf = computed(() => ex.value.shelf.map(getSubstance))
const showFilters = computed(() => props.free && allShelf.value.length > FILTER_FROM)
const shelf = computed(() => {
  if (!showFilters.value) return allShelf.value
  const kinds = FILTERS.find((f) => f.id === filter.value).kinds
  const q = search.value.trim().toLowerCase()
  return allShelf.value.filter((s) => (!kinds || kinds.includes(s.look.kind)) && (!q || s.name.toLowerCase().includes(q) || (s.formula ?? '').toLowerCase().includes(q)))
})
const has = (tool) => ex.value.tools.includes(tool)

const contents = ref([]) // substance ids in the beaker
const heat = ref(null) // null | 'low' | 'high'
const stir = ref(false)
const light = ref(false)
const current = ref(false)
const catalyst = ref(null) // substance id
const catalystMode = ref(false)
const selected = ref(null) // shelf id chosen first (tap-then-tap)
const happened = ref([]) // reaction ids, in order
const option = ref(null)
const last = ref(null) // { reaction } | { none }
const effects = ref([])
const play = ref(0)
const previousLiquid = ref(null)

function reset() {
  contents.value = []; heat.value = null; stir.value = false; light.value = false; current.value = false
  catalyst.value = null; catalystMode.value = false; selected.value = null; happened.value = []
  option.value = null; last.value = null; effects.value = []
}
watch(() => ex.value.id, () => { reset(); emitResponse() })
if (props.initial.length) contents.value = props.initial.slice(0, MAX_CONTENTS)

const liquidOf = (ids) => {
  const l = [...ids].reverse().map(getSubstance).find((s) => s.state === 'liquid' || s.state === 'solution')
  return l?.look.color ?? null
}
const liquid = computed(() => liquidOf(contents.value))
const solid = computed(() => [...contents.value].reverse().map(getSubstance).find((s) => s.state === 'solid')?.look.color ?? null)
const heatLabel = computed(() => ({ null: 'aus', low: 'klein', high: 'groß' })[heat.value])
const anyTool = () => heat.value || stir.value || light.value || current.value || catalyst.value

function emitResponse() {
  if (!ex.value.goal) return
  if (ex.value.goal.question) emit('change', option.value == null ? null : { reactions: happened.value, option: option.value })
  else emit('change', happened.value.length ? { reactions: happened.value } : null)
}

// Runs the rules once after each action; one reaction per action.
function run() {
  const res = react(contents.value, { heat: heat.value, stir: stir.value, light: light.value, current: current.value, catalyst: catalyst.value }, chemData)
  if (res.reaction) {
    const r = res.reaction
    previousLiquid.value = liquid.value
    const left = [...contents.value]
    for (const id of r.reactants) left.splice(left.indexOf(id), 1)
    contents.value = [...new Set([...left, ...r.products])]
    happened.value = [...happened.value, r.id]
    effects.value = r.effects
    last.value = { reaction: r }
    play.value++
    emit('tool', 'reaction')
    emit('reacted', r)
    emitResponse()
  } else {
    effects.value = []
    last.value = contents.value.length >= 2 || (contents.value.length && anyTool()) ? { none: res.none } : null
  }
}

function add(id) {
  if (props.locked) return
  selected.value = null
  if (catalystMode.value) {
    catalyst.value = id
    catalystMode.value = false
    emit('tool', 'catalyst-added')
  } else {
    if (contents.value.includes(id)) { last.value = { none: `${getSubstance(id).name} ist schon im Glas.` }; return }
    if (contents.value.length >= MAX_CONTENTS) { last.value = { none: `Höchstens ${MAX_CONTENTS} Stoffe passen ins Glas. Leere es zuerst.` }; return }
    contents.value = [...contents.value, id]
    emit('tool', 'added')
  }
  run()
}
function tapShelf(id) {
  if (props.locked || drag?.suppressClick) return
  selected.value = selected.value === id ? null : id
}
function tapBeaker() { if (selected.value) add(selected.value) }

function cycleHeat() {
  if (props.locked) return
  heat.value = heat.value == null ? 'low' : heat.value === 'low' ? 'high' : null
  if (heat.value) emit('tool', 'heat-on')
  run()
}
function doStir() { if (props.locked) return; stir.value = true; emit('tool', 'stirred'); run() }
function toggleLight() { if (props.locked) return; light.value = !light.value; if (light.value) emit('tool', 'light-on'); run() }
function toggleCurrent() { if (props.locked) return; current.value = !current.value; if (current.value) emit('tool', 'current-on'); run() }
function toggleCatalyst() { if (props.locked) return; catalystMode.value = !catalystMode.value }
function empty() {
  if (props.locked) return
  contents.value = []; catalyst.value = null; stir.value = false; effects.value = []; last.value = null
}
function choose(i) { if (!props.locked) { option.value = i; emitResponse() } }

// Drag from the shelf onto the beaker (pointer); a plain tap stays a tap.
let drag = null
function dragStart(id, e) {
  if (props.locked) return
  drag = { id, x: e.clientX, y: e.clientY }
  window.addEventListener('pointerup', dragEnd, { once: true })
}
function dragEnd(e) {
  if (!drag) return
  const moved = Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 10
  if (moved && document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-tool="beaker"]')) {
    add(drag.id)
    drag.suppressClick = true
    setTimeout(() => { drag = null }, 0)
    return
  }
  drag = null
}

const names = (ids) => ids.map((id) => getSubstance(id).name).join(', ')
const beakerLabel = computed(() => `Becherglas${contents.value.length ? ': ' + names(contents.value) : ', leer'}${selected.value ? `. ${getSubstance(selected.value).name} hineingeben` : ''}`)
const summary = computed(() => {
  if (!last.value) return ''
  if (last.value.none) return last.value.none
  const r = last.value.reaction
  return `${r.name}! ${effectSentences(r.effects).join(' ')} Im Glas: ${names(r.products)}.`
})
</script>

<template>
  <div class="lab">
    <div v-if="showFilters" class="shelf-filters">
      <div class="row wrap" role="group" aria-label="Regal filtern">
        <button v-for="f in FILTERS" :key="f.id" class="chip" :class="{ sel: filter === f.id }" :aria-pressed="filter === f.id" @click="filter = f.id">{{ f.label }}</button>
      </div>
      <input v-model="search" class="text-input" type="search" placeholder="Stoff suchen" aria-label="Stoff suchen" />
    </div>
    <div class="shelf" data-tool="shelf" role="group" aria-label="Regal">
      <p v-if="!shelf.length" class="hint">Kein Stoff passt zum Filter.</p>
      <button v-for="s in shelf" :key="s.id" class="shelf-item" :class="{ sel: selected === s.id, catalyst: catalyst === s.id }"
        :aria-pressed="selected === s.id" :disabled="locked"
        @pointerdown="dragStart(s.id, $event)" @click="tapShelf(s.id)">
        <PixelSprite :sprite="s.look.kind" :swap="{ k: s.look.color }" :scale="2" />
        <span class="shelf-name">{{ s.name }}<small v-if="s.formula"> {{ prettyFormula(s.formula) }}</small></span>
      </button>
    </div>
    <p v-if="selected" class="hint">Jetzt auf das Glas tippen{{ catalystMode ? ' (als Katalysator)' : '' }}.</p>

    <button class="beaker-btn" data-tool="beaker" :aria-label="beakerLabel" :disabled="locked" @click="tapBeaker">
      <LabStage :liquid="liquid" :solid="solid" :heat="heat" :stir="stir" :light="light" :current="current"
        :catalyst="!!catalyst" :effects="effects" :play="play" :previous-liquid="previousLiquid" />
    </button>
    <p class="lab-contents">
      Im Glas: {{ contents.length ? names(contents) : 'nichts' }}<template v-if="catalyst"> · Katalysator: {{ getSubstance(catalyst).name }}</template>
    </p>

    <div class="row wrap lab-tools">
      <button v-if="has('heat')" data-tool="heat" :aria-label="`Brenner: ${heatLabel}`" :disabled="locked" @click="cycleHeat">
        <PixelSprite :sprite="heat === 'high' ? 'burner-high' : heat ? 'burner-low' : 'burner'" :frame="0" :scale="2" /> Hitze: {{ heatLabel }}
      </button>
      <button v-if="has('stir')" data-tool="stir" :disabled="locked" @click="doStir"><PixelSprite sprite="stirrer" :scale="2" /> Rühren</button>
      <button v-if="has('catalyst')" data-tool="catalyst" :class="{ sel: catalystMode }" :aria-pressed="catalystMode" :disabled="locked" @click="toggleCatalyst">
        <PixelSprite sprite="catalyst" :scale="2" /> Katalysator
      </button>
      <button v-if="has('light')" data-tool="light" :aria-pressed="light" :disabled="locked" @click="toggleLight"><PixelSprite sprite="lamp" :scale="2" /> Licht {{ light ? 'an' : 'aus' }}</button>
      <button v-if="has('current')" data-tool="current" :aria-pressed="current" :disabled="locked" @click="toggleCurrent"><PixelSprite sprite="battery" :scale="2" /> Strom {{ current ? 'an' : 'aus' }}</button>
      <button :disabled="locked || (!contents.length && !catalyst)" @click="empty">Leeren</button>
    </div>
    <p class="lab-result" :class="{ reacted: last?.reaction }" aria-live="polite">{{ summary }}</p>

    <template v-if="ex.goal?.question">
      <p class="prompt-sub">{{ ex.goal.question.options.length > 2 ? 'Was hast du beobachtet?' : 'Was stimmt?' }}</p>
      <button v-for="(o, i) in ex.goal.question.options" :key="i" class="option" :class="{ sel: option === i }" @click="choose(i)">{{ o }}</button>
    </template>
  </div>
</template>
