<script lang="ts">
	import FeatureMenu from '$lib/registry/blocks/feature-menu/feature-menu.svelte';
	import { demoModules } from '$lib/registry/blocks/feature-menu/demo-data.js';
</script>

<FeatureMenu
	modules={demoModules}
	labels={{
		trigger: 'Go to…',
		search: 'Search screens…',
		modules: 'Areas',
		pinned: 'Favourites',
		pinnedEmpty: 'Pin a screen to keep it here.',
		pin: (screen) => `Add ${screen} to favourites`,
		unpin: (screen) => `Remove ${screen} from favourites`
	}}
/>
