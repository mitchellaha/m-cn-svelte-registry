<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { AppShellPanel, AppShellRegion } from './types.js';

	export type ShellPanelProps = {
		/** Open it with `useAppShell().open(id)`, or `bind:panel` / `bind:bottomPanel` on AppShell. */
		id: AppShellPanel;
		/** Beside the page (default) or below it. A bottom panel can be open alongside a right one. */
		region?: AppShellRegion;
		/** Shown in the panel header while this panel is open. */
		title: string;
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { Portal } from 'bits-ui';
	import { useAppShell } from './context.js';

	let { id, region = 'right', title, children }: ShellPanelProps = $props();

	const shell = useAppShell();

	// False when another ShellPanel already has this id, so duplicates don't stack in the panel.
	let registered = $state(false);

	$effect(() => {
		const unregister = shell.register(id, region, () => title);
		registered = unregister !== null;
		return unregister ?? undefined;
	});
</script>

<!-- Place it anywhere inside <AppShell>; while its id is open, the children render in the panel. -->
{#if registered && shell.isOpen(id)}
	{@const target = shell.body(region)}
	{#if target}
		<Portal to={target}>{@render children?.()}</Portal>
	{/if}
{/if}
