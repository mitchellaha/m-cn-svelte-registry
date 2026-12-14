<script lang="ts">
	import { onMount } from 'svelte';
	import SettingsIcon from '@lucide/svelte/icons/settings';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as SidePanel from '$lib/registry/ui/side-panel/index.js';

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
	<SidePanel.Root bind:open width="16rem" class="border-l">
		<SidePanel.Header>
			<SidePanel.Title>Unit 1019</SidePanel.Title>
			<Button variant="ghost" size="icon-sm" aria-label="Settings" onclick={() => clicks++}>
				<SettingsIcon />
			</Button>
			<SidePanel.Close aria-label="Close details" />
		</SidePanel.Header>
		<SidePanel.Description>Details for unit 1019</SidePanel.Description>
		<SidePanel.Content>
			<p class="p-4 text-xs text-muted-foreground">
				Buttons in the header go between the title and the close button.
			</p>
		</SidePanel.Content>
	</SidePanel.Root>
</div>
