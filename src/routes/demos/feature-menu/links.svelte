<script lang="ts">
	import FeatureMenu from '$lib/registry/blocks/feature-menu/feature-menu.svelte';
	import { demoModules } from '$lib/registry/blocks/feature-menu/demo-data.js';

	let last = $state('');
</script>

<div class="flex flex-col items-start gap-2">
	<FeatureMenu
		modules={demoModules}
		href={(screen, module) => `/${module.id}/${screen.id}`}
		onNavigate={(screen, module) => (last = `/${module.id}/${screen.id}`)}
	/>
	<p class="text-xs text-muted-foreground">
		Screens render as links. A plain click calls onNavigate: {last || 'nothing yet'}. Cmd or Ctrl
		click opens the link instead.
	</p>
</div>
