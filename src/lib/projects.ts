export type Tone = 'stone' | 'sage' | 'forest' | 'sky' | 'amber' | 'coral' | 'indigo';
/** Tones that need light text on top. */
export const isDark = (tone: Tone) => tone === 'forest' || tone === 'indigo';
export type Project = {
	slug: string;
	project: string;
	org: string;
	years: string;
	/** What I did, as my CV states it. */
	did: string;
	game: string;
	/** One line that makes someone want to play. */
	hook: string;
	/** The real idea the game teaches. */
	idea: string;
	/** What the game leaves out or makes up. */
	simplified: string;
	tone: Tone;
	repos?: string[];
	/** Background reading that is not mine. */
	links?: { url: string; text: string }[];
	prs?: { repo: string; n: number; what: string }[];
	/** Why there is nothing public to link, when that is the case. */
	privateNote?: string;
};

export const projects: Project[] = [
	{
		slug: 'union-bridge',
		project: 'Union Bridge',
		org: 'RootstockLabs',
		years: '2022–2026',
		did: 'I was one of the engineers who built the Union Bridge client, the Rust software each operator runs. It watches Bitcoin and Rootstock, carries proofs between them, and drives BitVMX.',
		game: 'Rob the bridge',
		hook: 'You run the bridge. Try to steal from it.',
		idea: 'Bitcoin cannot run a big program, but it can check one instruction. So the two sides narrow their disagreement until one instruction is left. The bridge stays safe as long as a single operator is honest.',
		simplified:
			'The hash chain and the search are real and run in Rust, but the program is a toy and the amounts are invented. The real protocol adds time locks, pre-signed transactions and proof-of-work checks. The client is experimental software and not meant for real funds.',
		tone: 'stone',
		links: [
			{
				url: 'https://rootstock.io/blog/union-a-trust-minimized-bridge-for-bitcoin/',
				text: 'Rootstock introduces Union'
			},
			{ url: 'https://arxiv.org/abs/2501.07435', text: 'The Union research paper' },
			{
				url: 'https://github.com/rsksmart/union-bridge-client/blob/HEAD/docs/e2e/flows.md',
				text: 'How the client works, step by step'
			}
		],
		repos: ['rsksmart/union-bridge-client'],
		prs: [
			{
				repo: 'rsksmart/union-bridge-client',
				n: 244,
				what: 'Stopped a Tokio runtime panic from hiding the real startup error'
			},
			{
				repo: 'rsksmart/union-bridge-client',
				n: 214,
				what: 'Reworked gas bumping for stuck transactions, with tests'
			},
			{
				repo: 'rsksmart/union-bridge-client',
				n: 224,
				what: 'Validated contracts before any service starts'
			},
			{ repo: 'rsksmart/union-bridge-client', n: 322, what: 'Ten operators' }
		]
	},
	{
		slug: 'name-service',
		project: 'Rootstock Name Service',
		org: 'RootstockLabs',
		years: '2022–2025',
		did: 'Modernised the naming protocol and its manager app, with matching contract and frontend updates.',
		game: 'Claim your name',
		hook: 'A bot is watching. Register your name before it does.',
		idea: 'Everything you send to a blockchain is visible before it is final. Commit–reveal hides what you want: first publish a fingerprint of the name plus a secret, wait, then reveal both.',
		simplified:
			'Blocks here take a second, the wait is five blocks and the fingerprint is SHA-256. The real service uses its own hash and its own waiting time.',
		tone: 'sky',
		repos: ['rsksmart/rns-manager-react', 'rsksmart/rns-partner-registrar', 'rsksmart/rns-sdk'],
		prs: [
			{
				repo: 'rsksmart/rns-partner-registrar',
				n: 27,
				what: 'Added the "can this be revealed yet?" check'
			},
			{ repo: 'rsksmart/rns-partner-registrar', n: 30, what: 'Made the commit step conditional' },
			{ repo: 'rsksmart/rns-manager-react', n: 479, what: 'One-step domain purchase' },
			{ repo: 'rsksmart/rns-manager-react', n: 507, what: 'Moved domain purchase onto the SDK' }
		]
	},
	{
		slug: 'hardware-wallet',
		project: 'Hardware-wallet SDK',
		org: 'RootstockLabs',
		years: '2022–2026',
		did: 'Built and maintained TypeScript SDKs, including the hardware-wallet integration used across the Collective DAO apps.',
		game: 'Trust the small screen',
		hook: 'The website has been hacked. Your wallet has not.',
		idea: 'A hardware wallet shows what you are really signing on its own screen. If a web page is compromised, that small screen is the only thing telling the truth.',
		simplified:
			'The requests, addresses and amounts are made up. Real devices ask you to page through more detail.',
		tone: 'sage',
		prs: [
			{ repo: 'RootstockCollective/dao-frontend', n: 1024, what: 'Ledger support in the DAO app' },
			{
				repo: 'rsksmart/rns-manager-react',
				n: 569,
				what: 'Updated the hardware connector in the name manager'
			},
			{
				repo: 'rsksmart/rLogin-essentials',
				n: 25,
				what: 'Updated the login library and its wallet providers'
			}
		]
	},
	{
		slug: 'collective-dao',
		project: 'Rootstock Collective DAO',
		org: 'RootstockLabs',
		years: '2024–2025',
		did: 'Delivered the React app people use to stake, propose and vote, plus contract and SDK work around it.',
		game: 'Pass the vote',
		hook: 'Ten hours, eight holders, one proposal.',
		idea: 'A proposal needs more votes for than against, and enough votes in total to count. Going after the biggest holders first is the obvious plan, and often the wrong one.',
		simplified:
			'The holders and numbers are invented. Real votes also involve delegation and set voting periods.',
		tone: 'forest',
		repos: [
			'RootstockCollective/dao-frontend',
			'RootstockCollective/dao-contracts',
			'RootstockCollective/dao-backend-services'
		],
		prs: [
			{ repo: 'RootstockCollective/dao-frontend', n: 671, what: 'New voting window' },
			{ repo: 'RootstockCollective/dao-frontend', n: 929, what: 'Upgraded the app to React 19' },
			{
				repo: 'RootstockCollective/dao-frontend',
				n: 435,
				what: 'Fixed the rounding bug that made staking 100% fail'
			},
			{ repo: 'RootstockCollective/dao-contracts', n: 103, what: 'NFT contract for early builders' }
		]
	},
	{
		slug: 'remittance',
		project: 'Cross-border remittance MVP',
		org: 'RootstockLabs',
		years: '2022–2026',
		did: 'Designed the MVP on AWS Serverless and Nest.js, with a message layer that stayed modular while the rules changed.',
		game: 'Send it home',
		hook: 'Get the money from Toronto to Lagos. The rules keep changing.',
		idea: 'Compliance rules and partners change all the time. If each partner is a swappable piece and the payment message stays the same, a new rule means a new route, not a rewrite.',
		simplified:
			'The partners, fees, times and limits are invented, and this is not the original product.',
		tone: 'amber',
		privateNote: 'Private work, so there is no code to link. Ask me about the design.'
	},
	{
		slug: 'identity',
		project: 'Youverify Core API',
		org: 'Youverify',
		years: '2020–2022',
		did: 'Led development and maintenance of an API that handled over 10,000 identity and address checks a month.',
		game: 'Spot the mismatch',
		hook: 'Six applicants. You have the records. Someone is lying.',
		idea: 'Verification compares what a person claims with what a trusted record says. The hard cases are nearly right: two swapped digits, or the house next door.',
		simplified:
			'All of the people are invented. The real service was software doing this through an API, not a person with a clipboard.',
		tone: 'stone',
		privateNote:
			'Company code, so there is nothing public to link. I can talk through the architecture.'
	},
	{
		slug: 'microservices',
		project: 'Verification microservices',
		org: 'Youverify',
		years: '2020–2022',
		did: 'Split identity and address verification into gRPC services, which cut response time by more than half and supported 99.9% uptime.',
		game: 'Hold 99.9%',
		hook: 'Forty seconds of traffic. Drop almost nothing.',
		idea: 'When one big application is split into services, each part can grow on its own. Capacity can go exactly where the traffic is, and one busy service no longer slows the others.',
		simplified:
			'Real systems scale automatically and take longer to start. Here, you are the autoscaler.',
		tone: 'indigo',
		privateNote:
			'Company systems. The figures are from my CV, and I can explain how they were reached.'
	},
	{
		slug: 'lottery-board',
		project: 'Lagos State Lottery Board portal',
		org: 'Youverify',
		years: '2020–2022',
		did: 'Built the backend APIs for licensing, administering and monitoring gaming operators and agents.',
		game: 'Find the rigged draw',
		hook: 'Four licensed operators. One machine is crooked.',
		idea: 'A regulator cannot watch every draw. It samples, looks for patterns that chance would not produce, and spends its limited audits where the evidence points.',
		simplified:
			'The operators and the cheating are made up. The real portal handled licences and records, and nothing here refers to a real company.',
		tone: 'coral',
		privateNote: 'Government client work, so there is nothing public to link.'
	},
	{
		slug: 'obiex',
		project: 'Obiex',
		org: 'Afrivelle Technologies',
		years: '2019–2020',
		did: 'Led the backend of a crypto trading platform that processed over $500K in its first month of private beta.',
		game: 'Be the exchange',
		hook: 'Orders are coming in. Match them in the right order.',
		idea: 'An exchange must be fair in a way anyone can check: the best price fills first, and at the same price, whoever came first goes first.',
		simplified:
			'This shows how exchanges match orders in general. It is not Obiex’s own design, and the prices are invented.',
		tone: 'sage',
		privateNote: 'Company code, so there is nothing public to link.'
	},
	{
		slug: 'sportive360',
		project: 'Sportive360',
		org: 'Afrivelle Technologies',
		years: '2019–2020',
		did: 'Built the prediction competition and its leaderboard.',
		game: 'Beat the table',
		hook: 'Five matches, four rivals, one leaderboard.',
		idea: 'Predictions lock before kick-off, results are scored by one simple rule, and the table reorders the moment a score lands. Everyone must see the same order.',
		simplified: 'The teams, rivals and points rule are invented for this page.',
		tone: 'forest',
		privateNote: 'Company code, so there is nothing public to link.'
	},
	{
		slug: 'uptime-monitor',
		project: 'API uptime monitor',
		org: 'Youverify and CWG (internships)',
		years: '2017–2018',
		did: 'Built tooling that watched whether APIs were up.',
		game: 'Tune the alarm',
		hook: 'Too jumpy and nobody sleeps. Too calm and nobody knows.',
		idea: 'Monitoring is a trade-off. A single slow answer means nothing, several in a row mean trouble, and an alarm that cries wolf gets ignored.',
		simplified: 'The day of traffic is generated. Real monitors also check from several places.',
		tone: 'sky',
		privateNote: 'Internship work, so there is nothing public to link.'
	}
];
export const bySlug = (slug: string) => projects.find((p) => p.slug === slug);
