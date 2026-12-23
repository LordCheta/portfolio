<script lang="ts">
	// What the Union client says to each side, using the message names from its
	// own docs: github.com/rsksmart/union-bridge-client/blob/HEAD/docs/e2e/flows.md
	type Msg = { side: 'btc' | 'rsk'; out: boolean; name: string; means: string };
	const flows: { tab: string; intro: string; steps: Msg[] }[] = [
		{
			tab: 'Deposit',
			intro: 'A deposit on Bitcoin becomes rBTC on Rootstock.',
			steps: [
				{
					side: 'btc',
					out: false,
					name: 'PeginTransactionFound',
					means: 'A user made a deposit on Bitcoin.'
				},
				{
					side: 'btc',
					out: false,
					name: 'SPVProof',
					means: 'This proof shows that the deposit is in a block.'
				},
				{
					side: 'rsk',
					out: true,
					name: 'request_pegin',
					means: 'The client asks Rootstock to examine the proof.'
				},
				{
					side: 'rsk',
					out: false,
					name: 'PeginRequested',
					means: 'Rootstock accepted the proof.'
				},
				{
					side: 'btc',
					out: true,
					name: 'ACCEPT_PEGIN_TX',
					means: 'All the operators sign, and this locks the bitcoin.'
				},
				{
					side: 'rsk',
					out: true,
					name: 'accept_pegin',
					means: 'This proof shows that the bitcoin is locked.'
				},
				{ side: 'rsk', out: false, name: 'PeginAccepted', means: 'The deposit is complete.' }
			]
		},
		{
			tab: 'Withdrawal',
			intro: 'This is the usual withdrawal. All the operators sign before the time limit.',
			steps: [
				{
					side: 'rsk',
					out: false,
					name: 'PegoutRequested',
					means: 'A user requests a withdrawal.'
				},
				{
					side: 'btc',
					out: true,
					name: 'pegout_request',
					means: 'The client prepares a payment to the user.'
				},
				{
					side: 'rsk',
					out: false,
					name: 'AllSignaturesReady',
					means: 'All the operators signed.'
				},
				{
					side: 'btc',
					out: true,
					name: 'USER_TAKE_TX',
					means: 'This transaction pays the user from the locked bitcoin.'
				},
				{
					side: 'rsk',
					out: true,
					name: 'register_pegout',
					means: 'This proof shows that the user received the payment.'
				},
				{ side: 'rsk', out: false, name: 'PegoutRegistered', means: 'The withdrawal is complete.' }
			]
		},
		{
			tab: 'Late signatures',
			intro: 'The signatures do not arrive before the time limit, so one operator pays the user.',
			steps: [
				{
					side: 'rsk',
					out: true,
					name: 'trigger_operator_take',
					means: 'The time limit is past. Rootstock must select an operator to pay the user.'
				},
				{
					side: 'rsk',
					out: false,
					name: 'OperatorTakeTriggered',
					means: 'Rootstock selected an operator.'
				},
				{
					side: 'btc',
					out: true,
					name: 'advance_funds',
					means: 'The operator pays the user with their own bitcoin.'
				},
				{
					side: 'rsk',
					out: true,
					name: 'register_advance_funds',
					means: 'This proof shows that the operator paid.'
				},
				{
					side: 'btc',
					out: false,
					name: 'ReimbursementKickoff',
					means: 'The operator requests a refund. The other operators can object at this time.'
				},
				{
					side: 'rsk',
					out: true,
					name: 'register_operator_take',
					means: 'No operator objected, and the operator received the refund.'
				}
			]
		}
	];
	/** Lets long names wrap between their words: request_|pegin, Pegin|Requested. */
	const words = (name: string) => name.split(/(?<=_)|(?<=[a-z])(?=[A-Z])/);
	let tab = $state(0);
	const flow = $derived(flows[tab]);
</script>

<h2>The work of the client</h2>
<p>
	Each operator runs a copy of the client. The client monitors the two chains and tells each chain
	about events on the other. The table shows the real names of the messages.
