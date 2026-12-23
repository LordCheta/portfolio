<script lang="ts">
	import { Tween } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';

	export type Scene = {
		/** Where the locked bitcoin is. */
		coin: 'user' | 'vault' | 'thief' | 'operator';
		user: 'left' | 'right';
		/** The user holds rBTC on Rootstock. */
		rbtc: boolean;
		/** An operator's own coin, fronted to the user. */
		fronted: boolean;
		/** A proof crossing the cable: right is towards Rootstock. */
		proof: 'none' | 'right' | 'left';
	};
	let {
		scene,
		idle = false,
		masked = false,
		asleep = [false, false, false],
		alarm = -1
	}: {
		scene: Scene;
		/** Nothing is being explained, so proofs go back and forth. */
		idle?: boolean;
		masked?: boolean;
		asleep?: boolean[];
		alarm?: number;
	} = $props();

	// Drawn to work: a parabolic main cable, slightly slack side spans,
	// even panels. The figures are silhouettes, as on an architect's elevation.
	const [LEFT, RIGHT, TOP, DECK] = [500, 1100, 40, 400];
	const main = (t: number) => ({
		x: LEFT + 600 * t,
		y: TOP * (1 - t) ** 2 + 1000 * t * (1 - t) + TOP * t * t
	});
	/** Distance from a tower, 0 to 420, to cable height. */
	const side = (d: number) => TOP + (d / 420) * 358 + (d / 420) * (1 - d / 420) * 90;
	const hangers = Array.from({ length: 15 }, (_, i) => main((i + 1) / 16));
	const outer = Array.from({ length: 10 }, (_, i) => (i + 1) * 38);
	const truss = Array.from({ length: 112 }, (_, i) => `M${-1420 + i * 40} 400l40 20m0-20l-40 20`);
	const curve = Array.from({ length: 22 }, (_, i) => i * 20);
	const line = (way: 1 | -1) =>
		curve
			.map((d, i) => `${i ? 'L' : 'M'}${(way < 0 ? LEFT : RIGHT) + way * d} ${side(d)}`)
			.join('');
	const braces = [0, 1, 2, 3, 4].map((i) => 52 + i * 68);

	const COIN = { user: [684, 346], vault: [578, 348], thief: [840, 346], operator: [905, 346] };
	const OPERATORS = [745, 875, 940];

	const trip = new Tween(0, { duration: 1700, easing: cubicInOut });
	$effect(() => {
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (scene.proof === 'none') {
			if (!idle) return;
			if (calm) return void trip.set(0.5, { duration: 0 });
			let on = true;
			(async () => {
				await trip.set(0, { duration: 0 });
				for (let to = 1; on; to = 1 - to) await trip.set(to, { duration: 7000, delay: 500 });
			})();
			return () => (on = false);
		}
		const [from, to] = scene.proof === 'right' ? [0, 1] : [1, 0];
		trip.set(from, { duration: 0 });
		trip.set(calm ? 0.5 : to, { duration: calm ? 0 : 1700, delay: calm ? 0 : 200 });
	});
	const proofAt = $derived(main(trip.current));
	const [coinX, coinY] = $derived(COIN[scene.coin]);
</script>

