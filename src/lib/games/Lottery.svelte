<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import { AUDITS, BALLS, DRAWS, lottery } from './logic';
	const NAMES = ['Golden Wheel', 'Lucky Six', 'Star Draw', 'Big Bola'];
	const empty = () => NAMES.map(() => Array<number>(BALLS).fill(0));
	let { onwin }: { onwin?: () => void } = $props();
	let seed = $state(1);
	let seen = $state(empty());
	let left = $state(AUDITS);
	let accused = $state<number | null>(null);
	const game = $derived(lottery(seed));
	const peak = $derived(Math.max(8, ...seen.flat()));
	function audit(m: number) {
		if (!left) return;
		left--;
		for (let i = 0; i < DRAWS; i++) seen[m][game.draw(m)]++;
	}
	function accuse(m: number) {
		accused = m;
		if (m === game.rigged) onwin?.();
	}
	function again() {
		seed++;
		seen = empty();
		left = AUDITS;
		accused = null;
	}
</script>

<div class="panel">
	<p>
		In a fair machine, each ball occurs approximately the same number of times. Each audit shows {DRAWS}
		draws.
		<b>{left} audits remain.</b>
	</p>
	<div class="machines">
		{#each NAMES as name, m (name)}
			{@const n = seen[m].reduce((a, b) => a + b, 0)}
			<div class={['machine', { bad: accused !== null && game.rigged === m }]}>
				<h3>{name}</h3>
				<div
					class="bars"
					role="img"
					aria-label="{name}, {n} draws: {seen[m].map((c, i) => `ball ${i + 1}, ${c}`).join('; ')}"
				>
					{#each seen[m] as c, i (i)}
						<div><i style:height="{(c / peak) * 100}%"></i><span>{i + 1}</span></div>
					{/each}
				</div>
				<div class="row">
					<button class="btn alt" disabled={!left || accused !== null} onclick={() => audit(m)}
						>Audit</button
					>
					<button class="btn" disabled={accused !== null} onclick={() => accuse(m)}>Suspend</button>
				</div>
			</div>
		{/each}
	</div>
	<div aria-live="polite">
		{#if accused !== null}
			<p class="verdict">
				{accused === game.rigged
					? `Correct. The ${NAMES[game.rigged]} machine selected ball ${game.ball + 1} too frequently. Audits that remain: ${left}.`
					: `This is not correct. The ${NAMES[accused]} machine was fair. The ${NAMES[game.rigged]} machine selected ball ${game.ball + 1} too frequently.`}
			</p>
			<button class="btn" onclick={again}><Icon name="again" /> Start again</button>
		{/if}
	</div>
</div>

<style>
	.machines {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 200px), 1fr));
		gap: 24px;
		margin-bottom: 20px;
	}
	h3 {
		margin: 0 0 8px;
		font-size: 20px;
	}
	.bars {
		display: grid;
		grid-template-columns: repeat(6, 1fr);
		gap: 4px;
		height: 130px;
		margin-bottom: 12px;
	}
	.bars div {
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		align-items: center;
		height: 100%;
	}
	.bars i {
		width: 100%;
		background: var(--sage-600);
		max-height: calc(100% - 26px);
		transition: height 0.25s;
	}
	.bad .bars i {
		background: var(--coral);
	}
	.bars span {
		width: 100%;
		text-align: center;
		border-top: 2px solid var(--ink);
		font-size: 15px;
		font-weight: 600;
	}
	.btn {
		padding-inline: 13px;
	}
	.verdict {
		margin-bottom: 16px;
	}
</style>
