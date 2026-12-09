<!-- „Ich“: profile (name, age, level, hearts), area badges, achievements and the save game. -->
<script setup>
import { ref, computed } from 'vue'
import { useGameStore } from '../stores/game.js'
import { levelProgress, MAX_HEARTS, HEART_LEVELS } from '../lib/progression.js'
import { areas, badgeOf } from '../content/index.js'
import { CATEGORIES, STAT_UNITS } from '../content/achievements.js'
import PixelSprite from '../components/pixel/PixelSprite.vue'
import PixelBadge from '../components/pixel/PixelBadge.vue'
import PixelAchievement from '../components/pixel/PixelAchievement.vue'

const game = useGameStore()
// Hearts per lesson now and the level of the next extra heart (not a surprise).
const nextHeartLevel = () => HEART_LEVELS.find((l) => l > game.level) ?? null

// Every area that can be earned (has lessons) or already was.
const badges = computed(() => areas.filter((a) => a.lessons.length || game.hasBadge(a.id))
  .map((a) => ({ area: a, badge: badgeOf(a), earned: game.hasBadge(a.id) })))
const badgeEarned = computed(() => badges.value.filter((b) => b.earned).length)

// Achievement categories with at least one achievement.
const achievementGroups = computed(() => Object.entries(CATEGORIES)
  .map(([key, c]) => ({ key, name: c.name, list: game.achievementList.filter((a) => a.category === key) }))
  .filter((g) => g.list.length))

const message = ref('')
async function onImport(e) {
  const file = e.target.files[0]
  if (!file) return
  try {
    await game.importSave(file)
    message.value = 'Spielstand geladen.'
  } catch {
    message.value = 'Datei ist kein gültiger Chemiewelten-Spielstand.'
  }
  e.target.value = ''
}
function onReset() {
  if (confirm('Spielstand wirklich löschen? Das kann nicht rückgängig gemacht werden.')) game.reset()
}
</script>

<template>
  <main class="page">
    <h1>Ich</h1>
    <section class="card">
      <label>Name <input v-model="game.profile.name" class="text-input" /></label>
      <label>Alter (optional, nur für Empfehlungen)
        <input :value="game.profile.age ?? ''" type="number" min="3" max="120" class="text-input"
          @input="game.profile.age = $event.target.value ? +$event.target.value : null" />
      </label>
      <p>Level {{ levelProgress(game.xp).level }} · {{ game.xp }} XP</p>
      <p class="hearts-info"><PixelSprite sprite="heart" :scale="2" />
        Herzen pro Lektion: {{ game.maxHearts }}<template v-if="nextHeartLevel()"> · nächstes Herz ab Level {{ nextHeartLevel() }}</template><template v-else-if="game.maxHearts >= MAX_HEARTS"> (Maximum)</template>
      </p>
    </section>

    <section class="card">
      <h2>Abzeichen</h2>
      <p>{{ badgeEarned }}/{{ badges.length }} verdient – schließe alle Lektionen eines Gebiets ab, um sein Abzeichen zu bekommen.</p>
      <ul class="badge-grid">
        <li v-for="b in badges" :key="b.area.id" :class="{ locked: !b.earned }">
          <PixelBadge v-bind="b.badge" :title="b.area.title" :earned="b.earned" :scale="2" />
          <span>{{ b.area.title }}<template v-if="!b.earned"><br /><small>noch nicht verdient</small></template></span>
        </li>
      </ul>
    </section>

    <section class="card">
      <h2>Erfolge</h2>
      <p>{{ game.achievementCount }}/{{ game.achievementList.length }} erreicht</p>
      <div v-for="g in achievementGroups" :key="g.key">
        <h3>{{ g.name }}</h3>
        <ul class="achievement-list">
          <li v-for="a in g.list" :key="a.id" :class="{ locked: !a.earned }">
            <PixelAchievement :achievement="a" :earned="a.earned" :scale="3" />
            <span>
              <strong>{{ a.title }}</strong> – {{ a.description }}<br />
              <small v-if="a.earned">erreicht</small>
              <small v-else>noch nicht erreicht · {{ a.current }}/{{ a.goal }} {{ STAT_UNITS[a.stat] }}</small>
            </span>
          </li>
        </ul>
      </div>
    </section>

    <section class="card">
      <h2>Spielstand</h2>
      <p>Übertrage deinen Fortschritt auf ein anderes Gerät per Datei.</p>
      <div class="row wrap">
        <button class="primary" @click="game.exportSave()">Exportieren</button>
        <label class="button">Importieren<input type="file" accept="application/json" hidden @change="onImport" /></label>
        <button class="danger" @click="onReset">Zurücksetzen</button>
      </div>
      <p v-if="message" role="status">{{ message }}</p>
    </section>
  </main>
</template>
