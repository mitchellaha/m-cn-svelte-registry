<script lang="ts" generics="T">
	import { parseDate, type DateValue } from '@internationalized/date';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Calendar } from '#lib/components/ui/calendar/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { RangeCalendar } from '#lib/components/ui/range-calendar/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import {
		DATE_OPERATORS,
		NUMERIC_OPERATORS,
		OPERATOR_LABELS,
		PERIODS,
		VALUELESS,
		chipVariant,
		dateBounds,
		filterValueLabel,
		inputAttrs,
		inputKind,
		isDay,
		operatorsFor,
		optionOf,
		parseNumber
	} from './logic.js';
	import OptionPicker from './option-picker.svelte';
	import RecordChip from './record-chip.svelte';
	import type { ColumnFilter, FilterOperator, RecordColumn } from './types.js';

	/** The form that adds or changes one column's filter. */
	let {
		column,
		initial,
		onApply
	}: {
		column: RecordColumn<T>;
		initial?: Pick<ColumnFilter, 'operator' | 'value'>;
		onApply: (operator: FilterOperator, value: string) => void;
	} = $props();

	const operators = $derived(operatorsFor(column.type));
	// svelte-ignore state_referenced_locally
	let operator = $state<FilterOperator>(initial?.operator ?? operators[0] ?? 'contains');
	// svelte-ignore state_referenced_locally
	let value = $state(initial?.value ?? '');
	let picking = $state(false);
	// Validate late: on blur or submit first, then on every key once the error shows.
	let checked = $state(false);

	const needsValue = $derived(!VALUELESS.has(operator));
	const numeric = $derived(NUMERIC_OPERATORS.has(operator));
	const invalid = $derived(
		needsValue && numeric && (value.trim() === '' || Number.isNaN(parseNumber(value)))
	);
	const uid = $props.id();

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
		checked = true;
		if (!invalid) onApply(operator, dated ? dateValue : value);
	}
</script>

<form class="flex flex-col gap-2" novalidate onsubmit={submit}>
	<span class="text-[11px] font-medium text-muted-foreground">{column.header}</span>
	<Select.Root type="single" bind:value={operator as string}>
		<Select.Trigger
			class="w-full"
			aria-label="Operator for {column.header}"
			data-autofocus={needsValue && !dated ? undefined : ''}
		>
			{OPERATOR_LABELS[operator]}
		</Select.Trigger>
		<Select.Content>
			{#each operators as option (option)}
				<Select.Item value={option} label={OPERATOR_LABELS[option]} />
			{/each}
		</Select.Content>
	</Select.Root>
	{#if operator === 'within'}
		<Select.Root type="single" bind:value={() => dateValue, (next) => (value = next)}>
			<Select.Trigger class="w-full" aria-label="Period for {column.header}">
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
	{:else if needsValue}
		{#if column.options}
			{#if picking}
				<!-- Enter picks the option; it must not also submit the form. -->
				<div
					role="presentation"
					class="rounded-lg border"
					onkeydown={(event) => {
						if (event.key === 'Enter') event.preventDefault();
					}}
				>
					<OptionPicker
						options={column.options}
						{value}
						variant={chipVariant(column)}
						aria-label="Value for {column.header} {OPERATOR_LABELS[operator]}"
						onPick={(next) => {
							value = next;
							picking = false;
						}}
					/>
				</div>
			{:else}
				<Button
					variant="outline"
					size="sm"
					class="justify-start font-normal"
					data-autofocus
					aria-label="Value for {column.header} {OPERATOR_LABELS[operator]}"
					onclick={() => (picking = true)}
				>
					{#if value}
						<RecordChip
							variant={chipVariant(column)}
							label={filterValueLabel(column, value)}
							tone={optionOf(column, value)?.tone}
						/>
					{:else}
						<span class="text-muted-foreground">Choose value</span>
					{/if}
				</Button>
			{/if}
		{:else}
			<Input
				bind:value
				{...inputAttrs(numeric ? 'decimal' : inputKind(column))}
				enterkeyhint="done"
				placeholder={numeric ? 'For example 100' : 'Value'}
				aria-label="{column.header} {OPERATOR_LABELS[operator]}"
				aria-invalid={checked && invalid}
				aria-describedby={checked && invalid ? `${uid}-error` : undefined}
				data-autofocus
				onblur={() => {
					if (value.trim()) checked = true;
				}}
			/>
			{#if checked && invalid}
				<p id="{uid}-error" class="text-xs text-destructive">Enter a number, for example 100</p>
			{/if}
		{/if}
	{/if}
	<Button type="submit" size="sm">Apply filter</Button>
</form>
