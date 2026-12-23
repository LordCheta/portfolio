<script lang="ts">
	// Try the retry rule from the story: 20% on top of the estimate, then 10% more each time.
	const BLOCK = 6.8;
	const SCALE = 10.6;
	let estimate = $state(4.5);
	let cap = $state(30);
	const tries = $derived.by(() => {
		let stopped = false;
		return [0, 1, 2, 3].map((n) => {
			const gas = estimate * 1.2 * 1.1 ** n;
			const before = stopped;
			stopped ||= gas > cap;
			return { gas, state: before ? 'never' : stopped ? 'stopped' : gas > BLOCK ? 'big' : 'fine' };
		});
	});
	const SAYS = {
		fine: 'Fits in a block',
		big: 'Allowed, but no block could hold it',
		stopped: 'Stopped by the cap',
		never: 'Not tried'
	};
	const slipped = $derived(tries.some((t) => t.state === 'big'));
</script>

<div class="tool">
	<div class="caps" role="group" aria-label="Which cap?">
		<button class="btn alt" aria-pressed={cap === 30} onclick={() => (cap = 30)}
			>My cap, 30 million</button
		>
		<button class="btn alt" aria-pressed={cap === 5} onclick={() => (cap = 5)}
			>After review, 5 million</button
		>
	</div>
	<label>
		Estimated gas: <b>{estimate.toFixed(1)} million</b>
		<input type="range" min="1" max="6.5" step="0.1" bind:value={estimate} />
	</label>
	<ol style:--block="{(BLOCK / SCALE) * 100}%">
		{#each tries as t, i (i)}
			<li class={t.state}>
				<span>{i ? `Retry ${i}` : 'First try'}</span>
				<div class="track"><i style:width="{(t.gas / SCALE) * 100}%"></i></div>
				<span class="says">{t.gas.toFixed(1)}M. {SAYS[t.state as keyof typeof SAYS]}</span>
			</li>
		{/each}
	</ol>
	<p class="key">The dark line is a whole block, {BLOCK} million gas.</p>
	<p class="sum" aria-live="polite">
		{slipped
			? 'The cap let through a transaction that could never be included.'
			: 'Nothing impossible gets through.'}
	</p>
</div>

<style>
	.tool {
		background: var(--stone-100);
		border-radius: 12px;
		padding: clamp(16px, 2.6vw, 26px);
		margin: 1.4em 0;
	}
	.caps {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-bottom: 18px;
	}
	.caps [aria-pressed='true'] {
		background: var(--sage-900);
		color: var(--white);
	}
	label,
	input {
		display: block;
		width: 100%;
	}
	input {
		margin: 8px 0 0;
		min-height: 32px;
		accent-color: var(--sage-600);
	}
	ol {
		list-style: none;
		margin: 16px 0 0;
		padding: 0;
		display: grid;
		gap: 14px;
	}
	li {
		display: grid;
		grid-template-columns: 76px minmax(0, 1fr);
		gap: 4px 12px;
		align-items: center;
		font-size: 16px;
		line-height: 1.35;
	}
	.track {
		position: relative;
		height: 22px;
		background: var(--white);
		border-radius: 4px;
	}
	.track::after {
		content: '';
		position: absolute;
		left: var(--block);
		top: -4px;
		bottom: -4px;
		width: 3px;
		background: var(--ink);
	}
	.track i {
		display: block;
		height: 100%;
		border-radius: 4px;
		background: var(--sage-500);
	}
	.big i {
		background: var(--coral);
	}
	.stopped i,
	.never i {
		background: var(--stone-300);
	}
	.says {
		grid-column: 2;
	}
	.big .says {
		font-weight: 700;
	}
	.key {
		margin: 16px 0 6px;
		font-size: 16px;
	}
	.sum {
		margin: 0;
		font-weight: 700;
		min-height: 1.55em;
	}
</style>
