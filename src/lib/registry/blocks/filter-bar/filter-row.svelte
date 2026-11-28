<script lang="ts" generics="Row">
	import { tick } from 'svelte';
	import CopyIcon from '@lucide/svelte/icons/copy';
	import EllipsisVerticalIcon from '@lucide/svelte/icons/ellipsis-vertical';
	import Trash2Icon from '@lucide/svelte/icons/trash-2';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as ButtonGroup from '#lib/components/ui/button-group/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import { cn } from '#lib/utils.js';
	import OptionChip from './option-chip.svelte';
	import ValueEditor from './value-editor.svelte';
	import { OPERATORS, operatorLabel, valueKind, withOperator } from './filters.js';
	import type { FilterField, FilterOperator, FilterRule } from './types.js';

	let {
		rule,
		field,
		fields,
		conditionOpen = $bindable(false),
		onChange,
		onRemove,
		onDuplicate
	}: {
		rule: FilterRule;
		field: FilterField<Row>;
		fields: FilterField<Row>[];
		/** The condition menu. The bar opens it after a filter is added. */
		conditionOpen?: boolean;
		onChange: (rule: FilterRule) => void;
		onRemove: () => void;
		onDuplicate: () => void;
	} = $props();

	let valueOpen = $state(false);
	let valueButton = $state<HTMLElement | null>(null);

	const kind = $derived(rule.op ? valueKind(field.type, rule.op) : 'none');
	const chosen = $derived(
		field.type === 'option' && Array.isArray(rule.value)
			? field.options.filter((o) => (rule.value as string[]).includes(o.value))
			: []
	);
	const unit = $derived(field.type === 'number' && field.unit ? ` ${field.unit}` : '');

	const numberText = $derived.by(() => {
		if (kind === 'number' && typeof rule.value === 'number') return `${rule.value}${unit}`;
		if (kind === 'range' && Array.isArray(rule.value)) {
			const [from, to] = rule.value as [number | null, number | null];
			if (from === null && to === null) return '';
			return `${from ?? '…'} and ${to ?? '…'}${unit}`;
		}
		return '';
	});

	async function setOperator(op: FilterOperator) {
		const next = withOperator(rule, field.type, op);
		onChange(next);
		// A new condition that still needs a value goes straight to the value editor.
		if (valueKind(field.type, op) !== 'none' && rule.op !== op) {
			await tick();
			valueOpen = true;
		}
	}
</script>

<ButtonGroup.Root class="max-w-full">
	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline" class="bg-muted/50 dark:bg-muted/50">
					{#if field.icon}<field.icon data-icon="inline-start" />{/if}
					{field.label}
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="start" class="w-44">
			<DropdownMenu.Label>Field</DropdownMenu.Label>
			<DropdownMenu.RadioGroup
				value={field.id}
				onValueChange={(id) => id !== field.id && onChange({ id: rule.id, field: id })}
			>
				{#each fields as f (f.id)}
					<DropdownMenu.RadioItem value={f.id}>
						{#if f.icon}<f.icon />{/if}
						{f.label}
					</DropdownMenu.RadioItem>
				{/each}
			</DropdownMenu.RadioGroup>
		</DropdownMenu.Content>
	</DropdownMenu.Root>

	<DropdownMenu.Root bind:open={conditionOpen}>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Button
					{...props}
					variant="outline"
					class={cn(rule.op ? 'text-muted-foreground' : 'font-medium')}
				>
					{operatorLabel(field.type, rule.op) ?? 'Select condition'}
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="start" class="w-56">
			{#each OPERATORS[field.type] as o (o.op)}
				<DropdownMenu.Item
					class={cn(o.op === rule.op && 'font-medium')}
					onSelect={() => setOperator(o.op)}
				>
					{o.label}
				</DropdownMenu.Item>
			{/each}
		</DropdownMenu.Content>
	</DropdownMenu.Root>

	{#if kind !== 'none'}
		<Popover.Root bind:open={valueOpen}>
			<Popover.Trigger>
				{#snippet child({ props })}
					<Button {...props} bind:ref={valueButton} variant="outline" class="min-w-0 gap-1">
						{#if chosen.length}
							{#each chosen.slice(0, 2) as option (option.value)}
								<OptionChip {option} />
							{/each}
							{#if chosen.length > 2}
								<span class="text-muted-foreground tabular-nums">+{chosen.length - 2}</span>
							{/if}
						{:else if numberText}
							<span class="tabular-nums">{numberText}</span>
						{:else if kind === 'text' && typeof rule.value === 'string' && rule.value}
							<span class="max-w-40 truncate">“{rule.value}”</span>
						{:else}
							<span class="text-muted-foreground">Select value</span>
						{/if}
					</Button>
				{/snippet}
			</Popover.Trigger>
			<!-- Opened from the condition menu, so Bits would hand focus back there; keep it on this segment. -->
			<Popover.Content
				align="start"
				class="w-56 p-0"
				onCloseAutoFocus={(e) => {
					e.preventDefault();
					valueButton?.focus();
				}}
			>
				<ValueEditor
					{field}
					{kind}
					value={rule.value}
					onChange={(value) => onChange({ ...rule, value })}
					onDone={() => (valueOpen = false)}
				/>
			</Popover.Content>
		</Popover.Root>
	{/if}

	<DropdownMenu.Root>
		<DropdownMenu.Trigger>
			{#snippet child({ props })}
				<Button {...props} variant="outline" size="icon" aria-label="Filter options">
					<EllipsisVerticalIcon />
				</Button>
			{/snippet}
		</DropdownMenu.Trigger>
		<DropdownMenu.Content align="end" class="w-36">
			<DropdownMenu.Item onSelect={onDuplicate}><CopyIcon />Duplicate</DropdownMenu.Item>
			<DropdownMenu.Item variant="destructive" onSelect={onRemove}>
				<Trash2Icon />Remove
			</DropdownMenu.Item>
		</DropdownMenu.Content>
	</DropdownMenu.Root>
</ButtonGroup.Root>
