<!-- Placeholder page of a bottom-nav entry that comes in a later milestone. -->
<script setup>
defineProps({ title: String, text: String })
</script>

<template>
  <main class="page">
    <h1>{{ title }}</h1>
    <section class="card">
      <p>{{ text }}</p>
      <p class="hint">Kommt bald.</p>
    </section>
  </main>
</template>
