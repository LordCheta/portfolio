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
			need: 'Work when nobody trusts each other',
			answer:
				'I was one of the engineers who built the Union Bridge client, in Rust. It helps move bitcoin between two blockchains, and it’s designed to stay safe if just one operator is honest.',
			slug: 'union-bridge',
			game: 'Rob the bridge'
		},
		{
			icon: 'uptime',
			need: 'Stay up',
			answer:
				'I split Youverify’s identity checks into separate gRPC services. Response times fell by more than half, and the system supported 99.9% uptime.',
			slug: 'microservices',
			game: 'Hold 99.9%'
		},
		{
			icon: 'money',
			need: 'Handle real money',
			answer:
				'I led the backend of Obiex, a crypto trading platform. It processed over $500K in its first month of private beta.',
			slug: 'obiex',
			game: 'Be the exchange'
		},
		{
			icon: 'fake',
			need: 'Catch a fake',
			answer:
				'I led Youverify’s Core API, which handled more than 10,000 identity and address checks every month.',
			slug: 'identity',
			game: 'Spot the mismatch'
		},
		{
			icon: 'rules',
			need: 'Survive changing rules',
			answer:
				'I designed a cross-border payments MVP whose message layer stayed the same while the compliance rules around it kept moving.',
			slug: 'remittance',
			game: 'Send it home'
		},
		{
			icon: 'people',
			need: 'Outlast the person who built it',
			answer:
				'I started an intern-to-hire programme at Youverify. 80% of the trainees became full-time hires, and it kept running after I left.',
			slug: null,
			game: ''
		}
	];
	let picked = $state(0);
	const now = $derived(needs[picked]);
</script>

<div class="needs">
	<div>
		<h2>What do you need your system to do?</h2>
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
				{:else}<a class="btn alt" href="/work#teaching">More about that <Icon name="next" /></a
					>{/if}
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
		border-radius: 6px;
	}
	.list button:hover {
		text-decoration: underline;
		text-decoration-thickness: 3px;
		text-underline-offset: 0.2em;
	}
	.list button[aria-pressed='true'] {
		background: var(--sage-800);
		color: var(--white);
		text-decoration: none;
	}
	.answer {
		background: var(--sage-600);
		color: var(--white);
		border-radius: 12px;
		padding: clamp(24px, 3.4vw, 44px);
		display: grid;
		align-items: center;
		min-height: 330px;
	}
	.answer p {
		font-size: clamp(22px, 2.3vw, 30px);
		line-height: 1.3;
		font-weight: 700;
		letter-spacing: -0.01em;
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
