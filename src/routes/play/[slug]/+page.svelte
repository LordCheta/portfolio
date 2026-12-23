<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import type { Component } from 'svelte';
	import Evidence from '$lib/Evidence.svelte';
	import Messages from '$lib/Messages.svelte';
	import Head from '$lib/Head.svelte';
	import Won from '$lib/Won.svelte';
	import { solved } from '$lib/solved.svelte';
	import Pic from '$lib/Pic.svelte';
	import Bridge from '$lib/games/Bridge.svelte';
	import Exchange from '$lib/games/Exchange.svelte';
	import Identity from '$lib/games/Identity.svelte';
	import Lottery from '$lib/games/Lottery.svelte';
	import Names from '$lib/games/Names.svelte';
	import Predict from '$lib/games/Predict.svelte';
	import Remit from '$lib/games/Remit.svelte';
	import Services from '$lib/games/Services.svelte';
	import Uptime from '$lib/games/Uptime.svelte';
	import Vote from '$lib/games/Vote.svelte';
	import Wallet from '$lib/games/Wallet.svelte';

	const games: Record<string, Component<{ onwin?: () => void }>> = {
		'name-service': Names,
		'hardware-wallet': Wallet,
		'collective-dao': Vote,
		remittance: Remit,
		identity: Identity,
		microservices: Services,
		'lottery-board': Lottery,
		obiex: Exchange,
		sportive360: Predict,
		'uptime-monitor': Uptime
	};
	let { data } = $props();
	const p = $derived(data.project);
	const Game = $derived(games[p.slug]);
	/** The game solved during this visit to the page. */
	let won = $state('');
	function win() {
		solved.add(p.slug);
		won = p.slug;
	}
</script>

<Head
	title="{p.game}: {p.project}"
	description="{p.hook} A small game about {p.project}."
	card={p.slug}
/>

{#if p.slug === 'union-bridge'}
	<Bridge>
		<h1>{p.game}</h1>
		<p class="hook">{p.hook}</p>
	</Bridge>
{:else}
	<section class="band wash stage" style:--tone="var(--tone-{p.tone})">
		<div class="inner">
			<div class="top">
				<div>
					<h1>{p.game}</h1>
					<p class="hook">{p.hook}</p>
				</div>
				<div class="pic" style:view-transition-name="pic-{p.slug}"><Pic slug={p.slug} /></div>
			</div>
			<div class="game">
				{#key p.slug}<Game onwin={win} />{/key}
				<div aria-live="polite">
					{#if won === p.slug}<Won {p} />{/if}
				</div>
			</div>
		</div>
	</section>
{/if}

{#if p.slug === 'union-bridge'}
	<section class="band">
		<div class="inner"><Messages /></div>
	</section>
{/if}

<section class="band" id="real">
	<div class="inner about">
		<div>
			<h2>The real project: {p.project}</h2>
			<p class="when">{p.org}, {p.years}</p>
			<p>{p.did}</p>
			<Evidence {p} />
		</div>
		<div>
			<h3>What the game shows</h3>
			<p>{p.idea}</p>
			<h3>What’s simplified</h3>
			<p>{p.simplified}</p>
		</div>
	</div>
</section>

<a class="next band" href="/play/{data.next.slug}">
	<span class="inner">Next game: <b>{data.next.game}</b> <Icon name="next" /></span>
</a>

<style>
	.stage {
		padding-top: 28px;
	}
	.top {
		display: flex;
		justify-content: space-between;
		align-items: end;
		gap: 24px;
	}
	.top > :first-child {
		padding-bottom: 24px;
	}
	h1 {
		margin-bottom: 8px;
	}
	.hook {
		font-size: 21px;
		font-weight: 500;
		margin: 0;
	}
	.pic {
		width: 300px;
		height: 170px;
		flex: none;
	}
	.about {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
		gap: 32px 72px;
	}
	.when {
		font-weight: 700;
	}
	.next {
		display: block;
		padding-block: 30px;
		text-decoration: none;
		font-size: 24px;
	}
	.next span {
		display: block;
	}
	.next:hover b {
		text-decoration: underline;
	}
	@media (max-width: 760px) {
		.pic {
			display: none;
		}
	}
</style>
