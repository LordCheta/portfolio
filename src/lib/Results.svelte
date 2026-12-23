<script lang="ts">
	// The short version, for someone with half a minute. Every figure is from my CV.
	const results = [
		{
			figure: '$500K+',
			what: 'processed in the first month of Obiex, a trading platform whose backend I led',
			href: '/work#obiex'
		},
		{
			figure: '10,000+',
			what: 'identity and address checks a month, through an API I led at Youverify',
			href: '/work#identity'
		},
		{
			figure: '50%+',
			what: 'faster responses once I’d rebuilt those checks as gRPC services',
			href: '/work#microservices'
		},
		{
			figure: '80%',
			what: 'of trainees hired full-time, from a programme I designed and led',
			href: '/work#teaching'
		}
	];
</script>

<h2>The short version</h2>
<p>
	I’ve spent more than six years building decentralized, distributed and financial systems, most
	recently at RootstockLabs. I’m also doing a master’s in computer science at Georgia Tech,
	specialising in AI.
</p>
<ul>
	{#each results as r (r.figure)}
		<li>
			<a href={r.href}><b>{r.figure}</b> <span>{r.what}</span></a>
		</li>
	{/each}
</ul>

<style>
	p {
		font-size: 20px;
		max-width: 62ch;
	}
	ul {
		list-style: none;
		margin: 32px 0 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 28px 36px;
	}
	a {
		display: block;
		text-decoration: none;
	}
	b {
		display: block;
		font-size: clamp(34px, 3.9vw, 50px);
		line-height: 1.1;
		letter-spacing: -0.02em;
		color: var(--sage-700);
	}
	span {
		display: block;
		margin-top: 6px;
		line-height: 1.45;
	}
	a:hover b {
		text-decoration: underline;
		text-decoration-thickness: 4px;
	}
	@media (max-width: 900px) {
		ul {
			grid-template-columns: 1fr 1fr;
		}
	}
	@media (max-width: 420px) {
		ul {
			gap: 24px 20px;
		}
		span {
			font-size: 16px;
		}
	}
</style>
