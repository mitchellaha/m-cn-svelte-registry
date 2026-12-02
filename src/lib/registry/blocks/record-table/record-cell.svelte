<script lang="ts" generics="T">
	import CheckIcon from '@lucide/svelte/icons/check';
	import XIcon from '@lucide/svelte/icons/x';
	import { cellText, isEmpty } from './logic.js';
	import RecordChip from './record-chip.svelte';
	import type { RecordColumn } from './types.js';

	/** One cell's value, drawn by its column type, or by the column's own `cell` snippet. */
	let { column, row }: { column: RecordColumn<T>; row: T } = $props();

	const value = $derived(column.accessor(row));
	const text = $derived(cellText(column, row));
</script>

{#if column.cell}
	{@render column.cell(row)}
{:else if column.type === 'boolean'}
	<span class="inline-flex items-center gap-1">
		{#if value === true}
			<CheckIcon class="size-3.5 text-muted-foreground" />True
		{:else}
			<XIcon class="size-3.5 text-muted-foreground" />False
		{/if}
	</span>
{:else if isEmpty(value)}
	<!-- An empty cell stays empty. -->
{:else if column.type === 'domain'}
	<RecordChip variant="domain" label={text} />
{:else if column.type === 'tag'}
	<RecordChip
		variant="tag"
		label={text}
		tone={column.options?.find((o) => o.value === value)?.tone}
	/>
{:else if column.type === 'person'}
	<RecordChip variant="person" label={text} />
{:else if column.type === 'number' || column.type === 'currency'}
	<span class="ml-auto truncate tabular-nums">{text}</span>
{:else}
	<span class="truncate">{text}</span>
{/if}
