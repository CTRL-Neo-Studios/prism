<script setup lang="ts">
const {data: featured} = await useAsyncData('home-featured', () =>
	queryCollection('projects').where('graphic', 'IS NOT NULL').select('path', 'title', 'description', 'graphic').order('date', 'DESC').limit(3).all()
)
const {data: articles} = await useAsyncData('home-articles', () =>
	queryCollection('articles').select('path', 'title', 'description', 'date', 'image', 'author', 'tags').order('date', 'DESC').limit(3).all()
)
</script>

<template>
	<UContainer class="space-y-14 pb-16 sm:space-y-20">
		<section class="hero grid min-h-[calc(100svh-var(--ui-header-height))] grid-rows-[1fr_auto] pt-4 pb-8 sm:pt-6 sm:pb-10">
			<MoirePlate/>
			<div class="grid gap-6 pt-8 sm:pt-10 lg:grid-cols-[1fr_auto] lg:items-end">
				<h1 class="font-display text-[clamp(2.75rem,6.2vw,5.75rem)] leading-[0.98] font-normal tracking-[-0.03em] text-highlighted">
					<span class="rise"><span>Computer science,</span></span>
					<span class="rise" style="--i: 1"><span><em class="text-primary">built in the open.</em></span></span>
				</h1>
				<div class="grid max-w-[21rem] justify-items-start gap-5">
					<p class="fade text-pretty" style="--i: 2">CTRL Neo is a small, student-run studio building tools, libraries, apps and games.</p>
					<InkButton label="Meet the studio" to="/#studio" class="fade" style="--i: 3"/>
				</div>
			</div>
		</section>

		<!-- the breath: room between the plate and the work -->
		<section id="studio" class="scroll-mt-(--ui-header-height) pt-[clamp(5rem,22vh,12rem)] pb-[clamp(3rem,10vh,6rem)]">
			<Reveal>
				<div class="caption flex items-center gap-4 border-b border-default py-3 text-muted">
					<i class="dia"/><span>The studio</span><i class="dots"/><span>Est. 2022</span>
				</div>
				<p class="mt-[clamp(3rem,10vh,6rem)] font-display text-[clamp(2.25rem,4.8vw,4.25rem)] leading-[1.02] tracking-[-0.025em] text-highlighted">
					<span class="rise"><span>It started in late 2022</span></span>
					<span class="rise" style="--i: 1"><span>as a small club project.</span></span>
				</p>
				<div class="mt-[clamp(2rem,6vh,4rem)] ms-auto grid max-w-[34ch] justify-items-start gap-3">
					<p class="fade text-muted text-pretty" style="--i: 2">Three of us run it now. We pick up new frameworks to build things people actually use.</p>
					<UButton label="Read our story" to="/articles/about-us" trailing-icon="i-lucide-arrow-right" variant="link" color="neutral" class="fade px-0" style="--i: 3"/>
				</div>
			</Reveal>
		</section>

		<section v-if="featured?.length" aria-labelledby="work">
			<Reveal>
				<div class="caption flex items-center gap-4 border-b border-default py-3 text-muted">
					<i class="dia"/><h2 id="work" class="fade">Selected work</h2><i class="dots"/>
					<NuxtLink to="/projects" class="fade hover:text-highlighted focus-visible:text-highlighted" style="--i: 1">All projects</NuxtLink>
				</div>
				<FeaturedProjects :projects="featured" class="fade mt-8 sm:mt-10" style="--i: 2"/>
			</Reveal>
		</section>

		<section v-if="articles?.length">
			<div class="flex items-center justify-between gap-3 mb-6">
				<h2 class="section-title print-rule flex-1">From the studio</h2>
				<UButton label="All articles" to="/articles" trailing-icon="i-lucide-arrow-right" variant="link" color="neutral" class="pe-0"/>
			</div>
			<ArticleList :articles="articles"/>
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
/* the hero plays on load, not on scroll, so it doesn't wait for JS */
.hero .rise > span { animation: rise 1.1s var(--ease-settle) calc(0.15s + var(--i, 0) * 0.09s) both; }
.hero .fade { animation: fade 1s var(--ease-settle) calc(0.4s + var(--i, 0) * 0.09s) both; }
@keyframes rise { from { translate: 0 112%; } }
@keyframes fade { from { opacity: 0; translate: 0 1rem; } }
@media (prefers-reduced-motion: reduce) {
	.hero :is(.rise > span, .fade) { animation: none; }
}
</style>
