<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import Evidence from '$lib/Evidence.svelte';
	import Head from '$lib/Head.svelte';
	import Pic from '$lib/Pic.svelte';
	import { listUrl } from '$lib/evidence';
	import { projects } from '$lib/projects';
</script>

<Head
	title="Work and evidence: Chinaechetam Maduabuchi"
	description="A list of my work, with the public evidence for each project."
/>

<section class="band top">
	<div class="inner">
		<h1>Verify my CV</h1>
		<p>
			This page shows my work and the evidence for it. If the work is private, the page tells you.
			The public links go to GitHub, where you can read the code.
		</p>
	</div>
</section>

{#each projects as p (p.slug)}
	<article class="band" id={p.slug}>
		<div class="inner">
			<a class="pic" href="/play/{p.slug}" tabindex="-1" aria-hidden="true"><Pic slug={p.slug} /></a
			>
			<div>
				<h2>{p.project}</h2>
				<p class="when">{p.org}, {p.years}</p>
				<p>{p.did}</p>
				<a class="btn" href="/play/{p.slug}"><Icon name="play" /> Play “{p.game}”</a>
			</div>
			<div>
				<h3>{p.prs ? 'Public evidence' : 'No public evidence'}</h3>
				<Evidence {p} />
			</div>
		</div>
	</article>
{/each}

<section class="band more">
	<div class="inner">
		<div>
			<h2>More work</h2>
			<h3>RIF Rollup</h3>
			<p>
				This project is not on my CV. It is a wallet, an SDK and a component library for a Rootstock
				rollup. You can read <a href={listUrl('rsksmart/rif-rollup-wallet')}
					>my merged work on the wallet</a
				>.
			</p>
		</div>
		<div>
			<h3 id="teaching">Teaching</h3>
			<p>
				At Youverify, I designed and led a pilot program that trained interns. 80% of the trainees
				became full-time employees. The program continued after I left. There is no public record,
				but you can ask me about it.
			</p>
			<h3>This website</h3>
			<p>
				I built this website with SvelteKit. The engine of the bridge game is Rust, compiled to
				WebAssembly. Its tests examine all 4,096 positions where a false step can be.
			</p>
		</div>
	</div>
</section>

<style>
	.top p {
		font-size: 20px;
		font-weight: 500;
		margin: 0;
	}
	article {
		padding-block: 0 48px;
	}
	article .inner {
		border-top: 1.5px solid var(--deep);
		padding-top: 28px;
		display: grid;
		grid-template-columns: 240px minmax(0, 1.2fr) minmax(0, 1fr);
		gap: 24px 44px;
		align-items: start;
	}
	h2 {
		font-size: clamp(26px, 2.8vw, 34px);
		margin-bottom: 6px;
	}
	.when {
		font-weight: 700;
		margin-bottom: 8px;
	}
	.pic {
		height: 140px;
	}
	.more .inner {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
		gap: 24px 72px;
	}
	.more h2 {
		margin-bottom: 24px;
	}
	@media (max-width: 900px) {
		article .inner {
			grid-template-columns: 1fr;
		}
		.pic {
			height: 150px;
		}
	}
</style>
