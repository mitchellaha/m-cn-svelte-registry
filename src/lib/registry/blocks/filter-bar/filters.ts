import type {
	FilterField,
	FilterFieldType,
	FilterOperator,
	FilterRule,
	FilterTone,
	FilterValue
} from './types.js';

export const OPERATORS: Record<FilterFieldType, { op: FilterOperator; label: string }[]> = {
	option: [
		{ op: 'is', label: 'is' },
		{ op: 'is-not', label: 'is not' },
		{ op: 'is-any-of', label: 'is any of' },
		{ op: 'is-none-of', label: 'is none of' },
		{ op: 'empty', label: 'is empty' },
		{ op: 'not-empty', label: 'is not empty' }
	],
	number: [
		{ op: 'eq', label: 'equals' },
		{ op: 'neq', label: 'does not equal' },
		{ op: 'gt', label: 'is greater than' },
		{ op: 'gte', label: 'is greater than or equal to' },
		{ op: 'lt', label: 'is less than' },
		{ op: 'lte', label: 'is less than or equal to' },
		{ op: 'between', label: 'is between' },
		{ op: 'not-between', label: 'is not between' },
		{ op: 'empty', label: 'is empty' },
		{ op: 'not-empty', label: 'is not empty' }
	],
	text: [
		{ op: 'contains', label: 'contains' },
		{ op: 'not-contains', label: 'does not contain' },
		{ op: 'is', label: 'is' },
		{ op: 'is-not', label: 'is not' },
		{ op: 'starts-with', label: 'starts with' },
		{ op: 'ends-with', label: 'ends with' },
		{ op: 'empty', label: 'is empty' },
		{ op: 'not-empty', label: 'is not empty' }
	]
};

export const operatorLabel = (type: FilterFieldType, op: FilterOperator | undefined) =>
	OPERATORS[type].find((o) => o.op === op)?.label;

/** The shape of value an operator takes on a field type. */
export type ValueKind = 'one' | 'many' | 'number' | 'range' | 'text' | 'none';

export function valueKind(type: FilterFieldType, op: FilterOperator): ValueKind {
	if (op === 'empty' || op === 'not-empty') return 'none';
	if (type === 'option') return op === 'is' || op === 'is-not' ? 'one' : 'many';
	if (type === 'number') return op === 'between' || op === 'not-between' ? 'range' : 'number';
	return 'text';
}

function emptyValue(kind: ValueKind): FilterValue {
	if (kind === 'one' || kind === 'many') return [];
	if (kind === 'range') return [null, null];
	if (kind === 'text') return '';
	return null;
}

/** The rule with a new operator. A value of the same shape carries over; one choice survives a switch from many. */
export function withOperator(
	rule: FilterRule,
	type: FilterFieldType,
	op: FilterOperator
): FilterRule {
	const next = valueKind(type, op);
	const prev = rule.op ? valueKind(type, rule.op) : 'none';
	const listy = (k: ValueKind) => k === 'one' || k === 'many';
	let value = emptyValue(next);
	if (next === prev) value = rule.value ?? value;
	else if (listy(next) && listy(prev) && Array.isArray(rule.value))
		value = next === 'one' ? (rule.value as string[]).slice(0, 1) : rule.value;
	return { ...rule, op, value };
}

/** A rule filters only once it has an operator and, where the operator needs one, a value. */
export function isActive(rule: FilterRule, type: FilterFieldType) {
	if (!rule.op) return false;
	const kind = valueKind(type, rule.op);
	const v = rule.value;
	if (kind === 'none') return true;
	if (kind === 'one' || kind === 'many') return Array.isArray(v) && v.length > 0;
	if (kind === 'number') return typeof v === 'number';
	if (kind === 'range') return Array.isArray(v) && v.some((n) => typeof n === 'number');
	return typeof v === 'string' && v.trim() !== '';
}

const blank = (v: unknown) => v === null || v === undefined || v === '';

/** Whether one row passes one active rule. */
export function matches<Row>(rule: FilterRule, field: FilterField<Row>, row: Row): boolean {
	const v = field.get(row);
	const op = rule.op!;
	if (op === 'empty') return blank(v);
	if (op === 'not-empty') return !blank(v);
	if (field.type === 'option') {
		const chosen = rule.value as string[];
		const hit = typeof v === 'string' && chosen.includes(v);
		return op === 'is' || op === 'is-any-of' ? hit : !hit;
	}
	if (field.type === 'number') {
		if (op === 'between' || op === 'not-between') {
			// Bounds typed the wrong way round still mean the stretch between them.
			let [from, to] = rule.value as [number | null, number | null];
			if (from !== null && to !== null && from > to) [from, to] = [to, from];
			const inside =
				typeof v === 'number' && (from === null || v >= from) && (to === null || v <= to);
			return op === 'between' ? inside : !inside && typeof v === 'number';
		}
		const n = rule.value as number;
		if (typeof v !== 'number') return op === 'neq';
		if (op === 'eq') return v === n;
		if (op === 'neq') return v !== n;
		if (op === 'gt') return v > n;
		if (op === 'gte') return v >= n;
		if (op === 'lt') return v < n;
		return v <= n;
	}
	const text = String(v ?? '').toLowerCase();
	const q = (rule.value as string).trim().toLowerCase();
	if (op === 'contains') return text.includes(q);
	if (op === 'not-contains') return !text.includes(q);
	if (op === 'is') return text.trim() === q;
	if (op === 'is-not') return text.trim() !== q;
	if (op === 'starts-with') return text.startsWith(q);
	return text.endsWith(q);
}

/** Rows that pass every active rule. Unfinished rules and unknown fields are ignored. */
export function matchRules<Row>(rows: Row[], rules: FilterRule[], fields: FilterField<Row>[]) {
	const active = rules.flatMap((rule) => {
		const field = fields.find((f) => f.id === rule.field);
		return field && isActive(rule, field.type) ? [{ rule, field }] : [];
	});
	return rows.filter((row) => active.every(({ rule, field }) => matches(rule, field, row)));
}

let nextId = 0;
export const ruleId = () => `filter-${Date.now().toString(36)}-${nextId++}`;

/** Chip colours, written out in full so Tailwind finds them. */
export const CHIP_TONES: Record<FilterTone, string> = {
	neutral: 'bg-muted text-muted-foreground',
	red: 'bg-red-500/15 text-red-700 dark:text-red-300',
	amber: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
	emerald: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
	sky: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
	violet: 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
};
