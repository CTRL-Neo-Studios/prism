<script setup lang="ts">
import type {ArticlesCollectionItem} from '@nuxt/content'

defineProps<{ articles: Pick<ArticlesCollectionItem, 'path' | 'title' | 'date' | 'description' | 'author' | 'image' | 'tags'>[] }>()
</script>

<template>
	<div class="divide-y divide-default border-y border-default">
		<article v-for="article in articles" :key="article.path" class="grid gap-4 py-6 md:grid-cols-[11rem_1fr_auto] md:items-center md:py-8">
			<div class="caption text-muted flex gap-3 md:flex-col md:gap-1">
				<span>{{ formatDate(article.date) }}</span>
				<span v-if="article.tags?.length" class="text-primary">{{ article.tags[0] }}</span>
			</div>
			<NuxtLink :to="article.path" class="group flex items-center justify-between gap-4 md:pe-8">
				<img v-if="article.image" :src="article.image" alt="" class="notched size-20 object-cover" loading="lazy">
				<div class="flex-1">
					<h2 class="text-highlighted group-hover:text-primary text-2xl sm:text-3xl font-medium tracking-[-0.045em]">{{ article.title }}</h2>
					<p class="mt-1 text-muted">{{ article.description }}</p>
				</div>
				<UIcon name="i-lucide-arrow-up-right" class="size-5 shrink-0"/>
			</NuxtLink>
			<UUser :name="article.author" :avatar="{ src: `https://github.com/${article.author}.png` }" size="sm"/>
		</article>
	</div>
</template>
