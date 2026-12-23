<script lang="ts">
	import Icon, { type IconName } from '$lib/Icon.svelte';
	// Visitors pick what they need; the answer is something I've done.
	const needs: {
		icon: IconName;
		need: string;
		answer: string;
		slug: string | null;
		game: string;
	}[] = [
		{
			icon: 'trust',
			need: 'Operate between parties without trust',
			answer:
				'I was one of the engineers who built the Union Bridge client, in Rust. It helps to move bitcoin between two blockchains. The design keeps the bridge safe if one operator is honest.',
			slug: 'union-bridge',
			game: 'Dispute a false claim'
		},
		{
			icon: 'uptime',
			need: 'Stay available',
			answer:
				'I divided the identity checks at Youverify into gRPC services. The response time decreased by more than half. The system supported 99.9% uptime.',
			slug: 'microservices',
			game: 'Balance the load'
		},
		{
			icon: 'money',
			need: 'Process real money',
			answer:
				'I led the backend work for Obiex, a crypto trading platform. It processed more than $500K in the first month of its private beta.',
			slug: 'obiex',
			game: 'Match the orders'
		},
		{
			icon: 'fake',
			need: 'Find false data',
			answer:
				'I led the work on the Core API at Youverify. It did more than 10,000 identity and address checks each month.',
			slug: 'identity',
			game: 'Compare the records'
		},
		{
			icon: 'rules',
			need: 'Continue when rules change',
			answer:
				'I designed an MVP for payments between countries. Its message layer stayed the same when the compliance rules changed.',
			slug: 'remittance',
			game: 'Send a payment'
		},
		{
			icon: 'people',
			need: 'Continue after its builder leaves',
			answer:
				'I designed and led a program at Youverify that trained interns. 80% of the trainees became full-time employees. The program continued after I left.',
			slug: null,
			game: ''
		}
	];
	let picked = $state(0);
	const now = $derived(needs[picked]);
</script>

<div class="needs">
	<div>
		<h2>What must your system do?</h2>
		<div class="list" role="group" aria-label="Pick a need">
			{#each needs as n, i (n.need)}
				<button aria-pressed={picked === i} onclick={() => (picked = i)}
					><Icon name={n.icon} /> {n.need}</button
				>
			{/each}
		</div>
	</div>
	<div class="answer" aria-live="polite">
		{#key picked}
			<div class="in">
				<p>{now.answer}</p>
				{#if now.slug}<a class="btn alt" href="/play/{now.slug}"
						><Icon name="play" /> Play “{now.game}”</a
					>
				{:else}<a class="btn alt" href="/work#teaching">Read more <Icon name="next" /></a>{/if}
			</div>
		{/key}
	</div>
</div>

<style>
	.needs {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
		gap: 28px 64px;
	}
	.list {
		display: grid;
		justify-items: start;
	}
	.list button {
		display: flex;
		gap: 10px;
		border: 0;
		background: none;
		text-align: left;
		padding: 11px 14px 9px;
		margin-left: -14px;
		font-size: 21px;
	}
	.list button:hover {
		text-decoration: underline;
		text-decoration-thickness: 3px;
		text-underline-offset: 0.2em;
	}
	.list button[aria-pressed='true'] {
		background: var(--sage-200);
		text-decoration: none;
	}
	.answer {
		background: var(--deep);
		color: var(--white);
		padding: clamp(24px, 3.4vw, 44px);
		display: grid;
		align-items: center;
		min-height: 330px;
	}
	.answer p {
		font-size: clamp(22px, 2.3vw, 30px);
		line-height: 1.3;
		font-weight: 500;
		margin-bottom: 24px;
	}
	.in {
		animation: rise 0.35s ease-out;
	}
	@keyframes rise {
		from {
			transform: translateY(14px);
			opacity: 0;
		}
	}
</style>
