import type { PeriodTrackPeriod, PeriodTrackSegment } from '$lib/registry/ui/period-track/index.js';
import type { StatusBadgeTone } from '$lib/registry/ui/status-badge/index.js';
import type {
	Invoice,
	InvoiceBoardData,
	InvoiceColumn,
	InvoiceGroup,
	InvoiceGroupBy,
	InvoiceOutlook,
	InvoiceRange,
	InvoiceScope,
	InvoiceTone,
	IsoDate
} from './types.js';

const DAY = 86_400_000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Whole days since 1970-01-01. A `YYYY-MM-DD` string is read with no time zone; a `Date` is read
 * as its local calendar day.
 */
export function dayNumber(date: IsoDate | Date): number {
	if (date instanceof Date)
		return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY;
	const [y, m, d] = date.split('-').map(Number);
	return Date.UTC(y, m - 1, d) / DAY;
}

/** "Jul 20". */
export function shortDate(date: IsoDate) {
	const d = new Date(dayNumber(date) * DAY);
	return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

const moneyFormats = new Map<string, Intl.NumberFormat>();

export function formatMoney(amount: number, currency: string) {
	let format = moneyFormats.get(currency);
	if (!format) {
		format = new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency,
			maximumFractionDigits: 0
		});
		moneyFormats.set(currency, format);
	}
	return format.format(amount);
}

/**
 * The checkbox column, head and body. The table gives a cell that holds a checkbox no right
 * padding, with a selector that outranks a plain `px-3`, so the right side is set the same way.
 */
export const CHECK_CELL = 'w-11 px-3 [&:has([role=checkbox])]:pr-3';

/** Solid fill per tone, for group dots and timeline markers. */
export const TONE_FILL: Record<InvoiceTone, string> = {
	neutral: 'bg-muted-foreground',
	red: 'bg-red-600 dark:bg-red-400',
	amber: 'bg-amber-600 dark:bg-amber-400',
	violet: 'bg-violet-600 dark:bg-violet-400',
	emerald: 'bg-emerald-600 dark:bg-emerald-400',
	sky: 'bg-sky-600 dark:bg-sky-400'
};

/** The balance in the reporting currency. */
export const reportingBalance = (invoice: Invoice) => invoice.balance * (invoice.rate ?? 1);

export type InvoiceStatus = {
	kind: 'disputed' | 'overdue' | 'open';
	tone: StatusBadgeTone;
	label: string;
};

/** Late from the day after the due date; 30 days late or more is critical. */
export function invoiceStatus(invoice: Invoice, today: number): InvoiceStatus {
	if (invoice.disputed) return { kind: 'disputed', tone: 'hold', label: 'Disputed' };
	const days = today - dayNumber(invoice.due);
	if (days > 0)
		return { kind: 'overdue', tone: days >= 30 ? 'crit' : 'warn', label: `${days}d late` };
	if (days === 0) return { kind: 'open', tone: 'idle', label: 'Due today' };
	return { kind: 'open', tone: 'idle', label: `Due in ${-days}d` };
}

export const OUTLOOKS: Record<
	InvoiceOutlook,
	{ label: string; tone: StatusBadgeTone; marker: InvoiceTone }
> = {
	'at-risk': { label: 'At risk', tone: 'crit', marker: 'red' },
	'likely-late': { label: 'Likely late', tone: 'crit', marker: 'red' },
	'might-slip': { label: 'Might slip', tone: 'warn', marker: 'amber' },
	promised: { label: 'Promised', tone: 'ok', marker: 'emerald' },
	'on-track': { label: 'On track', tone: 'ok', marker: 'emerald' },
	'on-hold': { label: 'Until settled', tone: 'hold', marker: 'violet' }
};

/**
 * The timeline: issue to due date in grey while the invoice is open. Once it is late (or
 * disputed) that stretch fades into the status colour and due date to today is drawn solid.
 */
export function timelineSegments(invoice: Invoice, today: number): PeriodTrackSegment[] {
	const issued = dayNumber(invoice.issued);
	const due = dayNumber(invoice.due);
	const status = invoiceStatus(invoice, today);
	if (status.kind === 'open') return [{ start: issued, end: due + 1 }];
	const tone = status.kind === 'disputed' ? 'violet' : status.tone === 'crit' ? 'red' : 'amber';
	return [
		{ start: issued, end: Math.min(due, today) + 1, tone, faded: true },
		{ start: due + 1, end: today + 1, tone }
	];
}

/** Three bars: the month (or quarter) before today's, today's, and the one after. */
export function timelinePeriods(today: number, range: InvoiceRange): PeriodTrackPeriod[] {
	const d = new Date(today * DAY);
	const step = range === 'month' ? 1 : 3;
	const first = range === 'month' ? d.getUTCMonth() : Math.floor(d.getUTCMonth() / 3) * 3;
	return [-1, 0, 1].map((offset) => {
		const start = Date.UTC(d.getUTCFullYear(), first + offset * step, 1);
		const end = Date.UTC(d.getUTCFullYear(), first + (offset + 1) * step, 1);
		const s = new Date(start);
		const label =
			range === 'month'
				? MONTHS[s.getUTCMonth()]
				: `Q${s.getUTCMonth() / 3 + 1}` +
					(s.getUTCFullYear() === d.getUTCFullYear()
						? ''
						: ` '${String(s.getUTCFullYear()).slice(2)}`);
		return { label, start: start / DAY, end: end / DAY };
	});
}

/** Within `days` of today, counting today. */
const dueSoon = (invoice: Invoice, today: number, days = 14) => {
	const left = dayNumber(invoice.due) - today;
	return !invoice.disputed && left >= 0 && left <= days;
};

