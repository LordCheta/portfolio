<script lang="ts">
	// The dispute as a figure: 4,096 steps, narrowed by eighths to a single one.
	let picks = $state([4, 2, 6]);
	const SIZES = [4096, 512, 64, 8];
	const f = (n: number) => n.toLocaleString('en-CA');
	const rows = $derived(
		SIZES.slice(0, picks.length + 1).map((len, r) => ({
			len,
			lo: picks.slice(0, r).reduce((s, p, i) => s + (p * SIZES[i]) / 8, 0),
			pick: picks[r] ?? -1
		}))
	);
	const last = $derived(picks.length === 4 ? rows[3].lo + picks[3] + 1 : 0);
</script>

<div class="fig" style="--line: var(--deep); --hot: var(--coral); --hover: var(--sage-200)">
	{#each rows as row, r (r)}
		<div class="row">
			<span class="len">{f(row.len)} steps</span>
			<div class="cells" role="group" aria-label="Round {r + 1}">
				{#each { length: 8 } as _, i (i)}
					<button
						aria-pressed={row.pick === i}
						onclick={() => (picks = [...picks.slice(0, r), i])}
						aria-label="Section from step {f(row.lo + (i * row.len) / 8 + 1)}"
						><span>{f(row.lo + (i * row.len) / 8 + 1)}</span></button
					>
				{/each}
			</div>
		</div>
		{#if row.pick >= 0 && r < 3}
			<svg viewBox="0 0 800 40" preserveAspectRatio="none" aria-hidden="true"
				><path d="M{row.pick * 100} 0H{row.pick * 100 + 100}L800 40H0Z" /></svg
			>
		{/if}
	{/each}
	<p aria-live="polite">
		{last
			? `Only step ${f(last)} remains. Bitcoin examines this step and rejects the false claim.`
			: 'Select a section to hide the false step. In each round, the other operator finds the correct section.'}
	</p>
</div>

<style>
	.row {
		display: grid;
		grid-template-columns: var(--gutter, 96px) minmax(0, 1fr);
		align-items: center;
	}
	.len {
		font-size: 15px;
	}
	.cells {
		display: grid;
		grid-template-columns: repeat(8, 1fr);
		border: 1.5px solid var(--line);
	}
	button {
		height: var(--cell, 54px);
		border: 0;
		border-left: 1px solid var(--line);
		background: var(--cellbg, #fff);
		color: var(--line);
		padding: 0;
		font: 500 14px var(--mono);
	}
	button:first-child {
		border-left: 0;
	}
	button:hover {
		background: var(--hover);
	}
	[aria-pressed='true'] {
		background: var(--hot) !important;
		color: #fff;
	}
	svg {
		display: block;
		height: 30px;
		margin-left: var(--gutter, 96px);
		width: calc(100% - var(--gutter, 96px));
	}
	path {
		fill: var(--hover);
	}
	p {
		margin: 14px 0 0 var(--gutter, 96px);
		min-height: 3.1em;
	}
	@media (max-width: 620px) {
		.row {
			grid-template-columns: 1fr;
		}
		svg,
		p {
			margin-left: 0;
			width: 100%;
		}
		button {
			font-size: 11px;
		}
	}
</style>
