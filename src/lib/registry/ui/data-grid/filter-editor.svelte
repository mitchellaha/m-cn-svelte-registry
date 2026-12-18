<script lang="ts" generics="T">
	import { parseDate, type DateValue } from '@internationalized/date';
	import { untrack } from 'svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Calendar } from '#lib/components/ui/calendar/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { RangeCalendar } from '#lib/components/ui/range-calendar/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import FacetList from './facet-list.svelte';
	import {
		DATE_OPERATORS,
		OPERATOR_LABELS,
		PERIODS,
		chipVariant,
		dateBounds,
		facetsFrom,
		facetsOf,
		inputAttrs,
		inputKind,
		isDay,
		keepsValue,
		isFaceted,
		listOf,
		operatorFamily,
		operatorsFor,
		parseNumber,
		rangeOf,
		toList,
		type Facet
	} from './logic.js';
	import type { ColumnFilter, FacetOption, FilterOperator, GridColumn } from './types.js';

	/**
	 * The form for one column's filter. Nothing filters until Apply filter (or Enter) calls
	 * `onApply`; closing it any other way drops the changes. Clear removes the filter.
	 */
	let {
		column,
		initial,
		all,
		rows,
		facets: list = facetsOf,
		loadFacets,
		onApply,
		onClear
	}: {
		column: GridColumn<T>;
		initial?: Pick<ColumnFilter, 'operator' | 'value'>;
		/** Every record, so a value with no rows left still shows in the list. */
		all: T[];
		/** The records the other filters let through: the counts in the list. */
		rows: T[];
		/** What the list holds, in place of the values and counts of the records. */
		facets?: (column: GridColumn<T>, all: T[], rows: T[]) => Facet[];
		/**
		 * The list from a server, asked when the form opens on a list operator or switches to one.
		 * Takes the place of `facets`. A failed load shows a Retry.
		 */
		loadFacets?: () => Promise<FacetOption[]>;
		onApply: (operator: FilterOperator, value: string) => void;
		onClear: () => void;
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

	const family = $derived(operatorFamily(operator));

	function pickOperator(next: string) {
		const op = next as FilterOperator;
		if (!keepsValue(operator, op)) value = min = max = '';
		operator = op;
	}

	// The server's answer for the list. A response to an older request is dropped.
	let loaded = $state.raw<{ state: 'loading' | 'error' | 'done'; facets: Facet[] }>({
		state: 'loading',
		facets: []
	});
	let request = 0;
	function fetchFacets() {
		const load = loadFacets;
		if (!load) return;
		const mine = ++request;
		loaded = { state: 'loading', facets: [] };
		// A loader that throws at once reads as a failed load, with its retry.
		Promise.resolve()
			.then(load)
			.then(
				(given) => {
					if (mine === request) loaded = { state: 'done', facets: facetsFrom(column, given) };
				},
				() => {
					if (mine === request) loaded = { state: 'error', facets: [] };
				}
			);
	}
	// Only the operator family starts a fetch: the loader is read untracked, so a parent that hands
	// down a new function on each render does not refetch the open list.
	$effect(() => {
		if (family !== 'list') return;
		untrack(fetchFacets);
		// Closing the form or leaving the list drops the answer still on its way.
		return () => void request++;
	});

	const facets = $derived(
		family !== 'list' ? [] : loadFacets ? loaded.facets : list(column, all, rows)
	);
	// While the server's list is not in, the operator takes focus: there is nothing to type in yet.
	const listWaiting = $derived(family === 'list' && !!loadFacets && loaded.state !== 'done');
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
		value = min.trim() || max.trim() ? `${min.trim()}..${max.trim()}` : '';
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
		onApply(operator, value);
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
				data-autofocus={family === 'none' || dated || listWaiting ? '' : undefined}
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

	{#if listWaiting && loaded.state === 'error'}
		<p class="flex items-center justify-between gap-2 text-xs text-destructive">
			Could not load the values.
			<Button type="button" variant="ghost" size="sm" onclick={fetchFacets}>Retry</Button>
		</p>
	{:else if listWaiting}
		<p class="text-xs text-muted-foreground" aria-live="polite">Loading values…</p>
	{:else if family === 'list'}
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
				onChange={(next) => (value = next.length ? toList(next) : '')}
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
			{...inputAttrs('decimal')}
			enterkeyhint="done"
			placeholder="For example 100"
			aria-label="{column.header} {OPERATOR_LABELS[operator]}"
			aria-invalid={numberInvalid(value)}
			data-autofocus
			bind:value
		/>
		{#if numberInvalid(value)}
			<p class="text-xs text-destructive">Enter a number, for example 100</p>
		{/if}
	{:else if operator === 'within'}
		<Select.Root type="single" value={dateValue} onValueChange={(next) => (value = next)}>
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
			onValueChange={(next) => (value = next.start && next.end ? `${next.start}..${next.end}` : '')}
			class="self-center p-1"
			captionLayout="dropdown"
		/>
	{:else if dated}
		<Calendar
			type="single"
			bind:value={() => day, (next) => (value = next ? next.toString() : '')}
			class="self-center p-1"
			captionLayout="dropdown"
		/>
	{:else if family === 'text'}
		<Input
			{...inputAttrs(inputKind(column))}
			enterkeyhint="done"
			placeholder="Type to filter"
			aria-label="{column.header} {OPERATOR_LABELS[operator]}"
			data-autofocus
			bind:value
		/>
	{/if}

	<div class="flex items-center justify-between pt-0.5">
		<Button type="button" variant="ghost" size="sm" onclick={onClear}>Clear</Button>
		<Button type="submit" size="sm">Apply filter</Button>
	</div>
</form>
