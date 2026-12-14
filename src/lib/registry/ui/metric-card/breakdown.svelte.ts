import { createContext } from 'svelte';
import {
	type DeltaFormat,
	type DeltaFormatOptions,
	formatValue
} from '$lib/registry/ui/delta-pill/index.js';
import { shadeOf } from '$lib/registry/ui/meter/index.js';

export type MetricCardLine = {
	/** Names the line. Also its key, so each must be unique. */
	label: string;
	value: number;
};

export const totalOf = (lines: MetricCardLine[]) => lines.reduce((sum, l) => sum + l.value, 0);

/** A line's part of the whole, as "24.5%". Null when the lines add up to nothing. */
export function shareOf(line: MetricCardLine, lines: MetricCardLine[]) {
	const total = totalOf(lines);
	return total === 0 ? null : formatValue('percent', line.value / total);
}

type Source = {
	readonly lines: MetricCardLine[];
	readonly format: DeltaFormat;
	readonly formatOptions?: DeltaFormatOptions;
	selected: string | null;
};

/** What the parts inside `Breakdown` share. Also passed to its `children`, for parts of your own. */
export class BreakdownState {
	#source: Source;
	/** The label of the line under the pointer, in any part. */
	hovered = $state<string | null>(null);

	constructor(source: Source) {
		this.#source = source;
	}

	get lines() {
		return this.#source.lines;
	}

	/** The label of the selected line. */
	get selected() {
		return this.#source.selected;
	}

	/** The line to pick out: the hovered one, or else the selected one. Null when neither is in `lines`. */
	readonly lit = $derived(
		[this.hovered, this.selected].find((label) => this.lines.some((l) => l.label === label)) ?? null
	);

	/** Selects a line, or clears it when it is already selected. Null clears. */
	toggle = (line: MetricCardLine | null) => {
		this.#source.selected = !line || this.selected === line.label ? null : line.label;
	};

	/** A figure in the breakdown's format. */
	format = (value: number) => formatValue(this.#source.format, value, this.#source.formatOptions);

	/** A line's % of the total. */
	share = (line: MetricCardLine) => shareOf(line, this.lines);

	/** A line's place in the bar, from 0. */
	step = (line: MetricCardLine) => this.lines.findIndex((l) => l.label === line.label);

	/** How strong a line's colour is: the first is full, each next one paler. */
	opacity = (line: MetricCardLine) => shadeOf(this.step(line));

	/** Spread on a line's element, such as a `Table.Row`, to link its hover to the other parts. */
	row = (line: MetricCardLine) => ({
		'data-state': this.lit === line.label ? 'selected' : undefined,
		onpointerenter: () => {
			this.hovered = line.label;
		},
		onpointerleave: () => {
			this.hovered = null;
		}
	});
}

/** Throws when called outside `Breakdown`. */
export const [useBreakdown, setBreakdown] = createContext<BreakdownState>();
