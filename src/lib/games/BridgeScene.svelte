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
		masked = false,
		asleep = [false, false, false],
		alarm = -1
	}: { scene: Scene; masked?: boolean; asleep?: boolean[]; alarm?: number } = $props();

	const cable = (t: number) => ({
		x: 500 + 600 * t,
		y: 40 * (1 - t) ** 2 + 1000 * t * (1 - t) + 40 * t * t
	});
	const COIN = { user: [684, 366], vault: [578, 362], thief: [840, 366], operator: [905, 366] };
	const OPERATORS = [745, 875, 940];
	const hangers = Array.from({ length: 13 }, (_, i) => (i + 1) / 14);

	const trip = new Tween(0, { duration: 1700, easing: cubicInOut });
	$effect(() => {
		if (scene.proof === 'none') return;
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const [from, to] = scene.proof === 'right' ? [0, 1] : [1, 0];
		trip.set(from, { duration: 0 });
		trip.set(calm ? 0.5 : to, { duration: calm ? 0 : 1700, delay: calm ? 0 : 200 });
	});
	const proofAt = $derived(cable(trip.current));
	const [coinX, coinY] = $derived(COIN[scene.coin]);
</script>

<svg viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
	<defs>
		<linearGradient id="tower" x1="0" x2="1">
			<stop offset="0" stop-color="#3b3a38" />
			<stop offset="1" stop-color="#1f1e1c" />
		</linearGradient>
		<linearGradient id="peak" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#aec5ab" />
			<stop offset="1" stop-color="#cbdfc6" />
		</linearGradient>
	</defs>
	<circle class="sun" cx="800" cy="196" r="118" fill="var(--coral)" />
	<path
		d="M0 320 L120 250 210 284 330 190 440 262 560 226 690 312 820 270 940 316 1090 240 1180 280 1300 196 1400 264 1490 236 1600 296 V420 H0Z"
		fill="url(#peak)"
	/>
	<path
		class="tide"
		d="M-200 352 Q-100 326 0 346 T200 346 T400 346 T600 346 T800 346 T1000 346 T1200 346 T1400 346 T1600 346 T1800 346 V420 H-200Z"
		fill="var(--sage-400)"
	/>

	<!-- The two chains. Rootstock makes blocks much faster than Bitcoin. -->
	<g transform="translate(0 366)">
		<g class="chain btc">
			{#each { length: 9 } as _, i (i)}
				<path d="M{434 - i * 66} 27h-14" stroke="var(--ink)" stroke-width="7" />
				<rect
					x={368 - i * 66}
					width="52"
					height="54"
					rx="6"
					fill="var(--amber-200)"
					stroke="var(--ink)"
					stroke-width="5"
				/>
				<path
					d="M{382 - i * 66} 19h24M{382 - i * 66} 34h15"
					stroke="var(--amber-700)"
					stroke-width="5"
				/>
			{/each}
		</g>
		<g class="chain rsk">
			{#each { length: 9 } as _, i (i)}
				<path d="M{1166 + i * 66} 27h14" stroke="var(--ink)" stroke-width="7" />
				<rect
					x={1180 + i * 66}
					width="52"
					height="54"
					rx="6"
					fill="var(--sky-200)"
					stroke="var(--ink)"
					stroke-width="5"
				/>
				<path
					d="M{1194 + i * 66} 19h24M{1194 + i * 66} 34h15"
					stroke="var(--sky-700)"
					stroke-width="5"
				/>
			{/each}
		</g>
	</g>

	<g fill="none" stroke="var(--ink)">
		<path d="M-60 330 Q300 260 500 40 Q800 500 1100 40 Q1300 260 1660 330" stroke-width="9" />
		{#each hangers as t (t)}
			{@const p = cable(t)}
			<path d="M{p.x} {p.y}V420" stroke-width="3" opacity="0.55" />
		{/each}
	</g>
	{#each [500, 1100] as x (x)}
		<g transform="translate({x} 0)">
			<path d="M-34 420 L-24 22 H-4 L-6 420Z M34 420 L24 22 H4 L6 420Z" fill="url(#tower)" />
			<path d="M-28 22H28V44H-28Z M-28 130H28V148H-28Z M-31 262H31V282H-31Z" fill="var(--ink)" />
			<circle cy="12" r="8" fill="var(--amber)" />
		</g>
	{/each}
	<g font-size="27" font-weight="800" text-anchor="middle">
		<path d="M528 252h122v42H528z" fill="var(--amber-200)" stroke="var(--ink)" stroke-width="4" />
		<text x="589" y="283" fill="var(--ink)">Bitcoin</text>
		<path d="M930 252h142v42H930z" fill="var(--sky-200)" stroke="var(--ink)" stroke-width="4" />
		<text x="1001" y="283" fill="var(--ink)">Rootstock</text>
	</g>

	<!-- the vault, on the Bitcoin side -->
	<path d="M532 312h92v108h-92z" fill="var(--sage-600)" stroke="var(--ink)" stroke-width="6" />
	<path d="M578 315h43v102h-43z" fill="var(--sage-800)" />
	<circle cx="578" cy="362" r="33" fill="var(--ink)" />
	<path d="M544 402h68" stroke="var(--sky-200)" stroke-width="5" stroke-linecap="round" />

	{#snippet person(coat: string, shade: string, skin: string)}
		<path d="M-17 0V-46Q-17 -68 0 -68Q17 -68 17 -46V0Z" fill={coat} />
		<path d="M4 0V-67Q17 -64 17 -46V0Z" fill={shade} />
		<circle cy="-84" r="15" fill={skin} />
	{/snippet}

	<!-- the user -->
	<g class="move" style:transform="translate({scene.user === 'left' ? 656 : 1010}px, 420px)">
		{@render person('#ffffff', 'var(--stone-200)', '#a5673f')}
		<path d="M-16 -80Q-18 -104 0 -104Q18 -104 16 -80Q8 -92 0 -92Q-8 -92 -16 -80Z" fill="#5a2a14" />
		<g class={['fade', { on: scene.rbtc }]}>
			<circle cx="30" cy="-52" r="21" fill="var(--sky-200)" stroke="var(--ink)" stroke-width="5" />
			<text x="30" y="-43" text-anchor="middle" font-size="25" font-weight="800" fill="var(--ink)"
				>₿</text
			>
		</g>
	</g>

	<!-- the other operators, each with a lantern -->
	{#each OPERATORS as x, i (x)}
		<g transform="translate({x} 420)">
			{#if asleep[i]}
				<g transform="rotate(-90) translate(16 -4)">
					{@render person(
						'var(--sage-300)',
						'var(--sage-400)',
						['#8a4b2a', '#e0a77d', '#5d3320'][i]
					)}
				</g>
				<text x="-34" y="-46" font-size="26" font-weight="800" fill="var(--ink)">z z</text>
			{:else}
				{@render person('var(--sage-600)', 'var(--sage-700)', ['#8a4b2a', '#e0a77d', '#5d3320'][i])}
				<path d="M-18 -88Q0 -112 18 -88Z" fill="var(--ink)" />
				<g class={{ alarm: i === alarm }}>
					<path d="M-26 -72V-56" stroke="var(--ink)" stroke-width="3" />
					<rect
						x="-34"
						y="-56"
						width="16"
						height="22"
						rx="4"
						fill="var(--amber)"
						stroke="var(--ink)"
						stroke-width="3"
					/>
				</g>
			{/if}
		</g>
	{/each}

	<!-- you -->
	<g transform="translate(810 420)">
		{@render person('var(--crimson)', 'var(--crimson-700)', '#74412a')}
		{#if masked}<rect x="-16" y="-91" width="32" height="10" fill="var(--ink)" />{/if}
		<path d="M-17 -92Q0 -116 17 -92Z" fill="var(--ink)" />
		<text y="-119" text-anchor="middle" font-size="25" font-weight="800" fill="var(--ink)">you</text
		>
	</g>

	<!-- the locked bitcoin, and an operator's own coin -->
	<g
		class={['move fade', { on: scene.fronted }]}
		style:transform="translate({scene.fronted ? 686 : 905}px, 366px)"
	>
		<circle r="21" fill="var(--amber)" stroke="var(--ink)" stroke-width="5" />
		<text y="9" text-anchor="middle" font-size="25" font-weight="800" fill="var(--ink)">₿</text>
	</g>
	<g class="move" style:transform="translate({coinX}px, {coinY}px)">
		<circle r="24" fill="var(--amber)" stroke="var(--ink)" stroke-width="5" />
		<text y="10" text-anchor="middle" font-size="28" font-weight="800" fill="var(--ink)">₿</text>
	</g>

	{#if scene.proof !== 'none'}
		<g transform="translate({proofAt.x} {proofAt.y - 30})">
			<path
				d="M-20 -26h30l12 12v40h-42z"
				fill="#fff"
				stroke="var(--ink)"
				stroke-width="4"
				stroke-linejoin="round"
			/>
			<path d="M-10 4l8 9 15 -19" fill="none" stroke="var(--sage-600)" stroke-width="6" />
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
	.sun {
		animation: glow 7s ease-in-out infinite alternate;
		transform-origin: 800px 196px;
	}
	@keyframes glow {
		to {
			transform: scale(1.05);
		}
	}
	.tide {
		animation: tide 14s linear infinite;
	}
	@keyframes tide {
		to {
			transform: translateX(200px);
		}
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
			transform: translateX(-66px);
		}
	}
	@keyframes rsk {
		0%,
		55% {
			transform: none;
		}
		100% {
			transform: translateX(66px);
		}
	}
	.alarm {
		animation: swing 0.5s ease-in-out infinite alternate;
		transform-origin: -26px -72px;
	}
	@keyframes swing {
		from {
			transform: rotate(-22deg);
		}
		to {
			transform: rotate(22deg);
		}
	}
</style>
