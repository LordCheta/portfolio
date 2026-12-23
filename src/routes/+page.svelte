<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import Bridge from '$lib/games/Bridge.svelte';
	import Head from '$lib/Head.svelte';
	import Pic from '$lib/Pic.svelte';
	import Needs from '$lib/Needs.svelte';
	import { isDark, projects } from '$lib/projects';
	const rest = projects.slice(1);
</script>

<Head
	title="Chinaechetam Maduabuchi, backend and protocol engineer"
	description="Backend and protocol engineer. Every project on my CV is a small game you can play, with the evidence next to it."
/>

<Bridge>
	<h1>Chinaechetam Maduabuchi</h1>
	<p>
		I’m a backend and protocol engineer. At RootstockLabs I helped build Union Bridge, which links
		Bitcoin to Rootstock. Try to rob it, or <a href="#facts">skip to the facts</a>.
	</p>
</Bridge>

<section id="games">
	<div class="band intro">
		<div class="inner">
			<h2>Every project on my CV is a game</h2>
			<p>Each one takes about a minute and teaches the real problem behind the work.</p>
		</div>
	</div>
	<div class="tiles">
		{#each rest as p (p.slug)}
			<a
				class={{ dark: isDark(p.tone) }}
				href="/play/{p.slug}"
				style:background="var(--tone-{p.tone})"
			>
				<div class="pic"><Pic slug={p.slug} /></div>
				<div class="text">
					<h3>{p.game}</h3>
					<p>{p.hook}</p>
					<small>{p.project}</small>
				</div>
			</a>
		{/each}
	</div>
</section>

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
	.intro {
		padding-bottom: 32px;
	}
	.intro p {
		margin: 0;
	}
	.tiles {
		position: relative;
		display: grid;
		/* Ten tiles: these column counts all divide evenly. */
		grid-template-columns: repeat(5, minmax(0, 1fr));
	}
	@media (max-width: 1100px) {
		.tiles {
			grid-template-columns: 1fr 1fr;
		}
	}
	@media (max-width: 560px) {
		.tiles {
			grid-template-columns: 1fr;
		}
	}
	.tiles a {
		display: flex;
		flex-direction: column;
		text-decoration: none;
	}
	.dark {
		color: var(--white);
	}
	.pic {
		height: 190px;
		overflow: hidden;
	}
	.pic :global(svg) {
		transition: transform 0.25s;
		transform-origin: 50% 100%;
	}
	a:hover .pic :global(svg),
	a:focus-visible .pic :global(svg) {
		transform: scale(1.06);
	}
	.tiles a:focus-visible {
		outline-offset: -6px;
		box-shadow: none;
	}
	.text {
		padding: 18px 22px 24px;
		display: flex;
		flex-direction: column;
		flex: 1;
	}
	.text h3 {
		font-size: 25px;
		margin-bottom: 6px;
	}
	.text p {
		margin-bottom: 14px;
	}
	small {
		font-size: 15px;
		font-weight: 600;
		margin-top: auto;
	}
	.more {
		margin: 36px 0 0;
	}
</style>
