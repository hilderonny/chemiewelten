<!-- Free lab („Labor“ tab): the lab bench without task, hearts, XP or grading.
     Shelf and tools are derived (progression.js `labShelf`, `labTools`);
     products of a newly discovered reaction join the shelf. Opens once the
     area „Laborführerschein“ is done. `?try=<reactionId>` puts the reactants
     of a discovered reaction into the beaker (from the reaction book). -->
<script setup>
import { ref, computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useGameStore } from '../stores/game.js'
import { getReaction, getSubstance } from '../content/chem/index.js'
import { areaLabel } from '../content/index.js'
import { FREE_LAB_AREA } from '../lib/progression.js'
import LabExercise from '../components/exercises/LabExercise.vue'
import PixelSprite from '../components/pixel/PixelSprite.vue'

const game = useGameStore()
const route = useRoute()

// A stable id keeps the bench (beaker, tools) when the shelf grows.
const bench = computed(() => ({ id: 'free-lab', shelf: game.labShelf, tools: game.labTools }))
const tryReaction = route.query.try && game.isDiscovered(route.query.try) ? getReaction(route.query.try) : null
const initial = tryReaction ? tryReaction.reactants : []
const news = ref(null) // { reaction, isNew, newSubstances }

function onReacted(r) {
  news.value = { reaction: r, ...game.discover(r.id) }
}
const names = (ids) => ids.map((id) => getSubstance(id).name).join(', ')
</script>

<template>
  <main class="page lab-page">
    <h1>Labor</h1>

    <section v-if="!game.freeLabUnlocked" class="card">
      <p class="lock"><PixelSprite sprite="lock" :scale="3" /> Noch geschlossen</p>
      <p>Schließe zuerst das Gebiet „{{ areaLabel(FREE_LAB_AREA) }}“ ab. Dort lernst du alle Geräte kennen – danach darfst du hier frei experimentieren.</p>
      <RouterLink class="button primary" :to="`/area/${FREE_LAB_AREA}`">Zum {{ areaLabel(FREE_LAB_AREA) }}</RouterLink>
    </section>

    <template v-else>
      <p class="hint">Gib bis zu drei Stoffe ins Glas und probiere Geräte aus. Was neu entsteht, kommt ins Regal.</p>
      <p v-if="tryReaction" class="note">Nochmal ausprobieren: {{ tryReaction.name }}</p>
      <section class="card">
        <LabExercise :exercise="bench" free :initial="initial" @reacted="onReacted" />
        <div v-if="news" class="discovery" role="status">
          <p v-if="news.isNew"><PixelSprite sprite="sparkle" :scale="3" :animate="false" /> <strong>Neu im Buch: {{ news.reaction.name }}!</strong></p>
          <p v-else>Kennst du schon: {{ news.reaction.name }}.</p>
          <p v-if="news.newSubstances.length"><strong>Neu im Regal:</strong> {{ names(news.newSubstances) }}</p>
          <p>{{ news.reaction.text }}</p>
        </div>
        <RouterLink class="button" to="/book"><PixelSprite sprite="nav-book" :scale="3" /> Zum Reaktionsbuch</RouterLink>
      </section>
    </template>

  </main>
</template>
