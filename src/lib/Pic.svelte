<script lang="ts">
	let { slug, whole = false }: { slug: string; whole?: boolean } = $props();
	const balls = [
		{ x: 124, y: 140, c: 'var(--indigo)', n: 4 },
		{ x: 172, y: 152, c: 'var(--amber)', n: 6 },
		{ x: 200, y: 112, c: 'var(--indigo)', n: 2 },
		{ x: 150, y: 100, c: 'var(--amber)', n: 6 },
		{ x: 118, y: 84, c: 'var(--amber)', n: 6 }
	];
	const candles = [
		[50, 70, 60],
		[98, 50, 70],
		[146, 84, 54],
		[194, 40, 66],
		[242, 22, 74]
	];
	const bars = [
		[40, 90],
		[104, 140],
		[168, 60],
		[232, 112]
	];
</script>

<!-- One big, plain picture per game. It fills and crops to its frame unless `whole`. -->
<svg
	viewBox="0 0 320 200"
	preserveAspectRatio={whole ? 'xMinYMax meet' : 'xMidYMax slice'}
	aria-hidden="true"
>
	{#if slug === 'union-bridge'}
		<circle cx="160" cy="92" r="46" fill="var(--coral)" />
		<path
			d="M-10 130 Q50 110 90 20 Q160 220 230 20 Q270 110 330 130"
			fill="none"
			stroke="var(--ink)"
			stroke-width="7"
		/>
		<path d="M82 14h16v186H82zM222 14h16v186h-16zM0 160h320v40H0z" fill="var(--ink)" />
	{:else if slug === 'name-service'}
		<path d="M60 60h180l44 50-44 50H60z" fill="var(--indigo)" /><circle
			cx="238"
			cy="110"
			r="11"
			fill="var(--tone-sky)"
		/>
		<text x="82" y="126" font-size="46" font-weight="800" fill="#fff">.rsk</text>
		<path d="M249 110 Q292 96 304 34" fill="none" stroke="var(--ink)" stroke-width="6" />
	{:else if slug === 'hardware-wallet'}
		<g transform="rotate(-10 160 110)"
			><rect x="50" y="56" width="220" height="104" rx="24" fill="var(--ink)" /><rect
				x="74"
				y="78"
				width="132"
				height="60"
				rx="6"
				fill="var(--amber-200)"
			/><path d="M94 108l16 16 34-34" fill="none" stroke="var(--ink)" stroke-width="9" /><circle
				cx="238"
				cy="108"
				r="14"
				fill="var(--graphite-600)"
			/></g
		>
	{:else if slug === 'collective-dao'}
		<path d="M50 110h220v100H50z" fill="var(--sage-400)" /><path
			d="M160 110h110v100H160z"
			fill="var(--sage-600)"
		/><path d="M36 96h248v24H36z" fill="var(--stone-200)" /><path
			d="M110 104h100v8H110z"
			fill="var(--ink)"
		/>
		<g transform="rotate(-9 160 60)"
			><path d="M122 14h78v92h-78z" fill="#fff" /><path
				d="M140 52l16 18 28-34"
				fill="none"
				stroke="var(--sage-600)"
				stroke-width="9"
			/></g
		>
	{:else if slug === 'remittance'}
		<path
			d="M0 156 Q160 -50 320 156"
			fill="none"
			stroke="var(--ink)"
			stroke-width="5"
			stroke-dasharray="3 14"
			stroke-linecap="round"
		/>
		<g transform="rotate(8 170 62)"
			><path d="M112 32h116v66H112z" fill="#fff" stroke="var(--ink)" stroke-width="5" /><path
				d="M112 32l58 40 58-40"
				fill="none"
				stroke="var(--ink)"
				stroke-width="5"
			/></g
		>
		<circle cx="26" cy="158" r="20" fill="var(--coral)" /><circle
			cx="294"
			cy="158"
			r="20"
			fill="var(--sage-600)"
		/>
	{:else if slug === 'identity'}
		<rect x="46" y="44" width="228" height="140" rx="14" fill="#fff" /><path
			d="M46 58a14 14 0 0 1 14-14h200a14 14 0 0 1 14 14v14H46z"
			fill="var(--ink)"
		/>
		<circle cx="104" cy="112" r="21" fill="#8a4b2a" /><path
			d="M66 184q2-44 38-44t38 44z"
			fill="var(--indigo-300)"
		/><path d="M160 96h88v11h-88zM160 122h88v11h-88z" fill="var(--stone-300)" /><path
			d="M160 148h56v11h-56z"
			fill="var(--crimson)"
		/>
	{:else if slug === 'microservices'}
		{#each bars as [x, h], i (x)}<path
				d="M{x} {200 - h}h48v{h}h-48z"
				fill={i === 1 ? 'var(--amber-200)' : 'var(--indigo-300)'}
			/><path
				d="M{x + 24} {200 - h}h24v{h}h-24z"
				fill={i === 1 ? 'var(--amber)' : 'var(--indigo)'}
			/>{/each}
		<path d="M20 52h280" stroke="var(--ink)" stroke-width="5" stroke-dasharray="14 9" />
	{:else if slug === 'lottery-board'}
		<circle cx="160" cy="104" r="84" fill="#fff" stroke="var(--ink)" stroke-width="6" />
		{#each balls as b, i (i)}<circle cx={b.x} cy={b.y} r="24" fill={b.c} /><text
				x={b.x}
				y={b.y + 9}
				text-anchor="middle"
				font-size="25"
				font-weight="800"
				fill={b.n === 6 ? 'var(--ink)' : '#fff'}>{b.n}</text
			>{/each}
	{:else if slug === 'obiex'}
		{#each candles as [x, y, h], i (x)}<path
				d="M{x + 14} {y - 18}v{h + 40}"
				stroke="var(--ink)"
				stroke-width="4"
			/><path d="M{x} {y}h28v{h}h-28z" fill={i === 2 ? 'var(--coral)' : 'var(--indigo)'} />{/each}
	{:else if slug === 'sportive360'}
		<path d="M30 150h80v50H30zM210 126h80v74h-80z" fill="var(--sage-500)" /><path
			d="M110 90h100v110H110z"
			fill="var(--amber)"
		/><circle cx="160" cy="54" r="34" fill="#fff" /><path
			d="M160 38l16 11-6 19h-20l-6-19z"
			fill="var(--ink)"
		/>
	{:else if slug === 'uptime-monitor'}
		<path
			d="M0 122h84l18-34 24 86 28-140 26 112 14-24h126"
			fill="none"
			stroke="var(--indigo)"
			stroke-width="8"
			stroke-linejoin="round"
		/><circle cx="154" cy="34" r="14" fill="var(--crimson)" />
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
</style>
