// The rules of every game except the bridge (that one is Rust, in engine/).
// Pure functions and seeded randomness only, so the tests can prove each
// game is winnable and the server-rendered page matches the browser's.

export type Rng = () => number;

export function rng(seed: number): Rng {
	let a = (seed * 0x9e3779b1) >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
const int = (r: Rng, min: number, max: number) => min + Math.floor(r() * (max - min + 1));
const pick = <T>(r: Rng, list: readonly T[]) => list[Math.floor(r() * list.length)];
function shuffle<T>(r: Rng, list: readonly T[]): T[] {
	const out = [...list];
	for (let i = out.length - 1; i > 0; i--) {
		const j = int(r, 0, i);
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}

/* Names: commit, wait, reveal */

export const MIN_AGE = 5;
export type NameMove = 'open' | 'bare' | 'secret';
export type NameEnd = 'front-run' | 'guessed' | 'too-early' | 'won';
/** What happens when the player reveals `age` blocks after their move. */
export function revealName(move: NameMove, age: number): NameEnd {
	if (move === 'open') return 'front-run';
	if (move === 'bare') return 'guessed';
	return age < MIN_AGE ? 'too-early' : 'won';
}
export const cleanName = (raw: string) =>
	raw
		.toLowerCase()
		.replace(/[^a-z0-9]/g, '')
		.slice(0, 14);

/* Hardware wallet: does the device show what the page promised? */

export type Tx = { action: string; amount: string; to: string };
export type SignRequest = { page: Tx; device: Tx; trap: null | 'amount' | 'to' | 'action' };
const hex = (r: Rng, n: number) =>
	Array.from({ length: n }, () => '0123456789abcdef'[int(r, 0, 15)]).join('');

export function signRequests(seed: number): SignRequest[] {
	const r = rng(seed);
	const traps = shuffle(r, ['amount', 'to', 'action', null, null, null] as const);
	return traps.map((trap) => {
		const n = int(r, 12, 480);
		const parts = [hex(r, 4), hex(r, 4), hex(r, 4)];
		const page: Tx = {
			action: pick(r, ['Send', 'Stake', 'Vote with']),
			amount: `${n}.00 RIF`,
			to: `0x${parts.join(' ')}`
		};
		const device = { ...page };
		if (trap === 'amount') device.amount = `${n}0.00 RIF`;
		if (trap === 'action') device.action = 'Approve unlimited';
		if (trap === 'to') {
			// Same start and end, different middle: how look-alike addresses work.
			const middle = hex(r, 4);
			parts[1] = middle === parts[1] ? middle.split('').reverse().join('') + '' : middle;
			if (`0x${parts.join(' ')}` === page.to) parts[1] = parts[1] === 'beef' ? 'cafe' : 'beef';
			device.to = `0x${parts.join(' ')}`;
		}
		return { page, device, trap };
	});
}

/* DAO: win a vote with limited hours */

export type Holder = { name: string; votes: number; hours: number };
export type Ballot = { holders: Holder[]; hours: number; against: number; quorum: number };
const HOLDERS = ['Ada', 'Bruno', 'Chidi', 'Dana', 'Emeka', 'Farah', 'Goran', 'Hana'];

export function tally(b: Ballot, chosen: readonly number[]) {
	const votesFor = chosen.reduce((sum, i) => sum + b.holders[i].votes, 0);
	const hours = chosen.reduce((sum, i) => sum + b.holders[i].hours, 0);
	const cast = votesFor + b.against;
	return {
		votesFor,
		hours,
		cast,
		quorate: cast >= b.quorum,
		passed: hours <= b.hours && cast >= b.quorum && votesFor > b.against
	};
}
export function bestBallot(b: Ballot): number[] {
	let best: number[] = [];
	for (let mask = 0; mask < 1 << b.holders.length; mask++) {
		const chosen = b.holders.map((_, i) => i).filter((i) => mask & (1 << i));
		const t = tally(b, chosen);
		if (t.hours <= b.hours && t.votesFor > tally(b, best).votesFor) best = chosen;
	}
	return best;
}
/** Chasing the biggest holders first: the obvious plan, which should fail. */
export function whalesFirst(b: Ballot): number[] {
	const chosen: number[] = [];
	for (const i of b.holders
		.map((_, i) => i)
		.sort((x, y) => b.holders[y].votes - b.holders[x].votes))
		if (tally(b, [...chosen, i]).hours <= b.hours) chosen.push(i);
	return chosen;
}
export function ballot(seed: number): Ballot {
	const r = rng(seed);
	for (;;) {
		const holders = HOLDERS.map((name) => {
			const votes = int(r, 4, 30) * 10;
			return { name, votes, hours: Math.max(1, Math.round(votes / 45 + r() * 3 - 1)) };
		});
		const b: Ballot = { holders, hours: 10, against: int(r, 18, 30) * 10, quorum: 0 };
		const best = tally(b, bestBallot(b)).votesFor;
		const obvious = tally(b, whalesFirst(b)).votesFor;
		if (best - obvious < 30 || obvious <= b.against) continue;
		// Between the obvious plan and the best one, leaving a little room.
		b.quorum = b.against + obvious + Math.ceil((best - obvious) / 20) * 10;
		return b;
	}
}

/* Remittance: build a route that satisfies the current rules */

export type Hop = { name: string; fee: number; minutes: number; checked: boolean; limit: number };
export type Payment = {
	amount: number;
	deadline: number;
	rule: string;
	needsCheck: boolean;
	layers: Hop[][];
};
export const LAYERS = ['Collect in Canada', 'Convert', 'Pay out in Nigeria'];
const HOPS = [
	['Bank debit', 'Card', 'E-transfer'],
	['Stablecoin', 'FX desk', 'Bitcoin'],
	['Bank account', 'Mobile wallet', 'Cash agent']
];

export function route(p: Payment, choice: readonly number[]) {
	const hops = choice.map((c, layer) => p.layers[layer][c]);
	const minutes = hops.reduce((sum, h) => sum + h.minutes, 0);
	const received = hops.reduce((left, h) => left * (1 - h.fee / 100), p.amount);
	const problems: string[] = [];
	if (minutes > p.deadline)
		problems.push(
			`The payment took ${minutes} minutes, but the time limit was ${p.deadline} minutes.`
		);
	const small = hops.find((h) => h.limit < p.amount);
	if (small) problems.push(`${small.name} has a limit of $${small.limit}.`);
	const unchecked = p.needsCheck && hops.find((h) => !h.checked);
	if (unchecked)
		problems.push(`${unchecked.name} does not do an ID check, but this payment must have one.`);
	return { minutes, received, problems };
}
export function bestRoute(p: Payment) {
	let best: { choice: number[]; received: number } | null = null;
	for (let a = 0; a < 3; a++)
		for (let b = 0; b < 3; b++)
			for (let c = 0; c < 3; c++) {
				const got = route(p, [a, b, c]);
				if (!got.problems.length && (!best || got.received > best.received))
					best = { choice: [a, b, c], received: got.received };
			}
	return best;
}
export function payments(seed: number): Payment[] {
	const r = rng(seed);
	const make = (round: number): Payment => {
		for (;;) {
			const p: Payment = {
				amount: [200, 450, 900][round],
				deadline: [90, 60, 75][round],
				needsCheck: round > 0,
				rule: [
					'The payment must arrive before the time limit.',
					'New rule: each partner on the route must do an ID check.',
					'New rule: each partner has a limit. The ID check is also necessary.'
				][round],
				layers: HOPS.map((names) =>
					names.map((name) => {
						const fast = r();
						return {
							name,
							fee: Math.round((0.3 + fast * 2.6 + r() * 0.5) * 10) / 10,
							minutes: Math.max(2, Math.round((1 - fast) * 55 + r() * 8)),
							checked: round === 0 || r() > 0.3,
							limit: round === 2 && r() < 0.35 ? 500 : 2000
						};
					})
				)
			};
			const best = bestRoute(p);
			if (!best) continue;
			// The cheapest partner in each layer must not simply be the answer.
			const cheapest = p.layers.map((l) => l.indexOf([...l].sort((x, y) => x.fee - y.fee)[0]));
			if (route(p, cheapest).problems.length) return p;
		}
	};
	return [0, 1, 2].map(make);
}

/* Identity: which field disagrees with the record? */

export const FIELDS = ['Name', 'Born', 'ID number', 'Address'] as const;
export type Field = (typeof FIELDS)[number];
export type Applicant = {
	claimed: Record<Field, string>;
	record: Record<Field, string>;
	wrong: Field | null;
};
const FIRST = ['Amara', 'Tunde', 'Ngozi', 'Kelechi', 'Zainab', 'Femi', 'Halima', 'Obinna'];
const LAST = ['Okonkwo', 'Adeyemi', 'Balogun', 'Eze', 'Ibrahim', 'Nwosu', 'Lawal', 'Obi'];
const STREETS = ['Palm Grove', 'Harbour Road', 'Market Street', 'Unity Close', 'Station Road'];
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

export function applicants(seed: number): Applicant[] {
	const r = rng(seed);
	const wrongs = shuffle(r, ['Name', 'Born', 'ID number', 'Address', null, null] as const);
	const first = shuffle(r, FIRST);
	const last = shuffle(r, LAST);
	return wrongs.map((wrong, i) => {
		const digits = Array.from({ length: 9 }, () => int(r, 0, 9));
		const at = int(r, 2, 6);
		if (digits[at] === digits[at + 1]) digits[at + 1] = (digits[at + 1] + 1) % 10;
		const id = (d: number[]) => d.join('').replace(/(\d{3})(?=\d)/g, '$1 ');
		const day = int(r, 1, 28);
		const month = int(r, 0, 11);
		const year = int(r, 1962, 2004);
		const house = int(r, 11, 98);
		const street = pick(r, STREETS);
		const record: Record<Field, string> = {
			Name: `${first[i]} ${last[i]}`,
			Born: `${day} ${MONTHS[month]} ${year}`,
			'ID number': id(digits),
			Address: `${house} ${street}`
		};
		const claimed = { ...record };
		if (wrong === 'Name') claimed.Name = `${first[i]} ${last[(i + 1) % last.length]}`;
		if (wrong === 'Born') claimed.Born = `${day} ${MONTHS[month]} ${year + (r() < 0.5 ? 1 : -1)}`;
		if (wrong === 'ID number') {
			const swapped = [...digits];
			[swapped[at], swapped[at + 1]] = [swapped[at + 1], swapped[at]];
			claimed['ID number'] = id(swapped);
		}
		if (wrong === 'Address') claimed.Address = `${house + 1} ${street}`;
		return { claimed, record, wrong };
	});
}

/* Services: move capacity to where the traffic is */

export const SERVICES = ['Gateway', 'Identity', 'Address', 'Reports'];
export const REPLICAS = 12;
export const PER_REPLICA = 10;
export const TICKS = 80;
const WAVE = 16;

/** Requests per tick for each service. One service spikes at a time. */
export function traffic(seed: number): number[][] {
	const r = rng(seed);
	const order: number[] = [];
	while (order.length < TICKS / WAVE) {
		const next = int(r, 0, 3);
		if (next !== order[order.length - 1]) order.push(next);
	}
	return Array.from({ length: TICKS }, (_, t) => {
		const wave = Math.floor(t / WAVE);
		const at = t % WAVE;
		const height = Math.min(1, at / 9, (WAVE - 1 - at) / 4);
		return SERVICES.map((_, s) => {
			const base = 13 + Math.floor(r() * 5);
			return s === order[wave] ? base + Math.round(height * 30) : base;
		});
	});
}
export function serve(load: readonly number[], replicas: readonly number[]) {
	const served = load.map((l, i) => Math.min(l, replicas[i] * PER_REPLICA));
	return {
		served: served.reduce((a, b) => a + b, 0),
		total: load.reduce((a, b) => a + b, 0)
	};
}
export const replicasNeeded = (load: readonly number[]) =>
	load.map((l) => Math.ceil(l / PER_REPLICA));

/* Lottery: find the rigged machine with a limited number of audits */

export const BALLS = 6;
export const AUDITS = 10;
export const DRAWS = 10;
export type Lottery = { rigged: number; ball: number; draw: (machine: number) => number };
export function lottery(seed: number): Lottery {
	const r = rng(seed);
	const rigged = int(r, 0, 3);
	const ball = int(r, 0, BALLS - 1);
	return {
		rigged,
		ball,
		draw: (machine) => (machine === rigged && r() < 0.32 ? ball : int(r, 0, BALLS - 1))
	};
}

/* Exchange: match orders by price, then by time */

export type Order = { id: number; price: number; qty: number };
export type Incoming = { limit: number; qty: number };
/** The resting sell order that must fill next, or null if none is cheap enough. */
export function nextMatch(book: readonly Order[], incoming: Incoming): Order | null {
	if (incoming.qty <= 0) return null;
	let best: Order | null = null;
	for (const o of book)
		if (o.price <= incoming.limit)
			// Ids are handed out in arrival order, so a lower id means earlier.
			if (!best || o.price < best.price || (o.price === best.price && o.id < best.id)) best = o;
	return best;
}
export function fill(book: readonly Order[], incoming: Incoming, id: number) {
	const order = book.find((o) => o.id === id)!;
	const traded = Math.min(order.qty, incoming.qty);
	return {
		traded,
		book: book
			.map((o) => (o.id === id ? { ...o, qty: o.qty - traded } : o))
			.filter((o) => o.qty > 0),
		incoming: { ...incoming, qty: incoming.qty - traded }
	};
}
export function exchange(seed: number): { book: Order[]; incoming: Incoming[] } {
	const r = rng(seed);
	const prices = shuffle(r, [101, 101, 102, 102, 103, 103, 104, 105]);
	return {
		book: prices.map((price, i) => ({ id: i + 1, price, qty: int(r, 1, 5) })),
		incoming: [
			{ limit: 101, qty: int(r, 2, 4) },
			{ limit: 102, qty: int(r, 5, 8) },
			{ limit: 103, qty: int(r, 14, 18) },
			{ limit: 105, qty: int(r, 4, 7) }
		]
	};
}

/* Predictions: exact score 3 points, right result 1 */

export type Team = { name: string; attack: number; defence: number };
export type Score = [number, number];
export type Fixture = { home: Team; away: Team; result: Score; rivals: Score[] };
export const RIVALS = ['Nkem', 'Sola', 'Marta', 'Jules'];
const TEAMS = [
	'Harbour City',
	'Northgate',
	'Red Hill',
	'Riverside',
	'Old Mill',
	'Kingsport',
	'Eastfield',
	'Lakeside',
	'Ironbridge',
	'Sandown'
];
export function points([a, b]: Score, [x, y]: Score) {
	if (a === x && b === y) return 3;
	return Math.sign(a - b) === Math.sign(x - y) ? 1 : 0;
}
function goals(r: Rng, attack: number, defence: number) {
	const mean = Math.max(0.2, 1.3 + (attack - defence) * 0.5);
	let k = 0;
	for (let p = r(), floor = Math.exp(-mean); p > floor && k < 6; k++) p *= r();
	return k;
}
export function fixtures(seed: number): Fixture[] {
	const r = rng(seed);
	const teams = shuffle(r, TEAMS).map((name) => ({
		name,
		attack: int(r, 1, 5),
		defence: int(r, 1, 5)
	}));
	return Array.from({ length: 5 }, (_, i) => {
		const home = teams[i * 2];
		const away = teams[i * 2 + 1];
		const play = (): Score => [
			goals(r, home.attack, away.defence),
			goals(r, away.attack, home.defence)
		];
		return { home, away, result: play(), rivals: RIVALS.map(play) };
	});
}

/* Uptime: tune an alert that catches outages and ignores blips */

export const CHECKS = 96;
export type Day = { latency: number[]; outages: { from: number; to: number }[] };
export function day(seed: number): Day {
	const r = rng(seed);
	const latency = Array.from({ length: CHECKS }, () => int(r, 120, 520));
	// Two outages (no answer at all) and one crawl (answers, but far too slowly).
	const outages = [int(r, 10, 20), int(r, 40, 50), int(r, 72, 82)].map((from) => ({
		from,
		to: from + int(r, 5, 9)
	}));
	const crawl = int(r, 0, 2);
	outages.forEach((o, i) => {
		for (let t = o.from; t <= o.to; t++) latency[t] = i === crawl ? int(r, 1350, 1700) : 3000;
	});
	// Blips: one slow answer on its own. Annoying, but nobody should be woken.
	for (let n = 0; n < 7;) {
		const t = int(r, 1, CHECKS - 2);
		const quiet = [t - 2, t - 1, t, t + 1, t + 2].every((i) => (latency[i] ?? 0) < 600);
		if (quiet) {
			latency[t] = int(r, 900, 2400);
			n++;
		} else if (r() < 0.02) n++;
	}
	return { latency, outages };
}
/** Alert once `misses` checks in a row are slower than `timeout`. */
export function alerts(d: Day, timeout: number, misses: number) {
	const fired: number[] = [];
	const ringing: boolean[] = [];
	let run = 0;
	d.latency.forEach((ms, t) => {
		run = ms > timeout ? run + 1 : 0;
		if (run === misses) fired.push(t);
		ringing[t] = run >= misses;
	});
	// An alarm that was already ringing when the trouble started still counts.
	const caught = d.outages.map((o) => {
		const t = ringing.indexOf(true, o.from);
		return t >= 0 && t <= o.to ? t : undefined;
	});
	return {
		fired,
		caught: caught.filter((t) => t !== undefined).length,
		falseAlarms: fired.filter((t) => !d.outages.some((o) => t >= o.from && t <= o.to)).length,
		delay: Math.max(0, ...caught.map((t, i) => (t === undefined ? 0 : t - d.outages[i].from + 1)))
	};
}
