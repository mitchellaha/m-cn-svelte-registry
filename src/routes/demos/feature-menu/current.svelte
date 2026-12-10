<script lang="ts">
	import FeatureMenu from '$lib/registry/blocks/feature-menu/feature-menu.svelte';
	import { demoModules } from '$lib/registry/blocks/feature-menu/demo-data.js';

	let current = $state('daily-logs');
</script>

<div class="flex flex-col items-start gap-2">
	<FeatureMenu modules={demoModules} {current} onNavigate={(screen) => (current = screen.id)} />
	<p class="text-xs text-muted-foreground">
		The trigger shows the current screen and the menu opens on its module.
	</p>
</div>
