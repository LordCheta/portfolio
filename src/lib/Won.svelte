<script lang="ts">
	// Shown under a game once it's solved: on to the real work, or the next game.
	import Icon from '$lib/Icon.svelte';
	import Lights from '$lib/Lights.svelte';
	import { projects, type Project } from '$lib/projects';
	import { site } from '$lib/site';
	import { solved } from '$lib/solved.svelte';
	let { p }: { p: Project } = $props();

	const all = projects.length;
	const next = $derived.by(() => {
		const i = projects.indexOf(p);
		return [...projects.slice(i + 1), ...projects.slice(0, i)].find((o) => !solved.has(o.slug));
	});
</script>

<div class="panel won">
	<div class="head">
		<h2>{next ? 'Complete' : `All ${all} games are complete`}</h2>
		<Lights />
	</div>
	{#if next}
		<p>
			You completed {solved.count} of {all} games. You used the idea. Now read about the real project.
		</p>
	{:else}
		<p>You completed a game for each project on my CV. Please send me your comments.</p>
	{/if}
	<div class="row">
		{#if next}
			<a class="btn" href="#real">Read about the real project</a>
			<a class="btn alt" href="/play/{next.slug}"><Icon name="play" /> Next: “{next.game}”</a>
		{:else}
			<a
				class="btn"
				href="mailto:{site.email}?subject={encodeURIComponent(`I completed all ${all} games`)}"
				><Icon name="mail" /> Send comments</a
			>
			<a class="btn alt" href="#real">See the real project</a>
		{/if}
	</div>
</div>

<style>
	.won {
		margin-top: 20px;
		animation: up 0.4s ease-out;
	}
	@keyframes up {
		from {
			transform: translateY(16px);
			opacity: 0;
		}
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 10px 24px;
		margin-bottom: 8px;
	}
	h2 {
		font-size: 30px;
		margin: 0;
	}
</style>
