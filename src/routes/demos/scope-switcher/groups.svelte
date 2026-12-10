<script lang="ts">
	import ScopeSwitcher from '$lib/registry/blocks/scope-switcher/scope-switcher.svelte';
	import { demoGroups, demoProjects } from '$lib/registry/blocks/scope-switcher/demo-data.js';

	let selected = $state<string[]>(demoGroups[0].itemIds);
	let created = $state(0);
</script>

<div class="flex flex-col items-start gap-2">
	<ScopeSwitcher
		items={demoProjects}
		groups={demoGroups}
		bind:selected
		onCreateGroup={() => created++}
	/>
	<p class="text-xs text-muted-foreground">
		Picking every item of a group shows the group name. "Create new group" clicked {created} times.
	</p>
</div>
