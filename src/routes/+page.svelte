<script lang="ts">
	import Building from '$lib/Building.svelte';
	import Icon from '$lib/Icon.svelte';
	import Bridge from '$lib/games/Bridge.svelte';
	import Head from '$lib/Head.svelte';
	import Pic from '$lib/Pic.svelte';
	import Lights from '$lib/Lights.svelte';
	import Results from '$lib/Results.svelte';
	import { solved } from '$lib/solved.svelte';
	import { site } from '$lib/site';
	import Needs from '$lib/Needs.svelte';
	import { projects } from '$lib/projects';
	const rest = projects.slice(1);
	// Tells search engines whose site this is.
	const person = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: site.name,
		url: site.url,
		jobTitle: 'Backend and protocol engineer',
		sameAs: [site.github, site.linkedin]
	});
</script>

<Head
	title="Chinaechetam Maduabuchi, backend and protocol engineer"
	description="Backend and protocol engineer. Every project on my CV is a small game you can play, with the evidence next to it."
/>

<svelte:head>
	{@html `<script type="application/ld+json">${person}</` + `script>`}
</svelte:head>

<Bridge>
	<h1>Chinaechetam Maduabuchi</h1>
	<p>
		I’m a backend and protocol engineer. At RootstockLabs I helped build Union Bridge, which links
		Bitcoin to Rootstock. Try to rob it, or <a href="#facts">skip to the facts</a>.
	</p>
</Bridge>

<section id="results" class="band">
	<div class="inner"><Results /></div>
</section>

<div class="band projects">
	<div class="inner">
		<!-- First in the page so phones show it before ten projects; on the right when there's room. -->
		<section id="building"><Building /></section>
		<section id="games">
			<h2>Every project on my CV is a game</h2>
			<p>Each one takes about a minute and teaches the real problem behind the work.</p>
			{#if solved.count}
				<div class="row progress">
					<Lights />
					<p>
						{#if solved.count === projects.length}
							You’ve solved all {projects.length}. <a href="#contact">Tell me what you thought</a>.
						{:else}You’ve solved {solved.count} of {projects.length}.{/if}
						<button onclick={() => solved.clear()}>Start over</button>
					</p>
				</div>
			{/if}
			<div class="tiles">
				{#each rest as p (p.slug)}
					<a href="/play/{p.slug}">
						<div class="pic" style:view-transition-name="pic-{p.slug}">
							<Pic slug={p.slug} whole />
						</div>
						<div>
							<h3>{p.game}</h3>
							<p>{p.hook}</p>
							<div class="tags">
								<small>{p.project}</small>
								{#if solved.has(p.slug)}<small class="done"><Icon name="yes" /> Solved</small>{/if}
							</div>
						</div>
					</a>
				{/each}
			</div>
		</section>
	</div>
</div>

<section id="facts" class="band">
	<div class="inner">
		<Needs />
		<p class="row more">
			<a class="btn alt" href="/work"><Icon name="evidence" /> See the evidence</a>
			<a class="btn alt" href="/cv"><Icon name="document" /> Read the CV</a>
		</p>
	</div>
</section>

<style>
	h1 {
		margin-bottom: 10px;
	}
	h1 + p {
		font-size: 19px;
		font-weight: 500;
		max-width: 58ch;
		margin: 0;
	}
	/* One wash of colour behind everything: across the page when there's room for
	   two columns, down it when there isn't. It fades out above and below. */
	.projects {
		--way: 90deg;
		margin-top: -1px; /* no hairline between it and the section above */
		padding-bottom: clamp(90px, 11vw, 160px);
		background:
			linear-gradient(
				var(--paper),
				transparent 190px,
				transparent calc(100% - 200px),
				var(--paper)
			),
			linear-gradient(
				var(--way),
				var(--tone-sky) 8%,
				var(--tone-sage) 30%,
				var(--tone-amber) 50%,
				var(--tone-coral) 70%,
				var(--tone-stone) 92%
			);
	}
	.projects > .inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 340px;
		gap: 44px;
		align-items: start;
	}
	#building {
		grid-column: 2;
	}
	#games {
		grid-column: 1;
		grid-row: 1;
	}
	/* The side projects stay in view beside the games, if the window is tall enough for all of it. */
	@media (min-width: 1001px) and (min-height: 1500px) {
		#building {
			position: sticky;
			top: 84px;
		}
	}
	@media (max-width: 1000px) {
		.projects {
			--way: 180deg;
		}
		.projects > .inner {
			grid-template-columns: minmax(0, 1fr);
		}
		#building,
		#games {
			grid-column: 1;
			grid-row: auto;
		}
	}
	.progress {
		margin-top: 20px;
		gap: 10px 20px;
	}
	.progress p {
		font-weight: 600;
	}
	.progress button {
		border: 0;
		background: none;
		padding: 10px 6px;
		font-weight: 500;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.tags {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 10px;
	}
	.done {
		padding: 1px 9px;
		border-radius: 6px;
		background: var(--sage-800);
		color: var(--white);
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr));
		gap: 30px 32px;
		margin-top: 32px;
	}
	.tiles a {
		display: grid;
		grid-template-columns: clamp(96px, 30%, 128px) minmax(0, 1fr);
		gap: 18px;
		align-items: center;
		text-decoration: none;
	}
	.pic {
		height: 96px;
	}
	.pic :global(svg) {
		transition: transform 0.25s;
	}
	a:hover .pic :global(svg),
	a:focus-visible .pic :global(svg) {
		transform: scale(1.06);
	}
	.tiles h3 {
		margin-bottom: 4px;
	}
	.tiles a:hover h3 {
		text-decoration: underline;
		text-decoration-thickness: 3px;
	}
	.tiles p {
		margin-bottom: 6px;
		line-height: 1.45;
	}
	small {
		font-size: 15px;
		font-weight: 600;
	}
	.more {
		margin: 36px 0 0;
	}
</style>
