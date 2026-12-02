<script setup lang="ts">
import { findGlossaryEntry } from '#shared/glossary'

/**
 * Panneau d'explication d'un mot du métier : il monte du bas de l'écran sur mobile,
 * s'affiche au centre sur grand écran. <dialog> natif : focus piégé, Échap pour fermer,
 * focus rendu au mot cliqué à la fermeture.
 */
const termId = useGlossaryTerm()
const entry = computed(() => (termId.value ? findGlossaryEntry(termId.value) : undefined))
const dialog = useTemplateRef<HTMLDialogElement>('dialog')

watch(entry, (e) => {
  const d = dialog.value
  if (!d) return
  if (e && !d.open) d.showModal()
  else if (!e && d.open) d.close()
})

const close = () => dialog.value?.close()
// Un clic sur le voile (en dehors du contenu) ferme le panneau.
const onClick = (event: MouseEvent) => event.target === dialog.value && close()

const route = useRoute()
watch(() => route.fullPath, () => { termId.value = null })
</script>

<template>
  <dialog ref="dialog" class="sheet" aria-labelledby="glossary-title" @close="termId = null" @click="onClick">
    <div v-if="entry" class="sheet__inner">
      <div class="sheet__head">
        <h2 id="glossary-title" class="sheet__title">{{ entry.term }}</h2>
        <button type="button" class="sheet__close" @click="close">
          <Icon name="lucide:x" aria-hidden="true" />
          <span class="visually-hidden">Fermer</span>
        </button>
      </div>
      <div v-if="entry.diagram" class="sheet__diagram">
        <PartDiagram :name="entry.diagram" :active="entry.part" />
      </div>
      <p class="sheet__text">{{ entry.definition }}</p>
    </div>
  </dialog>
</template>

<style scoped>
.sheet {
  position: fixed;
  inset: auto 0 0 0;
  width: 100%;
  max-width: 560px;
  max-height: 90dvh;
  margin: 0 auto;
  padding: 0;
  border: 0;
  border-radius: 28px 28px 0 0;
  background: var(--c-bg);
  color: var(--c-ink);
  box-shadow: 0 -12px 40px rgb(20 24 28 / 0.2);
  overflow-y: auto;
  overscroll-behavior: contain;
}
.sheet::backdrop { background: rgb(20 24 28 / 0.35); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px); }

.sheet__inner {
  display: grid;
  gap: 16px;
  padding: 10px max(20px, env(safe-area-inset-left)) max(24px, env(safe-area-inset-bottom)) max(20px, env(safe-area-inset-right));
}
/* Poignée, comme les feuilles de l'iPhone */
.sheet__inner::before {
  content: '';
  justify-self: center;
  width: 40px;
  height: 5px;
  border-radius: 999px;
  background: var(--c-line);
}

.sheet__head { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.sheet__title { font-size: var(--fs-h3); }
.sheet__close {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  margin-right: -8px;
  border: 0;
  border-radius: 999px;
  background: var(--c-surface);
  color: var(--c-ink);
}
.sheet__close svg { width: 20px; height: 20px; }

.sheet__diagram {
  padding: 12px;
  border-radius: var(--radius);
  background: linear-gradient(180deg, #eef4f9 0%, #f8fafc 100%);
}
.sheet__diagram :deep(svg) { max-height: 34vh; margin-inline: auto; }
.sheet__text { font-size: var(--fs-body); line-height: 1.6; }

@media (prefers-reduced-motion: no-preference) {
  .sheet[open] { animation: sheet-up 280ms var(--ease-out); }
}
@keyframes sheet-up { from { transform: translateY(32px); opacity: 0; } }

@media (min-width: 640px) {
  .sheet { inset: 0; height: fit-content; margin: auto; border-radius: 28px; }
  .sheet__inner { padding: 24px 28px 28px; }
  .sheet__inner::before { display: none; }
}
</style>
