<script lang="ts">
	import SearchIcon from '@lucide/svelte/icons/search';
	import { Button } from '#lib/components/ui/button/index.js';
	import CommandPalette from '$lib/registry/blocks/command-palette/command-palette.svelte';
	import type { CommandPaletteSelection } from '$lib/registry/blocks/command-palette/types.js';
	import { demoCommandData } from '$lib/registry/blocks/command-palette/demo-data.js';

	let open = $state(false);
	let picked = $state('');

	function onSelect(selection: CommandPaletteSelection) {
		picked =
			selection.type === 'screen'
				? `screen ${selection.module.label} / ${selection.screen.label}`
				: `action ${selection.action.label}`;
	}
</script>

<div class="flex flex-col items-start gap-2">
	<Button variant="outline" onclick={() => (open = true)}>
		<SearchIcon data-icon="inline-start" />
		Open palette
	</Button>
	<p class="text-xs text-muted-foreground">picked: {picked || 'nothing yet'}</p>
</div>

<CommandPalette data={demoCommandData} bind:open shortcut={false} {onSelect} />
