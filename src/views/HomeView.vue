<!-- „Lernen“: all areas (learning paths) as pixel cards. Areas may be locked by level or prerequisites. -->
<script setup>
import { areas, areaTheme, areaLabel, badgeOf } from '../content/index.js'
import { themeStyle } from '../pixel/theme.js'
import { useGameStore } from '../stores/game.js'
import PixelSprite from '../components/pixel/PixelSprite.vue'
import MapPreview from '../components/pixel/MapPreview.vue'
import PixelBadge from '../components/pixel/PixelBadge.vue'

const game = useGameStore()

function lockReason(area) {
  const { minLevel, after = [] } = area.unlock
  if (minLevel && game.level < minLevel) return `Ab Level ${minLevel}`
  const open = after.filter((id) => !game.isAreaDone(id))
  return open.length ? `Erst ${open.map((id) => `„${areaLabel(id)}“`).join(' und ')} abschließen` : ''
}
</script>

<template>
  <main class="page">
    <h1>Gebiete</h1>
    <p v-if="!areas.length" class="note">Hier entstehen gerade die ersten Gebiete.</p>
    <div class="area-grid">
      <component
        :is="game.isAreaUnlocked(a) ? 'RouterLink' : 'div'"
        v-for="a in areas" :key="a.id" :to="`/area/${a.id}`"
        class="area-card" :class="{ locked: !game.isAreaUnlocked(a) }" :style="themeStyle(areaTheme(a))"
      >
        <MapPreview :area="a" :biome="areaTheme(a).biome" />
        <div class="area-card-body">
          <h2>{{ areaTheme(a).icon }} {{ a.title }}</h2>
          <p>{{ a.description }}</p>
          <div class="tags">
            <span class="tag" :class="`age-${game.ageFit(a.audience)}`">Empfohlen: {{ a.audience.minAge }}–{{ a.audience.maxAge }} J.</span>
            <span class="tag">{{ game.doneCount(a) }}/{{ a.lessons.length }} Lektionen</span>
            <span v-if="game.hasBadge(a.id)" class="tag badge-tag">
              <PixelBadge v-bind="badgeOf(a)" :title="a.title" :scale="1" /> Abzeichen
            </span>
          </div>
          <p v-if="!game.isAreaUnlocked(a)" class="lock"><PixelSprite sprite="lock" /> Gesperrt: {{ lockReason(a) }}</p>
        </div>
      </component>
    </div>
  </main>
</template>
