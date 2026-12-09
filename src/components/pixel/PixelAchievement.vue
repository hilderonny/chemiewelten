<!-- Achievement icon (16×16, category sprite; grey + lock when not earned). -->
<script setup>
import { computed } from 'vue'
import { CATEGORIES } from '../../content/achievements.js'
import PixelSprite from './PixelSprite.vue'

const props = defineProps({
  achievement: Object, // definition (+ optional current/goal from achievementList)
  earned: { type: Boolean, default: true },
  scale: { type: Number, default: 3 },
})
const sprite = computed(() => CATEGORIES[props.achievement.category].sprite + (props.earned ? '' : '-grey'))
const label = computed(() => {
  const a = props.achievement
  if (props.earned) return `Erfolg ${a.title}`
  return `Erfolg ${a.title} – noch nicht erreicht${a.goal != null ? `, ${a.current}/${a.goal}` : ''}`
})
</script>

<template>
  <span class="px-achievement" role="img" :aria-label="label">
    <PixelSprite :sprite="sprite" :scale="scale" />
    <PixelSprite v-if="!earned" class="px-achievement-lock" sprite="lock" :scale="Math.max(1, scale - 1)" />
  </span>
</template>
