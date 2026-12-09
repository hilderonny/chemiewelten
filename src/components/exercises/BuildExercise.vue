<!-- Molecule builder: pick an atom in the tray (tap or drag), put it on a free
     cell; neighbours with free bonds dock automatically. „Bindung“ mode: tap two
     neighbouring atoms to switch between single, double, triple and no bond.
     Outside bond mode a tap on an atom removes it. Emits `change` (molecule or
     null) and `tool` (coach events). -->
<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { getElement, valenceOf } from '../../content/chem/index.js'
import { freeValences } from '../../lib/chem.js'
import { drawLine } from '../../pixel/raster.js'
import { hex } from '../../pixel/palette.js'
import PixelSprite from '../pixel/PixelSprite.vue'

const props = defineProps({ exercise: Object, locked: Boolean })
const emit = defineEmits(['change', 'tool'])

const COLS = 5, ROWS = 5, CELL = 16, SCALE = 3
const tray = computed(() => props.exercise.elements.map((s) => getElement(s)))
const picked = ref(null) // symbol selected in the tray
const atoms = ref([]) // { sym, x, y }
const bonds = ref({}) // 'i-j' (i < j) -> order
const bondMode = ref(false)
const bondFrom = ref(null) // atom index chosen first in bond mode
const canvas = ref(null)
const status = ref('')

const at = (x, y) => atoms.value.findIndex((a) => a.x === x && a.y === y)
const key = (i, j) => (i < j ? `${i}-${j}` : `${j}-${i}`)
const molecule = () => ({
  atoms: atoms.value.map((a) => a.sym),
  bonds: Object.entries(bonds.value).map(([k, o]) => [...k.split('-').map(Number), o]),
})
const free = computed(() => freeValences(molecule(), valenceOf))
const neighbours = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => at(x + dx, y + dy)).filter((i) => i >= 0)
const name = (sym) => getElement(sym).name
const inkOn = (sym) => { // text colour readable on the atom body
  const c = hex(getElement(sym).color).slice(1)
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16))
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? 'var(--c-0)' : 'var(--c-5)'
}

function update() {
  emit('change', atoms.value.length ? molecule() : null)
  nextTick(draw)
}

function place(x, y, sym = picked.value) {
  if (props.locked || !sym || at(x, y) >= 0) return
  atoms.value = [...atoms.value, { sym, x, y }]
  const i = atoms.value.length - 1
  const next = { ...bonds.value }
  for (const j of neighbours(x, y)) {
    const f = freeValences(molecule(), valenceOf)
    if (f[i] > 0 && f[j] > 0) { next[key(i, j)] = 1; bonds.value = next }
  }
  bonds.value = next
  status.value = `${name(sym)} gesetzt.`
  emit('tool', 'atom-placed')
  update()
}

function remove(i) {
  const sym = atoms.value[i].sym
  const nb = {}
  for (const [k, o] of Object.entries(bonds.value)) {
    const [a, b] = k.split('-').map(Number)
    if (a === i || b === i) continue
    nb[key(a > i ? a - 1 : a, b > i ? b - 1 : b)] = o
  }
  atoms.value = atoms.value.filter((_, j) => j !== i)
  bonds.value = nb
  status.value = `${name(sym)} entfernt.`
  update()
}

function cycleBond(i, j) {
  const k = key(i, j)
  const cur = bonds.value[k] ?? 0
  const room = Math.min(free.value[i], free.value[j]) + cur // highest order the valences allow
  let o = cur + 1
  if (o > 3 || o > room) o = 0
  const nb = { ...bonds.value }
  if (o) nb[k] = o; else delete nb[k]
  bonds.value = nb
  status.value = o ? `${['', 'Einfach', 'Doppel', 'Dreifach'][o]}bindung zwischen ${name(atoms.value[i].sym)} und ${name(atoms.value[j].sym)}.` : 'Bindung gelöst.'
  emit('tool', 'bond-changed')
  update()
}

function tapCell(x, y) {
  if (props.locked) return
  const i = at(x, y)
  if (bondMode.value) {
    if (i < 0) return
    if (bondFrom.value == null || bondFrom.value === i) { bondFrom.value = bondFrom.value === i ? null : i; return }
    const a = atoms.value[bondFrom.value]
    if (Math.abs(a.x - x) + Math.abs(a.y - y) === 1) { cycleBond(bondFrom.value, i); bondFrom.value = null }
    else bondFrom.value = i
    return
  }
  if (i >= 0) remove(i)
  else if (picked.value) place(x, y)
  else status.value = 'Wähle zuerst oben ein Atom.'
}

function pick(sym) {
  if (props.locked) return
  picked.value = picked.value === sym ? null : sym
  bondMode.value = false
}
function toggleBondMode() {
  if (props.locked) return
  bondMode.value = !bondMode.value
  bondFrom.value = null
  status.value = bondMode.value ? 'Bindungsmodus: Tippe zwei Nachbaratome an.' : ''
}
function clearAll() {
  if (props.locked) return
  atoms.value = []; bonds.value = {}; bondFrom.value = null
  status.value = 'Alles entfernt.'
  update()
}

