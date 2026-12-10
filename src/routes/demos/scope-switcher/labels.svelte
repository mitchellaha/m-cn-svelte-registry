<script lang="ts">
	import UsersIcon from '@lucide/svelte/icons/users';
	import ScopeSwitcher from '$lib/registry/blocks/scope-switcher/scope-switcher.svelte';
	import type { ScopeItem } from '$lib/registry/blocks/scope-switcher/types.js';

	const crews: ScopeItem[] = [
		{ id: 'c-north', label: 'North crew' },
		{ id: 'c-south', label: 'South crew' },
		{ id: 'c-night', label: 'Night shift' }
	];

	let selected = $state<string[]>([]);
</script>

<ScopeSwitcher
	items={crews}
	bind:selected
	icon={UsersIcon}
	labels={{
		all: 'All crews',
		itemsHeading: 'Crews',
		searchItems: 'Filter crews…',
		empty: 'No crew matches.',
		selected: (count) => `${count} crews`
	}}
/>
