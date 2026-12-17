<script setup lang="ts">
import type {ProjectsCollectionItem} from '@nuxt/content'

const props = defineProps<{ project: Pick<ProjectsCollectionItem, 'path' | 'graphic' | 'image'>, active?: boolean }>()

const KINDS = ['orbitals', 'strata', 'nodes'] as const
// a set graphic wins, then a cover image, then a drawing picked stably from the path
const kind = computed(() => props.project.graphic ?? (props.project.image ? undefined : KINDS[hashKey(props.project.path) % KINDS.length]))

// nodes: three overlapping circles that pull apart into a connected network
const HUB = {x: 120, y: 98.7}
const NODES = [[120, 72], [97, 112], [143, 112]].map(([x, y]) => {
	const dx = x! - HUB.x, dy = y! - HUB.y, l = Math.hypot(dx, dy)
	return {x: x!, y: y!, tx: dx / l * 40, ty: dy / l * 40}
})
const seg = (a: {x: number, y: number}, b: {x: number, y: number}, ra: number, rb: number) => {
	const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy)
	return {x1: a.x + dx / l * ra, y1: a.y + dy / l * ra, x2: b.x - dx / l * rb, y2: b.y - dy / l * rb}
}
const ends = NODES.map(n => ({x: n.x + n.tx, y: n.y + n.ty}))
const LINKS = [
	...ends.map(e => seg(HUB, e, 5, 12)),
	seg(ends[0]!, ends[1]!, 12, 12), seg(ends[1]!, ends[2]!, 12, 12), seg(ends[2]!, ends[0]!, 12, 12)
]
</script>

<template>
	<div class="fig grid place-items-center" :class="{ on: active }">
		<img v-if="!kind" :src="project.image" alt="" loading="lazy" class="absolute inset-0 size-full object-contain p-2">
		<svg v-else viewBox="0 0 240 200" class="size-[78%]" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">
			<g v-if="kind === 'orbitals'">
				<g v-for="n in 6" :key="n" class="orb" :style="{ '--n': n - 1, '--s': n > 3 ? 0.6 : 1 }">
					<ellipse cx="120" cy="100" rx="80" ry="28"/>
					<circle class="electron" cx="200" cy="100" r="4" fill="currentColor" stroke="none"/>
				</g>
				<circle class="nucleus" cx="120" cy="100" r="7" fill="currentColor" stroke="none"/>
			</g>
			<g v-else-if="kind === 'strata'" class="strata">
				<path v-for="n in 7" :key="n" d="M120 24 204 172H36Z" :style="{ '--n': n - 1 }"/>
			</g>
			<g v-else class="nodes">
				<line v-for="(l, k) in LINKS" :key="k" v-bind="l" pathLength="1" :style="{ '--n': k }"/>
				<circle
					v-for="(c, k) in NODES"
					:key="k"
					:cx="c.x"
					:cy="c.y"
					r="40"
					:style="{ '--tx': `${c.tx}px`, '--ty': `${c.ty}px`, '--n': k }"
				/>
				<circle class="hub" :cx="HUB.x" :cy="HUB.y" r="3" fill="currentColor" stroke="none"/>
			</g>
		</svg>
	</div>
</template>

<style scoped>
/* dotted plate with registration corners that give way when the drawing moves */
.fig {
	position: relative;
	background: radial-gradient(color-mix(in srgb, currentColor 24%, transparent) 0.65px, transparent 0.85px) 0 0 / 4px 4px;
}
.fig::before {
	content: '';
	position: absolute;
	inset: 0;
	border: 1px solid;
	--ends: black 10px, transparent 10px calc(100% - 10px), black 0;
	mask: linear-gradient(to right, var(--ends)) intersect, linear-gradient(var(--ends));
	transition: inset 0.7s var(--ease-overshoot);
}
.on::before { inset: -6px; }
svg * { vector-effect: non-scaling-stroke; transform-box: view-box; }

/* six crowded orbits settle into three nested pairs carrying electrons */
.orb {
	transform-origin: 120px 100px;
	rotate: calc(var(--n) * 30deg);
	transition: rotate 1s var(--ease-overshoot) calc(var(--n) * 45ms), scale 0.8s var(--ease-settle) calc(var(--n) * 45ms);
}
.on .orb { rotate: calc(var(--n) * 60deg + 20deg); scale: var(--s); }
.electron, .nucleus, .hub { transform-box: fill-box; transform-origin: center; }
.electron { scale: 0; transition: scale 0.5s var(--ease-overshoot); }
.on .electron { scale: 1; transition-delay: calc(0.35s + var(--n) * 45ms); }
.nucleus { transition: scale 0.6s var(--ease-overshoot); }
.on .nucleus { scale: 1.4; }

/* concentric strata lean into a stepped pyramid */
.strata path {
	transform-origin: 120px 122.7px;
	scale: calc(1 - var(--n) * 0.135);
	transition: translate 0.9s var(--ease-overshoot) calc(var(--n) * 50ms);
}
.on .strata path { translate: calc(var(--n) * 1.2px) calc(var(--n) * -6.5px); }

/* overlapping circles shrink apart, then the links draw between them */
.nodes circle:not(.hub) {
	transform-box: fill-box;
	transform-origin: center;
	transition: translate 0.9s var(--ease-overshoot) calc(var(--n) * 50ms), scale 0.7s var(--ease-settle) calc(var(--n) * 50ms);
}
.on .nodes circle:not(.hub) { translate: var(--tx) var(--ty); scale: 0.3; }
/* opacity too: WebKit leaves dash slivers when pathLength meets non-scaling strokes */
.nodes line { stroke-dasharray: 1 2; stroke-dashoffset: 1; opacity: 0; transition: stroke-dashoffset 0.3s, opacity 0.2s; }
.on .nodes line { stroke-dashoffset: 0; opacity: 1; transition: stroke-dashoffset 0.6s var(--ease-settle) calc(0.4s + var(--n) * 60ms), opacity 0.1s calc(0.4s + var(--n) * 60ms); }
.hub { scale: 0; transition: scale 0.4s var(--ease-settle); }
.on .hub { scale: 1; transition: scale 0.5s var(--ease-overshoot) 0.35s; }

@media (prefers-reduced-motion: reduce) {
	.fig, .fig *, .fig::before { transition-duration: 0.01ms !important; transition-delay: 0s !important; }
}
</style>
