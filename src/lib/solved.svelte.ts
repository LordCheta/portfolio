// Which games this visitor has solved. Kept in their browser and sent nowhere.
const KEY = 'solved-games';
let list = $state<string[]>([]);

/** What's saved, or nothing if storage is blocked or unreadable. */
function saved(): string[] {
	try {
		const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
		return Array.isArray(value) ? value.filter((v) => typeof v === 'string') : [];
	} catch {
		return [];
	}
}
function save() {
	try {
		localStorage.setItem(KEY, JSON.stringify(list));
	} catch {
		// Storage can be blocked; the list then lasts until the page closes.
	}
}
export const solved = {
	has: (slug: string) => list.includes(slug),
	get count() {
		return list.length;
	},
	/** Call once in the browser. `known` drops games that no longer exist. */
	restore(known: string[]) {
		const before = saved();
		list = known.filter((s) => before.includes(s) || list.includes(s));
	},
	add(slug: string) {
		// Another tab may have solved something since this one opened.
		list = [...new Set([...list, ...saved(), slug])];
		save();
	},
	clear() {
		list = [];
		save();
	}
};
