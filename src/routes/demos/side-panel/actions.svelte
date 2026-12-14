<script lang="ts">
	import { onMount } from 'svelte';
	import SettingsIcon from '@lucide/svelte/icons/settings';
	import { Button } from '#lib/components/ui/button/index.js';
	import { SidePanel } from '$lib/registry/ui/side-panel/index.js';

	let open = $state(false);
	let clicks = $state(0);
	// Opens docked on wide screens; on narrow ones it would cover the page as a sheet.
	onMount(() => {
		open = matchMedia('(min-width: 1024px)').matches;
	});
</script>

<div class="flex h-72 overflow-hidden rounded-lg border bg-muted/40">
	<div class="flex flex-1 flex-col items-start gap-3 p-4">
		<Button variant="outline" onclick={() => (open = true)}>Open panel</Button>
		<p class="text-xs text-muted-foreground">Settings pressed {clicks} times</p>
	</div>
	<SidePanel
		bind:open
		title="Unit 1019"
		description="Details for unit 1019"
		width="16rem"
		closeLabel="Close details"
		class="border-l"
	>
		{#snippet actions()}
			<Button variant="ghost" size="icon-sm" aria-label="Settings" onclick={() => clicks++}>
				<SettingsIcon />
			</Button>
		{/snippet}
		<p class="p-4 text-xs text-muted-foreground">
			The header takes buttons before the close button.
		</p>
	</SidePanel>
</div>