</p>
<div class="tabs" role="group" aria-label="Select a procedure">
	{#each flows as f, i (f.tab)}
		<button aria-pressed={tab === i} onclick={() => (tab = i)}>{f.tab}</button>
	{/each}
</div>
<p class="intro">{flow.intro}</p>

{#key tab}
	<div class="lanes">
		<div class="heads" aria-hidden="true">
			<b>Bitcoin and BitVMX</b><b>Union client</b><b>Rootstock</b>
		</div>
		<ol>
			{#each flow.steps as s, i (s.name)}
				<li class={s.side} style:--i={i}>
					<span class={['wire', { out: s.out }]} aria-hidden="true"><i></i></span>
					<div>
						<span class="sr">
							{s.out ? 'The client tells' : 'The client gets a message from'}
							{s.side === 'btc' ? 'Bitcoin and BitVMX' : 'Rootstock'}:
						</span>
						<b class="mono"
							>{#each words(s.name) as part, k (k)}{part}<wbr />{/each}</b
						>
						<p>{s.means}</p>
					</div>
				</li>
			{/each}
		</ol>
	</div>
{/key}

<style>
	.tabs {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 20px 0 14px;
	}
	.tabs button {
		min-height: 46px;
		padding: 10px 18px 8px;
		border: 2px solid var(--ink);
		background: var(--white);
	}
	.tabs button[aria-pressed='true'] {
		background: var(--ink);
		color: var(--white);
	}
	.intro {
		font-weight: 600;
	}
	.lanes {
		position: relative;
		background: linear-gradient(90deg, var(--amber-100) 50%, var(--sky-100) 50%);
		overflow: hidden;
		padding: 18px clamp(12px, 2.5vw, 32px) 24px;
	}
	/* the client itself: the bar down the middle */
	.lanes::before {
		content: '';
		position: absolute;
		inset: 0 calc(50% - 9px);
		background: var(--ink);
	}
	.heads {
		position: relative;
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		gap: 12px;
		margin-bottom: 18px;
		align-items: center;
	}
	.heads b:nth-child(2) {
		background: var(--ink);
		color: var(--white);
		padding: 8px 14px 6px;
	}
	.heads b:last-child {
		text-align: right;
	}
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
		position: relative;
	}
	li {
		width: 50%;
		padding: 8px 0;
		animation: in 0.45s ease-out backwards;
		animation-delay: calc(var(--i) * 0.16s);
	}
	li.rsk {
		margin-left: 50%;
		text-align: right;
	}
	@keyframes in {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
	}
	li p {
		margin: 0;
		font-size: 16px;
		line-height: 1.35;
		max-width: none;
	}
	li b {
		font-size: clamp(13px, 1.5vw, 17px);
		line-height: 1.25;
		display: block;
	}
	li > div {
		padding-right: 30px;
	}
	.rsk > div {
		padding: 0 0 0 30px;
	}
	.wire {
		display: block;
		position: relative;
		height: 4px;
		background: var(--ink);
		margin: 0 9px 9px 0;
	}
	.rsk .wire {
		margin: 0 0 9px 9px;
	}
	/* arrow head, at whichever end the message arrives */
	.wire::after {
		content: '';
		position: absolute;
		top: -6px;
		border: 8px solid transparent;
	}
	.btc .out::after,
	.rsk .wire:not(.out)::after {
		left: -2px;
		border-left: 0;
		border-right: 14px solid var(--ink);
	}
	.btc .wire:not(.out)::after,
	.rsk .out::after {
		right: -2px;
		border-right: 0;
		border-left: 14px solid var(--ink);
	}
	/* a light travelling along the wire */
	.wire i {
		position: absolute;
		top: -5px;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--amber);
		border: 3px solid var(--ink);
		animation: go 4s linear infinite;
		animation-delay: calc(var(--i) * 0.5s);
	}
	.btc .out i,
	.rsk .wire:not(.out) i {
		animation-direction: reverse;
	}
	@keyframes go {
		from {
			left: 0;
		}
		to {
			left: calc(100% - 14px);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.wire i {
			display: none;
		}
	}
	@media (max-width: 600px) {
		.heads {
			font-size: 14px;
			line-height: 1.2;
		}
		li p {
			font-size: 15px;
		}
		li > div {
			padding-right: 16px;
		}
		.rsk > div {
			padding-left: 16px;
		}
	}
</style>
