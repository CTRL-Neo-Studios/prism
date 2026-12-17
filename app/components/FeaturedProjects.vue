<script setup lang="ts">
import type {ProjectsCollectionItem} from '@nuxt/content'

const props = defineProps<{ projects: Pick<ProjectsCollectionItem, 'path' | 'title' | 'description' | 'graphic'>[] }>()

const active = ref(0)
const origin = ref(props.projects.map(() => '0%'))
const flashes = ref(props.projects.map(() => 0))
const delays = ref(props.projects.map(() => 0))

// crimson leaves through the edge facing the new card and enters through the edge facing the old one,
// lighting each joint it passes on the way
function focus(i: number) {
	const from = active.value
	if (i === from || i < 0) return
	const forward = i > from
	origin.value[from] = forward ? '100%' : '0%'
	origin.value[i] = forward ? '0%' : '100%'
	for (let j = Math.min(from, i); j < Math.max(from, i); j++) {
		delays.value[j] = (forward ? j - from : from - 1 - j) * 110
		flashes.value[j]!++
	}
	active.value = i
}

// touch has no hover: the card crossing the middle of the screen takes the crimson
const root = useTemplateRef<HTMLElement>('root')
let io: IntersectionObserver | undefined
onMounted(() => {
	if (!matchMedia('(hover: none) and (max-width: 63.99rem)').matches) return
	const cards = [...root.value!.querySelectorAll<HTMLElement>('[data-card]')]
	io = new IntersectionObserver(entries => {
		for (const e of entries) if (e.isIntersecting) focus(cards.indexOf(e.target as HTMLElement))
	}, {rootMargin: '-45% 0px -45% 0px'})
	cards.forEach(c => io!.observe(c))
})
onBeforeUnmount(() => io?.disconnect())

// Vertex: three overlapping circles that pull apart into a connected network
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
	<div ref="root" class="grid gap-x-0.5 gap-y-6 lg:grid-cols-3 lg:gap-y-0.5">
		<NuxtLink
			v-for="(project, i) in projects"
			:key="project.path"
			:to="project.path"
			data-card
			class="card row-span-2 grid grid-rows-subgrid gap-y-0.5"
			:class="{ on: i === active }"
			:style="{ '--o': origin[i] }"
			@pointerenter="focus(i)"
			@focus="focus(i)"
		>
			<div class="top notched px-5 pt-5 pb-6 sm:px-6">
				<div class="flex items-start justify-between gap-3">
					<h3 class="text-2xl font-medium tracking-[-0.045em] wrap-anywhere">{{ project.title }}</h3>
					<span class="caption soft pt-1.5">{{ String(i + 1).padStart(3, '0') }}</span>
				</div>
				<div class="fig mt-6 grid place-items-center">
					<svg viewBox="0 0 240 200" class="w-[78%]" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">
						<g v-if="project.graphic === 'orbitals'" class="orbitals">
							<g v-for="n in 6" :key="n" class="orb" :style="{ '--n': n - 1, '--s': n > 3 ? 0.6 : 1 }">
								<ellipse cx="120" cy="100" rx="80" ry="28"/>
								<circle class="electron" cx="200" cy="100" r="4" fill="currentColor" stroke="none"/>
							</g>
							<circle class="nucleus" cx="120" cy="100" r="7" fill="currentColor" stroke="none"/>
						</g>
						<g v-else-if="project.graphic === 'strata'" class="strata">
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
			</div>
			<div class="strip notched flex items-center justify-between gap-5 px-5 py-5 sm:px-6">
				<p class="text-sm/5 text-pretty">{{ project.description }}</p>
				<span class="handle" aria-hidden="true"><i/><UIcon name="i-lucide-arrow-right" class="size-5"/></span>
			</div>
			<i
				v-if="i < projects.length - 1"
				:key="`${i}-${flashes[i]}`"
				class="joint"
				:class="{ lit: flashes[i] }"
				:style="{ '--d': `${delays[i]}ms` }"
			/>
		</NuxtLink>
	</div>
</template>

<style scoped>
.card {
	--ink: var(--ui-text-highlighted);
	--soft: var(--ui-text-muted);
	position: relative;
	color: var(--ink);
	transition: color 0.3s 0.15s;
}
.card.on { --ink: var(--ui-text-inverted); --soft: var(--ui-text-inverted); }
.card:focus-visible { outline: 2px solid var(--ui-primary); outline-offset: 4px; }
.soft { color: var(--soft); transition: color 0.3s 0.15s; }

.top, .strip { position: relative; isolation: isolate; overflow: hidden; background: var(--ui-bg-muted); }
.top::before, .strip::before {
	content: '';
	position: absolute;
	inset: 0 -15%;
	z-index: -1;
	background: var(--ui-primary);
	transform: skewX(-12deg) scaleX(0);
	transform-origin: var(--o) 50%;
	transition: transform 0.45s var(--ease-settle);
}
.strip::before { background: color-mix(in oklab, var(--ui-primary) 86%, var(--ui-bg-inverted)); }
.on :is(.top, .strip)::before { transform: skewX(-12deg) scaleX(1); transition: transform 0.7s var(--ease-settle) 0.14s; }
.on .strip::before { transition-delay: 0.2s; }

/* the lower strip lifts away a little on hover and pulls further on press */
.strip { transition: transform 0.5s var(--ease-overshoot); }
.card:hover .strip { transform: translateY(2px); }
.card:active .strip { transform: translateY(6px); transition-duration: 0.09s; }

.handle { position: relative; display: grid; place-items: center; flex: none; width: 1.25rem; height: 1.5rem; }
.handle > i {
	width: 2px;
	height: 22px;
	background: radial-gradient(circle, currentColor 1px, transparent 1.3px) 0 0 / 2px 6px;
	transition: scale 0.4s var(--ease-settle), opacity 0.3s;
}
.handle > :last-child { position: absolute; opacity: 0; translate: -0.5rem 0; transition: translate 0.6s var(--ease-overshoot), opacity 0.3s; }
.on .handle > i { scale: 1 0.2; opacity: 0; }
.on .handle > :last-child { opacity: 1; translate: none; transition-delay: 0.25s; }

/* dotted plate with registration corners that give way when the drawing moves */
.fig {
	position: relative;
	aspect-ratio: 6 / 5;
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
.on .fig::before { inset: -6px; }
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

/* the diamond where four notches meet; it lights as the crimson passes through */
.joint {
	display: none;
	position: absolute;
	grid-row: 2;
	top: -1px;
	right: -1px;
	z-index: 1;
	width: 0.75rem;
	aspect-ratio: 1;
	translate: 50% -50%;
	rotate: 45deg;
	background: var(--ui-text-highlighted);
	pointer-events: none;
}
.lit { animation: lit 0.8s var(--ease-settle) calc(0.08s + var(--d)) both; }
@keyframes lit {
	30% { background: var(--print); scale: 1.6; box-shadow: 0 0 14px 2px var(--print); }
}

@media (min-width: 64rem) {
	.joint { display: block; }
}
/* stacked on narrow screens, so the crimson travels down instead of across */
@media (max-width: 63.99rem) {
	.top::before, .strip::before { inset: 0; transform: scaleY(0); transform-origin: 50% var(--o); }
	.on :is(.top, .strip)::before { transform: scaleY(1); }
}
@media (prefers-reduced-motion: reduce) {
	.card *, .card *::before { transition-duration: 0.01ms !important; transition-delay: 0s !important; }
	.lit { animation: none; }
}
</style>
