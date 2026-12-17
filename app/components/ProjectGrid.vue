<script setup lang="ts">
import type {ProjectsCollectionItem} from '@nuxt/content'

defineProps<{ projects: Pick<ProjectsCollectionItem, typeof PROJECT_CARD_FIELDS[number]>[] }>()

const hovered = ref<string>()
// only the card being opened (or just returned from) carries transition names; the rest fade with the page
const travelling = useState<string>('vt-project')
</script>

<template>
	<UPageGrid class="gap-1">
		<NuxtLink
			v-for="project in projects"
			:key="project.path"
			:to="project.path"
			class="group flex flex-col focus-visible:outline-2 focus-visible:outline-primary"
			@pointerenter="hovered = project.path"
			@pointerleave="hovered = undefined"
			@focus="hovered = project.path"
			@blur="hovered = undefined"
			@click="travelling = project.path"
		>
			<div class="notched bg-muted px-5 pt-5 pb-4 transition-colors group-hover:bg-elevated sm:px-6">
				<div class="flex items-center justify-between gap-3">
					<h2 class="text-highlighted font-medium text-2xl tracking-[-0.05em] wrap-anywhere" :style="travelling === project.path ? vtStyle('title', project.path) : undefined">{{ project.title }}</h2>
					<UIcon name="i-lucide-arrow-up-right" class="size-5 shrink-0 motion-safe:transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"/>
				</div>
				<ProjectFigure
					:project="project"
					:active="hovered === project.path"
					class="mt-5 h-44 text-highlighted transition-colors group-hover:text-primary"
					:style="travelling === project.path ? vtStyle('figure', project.path) : undefined"
				/>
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
