<script setup lang="ts">
import type {NavigationMenuItem} from '@nuxt/ui'

const route = useRoute()

const links = computed<NavigationMenuItem[]>(() => [
	{label: 'Projects', icon: 'i-lucide-boxes', to: '/projects', active: route.path.startsWith('/projects')},
	{label: 'Articles', icon: 'i-lucide-newspaper', to: '/articles', active: route.path.startsWith('/articles') && route.path !== '/articles/about-us'},
	{label: 'Gallery', icon: 'i-lucide-camera', to: '/gallery', active: route.path.startsWith('/gallery')},
	{label: 'About', icon: 'i-lucide-info', to: '/articles/about-us'}
])

const toTop = () => scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'})
</script>

<template>
	<div>
		<UHeader class="bg-default [view-transition-name:site-header]">
			<template #title>
				<AppLogo/>
			</template>

			<UNavigationMenu :items="links" variant="link" :ui="{ linkLeadingIcon: 'hidden', link: 'px-4' }"/>

			<template #right>
				<ColorModeButton/>
				<UButton
					:to="GITHUB_ORG"
					target="_blank"
					color="neutral"
					variant="link"
					trailing-icon="i-lucide-arrow-up-right"
					class="pe-0 sm:ms-2 sm:border-s sm:border-default sm:ps-5"
					aria-label="GitHub"
				>
					<span class="hidden sm:inline">GitHub</span>
					<UIcon name="i-simple-icons-github" class="size-4 sm:hidden"/>
				</UButton>
			</template>

			<template #body>
				<UNavigationMenu :items="links" orientation="vertical" class="-mx-2.5"/>
			</template>
		</UHeader>

		<UMain>
			<slot/>
		</UMain>

		<footer class="pt-[clamp(6rem,18vh,12rem)]">
			<UContainer>
				<Reveal>
					<div class="caption flex items-center gap-4 border-b border-default py-3 text-muted">
						<i class="dia"/><span>Contact</span><i class="dots"/>
						<button type="button" class="top inline-flex cursor-pointer items-center gap-2 hover:text-highlighted focus-visible:text-highlighted" @click="toTop">
							Back to top <UIcon name="i-lucide-arrow-up" class="size-3.5"/>
						</button>
					</div>
					<div class="grid gap-12 py-[clamp(3rem,9vh,5.5rem)] lg:grid-cols-[1fr_16rem] lg:items-end lg:gap-16">
						<div class="grid justify-items-start gap-6">
							<p class="font-display text-[clamp(2.4rem,5vw,4.5rem)] leading-[1.02] tracking-[-0.025em] text-highlighted">
								<span class="rise"><span>Have an idea?</span></span>
								<span class="rise" style="--i: 1"><span><em class="text-primary">Let’s build it.</em></span></span>
							</p>
							<p class="fade max-w-[38ch] text-muted text-pretty" style="--i: 2">Open an issue, send a pull request or just say hello. We credit every contribution.</p>
							<InkButton label="Contribute on GitHub" :to="GITHUB_ORG" target="_blank" trailing-icon="i-lucide-arrow-up-right" class="fade mt-2" style="--i: 3"/>
						</div>
						<nav aria-label="Footer" class="fade" style="--i: 3">
							<ul class="border-t border-default">
								<li v-for="(link, k) in [...links, {label: 'GitHub', to: GITHUB_ORG}]" :key="link.label">
									<NuxtLink
										:to="link.to"
										:target="link.label === 'GitHub' ? '_blank' : undefined"
										class="index flex items-center gap-4 border-b border-default py-2.5 text-muted hover:text-highlighted focus-visible:text-highlighted focus-visible:outline-none"
									>
										<span class="caption num">{{ String(k + 1).padStart(2, '0') }}</span>
										<span class="flex-1">{{ link.label }}</span>
										<UIcon v-if="link.label === 'GitHub'" name="i-lucide-arrow-up-right" class="size-4"/>
									</NuxtLink>
								</li>
							</ul>
						</nav>
					</div>
				</Reveal>
				<ClosingSlab/>
				<div class="caption flex flex-wrap justify-between gap-x-6 gap-y-1 py-5 text-muted">
					<span>© {{ new Date().getFullYear() }} CTRL Neo Studios</span>
					<span>Student run · open source · Est. 2022</span>
				</div>
			</UContainer>
		</footer>
	</div>
</template>

<style scoped>
.index .num { transition: color 0.3s, translate 0.5s var(--ease-overshoot); }
.index:is(:hover, :focus-visible) .num { color: var(--ui-primary); translate: 0.35rem 0; }
.top > :last-child { transition: translate 0.5s var(--ease-overshoot); }
.top:is(:hover, :focus-visible) > :last-child { translate: 0 -0.2rem; }
@media (prefers-reduced-motion: reduce) {
	.index .num, .top > :last-child { transition-duration: 0.01ms; }
}
</style>
