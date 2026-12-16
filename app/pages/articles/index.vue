<script setup lang="ts">
useSeoMeta({title: 'Articles', description: 'Notes, write-ups and news from CTRL Neo Studios.'})

const {data: articles} = await useAsyncData('all-articles', () =>
	queryCollection('articles').select('path', 'title', 'description', 'date', 'image', 'author', 'tags').order('date', 'DESC').all()
)
</script>

<template>
	<div>
		<PageBanner
			headline="Articles"
			title="From the studio"
			description="Write-ups, devlogs and the story behind CTRL Neo."
			:art="artworks[2]!.src"
		/>
		<UContainer class="pb-12">
			<ArticleList v-if="articles?.length" :articles="articles" class="border-t-0"/>
			<UEmpty v-else icon="i-lucide-newspaper" title="No articles yet" description="Check back soon."/>
		</UContainer>
	</div>
</template>
