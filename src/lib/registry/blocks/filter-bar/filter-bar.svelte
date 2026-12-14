<script lang="ts" module>
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';
	import type { FilterBarData, FilterRule } from './types.js';

	export type FilterBarProps<Row> = WithElementRef<
		Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'value'>
	> & {
		data: FilterBarData<Row>;
		/** The filters, in order. Bindable. Filter rows with `matchRules` from `filters.ts`. */
		value?: FilterRule[];
		/** Accessible name and tooltip of the add button. */
		addLabel?: string;
	};
</script>

<script lang="ts" generics="Row">
	import { tick } from 'svelte';
	import ListFilterPlusIcon from '@lucide/svelte/icons/list-filter-plus';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Command from '#lib/components/ui/command/index.js';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import { cn } from '#lib/utils.js';
	import FilterRow from './filter-row.svelte';
	import { ruleId } from './filters.js';

	let {
		ref = $bindable(null),
		data,
		value = $bindable([]),
		addLabel = 'Add filter',
		class: className,
		...restProps
	}: FilterBarProps<Row> = $props();

	let addOpen = $state(false);
	// Only a filter the user just added opens its condition menu; nothing opens on mount.
	let conditionFor = $state<string | null>(null);
	// Set while the add menu closes after a pick, so it does not pull focus back to its button.
	let justAdded = false;

	const fieldOf = (id: string) => data.fields.find((f) => f.id === id);

	async function add(field: string) {
		const rule: FilterRule = { id: ruleId(), field };
		value = [...value, rule];
		justAdded = true;
		addOpen = false;
		await tick();
		conditionFor = rule.id;
	}

	const update = (rule: FilterRule) => (value = value.map((r) => (r.id === rule.id ? rule : r)));
	const remove = (id: string) => (value = value.filter((r) => r.id !== id));
	function duplicate(rule: FilterRule) {
		const i = value.findIndex((r) => r.id === rule.id);
		const copy = { ...rule, id: ruleId(), value: $state.snapshot(rule.value) };
		value = [...value.slice(0, i + 1), copy, ...value.slice(i + 1)];
	}
</script>

<div
	bind:this={ref}
	data-slot="filter-bar"
	class={cn('flex flex-col items-start gap-2', className)}
	{...restProps}
>
	{#each value as rule (rule.id)}
		{@const field = fieldOf(rule.field)}
		{#if field}
			<FilterRow
				{rule}
				{field}
				fields={data.fields}
				bind:conditionOpen={
					() => conditionFor === rule.id, (open) => (conditionFor = open ? rule.id : null)
				}
				onChange={update}
				onRemove={() => remove(rule.id)}
				onDuplicate={() => duplicate(rule)}
			/>
		{/if}
	{/each}
	<Popover.Root bind:open={addOpen}>
		<Popover.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline" size="icon" aria-label={addLabel} title={addLabel}>
					<ListFilterPlusIcon />
				</Button>
			{/snippet}
		</Popover.Trigger>
		<!-- Focus moves into the new filter's condition menu, so do not hand it back to this button. -->
		<Popover.Content
			align="start"
			class="w-52 p-0"
			onCloseAutoFocus={(e) => {
				if (justAdded) e.preventDefault();
				justAdded = false;
			}}
		>
			<Command.Root disableInitialScroll>
				<Command.Input placeholder="Filter by..." />
				<Command.List>
					<Command.Empty>No field.</Command.Empty>
					<Command.Group>
						{#each data.fields as f (f.id)}
							<Command.Item value="{f.label} {f.id}" onSelect={() => add(f.id)}>
								{#if f.icon}<f.icon />{/if}
								{f.label}
							</Command.Item>
						{/each}
					</Command.Group>
				</Command.List>
			</Command.Root>
		</Popover.Content>
	</Popover.Root>
</div>
