<!-- The items most row menus want, for the Table's `rowMenu`: set a column, and remove. -->
<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import TrashIcon from '@lucide/svelte/icons/trash-2';
	import * as ContextMenu from '#lib/components/ui/context-menu/index.js';
	import OptionChip from './option-chip.svelte';
	import { cellText } from './logic.js';
	import { useGrid } from './state.svelte.js';

	let {
		rows,
		children
	}: {
		/** The rows the menu is for, as `rowMenu` gets them. */
		rows: T[];
		/** Your own items, before Remove. */
		children?: Snippet;
	} = $props();

	const grid = useGrid<T>();
	const ids = $derived(rows.map(grid.idOf));
</script>

<ContextMenu.Group>
	<ContextMenu.Label class="max-w-56 truncate">
		{rows.length === 1
			? cellText(grid.columns[0], rows[0]) || `New ${grid.noun.one}`
			: grid.count(rows.length)}
	</ContextMenu.Label>
	{#each grid.settable as column (column.id)}
		<ContextMenu.Sub>
			<ContextMenu.SubTrigger>Set {column.header.toLowerCase()}</ContextMenu.SubTrigger>
			<ContextMenu.SubContent class="min-w-40">
				{#each column.options ?? [] as option (option.value)}
					<ContextMenu.Item onSelect={() => grid.setAll(ids, column.id, option.value)}>
						<OptionChip {column} {option} />
					</ContextMenu.Item>
				{/each}
			</ContextMenu.SubContent>
		</ContextMenu.Sub>
	{/each}
</ContextMenu.Group>
{#if children || grid.canRemove}<ContextMenu.Separator />{/if}
{@render children?.()}
{#if grid.canRemove}
	<ContextMenu.Item variant="destructive" onSelect={() => grid.remove(ids)}>
		<TrashIcon />Remove
	</ContextMenu.Item>
{/if}