{#snippet person()}
	<circle cy="-73" r="8.5" />
	<path d="M-11 -60Q0 -66 11 -60L13 -28H8L6 0H1L0 -24L-1 0H-6L-8 -28H-13Z" />
{/snippet}

<!-- The view fits the towers on a phone; wider screens see more of the drawing at each side. -->
<svg viewBox="440 0 720 530" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
	<g class="line">
		<path d={truss.join('')} stroke-width="1" />
		{#each hangers as p (p.x)}<path d="M{p.x} {p.y}V{DECK}" stroke-width="1" />{/each}
		{#each outer as d (d)}<path
				d="M{LEFT - d} {side(d)}V{DECK}M{RIGHT + d} {side(d)}V{DECK}"
				stroke-width="1"
			/>{/each}
		<path d="M-1500 400H3100M-1500 420H3100" stroke-width="3" />
		<path d="{line(-1)}{line(1)}M500 40Q800 500 1100 40" stroke-width="4.5" />
		{#each [LEFT, RIGHT] as x (x)}
			<path d="M{x - 14} 26V500M{x + 14} 26V500" stroke-width="5" />
			<path d="M{x - 20} 25H{x + 20}" stroke-width="8" />
			{#each braces as y (y)}<path
					d="M{x - 14} {y}l28 60m0-60l-28 60m0 4h28"
					stroke-width="1.8"
				/>{/each}
		{/each}
	</g>
	<g fill="var(--deep)">
		{#each [LEFT, RIGHT] as x (x)}<path d="M{x - 40} 470h80v40h-80z" />{/each}
		<path d="M-1500 492H3100V534H-1500Z" />
		<path d="M66 392h28v36h-28zM1506 392h28v36h-28z" />
	</g>

	<!-- The two chains. Rootstock makes blocks much faster than Bitcoin. -->
	<g class="line wide" stroke-width="2.5">
		<g class="btc">
			{#each { length: 14 } as _, i (i)}<path d="M{150 - i * 58} 436h38v38h-38zm0 19h-20" />{/each}
		</g>
		<g class="rsk">
			{#each { length: 14 } as _, i (i)}<path d="M{1452 + i * 58} 436h38v38h-38zm38 19h20" />{/each}
		</g>
	</g>
	<g class="text wide">
		<text x="450" y="452" text-anchor="end">Bitcoin</text>
		<text x="450" y="476" text-anchor="end" class="small">The coins stay locked here</text>
		<text x="1150" y="452">Rootstock</text>
		<text x="1150" y="476" class="small">Users spend the same value here</text>
	</g>
	<g class="text narrow">
		<text x="526" y="452">Bitcoin</text>
		<text x="1074" y="452" text-anchor="end">Rootstock</text>
	</g>
	<text class="text centre" x="800" y="452" text-anchor="middle">Only proofs move across</text>

	<!-- the vault, on the Bitcoin side -->
	<g class="line" stroke-width="4">
		<path d="M530 298h96v100h-96z" fill="#fff" />
		<circle cx="578" cy="348" r="34" stroke-width="2.5" />
		<path d="M578 314v-10M578 382v10M544 348h-10M612 348h10" stroke-width="2.5" />
	</g>

	<g
		class="move user"
		style:transform="translate({scene.user === 'left' ? 656 : 1010}px, {DECK - 2}px)"
	>
		{@render person()}
		<text class="text small" y="-94" text-anchor="middle">user</text>
		<g class={['fade', { on: scene.rbtc }]}>
			<circle cx="32" cy="-44" r="17" fill="#fff" stroke="var(--deep)" stroke-width="3" />
			<text class="text" x="32" y="-36" text-anchor="middle">₿</text>
		</g>
	</g>

	<!-- the other operators, each with a lamp; a bribed one is hollow, with the lamp out -->
	{#each OPERATORS as x, i (x)}
		<g transform="translate({x} {DECK - 2})" class={['operator', { out: asleep[i] }]}>
			{@render person()}
			<path d="M-22 0V-62" stroke="var(--deep)" stroke-width="2.5" />
			<circle class={['lamp', { alarm: i === alarm }]} cx="-22" cy="-69" r="8" />
		</g>
	{/each}

	<!-- you -->
	<g transform="translate(810 {DECK - 2})" class="you">
		{@render person()}
		{#if masked}<path d="M-10 -77h20v6h-20z" fill="#fff" />{/if}
		<text class="text" y="-92" text-anchor="middle">you</text>
	</g>

	<!-- the locked bitcoin, and an operator's own coin -->
	<g
		class={['move fade coin', { on: scene.fronted }]}
		style:transform="translate({scene.fronted ? 690 : 905}px, 352px)"
	>
		<circle r="18" />
		<text class="text" y="8" text-anchor="middle">₿</text>
	</g>
	<g class="move coin" style:transform="translate({coinX}px, {coinY}px)">
		<circle r="22" />
		<text class="text" y="9" text-anchor="middle">₿</text>
	</g>

	{#if scene.proof !== 'none' || idle}
		<g transform="translate({proofAt.x} {proofAt.y - 4})">
			<path
				d="M-15 -40h20l10 10v30h-30z"
				fill="#fff"
				stroke="var(--deep)"
				stroke-width="3"
				stroke-linejoin="round"
			/>
			<path d="M-8 -17l6 7 11-14" fill="none" stroke="var(--deep)" stroke-width="3.5" />
		</g>
	{/if}
</svg>

<style>
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		pointer-events: none;
		overflow: visible;
	}
	.line {
		fill: none;
		stroke: var(--deep);
	}
	.text {
		font-size: 24px;
		font-weight: 700;
		fill: var(--ink);
		stroke: none;
	}
	.small {
		font-size: 19px;
		font-weight: 500;
	}
	.narrow {
		display: none;
	}
	@media (max-width: 900px) {
		.wide,
		.centre {
			display: none;
		}
		.narrow {
			display: inline;
		}
		.text.small {
			font-size: 24px;
		}
	}
	.operator {
		fill: var(--deep);
	}
	.operator.out {
		fill: #fff;
		stroke: var(--deep);
		stroke-width: 1.8;
	}
	.lamp {
		fill: var(--amber-200);
		stroke: var(--deep);
		stroke-width: 2.5;
	}
	.out .lamp {
		fill: #fff;
	}
	.alarm {
		animation: flash 0.45s steps(2, jump-none) infinite alternate;
	}
	@keyframes flash {
		from {
			fill: #fff;
		}
		to {
			fill: var(--coral);
		}
	}
	.user {
		fill: var(--sage-500);
	}
	.you {
		fill: var(--coral);
	}
	.coin circle {
		fill: var(--amber);
		stroke: var(--ink);
		stroke-width: 3;
	}
	.move {
		transition:
			transform 1.1s cubic-bezier(0.5, 0, 0.3, 1),
			opacity 0.5s;
	}
	.fade {
		opacity: 0;
		transition:
			transform 1.1s cubic-bezier(0.5, 0, 0.3, 1),
			opacity 0.5s;
	}
	.fade.on {
		opacity: 1;
	}
	/* Each chain slides along by one block, then repeats. */
	.btc {
		animation: btc 9s cubic-bezier(0.6, 0, 0.3, 1) infinite;
	}
	.rsk {
		animation: rsk 3s cubic-bezier(0.6, 0, 0.3, 1) infinite;
	}
	@keyframes btc {
		0%,
		80% {
			transform: none;
		}
		100% {
			transform: translateX(-58px);
		}
	}
	@keyframes rsk {
		0%,
		55% {
			transform: none;
		}
		100% {
			transform: translateX(58px);
		}
	}
</style>
