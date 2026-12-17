<script setup lang="ts">
const colorMode = useColorMode()

const nextTheme = computed(() => (colorMode.value === 'dark' ? 'light' : 'dark'))

const switchTheme = () => {
	colorMode.preference = nextTheme.value
}

const startViewTransition = (event: MouseEvent) => {
	if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
		switchTheme()
		return
	}

	const x = event.clientX
	const y = event.clientY
	const endRadius = Math.hypot(
		Math.max(x, window.innerWidth - x),
		Math.max(y, window.innerHeight - y)
	)

	// the class scopes the circle reveal to this transition, so route changes keep their own motion
	const root = document.documentElement
	root.classList.add('theme-switch')
	const transition = document.startViewTransition(() => {
		switchTheme()
	})
	transition.finished.finally(() => root.classList.remove('theme-switch'))

	transition.ready.then(() => {
		const duration = 600
		document.documentElement.animate(
			{
				clipPath: [
					`circle(0px at ${x}px ${y}px)`,
					`circle(${endRadius}px at ${x}px ${y}px)`
				]
			},
			{
				duration: duration,
				easing: 'cubic-bezier(.76,.32,.29,.99)',
				pseudoElement: '::view-transition-new(root)'
			}
		)
	})
}
</script>

<template>
	<ClientOnly>
		<UButton
			:aria-label="`Switch to ${nextTheme} mode`"
			:icon="nextTheme === 'dark' ? 'i-lucide-moon' : 'i-lucide-sun'"
			color="neutral"
			variant="ghost"
			size="sm"
			class="rounded-none"
			@click="startViewTransition"
		/>
		<template #fallback>
			<div class="size-7" />
		</template>
	</ClientOnly>
</template>

<style>
/* one flat snapshot for the whole page, so the circle reveals everything at once */
.theme-switch * {
	view-transition-name: none !important;
}

.theme-switch::view-transition-old(root),
.theme-switch::view-transition-new(root) {
	animation: none;
	mix-blend-mode: normal;
}

.theme-switch::view-transition-new(root) {
	z-index: 9999;
}
.theme-switch::view-transition-old(root) {
	z-index: 1;
}
</style>
