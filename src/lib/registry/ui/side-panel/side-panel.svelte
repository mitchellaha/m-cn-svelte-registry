<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';

	/** `ref` and the attributes go to whichever root is showing: the docked aside, the sheet or the drawer. */
	export type SidePanelProps = WithElementRef<HTMLAttributes<HTMLElement>> & {
		open?: boolean;
		/** Edge it sits on: right of the page, or below it. Below 1024px a right panel is a sheet and a bottom one a drawer you can swipe away. */
		side?: 'right' | 'bottom';
		/** Width of a right panel, docked and as a sheet above 640px. */
		width?: string;
		/** Height of a bottom panel, docked (of its container) and as a sheet (of the screen). */
		height?: string;
		/** Docked or overlay, decided by the parent. Without it the panel docks from 1024px up. */
		docked?: boolean;
		/** Classes for the docked panel. */
		class?: string;
	};
</script>

<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import * as Drawer from '#lib/components/ui/drawer/index.js';
	import * as Sheet from '#lib/components/ui/sheet/index.js';
	import { cn } from '#lib/utils.js';
	import { SidePanelState, setSidePanel } from './state.svelte.js';

	let {
		open = $bindable(false),
		side = 'right',
		width = '22rem',
		height = '40%',
		docked,
		ref = $bindable(null),
		class: className,
		style,
		children,
		...restProps
	}: SidePanelProps = $props();

	// Sheet and Drawer type their attributes more narrowly than HTML does (no `null`).
	const overlayProps = $derived(restProps as Record<string, unknown>);

	// Docks beside or below the page at 1024px and up; below it a right panel is a sheet and a
	// bottom panel a drawer. False during prerender, so the server renders it closed.
	const wide = new MediaQuery('min-width: 1024px', false);
	const layout = $derived(
		(docked ?? wide.current) ? 'docked' : side === 'bottom' ? 'drawer' : 'sheet'
	);

	const panel = setSidePanel(
		new SidePanelState({
			get layout() {
				return layout;
			},
			close: () => (open = false)
		})
	);
</script>

{#if layout === 'docked'}
	{#if open}
		<aside
			bind:this={ref}
			data-slot="side-panel"
			aria-labelledby={panel.titleId}
			aria-describedby={panel.descriptionId}
			class={cn('flex shrink-0 flex-col overflow-hidden bg-background', className)}
			{style}
			style:width={side === 'right' ? width : undefined}
			style:height={side === 'bottom' ? height : undefined}
			{...restProps}
		>
			{@render children?.()}
		</aside>
	{/if}
{:else if layout === 'drawer'}
	<Drawer.Root bind:open>
		<Drawer.Content
			bind:ref={() => ref as HTMLDivElement | null, (el) => (ref = el)}
			data-slot="side-panel"
			class="h-(--side-panel-height)"
			style="--side-panel-height: {height};{style ?? ''}"
			{...overlayProps}
		>
			<div class="flex min-h-0 flex-1 flex-col">{@render children?.()}</div>
		</Drawer.Content>
	</Drawer.Root>
{:else}
	<Sheet.Root bind:open>
		<Sheet.Content
			bind:ref={() => ref as HTMLDivElement | null, (el) => (ref = el)}
			data-slot="side-panel"
			side="right"
			showCloseButton={false}
			class="w-full gap-0 p-0 sm:max-w-(--side-panel-width)"
			style="--side-panel-width: {width};{style ?? ''}"
			{...overlayProps}
		>
			{@render children?.()}
		</Sheet.Content>
	</Sheet.Root>
{/if}
