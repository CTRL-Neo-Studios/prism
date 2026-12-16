<script setup lang="ts">
type Spring = { x: number, v: number, t: number, k: number, c: number }

const NAMES = ['Rings', 'Fan', 'Nest']
// where the loose layer rests, as a fraction of the plate, while nobody is touching it
const REST = [[0.58, 0.44], [0.62, 0.36], [0.62, 0.5]] as const

const spring = (k: number, c: number): Spring => ({x: 0, v: 0, t: 0, k, c})
// semi-implicit Euler; callers sub-step at 240 Hz so stiff springs stay stable at any frame rate
const step = (s: Spring, dt: number) => {
	s.v += (-s.k * (s.x - s.t) - s.c * s.v) * dt
	s.x += s.v * dt
}

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes, uB; uniform vec4 uM; uniform vec3 uWave; uniform float uDpr, uPress, uAmp; uniform int uFrom, uTo;
const vec3 INK = vec3(.114, .114, .110), PAPER = vec3(.898, .875, .824), RED = vec3(.898, .302, .349),
	DEEP = vec3(.725, .196, .259), GRAPH = vec3(.153, .153, .145), GLOW = vec3(1., .471, .510);
const float TAU = 6.2831853;

// Constant-width line every per of field v; g = field change per css px. Fades to flat tone where lines get denser than pixels.
float stroke(float v, float g, float per, float w) {
	float sp = per / max(g, 1e-5);
	float d = abs(fract(v / per) - .5) * sp * uDpr, hw = .5 * w * uDpr;
	return mix(min(w / sp, .92), 1. - smoothstep(hw - .6, hw + .6, d), smoothstep(1.5, 3.5, sp * uDpr));
}
vec2 rings(vec2 q) { return vec2(length(q), 1.); }
vec2 rays(vec2 q) { return vec2(atan(q.y, -q.x), 1. / max(length(q), 1e-3)); }
// circles sharing one tangent point at the origin, opening upward; value = radius
vec2 nest(vec2 q) { float y = max(-q.y, 1e-3), v = dot(q, q) / (2. * y); return vec2(v, v / y); }

vec3 plate(int id, vec2 p) {
	mat2 M = mat2(uM.x, uM.y, uM.z, uM.w); vec2 C = uRes * .5; float k = 1. - .09 * uPress;
	if (id == 0) {
		vec2 a = rings(p - C), b = rings(M * (p - uB));
		return mix(RED, INK, max(stroke(a.x, a.y, 9., 1.3), stroke(b.x, b.y, 9. * k, 1.3)));
	}
	if (id == 1) {
		float per = TAU / 240.;
		vec2 a = rays(p - vec2(uRes.x + 60., C.y)), b = rays(M * (p - uB));
		vec3 c = mix(PAPER, INK, stroke(a.x, a.y, per, 1.2));
		return mix(c, DEEP, stroke(b.x + uPress * .3, b.y, per, 1.3));
	}
	float R = uRes.y * .44, pa = 7., pb = 7. * k;
	vec2 a = nest(p - C - vec2(0., R)), b = nest(M * (p - uB - vec2(0., R)));
	vec3 c = GRAPH + GLOW * .2 * exp(-dot(p - uB, p - uB) / (R * R));
	c = mix(c, PAPER, .14 * (1. - smoothstep(.08, .16, length(fract(p / 6.) - .5))));
	c = mix(c, PAPER, .9 * stroke(a.x, a.y, pa, 1.2) * step(a.x, floor(R / pa) * pa));
	return mix(c, GLOW, stroke(b.x, b.y, pb, 1.2) * step(b.x, floor(R / pb) * pb));
}

