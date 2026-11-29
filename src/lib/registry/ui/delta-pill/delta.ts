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
const formatters = new Map<string, Intl.NumberFormat>();

/** A figure as text. Null or not finite reads as a dash. `sign` prefixes a plus on a rise. */
export function formatValue(
	format: DeltaFormat,
	value: number | null | undefined,
	options: DeltaFormatOptions & { sign?: boolean } = {}
): string {
	if (value == null || !Number.isFinite(value)) return DASH;
	const decimals = options.decimals ?? (format === 'percent' ? 1 : 0);
	const currency = format === 'currency' ? (options.currency ?? 'USD') : undefined;
	// One formatter per distinct setting: building one is the slow part, and a grid asks per cell.
	const key = `${format}|${decimals}|${currency}|${!!options.compact}|${!!options.sign}`;
	let formatter = formatters.get(key);
	if (!formatter) {
		formatter = new Intl.NumberFormat('en-US', {
			style: format === 'number' ? 'decimal' : format,
			currency,
			notation: options.compact ? 'compact' : 'standard',
			minimumFractionDigits: decimals,
			maximumFractionDigits: decimals,
			signDisplay: options.sign ? 'exceptZero' : 'auto'
		});
		formatters.set(key, formatter);
	}
	return formatter.format(value);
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
	/** The other reading, for a hover: the gap beside a %, the % beside a gap. Null for a rate, or when there is no ratio. */
	alt: string | null;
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
	if (value == null || prior == null || !Number.isFinite(value) || !Number.isFinite(prior))
		return null;
	const relative = change === 'relative';
	if (relative && prior === 0) return null;
	const gap = value - prior;
	const up = gap > 0;
	const rate = format === 'percent';
	const pct = prior === 0 ? null : formatValue('percent', gap / Math.abs(prior), { sign: true });
	const amount = formatValue(format, gap, { ...formatOptions, sign: true });
	const withUnit = unit ? `${amount} ${unit}` : amount;
	const text = rate ? points(gap) : relative ? pct! : withUnit;
	// Flat: under 0.1% of the prior, or an absolute gap that rounds to nothing at the decimals shown.
	// The amount, not the text: a unit such as m2 has a digit of its own.
	const flat = relative ? Math.abs(gap / prior) < 0.001 : !/[1-9]/.test(rate ? text : amount);
	return {
		text,
		alt: rate ? null : relative ? withUnit : pct,
		tone: flat ? 'flat' : up === !lowerIsBetter ? 'good' : 'bad',
		dir: flat ? 'flat' : up ? 'up' : 'down'
	};
}
