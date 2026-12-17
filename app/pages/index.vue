<script setup lang="ts">
const {data: featured} = await useAsyncData('home-featured', () =>
	queryCollection('projects').where('graphic', 'IS NOT NULL').select('path', 'title', 'description', 'graphic').order('date', 'DESC').limit(3).all()
)
// About Us is already the studio section's link, so it stays out of the journal
const {data: articles} = await useAsyncData('home-articles', () =>
	queryCollection('articles').where('path', '<>', '/articles/about-us').select('path', 'title', 'description', 'date', 'author', 'tags', 'hook').order('date', 'DESC').limit(4).all()
)
const lead = computed(() => articles.value?.[0])
// quoted words in the question are set in crimson italic
const question = computed(() => (lead.value?.hook ?? lead.value?.title ?? '').split(/(“[^”]+”)/).filter(Boolean))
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

		<!-- the quiet room: one question, then the rest as a list -->
		<section v-if="lead" aria-labelledby="journal" class="pt-[clamp(3rem,12vh,8rem)]">
			<Reveal>
				<div class="caption flex items-center gap-4 border-b border-default py-3 text-muted">
					<i class="dia"/><h2 id="journal">From the journal</h2><i class="dots"/>
					<NuxtLink to="/articles" class="hover:text-highlighted focus-visible:text-highlighted">All articles</NuxtLink>
				</div>
				<div class="lead group relative mt-[clamp(3rem,9vh,5.5rem)] grid gap-8 has-focus-visible:outline-2 has-focus-visible:outline-offset-8 has-focus-visible:outline-primary lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-end lg:gap-16">
					<h3 class="rise font-display text-[clamp(2.4rem,5vw,4.5rem)] leading-[1.04] tracking-[-0.025em] text-highlighted">
						<span><NuxtLink :to="lead.path" class="ink focus-visible:outline-none"><template v-for="(part, k) in question" :key="k"><em v-if="part.startsWith('“')" class="text-primary">{{ part }}</em><template v-else>{{ part }}</template></template></NuxtLink></span>
					</h3>
					<div class="grid justify-items-start gap-2">
						<p v-if="lead.hook" class="fade text-lg font-medium tracking-[-0.02em] text-highlighted" style="--i: 1">{{ lead.title }}</p>
						<p class="fade text-muted text-pretty" style="--i: 1">{{ lead.description }}</p>
						<p class="fade caption mt-3 text-muted" style="--i: 2">
							<template v-if="lead.tags[0]">{{ lead.tags[0].replaceAll('-', ' ') }} · </template>{{ lead.author }} · {{ formatDate(lead.date) }}
						</p>
						<span class="fade read mt-4 inline-flex items-center gap-3 font-medium text-highlighted" style="--i: 3" aria-hidden="true">
							Read the article <UIcon name="i-lucide-arrow-right" class="arrow size-5"/>
						</span>
					</div>
				</div>
				<ul v-if="articles!.length > 1" class="mt-[clamp(3.5rem,10vh,6rem)] border-t border-default">
					<li v-for="(article, k) in articles!.slice(1)" :key="article.path" class="fade" :style="{ '--i': 4 + k }">
						<NuxtLink :to="article.path" class="row group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 border-b border-default py-5 focus-visible:outline-2 focus-visible:outline-primary md:grid-cols-[10rem_1fr_auto]">
							<span class="caption text-muted">{{ formatDate(article.date) }}</span>
							<span class="text-xl font-medium tracking-[-0.03em] text-highlighted transition-colors group-hover:text-primary md:col-start-2 md:row-start-1">{{ article.title }}</span>
							<UIcon name="i-lucide-arrow-right" class="arrow col-start-2 row-span-2 row-start-1 size-5 text-muted md:col-start-3 md:row-span-1"/>
						</NuxtLink>
					</li>
				</ul>
			</Reveal>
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

/* the whole lead is the question's link; ink writes an underline through the question on hover */
.lead .ink::after { content: ''; position: absolute; inset: -1rem; }
.lead .ink {
	background: linear-gradient(var(--ui-primary), var(--ui-primary)) 0 92% / 0 0.05em no-repeat;
	transition: background-size 0.9s var(--ease-settle);
}
.lead:is(:hover, :has(:focus-visible)) .ink { background-size: 100% 0.05em; }
.arrow { transform-origin: 0 50%; transition: transform 0.6s var(--ease-overshoot), color 0.3s; }
.lead:is(:hover, :has(:focus-visible)) .arrow { transform: translateX(0.3rem) scaleX(1.3); }
.row:is(:hover, :focus-visible) .arrow { transform: translateX(0.25rem); color: var(--ui-primary); }
@media (prefers-reduced-motion: reduce) {
	.lead .ink, .arrow { transition-duration: 0.01ms; }
}
</style>
