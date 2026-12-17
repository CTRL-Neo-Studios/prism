import type {RouterConfig} from '@nuxt/schema'

// Smooth only applies to hash links like "Meet the studio"; route changes still jump to the top.
export default <RouterConfig>{
	scrollBehaviorType: import.meta.client && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}
