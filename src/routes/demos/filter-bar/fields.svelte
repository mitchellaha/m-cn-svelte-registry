<script lang="ts">
	import FilterBar from '$lib/registry/blocks/filter-bar/filter-bar.svelte';
	import { matchRules } from '$lib/registry/blocks/filter-bar/filters.js';
	import type { FilterBarData, FilterRule } from '$lib/registry/blocks/filter-bar/types.js';

	type Pet = { name: string; kind: string; age: number | null };

	const pets: Pet[] = [
		{ name: 'Biscuit', kind: 'dog', age: 4 },
		{ name: 'Miso', kind: 'cat', age: 9 },
		{ name: 'Pip', kind: 'bird', age: null },
		{ name: 'Rex', kind: 'dog', age: 11 }
	];

	// One field of each type. `get` reads the field's value from a row.
	const data: FilterBarData<Pet> = {
		fields: [
			{
				id: 'kind',
				label: 'Kind',
				type: 'option',
				options: [
					{ value: 'dog', label: 'Dog', tone: 'amber' },
					{ value: 'cat', label: 'Cat', tone: 'sky' },
					{ value: 'bird', label: 'Bird', tone: 'emerald' }
				],
				get: (p) => p.kind
			},
			{ id: 'age', label: 'Age', type: 'number', unit: 'yr', get: (p) => p.age },
			{ id: 'name', label: 'Name', type: 'text', get: (p) => p.name }
		]
	};

	let filters = $state<FilterRule[]>([]);
	const shown = $derived(matchRules(pets, filters, data.fields));
</script>

<div class="flex flex-col gap-3">
	<FilterBar {data} bind:value={filters} addLabel="Add pet filter" />
	<p class="text-xs text-muted-foreground">
		{shown.map((p) => p.name).join(', ') || 'No pets match.'}
	</p>
</div>