void main() {
	vec2 p = vec2(gl_FragCoord.x / uDpr, uRes.y - gl_FragCoord.y / uDpr), dv = p - uWave.xy;
	float d = max(length(dv), 1e-3), x = d - uWave.z;
	p += dv / d * uAmp * exp(-x * x / 1600.);  // the front bends what it passes over
	vec3 c = plate(uTo, p);
	if (uFrom != uTo) c = mix(c, plate(uFrom, p), smoothstep(-1., 1., x));
	c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .04;
	gl_FragColor = vec4(c, 1.);
}`

const panel = useTemplateRef<HTMLDivElement>('panel')
const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const live = ref(false) // WebGL is drawing; until then the CSS still shows and the controls stay hidden
const plate = ref(0)

let gl: WebGLRenderingContext | null = null
let U: Record<string, WebGLUniformLocation | null> = {}
let W = 1, H = 1, dpr = 1, left = 0, top = 0
let shown = 0, inside = false, down = false, px = 0, py = 0, raf = 0, last = 0, reduce = false
let wave: { x: number, y: number, t: number, R: number } | null = null
const sx = spring(110, 12), sy = spring(110, 12), press = spring(240, 13)

const measure = () => {
	const r = panel.value!.getBoundingClientRect()
	left = r.left; top = r.top
}

function size() {
	if (!gl) return
	measure()
	W = panel.value!.clientWidth; H = panel.value!.clientHeight
	dpr = Math.min(devicePixelRatio || 1, 2)
	canvas.value!.width = Math.round(W * dpr); canvas.value!.height = Math.round(H * dpr)
	gl.viewport(0, 0, canvas.value!.width, canvas.value!.height)
}

function next(x = W / 2, y = H / 2) {
	if (!live.value) return
	if (wave) shown = plate.value
	plate.value = (plate.value + 1) % NAMES.length
	wave = {x, y, t: performance.now(), R: Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 60}
}

function frame(now: number) {
	raf = requestAnimationFrame(frame)
	const dt = Math.min((now - last) / 1000, 0.05), t = now / 1000
	last = now
	if (inside) { sx.t = px - left; sy.t = py - top }
	else {
		// idle: slow drift, and scrolling slides the loose layer so touch gets a response too
		const [rx, ry] = REST[plate.value]!
		sx.t = rx * W + (reduce ? 0 : Math.sin(t * 0.37) * 26)
		sy.t = ry * H + (reduce ? 0 : Math.cos(t * 0.29) * 18 - scrollY * 0.35)
	}
	for (let i = 0, n = Math.ceil(dt * 240); i < n; i++) { step(sx, dt / n); step(sy, dt / n); step(press, dt / n) }

	// squash and stretch along the direction of travel
	const s = reduce ? 1 : 1 + Math.min(Math.hypot(sx.v, sy.v) / 3000, 0.25), a = Math.atan2(sy.v, sx.v)
	const c = Math.cos(a), n = Math.sin(a), inv = 1 / s

	let u = 0
	if (wave) {
		u = (now - wave.t) / 950
		if (u >= 1 || reduce) { shown = plate.value; wave = null }
	}
	const g = gl!
	g.uniform2f(U.uRes!, W, H); g.uniform1f(U.uDpr!, dpr)
	g.uniform2f(U.uB!, sx.x, sy.x)
	g.uniform4f(U.uM!, c * c * inv + n * n * s, c * n * (inv - s), c * n * (inv - s), n * n * inv + c * c * s)
	g.uniform1f(U.uPress!, press.x)
	g.uniform3f(U.uWave!, wave ? wave.x : 0, wave ? wave.y : 0, wave ? wave.R * (1 - (1 - u) ** 3) : 0)
	g.uniform1f(U.uAmp!, wave ? 36 * (1 - u) ** 2 : 0)
	g.uniform1i(U.uFrom!, shown); g.uniform1i(U.uTo!, plate.value)
	g.drawArrays(g.TRIANGLES, 0, 3)
	live.value = true
}

function start() {
	cancelAnimationFrame(raf)
	last = performance.now()
	raf = requestAnimationFrame(frame)
}

onMounted(() => {
	if (import.meta.dev) {
		const s = spring(110, 12); s.t = 1
		for (let i = 0; i < 960; i++) step(s, 1 / 240)
		console.assert(Math.abs(s.x - 1) < 1e-3, 'MoirePlate: spring should settle on its target')
	}

	const ctx = canvas.value!.getContext('webgl', {alpha: false, antialias: false, powerPreference: 'low-power'})
	if (!ctx) return
	const compile = (type: number, src: string) => {
		const sh = ctx.createShader(type)!
		ctx.shaderSource(sh, src); ctx.compileShader(sh)
		return sh
	}
	const prog = ctx.createProgram()
	ctx.attachShader(prog, compile(ctx.VERTEX_SHADER, 'attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }'))
	ctx.attachShader(prog, compile(ctx.FRAGMENT_SHADER, FRAG))
	ctx.bindAttribLocation(prog, 0, 'a')
	ctx.linkProgram(prog)
	// some GPUs reject the shader; the CSS version stays up
	if (!ctx.getProgramParameter(prog, ctx.LINK_STATUS)) return console.warn('MoirePlate: shader failed', ctx.getProgramInfoLog(prog))
	ctx.useProgram(prog)
	ctx.bindBuffer(ctx.ARRAY_BUFFER, ctx.createBuffer())
	ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW)
	ctx.enableVertexAttribArray(0); ctx.vertexAttribPointer(0, 2, ctx.FLOAT, false, 0, 0)
	for (const name of ['uRes', 'uDpr', 'uB', 'uM', 'uPress', 'uWave', 'uAmp', 'uFrom', 'uTo']) U[name] = ctx.getUniformLocation(prog, name)
	gl = ctx

	reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
	if (reduce) for (const s of [sx, sy, press]) s.c = 2 * Math.sqrt(s.k)
	size()
	// arrive off target and out of tune, then let the springs settle it
	sx.x = REST[0][0] * W - (reduce ? 0 : 520); sy.x = REST[0][1] * H + (reduce ? 0 : 300); press.x = reduce ? 0 : 2.4
})

onBeforeUnmount(() => {
	cancelAnimationFrame(raf)
	gl?.getExtension('WEBGL_lose_context')?.loseContext()
	gl = null
})

useResizeObserver(panel, size)
// only draw while the plate is on screen
useIntersectionObserver(panel, ([e]) => {
	cancelAnimationFrame(raf)
	if (gl && e?.isIntersecting) start()
})
useEventListener('scroll', () => gl && measure(), {passive: true})

const track = (e: PointerEvent) => { inside = true; px = e.clientX; py = e.clientY }
useEventListener(panel, 'pointermove', track)
useEventListener(panel, 'pointerdown', (e: PointerEvent) => {
	if (e.button) return
	track(e); down = true; press.t = 1
})
useEventListener(panel, 'pointerup', (e: PointerEvent) => {
	if (down) next(e.clientX - left, e.clientY - top)
	down = false; press.t = 0
	if (e.pointerType !== 'mouse') inside = false
})
const leave = () => { inside = down = false; press.t = 0 }
useEventListener(panel, 'pointerleave', leave)
useEventListener(panel, 'pointercancel', leave)
</script>

<template>
	<figure class="grid grid-rows-[1fr_auto]">
		<div ref="panel" class="plate" :class="{ live }">
			<canvas ref="canvas" aria-hidden="true" class="absolute inset-0 size-full"/>
		</div>
		<figcaption class="caption flex items-center gap-4 border-b border-default py-3 text-muted">
			<i class="dia"/>
			<span>Fig.&nbsp;<b class="font-medium text-highlighted">0{{ plate + 1 }}</b></span>
			<span class="name text-highlighted" aria-live="polite"><span :key="plate" class="swap">{{ NAMES[plate] }}</span></span>
			<i class="dots"/>
			<template v-if="live">
				<span class="hint mouse">Move · hold · release</span>
				<span class="hint touch">Drag · tap · scroll</span>
				<button type="button" class="next caption text-highlighted" @click="next()">Next plate <i class="dia"/></button>
			</template>
		</figcaption>
	</figure>
</template>

<style scoped>
.plate {
	--n: 18px;
	position: relative;
	min-height: 16rem;
	cursor: crosshair;
	touch-action: pan-y;
	user-select: none;
	clip-path: polygon(var(--n) 0, calc(100% - var(--n)) 0, 100% var(--n), 100% calc(100% - var(--n)), calc(100% - var(--n)) 100%, var(--n) 100%, 0 calc(100% - var(--n)), 0 var(--n));
	/* the still version, for the server render and for browsers without WebGL */
	background:
		repeating-radial-gradient(circle at 50% 50%, var(--color-paper-950) 0 1.3px, transparent 1.3px 9px),
		repeating-radial-gradient(circle at 58% 44%, var(--color-paper-950) 0 1.3px, transparent 1.3px 9px),
		var(--color-crimson-500);
}
/* carbon under a running canvas, or its subpixel edge shows red under the dark plate */
.plate.live { background: var(--color-paper-950); }
canvas { opacity: 0; transition: opacity 0.5s var(--ease-settle); }
.live canvas { opacity: 1; }

.dia {
	flex: none;
	width: 0.5rem;
	height: 0.5rem;
	border: 1px solid currentColor;
	rotate: 45deg;
	transition: rotate 0.7s var(--ease-overshoot), background-color 0.3s, border-color 0.3s;
}
.dots {
	flex: 1;
	height: 10px;
	background: radial-gradient(circle, currentColor 0.8px, transparent 1px) 0 0 / 6px 5px;
	opacity: 0.45;
}
.name { display: inline-block; overflow: hidden; vertical-align: bottom; }
.swap { display: inline-block; animation: swap 0.7s var(--ease-settle); }
@keyframes swap { from { translate: 0 110%; } }

.next { display: inline-flex; align-items: center; gap: 0.6rem; padding-block: 0.6rem; cursor: pointer; }
.next:is(:hover, :focus-visible) .dia { rotate: 135deg; background: var(--ui-primary); border-color: var(--ui-primary); }
.next:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }

.touch { display: none; }
@media (hover: none) {
	.mouse { display: none; }
	.touch { display: inline; }
}
@media (max-width: 40rem) {
	.hint { display: none; }
}
@media (prefers-reduced-motion: reduce) {
	.swap { animation: none; }
}
</style>
