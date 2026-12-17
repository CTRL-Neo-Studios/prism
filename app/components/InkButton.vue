<script setup lang="ts">
import type {ButtonProps} from '@nuxt/ui'

withDefaults(defineProps<Pick<ButtonProps, 'label' | 'to' | 'target' | 'trailingIcon'>>(), {trailingIcon: 'i-lucide-arrow-right'})

// flood in from the side the pointer entered, drain toward the side it left
const fromSide = (e: PointerEvent) => {
	const el = e.currentTarget as HTMLElement, r = el.getBoundingClientRect()
	el.style.setProperty('--o', e.clientX - r.left < r.width / 2 ? '0%' : '100%')
}
</script>

<template>
	<UButton
		:label="label"
		:to="to"
		:target="target"
		color="neutral"
		:trailing-icon="trailingIcon"
		class="ink cut-button gap-6 px-5 py-3.5 text-base hover:bg-inverted focus-visible:outline-none"
		@pointerenter="fromSide"
		@pointerleave="fromSide"
	/>
</template>

<style scoped>
.ink {
	position: relative;
	isolation: isolate;
	overflow: hidden;
	transition: scale 0.6s var(--ease-overshoot);
}
.ink::before {
	content: '';
	position: absolute;
	inset: 0 -30%;
	z-index: -1;
	background: var(--ui-primary);
	transform: skewX(-24deg) scaleX(0);
	transform-origin: var(--o, 0%) 50%;
	transition: transform 0.7s var(--ease-settle);
}
.ink:is(:hover, :focus-visible)::before { transform: skewX(-24deg) scaleX(1); }
.ink :deep([data-slot='trailingIcon']) { transform-origin: 0 50%; transition: transform 0.6s var(--ease-overshoot); }
.ink:is(:hover, :focus-visible) :deep([data-slot='trailingIcon']) { transform: translateX(0.3rem) scaleX(1.3); }
.ink:active { scale: 0.955; transition-duration: 0.09s; }
/* an outline would be clipped by the notches, so the ring sits inside, above the flood */
.ink:focus-visible::after { content: ''; position: absolute; inset: 4px; border: 2px solid currentColor; }
@media (prefers-reduced-motion: reduce) {
	.ink, .ink::before, .ink :deep([data-slot='trailingIcon']) { transition-duration: 0.01ms; }
}
</style>
