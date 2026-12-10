<script lang="ts">
	import ScopeSwitcher from '$lib/registry/blocks/scope-switcher/scope-switcher.svelte';
	import { demoProjects } from '$lib/registry/blocks/scope-switcher/demo-data.js';

	let selected = $state<string[]>(['p-214']);
</script>

<div class="flex flex-col items-start gap-2">
	<ScopeSwitcher items={demoProjects} bind:selected />
	<p class="text-xs text-muted-foreground">
		selected: {selected.length ? selected.join(', ') : 'none (everything in scope)'}
	</p>
</div>
