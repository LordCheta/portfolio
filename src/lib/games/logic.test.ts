import { describe, expect, it } from 'vitest';
import * as g from './logic';

const seeds = Array.from({ length: 150 }, (_, i) => i + 1);

describe('names', () => {
	it('only a secret commitment that has aged wins', () => {
		expect(g.revealName('open', 99)).toBe('front-run');
		expect(g.revealName('bare', 99)).toBe('guessed');
		expect(g.revealName('secret', g.MIN_AGE - 1)).toBe('too-early');
		expect(g.revealName('secret', g.MIN_AGE)).toBe('won');
	});
	it('cleans typed names', () => expect(g.cleanName('  Che-ta! 9')).toBe('cheta9'));
});

describe('hardware wallet', () => {
	it('shows a difference exactly when there is a trap', () => {
		for (const s of seeds) {
			const list = g.signRequests(s);
			expect(list.filter((q) => q.trap)).toHaveLength(3);
			for (const q of list)
				for (const k of ['action', 'amount', 'to'] as const)
					expect(q.page[k] !== q.device[k]).toBe(q.trap === k);
		}
	});
});

describe('dao', () => {
	it('can be won, but not by chasing the biggest holders', () => {
		for (const s of seeds) {
			const b = g.ballot(s);
			expect(g.tally(b, g.bestBallot(b)).passed).toBe(true);
			expect(g.tally(b, g.whalesFirst(b)).passed).toBe(false);
		}
	});
});

describe('remittance', () => {
	it('always has a valid route, and the cheapest partners are not it', () => {
		for (const s of seeds)
			for (const p of g.payments(s)) {
				const best = g.bestRoute(p)!;
				expect(g.route(p, best.choice).problems).toEqual([]);
				expect(best.received).toBeLessThan(p.amount);
			}
	});
});

describe('identity', () => {
	it('differs in exactly the field marked wrong', () => {
		for (const s of seeds)
			for (const a of g.applicants(s))
				for (const f of g.FIELDS) expect(a.claimed[f] !== a.record[f]).toBe(a.wrong === f);
	});
});

describe('services', () => {
	it('never needs more replicas than the player has', () => {
		for (const s of seeds)
			for (const load of g.traffic(s)) {
				const need = g.replicasNeeded(load);
				expect(need.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(g.REPLICAS);
				const { served, total } = g.serve(load, need);
				expect(served).toBe(total);
			}
	});
	it('can be won at two clicks a second', () => {
		for (const s of seeds) {
			const plan = g.traffic(s);
			const copies = [3, 3, 3, 3];
			let served = 0;
			let total = 0;
			plan.forEach((load, t) => {
				const r = g.serve(load, copies);
				served += r.served;
				total += r.total;
				// One click per half-second tick, looking as far ahead as "Rising" does.
				const soon = g.replicasNeeded(plan[Math.min(t + 5, g.TICKS - 1)]);
				const now = g.replicasNeeded(load);
				const want = soon.map((n, i) => Math.max(n, now[i], 2));
				const short = want.findIndex((n, i) => copies[i] < n);
				if (short < 0) return;
				if (copies.reduce((a, b) => a + b, 0) < g.REPLICAS) copies[short]++;
				else {
					const extra = want.findIndex((n, i) => copies[i] > n);
					if (extra >= 0) copies[extra]--;
				}
			});
			expect(served / total).toBeGreaterThanOrEqual(0.999);
		}
	});
	it('punishes leaving capacity where it started', () => {
		for (const s of seeds) {
			const sum = g.traffic(s).map((l) => g.serve(l, [3, 3, 3, 3]));
			const rate = sum.reduce((a, x) => a + x.served, 0) / sum.reduce((a, x) => a + x.total, 0);
			expect(rate).toBeLessThan(0.95);
		}
	});
});

describe('lottery', () => {
	it('an even spread of audits usually finds the rigged machine', () => {
		let found = 0;
		const games = 2000;
		for (let s = 1; s <= games; s++) {
			const l = g.lottery(s);
			const peak = [0, 1, 2, 3].map((m) => {
				const seen = Array(g.BALLS).fill(0);
				for (let i = 0; i < 25; i++) seen[l.draw(m)]++;
				return Math.max(...seen);
			});
			if (peak.indexOf(Math.max(...peak)) === l.rigged) found++;
		}
		// Better than guessing (25%) by a wide margin, but not a certainty.
		expect(found / games).toBeGreaterThan(0.65);
		expect(found / games).toBeLessThan(0.98);
	});
});

describe('exchange', () => {
	it('fills the cheapest order first, then the earliest', () => {
		const book = [
			{ id: 1, price: 102, qty: 1 },
			{ id: 2, price: 101, qty: 1 },
			{ id: 3, price: 101, qty: 1 }
		];
		expect(g.nextMatch(book, { limit: 102, qty: 3 })?.id).toBe(2);
		expect(g.nextMatch(book, { limit: 100, qty: 3 })).toBeNull();
		expect(g.nextMatch(book, { limit: 102, qty: 0 })).toBeNull();
	});
	it('never loses or invents quantity', () => {
		for (const s of seeds) {
			let { book, incoming } = g.exchange(s);
			const sum = () => book.reduce((a, o) => a + o.qty, 0);
			const start = sum();
			let traded = 0;
			for (let order of incoming)
				for (let m = g.nextMatch(book, order); m; m = g.nextMatch(book, order)) {
					const f = g.fill(book, order, m.id);
					traded += f.traded;
					book = f.book;
					order = f.incoming;
				}
			expect(sum() + traded).toBe(start);
		}
	});
});

describe('predictions', () => {
	it('scores exact, right result and wrong', () => {
		expect(g.points([2, 1], [2, 1])).toBe(3);
		expect(g.points([1, 0], [3, 1])).toBe(1);
		expect(g.points([1, 1], [0, 0])).toBe(1);
		expect(g.points([0, 1], [1, 0])).toBe(0);
	});
	it('uses ten different teams', () => {
		for (const s of seeds)
			expect(new Set(g.fixtures(s).flatMap((f) => [f.home.name, f.away.name])).size).toBe(10);
	});
});

describe('uptime', () => {
	it('has a perfect setting every day, and careless ones fail', () => {
		for (const s of seeds) {
			const d = g.day(s);
			expect(g.alerts(d, 1200, 2)).toMatchObject({ caught: 3, falseAlarms: 0, delay: 2 });
			expect(g.alerts(d, 800, 1).falseAlarms).toBeGreaterThan(0);
			expect(g.alerts(d, 2000, 2).caught).toBe(2);
			// Set far too low, it rings all day: every outage is "caught", and useless.
			expect(g.alerts(d, 100, 1)).toMatchObject({ caught: 3, falseAlarms: 1 });
		}
	});
});
