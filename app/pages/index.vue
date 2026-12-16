<script setup lang="ts">
const {data: projects} = await useAsyncData('home-projects', () =>
	queryCollection('projects').select(...PROJECT_CARD_FIELDS).order('date', 'DESC').limit(6).all()
)
const {data: articles} = await useAsyncData('home-articles', () =>
	queryCollection('articles').select('path', 'title', 'description', 'date', 'image', 'author', 'tags').order('date', 'DESC').limit(3).all()
)

const stack = ['nuxt', 'vuedotjs', 'typescript', 'tauri', 'rust', 'dotnet', 'unity', 'tailwindcss', 'sqlite', 'docker', 'obsidian', 'markdown']

const disciplines = [
	{title: 'Full-stack web', description: 'Nuxt, Vue and TypeScript apps, from SSR sites to self-hosted tooling.'},
	{title: 'Desktop apps', description: 'Small, fast Tauri utilities and editors that feel native.'},
	{title: 'Game development', description: 'Unity libraries, Minecraft mods and the systems behind them.'},
	{title: 'Developer tools', description: 'Parsers, ORMs, dispatchers and CLIs we wished already existed.'},
	{title: 'DevOps & IoT', description: 'Docker pipelines, CI/CD and the occasional microcontroller.'},
	{title: 'Interface design', description: 'Interfaces and brand art, including everything you see here.'}
]
</script>

<template>
	<UContainer class="space-y-14 pb-16 sm:space-y-20">
		<section class="grid min-h-[calc(100svh-var(--ui-header-height))] grid-rows-[1fr_auto] pt-4 pb-8 sm:pt-6 sm:pb-10">
			<MoirePlate/>
			<div class="grid gap-6 pt-8 sm:pt-10 lg:grid-cols-[1fr_auto] lg:items-end">
				<h1 class="font-display text-[clamp(2.75rem,6.2vw,5.75rem)] leading-[0.98] font-normal tracking-[-0.03em] text-highlighted">
					<span class="rise"><span>Computer science,</span></span>
					<span class="rise" style="--i: 1"><span><em class="text-primary">built in the open.</em></span></span>
				</h1>
				<div class="grid max-w-[21rem] justify-items-start gap-5">
					<p class="fade text-pretty" style="--i: 2">CTRL Neo is a small, student-run studio building tools, libraries, apps and games.</p>
					<InkButton label="Meet the studio" to="/articles/about-us" class="fade" style="--i: 3"/>
				</div>
			</div>
		</section>

		<section>
			<div class="flex items-center justify-between gap-3 mb-6">
				<h2 class="section-title print-rule flex-1">Latest projects</h2>
				<UButton label="All projects" to="/projects" trailing-icon="i-lucide-arrow-right" variant="link" color="neutral" class="pe-0"/>
			</div>
			<ProjectGrid :projects="projects ?? []"/>
		</section>

		<section v-if="articles?.length">
			<div class="flex items-center justify-between gap-3 mb-6">
				<h2 class="section-title print-rule flex-1">From the studio</h2>
				<UButton label="All articles" to="/articles" trailing-icon="i-lucide-arrow-right" variant="link" color="neutral" class="pe-0"/>
			</div>
			<ArticleList :articles="articles"/>
		</section>

		<section>
			<h2 class="section-title print-rule mb-6">What we do</h2>
			<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8">
				<div v-for="(item, i) in disciplines" :key="item.title" class="border-t border-default py-6">
					<h3 class="flex items-center gap-4 text-highlighted font-medium text-xl tracking-tight">
						<span class="caption text-primary">0{{ i + 1 }}</span>{{ item.title }}
					</h3>
					<p class="mt-2 text-muted text-pretty">{{ item.description }}</p>
				</div>
			</div>
			<div class="grid grid-cols-6 justify-items-center gap-y-6 sm:flex sm:justify-between border-y border-default py-6">
				<UIcon v-for="icon in stack" :key="icon" :name="`i-simple-icons-${icon}`" class="size-7 text-muted"/>
			</div>
			<UCarousel v-slot="{ item }" :items="artworks" loop drag-free class="mt-6 notched" :ui="{ item: 'basis-4/5 sm:basis-1/2 lg:basis-1/3 ps-0', container: 'ms-0' }">
				<NuxtLink to="/gallery" class="block relative aspect-video">
					<img :src="item.src" :alt="item.title" loading="lazy" class="size-full object-cover">
					<span class="absolute bottom-3 left-4 caption text-white">{{ item.title }}</span>
				</NuxtLink>
			</UCarousel>
		</section>

		<section class="notched flex flex-wrap items-center justify-between gap-6 bg-inverted text-inverted p-7 sm:p-12">
			<div>
				<h2 class="section-title text-inverted">Open source, open doors.</h2>
				<p class="mt-3 max-w-lg">Found a bug or have an idea? Open an issue or send a pull request. We credit every contribution.</p>
			</div>
			<UButton label="Contribute on GitHub" :to="GITHUB_ORG" target="_blank" trailing-icon="i-lucide-arrow-up-right" color="neutral" class="bg-default text-highlighted hover:bg-elevated p-4"/>
		</section>
	</UContainer>
</template>

<style scoped>
.rise { display: block; overflow: hidden; padding: 0 0.12em 0.1em 0; margin-bottom: -0.1em; }
.rise > span { display: block; animation: rise 1.1s var(--ease-settle) calc(0.15s + var(--i, 0) * 0.09s) both; }
.fade { animation: fade 1s var(--ease-settle) calc(0.4s + var(--i, 0) * 0.09s) both; }
@keyframes rise { from { translate: 0 112%; } }
@keyframes fade { from { opacity: 0; translate: 0 1rem; } }
@media (prefers-reduced-motion: reduce) {
	.rise > span, .fade { animation: none; }
}
</style>
