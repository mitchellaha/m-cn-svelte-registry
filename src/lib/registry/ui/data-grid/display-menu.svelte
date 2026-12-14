<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';
	import type { Density } from './data-grid.js';

	export type DisplayMenuColumn = { id: string; label: string };

	/** `class`, `ref` and the button's attributes go to the default trigger; a custom `trigger` ignores them. */
	export type DisplayMenuProps = WithElementRef<
		Omit<HTMLButtonAttributes, 'children'>,
		HTMLButtonElement
	> & {
		/** Bindable. */
		density?: Density;
		/** Names a switch under the density, such as "Row detail". Without it there is no switch. */
		detailLabel?: string;
		/** The switch's state. Bindable. */
		detail?: boolean;
		/** Columns the user may show or hide, as chips. Without it there are no chips. */
		columns?: DisplayMenuColumn[];
		/** Ids of the columns that show. Bindable. */
		visible?: string[];
		/** Text of the default button, and its accessible name. */
		label?: string;
		/** Your own button in place of the default one. Spread `props` onto it. */
		trigger?: Snippet<[Record<string, unknown>]>;
		/** Your own fields, under the density and the switch. */
		children?: Snippet;
	};
</script>

<script lang="ts">
	import { mergeProps } from 'bits-ui';
	import CheckIcon from '@lucide/svelte/icons/check';
	import SlidersHorizontalIcon from '@lucide/svelte/icons/sliders-horizontal';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import * as ToggleGroup from '#lib/components/ui/toggle-group/index.js';
	import DensitySelect from './density-select.svelte';

	/** A grid's view settings in one popover: density, an optional switch and optional column chips. */
	let {
		density = $bindable('comfortable'),
		detailLabel,
		detail = $bindable(false),
		columns,
		visible = $bindable([]),
		label = 'Display',
		trigger,
		children,
		ref = $bindable(null),
		...restProps
	}: DisplayMenuProps = $props();

	const uid = $props.id();
</script>

<Popover.Root>
	<Popover.Trigger>
		{#snippet child({ props })}
			{#if trigger}
				{@render trigger(props)}
			{:else}
				<Button
					bind:ref
					data-grid="display-menu"
					{...mergeProps(restProps as Record<string, unknown>, props)}
					variant="outline"
					size="sm"
				>
					<SlidersHorizontalIcon data-icon="inline-start" />
					{label}
				</Button>
			{/if}
		{/snippet}
	</Popover.Trigger>
	<Popover.Content align="end" class="flex w-72 flex-col gap-3 p-3">
		<div class="flex flex-col gap-3">
			<span class="text-xs font-medium text-muted-foreground">Table</span>
			<Field.Field orientation="horizontal">
				<Field.Label for="{uid}-density">Density</Field.Label>
				<DensitySelect id="{uid}-density" align="end" bind:value={density} />
			</Field.Field>
			{#if detailLabel}
				<Field.Field orientation="horizontal">
					<Field.Label for="{uid}-detail">{detailLabel}</Field.Label>
					<Switch id="{uid}-detail" bind:checked={detail} />
				</Field.Field>
			{/if}
			{@render children?.()}
		</div>
		{#if columns?.length}
			<div class="-mx-3 border-t"></div>
			<div class="flex flex-col gap-2">
				<span class="text-xs font-medium text-muted-foreground">Display properties</span>
				<ToggleGroup.Root
					type="multiple"
					variant="outline"
					size="sm"
					spacing={1}
					class="flex-wrap"
					value={visible}
					onValueChange={(ids: string[]) => (visible = ids)}
				>
					{#each columns as column (column.id)}
						<ToggleGroup.Item value={column.id} class="rounded-full">
							{#if visible.includes(column.id)}<CheckIcon />{/if}
							{column.label}
						</ToggleGroup.Item>
					{/each}
				</ToggleGroup.Root>
			</div>
		{/if}
	</Popover.Content>
</Popover.Root>
