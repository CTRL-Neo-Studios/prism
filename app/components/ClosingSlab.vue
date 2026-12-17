<script setup lang="ts">
// The studio name printed across a crimson slab. Its lower edge breaks into a halftone screen;
// the pointer is a loupe that pulls the print toward the middle of the screen, a press sends a ring through it.
type Spring = { x: number, v: number, t: number, k: number, c: number }
const spring = (k: number, c: number): Spring => ({x: 0, v: 0, t: 0, k, c})
const step = (s: Spring, dt: number) => {
	s.v += (-s.k * (s.x - s.t) - s.c * s.v) * dt
	s.x += s.v * dt
}
const smooth = (a: number, b: number, x: number) => {
	const t = Math.min(Math.max((x - a) / (b - a), 0), 1)
	return t * t * (3 - 2 * t)
}

const block = useTemplateRef<HTMLDivElement>('block')
const text = useTemplateRef<HTMLSpanElement>('text')
const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const live = ref(false) // canvas is drawing; until then the CSS still shows

let ctx: CanvasRenderingContext2D | null = null
let glyphs: HTMLCanvasElement | null = null
let W = 0, H = 0, fs = 0, cell = 6, left = 0, top = 0
let xs = new Float32Array(), ys = new Float32Array(), base = new Float32Array()
let raf = 0, last = 0, printed = -1, reduce = false, inside = false, onScreen = false
const rings: { x: number, y: number, t: number }[] = []
const lx = spring(160, 18), ly = spring(160, 18), lens = spring(90, 15)

