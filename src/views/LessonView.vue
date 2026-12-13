<!-- Plays a lesson: learn cards teach, exercises test. Hearts are lesson-local,
     wrong answers are re-queued, a run of correct answers restores a heart.
     No timers, no paywalls. -->
<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { loadLesson, getArea, areaTheme } from '../content/index.js'
import { exercisesOf, INTERACTIVE_TYPES } from '../content/schema.js'
import { useGameStore } from '../stores/game.js'
import { grade, solutionText } from '../lib/grade.js'
import { HEART_REGEN_RUN, lessonStars, heartCost } from '../lib/progression.js'
import ExerciseView from '../components/exercises/ExerciseView.vue'
import LearnCard from '../components/LearnCard.vue'
import InlineText from '../components/InlineText.vue'
import PixelSprite from '../components/pixel/PixelSprite.vue'
import RewardDialog from '../components/RewardDialog.vue'
import CoachOverlay from '../components/exercises/CoachOverlay.vue'
import { themeStyle } from '../pixel/theme.js'

const props = defineProps({ areaId: String, lessonId: String })
const router = useRouter()
const game = useGameStore()
const theme = areaTheme(getArea(props.areaId))
const areaPath = `/area/${props.areaId}`

const lesson = ref(null)
const queue = ref([])
const total = ref(0)
const solved = ref(0)
const maxHearts = ref(game.maxHearts) // level at lesson start counts
const hearts = ref(maxHearts.value)
const run = ref(0)
const mistakes = ref(0)
const response = ref(null)
const feedback = ref(null) // { correct, text }
const state = ref('intro') // intro | play | failed | done
const xpGained = ref(0)
const lostHeart = ref(-1) // index of the heart that just broke (animation)
watch(hearts, (now, before) => { lostHeart.value = now < before ? now : -1 })

const current = computed(() => queue.value[0])
const attempt = ref(0) // remounts an exercise when it comes back after a mistake
const exerciseEl = ref(null)

// Coach (interactive exercises): index of the current step, -1 = off.
const HELP = {
  build: 'Wähle oben ein Atom und tippe auf ein freies Feld – oder zieh es hin. Mit „Bindung“ und zwei Nachbaratomen wechselst du zwischen Einfach-, Doppel- und Dreifachbindung. Die gelbe Zahl zeigt freie Bindungen.',
  lab: 'Tippe im Regal einen Stoff an, dann ist er im Glas. Nochmal antippen nimmt ihn wieder heraus. Schalte Brenner und andere Geräte ein und beobachte, was passiert. „Leeren“ kostet nichts.',
  balance: 'Ändere mit − und + die Zahlen vor den Stoffen, bis links und rechts von jeder Atomsorte gleich viele stehen.',
}
const coachIndex = ref(-1)
const showHelp = ref(false)
const interactive = computed(() => current.value && INTERACTIVE_TYPES.includes(current.value.type))
watch(current, (ex) => { coachIndex.value = ex?.coach?.length ? 0 : -1; showHelp.value = false })
function onTool(ev) {
  const steps = current.value?.coach
  if (steps && coachIndex.value >= 0 && steps[coachIndex.value]?.until === ev) coachIndex.value++
}
function helpButton() {
  if (current.value.coach?.length) { coachIndex.value = 0; showHelp.value = false } else showHelp.value = !showHelp.value
}
const stars = computed(() => lessonStars(mistakes.value))
const progress = computed(() => (total.value ? solved.value / total.value : 0))

async function start() {
  lesson.value ??= await loadLesson(props.areaId, props.lessonId)
  queue.value = [...lesson.value.steps]
  total.value = queue.value.length
  maxHearts.value = game.maxHearts
  solved.value = 0; hearts.value = maxHearts.value; run.value = 0; mistakes.value = 0
  xpGained.value = 0; feedback.value = null; response.value = null
  state.value = 'play'
}

function check() {
  const ex = current.value
  const correct = grade(ex, response.value)
  if (correct) {
    run.value++
    if (run.value % HEART_REGEN_RUN === 0 && hearts.value < maxHearts.value) hearts.value++
  } else {
    run.value = 0
    const cost = heartCost(ex) // coached exercises: no heart, no mistake
    if (cost) { mistakes.value++; hearts.value -= cost }
  }
  feedback.value = { correct, solution: solutionText(ex), explanation: ex.explanation }
}

// Learn cards are passed once; they are never re-queued and cost nothing.
function advance() {
  queue.value.shift()
  solved.value++
  if (!queue.value.length) finish()
}

function finish() {
  xpGained.value = game.finishLesson(props.areaId, props.lessonId, {
    exercises: exercisesOf(lesson.value).length,
    mistakes: mistakes.value,
  })
  state.value = 'done'
}

