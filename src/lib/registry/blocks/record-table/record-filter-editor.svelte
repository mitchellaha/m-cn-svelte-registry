<script lang="ts" generics="T">
	import { parseDate, type DateValue } from '@internationalized/date';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Calendar } from '#lib/components/ui/calendar/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { RangeCalendar } from '#lib/components/ui/range-calendar/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import FacetList from './facet-list.svelte';
	import {
		DATE_OPERATORS,
		LIST_OPERATORS,
		NUMERIC_OPERATORS,
		OPERATOR_LABELS,
		PERIODS,
		VALUELESS,
		chipVariant,
		dateBounds,
		facetsOf,
		inputAttrs,
		inputKind,
		isDay,
		isFaceted,
		listOf,
		operatorsFor,
		parseNumber,
		rangeOf,
		toList
	} from './logic.js';
	import { onDestroy } from 'svelte';
	import type { ColumnFilter, FilterOperator, RecordColumn } from './types.js';

	/**
	 * The form for one column's filter. It applies as you go: every change calls `onChange`, and
	 * the table filters at once. Clear removes the filter; Done (or Enter, or Escape) closes.
	 */
	let {
		column,
		initial,
		all,
		rows,
		onChange,
		onClear,
		onDone
	}: {
		column: RecordColumn<T>;
		initial?: Pick<ColumnFilter, 'operator' | 'value'>;
		/** Every record, so a value with no rows left still shows in the list. */
		all: T[];
		/** The records the other filters let through: the counts in the list. */
		rows: T[];
		onChange: (operator: FilterOperator, value: string) => void;
		onClear: () => void;
		onDone: () => void;
	} = $props();

	const operators = $derived(operatorsFor(column));
	// A saved `is` or `isNot` on a column that picks from a list opens as the list it now is.
	// svelte-ignore state_referenced_locally
	const start = upgrade(initial);
	// svelte-ignore state_referenced_locally
	let operator = $state<FilterOperator>(start?.operator ?? operators[0] ?? 'contains');
	let value = $state(start?.value ?? '');

	function upgrade(filter: Pick<ColumnFilter, 'operator' | 'value'> | undefined) {
		if (!filter || !isFaceted(column)) return filter;
		if (filter.operator === 'is')
			return { operator: 'anyOf' as const, value: toList([filter.value]) };
		if (filter.operator === 'isNot')
			return { operator: 'noneOf' as const, value: toList([filter.value]) };
		return filter;
	}

	// Which input an operator takes; switching within one family keeps the value.
	const familyOf = (op: FilterOperator) =>
		LIST_OPERATORS.has(op)
			? 'list'
			: op === 'range'
				? 'range'
				: NUMERIC_OPERATORS.has(op)
					? 'number'
					: DATE_OPERATORS.has(op)
						? op
						: VALUELESS.has(op)
							? 'none'
							: 'text';
	const family = $derived(familyOf(operator));

	let timer: ReturnType<typeof setTimeout> | undefined;
	/** Tell the table now, or after a short pause while the user is still typing. */
	function emit(next: string, typing = false) {
		value = next;
		clearTimeout(timer);
		timer = undefined;
		if (typing)
			timer = setTimeout(() => {
				timer = undefined;
				onChange(operator, value);
			}, 200);
		else onChange(operator, value);
	}

	// Closing by a click outside must not drop what was typed in the last 200ms.
	onDestroy(() => {
		if (timer === undefined) return;
		clearTimeout(timer);
		onChange(operator, value);
	});

	function clear() {
		clearTimeout(timer);
		timer = undefined;
		onClear();
	}

	function pickOperator(next: string) {
		const op = next as FilterOperator;
		const keep = familyOf(op) === family;
		operator = op;
		if (!keep) min = max = '';
		emit(keep ? value : '');
	}

	const facets = $derived(family === 'list' ? facetsOf(column, all, rows) : []);
	const variant = $derived(
		column.type === 'tag' || column.type === 'person' ? chipVariant(column) : 'text'
	);

	// ── Numbers ──────────────────────────────────────────────────────────────
	const numberInvalid = (s: string) => s.trim() !== '' && Number.isNaN(parseNumber(s));
	// svelte-ignore state_referenced_locally
	const [rangeMin = '', rangeMax = ''] = (initial?.operator === 'range' ? initial.value : '').split(
		'..'
	);
	let min = $state(rangeMin);
	let max = $state(rangeMax);
	function setRange() {
		emit(min.trim() || max.trim() ? `${min.trim()}..${max.trim()}` : '', true);
	}
	const rangeBad = $derived(numberInvalid(min) || numberInvalid(max));
	const bounds = $derived(rangeOf(value));

	// ── Dates ────────────────────────────────────────────────────────────────
	const dated = $derived(DATE_OPERATORS.has(operator));
	// A value left over from another operator (a range under "is before") does not count.
	const dateValue = $derived(dateBounds(operator, value) ? value : '');
	const day = $derived(isDay(dateValue) ? parseDate(dateValue) : undefined);
	// The calendar holds a range that is half picked; `value` gets it once both ends are set.
	// svelte-ignore state_referenced_locally
	const [from, to] = (initial?.value ?? '').split('..');
	let range = $state<{ start: DateValue | undefined; end: DateValue | undefined }>({
		start: isDay(from) && isDay(to) ? parseDate(from) : undefined,
		end: isDay(from) && isDay(to) ? parseDate(to) : undefined
	});

	function submit(event: SubmitEvent) {
		event.preventDefault();
		clearTimeout(timer);
		timer = undefined;
		onChange(operator, value);
		onDone();
	}