function layout() {
	if (!ctx || !block.value) return
	const r = block.value.getBoundingClientRect(), cs = getComputedStyle(text.value!)
	W = r.width; H = r.height; fs = parseFloat(cs.fontSize)
	const dpr = Math.min(devicePixelRatio || 1, 2), font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`
	canvas.value!.width = Math.round(W * dpr); canvas.value!.height = Math.round(H * dpr)
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

	// the same line box the span lays out: line-height 1, so the baseline sits half the leading below the ascent
	glyphs ??= document.createElement('canvas')
	glyphs.width = Math.ceil(W); glyphs.height = Math.ceil(H)
	const g = glyphs.getContext('2d', {willReadFrequently: true})!
	g.font = font
	const m = g.measureText('CTRL Neo'), baseline = (fs - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent
	const capTop = baseline - m.actualBoundingBoxAscent
	g.fillText('CTRL Neo', parseFloat(cs.paddingInlineStart), baseline)
	const alpha = g.getImageData(0, 0, glyphs.width, glyphs.height).data
	const at = (x: number, y: number) => alpha[((Math.min(Math.round(y), glyphs!.height - 1) * glyphs!.width + Math.min(Math.round(x), glyphs!.width - 1)) << 2) + 3]!

	// keep only screen cells that touch a letter
	cell = Math.min(Math.max(fs / 48, 4), 8)
	const X: number[] = [], Y: number[] = [], B: number[] = [], o = cell * 0.6
	for (let y = cell / 2; y < H; y += cell) {
		// solid through the upper letters, thinning to a light screen at the cropped edge
		const b = 1 - 0.86 * smooth(0.38, 1, (y - capTop) / (H - capTop)) ** 0.8
		for (let x = cell / 2; x < W; x += cell) {
			if (at(x, y) || at(x - o, y) || at(x + o, y) || at(x, y - o) || at(x, y + o)) { X.push(x); Y.push(y); B.push(b) }
		}
	}
	xs = Float32Array.from(X); ys = Float32Array.from(Y); base = Float32Array.from(B)
	measure()
	kick()
}

const measure = () => {
	const r = block.value?.getBoundingClientRect()
	if (r) { left = r.left; top = r.top }
}

function draw(now: number) {
	const c = ctx!, sigma = fs * 0.32, ringW = fs * 0.11, maxR = cell * 0.74
	const reach = Math.hypot(W, H)
	c.clearRect(0, 0, W, H)
	c.fillStyle = '#1d1d1c'
	c.beginPath()
	for (let i = 0; i < xs.length; i++) {
		const x = xs[i]!, y = ys[i]!
		let d = base[i]!
		// the loupe pulls density toward a mid-tone screen
		if (lens.x > 0.002) {
			const dx = x - lx.x, dy = y - ly.x
			d += (0.5 - d) * 0.85 * lens.x * Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma))
		}
		for (const ring of rings) {
			const u = (now - ring.t) / 1100, R = reach * (1 - (1 - u) ** 2.2), q = Math.hypot(x - ring.x, y - ring.y) - R
			d -= 0.8 * (1 - u) ** 2 * Math.exp(-q * q / (2 * ringW * ringW))
		}
		// the first print sweeps left to right like a roller
		if (printed >= 0) d *= 1 - (1 - smooth(0, 1, (now - printed - x / W * 450) / 1100)) ** 3
		if (d <= 0.004) continue
		const r = maxR * Math.sqrt(Math.min(d, 1))
		c.moveTo(x + r, y)
		c.arc(x, y, r, 0, 6.2832)
	}
	c.fill()
	// keep the letterforms crisp: dots only inside the glyphs
	c.globalCompositeOperation = 'destination-in'
	c.drawImage(glyphs!, 0, 0, W, H)
	c.globalCompositeOperation = 'source-over'
	live.value = true
}

function frame(now: number) {
	const dt = Math.min((now - last) / 1000, 0.05)
	last = now
	for (let i = 0, n = Math.ceil(dt * 240); i < n; i++) { step(lx, dt / n); step(ly, dt / n); step(lens, dt / n) }
	while (rings.length && now - rings[0]!.t > 1100) rings.shift()
	if (printed >= 0 && now - printed > 1600) printed = -1
	draw(now)
	const moving = Math.abs(lens.v) + Math.abs(lx.v) + Math.abs(ly.v) > 0.5 || Math.abs(lens.x - lens.t) > 0.002
	raf = moving || rings.length || printed >= 0 ? requestAnimationFrame(frame) : 0
}

// draw until everything settles, then stop
function kick() {
	if (!ctx || !onScreen || raf) return
	last = performance.now()
	raf = requestAnimationFrame(frame)
}

onMounted(async () => {
	ctx = canvas.value!.getContext('2d')
	if (!ctx) return
	reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
	if (import.meta.dev) {
		const s = spring(160, 18); s.t = 1
		for (let i = 0; i < 960; i++) step(s, 1 / 240)
		console.assert(Math.abs(s.x - 1) < 1e-3, 'ClosingSlab: spring should settle on its target')
	}
	await document.fonts.ready
	layout()
})

onBeforeUnmount(() => {
	cancelAnimationFrame(raf)
	ctx = null
})

useResizeObserver(block, () => layout())
useEventListener('scroll', measure, {passive: true})
useIntersectionObserver(block, ([e]) => {
	onScreen = !!e?.isIntersecting
	if (!onScreen) { cancelAnimationFrame(raf); raf = 0; return }
	// print once, the first time it comes into view
	if (!reduce && printed === -1 && !live.value) printed = performance.now()
	kick()
}, {threshold: 0.3})

const track = (e: PointerEvent) => {
	const x = e.clientX - left, y = e.clientY - top
	if (!inside || reduce) { lx.x = x; ly.x = y; lx.v = ly.v = 0 }
	inside = true; lx.t = x; ly.t = y; lens.t = 1
	if (reduce) lens.x = 1
	kick()
}
useEventListener(block, 'pointermove', track)
useEventListener(block, 'pointerdown', (e: PointerEvent) => {
	if (e.button) return
	track(e)
	if (!reduce) rings.push({x: e.clientX - left, y: e.clientY - top, t: performance.now()})
	kick()
})
const leave = (e: PointerEvent) => {
	inside = false; lens.t = 0
	if (reduce || e.pointerType !== 'mouse') lens.x = lens.v = 0
	kick()
}
useEventListener(block, 'pointerleave', leave)
useEventListener(block, 'pointercancel', leave)
useEventListener(block, 'pointerup', (e: PointerEvent) => { if (e.pointerType !== 'mouse') leave(e) })
</script>

<template>
	<div class="slab notched">
		<div ref="block" class="block" :class="{ live }">
			<span ref="text" class="mark" aria-hidden="true">CTRL Neo</span>
			<canvas ref="canvas" aria-hidden="true" class="absolute inset-0 size-full"/>
		</div>
	</div>
</template>

<style scoped>
.slab {
	--cut: 18px;
	container-type: inline-size;
	background: var(--color-crimson-500);
	padding-top: clamp(1.5rem, 5cqi, 4rem);
}
.block {
	position: relative;
	/* cropped just above the baseline */
	height: calc(29.5cqi * 0.74);
	overflow: hidden;
	cursor: crosshair;
	touch-action: pan-y;
	user-select: none;
}
.mark {
	display: block;
	padding-inline-start: 1.6cqi;
	font: 400 29.5cqi/1 var(--font-display);
	white-space: nowrap;
	color: var(--color-paper-950);
	/* the still: solid letters over a fixed screen, for the server render and without canvas */
	mask:
		linear-gradient(#000 0 58%, transparent 58%),
		radial-gradient(circle, #000 0 0.012em, transparent 0.016em) 0 0 / 0.036em 0.036em;
}
.live .mark { color: transparent; }
canvas { opacity: 0; transition: opacity 0.4s var(--ease-settle); }
.live canvas { opacity: 1; }
</style>