// Drag from the tray onto a cell (pointer); a plain tap stays a tap.
let drag = null
function dragStart(sym, e) {
  if (props.locked) return
  drag = { sym, x: e.clientX, y: e.clientY }
  window.addEventListener('pointerup', dragEnd, { once: true })
}
function dragEnd(e) {
  if (!drag) return
  const moved = Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 10
  const cell = moved && document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-cell]')
  if (cell) {
    const [x, y] = cell.dataset.cell.split(',').map(Number)
    picked.value = drag.sym
    place(x, y, drag.sym)
    drag.suppressClick = true
    setTimeout(() => { drag = null }, 0)
    return
  }
  drag = null
}
function trayClick(sym) { if (!drag?.suppressClick) pick(sym) }

function draw() {
  const c = canvas.value
  if (!c) return
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, c.width, c.height)
  ctx.fillStyle = hex('3') // a dot marks every free cell
  for (const { x, y } of cells.value) if (at(x, y) < 0) ctx.fillRect((x * CELL + 7) * SCALE, (y * CELL + 7) * SCALE, 2 * SCALE, 2 * SCALE)
  for (const [k, o] of Object.entries(bonds.value)) {
    const [a, b] = k.split('-').map((n) => atoms.value[+n])
    const ax = a.x * CELL + 8, ay = a.y * CELL + 8, bx = b.x * CELL + 8, by = b.y * CELL + 8
    const horiz = a.y === b.y
    const offs = o === 1 ? [0] : o === 2 ? [-2, 2] : [-3, 0, 3]
    for (const d of offs) drawLine(ctx, ax + (horiz ? 0 : d), ay + (horiz ? d : 0), bx + (horiz ? 0 : d), by + (horiz ? d : 0), '0', { scale: SCALE })
  }
}
onMounted(draw)
watch(() => props.exercise, () => { atoms.value = []; bonds.value = {}; picked.value = null; bondMode.value = false; update() })

const cells = computed(() => Array.from({ length: COLS * ROWS }, (_, n) => ({ x: n % COLS, y: Math.floor(n / COLS) })))
function cellLabel(x, y) {
  const i = at(x, y)
  if (i < 0) return picked.value && !bondMode.value ? `Feld ${y + 1}/${x + 1}: ${name(picked.value)} setzen` : `Feld ${y + 1}/${x + 1}: leer`
  const f = free.value[i]
  const a = atoms.value[i]
  return `${name(a.sym)}, ${f ? `${f} ${f === 1 ? 'Bindung' : 'Bindungen'} frei` : 'fertig verbunden'}${bondMode.value ? '' : ', antippen zum Entfernen'}`
}
</script>

<template>
  <div class="builder">
    <div class="tray" data-tool="tray" role="group" aria-label="Atome">
      <button v-for="e in tray" :key="e.symbol" class="tray-atom" :class="{ sel: picked === e.symbol }"
        :aria-pressed="picked === e.symbol" :aria-label="`${e.name} (${e.symbol}), ${e.valence} ${e.valence === 1 ? 'Bindung' : 'Bindungen'}`"
        @pointerdown="dragStart(e.symbol, $event)" @click="trayClick(e.symbol)">
        <span class="atom-wrap"><PixelSprite :sprite="`atom-${e.symbol.toLowerCase()}`" :scale="3" /><span class="atom-sym" :style="{ color: inkOn(e.symbol) }">{{ e.symbol }}</span></span>
        <small>{{ e.valence }}×</small>
      </button>
    </div>

    <div class="stage-wrap" data-tool="stage">
      <div class="build-stage" :style="{ width: COLS * CELL * SCALE + 'px', height: ROWS * CELL * SCALE + 'px' }">
        <canvas ref="canvas" class="bond-canvas" :width="COLS * CELL * SCALE" :height="ROWS * CELL * SCALE" aria-hidden="true" />
        <button v-for="c in cells" :key="`${c.x},${c.y}`" class="cell" :data-cell="`${c.x},${c.y}`"
          :class="{ filled: at(c.x, c.y) >= 0, from: at(c.x, c.y) >= 0 && bondFrom === at(c.x, c.y) }"
          :style="{ left: c.x * CELL * SCALE + 'px', top: c.y * CELL * SCALE + 'px' }"
          :aria-label="cellLabel(c.x, c.y)" :disabled="locked" @click="tapCell(c.x, c.y)">
          <template v-if="at(c.x, c.y) >= 0">
            <PixelSprite :sprite="`atom-${atoms[at(c.x, c.y)].sym.toLowerCase()}`" :scale="3" />
            <span class="atom-sym" :style="{ color: inkOn(atoms[at(c.x, c.y)].sym) }">{{ atoms[at(c.x, c.y)].sym }}</span>
            <span v-if="free[at(c.x, c.y)] > 0" class="free-tag" aria-hidden="true">{{ free[at(c.x, c.y)] }}</span>
          </template>
        </button>
      </div>
    </div>

    <div class="row wrap build-tools">
      <button data-tool="bond" :class="{ sel: bondMode }" :aria-pressed="bondMode" :disabled="locked" @click="toggleBondMode">Bindung</button>
      <button :disabled="locked || !atoms.length" @click="clearAll">Leeren</button>
    </div>
    <p class="hint" aria-live="polite">{{ status || 'Gelbe Zahl = freie Bindungen.' }}</p>
  </div>
</template>
