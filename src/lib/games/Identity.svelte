<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import { FIELDS, applicants, type Field } from './logic';
	let { onwin }: { onwin?: () => void } = $props();
	let seed = $state(1);
	let at = $state(0);
	let good = $state(0);
	let said = $state<null | { ok: boolean; text: string }>(null);
	const list = $derived(applicants(seed));
	const over = $derived(at >= list.length);
	const a = $derived(list[Math.min(at, list.length - 1)]);
	const SKIN = ['#8a4b2a', '#74412a', '#a5673f', '#5d3320'];
	function answer(field: Field | null) {
		if (said) return;
		const ok = field === a.wrong;
		if (ok) good++;
		said = {
			ok,
			text: ok
				? a.wrong
					? 'Correct. This data does not agree.'
					: 'Correct. All the data agrees.'
				: a.wrong
					? `This is not correct. The error is in the ${a.wrong === 'Born' ? 'date of birth' : a.wrong === 'ID number' ? 'ID number' : a.wrong.toLowerCase()}.`
					: 'This is not correct. All the data agrees, and you rejected an honest person.'
		};
	}
	function next() {
		said = null;
		at++;
		if (at === list.length && good === list.length) onwin?.();
	}
	function again() {
		seed++;
		at = good = 0;
	}
</script>

{#if over}
	<div class="panel" role="status">
		<p class="verdict">
			{good} of {list.length} answers are correct. {good === list.length
				? 'You found all the false data, and you did not reject an honest person.'
				: 'Small differences are difficult to see. This is why software does this work.'}
		</p>
		<button class="btn" onclick={again}><Icon name="again" /> Get new applicants</button>
	</div>
{:else}
	<p>
		<b>Applicant {at + 1} of {list.length}.</b> Select the data that does not agree, or verify the applicant.
	</p>
	<div class="card">
		<svg viewBox="0 0 120 140" aria-hidden="true">
			<rect width="120" height="140" fill="var(--sage-200)" />
			<path
				d="M10 140 Q14 98 60 98 Q106 98 110 140Z"
				fill={at % 2 ? 'var(--coral)' : 'var(--sage-600)'}
			/>
			<path d="M48 80 H72 V104 Q60 114 48 104Z" fill={SKIN[(at + 1) % 4]} />
			<ellipse cx="60" cy="60" rx="27" ry="33" fill={SKIN[at % 4]} />
			<path
				d={at % 3
					? 'M31 58 Q28 20 60 20 Q92 20 89 58 Q80 38 60 38 Q40 38 31 58Z'
					: 'M28 86 Q18 16 60 16 Q102 16 92 86 Q90 40 60 36 Q30 40 28 86Z'}
				fill="var(--ink)"
			/>
			<circle cx="50" cy="60" r="3.5" fill="var(--ink)" /><circle
				cx="70"
				cy="60"
				r="3.5"
				fill="var(--ink)"
			/>
			<path
				d="M51 76 Q60 82 69 76"
				stroke="var(--ink)"
				stroke-width="3"
				fill="none"
				stroke-linecap="round"
			/>
		</svg>
		<table>
			<thead><tr><th></th><th scope="col">Applicant</th><th scope="col">Record</th></tr></thead>
			<tbody>
				{#each FIELDS as f (f)}
					<tr class={{ hit: said && a.wrong === f }}>
						<th scope="row">{f}</th>
						<td
							><button
								disabled={!!said}
								onclick={() => answer(f)}
								aria-label="{f}: {a.claimed[f]}. Report a difference">{a.claimed[f]}</button
							></td
						>
						<td>{a.record[f]}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="row foot" aria-live="polite">
		{#if said}
			<p class="verdict">{said.text}</p>
			<button class="btn" onclick={next}
				>{at === list.length - 1 ? 'Show the result' : 'Next applicant'}</button
			>
		{:else}
			<button class="btn" onclick={() => answer(null)}>All the data agrees. Verify.</button>
		{/if}
	</div>
{/if}

<style>
	.panel .verdict {
		margin-bottom: 18px;
	}
	.card {
		background: var(--white);
		border: 1.5px solid var(--deep);
		padding: clamp(12px, 2vw, 24px);
		display: flex;
		gap: 24px;
		align-items: center;
	}
	svg {
		width: 150px;
		flex: none;
	}
	table {
		border-collapse: collapse;
		width: 100%;
		font-size: 18px;
	}
	th {
		text-align: left;
		font-weight: 600;
		padding: 6px 10px 6px 0;
	}
	td {
		padding: 4px 8px;
		font-variant-numeric: tabular-nums;
	}
	td button {
		width: 100%;
		min-height: 46px;
		text-align: left;
		padding: 8px 12px;
		background: var(--stone-100);
		border: 2px solid transparent;
		font-size: 18px;
		font-variant-numeric: tabular-nums;
	}
	td button:hover:not(:disabled) {
		border-color: var(--ink);
	}
	.hit button {
		background: var(--amber);
		border-color: var(--ink);
	}
	.foot {
		min-height: 60px;
		margin-top: 20px;
	}
	@media (max-width: 700px) {
		svg {
			display: none;
		}
		.card {
			padding: 10px;
		}
		table,
		td button {
			font-size: 15px;
		}
		th {
			padding-right: 4px;
			font-size: 14px;
		}
		td {
			padding: 4px;
		}
		td button {
			padding: 8px;
		}
	}
</style>
