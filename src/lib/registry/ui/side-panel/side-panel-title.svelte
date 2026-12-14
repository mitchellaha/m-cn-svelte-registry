<!-- The panel's name, for the header and for screen readers. -->
<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import * as Drawer from '#lib/components/ui/drawer/index.js';
	import * as Sheet from '#lib/components/ui/sheet/index.js';
	import { type WithElementRef, cn } from '#lib/utils.js';
	import { useSidePanel } from './state.svelte.js';

	const uid = $props.id();
	let {
		ref = $bindable(null),
		id,
		class: className,
		children,
		...restProps
	}: WithElementRef<HTMLAttributes<HTMLHeadingElement>> = $props();

	const panel = useSidePanel();
	const ownId = $derived(id ?? uid);
	// Sheet and Drawer type their attributes more narrowly than HTML does (no `null`).
	const shared = $derived({
		...(restProps as Record<string, unknown>),
		id: ownId,
		class: cn('min-w-0 flex-1 truncate text-sm font-semibold', className)
	});

	// A docked panel takes its name from here; a sheet and a drawer do it themselves.
	$effect(() => {
		panel.titleId = ownId;
		return () => (panel.titleId = undefined);
	});
</script>

{#if panel.layout === 'sheet'}
	<Sheet.Title bind:ref data-slot="side-panel-title" {...shared}>
		{@render children?.()}
	</Sheet.Title>
{:else if panel.layout === 'drawer'}
	<Drawer.Title bind:ref data-slot="side-panel-title" {...shared}>
		{@render children?.()}
	</Drawer.Title>
{:else}
	<h2
		bind:this={ref}
		data-slot="side-panel-title"
		{...restProps}
		id={ownId}
		class={cn('cn-font-heading min-w-0 flex-1 truncate text-sm font-semibold', className)}
	>
		{@render children?.()}
	</h2>
{/if}
