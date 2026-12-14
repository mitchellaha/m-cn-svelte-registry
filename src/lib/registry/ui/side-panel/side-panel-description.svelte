<!-- What the panel is for. Read by screen readers only; pass `class="not-sr-only"` to show it. -->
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
	}: WithElementRef<HTMLAttributes<HTMLParagraphElement>> = $props();

	const panel = useSidePanel();
	const ownId = $derived(id ?? uid);
	// Sheet and Drawer type their attributes more narrowly than HTML does (no `null`).
	const shared = $derived({
		...(restProps as Record<string, unknown>),
		id: ownId,
		class: cn('sr-only', className)
	});

	// A docked panel takes its description from here; a sheet and a drawer do it themselves.
	$effect(() => {
		panel.descriptionId = ownId;
		return () => (panel.descriptionId = undefined);
	});
</script>

{#if panel.layout === 'sheet'}
	<Sheet.Description bind:ref data-slot="side-panel-description" {...shared}>
		{@render children?.()}
	</Sheet.Description>
{:else if panel.layout === 'drawer'}
	<Drawer.Description bind:ref data-slot="side-panel-description" {...shared}>
		{@render children?.()}
	</Drawer.Description>
{:else}
	<p bind:this={ref} data-slot="side-panel-description" {...shared}>
		{@render children?.()}
	</p>
{/if}
