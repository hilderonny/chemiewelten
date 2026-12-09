<!-- Equation balance: change the numbers in front of the substances until every
     kind of atom is equal on both sides. The pixel balance tips towards the side
     with more atoms; below it every element shows its count left | right with
     ✓ or ✗ (status never by colour alone). Emits `change` (coefficients) and `tool`. -->
<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { getReaction, getSubstance, formulaOf } from '../../content/chem/index.js'
import { elementBalance, prettyFormula } from '../../lib/chem.js'
import { drawSprite, drawLine } from '../../pixel/raster.js'
import { getSprite } from '../../pixel/sprites/index.js'

const props = defineProps({ exercise: Object, locked: Boolean })
const emit = defineEmits(['change', 'tool'])

const MAX = 12, W = 96, H = 44, SCALE = 3
const reaction = computed(() => getReaction(props.exercise.reaction))
const eq = computed(() => reaction.value.equation)
const coefs = ref([])
const canvas = ref(null)

function reset() {
  coefs.value = [...eq.value.left, ...eq.value.right].map(() => 1)
  emit('change', [...coefs.value])
  nextTick(draw)
}
watch(() => props.exercise, reset)

const terms = computed(() => {
  const n = eq.value.left.length
  return [...eq.value.left, ...eq.value.right].map(([, id], i) => ({ i, id, side: i < n ? 'left' : 'right', s: getSubstance(id) }))
})
const balance = computed(() => elementBalance(eq.value, formulaOf, coefs.value))
const totals = computed(() => balance.value.reduce((t, e) => ({ left: t.left + e.left, right: t.right + e.right }), { left: 0, right: 0 }))
const tilt = computed(() => Math.sign(totals.value.right - totals.value.left)) // -1: left heavier
const allEqual = computed(() => balance.value.every((e) => e.left === e.right))

function change(i, d) {
  if (props.locked) return
  const v = coefs.value[i] + d
  if (v < 1 || v > MAX) return
  coefs.value = coefs.value.map((c, j) => (j === i ? v : c))
  emit('tool', 'coef-changed')
  emit('change', [...coefs.value])
  nextTick(draw)
}

function draw() {
  const c = canvas.value
  if (!c) return
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, c.width, c.height)
  const cx = 48, top = 8
  drawSprite(ctx, getSprite('balance-stand'), (cx - 4) * SCALE, top * SCALE, { scale: SCALE })
  const dy = allEqual.value ? 0 : tilt.value * -6 // heavier side goes down
  const lx = cx - 34, rx = cx + 34, ly = top + 1 - dy, ry = top + 1 + dy
  drawLine(ctx, lx, ly, rx, ry, '1', { scale: SCALE, width: 2 })
  for (const [x, y] of [[lx, ly], [rx, ry]]) {
    drawLine(ctx, x, y, x - 7, y + 14, '2', { scale: SCALE }); drawLine(ctx, x, y, x + 7, y + 14, '2', { scale: SCALE })
    drawSprite(ctx, getSprite('pan'), (x - 8) * SCALE, (y + 14) * SCALE, { scale: SCALE })
  }
}
onMounted(reset)

const status = computed(() => allEqual.value
  ? 'Die Waage ist im Gleichgewicht.'
  : `Die Waage kippt nach ${tilt.value < 0 ? 'links' : tilt.value > 0 ? 'rechts' : '– gleich viele Atome, aber nicht von jeder Sorte'}.`)
</script>

<template>
  <div class="balance">
    <canvas ref="canvas" class="balance-canvas" :width="W * SCALE" :height="H * SCALE" aria-hidden="true" />
    <p class="hint" aria-live="polite">{{ status }}</p>

    <div class="equation" data-tool="coef">
      <template v-for="(t, k) in terms" :key="t.i">
        <span v-if="k > 0" class="op" aria-hidden="true">{{ t.side === 'right' && terms[k - 1].side === 'left' ? '→' : '+' }}</span>
        <span class="term">
          <span class="stepper">
            <button :aria-label="`${t.s.name}: weniger`" :disabled="locked || coefs[t.i] <= 1" @click="change(t.i, -1)">−</button>
            <strong class="coef" :aria-label="`${coefs[t.i]} ${t.s.name}`">{{ coefs[t.i] }}</strong>
            <button :aria-label="`${t.s.name}: mehr`" :disabled="locked || coefs[t.i] >= MAX" @click="change(t.i, 1)">+</button>
          </span>
          <span class="formula">{{ prettyFormula(t.s.formula) }}</span>
        </span>
      </template>
    </div>

    <table class="atom-table">
      <thead><tr><th>Atom</th><th>links</th><th>rechts</th><th><span class="sr">Stimmt?</span></th></tr></thead>
      <tbody>
        <tr v-for="e in balance" :key="e.symbol" :class="e.left === e.right ? 'ok' : 'bad'">
          <td>{{ e.symbol }}</td><td>{{ e.left }}</td><td>{{ e.right }}</td>
          <td>{{ e.left === e.right ? '✓' : '✗' }}<span class="sr">{{ e.left === e.right ? 'gleich' : 'ungleich' }}</span></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
