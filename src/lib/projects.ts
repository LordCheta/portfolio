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
		did: 'I was one of the engineers who built the Union Bridge client. Each operator runs this Rust software. It monitors Bitcoin and Rootstock, sends proofs between them, and controls BitVMX.',
		game: 'Dispute a false claim',
		hook: 'You are an operator of the bridge. Try to steal from it.',
		idea: 'Bitcoin cannot run a large program, but it can examine one instruction. Thus, the two sides divide the program again and again until only one instruction remains. The bridge is safe if one operator is honest.',
		simplified:
			'The hash chain and the search are real, and they run in Rust. The program is a small example, and the amounts are not real. The real protocol also has time locks, pre-signed transactions and proof-of-work checks. The client is experimental software. Do not use it for real funds.',
		links: [
			{
				url: 'https://rootstock.io/blog/union-a-trust-minimized-bridge-for-bitcoin/',
				text: 'The Rootstock introduction to Union'
			},
			{ url: 'https://arxiv.org/abs/2501.07435', text: 'The Union research paper' },
			{
				url: 'https://github.com/rsksmart/union-bridge-client/blob/HEAD/docs/e2e/flows.md',
				text: 'The procedures of the client'
			}
		],
		repos: ['rsksmart/union-bridge-client'],
		prs: [
			{
				repo: 'rsksmart/union-bridge-client',
				n: 244,
				what: 'Corrected a Tokio runtime panic that hid the real startup error'
			},
			{
				repo: 'rsksmart/union-bridge-client',
				n: 214,
				what: 'Improved the retries for transactions that use all their gas, and added tests'
			},
			{
				repo: 'rsksmart/union-bridge-client',
				n: 224,
				what: 'Added a check of the contracts before the services start'
			},
			{ repo: 'rsksmart/union-bridge-client', n: 322, what: 'Added support for ten operators' }
		]
	},
	{
		slug: 'name-service',
		project: 'Rootstock Name Service',
		org: 'RootstockLabs',
		years: '2022–2025',
		did: 'I modernized the name protocol and its manager app. I also updated the contracts and the frontend to agree with it.',
		game: 'Register a name',
		hook: 'A bot monitors the network. Register your name before the bot does.',
		idea: 'All people can see a blockchain transaction before it is final. The commit–reveal method hides your selection. First, you publish a hash of the name and a secret. You wait. Then you show the name and the secret.',
		simplified:
			'In this game, a block takes one second, the wait is five blocks, and the hash is SHA-256. The real service uses a different hash and a different wait time.',
		repos: ['rsksmart/rns-manager-react', 'rsksmart/rns-partner-registrar', 'rsksmart/rns-sdk'],
		prs: [
			{
				repo: 'rsksmart/rns-partner-registrar',
				n: 27,
				what: 'Added a check that shows if a name is ready to reveal'
			},
			{ repo: 'rsksmart/rns-partner-registrar', n: 30, what: 'Made the commit step conditional' },
			{
				repo: 'rsksmart/rns-manager-react',
				n: 479,
				what: 'Made domain purchase a one-step procedure'
			},
			{ repo: 'rsksmart/rns-manager-react', n: 507, what: 'Moved domain purchase to the SDK' }
		]
	},
	{
		slug: 'hardware-wallet',
		project: 'Hardware-wallet SDK',
		org: 'RootstockLabs',
		years: '2022–2026',
		did: 'I built and maintained TypeScript SDKs. One of them is the hardware-wallet integration that the Collective DAO apps use.',
		game: 'Examine the transaction',
		hook: 'An attacker controls the website. The attacker does not control your wallet.',
		idea: 'A hardware wallet shows the real transaction on its own screen. If an attacker changes the web page, only this small screen shows the correct data.',
		simplified:
			'The requests, addresses and amounts are not real. Real devices show more data, on more than one screen.',
		prs: [
			{
				repo: 'RootstockCollective/dao-frontend',
				n: 1024,
				what: 'Added Ledger support to the DAO app'
			},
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
		did: 'I delivered the React app that people use to stake, propose and vote. I also did work on the related contracts and SDKs.',
		game: 'Pass a proposal',
		hook: 'You have ten hours and eight holders. Get sufficient votes for one proposal.',
		idea: 'A proposal must get more votes for it than against it. It must also get a minimum total number of votes. The largest holders are not always the best holders to contact first.',
		simplified:
			'The holders and the numbers are not real. Real votes also include delegation and set voting periods.',
		repos: [
			'RootstockCollective/dao-frontend',
			'RootstockCollective/dao-contracts',
			'RootstockCollective/dao-backend-services'
		],
		prs: [
			{ repo: 'RootstockCollective/dao-frontend', n: 671, what: 'Added a new voting window' },
			{ repo: 'RootstockCollective/dao-frontend', n: 929, what: 'Upgraded the app to React 19' },
			{
				repo: 'RootstockCollective/dao-frontend',
				n: 435,
				what: 'Corrected a rounding error that stopped users who staked 100%'
			},
			{
				repo: 'RootstockCollective/dao-contracts',
				n: 103,
				what: 'Added an NFT contract for early builders'
			}
		]
	},
	{
		slug: 'remittance',
		project: 'Cross-border remittance MVP',
		org: 'RootstockLabs',
		years: '2022–2026',
		did: 'I designed the MVP on AWS Serverless and Nest.js. Its message layer stayed modular when the rules changed.',
		game: 'Send a payment',
		hook: 'Send money from Toronto to Lagos. The rules change for each payment.',
		idea: 'Compliance rules and partners change frequently. If you can replace each partner and the payment message stays the same, a new rule needs only a new route. It does not need new software.',
		simplified:
			'The partners, fees, times and limits are not real. This is not the original product.',
		privateNote:
			'This work is private, so there is no public code. You can ask me about the design.'
	},
	{
		slug: 'identity',
		project: 'Youverify Core API',
		org: 'Youverify',
		years: '2020–2022',
		did: 'I led the development and maintenance of an API. It did more than 10,000 identity and address checks each month.',
		game: 'Compare the records',
		hook: 'You have six applicants and their records. Find the data that does not agree.',
		idea: 'Verification compares the data from a person with the data in a trusted record. Small differences are the most difficult to find. Examples are two digits in the wrong order, or the number of the adjacent house.',
		simplified:
			'The people are not real. In the real service, software did this work through an API.',
		privateNote:
			'This code belongs to the company, so there is no public link. I can explain the architecture.'
	},
	{
		slug: 'microservices',
		project: 'Verification microservices',
		org: 'Youverify',
		years: '2020–2022',
		did: 'I divided identity and address verification into gRPC services. This decreased the response time by more than half and supported 99.9% uptime.',
		game: 'Balance the load',
		hook: 'Traffic continues for forty seconds. Keep the number of lost requests to a minimum.',
		idea: 'When you divide one large application into services, you can scale each part independently. You can add capacity only where the traffic is high. One busy service then has no effect on the other services.',
		simplified:
			'Real systems scale automatically and start more slowly. In this game, you do the work of the autoscaler.',
		privateNote:
			'These systems belong to the company. The figures are from my CV. I can explain how we got them.'
	},
	{
		slug: 'lottery-board',
		project: 'Lagos State Lottery Board portal',
		org: 'Youverify',
		years: '2020–2022',
		did: 'I built the backend APIs that the board used to license, manage and monitor gaming operators and agents.',
		game: 'Find the unfair machine',
		hook: 'Four operators have a license. One of their machines is not fair.',
		idea: 'A regulator cannot examine all draws. It takes samples and looks for patterns that chance does not usually cause. Then it uses its small number of audits where the data shows a problem.',
		simplified:
			'The operators and the unfair machine are not real. The real portal controlled licenses and records. This game does not refer to a real company.',
		privateNote: 'I did this work for a government client, so there is no public link.'
	},
	{
		slug: 'obiex',
		project: 'Obiex',
		org: 'Afrivelle Technologies',
		years: '2019–2020',
		did: 'I led the backend work for a crypto trading platform. It processed more than $500K in the first month of its private beta.',
		game: 'Match the orders',
		hook: 'Buyers send orders. Match them with the sellers in the correct sequence.',
		idea: 'An exchange must be fair, and all people must be able to verify this. The best price goes first. If two prices are the same, the earlier order goes first.',
		simplified:
			'This game shows how exchanges usually match orders. It is not the design of Obiex, and the prices are not real.',
		privateNote: 'This code belongs to the company, so there is no public link.'
	},
	{
		slug: 'sportive360',
		project: 'Sportive360',
		org: 'Afrivelle Technologies',
		years: '2019–2020',
		did: 'I built the prediction competition and its leaderboard.',
		game: 'Predict the scores',
		hook: 'There are five matches and four rivals. Finish at the top of the table.',
		idea: 'Users cannot change their predictions after a match starts. One simple rule gives the points. The table changes immediately after each result, and all users must see the same sequence.',
		simplified: 'The teams, the rivals and the points rule are only for this game.',
		privateNote: 'This code belongs to the company, so there is no public link.'
	},
	{
		slug: 'uptime-monitor',
		project: 'API uptime monitor',
		org: 'Youverify and CWG (internships)',
		years: '2017–2018',
		did: 'I built tools that monitored the availability of APIs.',
		game: 'Set the alarm',
		hook: 'If the limit is too low, there are false alarms. If it is too high, you do not find the problem.',
		idea: 'One slow response is not important. Many slow responses in sequence show a problem. People ignore an alarm that is frequently false.',
		simplified:
			'The software makes the traffic data for this game. Real monitors also send checks from more than one location.',
		privateNote: 'I did this work during internships, so there is no public link.'
	}
];
export const bySlug = (slug: string) => projects.find((p) => p.slug === slug);
