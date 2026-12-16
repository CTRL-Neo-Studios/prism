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
		<section class="grid items-stretch gap-9 pt-6 sm:pt-10 md:grid-cols-2 md:gap-6">
			<div class="flex flex-col items-start justify-between gap-8 py-3 sm:py-5">
				<div class="caption index-mark">Open source studio <span class="text-muted">/</span> Est. 2022</div>
				<h1 class="font-display text-[clamp(3.75rem,19vw,8.5rem)] md:text-[min(9.5vw,8rem)] leading-[0.88] font-normal tracking-[-0.03em] text-highlighted -ms-[0.04em]">
					CTRL Neo<br>Studios<span class="inline-block size-[0.135em] ms-[0.06em] bg-(--print)"/>
				</h1>
				<p class="max-w-[24em] text-lg sm:text-xl tracking-tight text-pretty">
					We’re a student-run studio building open-source tools, libraries, apps and games.
				</p>
				<div class="flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-7">
					<UButton label="Explore projects" to="/projects" color="neutral" trailing-icon="i-lucide-arrow-right" class="cut-button px-4 py-3.5 gap-2 lg:px-5 lg:gap-6 focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-primary"/>
					<UButton label="Meet the team" to="/articles/about-us" color="neutral" variant="link" trailing-icon="i-lucide-arrow-up-right" class="px-0 py-3"/>
				</div>
			</div>
			<figure class="notched relative grid place-items-center bg-(--print) text-black">
				<img src="/prism.svg" width="560" height="480" alt="Exploded isometric diagram of the three layers of a prism" class="w-full">
				<figcaption class="absolute inset-4 sm:inset-6 flex flex-col justify-between caption">
					<span class="flex justify-between"><span>Fig. 01</span><UIcon name="i-lucide-plus" class="size-4"/></span>
					<span class="flex justify-between items-center"><span class="h-3 w-12 bg-[repeating-linear-gradient(115deg,currentColor_0_2px,transparent_2px_5px)]"/>Prism</span>
				</figcaption>
			</figure>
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
