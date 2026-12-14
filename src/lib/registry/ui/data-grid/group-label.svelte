<!-- A section's name, as its column shows the value, and how many rows it has. -->
<script lang="ts" generics="T">
	import Chip from './chip.svelte';
	import { chipVariant, optionOf } from './logic.js';
	import type { GridGroup } from './state.svelte.js';

	let { group }: { group: GridGroup<T> } = $props();

	const chip = $derived(group.column?.type === 'tag' || group.column?.type === 'person');
</script>

{#if chip && group.column}
	<!-- The chip's own gray would vanish on a bar. -->
	<span class="contents [&>span]:bg-transparent [&>span]:px-0">
		<Chip
			variant={chipVariant(group.column)}
			label={group.label}
			tone={optionOf(group.column, group.value)?.tone}
		/>
	</span>
{:else}
	<span class="truncate">{group.label}</span>
{/if}
<span class="font-normal text-muted-foreground tabular-nums">
	{group.rows.length.toLocaleString('en-US')}
</span>
