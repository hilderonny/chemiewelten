<!-- Periodic table („Elemente“ tab): all 118 elements, 18 columns plus the
     lanthanide and actinide rows below, horizontally scrollable; or as a list
     grouped by category. Discovered elements (derived, progression.js) show
     symbol and category colour; discoverable ones „?“; the rest are muted.
     Tapping an element opens its card. -->
<script setup>
import { ref, computed, nextTick } from 'vue'
import { useGameStore } from '../stores/game.js'
import { elements, substances, reactions, getSubstance, discoverableElements, KIND_NAMES, CATEGORY_NAMES, CATEGORY_COLORS, STATE_NAMES } from '../content/chem/index.js'
import { ELEMENT_CATEGORIES } from '../content/schema.js'
import { parseFormula, prettyFormula } from '../lib/chem.js'
import PixelSprite from '../components/pixel/PixelSprite.vue'
import { inkOn } from '../pixel/palette.js'

const game = useGameStore()
const view = ref('table') // 'table' | 'list'
const found = computed(() => new Set(game.discoveredElements))
const status = (e) => (found.value.has(e.symbol) ? 'found' : e.discoverable ? 'open' : 'absent')

// Grid position: main table rows 1–7, f-block rows 9–10 (row 8 is a gap).
const F_START = { 6: 57, 7: 89 }
const cellStyle = (e) => (e.group
  ? { gridColumn: e.group, gridRow: e.period }
  : { gridColumn: 3 + (e.number - F_START[e.period]), gridRow: e.period + 3 })
const cellBg = (e) => (status(e) === 'found' ? `var(--c-${CATEGORY_COLORS[e.category]})` : null)
function cellLabel(e) {
  const s = status(e)
  if (s === 'found') return `${e.number} ${e.name} (${e.symbol}), entdeckt`
  if (s === 'open') return `Element ${e.number}, noch nicht entdeckt`
  return `${e.number} ${e.name} (${e.symbol}), kommt im Spiel nicht vor`
}

const byCategory = computed(() => ELEMENT_CATEGORIES.map((c) => ({ c, items: elements.filter((e) => e.category === c) })))

// Element card
const dlg = ref(null)
const open = ref(null)
async function show(e) {
  open.value = e
  await nextTick()
  dlg.value?.showModal?.()
}
const known = computed(() => {
  const ids = new Set(game.labShelf)
  for (const r of reactions) if (game.isDiscovered(r.id)) r.reactants.forEach((id) => ids.add(id))
  return ids
})
const contains = (s, sym) => !!s.formula && sym in parseFormula(s.formula)
const foundIn = computed(() => (open.value ? substances.filter((s) => known.value.has(s.id) && contains(s, open.value.symbol)) : []))
const kindsWith = computed(() => {
  if (!open.value) return []
  const sym = open.value.symbol
  const has = (id) => contains(getSubstance(id), sym)
  return [...new Set(reactions.filter((r) => [...r.reactants, ...r.products].some(has)).map((r) => KIND_NAMES[r.kind]))]
})
</script>

