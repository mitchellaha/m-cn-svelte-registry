<script lang="ts">
	import SearchIcon from '@lucide/svelte/icons/search';
	import { Button } from '#lib/components/ui/button/index.js';
	import CommandPalette from '$lib/registry/blocks/command-palette/command-palette.svelte';
	import { demoCommandData } from '$lib/registry/blocks/command-palette/demo-data.js';

	let open = $state(false);
</script>

<Button variant="outline" onclick={() => (open = true)}>
	<SearchIcon data-icon="inline-start" />
	Find anything
</Button>

<CommandPalette
	data={demoCommandData}
	bind:open
	shortcut={false}
	onSelect={() => {}}
	labels={{
		title: 'Find anything',
		description: 'Search screens and commands.',
		placeholder: 'Search…',
		empty: 'Nothing found.',
		screens: 'Go to',
		actions: 'Do'
	}}
/>
