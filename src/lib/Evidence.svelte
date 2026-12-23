<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import { listUrl, prUrl } from './evidence';
	import type { Project } from './projects';
	let { p }: { p: Project } = $props();
</script>

{#if p.repos}
	<ul class="counts">
		{#each p.repos as r (r)}
			<li><a href={listUrl(r)}>My merged work in {r.split('/')[1]}&nbsp;<Icon name="out" /></a></li>
		{/each}
	</ul>
{/if}
{#if p.links}
	<ul>
		{#each p.links as l (l.url)}<li>
				<a href={l.url}>{l.text}&nbsp;<Icon name="out" /></a>
			</li>{/each}
	</ul>
{/if}
{#if p.prs}
	<ul>
		{#each p.prs as x (x.repo + x.n)}
			<li><a href={prUrl(x.repo, x.n)}>{x.what}&nbsp;<Icon name="out" /></a></li>
		{/each}
	</ul>
{/if}
{#if p.slug === 'hardware-wallet'}
	<p>These links show the integration in the public apps.</p>
{/if}
{#if p.privateNote}<p>{p.privateNote}</p>{/if}

<style>
	ul {
		margin: 0 0 14px;
		padding-left: 1.1em;
	}
	li {
		padding: 4px 0;
	}
	.counts {
		font-weight: 700;
	}
	p {
		margin: 0;
	}
</style>
