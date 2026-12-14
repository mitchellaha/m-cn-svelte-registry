<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';

	/** `ref` and the attributes go to whichever root is showing: the docked aside, the sheet or the drawer. */
	export type SidePanelProps = WithElementRef<
		Omit<HTMLAttributes<HTMLElement>, 'title' | 'children'>
	> & {
		open?: boolean;
		title: string;
		description?: string;
		/** Buttons in the header, before the close button. */
		actions?: Snippet;
		children?: Snippet;
		/** Edge it sits on: right of the page, or below it. Below 1024px a right panel is a sheet and a bottom one a drawer you can swipe away. */
		side?: 'right' | 'bottom';
		/** Width of a right panel, docked and as a sheet above 640px. */
		width?: string;
		/** Height of a bottom panel, docked (of its container) and as a sheet (of the screen). */
		height?: string;
		/** Docked or overlay, decided by the parent. Without it the panel docks from 1024px up. */
		docked?: boolean;
		closeLabel?: string;
		/** The scrolling body element, for content portaled in from elsewhere. Null while closed. */
		bodyRef?: HTMLElement | null;
		class?: string;
	};
</script>

<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import XIcon from '@lucide/svelte/icons/x';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Drawer from '#lib/components/ui/drawer/index.js';
	import * as Sheet from '#lib/components/ui/sheet/index.js';
	import { cn } from '#lib/utils.js';

	let {
		open = $bindable(false),
		title,
		description,
		actions,
		children,
		side = 'right',
		width = '22rem',
		height = '40%',
		docked,
		closeLabel = 'Close',
		bodyRef = $bindable(null),
		ref = $bindable(null),
		class: className,
		style,
		...restProps
	}: SidePanelProps = $props();

	// Sheet and Drawer type their attributes more narrowly than HTML does (no `null`).
	const overlayProps = $derived(restProps as Record<string, unknown>);

	// Docks beside or below the page at 1024px and up; below it a right panel is a sheet and a
	// bottom panel a drawer. False during prerender, so the server renders it closed.
	const wide = new MediaQuery('min-width: 1024px', false);
	const isDocked = $derived(docked ?? wide.current);
	const descriptionId = $props.id();
</script>

{#snippet body(overlay: 'sheet' | 'drawer' | null)}
	<div class="flex h-12 shrink-0 items-center gap-1 border-b ps-4 pe-2">
		<div class="min-w-0 flex-1">
			{#if overlay === 'sheet'}
				<Sheet.Title class="truncate text-sm font-semibold">{title}</Sheet.Title>
			{:else if overlay === 'drawer'}
				<Drawer.Title class="truncate text-sm font-semibold">{title}</Drawer.Title>
			{:else}
				<h2 class="truncate font-(family-name:--font-heading) text-sm font-semibold">{title}</h2>
			{/if}
		</div>
		{@render actions?.()}
		<Button variant="ghost" size="icon-sm" aria-label={closeLabel} onclick={() => (open = false)}>
			<XIcon />
		</Button>
	</div>
	{#if description && !overlay}<p id={descriptionId} class="sr-only">{description}</p>{/if}
	<div bind:this={bodyRef} class="flex min-h-0 flex-1 flex-col overflow-y-auto">
		{@render children?.()}
	</div>
{/snippet}

{#if isDocked}
	{#if open}
		<aside
			bind:this={ref}
			data-slot="side-panel"
			aria-label={title}
			aria-describedby={description ? descriptionId : undefined}
			class={cn('flex shrink-0 flex-col overflow-hidden bg-background', className)}
			{style}
			style:width={side === 'right' ? width : undefined}
			style:height={side === 'bottom' ? height : undefined}
			{...restProps}
		>
			{@render body(null)}
		</aside>
	{/if}
{:else if side === 'bottom'}
	<Drawer.Root bind:open>
		<Drawer.Content
			bind:ref={() => ref as HTMLDivElement | null, (el) => (ref = el)}
			data-slot="side-panel"
			class="h-(--side-panel-height)"
			style="--side-panel-height: {height};{style ?? ''}"
			{...overlayProps}
		>
			{#if description}
				<Drawer.Description class="sr-only">{description}</Drawer.Description>
			{/if}
			<div class="flex min-h-0 flex-1 flex-col">{@render body('drawer')}</div>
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
			{#if description}
				<Sheet.Description class="sr-only">{description}</Sheet.Description>
			{/if}
			{@render body('sheet')}
		</Sheet.Content>
	</Sheet.Root>
{/if}
