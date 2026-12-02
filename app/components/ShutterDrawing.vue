<!--
  Élévation d'une fenêtre équipée d'un volet roulant à mi-course, dans l'esprit
  d'une fiche technique. Deux usages :
  - accueil (`annotated`) : les pièces sont nommées, et chaque nom ouvre son explication ;
  - panneau du glossaire (`active`) : la pièce expliquée est mise en évidence.
-->
<script setup lang="ts">
const props = withDefaults(defineProps<{ active?: string, annotated?: boolean }>(), { annotated: false })

// Identifiants uniques : le dessin peut apparaître plusieurs fois sans collision d'id.
const uid = useId()
const titleId = `${uid}-title`
const skyId = `${uid}-sky`

const slats = Array.from({ length: 10 }, (_, i) => 124 + i * 13)
const on = (part: string) => ({ 'is-active': props.active === part })

const openTerm = useGlossaryTerm()
const callouts = [
  { term: 'moteur-volet', label: ['Moteur'], dot: [372, 81], line: 'M372 81L520 30', x: 528, y: 37, anchor: 'start' },
  { term: 'lames', label: ['Lames'], dot: [440, 180], line: 'M440 180h88', x: 536, y: 187, anchor: 'start' },
  { term: 'coulisses', label: ['Coulisse'], dot: [475, 340], line: 'M475 340h53', x: 536, y: 347, anchor: 'start' },
  { term: 'lame-finale', label: ['Lame', 'finale'], dot: [200, 252], line: 'M200 252L130 300', x: 122, y: 320, anchor: 'end' },
] as const
</script>

<template>
  <svg class="shutter dg" viewBox="0 0 640 480" role="group" :aria-labelledby="titleId">
    <title :id="titleId">Dessin d’un volet roulant à mi-hauteur, avec le coffre et le moteur, les lames, les coulisses et la lame finale</title>
    <defs>
      <!-- Le ciel qui se reflète dans le vitrage -->
      <linearGradient :id="skyId" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0" stop-color="#9cc6e8" />
        <stop offset="0.6" stop-color="#cfe3f3" />
        <stop offset="1" stop-color="#f3ece2" />
      </linearGradient>
    </defs>

    <!-- Fenêtre derrière le volet -->
    <path class="profile" fill-rule="evenodd" d="M172 110h296v300H172zM182 120v280h276V120z" />
    <rect class="pane" :fill="`url(#${skyId})`" x="190" y="128" width="122" height="264" />
    <rect class="pane" :fill="`url(#${skyId})`" x="328" y="128" width="122" height="264" />
    <path class="profile-line" d="M320 120v280" />
    <path class="reflect" d="M250 330l44-44M268 340l30-30M388 330l44-44M406 340l30-30" />

    <!-- Tablier du volet, descendu à mi-hauteur -->
    <g :class="on('lames')">
      <rect class="apron f" x="172" y="110" width="296" height="140" />
      <path v-for="y in slats" :key="y" class="slat" :d="`M172 ${y}h296`" />
    </g>
    <rect class="profile f" :class="on('lame-finale')" x="172" y="246" width="296" height="12" rx="2" />

    <!-- Coulisses -->
    <g :class="on('coulisse')">
      <rect class="profile f" x="158" y="104" width="14" height="306" />
      <rect class="profile f" x="468" y="104" width="14" height="306" />
    </g>

    <!-- Coffre, avec l'axe d'enroulement et le moteur tubulaire -->
    <rect class="profile f" :class="on('coffre')" x="146" y="52" width="348" height="58" rx="4" />
    <path class="axis" d="M200 81h140" />
    <circle class="axis" cx="270" cy="81" r="18" />
    <rect class="motor f" :class="on('moteur')" x="340" y="72" width="96" height="18" rx="9" />

    <!-- Appui de fenêtre -->
    <rect class="sill" x="138" y="410" width="364" height="12" rx="2" />

    <!-- Annotations : chaque nom de pièce ouvre son explication. -->
    <g v-if="annotated" class="callouts">
      <g
        v-for="c in callouts"
        :key="c.term"
        class="callout"
        role="button"
        tabindex="0"
        :aria-label="`${c.label.join(' ')} : explication`"
        aria-haspopup="dialog"
        @click="openTerm = c.term"
        @keydown.enter.prevent="openTerm = c.term"
        @keydown.space.prevent="openTerm = c.term"
      >
        <circle :cx="c.dot[0]" :cy="c.dot[1]" r="4" />
        <path :d="c.line" />
        <text v-for="(word, i) in c.label" :key="word" :x="c.x" :y="c.y + i * 26" :text-anchor="c.anchor">{{ word }}</text>
      </g>
    </g>
  </svg>
</template>

<style scoped>
.shutter { width: 100%; height: auto; }
.profile { fill: var(--c-anthracite); }
.profile-line { stroke: var(--c-anthracite); stroke-width: 10; }
.reflect { stroke: #fff; stroke-width: 4; stroke-linecap: round; opacity: 0.75; }
.apron { fill: #dfe3e6; }
.slat { stroke: #b9bfc4; stroke-width: 1.5; }
.axis { fill: none; stroke: #9aa0a5; stroke-width: 2; stroke-dasharray: 6 5; }
.motor { fill: #6b7278; }
.sill { fill: #c9ced2; }

.callout { cursor: pointer; outline: none; }
.callout circle { fill: var(--c-accent); }
.callout path { fill: none; stroke: var(--c-accent); stroke-width: 1.5; }
.callout text {
  fill: var(--c-accent);
  font-size: 24px;
  font-weight: 600;
  letter-spacing: 0.01em;
  text-decoration: underline dotted;
  text-decoration-thickness: 2px;
  text-underline-offset: 5px;
}
.callout:hover text, .callout:focus-visible text { fill: var(--c-accent-deep); text-decoration-style: solid; }
.callout:focus-visible circle { r: 7; }
</style>
