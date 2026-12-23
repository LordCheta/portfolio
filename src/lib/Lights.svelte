<script lang="ts">
	// One light per game, strung along a cable. Solved games are lit.
	import { projects } from '$lib/projects';
	import { solved } from '$lib/solved.svelte';
	const W = 260;
	const spots = projects.map((p, i) => {
		const t = (i + 0.5) / projects.length;
		return { slug: p.slug, x: t * W, y: 7 + 4 * 17 * t * (1 - t) };
	});
</script>

<svg viewBox="0 0 {W} 34" aria-hidden="true">
	<path d="M0 7Q{W / 2} 41 {W} 7" fill="none" stroke="var(--ink)" stroke-width="2.5" />
	{#each spots as s (s.slug)}
		<circle
			cx={s.x}
			cy={s.y}
			r="7"
			fill={solved.has(s.slug) ? 'var(--amber)' : 'var(--white)'}
			stroke="var(--ink)"
			stroke-width="2.5"
		/>
	{/each}
</svg>

<style>
	svg {
		width: 260px;
		max-width: 100%;
		flex: none;
	}
	circle {
		transition: fill 0.5s;
	}
</style>