function next() {
  const ex = queue.value.shift()
  if (feedback.value.correct) solved.value++
  else queue.value.push(ex) // retry later in the same lesson
  attempt.value++
  feedback.value = null
  response.value = null
  if (hearts.value <= 0) { state.value = 'failed'; return }
  if (!queue.value.length) finish()
}

onMounted(async () => { lesson.value = await loadLesson(props.areaId, props.lessonId) })
</script>

<template>
  <div class="lesson themed" :style="themeStyle(theme)">
    <header class="lesson-bar">
      <button class="icon-btn" aria-label="Lektion verlassen" @click="router.push(areaPath)"><PixelSprite sprite="cross" :scale="3" /></button>
      <div class="progress" role="progressbar" :aria-valuenow="Math.round(progress * 100)" aria-valuemin="0" aria-valuemax="100" aria-label="Fortschritt">
        <div :style="{ width: progress * 100 + '%' }" />
      </div>
      <span class="hearts" role="img" :aria-label="`${hearts} von ${maxHearts} Herzen`">
        <PixelSprite v-for="i in maxHearts" :key="i" :sprite="i <= hearts ? 'heart' : 'heart-empty'" :scale="2"
          :class="{ 'heart-lost': i - 1 === lostHeart }" />
      </span>
    </header>

    <section v-if="state === 'intro' && lesson" class="card center">
      <h1>{{ lesson.title }}</h1>
      <p><InlineText :text="lesson.intro" /></p>
      <button class="primary" @click="start">Los geht's</button>
    </section>

    <section v-else-if="state === 'play' && current?.type === 'learn'" :key="current.id" class="card">
      <LearnCard :step="current" />
      <button class="primary" @click="advance">Verstanden</button>
    </section>

    <section v-else-if="state === 'play' && current" ref="exerciseEl" class="card exercise-card" :class="{ shake: feedback && !feedback.correct }">
      <button v-if="interactive && !feedback" class="help-btn" :aria-label="current.coach?.length ? 'Anleitung nochmal zeigen' : 'Hilfe'" @click="helpButton">?</button>
      <ExerciseView :key="`${current.id}-${attempt}`" :exercise="current" :locked="!!feedback" @change="response = $event" @tool="onTool" @reacted="game.discover($event.id)" />
      <p v-if="showHelp" class="note help-note">{{ current.hint || HELP[current.type] }}</p>
      <CoachOverlay v-if="interactive && !feedback && coachIndex >= 0 && current.coach" :steps="current.coach" :index="coachIndex" :root="exerciseEl"
        @next="coachIndex++" @skip="coachIndex = -1" />
      <div v-if="feedback" class="feedback" :class="feedback.correct ? 'ok' : 'bad'" role="status">
        <strong class="feedback-title">
          <PixelSprite :sprite="feedback.correct ? 'check' : 'cross'" :scale="3" />
          {{ feedback.correct ? 'Richtig!' : 'Leider falsch.' }}
          <span v-if="feedback.correct" class="sparkles" aria-hidden="true">
            <PixelSprite v-for="k in 3" :key="k" sprite="sparkle" :scale="3" />
          </span>
        </strong>
        <p v-if="!feedback.correct">Lösung: <InlineText v-if="current.format !== 'code'" :text="feedback.solution" /><template v-else>{{ feedback.solution }}</template></p>
        <p><InlineText :text="feedback.explanation" /></p>
        <button class="primary" @click="next">Weiter</button>
      </div>
      <button v-else class="primary" data-tool="check" :disabled="response == null" @click="check">Prüfen</button>
    </section>

    <section v-else-if="state === 'failed'" class="card center">
      <h1>Keine Herzen mehr</h1>
      <p>Kein Problem – starte die Lektion einfach neu. Fehler gehören zum Lernen.</p>
      <button class="primary" @click="start">Nochmal versuchen</button>
    </section>

    <section v-else-if="state === 'done'" class="card center">
      <h1>Geschafft!</h1>
      <p class="result-stars" role="img" :aria-label="`${stars} von 3 Sternen`">
        <PixelSprite v-for="k in 3" :key="k" :sprite="k <= stars ? 'star' : 'star-empty'" :scale="5" />
      </p>
      <p>{{ xpGained ? `+${xpGained} XP` : 'Wiederholt – keine neuen XP' }} · {{ mistakes === 0 ? 'Fehlerfrei!' : `${mistakes} Fehler` }}</p>
      <button class="primary" @click="router.push(`${areaPath}?done=${lessonId}`)">Zurück zur Karte</button>
      <!-- Level-up and new achievements, right after the result. -->
      <RewardDialog v-if="game.pendingRewards" :rewards="game.pendingRewards" @close="game.markRewardsSeen()" />
    </section>
  </div>
</template>
