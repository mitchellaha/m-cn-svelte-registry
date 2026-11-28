import type { Component } from 'svelte';

export type FilterTone = 'neutral' | 'red' | 'amber' | 'emerald' | 'sky' | 'violet';

/** One choice of an option field, shown as a tinted chip. */
export type FilterOption = {
	value: string;
	label: string;
	tone?: FilterTone;
	/** Shown in the chip in place of the dot. */
	icon?: Component;
};

type FieldBase = {
	id: string;
	label: string;
	icon?: Component;
};

/** A filterable field. `get` reads the field's value from a row. */
export type FilterField<Row> =
	| (FieldBase & {
			type: 'option';
			options: FilterOption[];
			get: (row: Row) => string | null | undefined;
	  })
	| (FieldBase & {
			type: 'number';
			/** Shown after the number, such as `pt`. */
			unit?: string;
			get: (row: Row) => number | null | undefined;
	  })
	| (FieldBase & { type: 'text'; get: (row: Row) => string | null | undefined });

export type FilterFieldType = FilterField<unknown>['type'];

export type FilterOperator =
	| 'is'
	| 'is-not'
	| 'is-any-of'
	| 'is-none-of'
	| 'eq'
	| 'neq'
	| 'gt'
	| 'gte'
	| 'lt'
	| 'lte'
	| 'between'
	| 'not-between'
	| 'contains'
	| 'not-contains'
	| 'starts-with'
	| 'ends-with'
	| 'empty'
	| 'not-empty';

/**
 * Option operators take `string[]`, number operators `number | null`, `between` takes
 * `[from, to]`, text operators take `string`, and `empty` / `not-empty` take nothing.
 */
export type FilterValue = string[] | number | [number | null, number | null] | string | null;

/** One filter. With no `op`, or no value where the op needs one, it is unfinished and matches every row. */
export type FilterRule = {
	id: string;
	field: string;
	op?: FilterOperator;
	value?: FilterValue;
};

export type FilterBarData<Row> = {
	fields: FilterField<Row>[];
};
