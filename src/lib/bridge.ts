import wasmUrl from './bridge.wasm?url';

type Exports = {
	memory: WebAssembly.Memory;
	start(seed: number): void;
	find_challenger(others: number, bought: number): number;
	publish(section: number): number;
	hashes_ptr(): number;
	lo(): number;
	len(): number;
	step_op(): number;
	step_operand(): number;
	step_before(): number;
	step_claimed(): number;
	step_actual(): number;
	step_accepted(): number;
};

export type Round = { picked: number; published: string[]; own: string[] };
export type LastStep = {
	text: string;
	before: number;
	claimed: number;
	actual: number;
	accepted: boolean;
};
export type Engine = Awaited<ReturnType<typeof loadEngine>>;

const hex = (bytes: Uint8Array) =>
	Array.from({ length: 8 }, (_, i) =>
		Array.from(bytes.slice(i * 4, i * 4 + 2), (b) => b.toString(16).padStart(2, '0')).join('')
	);

export async function loadEngine() {
	const res = await fetch(wasmUrl);
	if (!res.ok) throw new Error(`engine: ${res.status}`);
	const { instance } = await WebAssembly.instantiate(await res.arrayBuffer());
	const x = instance.exports as unknown as Exports;
	return {
		start: (seed: number) => x.start(seed),
		/** Index of the operator who will challenge, or -1. */
		challenger: (bought: boolean[]) =>
			x.find_challenger(
				bought.length,
				bought.reduce((mask, b, i) => mask | (Number(b) << i), 0)
			),
		range: () => ({ lo: x.lo(), len: x.len() }),
		publish(section: number): Round {
			const picked = x.publish(section);
			const view = new Uint8Array(x.memory.buffer, x.hashes_ptr(), 64);
			return { picked, published: hex(view.slice(0, 32)), own: hex(view.slice(32)) };
		},
		lastStep(): LastStep {
			// WebAssembly integers arrive signed; >>> 0 reads them as u32.
			const n = x.step_operand() >>> 0;
			return {
				text: [`add ${n}`, `XOR with ${n}`, `multiply by ${n}`, `rotate left by ${n} bits`][
					x.step_op()
				],
				before: x.step_before() >>> 0,
				claimed: x.step_claimed() >>> 0,
				actual: x.step_actual() >>> 0,
				accepted: x.step_accepted() === 1
			};
		}
	};
}
