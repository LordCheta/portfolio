<script lang="ts">
	// The backdrop of every page: bundles of bridge cables that hang between
	// unseen towers, twist slowly, and hum when the mouse crosses them. Lights
	// cross over them, amber on Bitcoin's side and sky on Rootstock's.
	import { onMount } from 'svelte';

	let canvas: HTMLCanvasElement;

	type Rgb = [number, number, number];
	const SAGE: Rgb = [110, 138, 106];
	const AMBER: Rgb = [224, 162, 58];
	const CORAL: Rgb = [226, 102, 75];
	const SKY: Rgb = [76, 147, 201];
	const INDIGO: Rgb = [88, 120, 250];

	/** A bundle of cables. Nearer ones are thicker, faster and move more on scroll. */
	const BUNDLES = [
		{
			at: 0.24,
			span: 1100,
			sag: 150,
			fan: 120,
			speed: 0.008,
			near: 0.55,
			ends: [SKY, INDIGO],
			n: 13
		},
		{ at: 0.66, span: 860, sag: 210, fan: 190, speed: -0.014, near: 1, ends: [SAGE, CORAL], n: 17 }
	];
	const STEP = 8;
	/** Where the picture is held for people who turn motion off. */
	const STILL = 21000;

	const mix = (a: Rgb, b: Rgb, t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
	const rgba = (c: number[], a: number) => `rgba(${c.join(',')},${a})`;

	type Pluck = { x: number; force: number; born: number };
	type Light = { bundle: number; strand: number; x: number; pace: number; crossed: number };

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const still = matchMedia('(prefers-reduced-motion: reduce)');
		let w = 0;
		let h = 0;
		let frame = 0;
		let last = 0;
		let scroll = scrollY;
		let mouse: { x: number; y: number } | null = null;
		let strokes: CanvasGradient[][] = [];
		const plucks: (Pluck | null)[][] = BUNDLES.map((b) => Array(b.n).fill(null));
		let lights: Light[] = [];

		/** Height of one cable at x. This one formula shapes the whole backdrop. */
		function height(b: number, s: number, x: number, time: number) {
			const B = BUNDLES[b];
			const u = (x + time * B.speed + b * 300) / B.span;
			const bay = Math.floor(u);
			// 0 at a tower, 1 at mid-span: cables gather at towers and fan out between.
			const open = 1 - ((u - bay) * 2 - 1) ** 2;
			const place = s / (B.n - 1) - 0.5;
			const twist = Math.cos(time * 0.00022 + bay * 1.9 + (u - bay) * 2.4);
			let y =
				h * B.at +
				Math.sin(scroll * 0.0011 + b * 2) * h * 0.16 * B.near +
				Math.sin(time * 0.00016 + b * 3) * 26 +
				B.sag * (open - 0.5) +
				place * (14 + B.fan * open * twist);
			const p = plucks[b][s];
			if (p) {
				const age = (time - p.born) / 1000;
				const reach = 150 + age * 240;
				y +=
					p.force *
					Math.exp(-age * 1.9) *
					Math.sin(age * 24) *
					Math.exp(-(((x - p.x) / reach) ** 2)) *
					open;
			}
			return y;
		}

		function resize() {
			const dpr = Math.min(devicePixelRatio || 1, 2);
			w = innerWidth;
			h = innerHeight;
			canvas.width = w * dpr;
			canvas.height = h * dpr;
			ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
			// Text starts on the left, so the cables stay faint there on wide screens.
			const quiet = w > 800 ? 0.38 : 0.5;
			strokes = BUNDLES.map((B) =>
				Array.from({ length: B.n }, (_, s) => {
					const c = mix(B.ends[0], B.ends[1], s / (B.n - 1));
					const a = 0.2 + 0.2 * B.near;
					const g = ctx!.createLinearGradient(0, 0, w, 0);
					g.addColorStop(0, rgba(c, a * quiet));
					g.addColorStop(0.45, rgba(c, a * quiet));
					g.addColorStop(1, rgba(c, w > 800 ? a : a * quiet));
					return g;
				})
			);
			lights = Array.from({ length: w > 800 ? 9 : 4 }, (_, i) => ({
				bundle: i % 2,
				strand: (i * 5 + 2) % BUNDLES[i % 2].n,
				x: ((i * 0.618) % 1) * w,
				pace: 70 + ((i * 37) % 60),
				crossed: -1e9
			}));
			if (still.matches) draw(STILL, 0);
		}

		function draw(time: number, dt: number) {
			ctx!.clearRect(0, 0, w, h);
			ctx!.lineCap = 'round';
			BUNDLES.forEach((B, b) => {
				ctx!.lineWidth = 0.7 + B.near * 0.6;
				for (let s = 0; s < B.n; s++) {
					const p = plucks[b][s];
					if (p && time - p.born > 3000) plucks[b][s] = null;
					ctx!.strokeStyle = strokes[b][s];
					ctx!.beginPath();
					for (let x = -STEP; x <= w + STEP; x += STEP) ctx!.lineTo(x, height(b, s, x, time));
					ctx!.stroke();
				}
			});
			for (const l of lights) {
				const before = l.x;
				l.x += (l.pace * dt) / 1000;
				if (before < w / 2 && l.x >= w / 2) l.crossed = time;
				if (l.x > w + 160) {
					l.x = -20;
					l.strand = (l.strand + 4) % BUNDLES[l.bundle].n;
				}
				const c = l.x < w / 2 ? AMBER : SKY;
				// Dim behind the text column, full strength in the open space beside it.
				const lit = w > 800 ? 0.3 + 0.7 * Math.min(1, Math.max(0, l.x / w - 0.35) / 0.25) : 0.4;
				const y = height(l.bundle, l.strand, l.x, time);
				ctx!.lineWidth = 2.4;
				for (let i = 0; i < 9; i++) {
					ctx!.strokeStyle = rgba(c, lit * 0.75 * (1 - i / 9) ** 1.6);
					ctx!.beginPath();
					ctx!.moveTo(l.x - i * 12, height(l.bundle, l.strand, l.x - i * 12, time));
					ctx!.lineTo(l.x - i * 12 - 12, height(l.bundle, l.strand, l.x - i * 12 - 12, time));
					ctx!.stroke();
				}
				ctx!.fillStyle = rgba(c, lit * 0.2);
				ctx!.beginPath();
				ctx!.arc(l.x, y, 9, 0, 7);
				ctx!.fill();
				ctx!.fillStyle = rgba(c, lit);
				ctx!.beginPath();
				ctx!.arc(l.x, y, 3.6, 0, 7);
				ctx!.fill();
				// A ring marks the moment a light reaches the other chain.
				const ring = (time - l.crossed) / 1100;
				if (ring >= 0 && ring < 1) {
					ctx!.strokeStyle = rgba(SKY, 0.7 * (1 - ring));
					ctx!.lineWidth = 2;
					ctx!.beginPath();
					ctx!.arc(l.x, y, 6 + ring * 30, 0, 7);
					ctx!.stroke();
				}
			}
		}
		function loop(now: number) {
			frame = requestAnimationFrame(loop);
			// Capped near 60 a second, so fast screens don't do double the work.
			if (now - last < 15) return;
			const dt = Math.min(now - last, 50);
			last = now;
			scroll += (scrollY - scroll) * 0.08;
			draw(now, dt);
		}
		function start() {
			cancelAnimationFrame(frame);
			if (still.matches) draw(STILL, 0);
			else frame = requestAnimationFrame(loop);
		}
		/** Pluck every cable the mouse has just crossed. */
		function move(e: PointerEvent) {
			if (e.pointerType !== 'mouse' || still.matches) return;
			const from = mouse;
			mouse = { x: e.clientX, y: e.clientY };
			if (!from) return;
			const now = performance.now();
			BUNDLES.forEach((B, b) => {
				for (let s = 0; s < B.n; s++) {
					const y = height(b, s, mouse!.x, now);
					if (from.y < y === mouse!.y < y) continue;
					const force = Math.max(-26, Math.min(26, (mouse!.y - from.y) * 1.4));
					const p = plucks[b][s];
					if (p && now - p.born < 250) continue;
					plucks[b][s] = { x: mouse!.x, force, born: now };
				}
			});
		}
		const leave = () => (mouse = null);

		resize();
		start();
		addEventListener('resize', resize);
		addEventListener('pointermove', move, { passive: true });
		document.documentElement.addEventListener('pointerleave', leave);
		still.addEventListener('change', start);
		return () => {
			cancelAnimationFrame(frame);
			removeEventListener('resize', resize);
			removeEventListener('pointermove', move);
			document.documentElement.removeEventListener('pointerleave', leave);
			still.removeEventListener('change', start);
		};
	});
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
	/* Above the coloured bands, below everything in them (see .inner in app.css). */
	canvas {
		position: fixed;
		inset: 0;
		width: 100%;
		height: 100%;
		z-index: 0;
		pointer-events: none;
	}
	@media print {
		canvas {
			display: none;
		}
	}
</style>
