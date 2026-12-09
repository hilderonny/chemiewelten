<!-- Walkable area map: canvas + real <button> nodes on top + a position marker.
     Tapping an available node moves the marker along the path (~250 ms per
     tile, instant with reduced motion), then opens the lesson. The marker is a
     placeholder sprite until /pixel-art draws a lab figure (plan M1b). -->
<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { generateMap, TILE, WIDTH } from '../../map/generate.js'
import { biomes } from '../../pixel/biomes/index.js'
import { reducedMotion } from '../../pixel/raster.js'
import MapCanvas from './MapCanvas.vue'
import PixelSprite from './PixelSprite.vue'

const props = defineProps({
  areaId: String,
  biome: String,
  // [{ id, title, done, stars, available }] in path order
  nodes: Array,
  unlocked: Boolean,
  doneId: { type: String, default: null }, // lesson just finished (unlock animation)
  celebrate: Boolean, // area badge earned, celebration not shown yet
})
const emit = defineEmits(['celebrate'])
const router = useRouter()
const tileset = computed(() => biomes[props.biome])
const map = computed(() => generateMap({ lessonCount: props.nodes.length, biome: tileset.value, seed: props.areaId }))

// Integer scale that fits the container (2 at 360 px, more on wider screens).
const wrap = ref(null)
const scale = ref(2)
let observer
function measure() {
  const w = wrap.value?.clientWidth ?? 0
  scale.value = Math.min(4, Math.max(2, Math.floor(w / (WIDTH * TILE))))
}
const px = (tiles) => tiles * TILE * scale.value
const nodeSize = computed(() => Math.max(44, TILE * scale.value + 8))

// The marker stands on the first open lesson (or the last one when all are done).
const currentIndex = computed(() => {
  const i = props.nodes.findIndex((n) => n.available && !n.done)
  return i >= 0 ? i : props.nodes.length - 1
})
const revealIndex = computed(() => {
  if (!props.doneId) return -1
  const i = props.nodes.findIndex((n) => n.id === props.doneId)
  const next = props.nodes[i + 1]
  return i >= 0 && props.nodes[i].done && next?.available && !next.done ? i + 1 : -1
})
const markerCell = ref(null)
const stepMs = ref(250)
const walking = ref(false)
const hint = ref('')
const nodeEls = ref([])
const landmarkEl = ref(null)
const sparkling = ref(false)

/** Landmark sparkle, then the parent shows the badge dialog. */
function celebrateNow() {
  landmarkEl.value?.scrollIntoView({ block: 'center' })
  if (reducedMotion()) { emit('celebrate'); return }
  sparkling.value = true
  setTimeout(() => emit('celebrate'), 1500)
}

function cellOf(i) {
  const n = map.value.nodes[i]
  return { x: n.x, y: n.y }
}

/** Walks along the path from node `from` to node `to`, then calls `done`. */
function walk(from, to, done) {
  if (reducedMotion() || from === to) { markerCell.value = cellOf(to); done(); return }
  const a = map.value.nodes[from].pathIndex
  const b = map.value.nodes[to].pathIndex
  const cells = a < b ? map.value.path.slice(a + 1, b + 1) : map.value.path.slice(b, a).reverse()
  stepMs.value = Math.min(250, Math.round(3000 / cells.length)) // long walks speed up
  walking.value = true
  let i = 0
  const next = () => {
    if (i >= cells.length) { walking.value = false; done(); return }
    markerCell.value = cells[i++]
    setTimeout(next, stepMs.value)
  }
  next()
}

function onNode(i) {
  const n = props.nodes[i]
  if (walking.value) return
  if (!n.available) {
    hint.value = props.unlocked
      ? `„${n.title}“ ist noch gesperrt – schließe zuerst die Lektionen davor ab.`
      : 'Dieses Gebiet ist noch gesperrt.'
    return
  }
  hint.value = ''
  const from = props.nodes.findIndex((_, j) => map.value.nodes[j].x === markerCell.value?.x && map.value.nodes[j].y === markerCell.value?.y)
  walk(from >= 0 ? from : currentIndex.value, i, () => router.push(`/area/${props.areaId}/lesson/${n.id}`))
}

function label(n, i) {
  const state = n.done ? `abgeschlossen, ${n.stars} ${n.stars === 1 ? 'Stern' : 'Sterne'}` : n.available ? 'offen' : 'gesperrt'
  return `Lektion ${i + 1}: ${n.title} – ${state}`
}
const nodeSprite = (n) => tileset.value.tiles.node[n.done ? 'done' : n.available ? 'open' : 'locked']

onMounted(async () => {
  measure()
  observer = new ResizeObserver(measure)
  observer.observe(wrap.value)
  if (!props.nodes.length) return
  const start = revealIndex.value > 0 && !reducedMotion() ? revealIndex.value - 1 : currentIndex.value
  markerCell.value = cellOf(start)
  await nextTick()
  nodeEls.value[currentIndex.value]?.scrollIntoView({ block: 'center' })
  if (start !== currentIndex.value) setTimeout(() => walk(start, currentIndex.value, () => props.celebrate && celebrateNow()), 900)
  else if (props.celebrate) setTimeout(celebrateNow, reducedMotion() ? 0 : 600)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="wrap" class="area-map" :style="{ '--step': stepMs + 'ms' }">
    <div class="map-stage" :style="{ width: px(WIDTH) + 'px', height: px(map.height) + 'px' }">
      <MapCanvas :map="map" :biome="tileset" :scale="scale" />
      <button
        v-for="(n, i) in nodes" :key="n.id" :ref="(el) => (nodeEls[i] = el)"
        class="map-node" :class="{ done: n.done, locked: !n.available, current: i === currentIndex, reveal: i === revealIndex }"
        :style="{ left: px(map.nodes[i].x + 0.5) - nodeSize / 2 + 'px', top: px(map.nodes[i].y + 0.5) - nodeSize / 2 + 'px', width: nodeSize + 'px', height: nodeSize + 'px' }"
        :aria-label="label(n, i)" :aria-disabled="!n.available || undefined" @click="onNode(i)"
      >
        <PixelSprite :sprite="nodeSprite(n)" :scale="scale" />
        <span class="node-num" aria-hidden="true">{{ i + 1 }}</span>
        <span v-if="n.done" class="node-stars" aria-hidden="true">
          <PixelSprite v-for="k in 3" :key="k" :sprite="k <= n.stars ? 'star' : 'star-empty'" :scale="1" />
        </span>
        <PixelSprite v-else-if="!n.available" class="node-lock" sprite="lock" :scale="2" />
        <span v-if="i === revealIndex" class="node-fog" aria-hidden="true">
          <PixelSprite sprite="sparkle" :scale="3" />
        </span>
      </button>
      <div ref="landmarkEl" class="map-landmark" :class="{ sparkling }" aria-hidden="true"
        :style="{ left: px(map.landmark.x + 0.5) - 16 * scale + 'px', top: px(map.landmark.y + 1) - 32 * scale + 'px', width: 32 * scale + 'px', height: 32 * scale + 'px' }">
        <template v-if="sparkling">
          <PixelSprite v-for="k in 3" :key="k" sprite="sparkle" :scale="scale + 1" />
        </template>
      </div>
      <div v-if="markerCell && unlocked" class="map-marker" aria-hidden="true"
        :style="{ left: markerCell.x * TILE * scale + 'px', top: (markerCell.y * TILE - 12) * scale + 'px' }">
        <PixelSprite sprite="arrow-down" :scale="scale" />
      </div>
    </div>
    <p class="map-hint" aria-live="polite">{{ hint }}</p>
  </div>
</template>
