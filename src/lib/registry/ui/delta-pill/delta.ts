export type DeltaFormat = 'number' | 'currency' | 'percent';

export type DeltaFormatOptions = {
	/** Fraction digits. Defaults: number 0, currency 0, percent 1. */
	decimals?: number;
	/** ISO 4217 code for `currency`. Default USD. */
	currency?: string;
	/** Compact notation: 27.7M instead of 27,700,000. */
	compact?: boolean;
};

const DASH = '—';

/** A figure as text. Null or not finite reads as a dash. `sign` prefixes a plus on a rise. */
export function formatValue(
	format: DeltaFormat,
	value: number | null | undefined,
	options: DeltaFormatOptions & { sign?: boolean } = {}
): string {
	if (value == null || !Number.isFinite(value)) return DASH;
	const decimals = options.decimals ?? (format === 'percent' ? 1 : 0);
	return new Intl.NumberFormat('en-US', {
		style: format === 'number' ? 'decimal' : format,
		currency: format === 'currency' ? (options.currency ?? 'USD') : undefined,
		notation: options.compact ? 'compact' : 'standard',
		minimumFractionDigits: decimals,
		maximumFractionDigits: decimals,
		signDisplay: options.sign ? 'exceptZero' : 'auto'
	}).format(value);
}

/**
 * The change between a value and its prior. Null when either side is missing or not finite, or
 * the prior is zero (no honest ratio).
 */
export function deltaOf(value: number | null | undefined, prior: number | null | undefined) {
	if (
		value == null ||
		prior == null ||
		!Number.isFinite(value) ||
		!Number.isFinite(prior) ||
		prior === 0
	)
		return null;
	const pct = (value - prior) / Math.abs(prior);
	return { pct, gap: value - prior, up: value > prior, flat: Math.abs(pct) < 0.001 };
}

export type Pill = {
	text: string;
	tone: 'good' | 'bad' | 'flat';
	dir: 'up' | 'down' | 'flat';
};

/** How a change reads: against the prior figure ("+23.2%"), or as the gap itself ("+0.5 kW"). */
export type DeltaChange = 'relative' | 'absolute';

export type PillOptions = {
	change?: DeltaChange;
	/** Follows an absolute change, such as `kW`. */
	unit?: string;
	/** Formats an absolute change. Set `decimals` for a gap smaller than 1. */
	formatOptions?: DeltaFormatOptions;
};

const points = (gap: number) => `${gap > 0 ? '+' : ''}${(gap * 100).toFixed(1)} pts`;

/**
 * What the change pill shows. A rate's change is its move in points (15.6% to 10.3% is
 * "-5.3 pts"), never the relative change of the rate, which reads as a wild swing. Currency and
 * counts read as a relative %, or with `change: 'absolute'` as the gap in the figure's own
 * format and unit ("+0.5 kW", "+$1,200"), which needs no ratio and so works from a prior of zero.
 */
export function pillOf(
	value: number | null | undefined,
	prior: number | null | undefined,
	format: DeltaFormat = 'number',
	lowerIsBetter = false,
	{ change = 'relative', unit, formatOptions }: PillOptions = {}
): Pill | null {
	let text: string;
	let up: boolean;
	let flat: boolean;
	if (change === 'absolute') {
		if (value == null || prior == null || !Number.isFinite(value) || !Number.isFinite(prior))
			return null;
		const gap = value - prior;
		const shown =
			format === 'percent'
				? points(gap)
				: formatValue(format, gap, { ...formatOptions, sign: true });
		text = unit && format !== 'percent' ? `${shown} ${unit}` : shown;
		up = gap > 0;
		// Flat when the gap rounds to nothing at the decimals shown.
		flat = !/[1-9]/.test(shown);
	} else {
		const d = deltaOf(value, prior);
		if (!d) return null;
		text = format === 'percent' ? points(d.gap) : formatValue('percent', d.pct, { sign: true });
		up = d.up;
		flat = d.flat;
	}
	return {
		text,
		tone: flat ? 'flat' : up === !lowerIsBetter ? 'good' : 'bad',
		dir: flat ? 'flat' : up ? 'up' : 'down'
	};
}
