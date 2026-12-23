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
	description="What I say I did, next to the public evidence for it, or a plain note that there isn’t any."
/>

<section class="band wash top">
	<div class="inner">
		<h1>Don’t trust my CV. Check it.</h1>
		<p>
			Here’s what I say I did, next to the evidence. Where the work was private, I say so. The
			public links go straight to GitHub, so you can read the code yourself.
		</p>
	</div>
</section>

{#each projects as p (p.slug)}
	<article class="band" id={p.slug}>
		<div class="inner">
			<a
				class="pic"
				href="/play/{p.slug}"
				tabindex="-1"
				aria-hidden="true"
				style:background="var(--tone-{p.tone})"><Pic slug={p.slug} /></a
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
			<h2>Also worth knowing</h2>
			<h3>RIF Rollup</h3>
			<p>
				This one isn’t on my CV: a wallet, SDK and component library for a Rootstock rollup. You can
				read <a href={listUrl('rsksmart/rif-rollup-wallet')}>my merged work on the wallet</a>.
			</p>
		</div>
		<div>
			<h3 id="teaching">Teaching</h3>
			<p>
				At Youverify I designed and led an intern-to-hire pilot. 80% of the trainees became
				full-time hires, and the programme carried on after I left. There’s no public record, so ask
				me about it.
			</p>
			<h3>This website</h3>
			<p>
				It’s built with SvelteKit. The bridge game’s engine is Rust compiled to WebAssembly, and its
				tests try all 4,096 places a cheat could hide.
			</p>
		</div>
	</div>
</section>

<style>
	.top {
		--tone: var(--sage-200);
	}
	.top p {
		font-size: 20px;
		font-weight: 500;
		margin: 0;
	}
	article {
		padding-block: 52px;
	}
	article:nth-of-type(even) {
		background: linear-gradient(transparent, var(--white) 30%, var(--white) 70%, transparent);
	}
	article .inner {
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
		height: 170px;
		overflow: hidden;
		border-radius: 8px;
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