export function inScope(invoice: Invoice, scope: InvoiceScope, today: number) {
	if (scope === 'overdue') return invoiceStatus(invoice, today).kind === 'overdue';
	if (scope === 'due-soon') return dueSoon(invoice, today);
	if (scope === 'disputed') return !!invoice.disputed;
	return true;
}

export const SCOPES: { value: InvoiceScope; label: string }[] = [
	{ value: 'all', label: 'All' },
	{ value: 'overdue', label: 'Overdue' },
	{ value: 'due-soon', label: 'Due in 14 days' },
	{ value: 'disputed', label: 'Disputed' }
];

export const GROUP_BYS: { value: InvoiceGroupBy; label: string }[] = [
	{ value: 'stage', label: 'Next Step' },
	{ value: 'owner', label: 'Owner' },
	{ value: 'status', label: 'Status' },
	{ value: 'none', label: 'None' }
];

export const COLUMNS: { id: InvoiceColumn; label: string }[] = [
	{ id: 'balance', label: 'Balance' },
	{ id: 'status', label: 'Status' },
	{ id: 'timeline', label: 'Timeline' },
	{ id: 'expected', label: 'Expected' },
	{ id: 'next', label: 'Next Step' },
	{ id: 'owner', label: 'Owner' }
];

export function matchesQuery(invoice: Invoice, query: string) {
	const q = query.trim().toLowerCase();
	if (!q) return true;
	return [invoice.customer.name, invoice.contact.name, invoice.number, invoice.owner.name].some(
		(text) => text.toLowerCase().includes(q)
	);
}

export type InvoiceSection = {
	key: string;
	label: string;
	description?: string;
	tone: InvoiceTone;
	invoices: Invoice[];
};

const STATUS_SECTIONS: InvoiceGroup[] = [
	{ id: 'overdue', label: 'Overdue', tone: 'red' },
	{ id: 'disputed', label: 'Disputed', tone: 'violet' },
	{ id: 'open', label: 'Not Due Yet', tone: 'neutral' }
];

/** Splits the rows into sections for a grouping. Empty sections are dropped. */
export function sections(
	invoices: Invoice[],
	groups: InvoiceGroup[],
	groupBy: InvoiceGroupBy,
	today: number
): InvoiceSection[] {
	if (groupBy === 'none') return [{ key: 'all', label: 'All', tone: 'neutral', invoices }];
	// One pass: rows by key, in first-seen order.
	const keyOf = (i: Invoice) =>
		groupBy === 'owner'
			? i.owner.name
			: groupBy === 'stage'
				? i.group
				: invoiceStatus(i, today).kind;
	const byKey = new Map<string, Invoice[]>();
	for (const i of invoices) {
		const key = keyOf(i);
		const rows = byKey.get(key);
		if (rows) rows.push(i);
		else byKey.set(key, [i]);
	}
	if (groupBy === 'owner')
		return [...byKey].map(([name, rows]) => ({
			key: `owner:${name}`,
			label: name,
			description: rows[0].owner.role,
			tone: 'neutral',
			invoices: rows
		}));
	const list = groupBy === 'stage' ? groups : STATUS_SECTIONS;
	const out: InvoiceSection[] = [];
	for (const g of list) {
		const rows = byKey.get(g.id);
		if (!rows) continue;
		out.push({
			key: `${groupBy}:${g.id}`,
			label: g.label,
			description: g.description,
			tone: g.tone,
			invoices: rows
		});
		byKey.delete(g.id);
	}
	// Rows whose stage is not in `groups` still show, so every counted row is visible.
	const other = invoices.filter((i) => byKey.has(keyOf(i)));
	if (other.length)
		out.push({ key: `${groupBy}:other`, label: 'Other', tone: 'neutral', invoices: other });
	return out;
}

export type InvoiceSummary = {
	groups: { group: InvoiceGroup; count: number; amount: number }[];
	/** Invoices expected to be paid from today through `days` ahead. */
	forecast: { count: number; amount: number; days: number };
};

/** Totals for summary cards, in the reporting currency. */
export function summarize(
	data: InvoiceBoardData,
	today: IsoDate | Date,
	days = 30
): InvoiceSummary {
	const t = dayNumber(today);
	const total = (rows: Invoice[]) => rows.reduce((sum, i) => sum + reportingBalance(i), 0);
	const ahead = data.invoices.filter((i) => {
		if (!i.expected || i.outlook === 'on-hold') return false;
		const d = dayNumber(i.expected) - t;
		return d >= 0 && d <= days;
	});
	return {
		groups: data.groups.map((group) => {
			const rows = data.invoices.filter((i) => i.group === group.id);
			return { group, count: rows.length, amount: total(rows) };
		}),
		forecast: { count: ahead.length, amount: total(ahead), days }
	};
}

/** One CSV line per invoice, balances in their own currency. */
export function toCsv(invoices: Invoice[], today: IsoDate | Date) {
	const t = dayNumber(today);
	const cell = (v: string | number) => {
		// A leading = + - @ would run as a formula in a spreadsheet, so it gets a quote mark first.
		const s = /^[=+\-@\t\r]/.test(String(v)) && typeof v === 'string' ? `'${v}` : String(v);
		return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
	};
	const head = [
		'Invoice',
		'Customer',
		'Contact',
		'Balance',
		'Currency',
		'Due',
		'Status',
		'Expected',
		'Outlook',
		'Next step',
		'Owner'
	];
	const lines = invoices.map((i) =>
		[
			i.number,
			i.customer.name,
			i.contact.name,
			i.balance,
			i.currency,
			i.due,
			invoiceStatus(i, t).label,
			i.expected ?? '',
			OUTLOOKS[i.outlook].label,
			i.next.label,
			i.owner.name
		]
			.map(cell)
			.join(',')
	);
	return [head.join(','), ...lines].join('\n');
}