</script>

<form class="flex flex-col gap-2" novalidate onsubmit={submit}>
	<div class="flex min-w-0 items-center gap-1">
		<span class="truncate text-xs font-medium">{column.header}</span>
		<Select.Root type="single" value={operator} onValueChange={pickOperator}>
			<Select.Trigger
				size="sm"
				class="h-6 border-transparent bg-transparent px-1.5 text-muted-foreground shadow-none hover:bg-muted dark:bg-transparent"
				aria-label="Operator for {column.header}"
				data-autofocus={family === 'none' || dated ? '' : undefined}
			>
				{OPERATOR_LABELS[operator]}
			</Select.Trigger>
			<Select.Content>
				{#each operators as option (option)}
					<Select.Item value={option} label={OPERATOR_LABELS[option]} />
				{/each}
			</Select.Content>
		</Select.Root>
	</div>

	{#if family === 'list'}
		<!-- Enter toggles the highlighted value; it must not also submit the form. -->
		<div
			role="presentation"
			onkeydown={(event) => {
				if (event.key === 'Enter') event.preventDefault();
			}}
		>
			<FacetList
				{facets}
				{variant}
				picked={listOf(value)}
				aria-label="Values for {column.header} {OPERATOR_LABELS[operator]}"
				onChange={(next) => emit(next.length ? toList(next) : '')}
			/>
		</div>
	{:else if family === 'range'}
		<div class="grid grid-cols-2 gap-2">
			<Input
				bind:value={min}
				{...inputAttrs('decimal')}
				placeholder="Min"
				aria-label="{column.header} at least"
				aria-invalid={numberInvalid(min)}
				data-autofocus
				oninput={setRange}
			/>
			<Input
				bind:value={max}
				{...inputAttrs('decimal')}
				placeholder="Max"
				aria-label="{column.header} at most"
				aria-invalid={numberInvalid(max)}
				oninput={setRange}
			/>
		</div>
		{#if rangeBad}
			<p class="text-xs text-destructive">Enter numbers, for example 100</p>
		{:else if bounds.min !== undefined && bounds.max !== undefined && bounds.min > bounds.max}
			<p class="text-xs text-muted-foreground">Min is above max, so no rows match.</p>
		{/if}
	{:else if family === 'number'}
		<Input
			{value}
			{...inputAttrs('decimal')}
			enterkeyhint="done"
			placeholder="For example 100"
			aria-label="{column.header} {OPERATOR_LABELS[operator]}"
			aria-invalid={numberInvalid(value)}
			data-autofocus
			oninput={(event) => emit(event.currentTarget.value, true)}
		/>
		{#if numberInvalid(value)}
			<p class="text-xs text-destructive">Enter a number, for example 100</p>
		{/if}
	{:else if operator === 'within'}
		<Select.Root type="single" value={dateValue} onValueChange={(next) => emit(next)}>
			<Select.Trigger class="w-full" aria-label="Period for {column.header}" data-autofocus>
				{PERIODS[dateValue] ?? 'Choose period'}
			</Select.Trigger>
			<Select.Content>
				{#each Object.entries(PERIODS) as [period, label] (period)}
					<Select.Item value={period} {label} />
				{/each}
			</Select.Content>
		</Select.Root>
	{:else if operator === 'between'}
		<RangeCalendar
			bind:value={range}
			onValueChange={(next) => emit(next.start && next.end ? `${next.start}..${next.end}` : '')}
			class="self-center p-1"
			captionLayout="dropdown"
		/>
	{:else if dated}
		<Calendar
			type="single"
			bind:value={() => day, (next) => emit(next ? next.toString() : '')}
			class="self-center p-1"
			captionLayout="dropdown"
		/>
	{:else if family === 'text'}
		<Input
			{value}
			{...inputAttrs(inputKind(column))}
			enterkeyhint="done"
			placeholder="Type to filter"
			aria-label="{column.header} {OPERATOR_LABELS[operator]}"
			data-autofocus
			oninput={(event) => emit(event.currentTarget.value, true)}
		/>
	{/if}

	<div class="flex items-center justify-between pt-0.5">
		<Button type="button" variant="ghost" size="sm" onclick={clear}>Clear</Button>
		<Button type="submit" size="sm">Done</Button>
	</div>
</form>
