<!-- The items most row menus want, for the Table's `rowMenu`: set a column, and remove. -->
<script lang="ts" generics="T">
	import type { Snippet } from 'svelte';
	import TrashIcon from '@lucide/svelte/icons/trash-2';
	import * as ContextMenu from '#lib/components/ui/context-menu/index.js';
	import Chip from './chip.svelte';
	import { cellText, chipVariant } from './logic.js';
	import { useDataGrid } from './state.svelte.js';

	let {
		rows,
		children
	}: {
		/** The rows the menu is for, as `rowMenu` gets them. */
		rows: T[];
		/** Your own items, before Remove. */
		children?: Snippet;
	} = $props();

	const grid = useDataGrid<T>();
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
					<ContextMenu.Item
						onSelect={() => grid.setAll(ids, column.id, option.value, option.label ?? option.value)}
					>
						<Chip
							variant={chipVariant(column)}
							label={option.label ?? option.value}
							tone={option.tone}
						/>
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
