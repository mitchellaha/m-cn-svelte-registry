<script lang="ts">
	import AppHeader from '$lib/registry/blocks/app-header/app-header.svelte';
	import {
		demoGroups,
		demoModules,
		demoProjects,
		demoUser
	} from '$lib/registry/blocks/app-header/demo-data.js';

	let scope = $state<string[]>([]);
	let pinned = $state<string[]>(['today']);
	let current = $state('fleet');
</script>

<div class="flex flex-col gap-2">
	<AppHeader
		class="rounded-lg border"
		scopeItems={demoProjects}
		scopeGroups={demoGroups}
		bind:scope
		modules={demoModules}
		bind:pinned
		{current}
		user={demoUser}
		shortcut="l"
		onNavigate={(screen) => (current = screen.id)}
	/>
	<p class="text-xs text-muted-foreground">
		scope: {scope.join(', ') || 'all'}. pinned: {pinned.join(', ') || 'none'}. current: {current}.
	</p>
</div>
