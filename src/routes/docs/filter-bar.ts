import Basic from '../demos/filter-bar/basic.svelte';
import Fields from '../demos/filter-bar/fields.svelte';
import Preset from '../demos/filter-bar/preset.svelte';
import type { ItemDocs } from './types.js';

const DIR = 'src/routes/demos/filter-bar';

const docs: ItemDocs = {
	lead: 'A stack of filter rows, each with a field, a condition and a value, plus a function that applies them to your rows.',
	setup: [
		{
			text: 'The item ships with `filter-bar-data.ts`, sample tasks and fields for the demo. Delete it once the bar uses your own fields.'
		}
	],
	usage: [
		{
			lang: 'svelte',
			code: `<script lang="ts">
  import FilterBar from '#lib/components/filter-bar/filter-bar.svelte';
  import { matchRules } from '#lib/components/filter-bar/filters.js';
  import type { FilterBarData, FilterRule } from '#lib/components/filter-bar/types.js';

  type Pet = { name: string; age: number | null };
  const pets: Pet[] = [{ name: 'Biscuit', age: 4 }];

  const data: FilterBarData<Pet> = {
    fields: [{ id: 'name', label: 'Name', type: 'text', get: (p) => p.name }]
  };

  let filters = $state<FilterRule[]>([]);
  const shown = $derived(matchRules(pets, filters, data.fields));
</script>

<FilterBar {data} bind:value={filters} />`
		}
	],
	features: [
		{
			title: 'Fields',
			items: [
				'`option` fields pick one or many tinted chips, with an optional icon per option',
				'`number` fields compare or take a range, with an optional `unit`',
				'`text` fields match with contains, is, starts with and ends with',
				'Each field reads its value from a row with `get`'
			]
		},
		{
			title: 'Rows',
			items: [
				'Each filter is a button group: field, condition, value and a menu',
				'The menu duplicates or removes the filter',
				'The add button opens a searchable field list',
				'A new filter opens its condition menu'
			]
		},
		{
			title: 'Applying',
			items: [
				'`matchRules` keeps the rows that pass every filter',
				'A filter with no condition or no value yet matches every row',
				'Rules for fields that no longer exist are ignored',
				'`empty` and `not-empty` conditions need no value'
			]
		}
	],
	examples: [
		{
			id: 'basic',
			title: 'Basic',
			description: 'Bind `value` and pass it to `matchRules` with your rows and fields.',
			component: Basic,
			file: `${DIR}/basic.svelte`
		},
		{
			id: 'preset',
			title: 'Starting filters',
			description:
				'Start with rules set. A rule is `{ id, field, op, value }`; the value depends on the condition.',
			component: Preset,
			file: `${DIR}/preset.svelte`
		},
		{
			id: 'fields',
			title: 'Your own fields',
			description: 'Describe one field of each type, with a `get` that reads the row.',
			component: Fields,
			file: `${DIR}/fields.svelte`
		}
	],
	api: [
		{
			title: 'FilterBar',
			rows: [
				{
					name: 'data',
					type: 'FilterBarData<Row>',
					description: 'The fields the user can filter by: `{ fields: FilterField<Row>[] }`.'
				},
				{
					name: 'value',
					type: 'FilterRule[]',
					default: '[]',
					description: 'The filters, in order. Bindable.'
				},
				{
					name: 'addLabel',
					type: 'string',
					default: "'Add filter'",
					description: 'Accessible name and tooltip of the add button.'
				},
				{ name: 'class', type: 'string', description: 'Added to the wrapper.' },
				{
					name: 'ref',
					type: 'HTMLDivElement | null',
					description: 'Bindable. The wrapper also takes the attributes of a `div`.'
				}
			]
		},
		{
			title: 'FilterField',
			description: 'A union on `type`. All three share `id`, `label` and an optional `icon`.',
			rows: [
				{
					name: 'type',
					type: "'option' | 'number' | 'text'",
					description: 'Sets the conditions and the value editor.'
				},
				{
					name: 'get',
					type: '(row: Row) => value',
					description:
						'Reads the field from a row: a string for option and text, a number for number. `null` or `undefined` counts as empty.'
				},
				{
					name: 'options',
					type: 'FilterOption[]',
					description:
						'Option fields only. Each is `{ value, label, tone?, icon? }`; `tone` is `neutral`, `red`, `amber`, `emerald`, `sky` or `violet`.'
				},
				{ name: 'unit', type: 'string', description: 'Number fields only. Shown after the number.' }
			]
		},
		{
			title: 'FilterRule',
			rows: [
				{ name: 'id', type: 'string', description: 'A unique id for the rule.' },
				{ name: 'field', type: 'string', description: 'The `id` of the field.' },
				{
					name: 'op',
					type: 'FilterOperator',
					description: 'The condition. Without it the rule matches every row.'
				},
				{
					name: 'value',
					type: 'FilterValue',
					description:
						'Option operators take `string[]`, number operators a number, `between` a `[from, to]` pair, text operators a string.'
				}
			]
		},
		{
			title: 'matchRules',
			rows: [
				{
					name: 'matchRules',
					type: '(rows: Row[], rules: FilterRule[], fields: FilterField<Row>[]) => Row[]',
					description: 'Rows that pass every finished rule.'
				}
			]
		}
	]
};

export default docs;
