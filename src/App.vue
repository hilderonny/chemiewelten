<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useGameStore } from './stores/game.js'
import { levelProgress } from './lib/progression.js'
import PixelSprite from './components/pixel/PixelSprite.vue'
import RewardDialog from './components/RewardDialog.vue'
import BottomNav from './components/BottomNav.vue'

const game = useGameStore()
const route = useRoute()
const lp = computed(() => levelProgress(game.xp))
const inLesson = computed(() => route.name === 'lesson')
</script>

<template>
  <header v-if="!inLesson" class="topbar">
    <RouterLink to="/" class="brand">Chemiewelten</RouterLink>
    <div class="stats">
      <span class="level">
        Lv {{ lp.level }}
        <span class="bar" role="progressbar" :aria-valuenow="lp.current" aria-valuemin="0" :aria-valuemax="lp.needed"
          :aria-label="`${lp.current} von ${lp.needed} XP bis Level ${lp.level + 1}`">
          <span :style="{ width: (lp.current / lp.needed) * 100 + '%' }" />
        </span>
      </span>
      <RouterLink to="/me" class="profile-link" aria-label="Ich – Profil, Abzeichen und Erfolge">
        <PixelSprite sprite="nav-me" :scale="3" />
      </RouterLink>
    </div>
  </header>
  <RouterView />
  <BottomNav v-if="!inLesson" />
  <!-- Fallback: rewards not celebrated on the lesson result (e.g. left another way). -->
  <RewardDialog v-if="!inLesson && game.pendingRewards" :rewards="game.pendingRewards" @close="game.markRewardsSeen()" />
</template>
