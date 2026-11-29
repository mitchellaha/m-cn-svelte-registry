<script lang="ts" module>
	import type {
		Invoice,
		InvoiceBoardData,
		InvoiceColumn,
		InvoiceGroupBy,
		InvoiceOutlook,
		InvoiceRange,
		InvoiceScope,
		IsoDate
	} from './types.js';
	import type { Density } from '$lib/registry/ui/data-grid/index.js';

	export type InvoiceBoardProps = {
		data: InvoiceBoardData;
		/** The day late counts and the timeline are measured from. Pass it for output that matches between server and browser. */
		today?: IsoDate | Date;
		/** Currency that foreign balances are converted into. */
		currency?: string;
		/** Quick filter in the first menu. Bindable. */
		scope?: InvoiceScope;
		/** Bindable. */
		groupBy?: InvoiceGroupBy;
		/** Months or quarters on the timeline. Bindable. */
		range?: InvoiceRange;
		/** Columns the user has hidden. Bindable. */
		hidden?: InvoiceColumn[];
		/** Row padding. Bindable. */
		density?: Density;
		/** The second line of each cell (contact, converted balance, due date, timeline labels, role). Off gives one-line rows. Bindable. */
		detail?: boolean;
		/** Ids of ticked rows. Bindable. */
		selected?: string[];
		/** Search text. Bindable. */
		query?: string;
		/** Key that focuses the search with Cmd on Apple platforms or Ctrl elsewhere. false turns it off. A command palette on the same key (as in `app-shell`) wins, so pass another key there. */
		searchShortcut?: string | false;
		searchPlaceholder?: string;
		/** Called by the next step button on a row that is your move. */
		onStep?: (invoice: Invoice) => void;
		class?: string;
	};
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import CheckIcon from '@lucide/svelte/icons/check';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import Columns3Icon from '@lucide/svelte/icons/columns-3';
	import InfoIcon from '@lucide/svelte/icons/info';
	import LayersIcon from '@lucide/svelte/icons/layers';
	import ListFilterIcon from '@lucide/svelte/icons/list-filter';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import { Kbd } from '#lib/components/ui/kbd/index.js';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import { Switch } from '#lib/components/ui/switch/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import * as ToggleGroup from '#lib/components/ui/toggle-group/index.js';
	import * as Tooltip from '#lib/components/ui/tooltip/index.js';
	import { cn } from '#lib/utils.js';
	import * as DataGrid from '$lib/registry/ui/data-grid/index.js';
	import GroupRow from './group-row.svelte';
	import InvoiceRow from './invoice-row.svelte';
	import {
		COLUMNS,
		GROUP_BYS,
		OUTLOOKS,
		SCOPES,
		dayNumber,
		inScope,
		matchesQuery,
		sections,
		timelinePeriods
	} from './invoice.js';

	let {
		data,
		today: todayProp,
		currency = 'USD',
		scope = $bindable('all'),
		groupBy = $bindable('stage'),
		range = $bindable('month'),
		hidden = $bindable([]),
		density = $bindable('comfortable'),
		detail = $bindable(true),
		selected = $bindable([]),
		query = $bindable(''),
		searchShortcut = 'k',
		searchPlaceholder = 'Search invoices, customers...',
		onStep,
		class: className
	}: InvoiceBoardProps = $props();

	const uid = $props.id();
	const today = $derived(dayNumber(todayProp ?? new Date()));
	const periods = $derived(timelinePeriods(today, range));

	// Filter menu: empty means no filter.
	let owners = $state<string[]>([]);
	let outlooks = $state<InvoiceOutlook[]>([]);
	let collapsed = $state<string[]>([]);

	const ownerNames = $derived([...new Set(data.invoices.map((i) => i.owner.name))].sort());
	const outlookIds = $derived(
		(Object.keys(OUTLOOKS) as InvoiceOutlook[]).filter((o) =>
			data.invoices.some((i) => i.outlook === o)
		)
	);
	// Only values still in the data filter, so one that left it cannot hide every row.
	const activeOwners = $derived(owners.filter((o) => ownerNames.includes(o)));
	const activeOutlooks = $derived(outlooks.filter((o) => outlookIds.includes(o)));
	const filterCount = $derived(activeOwners.length + activeOutlooks.length);

	const scopeCounts = $derived(
		Object.fromEntries(
			SCOPES.map((s) => [s.value, data.invoices.filter((i) => inScope(i, s.value, today)).length])
		) as Record<InvoiceScope, number>
	);

	const rows = $derived(
		data.invoices.filter(
			(i) =>
				inScope(i, scope, today) &&
				matchesQuery(i, query) &&
				(!activeOwners.length || activeOwners.includes(i.owner.name)) &&
				(!activeOutlooks.length || activeOutlooks.includes(i.outlook))
		)
	);
	const groups = $derived(sections(rows, data.groups, groupBy, today));

	const shown = (column: InvoiceColumn) => !hidden.includes(column);
	const columnCount = $derived(2 + COLUMNS.filter((c) => shown(c.id)).length);

	// The header box covers every matching row, collapsed or not.
	const rowIds = $derived(rows.map((i) => i.id));
	const selectedIds = $derived(new Set(selected));
	const selectedCount = $derived(rowIds.filter((id) => selectedIds.has(id)).length);

	function selectAll(on: boolean) {
		const ids = new Set(rowIds);
		selected = on ? [...new Set([...selected, ...rowIds])] : selected.filter((id) => !ids.has(id));
	}

	const toggleIn = <T,>(list: T[], value: T, on: boolean) =>
		on ? [...list, value] : list.filter((x) => x !== value);

	// Cmd on Apple platforms, Ctrl elsewhere, so macOS Ctrl+K (delete to end of line) still works.
	let apple = $state(true);
	let searchInput = $state<HTMLInputElement | null>(null);
	onMount(() => {
		const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
		apple = /Mac|iPhone|iPad|iPod/i.test(
			nav.userAgentData?.platform || nav.platform || nav.userAgent
		);
	});

	$effect(() => {
		if (!searchShortcut) return;
		const key = searchShortcut.toLowerCase();
		function onKeydown(event: KeyboardEvent) {
			const mod = apple ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
			// Skipped when something else took the key first, such as a command palette.
			if (event.key.toLowerCase() === key && mod && !event.altKey && !event.defaultPrevented) {
				event.preventDefault();
				searchInput?.focus();
				searchInput?.select();
			}
		}
		window.addEventListener('keydown', onKeydown);
		return () => window.removeEventListener('keydown', onKeydown);
	});