<template>
  <main class="page elements">
    <h1>Elemente</h1>
    <p class="book-total"><strong>{{ found.size }} / {{ discoverableElements.length }}</strong> Elemente entdeckt</p>
    <div class="row" role="group" aria-label="Ansicht">
      <button :class="{ sel: view === 'table' }" :aria-pressed="view === 'table'" @click="view = 'table'">Tabelle</button>
      <button :class="{ sel: view === 'list' }" :aria-pressed="view === 'list'" @click="view = 'list'">Liste</button>
    </div>

    <template v-if="view === 'table'">
      <p class="hint">Zum Weiterschauen seitlich wischen.</p>
      <div class="ptable-scroll" tabindex="0" aria-label="Periodensystem">
        <div class="ptable">
          <button v-for="e in elements" :key="e.number" class="pcell" :class="status(e)" :style="{ ...cellStyle(e), background: cellBg(e) }"
            :aria-label="cellLabel(e)" @click="show(e)">
            <small>{{ e.number }}</small>
            <strong v-if="status(e) !== 'open'">{{ e.symbol }}</strong><strong v-else aria-hidden="true">?</strong>
          </button>
          <span class="pcell pgap" :style="{ gridColumn: 3, gridRow: 6 }" aria-hidden="true"><small>57–71</small></span>
          <span class="pcell pgap" :style="{ gridColumn: 3, gridRow: 7 }" aria-hidden="true"><small>89–103</small></span>
        </div>
      </div>
      <ul class="legend">
        <li v-for="c in ELEMENT_CATEGORIES" :key="c"><span class="swatch" :style="{ background: `var(--c-${CATEGORY_COLORS[c]})` }" aria-hidden="true" /> {{ CATEGORY_NAMES[c] }}</li>
        <li><span class="swatch open" aria-hidden="true">?</span> noch nicht entdeckt</li>
        <li><span class="swatch absent" aria-hidden="true" /> grau: kommt im Spiel (noch) nicht vor</li>
      </ul>
    </template>

    <template v-else>
      <section v-for="g in byCategory" :key="g.c" class="elist">
        <h2>{{ CATEGORY_NAMES[g.c] }}</h2>
        <ul>
          <li v-for="e in g.items" :key="e.number">
            <button class="elist-item" :class="status(e)" @click="show(e)">
              <span class="elist-num">{{ e.number }}</span>
              <strong>{{ status(e) === 'open' ? '?' : e.symbol }}</strong>
              <span>{{ status(e) === 'open' ? 'noch nicht entdeckt' : e.name }}{{ status(e) === 'absent' ? ' (kommt nicht vor)' : status(e) === 'found' ? ' ✓' : '' }}</span>
            </button>
          </li>
        </ul>
      </section>
    </template>

    <dialog v-if="open" ref="dlg" class="card element-card" aria-labelledby="element-card-title" @close="open = null">
      <div class="ecard-head">
        <div class="ecard-tile" :style="{ background: status(open) === 'found' ? `var(--c-${CATEGORY_COLORS[open.category]})` : null }">
          <small>{{ open.number }}</small><strong>{{ status(open) === 'open' ? '?' : open.symbol }}</strong>
        </div>
        <span v-if="open.valence && status(open) === 'found'" class="atom-wrap">
          <PixelSprite :sprite="`atom-${open.symbol.toLowerCase()}`" :scale="4" />
          <span class="atom-sym" :style="{ color: `var(--c-${inkOn(open.color)})` }">{{ open.symbol }}</span>
        </span>
      </div>
      <template v-if="status(open) === 'found'">
        <h2 id="element-card-title">{{ open.name }}</h2>
        <p>{{ CATEGORY_NAMES[open.category] }} · bei Zimmertemperatur {{ STATE_NAMES[open.state] }}<template v-if="open.group"> · Gruppe {{ open.group }}</template> · Periode {{ open.period }}</p>
        <p v-if="open.fact">{{ open.fact }}</p>
        <p v-if="foundIn.length"><strong>Entdeckt in:</strong> {{ foundIn.map((s) => s.formula ? `${s.name} (${prettyFormula(s.formula)})` : s.name).join(', ') }}</p>
      </template>
      <template v-else-if="status(open) === 'open'">
        <h2 id="element-card-title">Noch nicht entdeckt</h2>
        <p>Element Nummer {{ open.number }} steckt in Stoffen dieser Reaktionsarten: {{ kindsWith.join(', ') || '–' }}.</p>
      </template>
      <template v-else>
        <h2 id="element-card-title">{{ open.name }}</h2>
        <p>{{ CATEGORY_NAMES[open.category] }}<template v-if="open.group"> · Gruppe {{ open.group }}</template> · Periode {{ open.period }}</p>
        <p class="hint">Dieses Element kommt im Spiel (noch) nicht vor.</p>
      </template>
      <form method="dialog"><button class="primary" autofocus>Schließen</button></form>
    </dialog>
  </main>
</template>
