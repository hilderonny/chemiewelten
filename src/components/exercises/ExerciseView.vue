<!-- Renders any exercise type. Emits `change` with the current response,
     or null while the response is incomplete. Interactive types (build, lab,
     balance) have their own components and also emit `tool` (coach events). -->
<script setup>
import { ref, computed, watch } from 'vue'
import { shuffle } from '../../lib/grade.js'
import InlineText from '../InlineText.vue'
import BuildExercise from './BuildExercise.vue'
import LabExercise from './LabExercise.vue'
import BalanceExercise from './BalanceExercise.vue'

const props = defineProps({ exercise: Object, locked: Boolean })
const emit = defineEmits(['change', 'tool', 'reacted'])
const ex = computed(() => props.exercise)

// Per-type state, reset whenever the exercise changes.
const picked = ref(null)        // choice / truefalse
const multi = ref([])           // multi
const text = ref('')            // input
const slots = ref([])           // gap: chosen words; order: chosen items
const bank = ref([])            // gap / order: available chips
const matchSel = ref({})        // match: left index -> right string
const activeLeft = ref(null)
const rights = ref([])

function reset() {
  picked.value = null; multi.value = []; text.value = ''; slots.value = []
  matchSel.value = {}; activeLeft.value = null
  const e = ex.value
  if (e.type === 'gap') bank.value = shuffle([...e.answers, ...e.distractors])
  if (e.type === 'order') bank.value = shuffle(e.items)
  if (e.type === 'match') rights.value = shuffle(e.pairs.map((p) => p.right))
  emit('change', null)
}
watch(ex, reset, { immediate: true })

const gapParts = computed(() => ex.value.type === 'gap' ? ex.value.text.split('___') : [])

function emitResponse() {
  const e = ex.value
  let r = null
  if (e.type === 'choice' || e.type === 'truefalse') r = picked.value
  if (e.type === 'multi') r = multi.value.length ? multi.value : null
  if (e.type === 'input') r = text.value.trim() ? text.value : null
  if (e.type === 'gap') r = slots.value.length === e.answers.length ? slots.value : null
  if (e.type === 'order') r = slots.value.length === e.items.length ? slots.value : null
  if (e.type === 'match') r = Object.keys(matchSel.value).length === e.pairs.length
    ? e.pairs.map((_, i) => matchSel.value[i]) : null
  emit('change', r)
}

function choose(v) { if (!props.locked) { picked.value = v; emitResponse() } }
function toggleMulti(i) {
  if (props.locked) return
  multi.value = multi.value.includes(i) ? multi.value.filter((x) => x !== i) : [...multi.value, i]
  emitResponse()
}
function takeChip(i) {
  if (props.locked) return
  const max = ex.value.type === 'gap' ? ex.value.answers.length : ex.value.items.length
  if (slots.value.length >= max) return
  slots.value = [...slots.value, bank.value[i]]
  bank.value = bank.value.filter((_, j) => j !== i)
  emitResponse()
}
function returnChip(i) {
  if (props.locked) return
  bank.value = [...bank.value, slots.value[i]]
  slots.value = slots.value.filter((_, j) => j !== i)
  emitResponse()
}
function pickRight(r) {
  if (props.locked || activeLeft.value == null) return
  const sel = { ...matchSel.value }
  for (const k in sel) if (sel[k] === r) delete sel[k]
  sel[activeLeft.value] = r
  matchSel.value = sel
  activeLeft.value = null
  emitResponse()
}
// Pair numbers (1-based, by left position) so a pair is shown by number and colour.
const pairOfLeft = (i) => (matchSel.value[i] != null ? i + 1 : 0)
function pairOfRight(r) {
  const k = Object.keys(matchSel.value).find((i) => matchSel.value[i] === r)
  return k == null ? 0 : +k + 1
}
</script>

