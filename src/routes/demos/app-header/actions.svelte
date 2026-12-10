<script lang="ts">
	import AppHeader from '$lib/registry/blocks/app-header/app-header.svelte';
	import {
		demoActions,
		demoModules,
		demoProjects,
		demoUser
	} from '$lib/registry/blocks/app-header/demo-data.js';

	let paletteOpen = $state(false);
	let last = $state('');
</script>

<div class="flex flex-col gap-2">
	<AppHeader
		class="rounded-lg border"
		scopeItems={demoProjects}
		modules={demoModules}
		current="fleet"
		actions={demoActions}
		user={demoUser}
		shortcut={false}
		bind:paletteOpen
		onAction={(action) => (last = action.label)}
	/>
	<p class="text-xs text-muted-foreground">
		paletteOpen: {paletteOpen}. Last action: {last || 'none'}.
	</p>
</div>
