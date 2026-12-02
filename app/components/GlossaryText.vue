<script setup lang="ts">
import type { TextSegment } from '#shared/glossary'

/** Affiche un texte découpé par splitWithTerms, avec les mots du métier cliquables. */
defineProps<{ segments: TextSegment[] }>()
const openTerm = useGlossaryTerm()
</script>

<!-- Tout sur une ligne : un retour à la ligne ajouterait des espaces parasites dans le texte. -->
<template><template v-for="(s, i) in segments" :key="i"><button v-if="s.termId" type="button" class="term" aria-haspopup="dialog" @click="openTerm = s.termId">{{ s.text }}<Icon name="lucide:circle-help" class="term__icon" aria-hidden="true" /></button><template v-else>{{ s.text }}</template></template></template>

<style scoped>
.term {
  display: inline;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  color: inherit;
  text-align: inherit;
  text-decoration: underline dotted var(--c-accent);
  text-decoration-thickness: 2px;
  text-underline-offset: 0.22em;
  cursor: pointer;
  border-radius: 3px;
}
.term:hover { text-decoration-style: solid; }
.term__icon {
  display: inline-block;
  width: 0.8em;
  height: 0.8em;
  margin-left: 0.15em;
  vertical-align: 0.05em;
  color: var(--c-accent);
}
</style>
