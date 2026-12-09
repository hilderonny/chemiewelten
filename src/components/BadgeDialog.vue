<!-- Celebration when an area is completed: modal <dialog> (focus stays inside,
     Esc closes) with the new badge. Emits `close` once. -->
<script setup>
import { ref, onMounted } from 'vue'
import PixelBadge from './pixel/PixelBadge.vue'
import PixelSprite from './pixel/PixelSprite.vue'

// badge = badgeOf(area)
defineProps({ badge: Object, title: String })
const emit = defineEmits(['close'])
const dlg = ref(null)
onMounted(() => dlg.value?.showModal?.())
</script>

<template>
  <dialog ref="dlg" class="badge-dialog card center" aria-labelledby="badge-dialog-title" @close="emit('close')">
    <p class="sparkles" aria-hidden="true">
      <PixelSprite v-for="k in 3" :key="k" sprite="sparkle" :scale="3" />
    </p>
    <h2 id="badge-dialog-title">Gebiet abgeschlossen!</h2>
    <PixelBadge v-bind="badge" :title="title" :scale="4" />
    <p>Du hast alle Lektionen in „{{ title }}“ geschafft und dir das Abzeichen verdient. Du findest es unter „Ich“.</p>
    <form method="dialog"><button class="primary" autofocus>Weiter</button></form>
  </dialog>
</template>
