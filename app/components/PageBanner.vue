<script setup lang="ts">
defineProps<{ headline?: string, title: string, description?: string, art: string }>()
</script>

<template>
	<UContainer>
		<section class="grid md:grid-cols-[2fr_1fr] gap-8 border-b border-default py-8 sm:py-12">
			<div class="min-w-0 self-center py-4">
				<p v-if="headline" class="caption index-mark text-muted wrap-anywhere mb-6">{{ headline }}</p>
				<h1 class="text-highlighted font-display text-6xl sm:text-8xl font-normal leading-[0.95] tracking-[-0.025em] text-balance wrap-anywhere">{{ title }}</h1>
				<p v-if="description" class="mt-5 max-w-xl text-lg text-pretty">{{ description }}</p>
				<div v-if="$slots.default" class="mt-6"><slot/></div>
			</div>
			<div class="notched relative hidden md:block bg-(--print)">
				<img :src="art" alt="" class="absolute size-full object-cover grayscale brightness-[4] invert mix-blend-multiply">
			</div>
		</section>
	</UContainer>
</template>
