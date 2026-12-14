<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import * as SidePanel from '$lib/registry/ui/side-panel/index.js';

	let open = $state(false);
</script>

<div class="flex h-72 flex-col overflow-hidden rounded-lg border bg-muted/40">
	<div class="flex flex-1 items-start p-4">
		<Button variant="outline" onclick={() => (open = !open)}>
			{open ? 'Close' : 'Open'} panel
		</Button>
	</div>
	<SidePanel.Root bind:open side="bottom" height="50%" class="border-t">
		<SidePanel.Header>
			<SidePanel.Title>Notes</SidePanel.Title>
			<SidePanel.Close />
		</SidePanel.Header>
		<SidePanel.Content>
			<p class="p-4 text-xs text-muted-foreground">
				Docked below the page from 1024px; a drawer you can swipe away on narrower screens.
			</p>
		</SidePanel.Content>
	</SidePanel.Root>
</div>
