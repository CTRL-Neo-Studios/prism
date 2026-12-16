<script setup lang="ts">
import type {NavigationMenuItem} from '@nuxt/ui'

const route = useRoute()

const links = computed<NavigationMenuItem[]>(() => [
	{label: 'Projects', icon: 'i-lucide-boxes', to: '/projects', active: route.path.startsWith('/projects')},
	{label: 'Articles', icon: 'i-lucide-newspaper', to: '/articles', active: route.path.startsWith('/articles') && route.path !== '/articles/about-us'},
	{label: 'Gallery', icon: 'i-lucide-camera', to: '/gallery', active: route.path.startsWith('/gallery')},
	{label: 'About', icon: 'i-lucide-info', to: '/articles/about-us'}
])
</script>

<template>
	<div>
		<UHeader class="bg-default">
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

		<USeparator/>

		<UFooter>
			<template #left>
				<p class="caption text-muted">
					© {{ new Date().getFullYear() }} CTRL Neo Studios
				</p>
			</template>

			<UNavigationMenu :items="links" variant="link" color="neutral" :ui="{ linkLeadingIcon: 'hidden' }"/>

			<template #right>
				<UButton
					icon="i-simple-icons-github"
					:to="GITHUB_ORG"
					target="_blank"
					color="neutral"
					variant="ghost"
					aria-label="GitHub"
				/>
			</template>
		</UFooter>
	</div>
</template>
