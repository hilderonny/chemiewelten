<!-- Small cropped preview of an area map (start of the path), for home cards. -->
<script setup>
import { computed } from 'vue'
import { generateMap } from '../../map/generate.js'
import { biomes } from '../../pixel/biomes/index.js'
import MapCanvas from './MapCanvas.vue'

const props = defineProps({ area: Object, biome: String, rows: { type: Number, default: 3 } })
const tileset = computed(() => biomes[props.biome])
const map = computed(() => generateMap({ lessonCount: props.area?.lessons.length ?? 0, biome: tileset.value, seed: props.area?.id ?? '' }))
</script>

<template>
  <div class="map-preview">
    <MapCanvas :map="map" :biome="tileset" :scale="2" :from-row="Math.max(0, map.height - rows)" :rows="Math.min(rows, map.height)" />
  </div>
</template>