</script>

<!-- One box: the toolbar is a strip on top of the table, which runs edge to edge under it. -->
<DataGrid.Panel class={cn('flex flex-col overflow-hidden p-0', className)}>
	<div class="flex flex-wrap items-center gap-2 border-b p-2">
		<div class="flex min-w-0 flex-1 flex-wrap items-center gap-2">
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button {...props} variant="outline">
							<ListFilterIcon data-icon="inline-start" />
							{SCOPES.find((s) => s.value === scope)?.label}
							<span class="text-muted-foreground tabular-nums">{scopeCounts[scope]}</span>
							<ChevronDownIcon data-icon="inline-end" class="text-muted-foreground" />
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="start" class="w-52">
					<DropdownMenu.RadioGroup bind:value={scope}>
						{#each SCOPES as s (s.value)}
							<DropdownMenu.RadioItem value={s.value}>
								{s.label}
								<span class="ml-auto pr-5 text-muted-foreground tabular-nums">
									{scopeCounts[s.value]}
								</span>
							</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
			<DataGrid.Search
				bind:value={query}
				bind:ref={searchInput}
				placeholder={searchPlaceholder}
				class="min-w-48 flex-1 sm:max-w-xs"
			>
				{#if searchShortcut}
					<Kbd class="pointer-coarse:hidden">
						{apple ? '⌘' : 'Ctrl+'}{searchShortcut.toUpperCase()}
					</Kbd>
				{/if}
			</DataGrid.Search>
		</div>
		<div class="flex flex-wrap items-center gap-2">
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button {...props} variant="outline">
							<ListFilterIcon data-icon="inline-start" />
							Filter
							{#if filterCount}
								<span class="text-muted-foreground tabular-nums">{filterCount}</span>
							{/if}
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="end" class="w-52">
					<DropdownMenu.Group>
						<DropdownMenu.Label>Owner</DropdownMenu.Label>
						{#each ownerNames as name (name)}
							<DropdownMenu.CheckboxItem
								checked={owners.includes(name)}
								closeOnSelect={false}
								onCheckedChange={(on) => (owners = toggleIn(owners, name, on))}
							>
								{name}
							</DropdownMenu.CheckboxItem>
						{/each}
					</DropdownMenu.Group>
					<DropdownMenu.Separator />
					<DropdownMenu.Group>
						<DropdownMenu.Label>Expected</DropdownMenu.Label>
						{#each outlookIds as id (id)}
							<DropdownMenu.CheckboxItem
								checked={outlooks.includes(id)}
								closeOnSelect={false}
								onCheckedChange={(on) => (outlooks = toggleIn(outlooks, id, on))}
							>
								{OUTLOOKS[id].label}
							</DropdownMenu.CheckboxItem>
						{/each}
					</DropdownMenu.Group>
					{#if filterCount}
						<DropdownMenu.Separator />
						<DropdownMenu.Item onSelect={() => ((owners = []), (outlooks = []))}>
							Clear filters
						</DropdownMenu.Item>
					{/if}
				</DropdownMenu.Content>
			</DropdownMenu.Root>
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button {...props} variant="outline">
							<LayersIcon data-icon="inline-start" />
							<span class="text-muted-foreground">Group</span>
							{GROUP_BYS.find((g) => g.value === groupBy)?.label}
							<ChevronDownIcon data-icon="inline-end" class="text-muted-foreground" />
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="end" class="w-40">
					<DropdownMenu.RadioGroup bind:value={groupBy}>
						{#each GROUP_BYS as g (g.value)}
							<DropdownMenu.RadioItem value={g.value}>{g.label}</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
			<ToggleGroup.Root
				type="single"
				variant="outline"
				bind:value={() => range, (v) => v && (range = v as InvoiceRange)}
				aria-label="Timeline range"
			>
				<ToggleGroup.Item value="month">Month</ToggleGroup.Item>
				<ToggleGroup.Item value="quarter">Quarter</ToggleGroup.Item>
			</ToggleGroup.Root>
			<!-- The Display menu of bom-tree-grid and treasury-waterfall-grid, behind the columns button. -->
			<Popover.Root>
				<Popover.Trigger>
					{#snippet child({ props })}
						<Button {...props} variant="outline" size="icon" aria-label="Display" title="Display">
							<Columns3Icon />
						</Button>
					{/snippet}
				</Popover.Trigger>
				<Popover.Content align="end" class="flex w-72 flex-col gap-3 p-3">
					<div class="flex flex-col gap-3">
						<span class="text-xs font-medium text-muted-foreground">Table</span>
						<Field.Field orientation="horizontal">
							<Field.Label for="{uid}-density">Density</Field.Label>
							<DataGrid.DensitySelect id="{uid}-density" align="end" bind:value={density} />
						</Field.Field>
						<Field.Field orientation="horizontal">
							<Field.Label for="{uid}-detail">Row detail</Field.Label>
							<Switch id="{uid}-detail" bind:checked={detail} />
						</Field.Field>
					</div>
					<div class="-mx-3 border-t"></div>
					<div class="flex flex-col gap-2">
						<span class="text-xs font-medium text-muted-foreground">Display properties</span>
						<ToggleGroup.Root
							type="multiple"
							variant="outline"
							size="sm"
							spacing={1}
							class="flex-wrap"
							value={COLUMNS.filter((c) => shown(c.id)).map((c) => c.id)}
							onValueChange={(on: string[]) =>
								(hidden = COLUMNS.filter((c) => !on.includes(c.id)).map((c) => c.id))}
						>
							{#each COLUMNS as c (c.id)}
								<ToggleGroup.Item value={c.id} class="rounded-full">
									{#if shown(c.id)}<CheckIcon />{/if}
									{c.label}
								</ToggleGroup.Item>
							{/each}
						</ToggleGroup.Root>
					</div>
				</Popover.Content>
			</Popover.Root>
		</div>
	</div>

	<DataGrid.Viewport class="rounded-none border-0">
		<!-- Rules between columns; a group row is one cell, so it has none. -->
		<Table.Root
			class="min-w-[1080px] [&_td]:border-r [&_td:last-child]:border-r-0 [&_th]:border-r [&_th:last-child]:border-r-0"
		>
			<Table.Header class="bg-muted/50 [&_th]:h-10 [&_th]:font-normal [&_th]:text-muted-foreground">
				<Table.Row class="hover:bg-transparent">
					<Table.Head class="w-11 px-3">
						<Checkbox
							checked={rowIds.length > 0 && selectedCount === rowIds.length}
							indeterminate={selectedCount > 0 && selectedCount < rowIds.length}
							disabled={!rowIds.length}
							onCheckedChange={(on) => selectAll(on === true)}
							aria-label="Select all"
						/>
					</Table.Head>
					<Table.Head>Customer</Table.Head>
					{#if shown('balance')}<Table.Head class="w-32 text-right">Balance</Table.Head>{/if}
					{#if shown('status')}<Table.Head class="w-48">Status</Table.Head>{/if}
					{#if shown('timeline')}
						<Table.Head class="w-[24%] min-w-60">
							<span class="flex items-center gap-1.5">
								Timeline
								<Tooltip.Provider>
									<Tooltip.Root>
										<Tooltip.Trigger
											class="text-muted-foreground hover:text-foreground"
											aria-label="About the timeline"
										>
											<InfoIcon class="size-3.5" />
										</Tooltip.Trigger>
										<Tooltip.Content class="max-w-60 text-xs">
											Grey runs from issue to due date. Once late, the time past due shows in the
											status colour. The dot is the payment outlook.
										</Tooltip.Content>
									</Tooltip.Root>
								</Tooltip.Provider>
							</span>
						</Table.Head>
					{/if}
					{#if shown('expected')}<Table.Head class="w-32">Expected</Table.Head>{/if}
					{#if shown('next')}<Table.Head class="w-48">Next Step</Table.Head>{/if}
					{#if shown('owner')}<Table.Head class="w-44">Owner</Table.Head>{/if}
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#each groups as section (section.key)}
					{@const open = !collapsed.includes(section.key)}
					{#if groupBy !== 'none'}
						<GroupRow
							{section}
							{open}
							colspan={columnCount}
							compact={density === 'compact'}
							onToggle={() => (collapsed = toggleIn(collapsed, section.key, !open))}
						/>
					{/if}
					{#if open}
						{#each section.invoices as invoice (invoice.id)}
							<InvoiceRow
								{invoice}
								{today}
								{density}
								{detail}
								{periods}
								{currency}
								{shown}
								selected={selectedIds.has(invoice.id)}
								onSelectedChange={(on) => (selected = toggleIn(selected, invoice.id, on))}
								{onStep}
							/>
						{/each}
					{/if}
				{:else}
					<Table.Row class="hover:bg-transparent">
						<Table.Cell colspan={columnCount} class="h-24 text-center text-muted-foreground">
							No invoices match.
						</Table.Cell>
					</Table.Row>
				{/each}
			</Table.Body>
		</Table.Root>
	</DataGrid.Viewport>
</DataGrid.Panel>
