<!-- Text with `backticks` marking inline code. Rendered as text nodes only,
     so content can never inject markup. -->
<script setup>
import { computed } from 'vue'

const props = defineProps({ text: { type: String, default: '' } })
// "a `b` c" -> [{ code: false, text: 'a ' }, { code: true, text: 'b' }, ...]
const parts = computed(() => props.text.split('`').map((text, i) => ({ code: i % 2 === 1, text })).filter((p) => p.text))
</script>

<template><template v-for="(p, i) in parts" :key="i"><code v-if="p.code" class="mono">{{ p.text }}</code><template v-else>{{ p.text }}</template></template></template>
