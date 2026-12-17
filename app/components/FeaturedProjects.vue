<script setup lang="ts">
import type {ProjectsCollectionItem} from '@nuxt/content'

const props = defineProps<{ projects: Pick<ProjectsCollectionItem, 'path' | 'title' | 'description' | 'graphic' | 'image'>[] }>()

const active = ref(0)
// only the card being opened (or just returned from) carries transition names; the rest fade with the page
const travelling = useState<string>('vt-project')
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
			@click="travelling = project.path"
		>
			<div class="top notched px-5 pt-5 pb-6 sm:px-6">
				<div class="flex items-start justify-between gap-3">
					<h3 class="text-2xl font-medium tracking-[-0.045em] wrap-anywhere" :style="travelling === project.path ? vtStyle('title', project.path) : undefined">{{ project.title }}</h3>
					<span class="caption soft pt-1.5">{{ String(i + 1).padStart(3, '0') }}</span>
				</div>
				<ProjectFigure :project="project" :active="i === active" class="mt-6 aspect-[6/5]" :style="travelling === project.path ? vtStyle('figure', project.path) : undefined"/>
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
