<!-- Canvas of a generated map (or a row range of it) at integer scale. -->
<script setup>
import { ref, watch, onMounted, computed } from 'vue'
import { drawMap } from '../../map/render.js'
import { TILE } from '../../map/generate.js'

const props = defineProps({
  map: { type: Object, required: true },
  biome: { type: Object, required: true },
  scale: { type: Number, default: 2 },
  fromRow: { type: Number, default: 0 },
  rows: { type: Number, default: null },
})
const canvas = ref(null)
const rowCount = computed(() => props.rows ?? props.map.height - props.fromRow)
const cssW = computed(() => props.map.width * TILE * props.scale)
const cssH = computed(() => rowCount.value * TILE * props.scale)

function draw() {
  const c = canvas.value
  if (!c) return
  // Render at device pixels (integer factor) so tiles stay sharp.
  const k = Math.max(1, Math.round(globalThis.devicePixelRatio || 1))
  c.width = cssW.value * k
  c.height = cssH.value * k
  const ctx = c.getContext('2d')
  ctx.clearRect(0, 0, c.width, c.height)
  drawMap(ctx, props.map, props.biome, { scale: props.scale * k, fromRow: props.fromRow, rows: rowCount.value })
}
onMounted(draw)
watch(() => [props.map, props.biome, props.scale, props.fromRow, props.rows], draw)
</script>

<template>
  <canvas ref="canvas" class="map-canvas" :style="{ width: cssW + 'px', height: cssH + 'px' }" aria-hidden="true" />
</template>
