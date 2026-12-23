<script lang="ts">
	// Summary, for someone with half a minute. Every figure is from my CV.
	const results = [
		{
			figure: '$500K+',
			what: 'processed in the first month of Obiex. I led the backend work for this trading platform.',
			href: '/work#obiex'
		},
		{
			figure: '10,000+',
			what: 'identity and address checks each month. I led the work on this API at Youverify.',
			href: '/work#identity'
		},
		{
			figure: '50%+',
			what: 'better response time after I changed these checks into gRPC services.',
			href: '/work#microservices'
		},
		{
			figure: '80%',
			what: 'of trainees became full-time employees. I designed and led this program.',
			href: '/work#teaching'
		}
	];
</script>

<div class="split">
	<div>
		<h2>Summary</h2>
		<p>
			I have more than six years of experience with decentralized, distributed and financial
			systems. My most recent employer was RootstockLabs. I am also a master’s student in computer
			science at Georgia Tech, and I specialize in AI.
		</p>
	</div>
	<ul>
		{#each results as r (r.figure)}
			<li>
				<a href={r.href}><b>{r.figure}</b> <span>{r.what}</span></a>
			</li>
		{/each}
	</ul>
</div>

<style>
	.split {
		display: grid;
		grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		gap: 24px 56px;
	}
	p {
		font-size: 18px;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	a {
		display: grid;
		grid-template-columns: 116px minmax(0, 1fr);
		gap: 20px;
		align-items: baseline;
		padding: 13px 0 15px;
		border-top: 1.5px solid var(--deep);
		text-decoration: none;
	}
	b {
		font-size: 24px;
	}
	a:hover span {
		text-decoration: underline;
	}
	@media (max-width: 1000px) {
		.split {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (max-width: 420px) {
		a {
			grid-template-columns: 94px minmax(0, 1fr);
			gap: 12px;
		}
		b {
			font-size: 21px;
		}
	}
</style>
