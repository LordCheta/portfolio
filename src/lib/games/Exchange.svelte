<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import { exchange, fill, nextMatch, type Incoming, type Order } from './logic';
	let { onwin }: { onwin?: () => void } = $props();
	let seed = $state(1);
	let book = $state.raw<Order[]>(exchange(1).book);
	let queue = $state.raw<Incoming[]>(exchange(1).incoming);
	let at = $state(0);
	let current = $state.raw<Incoming>(exchange(1).incoming[0]);
	let mistakes = $state(0);
	let traded = $state(0);
	let note = $state('Click the sell order that should fill first.');
	const over = $derived(at >= queue.length);

	function advance() {
		at++;
		if (at < queue.length) current = queue[at];
		else if (!mistakes) onwin?.();
	}
	function take(o: Order) {
		const right = nextMatch(book, current);
		if (right?.id !== o.id) {
			mistakes++;
			note =
				o.price > current.limit
					? `This buyer won’t pay more than $${current.limit}.`
					: right && right.price < o.price
						? 'Someone is selling for less.'
						: 'Same price, but another seller was here first.';
			return;
		}
		const f = fill(book, current, o.id);
		traded += f.traded;
		book = f.book;
		current = f.incoming;
		note = `Matched ${f.traded} at $${o.price}.`;
		if (current.qty === 0) {
			note += ' That order is complete.';
			advance();
		}
	}
	function none() {
		if (nextMatch(book, current)) {
			mistakes++;
			note = 'There’s still a seller this buyer can afford.';
			return;
		}
		note = `Right. The other ${current.qty} will wait for a cheaper seller.`;
		advance();
	}
	function again() {
		seed++;
		const x = exchange(seed);
		book = x.book;
		queue = x.incoming;
		current = queue[0];
		at = mistakes = traded = 0;
		note = 'Click the sell order that should fill first.';
	}
</script>

<div class="panel">
	{#if over}
		<div role="status">
			<p class="verdict">
				{traded} coins traded with {mistakes === 0
					? 'no mistakes. A fair market.'
					: `${mistakes} ${mistakes === 1 ? 'mistake' : 'mistakes'}. Every one is an angry customer.`}
			</p>
			<button class="btn" onclick={again}><Icon name="again" /> Open another day</button>
		</div>
	{:else}
		<p class="verdict">
			Buyer {at + 1} of {queue.length} wants {current.qty}
			{current.qty === 1 ? 'coin' : 'coins'}, at no more than ${current.limit} each.
		</p>
		<p aria-live="polite">{note}</p>
		<div class="head"><span>Arrived</span><span>Price</span><span>Coins for sale</span></div>
		<div class="book">
			{#each book as o (o.id)}
				<button onclick={() => take(o)} aria-label="Seller {o.id}, ${o.price}, {o.qty} coins">
					<span>No. {o.id}</span>
					<b>${o.price}</b>
					<span class="coins"
						>{#each { length: o.qty } as _, c (c)}<i></i>{/each}
						{o.qty}</span
					>
				</button>
			{/each}
		</div>
		<button class="btn alt" onclick={none}>No seller fits</button>
	{/if}
</div>

<style>
	.verdict {
		margin-bottom: 10px;
	}
	.head,
	.book button {
		display: grid;
		grid-template-columns: 1fr 1fr 1.6fr;
		align-items: center;
		text-align: left;
		padding: 0 14px;
	}
	.head {
		font-size: 15px;
		font-weight: 600;
		margin-bottom: 6px;
	}
	.book {
		display: grid;
		gap: 6px;
		margin-bottom: 18px;
	}
	.book button {
		min-height: 48px;
		border: 2px solid var(--sage-600);
		border-radius: 8px;
		background: var(--white);
		font-weight: 500;
	}
	.book button:hover {
		background: var(--sage-200);
	}
	.book b {
		font-size: 22px;
		font-variant-numeric: tabular-nums;
	}
	.coins i {
		display: inline-block;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: var(--amber);
		border: 2px solid var(--ink);
		margin-right: -5px;
		vertical-align: -2px;
	}
	.coins i:last-of-type {
		margin-right: 6px;
	}
</style>
