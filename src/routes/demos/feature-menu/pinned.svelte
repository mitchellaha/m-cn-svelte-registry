<script lang="ts">
	import FeatureMenu from '$lib/registry/blocks/feature-menu/feature-menu.svelte';
	import { demoModules } from '$lib/registry/blocks/feature-menu/demo-data.js';

	let pinned = $state<string[]>(['today', 'fleet']);
</script>

<div class="flex flex-col items-start gap-2">
	<FeatureMenu modules={demoModules} bind:pinned />
	<p class="text-xs text-muted-foreground">pinned: {pinned.join(', ') || 'none'}</p>
</div>
