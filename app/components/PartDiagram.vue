<!--
  Schémas des menuiseries, vue de face (vitrage : vue en coupe), dans le style du dessin
  de l'accueil. La pièce désignée par `active` est mise en évidence en cuivre.
  Convention : `.f` = forme pleine (colorée en cuivre si active), `.s` = trait (idem).
-->
<script setup lang="ts">
import type { DiagramName } from '#shared/glossary'

const props = defineProps<{ name: DiagramName, active?: string }>()
const on = (part: string) => ({ 'is-active': props.active === part })

// Pièces trop petites pour être repérées à la couleur seule : on les entoure d'un anneau.
const spots: Partial<Record<DiagramName, Record<string, [number, number, number]>>> = {
  door: { cylindre: [252, 180, 15], gache: [270, 170, 28] },
  sliding: { fermeture: [197, 147, 26] },
}
const spot = computed(() => (props.active ? spots[props.name]?.[props.active] : undefined))

const uid = useId()
const skyId = `${uid}-sky`
const sky = computed(() => `url(#${skyId})`)
</script>

<template>
  <ShutterDrawing v-if="name === 'shutter'" :active="active" />

  <svg v-else class="dg" viewBox="0 0 400 300" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient :id="skyId" x1="0" y1="0" x2="0.35" y2="1">
        <stop offset="0" stop-color="#9cc6e8" />
        <stop offset="0.6" stop-color="#cfe3f3" />
        <stop offset="1" stop-color="#f3ece2" />
      </linearGradient>
    </defs>

    <!-- Fenêtre deux vantaux à la française, vue intérieure -->
    <g v-if="name === 'window'">
      <path class="pr f" :class="on('dormant')" fill-rule="evenodd" d="M80 20h240v260H80zM92 32v236h216V32z" />
      <g :class="on('ouvrant')">
        <path class="pr2 f" fill-rule="evenodd" d="M96 36h102v228H96zM110 50v200h74V50z" />
        <path class="pr2 f" fill-rule="evenodd" d="M202 36h102v228H202zM216 50v200h74V50z" />
      </g>
      <rect :fill="sky" x="110" y="50" width="74" height="200" />
      <rect :fill="sky" x="216" y="50" width="74" height="200" />
      <g :class="on('joint')">
        <rect class="joint s" x="94" y="34" width="106" height="232" />
        <rect class="joint s" x="200" y="34" width="106" height="232" />
      </g>
      <g :class="on('paumelle')">
        <rect class="metal f" x="88" y="62" width="10" height="24" rx="2" />
        <rect class="metal f" x="88" y="214" width="10" height="24" rx="2" />
        <rect class="metal f" x="302" y="62" width="10" height="24" rx="2" />
        <rect class="metal f" x="302" y="214" width="10" height="24" rx="2" />
      </g>
      <g :class="on('cremone')">
        <path class="rod s" d="M191 44v212" />
        <rect class="metal f" x="186" y="136" width="10" height="40" rx="3" />
      </g>
    </g>

    <!-- Baie coulissante deux vantaux -->
    <g v-else-if="name === 'sliding'">
      <path class="pr f" fill-rule="evenodd" d="M40 30h320v240H40zM50 40v220h300V40z" />
      <g :class="on('vantail')">
        <path class="pr2 f" fill-rule="evenodd" d="M196 46h150v206H196zM208 58v182h126V58z" />
        <path class="pr f" fill-rule="evenodd" d="M54 46h150v206H54zM66 58v182h126V58z" />
      </g>
      <rect :fill="sky" x="208" y="58" width="126" height="182" />
      <rect :fill="sky" x="66" y="58" width="126" height="182" />
      <rect class="metal f" :class="on('fermeture')" x="194" y="130" width="7" height="34" rx="3" />
      <rect class="rail f" :class="on('rail')" x="50" y="258" width="300" height="8" />
      <g :class="on('roulette')">
        <circle class="metal f" cx="84" cy="255" r="7" />
        <circle class="metal f" cx="174" cy="255" r="7" />
        <circle class="metal f" cx="226" cy="255" r="7" />
        <circle class="metal f" cx="316" cy="255" r="7" />
      </g>
    </g>

    <!-- Porte d'entrée, vue intérieure -->
    <g v-else-if="name === 'door'">
      <path class="pr f" fill-rule="evenodd" d="M120 20h160v262H120zM132 32v250h136V32z" />
      <rect class="leaf f" x="136" y="36" width="128" height="246" />
      <rect :fill="sky" x="160" y="60" width="20" height="150" />
      <g :class="on('ferme-porte')">
        <rect class="metal f" x="150" y="42" width="64" height="12" rx="3" />
        <path class="rod s" d="M214 48l38-8" />
      </g>
      <g :class="on('paumelle')">
        <rect class="metal f" x="128" y="70" width="10" height="22" rx="2" />
        <rect class="metal f" x="128" y="150" width="10" height="22" rx="2" />
        <rect class="metal f" x="128" y="230" width="10" height="22" rx="2" />
      </g>
      <g :class="on('serrure')">
        <path class="rod s" d="M252 48v226" />
        <rect class="metal f" x="248" y="56" width="10" height="12" rx="2" />
        <rect class="metal f" x="248" y="252" width="10" height="12" rx="2" />
        <rect class="metal f" x="244" y="148" width="16" height="44" rx="3" />
        <rect class="metal f" x="224" y="156" width="22" height="7" rx="3" />
      </g>
      <circle class="cyl f" :class="on('cylindre')" cx="252" cy="180" r="5" />
      <rect class="metal f" :class="on('gache')" x="266" y="150" width="8" height="40" rx="2" />
      <rect class="sill f" :class="on('seuil')" x="108" y="282" width="184" height="10" rx="2" />
    </g>

    <!-- Double vitrage, vue en coupe -->
    <g v-else-if="name === 'glazing'">
      <text class="legend" x="118" y="290" text-anchor="middle">Extérieur</text>
      <text class="legend" x="282" y="290" text-anchor="middle">Intérieur</text>
      <rect class="gas f" :class="on('gaz')" x="168" y="30" width="64" height="236" />
      <g :class="on('buee')">
        <circle class="drop f" cx="186" cy="80" r="4" /><circle class="drop f" cx="210" cy="104" r="3" />
        <circle class="drop f" cx="196" cy="140" r="5" /><circle class="drop f" cx="218" cy="176" r="3" />
        <circle class="drop f" cx="184" cy="200" r="4" /><circle class="drop f" cx="212" cy="226" r="4" />
      </g>
      <g :class="on('verre')">
        <rect class="glass f" x="152" y="22" width="16" height="252" />
        <rect class="glass f" x="232" y="22" width="16" height="252" />
      </g>
      <g :class="on('intercalaire')">
        <rect class="pr f" x="168" y="22" width="64" height="12" />
        <rect class="pr f" x="168" y="262" width="64" height="12" />
      </g>
    </g>

    <!-- Porte de garage sectionnelle, vue intérieure -->
    <g v-else-if="name === 'garage'">
      <path class="wall s" d="M40 40h320v234H40z" />
      <rect class="pr f" :class="on('moteur')" x="176" y="6" width="48" height="16" rx="3" />
      <g :class="on('ressort')">
        <path class="rod s" d="M70 30h260" />
        <path class="spring s" d="M120 30l6-8 6 16 6-16 6 16 6-16 6 16 6-16 6 16 6-8M220 30l6-8 6 16 6-16 6 16 6-16 6 16 6-16 6 16 6-8" />
      </g>
      <g :class="on('rail')">
        <rect class="rail f" x="44" y="40" width="10" height="234" />
        <rect class="rail f" x="346" y="40" width="10" height="234" />
      </g>
      <g :class="on('panneau')">
        <rect v-for="i in 4" :key="i" class="panel f" x="62" :y="46 + (i - 1) * 56" width="276" height="54" />
      </g>
      <g :class="on('cable')">
        <path class="cable s" d="M70 30v238M330 30v238" />
      </g>
      <g :class="on('galet')">
        <circle v-for="i in 4" :key="`g${i}`" class="metal f" cx="49" :cy="70 + (i - 1) * 56" r="6" />
        <circle v-for="i in 4" :key="`d${i}`" class="metal f" cx="351" :cy="70 + (i - 1) * 56" r="6" />
      </g>
    </g>

    <circle v-if="spot" class="spot is-active" :cx="spot[0]" :cy="spot[1]" :r="spot[2]" />
  </svg>
</template>

<style scoped>
.dg { width: 100%; height: auto; }
.pr { fill: var(--c-anthracite); }
.pr2 { fill: #4b5257; }
.leaf { fill: #4b5257; }
.metal { fill: #9aa0a5; }
.cyl { fill: #d7dadd; }
.rail { fill: #6b7278; }
.sill { fill: #c9ced2; }
.joint { fill: none; stroke: #1b1d1f; stroke-width: 2; }
.rod { fill: none; stroke: #9aa0a5; stroke-width: 3; stroke-linecap: round; }
.gas { fill: #e3eef7; }
.drop { fill: #b9c6d0; }
.glass { fill: #bcd7ec; }
.wall { fill: none; stroke: #c9ced2; stroke-width: 2; }
.spring { fill: none; stroke: #6b7278; stroke-width: 2.5; stroke-linejoin: round; }
.panel { fill: #dfe3e6; stroke: #b9bfc4; stroke-width: 1.5; }
.cable { fill: none; stroke: #6b7278; stroke-width: 1.5; stroke-dasharray: 4 4; }
.legend { fill: var(--c-ink-2); font-size: 15px; font-weight: 500; }
</style>
