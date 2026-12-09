<!-- Coach bubble for interactive exercises: highlights the control of the
     current step (`[data-tool=…]` inside `root`) and explains it. Steps with
     `until: tap` have „Weiter“; others end when the exercise reports the event.
     „Überspringen“ is always there; the other controls stay usable. -->
<script setup>
import { watch, onBeforeUnmount, nextTick } from 'vue'

const props = defineProps({ steps: Array, index: Number, root: Object })
const emit = defineEmits(['next', 'skip'])

let marked = []
function unmark() { marked.forEach((el) => el.classList.remove('coach-target')); marked = [] }
async function mark() {
  unmark()
  await nextTick()
  const step = props.steps[props.index]
  if (!step || !props.root) return
  marked = [...props.root.querySelectorAll(`[data-tool="${step.target}"]`)]
  marked.forEach((el) => el.classList.add('coach-target'))
  marked[0]?.scrollIntoView?.({ block: 'nearest', behavior: 'auto' })
}
watch(() => [props.index, props.steps, props.root], mark, { immediate: true })
onBeforeUnmount(unmark)
</script>

<template>
  <div v-if="steps[index]" class="coach" role="status">
    <p class="coach-count">Schritt {{ index + 1 }}/{{ steps.length }}</p>
    <p class="coach-text">{{ steps[index].text }}</p>
    <div class="row">
      <button v-if="steps[index].until === 'tap'" class="coach-next" @click="emit('next')">Weiter</button>
      <button class="coach-skip" @click="emit('skip')">Überspringen</button>
    </div>
  </div>
</template>
