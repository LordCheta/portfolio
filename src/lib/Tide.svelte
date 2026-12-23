<script lang="ts">
	// Water drawn as an engraver would: waves that get thinner until the page is white.
	// It joins a dark band to the page without a hard edge. `up` puts the water below.
	let { up = false }: { up?: boolean } = $props();
	const waves = Array.from({ length: 13 }, (_, i) => {
		const y = 6 + i * 7 + i * i * 0.18;
		const dip = 3 + (i % 3);
		const start = -400 + ((i * 137) % 200);
		return {
			d: `M${start} ${y}q50 ${dip} 100 0${'t100 0'.repeat(22)}`,
			thick: 7.5 * (1 - i / 13) ** 1.5 + 0.35
		};
	});
</script>

<svg viewBox="0 0 1600 125" preserveAspectRatio="xMidYMin slice" class={{ up }} aria-hidden="true">
	<path d="M0 0H1600V8H0z" fill="var(--deep)" stroke="none" />
	{#each waves as w (w.d)}<path d={w.d} stroke-width={w.thick} />{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		height: 120px;
		margin-top: -1px;
		fill: none;
		stroke: var(--deep);
	}
	.up {
		transform: scaleY(-1);
		margin: 0 0 -1px;
	}
	@media print {
		svg {
			display: none;
		}
	}
</style>
