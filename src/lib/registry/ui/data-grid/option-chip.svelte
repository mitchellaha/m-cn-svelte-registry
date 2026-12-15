<script lang="ts" generics="T">
	import Chip from './chip.svelte';
	import { chipVariant } from './logic.js';
	import type { ColumnOption, GridColumn } from './types.js';

	/** One of a column's options, as its cells show it. */
	let { column, option }: { column: GridColumn<T>; option: ColumnOption } = $props();
</script>

<Chip variant={chipVariant(column)} label={option.label ?? option.value} tone={option.tone} />
