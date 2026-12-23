<script lang="ts">
	import Building from '$lib/Building.svelte';
	import Icon from '$lib/Icon.svelte';
	import Bridge from '$lib/games/Bridge.svelte';
	import Head from '$lib/Head.svelte';
	import Dispute from '$lib/Dispute.svelte';
	import { work } from '$lib/tasks';
	import Pic from '$lib/Pic.svelte';
	import Lights from '$lib/Lights.svelte';
	import Results from '$lib/Results.svelte';
	import { solved } from '$lib/solved.svelte';
	import { site } from '$lib/site';
	import Needs from '$lib/Needs.svelte';
	import { projects } from '$lib/projects';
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
	description="Backend and protocol engineer. Each project on my CV has a small game and links to the evidence."
/>

<svelte:head>
	{@html `<script type="application/ld+json">${person}</` + `script>`}
</svelte:head>

<Bridge>
	<div class="intro">
		<h1>I build backend systems for payments, identity checks and blockchains.</h1>
		<p>
			I am Chinaechetam Maduabuchi. In more than six years, I have worked on an identity API, a
			crypto trading platform, developer SDKs and blockchain protocols. I also build my own
			products:
			<a href="#building">Ekko and Pass d’Aux</a>.
		</p>
	</div>
</Bridge>

<section id="results" class="band">
	<div class="inner"><Results /></div>
</section>

<div class="band projects">
	<div class="inner">
		<!-- First in the page so phones show it before the long table; on the right when there's room. -->
		<section id="building"><Building /></section>
		<section id="games">
			<h2>Work</h2>
			<p>
				Each project on my CV has a small game. The game shows the problem that the real project
				solved.
			</p>
			{#if solved.count}
				<div class="row progress">
					<Lights />
					<p>
						{#if solved.count === projects.length}
							You completed all {projects.length} games.
							<a href="#contact">Send me your comments</a>.
						{:else}You completed {solved.count} of {projects.length} games.{/if}
						<button onclick={() => solved.clear()}>Clear the results</button>
					</p>
				</div>
			{/if}
			<table>
				<thead>
					<tr><th>Project</th><th>What I did</th><th>Try the problem</th></tr>
				</thead>
				<tbody>
					{#each work as p (p.slug)}
						<tr>
							<td
								><div class="pic" style:view-transition-name="pic-{p.slug}">
									<Pic slug={p.slug} whole />
								</div>
								<div><b>{p.project}</b><br />{p.org}<br />{p.years}</div></td
							>
							<td>{p.did}</td>
							<td>
								<a href="/play/{p.slug}">{p.task}</a>
								{#if solved.has(p.slug)}<small><Icon name="yes" /> Complete</small>{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</section>
	</div>
</div>

<section class="band search">
	<div class="inner">
		<div>
			<h2>One problem from my work: find the false step</h2>
			<p>
				A program has 4,096 steps, and one step is false. Bitcoin can examine only one step. Thus,
				two operators divide the program again and again until one step remains.
			</p>
			<p>
				Union Bridge uses this search. I was one of the engineers who built its client, in Rust.
			</p>
		</div>
		<Dispute />
	</div>
</section>

<section id="facts" class="band">
	<div class="inner">
		<Needs />
		<p class="row more">
			<a class="btn alt" href="/work"><Icon name="evidence" /> Read the evidence</a>
			<a class="btn alt" href="/cv"><Icon name="document" /> Read the CV</a>
		</p>
	</div>
</section>

<style>
	.intro {
		display: grid;
		grid-template-columns: minmax(0, 2.1fr) minmax(0, 1fr);
		gap: 14px 60px;
		align-items: end;
	}
	h1 {
		font-size: clamp(31px, 4.1vw, 58px);
		margin: 0;
	}
	.intro p {
		font-size: 18px;
		margin: 0;
	}
	.search .inner {
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		gap: 32px 56px;
		align-items: center;
	}
	.search p {
		font-size: 18px;
	}
	.projects > .inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 320px;
		gap: 64px;
		align-items: start;
	}
	#building {
		grid-column: 2;
	}
	#games {
		grid-column: 1;
		grid-row: 1;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		margin-top: 24px;
	}
	th {
		text-align: left;
		font-weight: 500;
		font-size: 15px;
		padding: 0 24px 8px 0;
	}
	td {
		vertical-align: top;
		border-top: 1.5px solid var(--deep);
		padding: 14px 24px 22px 0;
		font-size: 16px;
		line-height: 1.5;
	}
	.pic {
		width: 84px;
		height: 53px;
		margin-bottom: 8px;
	}
	td b {
		font-size: 18px;
	}
	td:nth-child(1) {
		width: 27%;
	}
	td:nth-child(3) {
		width: 27%;
		padding-right: 0;
	}
	td a {
		font-weight: 600;
		font-size: 17px;
		text-decoration-color: var(--coral);
		text-decoration-thickness: 2px;
	}
	td small {
		display: block;
		margin-top: 6px;
		font-size: 15px;
		font-weight: 600;
		color: var(--indigo);
	}
	.progress {
		margin-top: 20px;
		gap: 10px 20px;
	}
	.progress p {
		font-weight: 600;
		margin: 0;
	}
	.progress button {
		border: 0;
		background: none;
		padding: 10px 6px;
		font-weight: 500;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.more {
		margin: 36px 0 0;
	}
	@media (max-width: 1000px) {
		.intro,
		.search .inner,
		.projects > .inner {
			grid-template-columns: minmax(0, 1fr);
		}
		#building,
		#games {
			grid-column: 1;
			grid-row: auto;
		}
	}
	@media (max-width: 760px) {
		thead {
			display: none;
		}
		tr {
			display: block;
			border-top: 1.5px solid var(--deep);
			padding: 14px 0 22px;
		}
		td:nth-child(n) {
			display: block;
			width: auto;
			border: 0;
			padding: 0 0 8px;
		}
	}
</style>
