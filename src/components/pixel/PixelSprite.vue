<!-- One sprite as an <img> at integer scale (pixelated). Animates when the
     sprite has fps and several frames, unless reduced motion is requested.
     Without `alt` the image is decorative (aria-hidden). -->
<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { spriteUrl, reducedMotion } from '../../pixel/raster.js'
import { getSprite } from '../../pixel/sprites/index.js'

const props = defineProps({
  sprite: { type: [Object, String], required: true },
  scale: { type: Number, default: 2 },
  frame: { type: Number, default: null },
  swap: { type: Object, default: null },
  alt: { type: String, default: '' },
  animate: { type: Boolean, default: true },
})
const s = computed(() => (typeof props.sprite === 'string' ? getSprite(props.sprite) : props.sprite))
const tick = ref(0)
let timer = null

function start() {
  stop()
  const sp = s.value
  if (!props.animate || props.frame != null || !sp?.fps || sp.frames.length < 2 || reducedMotion()) return
  timer = setInterval(() => { tick.value++ }, 1000 / sp.fps)
}
function stop() { if (timer) clearInterval(timer); timer = null }
onMounted(start)
onBeforeUnmount(stop)
watch(s, start)

const src = computed(() => s.value && spriteUrl(s.value, props.frame ?? tick.value % s.value.frames.length, props.swap))
</script>

<template>
  <img v-if="s" class="px-sprite" :src="src" :width="s.w * scale" :height="s.h * scale"
    :alt="alt" :aria-hidden="alt ? undefined : 'true'" draggable="false" />
</template>
