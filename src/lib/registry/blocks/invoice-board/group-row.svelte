<script lang="ts">
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import { cn } from '#lib/utils.js';
	import type { Density } from '$lib/registry/ui/data-grid/index.js';
	import { TONE_FILL, type InvoiceSection } from './invoice.js';

	let {
		section,
		open,
		colspan,
		density,
		onToggle
	}: {
		section: InvoiceSection;
		open: boolean;
		colspan: number;
		density: Density;
		onToggle: () => void;
	} = $props();
</script>

<Table.Row class="bg-muted/30 hover:bg-muted/30">
	<Table.Cell {colspan} class={density === 'compact' ? 'py-0.5' : 'py-2'}>
		<div class="flex min-w-0 items-center gap-3">
			<Button
				variant="outline"
				size="icon-sm"
				aria-expanded={open}
				aria-label="{open ? 'Collapse' : 'Expand'} {section.label}"
				onclick={onToggle}
			>
				<ChevronDownIcon
					class={cn('transition-transform motion-reduce:transition-none', !open && '-rotate-90')}
				/>
			</Button>
			<span class={cn('size-2 shrink-0 rounded-full', TONE_FILL[section.tone])} aria-hidden="true"
			></span>
			<span class="text-sm font-medium">{section.label}</span>
			<!-- Only while collapsed: open, the rows speak for themselves. -->
			{#if !open}
				<span class="text-xs text-muted-foreground tabular-nums">{section.invoices.length}</span>
			{/if}
			{#if section.description}
				<span class="truncate text-sm text-muted-foreground">{section.description}</span>
			{/if}
		</div>
	</Table.Cell>
</Table.Row>
