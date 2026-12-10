<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.js';
	import { SidePanel } from '$lib/registry/ui/side-panel/index.js';

	let open = $state(false);
</script>

<div class="flex h-72 overflow-hidden rounded-lg border bg-muted/40">
	<div class="flex flex-1 flex-col items-start gap-3 p-4">
		<Button variant="outline" onclick={() => (open = !open)}>
			{open ? 'Close' : 'Open'} panel
		</Button>
		<p class="text-xs text-muted-foreground">open = {open}</p>
	</div>
	<SidePanel bind:open title="Activity" width="16rem" class="border-l">
		<ul class="flex flex-col divide-y text-xs">
			{#each ['Route 12 started', 'Unit 1019 checked in', 'Inspection passed'] as item (item)}
				<li class="px-4 py-3">{item}</li>
			{/each}
		</ul>
	</SidePanel>
</div>
