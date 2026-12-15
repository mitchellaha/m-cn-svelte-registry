<!-- Named setups of the grid: pick one, save what you changed, or keep it under a new name. -->
<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import { mergeProps } from 'bits-ui';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import PlusIcon from '@lucide/svelte/icons/plus';
	import RotateCcwIcon from '@lucide/svelte/icons/rotate-ccw';
	import SaveIcon from '@lucide/svelte/icons/save';
	import TrashIcon from '@lucide/svelte/icons/trash-2';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import { cn } from '#lib/utils.js';
	import { useGrid } from './state.svelte.js';
	import type { GridView } from './types.js';

	let {
		ref = $bindable(null),
		class: className,
		views = $bindable(),
		value = $bindable(),
		...restProps
	}: Omit<ComponentProps<typeof Button>, 'children' | 'value'> & {
		/** Saving and deleting a view changes it, so bind it to keep them. */
		views: GridView[];
		/** Id of the view picked last. Defaults to the first. Bindable. */
		value?: string;
	} = $props();

	const grid = useGrid();
	const uid = $props.id();
	const view = $derived(views.find((v) => v.id === value) ?? views.at(0));
	const edited = $derived(!!view && !grid.matches(view));

	let naming = $state(false);
	let name = $state('');

	function pick(next: GridView) {
		value = next.id;
		grid.applyView(next);
	}

	function save() {
		if (!name.trim()) return;
		const next = { id: `view-${Date.now()}`, name: name.trim(), ...grid.setup };
		views = [...views, next];
		value = next.id;
		naming = false;
	}

	function drop() {
		if (!view) return;
		const at = views.indexOf(view);
		const rest = views.filter((v) => v !== view);
		views = rest;
		pick(rest[Math.max(0, at - 1)]);
	}
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger>
		{#snippet child({ props })}
			<Button
				bind:ref
				data-grid="view-menu"
				variant="ghost"
				size="sm"
				{...mergeProps(restProps as Record<string, unknown>, props)}
				class={cn('-ms-1 max-w-56 text-sm font-semibold', className)}
			>
				<span class="truncate">{view?.name ?? 'Views'}</span>
				{#if edited}<span class="font-normal text-muted-foreground">edited</span>{/if}
				<ChevronDownIcon data-icon="inline-end" />
			</Button>
		{/snippet}
	</DropdownMenu.Trigger>
	<DropdownMenu.Content align="start" class="w-56">
		<DropdownMenu.Group>
			<DropdownMenu.Label>Views</DropdownMenu.Label>
			<DropdownMenu.RadioGroup value={view?.id}>
				{#each views as item (item.id)}
					<DropdownMenu.RadioItem value={item.id} closeOnSelect onSelect={() => pick(item)}>
						<span class="truncate">{item.name}</span>
					</DropdownMenu.RadioItem>
				{/each}
			</DropdownMenu.RadioGroup>
		</DropdownMenu.Group>
		<DropdownMenu.Separator />
		{#if view && edited}
			<DropdownMenu.Item
				onSelect={() =>
					(views = views.map((v) => (v === view ? { id: v.id, name: v.name, ...grid.setup } : v)))}
			>
				<SaveIcon />Save changes
			</DropdownMenu.Item>
			<DropdownMenu.Item onSelect={() => grid.applyView(view)}>
				<RotateCcwIcon />Discard changes
			</DropdownMenu.Item>
		{/if}
		<DropdownMenu.Item
			onSelect={() => {
				name = '';
				naming = true;
			}}
		>
			<PlusIcon />Save as new view
		</DropdownMenu.Item>
		{#if view && views.length > 1}
			<DropdownMenu.Item variant="destructive" onSelect={drop}>
				<TrashIcon />Delete “{view.name}”
			</DropdownMenu.Item>
		{/if}
	</DropdownMenu.Content>
</DropdownMenu.Root>

<Dialog.Root bind:open={naming}>
	<Dialog.Content class="sm:max-w-sm">
		<form
			class="contents"
			onsubmit={(event) => {
				event.preventDefault();
				save();
			}}
		>
			<Dialog.Header>
				<Dialog.Title>Save as new view</Dialog.Title>
				<Dialog.Description>
					Keeps the sections, filters, sort and columns. Not the search.
				</Dialog.Description>
			</Dialog.Header>
			<div class="grid gap-2">
				<Label for="{uid}-name">Name</Label>
				<Input id="{uid}-name" bind:value={name} maxlength={60} />
			</div>
			<Dialog.Footer>
				<Button variant="outline" type="button" onclick={() => (naming = false)}>Cancel</Button>
				<Button type="submit" disabled={!name.trim()}>Save view</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
