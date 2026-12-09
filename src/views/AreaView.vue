<!-- Area map: lessons unlock one after another along a walkable path. -->
<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { getArea, areaTheme, badgeOf, lessonTitle } from '../content/index.js'
import { themeStyle } from '../pixel/theme.js'
import { useGameStore } from '../stores/game.js'
import AreaMap from '../components/pixel/AreaMap.vue'
import PixelSprite from '../components/pixel/PixelSprite.vue'
import PixelBadge from '../components/pixel/PixelBadge.vue'
import BadgeDialog from '../components/BadgeDialog.vue'

const props = defineProps({ areaId: String })
const route = useRoute()
const game = useGameStore()
const area = computed(() => getArea(props.areaId))
const theme = computed(() => areaTheme(area.value))
const badge = computed(() => badgeOf(area.value))
const unlocked = computed(() => game.isAreaUnlocked(area.value))
const ref_ = computed(() => props.areaId)
// The map celebrates once when it opens with an unseen badge.
const celebrate = computed(() => game.unseenBadge(ref_.value))
const showDialog = ref(false)
function closeDialog() {
  showDialog.value = false
  game.markBadgeSeen(ref_.value)
}

// Done lessons and the first undone one are playable.
const nodes = computed(() => {
  let open = unlocked.value
  return area.value.lessons.map((id) => {
    const done = game.isLessonDone(props.areaId, id)
    const node = { id, title: lessonTitle(props.areaId, id), done, stars: game.starsOf(props.areaId, id), available: done || open }
    if (!done) open = false
    return node
  })
})
</script>

<template>
  <main v-if="area" class="page themed" :style="themeStyle(theme)">
    <RouterLink to="/" class="back"><PixelSprite sprite="arrow-left" /> Gebiete</RouterLink>
    <h1>{{ theme.icon }} {{ area.title }}</h1>
    <p class="hint area-progress">
      <PixelBadge v-if="game.hasBadge(ref_)" v-bind="badge" :title="area.title" :scale="1" />
      {{ game.doneCount(area) }}/{{ area.lessons.length }} Lektionen geschafft<template v-if="game.hasBadge(ref_)"> · Abzeichen verdient</template>
    </p>
    <p v-if="!unlocked" class="note"><PixelSprite sprite="lock" /> Dieses Gebiet ist noch gesperrt.</p>
    <p v-if="game.fitsAge(area.audience) === false" class="note">
      Empfohlen für {{ area.audience.minAge }}–{{ area.audience.maxAge }} Jahre – du kannst trotzdem loslegen.
    </p>
    <p v-if="!area.lessons.length" class="note">Hier entstehen gerade die ersten Lektionen.</p>
    <AreaMap v-else :key="areaId" :area-id="areaId" :biome="theme.biome"
      :nodes="nodes" :unlocked="unlocked" :done-id="route.query.done ?? null" :celebrate="celebrate" @celebrate="showDialog = true" />
    <!-- Order: level-up/achievements (App) first, then the area badge. -->
    <BadgeDialog v-if="showDialog && !game.pendingRewards" :badge="badge" :title="area.title" @close="closeDialog" />
  </main>
  <main v-else class="page"><p class="note">Dieses Gebiet gibt es nicht. <RouterLink to="/">Zu den Gebieten</RouterLink></p></main>
</template>
