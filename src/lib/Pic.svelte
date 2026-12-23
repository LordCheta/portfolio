<script lang="ts">
	let { slug, whole = false }: { slug: string; whole?: boolean } = $props();
	const balls = [
		{ x: 124, y: 140, n: 4 },
		{ x: 172, y: 152, n: 6 },
		{ x: 200, y: 112, n: 2 },
		{ x: 150, y: 100, n: 6 },
		{ x: 118, y: 84, n: 6 }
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

<!-- One line drawing per game, in the style of the bridge. Amber or vermilion marks the point of it. -->
<svg
	viewBox="0 0 320 200"
	preserveAspectRatio="{whole ? 'xMinYMid' : 'xMidYMid'} meet"
	aria-hidden="true"
>
	{#if slug === 'union-bridge'}
		<path d="M-10 118Q50 104 90 24Q160 214 230 24Q270 104 330 118" />
		<path d="M82 14V186M98 14V186M222 14V186M238 14V186M82 60h16M82 100h16M222 60h16M222 100h16" />
		<path d="M0 146h320M0 160h320" />
		<path
			d="M118 78v68M139 108v38M160 118v28M181 108v38M202 78v68M60 78v68M260 78v68"
			class="thin"
		/>
	{:else if slug === 'name-service'}
		<path d="M54 58h184l46 50-46 50H54z" fill="#fff" />
		<circle cx="240" cy="108" r="10" />
		<path d="M250 108Q292 94 304 30" />
		<text x="78" y="125" font-size="48">.rsk</text>
	{:else if slug === 'hardware-wallet'}
		<g transform="rotate(-8 160 104)">
			<rect x="40" y="48" width="240" height="112" rx="22" fill="#fff" />
			<rect x="64" y="70" width="146" height="68" class="hot" />
			<path d="M108 104l19 19 38-38" stroke-width="9" />
			<circle cx="246" cy="104" r="15" />
		</g>
	{:else if slug === 'collective-dao'}
		<path d="M50 108h220v78H50z" fill="#fff" />
		<path d="M118 108V18h84v90" fill="#fff" />
		<path d="M136 58l18 20 32-40" class="mark" />
		<path d="M34 108h252M50 136h220" />
	{:else if slug === 'remittance'}
		<path d="M34 146Q160 -34 286 146" stroke-dasharray="2 14" />
		<path d="M112 34h96v64h-96zl48 36 48-36" fill="#fff" />
		<circle cx="34" cy="158" r="18" class="hot" /><circle cx="286" cy="158" r="18" fill="#fff" />
	{:else if slug === 'identity'}
		<rect x="40" y="34" width="240" height="140" fill="#fff" />
		<circle cx="100" cy="86" r="21" /><path d="M62 150q4-34 38-34t38 34" />
		<path d="M164 72h90M164 100h90" /><path d="M164 130h54" class="mark" />
	{:else if slug === 'microservices'}
		{#each bars as [x, h], i (x)}
			<path d="M{x} {186 - h}h48v{h}h-48z" class={{ hot: i === 1 }} fill="#fff" />
		{/each}
		<path d="M20 42h280" stroke-dasharray="14 10" />
	{:else if slug === 'lottery-board'}
		<circle cx="160" cy="100" r="86" fill="#fff" />
		{#each balls as b, i (i)}
			<circle cx={b.x} cy={b.y} r="23" class={{ hot: b.n === 6 }} fill="#fff" />
			<text x={b.x} y={b.y + 9} text-anchor="middle" font-size="25">{b.n}</text>
		{/each}
	{:else if slug === 'obiex'}
		{#each candles as [x, y, h], i (x)}
			<path d="M{x + 14} {y - 16}v{h + 32}" />
			<path d="M{x} {y}h28v{h}h-28z" class={{ hot: i === 2 }} fill="#fff" />
		{/each}
	{:else if slug === 'sportive360'}
		<path d="M30 142h80v44H30zM110 98h100v88H110zM210 122h80v64h-80z" fill="#fff" />
		<path d="M110 98h100v88H110z" class="hot" />
		<circle cx="160" cy="52" r="34" fill="#fff" /><path d="M160 36l16 12-6 18h-20l-6-18z" />
	{:else if slug === 'uptime-monitor'}
		<path d="M10 122h74l18-34 24 80 28-134 26 108 14-20h116" />
		<circle cx="154" cy="28" r="12" class="hot" />
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 100%;
		fill: none;
		stroke: var(--deep);
		stroke-width: 6;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	text {
		fill: var(--deep);
		stroke: none;
		font-weight: 700;
	}
	.thin {
		stroke-width: 2.5;
	}
	.hot {
		fill: var(--amber-200);
	}
	.mark {
		stroke: var(--coral);
		stroke-width: 9;
	}
</style>
