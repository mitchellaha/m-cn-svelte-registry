<script lang="ts">
	import { onMount } from 'svelte';
	import SearchIcon from '@lucide/svelte/icons/search';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import CommandPalette, { isApplePlatform } from './command-palette.svelte';
	import { demoCommandData } from './demo-data.js';

	let open = $state(false);

	// Unknown until mount, so the prerendered page shows no shortcut rather than the wrong one.
	let apple = $state<boolean | null>(null);
	onMount(() => {
		apple = isApplePlatform();
	});
</script>

<Button
	variant="outline"
	class="w-56 justify-start font-normal text-muted-foreground"
	onclick={() => (open = true)}
>
	<SearchIcon data-icon="inline-start" />
	Search…
	{#if apple !== null}<Kbd class="ml-auto">{apple ? '⌘' : 'Ctrl+'}K</Kbd>{/if}
</Button>

<CommandPalette data={demoCommandData} bind:open onSelect={() => {}} />