<template>
  <div class="exercise" :class="{ 'fmt-code': ex.format === 'code' }">
    <p class="prompt"><InlineText :text="ex.type === 'truefalse' ? 'Stimmt das?' : ex.prompt" /></p>
    <pre v-if="ex.code" class="code-block"><code>{{ ex.code }}</code></pre>

    <template v-if="ex.type === 'choice'">
      <button v-for="(o, i) in ex.options" :key="i" class="option" :class="{ sel: picked === i }" @click="choose(i)"><InlineText v-if="ex.format !== 'code'" :text="o" /><template v-else>{{ o }}</template></button>
    </template>

    <template v-else-if="ex.type === 'multi'">
      <p class="hint">Mehrere Antworten möglich</p>
      <button v-for="(o, i) in ex.options" :key="i" class="option" :class="{ sel: multi.includes(i) }" @click="toggleMulti(i)"><InlineText v-if="ex.format !== 'code'" :text="o" /><template v-else>{{ o }}</template></button>
    </template>

    <template v-else-if="ex.type === 'truefalse'">
      <p class="statement"><InlineText v-if="ex.format !== 'code'" :text="ex.statement" /><template v-else>{{ ex.statement }}</template></p>
      <div class="row">
        <button class="option" :class="{ sel: picked === true }" @click="choose(true)">Richtig</button>
        <button class="option" :class="{ sel: picked === false }" @click="choose(false)">Falsch</button>
      </div>
    </template>

    <template v-else-if="ex.type === 'input'">
      <input v-model="text" class="text-input" :disabled="locked" placeholder="Deine Antwort" @input="emitResponse" />
    </template>

    <template v-else-if="ex.type === 'gap'">
      <p class="gap-text">
        <template v-for="(part, i) in gapParts" :key="i">
          <span>{{ part }}</span>
          <button v-if="i < gapParts.length - 1" class="chip slot" @click="slots[i] != null && returnChip(i)">{{ slots[i] ?? '    ' }}</button>
        </template>
      </p>
      <div class="bank"><button v-for="(w, i) in bank" :key="w + i" class="chip" @click="takeChip(i)">{{ w }}</button></div>
    </template>

    <template v-else-if="ex.type === 'order'">
      <ol class="order-list"><li v-for="(it, i) in slots" :key="it"><button class="chip" @click="returnChip(i)">{{ it }}</button></li></ol>
      <div class="bank"><button v-for="(w, i) in bank" :key="w" class="chip" @click="takeChip(i)">{{ w }}</button></div>
    </template>

    <BuildExercise v-else-if="ex.type === 'build'" :exercise="ex" :locked="locked" @change="emit('change', $event)" @tool="emit('tool', $event)" />
    <LabExercise v-else-if="ex.type === 'lab'" :exercise="ex" :locked="locked" @change="emit('change', $event)" @tool="emit('tool', $event)" @reacted="emit('reacted', $event)" />
    <BalanceExercise v-else-if="ex.type === 'balance'" :exercise="ex" :locked="locked" @change="emit('change', $event)" @tool="emit('tool', $event)" />

    <template v-else-if="ex.type === 'match'">
      <p class="hint">{{ activeLeft == null ? 'Tippe links einen Begriff an, dann rechts das passende Gegenstück.' : 'Jetzt rechts das Gegenstück wählen.' }}</p>
      <div class="match">
        <div class="col">
          <button v-for="(p, i) in ex.pairs" :key="i" class="option match-item"
            :class="[{ sel: activeLeft === i }, pairOfLeft(i) && `paired pair-${pairOfLeft(i)}`]"
            :aria-pressed="activeLeft === i" @click="!locked && (activeLeft = i)">
            <span v-if="pairOfLeft(i)" class="pair-badge" :aria-label="`Paar ${pairOfLeft(i)}`">{{ pairOfLeft(i) }}</span>
            <span>{{ p.left }}</span>
          </button>
        </div>
        <div class="col">
          <button v-for="r in rights" :key="r" class="option match-item"
            :class="[{ target: activeLeft != null }, pairOfRight(r) && `paired pair-${pairOfRight(r)}`]" @click="pickRight(r)">
            <span v-if="pairOfRight(r)" class="pair-badge" :aria-label="`Paar ${pairOfRight(r)}`">{{ pairOfRight(r) }}</span>
            <span>{{ r }}</span>
          </button>
        </div>
      </div>
    </template>
  </div>
</template>
