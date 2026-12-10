<!-- Reaction book („Buch“ tab): every reaction grouped by kind with „n / total“.
     Discovered: name, equation, explanation, effect icons and „Nochmal
     ausprobieren“ (free lab). Undiscovered: „?“ with a free hint on request
     (not stored, unlimited). -->
<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '../stores/game.js'
import { reactions, formulaOf, getSubstance, KIND_NAMES } from '../content/chem/index.js'
import { REACTION_KINDS } from '../content/schema.js'
import { bookProgress } from '../lib/progression.js'
import { equationText } from '../lib/chem.js'
import { effectSentences } from '../content/chem/effects.js'
import PixelSprite from '../components/pixel/PixelSprite.vue'

const game = useGameStore()
const router = useRouter()
const progress = computed(() => bookProgress({ reactions, discovered: game.discovered, kinds: REACTION_KINDS }))
const groups = computed(() => progress.value.groups.map((g) => ({ ...g, reactions: reactions.filter((r) => r.kind === g.kind) })))
const hints = ref({}) // reaction id → hint shown

const names = (ids) => ids.map((id) => getSubstance(id).name).join(' + ')
const equation = (r) => (r.equation ? equationText(r.equation, formulaOf) : `${names(r.reactants)} → ${names(r.products)}`)
// One small sprite per effect (decorative; the effects are also written out).
const EFFECT_SPRITES = { bubbles: 'bubble', flame: 'fire', glow: 'lamp', smoke: 'smoke', warm: 'thermo-warm', cold: 'thermo-cold', spark: 'spark', color: 'bottle', precipitate: 'flakes' }
const effectIcons = (r) => r.effects.map((e) => {
  const [name, key] = e.split(':')
  return { sprite: EFFECT_SPRITES[name], swap: key ? { k: key } : null }
})
function retry(r) { router.push({ path: '/lab', query: { try: r.id } }) }
</script>

<template>
  <main class="page book">
    <h1>Reaktionsbuch</h1>
    <p class="book-total"><strong>{{ progress.found }} / {{ progress.total }}</strong> Reaktionen entdeckt</p>
    <p class="hint">Reaktionen entdeckst du im freien Labor und in Laboraufgaben. Ein Tipp kostet nichts.</p>

    <section v-for="g in groups" :key="g.kind" class="book-group">
      <h2>{{ KIND_NAMES[g.kind] }} <small>{{ g.found }} / {{ g.total }}</small></h2>
      <ul class="book-list">
        <li v-for="r in g.reactions" :key="r.id" class="card book-entry" :class="{ found: game.isDiscovered(r.id) }">
          <template v-if="game.isDiscovered(r.id)">
            <h3><PixelSprite sprite="check" :scale="2" /> {{ r.name }}</h3>
            <p class="book-eq">{{ equation(r) }}</p>
            <p v-if="r.effects.length" class="book-effects">
              <PixelSprite v-for="(ic, i) in effectIcons(r)" :key="i" :sprite="ic.sprite" :swap="ic.swap" :frame="0" :scale="2" />
              <span>{{ effectSentences(r.effects).join(' ') }}</span>
            </p>
            <p>{{ r.text }}</p>
            <button v-if="game.freeLabUnlocked" @click="retry(r)">Nochmal ausprobieren</button>
          </template>
          <template v-else>
            <h3><span class="book-unknown" aria-hidden="true">?</span> Noch nicht entdeckt <small>({{ KIND_NAMES[r.kind] }})</small></h3>
            <p v-if="hints[r.id]" class="note">Tipp: {{ r.hint }}</p>
            <button v-else @click="hints = { ...hints, [r.id]: true }">Tipp zeigen</button>
          </template>
        </li>
      </ul>
    </section>
  </main>
</template>
