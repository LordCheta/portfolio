<script lang="ts">
	// The dots behind every page. Every few seconds a line of bridge cables
	// sweeps up through them, with a few lights running along the cable.
	import { onMount } from 'svelte';

	let canvas: HTMLCanvasElement;
	const GAP = 26;
	const SPAN = 420;
	const SAG = 130;
	const SWEEP = 9000;

	/** How far the cable hangs below its towers at x. */
	const sag = (x: number) => {
		const u = ((((x / SPAN) % 1) + 1) % 1) * 2 - 1;
		return SAG * (1 - u * u);
	};

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		const still = matchMedia('(prefers-reduced-motion: reduce)');
		let w = 0;
		let h = 0;
		let frame = 0;
		let last = 0;
		const mouse = { x: -999, y: -999 };

		function resize() {
			const dpr = Math.min(devicePixelRatio || 1, 2);
			w = innerWidth;
			h = innerHeight;
			canvas.width = w * dpr;
			canvas.height = h * dpr;
			ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
			if (still.matches) draw(SWEEP * 0.45);
		}
		function draw(time: number) {
			ctx!.clearRect(0, 0, w, h);
			const towers = h + 60 - ((time % SWEEP) / SWEEP) * (h + SAG + 320);
			const drift = time * 0.012;
			const lights = [0, 1, 2, 3].map(
				(i) => ((time * 0.16 + (i * (w + 200)) / 4) % (w + 200)) - 100
			);
			for (let gy = GAP / 2; gy < h; gy += GAP) {
				for (let gx = GAP / 2; gx < w; gx += GAP) {
					const cable = towers + sag(gx + drift);
					const d = gy - cable;
					let glow = Math.exp(-((d / 17) ** 2));
					// Towers: the columns nearest each cusp light up below the cable.
					const u = ((((gx + drift) / SPAN) % 1) + 1) % 1;
					const tower = Math.min(u, 1 - u) * SPAN < GAP / 2;
					if (tower && gy > towers && gy < towers + 260)
						glow = Math.max(glow, 0.75 * (1 - (gy - towers) / 260));
					let x = gx;
					let y = gy;
					const mx = gx - mouse.x;
					const my = gy - mouse.y;
					const near = Math.exp(-(mx * mx + my * my) / 9000);
					if (near > 0.02) {
						const r = Math.hypot(mx, my) || 1;
						x += (mx / r) * near * 9;
						y += (my / r) * near * 9;
						glow = Math.max(glow, near * 0.8);
					}
					const lit = glow > 0.35 && lights.some((l) => Math.abs(l - gx) < GAP * 0.9);
					ctx!.fillStyle = lit
						? 'rgba(201, 79, 18, 0.95)'
						: `rgba(6, 42, 43, ${(0.14 + glow * 0.4).toFixed(3)})`;
					ctx!.beginPath();
					ctx!.arc(x, y, lit ? 4.2 : 1.3 + glow * 2.1, 0, 6.2832);
					ctx!.fill();
				}
			}
		}
		function loop(now: number) {
			frame = requestAnimationFrame(loop);
			// 30 frames a second is plenty, and kinder to batteries.
			if (now - last < 32) return;
			last = now;
			draw(now);
		}
		function start() {
			cancelAnimationFrame(frame);
			if (still.matches) draw(SWEEP * 0.45);
			else frame = requestAnimationFrame(loop);
		}
		const move = (e: PointerEvent) => {
			if (e.pointerType === 'mouse') [mouse.x, mouse.y] = [e.clientX, e.clientY];
		};
		const leave = () => (mouse.x = mouse.y = -999);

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
