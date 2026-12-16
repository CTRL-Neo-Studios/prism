<script setup lang="ts">
import type {ProjectsCollectionItem} from '@nuxt/content'

defineProps<{ projects: Pick<ProjectsCollectionItem, typeof PROJECT_CARD_FIELDS[number]>[] }>()
</script>

<template>
	<UPageGrid class="gap-1">
		<NuxtLink
			v-for="(project, i) in projects"
			:key="project.path"
			:to="project.path"
			class="group flex flex-col focus-visible:outline-2 focus-visible:outline-primary"
		>
			<div class="notched bg-muted px-5 pt-5 pb-4 transition-colors group-hover:bg-elevated sm:px-6">
				<div class="flex items-center justify-between gap-3">
					<h2 class="text-highlighted font-medium text-2xl tracking-[-0.05em] wrap-anywhere">{{ project.title }}</h2>
					<UIcon name="i-lucide-arrow-up-right" class="size-5 shrink-0 motion-safe:transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"/>
				</div>
				<div class="plate mt-5 grid place-items-center text-highlighted group-hover:text-primary">
					<img v-if="project.image" :src="project.image" alt="" loading="lazy" class="w-full h-40 object-contain">
					<svg v-else viewBox="0 0 240 160" class="h-40 max-w-full" aria-hidden="true" fill="none" stroke="currentColor">
						<g v-if="i % 3 === 0">
							<ellipse v-for="n in 9" :key="n" cx="120" cy="80" rx="68" ry="26" :transform="`rotate(${n * 20} 120 80)`"/>
							<circle cx="120" cy="80" r="8" fill="var(--print)" stroke="none"/>
						</g>
						<g v-else-if="i % 3 === 1">
							<path v-for="n in 9" :key="n" d="M120 6 184 42 120 78 56 42Z" :transform="`translate(0 ${(n - 1) * 9})`" :stroke="n === 5 ? 'var(--print)' : undefined"/>
						</g>
						<g v-else>
							<circle v-for="n in 12" :key="n" :cx="76 + n * 6" :cy="124 - n * 4" :r="n * 5.5"/>
							<circle cx="76" cy="124" r="4" fill="var(--print)" stroke="none"/>
						</g>
					</svg>
				</div>
				<div class="caption flex justify-between gap-2 mt-4 text-muted">
					<span>{{ projectStatus[project.progress]?.label }}</span>{{ formatDate(project.date) }}
				</div>
			</div>
			<div class="notched mt-px flex flex-col flex-1 bg-muted px-5 py-5 sm:px-6">
				<p class="text-sm/5 text-pretty">{{ project.description }}</p>
				<span class="mt-auto pt-4 font-mono text-xs text-muted wrap-anywhere">{{ project.repository.repoUsername }}/{{ project.repository.repoName }}</span>
			</div>
		</NuxtLink>
	</UPageGrid>
</template>

<style scoped>
.plate {
	position: relative;
	background: radial-gradient(color-mix(in srgb, currentColor 22%, transparent) 0.65px, transparent 0.85px) 0 0 / 4px 4px;
}

.plate::before {
	content: '';
	position: absolute;
	inset: 0;
	border: 1px solid;
	--ends: black 9px, transparent 9px calc(100% - 9px), black 0;
	mask: linear-gradient(to right, var(--ends)) intersect, linear-gradient(var(--ends));
}
</style>
