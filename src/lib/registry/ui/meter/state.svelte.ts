import { createContext } from 'svelte';
import type { MeterTone } from './meter.svelte';

export type MeterPart = {
	/** Names the part. Also its key, so each must be unique. */
	label: string;
	value: number;
	/** A colour of its own. Unset takes the meter's tone, a step paler than the part before. */
	tone?: MeterTone;
};

type Source = {
	readonly parts: MeterPart[];
	readonly total?: number;
	readonly unit?: string;
	readonly format: (value: number) => string;
	readonly freeLabel: string;
	active: string | null;
};

const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });

// Decimal parts can miss their total by a rounding error (0.1 + 0.2 > 0.3). Under this share of the
// total, a difference is not a real one.
const SLACK = 1e-9;

/** What the parts inside `Meter.Root` share. Also passed to its `children`, for parts of your own. */
export class MeterState {
	#source: Source;
	readonly labelId: string;

	constructor(source: Source, id: string) {
		this.#source = source;
		this.labelId = `${id}-label`;
	}

	get parts() {
		return this.#source.parts;
	}

	get freeLabel() {
		return this.#source.freeLabel;
	}

	/** The part being pointed at, or picked with the arrow keys. Null when the label matches none. */
	readonly part = $derived.by(
		() => this.parts.find((p) => p.label === this.#source.active) ?? null
	);

	/** The label of that part. */
	get active() {
		return this.part?.label ?? null;
	}

	set active(label) {
		this.#source.active = label;
	}

	/** The sum of the parts. */
	readonly used = $derived(this.parts.reduce((sum, p) => sum + Math.max(0, p.value), 0));

	/** The whole bar: the `total` given, or the sum of the parts. */
	// `.by`, because TypeScript lets a field read `#source` only from inside a function.
	readonly total = $derived.by(() => this.#source.total || this.used);

	/** What is left of the total. Never below zero. */
	readonly free = $derived(
		this.total - this.used > this.total * SLACK ? this.total - this.used : 0
	);

	/** True when the parts add up to more than the total. */
	readonly over = $derived(this.used - this.total > this.total * SLACK);

	/** A value with the meter's unit, as "58 GB". */
	amount = (value: number) => {
		const text = this.#source.format(value);
		return this.#source.unit ? `${text} ${this.#source.unit}` : text;
	};

	/** A value as a % of the total. */
	share = (value: number) => (this.total === 0 ? null : percent.format(value / this.total));

	/** A part's value and share, as "58 GB · 22.7%". */
	figures = (part: MeterPart) =>
		[this.amount(part.value), this.share(part.value)].filter(Boolean).join(' · ');

	/** One part in words, or with none active, how much is used. */
	readonly readout = $derived.by(() => {
		if (this.part) return `${this.part.label} · ${this.figures(this.part)}`;
		if (!this.#source.total) return this.amount(this.used);
		return `${this.#source.format(this.used)} / ${this.amount(this.total)}`;
	});

	/** Spread on an element that stands for a part, to link its hover to the rest of the meter. */
	hover = (part: MeterPart) => ({
		onpointerenter: () => {
			this.active = part.label;
		},
		onpointerleave: () => {
			this.active = null;
		}
	});
}

/** Throws when called outside `Meter.Root`. */
export const [useMeter, setMeter] = createContext<MeterState>();
