<script setup lang="ts">
// Children marked .rise (masked line, inner span moves) or .fade play once when this scrolls into view.
// --i on a child staggers it. Nothing hides until hydration, so the server render reads without JS.
const el = useTemplateRef<HTMLElement>('el')
const armed = ref(false)
const shown = ref(false)
onMounted(() => { armed.value = true })
const {stop} = useIntersectionObserver(el, ([e]) => {
	if (!e?.isIntersecting) return
	shown.value = true
	stop()
}, {threshold: 0.25})
</script>

<template>
	<div ref="el" :class="{ armed, shown }">
		<slot/>
	</div>
</template>

<style scoped>
.armed :slotted(.rise > span) {
	translate: 0 112%;
	transition: translate 1.1s var(--ease-settle) calc(var(--i, 0) * 90ms);
}
.armed :slotted(.fade) {
	opacity: 0;
	translate: 0 1rem;
	transition: opacity 1s var(--ease-settle) calc(250ms + var(--i, 0) * 90ms), translate 1.2s var(--ease-settle) calc(250ms + var(--i, 0) * 90ms);
}
.shown :slotted(:is(.rise > span, .fade)) { translate: none; opacity: 1; }
@media (prefers-reduced-motion: reduce) {
	.armed :slotted(:is(.rise > span, .fade)) { translate: none; opacity: 1; transition: none; }
}
</style>
