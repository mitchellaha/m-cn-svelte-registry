<script lang="ts" generics="T">
	import CheckIcon from '@lucide/svelte/icons/check';
	import XIcon from '@lucide/svelte/icons/x';
	import { cellText, isEmpty, optionOf } from './logic.js';
	import RecordChip from './record-chip.svelte';
	import type { RecordColumn } from './types.js';

	/** One cell's value, drawn by its column type, or by the column's own `cell` snippet. */
	let { column, row }: { column: RecordColumn<T>; row: T } = $props();

	const value = $derived(column.accessor(row));
	const text = $derived(cellText(column, row));
</script>

{#if column.cell}
	<!-- Your content is clipped to the cell, as the built-in types truncate theirs. -->
	<span class="flex min-w-0 flex-1 items-center overflow-hidden">{@render column.cell(row)}</span>
{:else}
	{#if column.avatar}
		{@const src = column.avatar(row)}
		<span
			class="grid size-3.5 shrink-0 place-content-center overflow-hidden rounded-[calc(var(--radius-sm)/2)] bg-muted text-[8px] leading-none font-semibold text-muted-foreground ring-1 ring-border ring-inset"
			aria-hidden="true"
		>
			{#if src}
				<img {src} alt="" class="size-full object-cover" loading="lazy" />
			{:else}
				{[...text.trim()][0]?.toUpperCase() ?? '?'}
			{/if}
		</span>
	{/if}
	{#if column.type === 'boolean'}
		<span class="inline-flex items-center gap-1">
			{#if value === true}
				<CheckIcon class="size-3.5 text-muted-foreground" />True
			{:else}
				<XIcon class="size-3.5 text-muted-foreground" />False
			{/if}
		</span>
	{:else if isEmpty(value)}
		{#if column.placeholder}
			<span class="truncate text-muted-foreground/70">{column.placeholder}</span>
		{/if}
	{:else if column.type === 'domain'}
		<RecordChip variant="domain" label={text} />
	{:else if column.type === 'tag'}
		<RecordChip variant="tag" label={text} tone={optionOf(column, value)?.tone} />
	{:else if column.type === 'person'}
		<RecordChip variant="person" label={text} />
	{:else if column.type === 'number' || column.type === 'currency'}
		<span class="ml-auto truncate tabular-nums">{text}</span>
	{:else}
		<span class="truncate">{text}</span>
	{/if}
{/if}
