<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import { signRequests, type Tx } from './logic';
	let { onwin }: { onwin?: () => void } = $props();
	let seed = $state(1);
	let at = $state(0);
	let good = $state(0);
	let answered = $state<null | { ok: boolean; text: string }>(null);
	const list = $derived(signRequests(seed));
	const now = $derived(list[Math.min(at, list.length - 1)]);
	const over = $derived(at >= list.length);
	const WHY = {
		amount: 'The device showed ten times the amount.',
		to: 'The middle of the address was different.',
		action: 'The device asked for unlimited access.'
	};
	function answer(sign: boolean) {
		const ok = sign === !now.trap;
		if (ok) good++;
		answered = {
			ok,
			text: now.trap
				? `${ok ? 'Good catch.' : 'You signed a trap.'} ${WHY[now.trap]}`
				: ok
					? 'Right, the two matched.'
					: 'That one was fine. The two screens matched.'
		};
	}
	function next() {
		answered = null;
		at++;
		if (at === list.length && good === list.length) onwin?.();
	}
	function again() {
		seed++;
		at = good = 0;
	}
</script>

{#snippet rows(tx: Tx)}
	<dl>
		<dt>Action</dt>
		<dd>{tx.action}</dd>
		<dt>Amount</dt>
		<dd>{tx.amount}</dd>
		<dt>To</dt>
		<dd class="mono">{tx.to}</dd>
	</dl>
{/snippet}

{#if over}
	<div class="panel" role="status">
		<p class="verdict">
			{good} of {list.length} right. {good === list.length
				? 'Your coins are safe with you.'
				: 'One wrong signature can empty a wallet.'}
		</p>
		<button class="btn" onclick={again}><Icon name="again" /> Play again</button>
	</div>
{:else}
	<p><b>Request {at + 1} of {list.length}.</b> Sign it only if the device agrees with the page.</p>
	<div class="pair">
		<div class="page">
			<div class="bar"><span></span><span></span><span></span> The website says</div>
			{@render rows(now.page)}
		</div>
		<div class="device">
			<div class="lcd">
				<small>Your wallet says</small>
				{@render rows(now.device)}
			</div>
			<div class="keys" aria-hidden="true"><span></span><span></span></div>
		</div>
	</div>
	<div class="foot" aria-live="polite">
		{#if answered}
			<p class="verdict">{answered.text}</p>
			<button class="btn" onclick={next}
				>{at === list.length - 1 ? 'See the result' : 'Next'}</button
			>
		{:else}
			<button class="btn" onclick={() => answer(true)}><Icon name="yes" /> Sign</button>
			<button class="btn alt" onclick={() => answer(false)}><Icon name="no" /> Reject</button>
		{/if}
	</div>
{/if}

<style>
	.panel .verdict {
		margin-bottom: 18px;
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
		gap: 20px;
		align-items: center;
	}
	.page {
		background: var(--white);
		border-radius: 12px;
		overflow: hidden;
	}
	.bar {
		background: var(--stone-200);
		padding: 10px 14px;
		font-weight: 600;
		font-size: 15px;
	}
	.bar span {
		display: inline-block;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: var(--sage-600);
		margin-right: 4px;
	}
	.page dl {
		padding: 18px;
	}
	.device {
		background: linear-gradient(var(--sage-800), var(--ink));
		border-radius: 26px;
		padding: 20px 20px 14px;
	}
	.lcd {
		background: var(--sage-200);
		border-radius: 8px;
		padding: 12px 16px;
	}
	.lcd small {
		font-size: 14px;
		font-weight: 600;
	}
	.keys {
		display: flex;
		justify-content: space-between;
		padding: 14px 30px 0;
	}
	.keys span {
		width: 62px;
		height: 12px;
		border-radius: 6px;
		background: var(--sage-200);
	}
	dl {
		margin: 0;
		display: grid;
		grid-template-columns: 76px minmax(0, 1fr);
		gap: 8px;
		font-size: 18px;
	}
	dd {
		margin: 0;
		font-weight: 700;
	}
	.foot {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 20px;
		align-items: center;
		min-height: 60px;
		margin-top: 20px;
	}
</style>
