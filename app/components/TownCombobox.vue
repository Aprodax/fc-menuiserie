<script setup lang="ts">
import { type Commune, type CommuneIndex, type CommuneRow, buildIndex, formatCommune, searchCommunes } from '#shared/communes'

/**
 * Champ « Commune » avec suggestions instantanées (nom ou code postal), limitées à l'Aquitaine.
 * La liste des communes (~23 Ko compressés) n'est chargée qu'au premier passage dans le champ, puis la
 * recherche se fait dans le navigateur. Motif « combobox » de l'ARIA : flèches pour parcourir,
 * Entrée pour choisir, Échap pour fermer.
 */
const props = defineProps<{ id: string, invalid?: boolean, describedby?: string }>()
const model = defineModel<string>({ required: true })
const emit = defineEmits<{ blur: [], select: [] }>()

const listId = `${props.id}-list`
const results = ref<Commune[]>([])
const noMatch = ref(false)
const open = ref(false)
const active = ref(-1)
const announce = ref('')

// Chargée une fois pour toute la page, au premier focus (ou à la première frappe).
let index: Promise<CommuneIndex> | undefined
const loadIndex = () => (index ??= import('#shared/data/communes-aquitaine.json')
  .then(m => buildIndex(m.default as CommuneRow[])))

async function onInput() {
  const q = model.value.trim()
  if (q.length < 2 && !/^\d$/.test(q)) {
    noMatch.value = false
    open.value = false
    results.value = []
    return
  }
  const found = searchCommunes(await loadIndex(), q)
  if (model.value.trim() !== q) return // une frappe plus récente a pris le relais
  results.value = found
  active.value = -1
  noMatch.value = found.length === 0
  open.value = true
  announce.value = found.length
    ? `${found.length} commune${found.length > 1 ? 's' : ''} proposée${found.length > 1 ? 's' : ''}, flèche du bas pour parcourir.`
    : 'Aucune commune d’Aquitaine ne correspond.'
}

function choose(c: Commune) {
  model.value = formatCommune(c)
  open.value = false
  announce.value = `${formatCommune(c)} sélectionnée.`
  emit('select')
}

function onKeydown(event: KeyboardEvent) {
  if (!open.value || results.value.length === 0) {
    if (event.key === 'ArrowDown' && results.value.length) open.value = true
    return
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    active.value = (active.value + 1) % results.value.length
  }
  else if (event.key === 'ArrowUp') {
    event.preventDefault()
    active.value = active.value <= 0 ? results.value.length - 1 : active.value - 1
  }
  else if (event.key === 'Enter' && active.value >= 0) {
    event.preventDefault() // choisir la commune, pas envoyer le formulaire
    choose(results.value[active.value]!)
  }
  else if (event.key === 'Escape') {
    event.preventDefault()
    open.value = false
  }
}

function onBlur() {
  open.value = false
  emit('blur')
}

const optionId = (i: number) => `${props.id}-option-${i}`

// Sur téléphone, le clavier occupe le bas de l'écran : on remonte le champ pour laisser
// la place aux suggestions (la marge sous l'en-tête vient de scroll-padding-top).
const input = useTemplateRef<HTMLInputElement>('input')
watch(open, (isOpen) => {
  if (!isOpen || !input.value || !window.matchMedia('(max-width: 959px)').matches) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const target = input.value.closest<HTMLElement>('.field') ?? input.value // libellé compris
  target.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
})
</script>

<template>
  <div class="combo">
    <input
      ref="input"
      :id="id"
      v-model="model"
      type="text"
      name="town"
      maxlength="70"
      autocomplete="off"
      inputmode="search"
      placeholder="Nom ou code postal"
      required
      role="combobox"
      aria-autocomplete="list"
      :aria-expanded="open"
      :aria-controls="listId"
      :aria-activedescendant="open && active >= 0 ? optionId(active) : undefined"
      :aria-invalid="invalid"
      :aria-describedby="describedby"
      @focus="loadIndex"
      @input="onInput"
      @keydown="onKeydown"
      @blur="onBlur"
    >
    <ul v-show="open" :id="listId" role="listbox" class="combo__list" aria-label="Communes proposées">
      <li v-if="noMatch" class="combo__empty" role="presentation">
        Aucune commune d’Aquitaine ne correspond. Nous intervenons à Bordeaux et en Aquitaine.
      </li>
      <li
        v-for="(c, i) in results"
        :id="optionId(i)"
        :key="`${c.name}-${c.postalCode}`"
        role="option"
        :aria-selected="i === active"
        class="combo__option"
        :class="{ 'is-active': i === active }"
        @mousedown.prevent="choose(c)"
      >
        <span class="combo__name">{{ c.name }}</span>
        <span class="combo__cp tabular">{{ c.postalCode }}</span>
      </li>
    </ul>
    <p class="visually-hidden" aria-live="polite">{{ announce }}</p>
  </div>
</template>

<style scoped>
.combo { position: relative; }

.combo__list {
  position: absolute;
  z-index: 20;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  max-height: 300px;
  overflow-y: auto;
  padding: 6px;
  list-style: none;
  border: 1px solid var(--c-line);
  border-radius: var(--radius-sm);
  background: var(--c-bg);
  box-shadow: 0 12px 32px -12px rgb(20 24 28 / 0.3);
}
.combo__option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 44px;
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
}
.combo__option:hover, .combo__option.is-active { background: var(--c-surface); }
.combo__option.is-active { box-shadow: inset 3px 0 0 var(--c-accent); }
.combo__name { font-weight: 500; }
.combo__empty { padding: 10px 12px; color: var(--c-ink-2); font-size: var(--fs-small); }
.combo__cp { color: var(--c-ink-2); font-size: var(--fs-small); }
</style>
