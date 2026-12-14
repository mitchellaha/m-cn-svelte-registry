<script lang="ts" module>
	import type { ButtonProps } from '#lib/components/ui/button/index.js';

	export type SidePanelCloseProps = Omit<ButtonProps, 'href' | 'ref'> & {
		ref?: HTMLButtonElement | null;
	};
</script>

<!-- Closes the panel. Its name is "Close" unless you pass an `aria-label`; children replace the icon. -->
<script lang="ts">
	import XIcon from '@lucide/svelte/icons/x';
	import { Button } from '#lib/components/ui/button/index.js';
	import { useSidePanel } from './state.svelte.js';

	let {
		ref = $bindable(null),
		variant = 'ghost',
		size = 'icon-sm',
		onclick,
		children,
		...restProps
	}: SidePanelCloseProps = $props();

	const panel = useSidePanel();
</script>

<Button
	bind:ref
	data-slot="side-panel-close"
	{variant}
	{size}
	aria-label={children ? undefined : 'Close'}
	{...restProps as Record<string, unknown>}
	onclick={(e: MouseEvent) => {
		onclick?.(e as never);
		if (!e.defaultPrevented) panel.close();
	}}
>
	{#if children}{@render children()}{:else}<XIcon />{/if}
</Button>
