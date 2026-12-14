<!-- The outermost sections: where you are, and the way to the rest. -->
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn, type WithElementRef } from '#lib/utils.js';
	import GroupLabel from './group-label.svelte';
	import { useDataGrid } from './state.svelte.js';

	let {
		ref = $bindable(null),
		class: className,
		...restProps
	}: WithElementRef<Omit<HTMLAttributes<HTMLElement>, 'children'>> = $props();

	const grid = useDataGrid();
</script>

{#if grid.groups.length}
	<nav
		bind:this={ref}
		data-slot="data-grid-group-nav"
		aria-label="Jump to a section"
		class={cn(
			'-my-1 flex min-w-0 flex-1 [scrollbar-width:none] gap-0.5 overflow-x-auto py-1',
			className
		)}
		{...restProps}
	>
		{#each grid.groups as group (group.key)}
			{@const current = group.key === grid.here}
			<button
				type="button"
				aria-current={current ? 'true' : undefined}
				class={cn(
					'flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-xs transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50',
					current ? 'bg-muted font-medium hover:bg-muted' : 'text-muted-foreground'
				)}
				onclick={() => grid.table?.jump(group.key)}
			>
				<GroupLabel {group} />
			</button>
		{/each}
	</nav>
{/if}
