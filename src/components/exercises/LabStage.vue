<!-- The lab bench as one pixel canvas: beaker with contents, burner, tools and
     reaction effects. Effects play for about two seconds (6 fps) and then hold
     their final state; with reduced motion the final state shows at once.
     Purely visual: the text summary lives in the parent (aria-live). -->
<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { getSprite } from '../../pixel/sprites/index.js'
import { drawSprite, drawLine, reducedMotion } from '../../pixel/raster.js'
import { palette } from '../../pixel/palette.js'

const props = defineProps({
  liquid: { type: String, default: null }, // palette key of the liquid, null = no liquid
  solid: { type: String, default: null }, // palette key of a solid lying in the beaker
  heat: { type: String, default: null }, // null | 'low' | 'high'
  stir: Boolean,
  light: Boolean,
  current: Boolean,
  catalyst: Boolean,
  effects: { type: Array, default: () => [] }, // effects of the last reaction
  play: { type: Number, default: 0 }, // bump to replay the effects
  previousLiquid: { type: String, default: null }, // colour before a color: effect
})

const W = 96, H = 64, SCALE = 3, FRAMES = 12
const canvas = ref(null)
const tick = ref(FRAMES)
let timer = null

const BX = 36, BY = 18 // beaker top left (24×24)
const sp = (id) => getSprite(id)

function draw() {
  const c = canvas.value
  if (!c) return
  const ctx = c.getContext('2d')
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, c.width, c.height)
  const t = tick.value
  const done = t >= FRAMES
  const fx = (name) => props.effects.find((e) => e === name || e.startsWith(name + ':'))
  const step = Math.min(4, Math.floor(t / 3) + 1) // 1..4 for colour changes and precipitates
  const put = (id, x, y, opts = {}) => drawSprite(ctx, sp(id), x * SCALE, y * SCALE, { scale: SCALE, ...opts })

  // bench
  ctx.fillStyle = palette.k; ctx.fillRect(0, 56 * SCALE, W * SCALE, 8 * SCALE)
  ctx.fillStyle = palette.N; ctx.fillRect(0, 56 * SCALE, W * SCALE, SCALE)

  // beaker with liquid (colour change fills from the bottom in 4 steps)
  const color = fx('color')?.split(':')[1]
  const liquid = props.liquid
  if (color && props.previousLiquid && !done && step < 4) {
    put('beaker', BX, BY, { swap: { c: props.previousLiquid } })
    ctx.save()
    const rows = Math.round((15 * step) / 4)
    ctx.beginPath(); ctx.rect(0, (BY + 23 - rows) * SCALE, W * SCALE, rows * SCALE); ctx.clip()
    put('beaker', BX, BY, { swap: { c: color } })
    ctx.restore()
  } else {
    put('beaker', BX, BY, { swap: { c: liquid ?? '.' } })
  }

  // a solid at the bottom, then a precipitate settling in 4 steps
  if (props.solid) put('flakes', BX + 4, BY + 17, { swap: { k: props.solid } })
  const pre = fx('precipitate')?.split(':')[1]
  if (pre) {
    ctx.save()
    const rows = done ? 6 : Math.ceil((6 * step) / 4)
    ctx.beginPath(); ctx.rect(0, (BY + 23 - rows) * SCALE, W * SCALE, rows * SCALE); ctx.clip()
    put('flakes', BX + 4, BY + 17, { swap: { k: pre } })
    ctx.restore()
  }

  // burner below the beaker
  const burner = props.heat === 'high' ? 'burner-high' : props.heat === 'low' ? 'burner-low' : 'burner'
  put(burner, BX + 4, BY + 22, { frame: done || reducedMotion() ? 0 : t % 2 })

  // tools
  if (props.stir) drawLine(ctx, BX + 20, BY - 6, BX + 10, BY + 20, '3', { scale: SCALE, width: 1 })
  if (props.light) put('lamp', 6, 4)
  if (props.current) {
    put('battery', 74, 2)
    drawLine(ctx, 78, 12, 78, 14, '0', { scale: SCALE }); drawLine(ctx, 78, 14, BX + 8, 14, '0', { scale: SCALE }); drawLine(ctx, BX + 8, 14, BX + 8, BY + 20, '2', { scale: SCALE })
    drawLine(ctx, 84, 12, 84, 16, '0', { scale: SCALE }); drawLine(ctx, 84, 16, BX + 15, 16, '0', { scale: SCALE }); drawLine(ctx, BX + 15, 16, BX + 15, BY + 20, '2', { scale: SCALE })
  }
  if (props.catalyst) put('catalyst', 66, 40)

  // effects
  if (fx('bubbles')) {
    for (let i = 0; i < 6; i++) {
      const x = BX + 4 + ((i * 7) % 15)
      const y = BY + 19 - ((done ? i * 9 : t * 2 + i * 9) % 13)
      put('bubble', x, y)
    }
  }
  if (fx('glow') && (done || t % 2 === 0)) {
    const g = 'Y'
    drawLine(ctx, BX - 2, BY - 2, BX + 25, BY - 2, g, { scale: SCALE }); drawLine(ctx, BX - 2, BY + 25, BX + 25, BY + 25, g, { scale: SCALE })
    drawLine(ctx, BX - 2, BY - 2, BX - 2, BY + 25, g, { scale: SCALE }); drawLine(ctx, BX + 25, BY - 2, BX + 25, BY + 25, g, { scale: SCALE })
  }
  if (fx('flame')) put('fire', BX + 6, BY - 12, { frame: done ? 0 : t % 2 })
  if (fx('smoke')) {
    put('smoke', BX + 2, BY - 8 - (done ? 4 : t % 6))
    put('smoke', BX + 13, BY - 5 - (done ? 8 : (t + 3) % 6))
  }
  if (fx('spark')) {
    put('spark', BX - 6, BY + 2, { frame: done ? 0 : t % 2 })
    put('spark', BX + 23, BY + 6, { frame: done ? 1 : (t + 1) % 2 })
  }
  if (fx('warm')) put('thermo-warm', BX + 28, BY + 6)
  if (fx('cold')) put('thermo-cold', BX + 28, BY + 6)
}

function playEffects() {
  clearInterval(timer)
  if (!props.effects.length || reducedMotion()) { tick.value = FRAMES; draw(); return }
  tick.value = 0
  draw()
  timer = setInterval(() => {
    tick.value++
    draw()
    if (tick.value >= FRAMES) clearInterval(timer)
  }, 1000 / 6)
}

watch(() => props.play, playEffects)
watch(() => [props.liquid, props.solid, props.heat, props.stir, props.light, props.current, props.catalyst], draw)
onMounted(draw)
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <canvas ref="canvas" class="lab-stage" :width="W * SCALE" :height="H * SCALE" aria-hidden="true" />
</template>
