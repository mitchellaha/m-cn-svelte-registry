<script lang="ts">
	import CommandPalette from '$lib/registry/blocks/command-palette/command-palette.svelte';
	import { demoCommandData } from '$lib/registry/blocks/command-palette/demo-data.js';

	let open = $state(false);
</script>

<p class="text-sm text-muted-foreground">
	Press Cmd+E (Ctrl+E off Apple platforms). The palette is {open ? 'open' : 'closed'}.
</p>

<CommandPalette data={demoCommandData} bind:open shortcut="e" onSelect={() => {}} />
