<!-- Teaching card of a lesson: title, paragraphs
     (blank line = new paragraph, `backticks` = inline code), optional code
     example and "Merke" box. Rendered as plain text nodes only, so content can
     never inject markup. -->
<script setup>
import { computed } from 'vue'
import PixelSprite from './pixel/PixelSprite.vue'
import InlineText from './InlineText.vue'

const props = defineProps({ step: Object })
const paragraphs = computed(() => props.step.text.split(/\n\s*\n/))
</script>

<template>
  <div class="learn">
    <p class="learn-label"><PixelSprite sprite="book" :scale="3" /> Lernen</p>
    <h2 v-if="step.title">{{ step.title }}</h2>
    <p v-for="(text, i) in paragraphs" :key="i"><InlineText :text="text" /></p>
    <pre v-if="step.code" class="code-block"><code>{{ step.code }}</code></pre>
    <p v-if="step.tip" class="tip"><strong>Merke:</strong>{{ " " }}<InlineText :text="step.tip" /></p>
  </div>
</template>
