<!-- Dev-only content review: areas → lessons → learn cards and exercises with
     solution, explanation and checker warnings. Filter: #/review?area=<id> -->
<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { areas, hasLesson, lessonFileIds, loadLesson } from '../content/index.js'
import { outlines } from '../content/outlines.dev.js'
import { checkLesson, checkOutline } from '../content/checks.js'
import LearnCard from '../components/LearnCard.vue'
import InlineText from '../components/InlineText.vue'
import { solutionText } from '../lib/grade.js'

const route = useRoute()
const areaFilter = computed(() => route.query.area || null)
const shownAreas = computed(() => areas.filter((a) => !areaFilter.value || a.id === areaFilter.value))

// "area/lesson" -> { lesson } | { error }
const lessons = ref({})
const key = (a, l) => `${a.id}/${l}`

function outlineLessons(a) {
  const o = outlines[a.id]
  if (o?.success) return o.data.lessons
  return a.lessons.map((id) => ({ id, title: id }))
}

function warningsOf(a) {
  const o = outlines[a.id]
  if (!o) return []
  if (!o.success) return [`outline.json ungültig: ${o.error.message}`]
  return checkOutline(a, o.data, lessonFileIds(a.id))
}

watch(shownAreas, async () => {
  for (const a of shownAreas.value) for (const l of outlineLessons(a)) {
    const k = key(a, l.id)
    if (lessons.value[k] || !hasLesson(a.id, l.id)) continue
    try { lessons.value[k] = { lesson: await loadLesson(a.id, l.id) } }
    catch (e) { lessons.value[k] = { error: e.message } }
  }
}, { immediate: true })
</script>

<template>
  <main class="page review">
    <h1>Inhalte prüfen</h1>
    <nav class="row wrap">
      <RouterLink to="/review" class="button" :class="{ sel: !areaFilter }">Alle</RouterLink>
      <RouterLink v-for="a in areas" :key="a.id" :to="{ path: '/review', query: { area: a.id } }" class="button" :class="{ sel: areaFilter === a.id }">
        {{ a.title }}
      </RouterLink>
    </nav>
    <p v-if="!areas.length" class="note">Noch keine Gebiete.</p>
    <p v-else-if="!shownAreas.length" class="note">Kein Gebiet mit der ID „{{ areaFilter }}“.</p>

    <section>
      <div v-for="a in shownAreas" :key="a.id" class="card">
        <h3>{{ a.title }} <small class="hint">({{ a.id }}{{ outlines[a.id] ? '' : ', ohne Gliederung' }})</small></h3>
        <p class="hint">{{ a.description }} · Alter {{ a.audience.minAge }}–{{ a.audience.maxAge }}<template v-if="a.unlock.after?.length"> · nach {{ a.unlock.after.join(', ') }}</template></p>
        <ul v-if="warningsOf(a).length" class="warn-box">
          <li v-for="m in warningsOf(a)" :key="m">⚠ {{ m }}</li>
        </ul>

        <details v-for="l in outlineLessons(a)" :key="l.id" class="review-lesson" :open="!!areaFilter">
          <summary>
            <strong>{{ l.title }}</strong> <code>{{ l.id }}</code>
            <span v-if="!hasLesson(a.id, l.id)" class="status">✗ fehlt noch</span>
            <span v-else-if="!a.lessons.includes(l.id)" class="status">⚠ nicht in area.json eingetragen</span>
          </summary>
          <p v-if="l.topic" class="hint">{{ l.topic }}</p>
          <ul v-if="l.goals"><li v-for="g in l.goals" :key="g">{{ g }}</li></ul>

          <template v-if="lessons[key(a, l.id)]?.error">
            <p class="warn-box">⚠ {{ lessons[key(a, l.id)].error }}</p>
          </template>
          <template v-else-if="lessons[key(a, l.id)]">
            <p><em><InlineText :text="lessons[key(a, l.id)].lesson.intro" /></em></p>
            <p v-for="m in checkLesson(lessons[key(a, l.id)].lesson)" :key="m" class="warn-box">⚠ {{ m }}</p>
            <ol class="review-exercises">
              <li v-for="ex in lessons[key(a, l.id)].lesson.steps" :key="ex.id" :class="{ 'fmt-code': ex.format === 'code' }">
                <template v-if="ex.type === 'learn'">
                  <p><code>{{ ex.id }}</code> · Lernkarte</p>
                  <LearnCard :step="ex" />
                </template>
                <template v-else>
                <p><code>{{ ex.id }}</code> · {{ ex.type }}<template v-if="ex.format === 'code'"> · Code</template></p>
                <p class="review-prompt"><InlineText :text="ex.type === 'truefalse' ? ex.statement : ex.prompt" /></p>
                <pre v-if="ex.code" class="code-block"><code>{{ ex.code }}</code></pre>
                <p v-if="ex.type === 'gap'" class="gap-text">{{ ex.text }}</p>
                <ul v-if="ex.type === 'choice' || ex.type === 'multi'">
                  <li v-for="(o, i) in ex.options" :key="i" class="option-line">
                    {{ (ex.type === 'choice' ? ex.answer === i : ex.answers.includes(i)) ? '✓' : '·' }} <span class="answer">{{ o }}</span>
                  </li>
                </ul>
                <p v-if="ex.type === 'gap' && ex.distractors.length">Ablenker: <span class="answer">{{ ex.distractors.join(', ') }}</span></p>
                <p><strong>Lösung:</strong> <span class="answer">{{ ex.type === 'input' ? ex.answers.join(' | ') : solutionText(ex) }}</span></p>
                <p v-if="ex.type === 'lab'">Regal: {{ ex.shelf.join(', ') }}<template v-if="ex.tools.length"> · Geräte: {{ ex.tools.join(', ') }}</template></p>
                <ol v-if="ex.coach" class="review-coach"><li v-for="(c, k) in ex.coach" :key="k">Coach <code>{{ c.target }}</code> bis <code>{{ c.until }}</code>: {{ c.text }}</li></ol>
                <p><strong>Erklärung:</strong> <InlineText :text="ex.explanation" /></p>
                </template>
              </li>
            </ol>
          </template>
        </details>
      </div>
    </section>
  </main>
</template>
