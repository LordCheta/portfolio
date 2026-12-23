<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import { LAYERS, bestRoute, payments, route } from './logic';
	let { onwin }: { onwin?: () => void } = $props();
	let seed = $state(1);
	let round = $state(0);
	let choice = $state<(number | null)[]>([null, null, null]);
	let sent = $state(false);
	let clean = $state(0);
	const list = $derived(payments(seed));
	const p = $derived(list[round]);
	const ready = $derived(choice.every((c) => c !== null));
	const got = $derived(ready ? route(p, choice as number[]) : null);
	const best = $derived(bestRoute(p)!);
	const money = (n: number) => `$${n.toFixed(2)}`;
	function send() {
		sent = true;
		if (!got || got.problems.length) return;
		clean++;
		if (round === 2) onwin?.();
	}
	function next() {
		sent = false;
		choice = [null, null, null];
		if (round < 2) round++;
		else {
			round = clean = 0;
			seed++;
		}
	}
	function retry() {
		sent = false;
	}
</script>

<div class="panel">
	<p class="verdict">
		Payment {round + 1} of 3: send ${p.amount} within {p.deadline} minutes.
	</p>
	<p class="rule">{p.rule}</p>
	<div class="layers">
		{#each p.layers as hops, l (l)}
			<fieldset disabled={sent}>
				<legend>{LAYERS[l]}</legend>
				{#each hops as h, i (h.name)}
					<label class={{ on: choice[l] === i }}>
						<input type="radio" name="layer{l}" value={i} bind:group={choice[l]} />
						<b>{h.name}</b>
						<span>{h.fee}% fee, {h.minutes} min</span>
						{#if p.needsCheck}<span class={{ no: !h.checked }}
								>{h.checked ? 'ID check' : 'No ID check'}</span
							>{/if}
						{#if round === 2}<span>Limit: ${h.limit}</span>{/if}
					</label>
				{/each}
			</fieldset>
		{/each}
	</div>
	<div class="foot" aria-live="polite">
		{#if sent && got}
			{#if got.problems.length}
				<p class="verdict">The payment came back. {got.problems.join(' ')}</p>
				<button class="btn" onclick={retry}><Icon name="again" /> Change the route</button>
			{:else}
				<p class="verdict">
					{money(got.received)} arrived in {got.minutes} minutes.
					{best.received - got.received < 0.005
						? 'No other route gives more money.'
						: `The best route gives ${money(best.received)}.`}
				</p>
				<button class="btn" onclick={next}>{round < 2 ? 'Next payment' : 'Play again'}</button>
			{/if}
		{:else}
			<p>
				{got
					? `This route takes ${got.minutes} minutes. ${money(got.received)} arrives.`
					: 'Select one partner for each part of the route.'}
			</p>
			<button class="btn" disabled={!ready} onclick={send}>Send the payment</button>
		{/if}
	</div>
</div>

<style>
	.rule {
		margin: 4px 0 18px;
	}
	.layers {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr));
		gap: 20px;
	}
	fieldset {
		border: 0;
		padding: 0;
		margin: 0;
	}
	legend {
		font-weight: 700;
		padding: 0;
		margin-bottom: 8px;
	}
	label {
		display: grid;
		padding: 10px 14px;
		margin-bottom: 8px;
		border: 2px solid var(--sage-600);
		cursor: pointer;
		position: relative;
		font-size: 16px;
	}
	label b {
		font-size: 18px;
	}
	label.on {
		background: var(--sage-600);
		color: var(--white);
	}
	input {
		position: absolute;
		opacity: 0;
	}
	label:has(:focus-visible) {
		outline: 3px solid var(--ink);
		outline-offset: 3px;
	}
	.no {
		color: var(--crimson);
		font-weight: 700;
	}
	.on .no {
		color: var(--coral-200);
	}
	.foot {
		display: flex;
		flex-wrap: wrap;
		gap: 14px 24px;
		align-items: center;
		justify-content: space-between;
		margin-top: 12px;
	}
	.foot p {
		margin: 0;
		flex: 1 1 280px;
	}
</style>
