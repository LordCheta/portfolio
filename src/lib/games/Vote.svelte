<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import { ballot, bestBallot, tally } from './logic';
	let { onwin }: { onwin?: () => void } = $props();
	let seed = $state(1);
	let chosen = $state<number[]>([]);
	let open = $state(false);
	const b = $derived(ballot(seed));
	const t = $derived(tally(b, chosen));
	const max = $derived(Math.max(b.quorum, t.cast) * 1.15);
	const toggle = (i: number) =>
		(chosen = chosen.includes(i) ? chosen.filter((c) => c !== i) : [...chosen, i]);
	const best = $derived(bestBallot(b));
	function close() {
		open = true;
		if (t.passed) onwin?.();
	}
	function again(fresh: boolean) {
		if (fresh) seed++;
		chosen = [];
		open = false;
	}
</script>

<div class="panel">
	<p>
		Select the holders to contact. Each holder that you contact votes for the proposal.
		<b>{b.hours - t.hours} of {b.hours} hours remain.</b>
	</p>
	<div class="people">
		{#each b.holders as h, i (h.name)}
			<button
				aria-pressed={chosen.includes(i)}
				disabled={open || (!chosen.includes(i) && t.hours + h.hours > b.hours)}
				onclick={() => toggle(i)}
			>
				<b>{h.name}</b>
				<span>{h.votes} votes</span>
				<span>{h.hours} {h.hours === 1 ? 'hour' : 'hours'}</span>
			</button>
		{/each}
	</div>
	<div
		class="bar"
		role="img"
		aria-label="{t.votesFor} for, {b.against} against, {b.quorum} necessary in total"
	>
		<i class="for" style:width="{(t.votesFor / max) * 100}%"></i>
		<i class="against" style:width="{(b.against / max) * 100}%"></i>
		<u style:left="{(b.quorum / max) * 100}%"></u>
	</div>
	<p>
		<b>{t.votesFor} for</b>, {b.against} against. The total is {t.cast} votes. The minimum total is {b.quorum}
		votes.
	</p>
	<div aria-live="polite">
		{#if open}
			<p class="verdict">
				{#if t.passed}The proposal passed. {b.hours === t.hours
						? 'You used all the hours.'
						: `Hours that remain: ${b.hours - t.hours}.`}
				{:else if !t.quorate}The total number of votes is too small, so the result is not valid. One
					solution is: {best.map((i) => b.holders[i].name).join(', ')}.
				{:else}The proposal did not pass. There were not sufficient votes for it.{/if}
			</p>
			<div class="row">
				{#if !t.passed}<button class="btn" onclick={() => again(false)}
						><Icon name="again" /> Try again</button
					>{/if}
				<button class="btn alt" onclick={() => again(true)}
					><Icon name="again" /> Get a new proposal</button
				>
			</div>
		{:else}
			<button class="btn" disabled={!chosen.length} onclick={close}>Close the vote</button>
		{/if}
	</div>
</div>

<style>
	.people {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 10px;
	}
	.people button {
		display: grid;
		gap: 2px;
		text-align: left;
		padding: 12px 14px;
		border: 2px solid var(--sage-600);
		background: var(--white);
		font-weight: 500;
	}
	.people b {
		font-size: 20px;
	}
	.people button[aria-pressed='true'] {
		background: var(--sage-600);
		color: var(--white);
	}
	.people button:disabled:not([aria-pressed='true']) {
		border-color: var(--stone-300);
		color: var(--slate);
	}
	@media (max-width: 600px) {
		.people {
			grid-template-columns: 1fr 1fr;
		}
	}
	.bar {
		position: relative;
		display: flex;
		height: 40px;
		background: var(--stone-100);
		margin: 24px 0 12px;
	}
	.bar i {
		transition: width 0.25s;
	}
	.for {
		background: var(--sage-600);
	}
	.against {
		background: var(--coral);
	}
	u {
		position: absolute;
		top: -8px;
		bottom: -8px;
		width: 4px;
		background: var(--ink);
	}
	.verdict {
		margin-bottom: 16px;
	}
</style>
