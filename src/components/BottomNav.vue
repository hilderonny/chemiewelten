<!-- App-wide navigation fixed to the bottom, entries from src/nav.js.
     The spacer keeps page content clear of the fixed bar. „Lernen“ returns to the
     last area page (navTarget). Nav icons never animate. -->
<script setup>
import { useRoute } from 'vue-router'
import { NAV_ITEMS, isNavActive, navTarget, lastLearnPath } from '../nav.js'
import PixelSprite from './pixel/PixelSprite.vue'

const route = useRoute()
</script>

<template>
  <div class="bottom-nav-spacer" aria-hidden="true" />
  <nav class="bottom-nav" aria-label="Hauptmenü">
    <RouterLink v-for="it in NAV_ITEMS" :key="it.path" :to="navTarget(it, route.path, lastLearnPath)" class="bottom-nav-item"
      :class="{ active: isNavActive(it, route.path) }" :aria-current="isNavActive(it, route.path) ? 'page' : undefined">
      <PixelSprite :sprite="it.icon" :scale="3" alt="" :animate="false" />
      <span>{{ it.label }}</span>
    </RouterLink>
  </nav>
</template>
