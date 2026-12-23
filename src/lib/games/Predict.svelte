<script lang="ts">
	import { flip } from 'svelte/animate';
	import { RIVALS, fixtures, points, type Score, type Team } from './logic';
	let { onwin }: { onwin?: () => void } = $props();
	let seed = $state(1);
	let at = $state(0);
	let guess = $state<Score>([1, 1]);
	let played = $state(false);
	let totals = $state(Array<number>(RIVALS.length + 1).fill(0));
	const list = $derived(fixtures(seed));
	const f = $derived(list[at]);
	const reduce =
		typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const table = $derived(
		[...RIVALS, 'You']
			.map((name, i) => ({ name, points: totals[i] }))
			.sort((a, b) => b.points - a.points || (a.name === 'You' ? -1 : b.name === 'You' ? 1 : 0))
	);
	const top = $derived(Math.max(...totals));
	const mine = $derived(points(guess, f.result));
	const finished = $derived(played && at === list.length - 1);
	function kick() {
		f.rivals.forEach((r, i) => (totals[i] += points(r, f.result)));
		totals[RIVALS.length] += points(guess, f.result);
		played = true;
		if (finished && totals[RIVALS.length] === top) onwin?.();
	}
	function next() {
		if (finished) {
			seed++;
			at = 0;
			totals = Array(RIVALS.length + 1).fill(0);
		} else at++;
		guess = [1, 1];
		played = false;
	}
</script>

{#snippet side(team: Team, i: 0 | 1)}
	<div class="team">
		<h3>{team.name}</h3>
		<p>Attack {team.attack}/5<br />Defence {team.defence}/5</p>
		<div class="step">
			<button
				disabled={played || guess[i] === 0}
				onclick={() => guess[i]--}
				aria-label="Fewer goals for {team.name}">−</button
			>
			<b aria-label="{guess[i]} goals">{guess[i]}</b>
			<button
				disabled={played || guess[i] === 6}
				onclick={() => guess[i]++}
				aria-label="More goals for {team.name}">+</button
			>
		</div>
	</div>
{/snippet}

<div class="panel both">
	<div>
		<p>
			<b>Match {at + 1} of {list.length}.</b> A correct score gives 3 points. A correct winner or draw
			gives 1 point.
		</p>
		<div class="match">{@render side(f.home, 0)}{@render side(f.away, 1)}</div>
		<div aria-live="polite">
			{#if played}
				<p class="verdict">
					The match is complete: {f.home.name}
					{f.result[0]}, {f.away.name}
					{f.result[1]}. You get {mine}
					{mine === 1 ? 'point' : 'points'}.
				</p>
				{#if finished}
					<p class="verdict">
						{totals[RIVALS.length] === top
							? totals.filter((x) => x === top).length > 1
								? 'You are first, together with a rival.'
								: 'You are first in the table.'
							: `You have ${totals[RIVALS.length]} points. The winner has ${top} points.`}
					</p>
				{/if}
				<button class="btn" onclick={next}>{finished ? 'Start a new season' : 'Next match'}</button>
			{:else}
				<button class="btn" onclick={kick}>Confirm the score and start</button>
			{/if}
		</div>
	</div>
	<ol aria-label="Leaderboard">
		{#each table as r (r.name)}
			<li class={{ me: r.name === 'You' }} animate:flip={{ duration: reduce ? 0 : 450 }}>
				<span>{r.name}</span><b>{r.points}</b>
			</li>
		{/each}
	</ol>
</div>

<style>
	.both {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
		gap: 32px;
	}
	.match {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px;
		margin-bottom: 18px;
	}
	.team h3 {
		margin-bottom: 4px;
	}
	.team p {
		margin-bottom: 10px;
	}
	.step {
		display: flex;
		align-items: center;
		gap: 4px;
	}
	.step b {
		font-size: 44px;
		line-height: 1;
		width: 44px;
		text-align: center;
		padding-top: 6px;
	}
	.step button {
		width: 46px;
		height: 46px;
		border: 2px solid var(--ink);
		background: var(--white);
		font-size: 24px;
		padding: 0;
		touch-action: manipulation;
	}
	.step button:disabled {
		opacity: 0.4;
	}
	.verdict {
		margin-bottom: 14px;
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: 6px;
		align-content: start;
	}
	li {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 10px 16px 8px;
		background: var(--stone-100);
		font-size: 20px;
	}
	li.me {
		background: var(--ink);
		color: var(--white);
	}
</style>
