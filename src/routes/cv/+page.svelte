<script lang="ts">
	import Icon from '$lib/Icon.svelte';
	import Head from '$lib/Head.svelte';
	import { site } from '$lib/site';

	const jobs = [
		{
			who: 'RootstockLabs',
			role: 'Software Engineer',
			when: 'May 2022 – Apr 2026',
			where: 'Remote',
			did: [
				'Built core Rust components for Union Bridge, a decentralized multi-client protocol for trust-minimized Bitcoin and Rootstock peg-in and peg-out flows using BitVMX.',
				'Contributed across the protocol: Rust bridge components, Solidity contracts, React dApp modernization, and TypeScript SDKs for the Rootstock Collective DAO.',
				'Modernized the Rootstock Name Service protocol and RNS Manager dApp with coordinated contract and frontend updates.',
				'Developed and maintained TypeScript SDKs, including a hardware-wallet integration SDK used across Collective DAO dApps.',
				'Designed a cross-border remittance protocol MVP on AWS Serverless and Nest.js, keeping the message layer modular as compliance and protocol requirements changed.'
			]
		},
		{
			who: 'Youverify',
			role: 'Software Engineer, promoted to Senior Software Engineer',
			when: 'Apr 2020 – Jun 2022',
			where: 'Lagos, Nigeria',
			did: [
				'Led development, integration and maintenance of Youverify Core API v1, supporting 10,000+ identity and address verification requests a month.',
				'Re-architected identity and address verification into gRPC microservices using TypeScript and Vue.js, improving response time by 50%+ and supporting 99.9% uptime.',
				'Built backend APIs for the Lagos State Lottery Board portal, covering licensing, administration and monitoring of gaming operators and agents.',
				'Designed and led an intern-to-hire pilot that converted 80% of trainees to full-time hires. The program continued after my departure.'
			]
		},
		{
			who: 'Afrivelle Technologies',
			role: 'Software Engineer',
			when: 'Sep 2019 – Aug 2020',
			where: 'Nigeria',
			did: [
				'Led backend development for Obiex, a crypto trading platform that processed $500K+ in its first month of private beta.',
				'Built the prediction competition and leaderboard system for Sportive360.',
				'Delivered backend work for Moonlight and redesigned a crypto exchange frontend in Vue.js.'
			]
		},
		{
			who: 'Youverify; Computer Warehouse Group (CWG PLC)',
			role: 'Software Development Intern',
			when: '2017 – 2018',
			where: 'Nigeria',
			did: [
				'Built API uptime-monitoring tooling and UI MVPs for identity verification and enterprise web projects.'
			]
		}
	];
	const skills = [
		['Languages', 'Rust, TypeScript, JavaScript, Solidity, Python, PHP'],
		[
			'Protocol and Web3',
			'Cross-chain systems, Bitcoin and Rootstock, BitVMX, smart contracts, developer SDKs, dApps'
		],
		['Backend', 'Node.js, Nest.js, Express, gRPC, Django, Flask'],
		['Cloud and data', 'AWS Serverless, Docker, CI/CD, PostgreSQL, MongoDB, DynamoDB']
	];
</script>

<Head
	title="CV: Chinaechetam Maduabuchi"
	description="CV of Chinaechetam Maduabuchi, backend and protocol engineer."
/>

<article class="band">
	<div class="sheet">
		<h1>Chinaechetam Maduabuchi</h1>
		<p class="lead">Senior backend and protocol engineer</p>
		<p>
			North Vancouver, BC. Open to remote and hybrid.<br />
			<a href="mailto:{site.email}">{site.email}</a>,
			<a href={site.linkedin}>linkedin.com/in/mcheta</a>,
			<a href={site.github}>github.com/LordCheta</a>
		</p>
		<p class="row screen">
			<button class="btn" onclick={() => print()}><Icon name="print" /> Print or save as PDF</button
			>
			<a class="btn alt" href="/work"><Icon name="evidence" /> See the evidence</a>
		</p>
		<p>
			Protocol and backend engineer with 6+ years building decentralized, distributed and financial
			systems. Production experience in Rust, Solidity, TypeScript, AWS, gRPC and developer SDKs.
		</p>

		<h2>Experience</h2>
		{#each jobs as j (j.who)}
			<section>
				<div class="line">
					<h3>{j.who}</h3>
					<span>{j.when}</span>
				</div>
				<p class="role">{j.role}, {j.where}</p>
				<ul>
					{#each j.did as d (d)}<li>{d}</li>{/each}
				</ul>
			</section>
		{/each}

		<h2>Education</h2>
		<div class="line">
			<h3>Georgia Institute of Technology</h3>
			<span>2025 – present</span>
		</div>
		<p class="role">M.S. Computer Science, Artificial Intelligence</p>
		<div class="line">
			<h3>Nnamdi Azikiwe University</h3>
			<span>2014 – 2019</span>
		</div>
		<p class="role">B.Eng. Electronics and Computer Engineering</p>

		<h2>Skills</h2>
		<dl>
			{#each skills as [k, v] (k)}<dt>{k}</dt>
				<dd>{v}</dd>{/each}
		</dl>
	</div>
</article>

<style>
	.sheet {
		position: relative;
		z-index: 1;
		background: var(--white);
		border-radius: 12px;
		padding: clamp(18px, 3vw, 40px);
		max-width: 820px;
		margin-inline: auto;
	}
	h1 {
		margin-bottom: 6px;
		font-size: clamp(32px, 5vw, 48px);
	}
	.lead {
		font-size: 21px;
		font-weight: 600;
	}
	h2 {
		font-size: 26px;
		margin: 36px 0 14px;
		border-bottom: 3px solid var(--ink);
		padding-bottom: 4px;
	}
	.line {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 20px;
		align-items: baseline;
	}
	h3 {
		font-size: 20px;
		margin: 0;
	}
	.role {
		font-weight: 600;
		margin-bottom: 6px;
	}
	ul {
		margin: 0 0 20px;
		padding-left: 1.2em;
	}
	li {
		margin-bottom: 4px;
	}
	dl {
		display: grid;
		grid-template-columns: 170px minmax(0, 1fr);
		gap: 6px 16px;
		margin: 0;
	}
	dt {
		font-weight: 700;
	}
	dd {
		margin: 0;
	}
	@media (max-width: 560px) {
		dl {
			grid-template-columns: 1fr;
		}
		dd {
			margin-bottom: 8px;
		}
	}
	@media print {
		.screen {
			display: none;
		}
		.band {
			padding: 0;
		}
		.sheet {
			padding: 0;
			font-size: 10.5pt;
			line-height: 1.35;
			max-width: none;
		}
		h1 {
			font-size: 22pt;
		}
		h2 {
			font-size: 13pt;
			margin: 12pt 0 6pt;
		}
		h3 {
			font-size: 11.5pt;
		}
		.lead {
			font-size: 12pt;
		}
		section {
			break-inside: avoid;
		}
		ul {
			margin-bottom: 8pt;
		}
	}
</style>
