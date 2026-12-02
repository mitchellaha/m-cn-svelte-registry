<script lang="ts">
	// Spike, not published: @ui-sdk/svelte next to the Bits UI components it would sit beside.
	import CheckIcon from '@lucide/svelte/icons/check';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import { toggleMode } from 'mode-watcher';
	import {
		Dialog as UDialog,
		DialogBackdrop as UDialogBackdrop,
		DialogClose as UDialogClose,
		DialogContent as UDialogContent,
		DialogDescription as UDialogDescription,
		DialogTitle as UDialogTitle,
		DialogTrigger as UDialogTrigger
	} from '@ui-sdk/svelte/dialog';
	import {
		Menu as UMenu,
		MenuContent as UMenuContent,
		MenuItem as UMenuItem,
		MenuSeparator as UMenuSeparator,
		MenuTrigger as UMenuTrigger
	} from '@ui-sdk/svelte/menu';
	import {
		Select as USelect,
		SelectContent as USelectContent,
		SelectItem as USelectItem,
		SelectItemIndicator as USelectItemIndicator,
		SelectTrigger as USelectTrigger,
		SelectValue as USelectValue
	} from '@ui-sdk/svelte/select';
	import { Button, buttonVariants } from '#lib/components/ui/button/index.js';
	import * as Dialog from '#lib/components/ui/dialog/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import * as Popover from '#lib/components/ui/popover/index.js';
	import * as Select from '#lib/components/ui/select/index.js';
	import { CellGrid, CellGridCell, CellGridColumn } from './cell-grid.js';

	const roles = [
		{ value: 'viewer', label: 'Viewer' },
		{ value: 'editor', label: 'Editor' },
		{ value: 'admin', label: 'Admin' }
	];
	const actions = ['Rename', 'Duplicate', 'Archive'];

	let bitsRole = $state('editor');
	let lastAction = $state('none');

	// mira's trigger, popup and item classes, restated on ui-sdk's data attributes.
	const trigger =
		'flex h-7 w-36 items-center justify-between gap-1.5 rounded-md border border-input bg-input/20 px-2 py-1.5 text-xs/relaxed whitespace-nowrap outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-input/30 dark:hover:bg-input/50';
	const popup =
		'm-0 min-w-32 origin-(--transform-origin) rounded-lg border-0 bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 transition-[opacity,scale] duration-100 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0';
	const item =
		'relative flex min-h-7 w-full cursor-default items-center gap-2 rounded-md px-2 py-1 text-xs/relaxed outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50';

	const columns = ['Company', 'Stage', 'Q1', 'Q2', 'Q3'];
	const rows: Record<string, string | number>[] = [
		{ Company: 'Equinor', Stage: 'Won', Q1: 12, Q2: 18, Q3: 9 },
		{ Company: 'Kvist', Stage: 'Lost', Q1: 4, Q2: 7, Q3: 11 },
		{ Company: 'Telenor', Stage: 'New', Q1: 21, Q2: 3, Q3: 15 },
		{ Company: 'Tomra', Stage: 'In talks', Q1: 8, Q2: 14, Q3: 6 },
		{ Company: 'Vipps', Stage: 'Qualified', Q1: 17, Q2: 2, Q3: 10 }
	];

	function total(order: string[], b: { top: number; left: number; bottom: number; right: number }) {
		let sum = 0;
		for (let r = b.top; r <= b.bottom; r++)
			for (let c = b.left; c <= b.right; c++) {
				const v = rows[r]?.[order[c]];
				if (typeof v === 'number') sum += v;
			}
		return sum;
	}
</script>

<svelte:head><title>UI SDK spike</title></svelte:head>

<main class="mx-auto flex max-w-3xl flex-col gap-10 p-8 text-sm">
	<header class="flex items-center justify-between">
		<h1 class="text-lg font-semibold">UI SDK spike</h1>
		<Button variant="outline" size="sm" onclick={toggleMode}>Toggle dark</Button>
	</header>

	<section class="flex flex-col gap-3" data-testid="select">
		<h2 class="font-medium">Select</h2>
		<div class="flex items-end gap-6">
			<div class="flex flex-col gap-1">
				<span class="text-xs text-muted-foreground">ui-sdk</span>
				<USelect items={roles} defaultValue="editor">
					<USelectTrigger class={trigger} aria-label="Role (ui-sdk)">
						<USelectValue />
						<ChevronDownIcon class="size-3.5 text-muted-foreground" />
					</USelectTrigger>
					<USelectContent class={popup} sideOffset={4}>
						{#each roles as role (role.value)}
							<USelectItem value={role.value} class={item}>
								{role.label}
								<USelectItemIndicator class="absolute right-2">
									<CheckIcon class="size-3.5" />
								</USelectItemIndicator>
							</USelectItem>
						{/each}
					</USelectContent>
				</USelect>
			</div>
			<div class="flex flex-col gap-1">
				<span class="text-xs text-muted-foreground">Bits UI (mira)</span>
				<Select.Root type="single" bind:value={bitsRole}>
					<Select.Trigger class="w-36" aria-label="Role (Bits)">
						{roles.find((r) => r.value === bitsRole)?.label}
					</Select.Trigger>
					<Select.Content>
						{#each roles as role (role.value)}
							<Select.Item value={role.value} label={role.label} />
						{/each}
					</Select.Content>
				</Select.Root>
			</div>
		</div>
	</section>

	<section class="flex flex-col gap-3" data-testid="menu">
		<h2 class="font-medium">Menu</h2>
		<div class="flex items-center gap-6">
			<UMenu onAction={(value) => (lastAction = String(value))}>
				<UMenuTrigger class={buttonVariants({ variant: 'outline', size: 'sm' })}>
					Actions (ui-sdk)
				</UMenuTrigger>
				<UMenuContent class={popup} sideOffset={4}>
					{#each actions as action (action)}
						<UMenuItem value={action} class={item}>{action}</UMenuItem>
					{/each}
					<UMenuSeparator class="-mx-1 my-1 h-px bg-border" />
					<UMenuItem value="Delete" class="{item} text-destructive">Delete</UMenuItem>
				</UMenuContent>
			</UMenu>
			<DropdownMenu.Root>
				<DropdownMenu.Trigger class={buttonVariants({ variant: 'outline', size: 'sm' })}>
					Actions (Bits)
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="start">
					{#each actions as action (action)}
						<DropdownMenu.Item onSelect={() => (lastAction = action)}>{action}</DropdownMenu.Item>
					{/each}
					<DropdownMenu.Separator />
					<DropdownMenu.Item variant="destructive" onSelect={() => (lastAction = 'Delete')}>
						Delete
					</DropdownMenu.Item>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
			<span class="text-xs text-muted-foreground" data-testid="last-action">
				Last action: {lastAction}
			</span>
		</div>
	</section>

	<section class="flex flex-col gap-3" data-testid="mixing">
		<h2 class="font-medium">Mixing the two</h2>
		<div class="flex items-center gap-6">
			<UDialog>
				<UDialogTrigger class={buttonVariants({ variant: 'outline', size: 'sm' })}>
					ui-sdk dialog, Bits inside
				</UDialogTrigger>
				<UDialogBackdrop class="fixed inset-0 bg-black/80" />
				<UDialogContent
					class="m-auto grid w-full max-w-sm gap-4 rounded-xl bg-popover p-4 text-xs/relaxed text-popover-foreground ring-1 ring-foreground/10"
				>
					<UDialogTitle class="text-sm font-medium">ui-sdk dialog</UDialogTitle>
					<UDialogDescription class="text-muted-foreground">
						The two controls below are Bits UI, which portals into body.
					</UDialogDescription>
					<div class="flex gap-3">
						<Select.Root type="single" bind:value={bitsRole}>
							<Select.Trigger class="w-36" aria-label="Role (Bits in ui-sdk dialog)">
								{roles.find((r) => r.value === bitsRole)?.label}
							</Select.Trigger>
							<!-- In place, not portaled to body: only content inside the top-layer dialog shows above it. -->
							<Select.Content portalProps={{ disabled: true }}>
								{#each roles as role (role.value)}
									<Select.Item value={role.value} label={role.label} />
								{/each}
							</Select.Content>
						</Select.Root>
						<Popover.Root>
							<Popover.Trigger class={buttonVariants({ variant: 'outline', size: 'sm' })}>
								Bits popover
							</Popover.Trigger>
							<Popover.Content
								portalProps={{ disabled: true }}
								data-testid="bits-popover-in-udialog"
							>
								Bits popover content
							</Popover.Content>
						</Popover.Root>
					</div>
					<UDialogClose class={buttonVariants({ size: 'sm' })}>Done</UDialogClose>
				</UDialogContent>
			</UDialog>

			<Dialog.Root>
				<Dialog.Trigger class={buttonVariants({ variant: 'outline', size: 'sm' })}>
					Bits dialog, ui-sdk inside
				</Dialog.Trigger>
				<Dialog.Content>
					<Dialog.Header>
						<Dialog.Title>Bits dialog</Dialog.Title>
						<Dialog.Description>The select below is ui-sdk, in the top layer.</Dialog.Description>
					</Dialog.Header>
					<USelect items={roles} defaultValue="viewer">
						<USelectTrigger class={trigger} aria-label="Role (ui-sdk in Bits dialog)">
							<USelectValue />
							<ChevronDownIcon class="size-3.5 text-muted-foreground" />
						</USelectTrigger>
						<USelectContent class={popup} sideOffset={4}>
							{#each roles as role (role.value)}
								<USelectItem value={role.value} class={item}>{role.label}</USelectItem>
							{/each}
						</USelectContent>
					</USelect>
				</Dialog.Content>
			</Dialog.Root>
		</div>
	</section>

	<section class="flex flex-col gap-3" data-testid="grid">
		<h2 class="font-medium">Grid: arrows, drag or Shift to select a block, drag a header</h2>
		<CellGrid
			rows={rows.length}
			{columns}
			aria-label="Pipeline"
			class="w-fit overflow-hidden rounded-lg border text-xs select-none"
		>
			{#snippet children(state)}
				<div role="row" class="flex border-b bg-muted/50">
					{#each state.order as column (column)}
						<CellGridColumn
							value={column}
							class="w-28 cursor-grab touch-none border-r px-2 py-1.5 font-medium outline-none last:border-r-0 focus-visible:bg-accent data-grabbed:relative data-grabbed:z-10 data-grabbed:translate-x-(--drag-x) data-grabbed:bg-accent data-grabbed:shadow-md"
						>
							{column}
						</CellGridColumn>
					{/each}
				</div>
				{#each rows as row, r (row.Company)}
					<div role="row" class="flex border-b last:border-b-0">
						{#each state.order as column, c (column)}
							<CellGridCell
								id="{r}:{c}"
								row={r}
								col={c}
								class="w-28 border-r px-2 py-1.5 outline-none last:border-r-0 data-selected:bg-primary/10 data-active:ring-2 data-active:ring-ring data-active:ring-inset {typeof row[
									column
								] === 'number'
									? 'text-right tabular-nums'
									: ''}"
							>
								{row[column]}
							</CellGridCell>
						{/each}
					</div>
				{/each}
				<div class="border-t bg-muted/50 px-2 py-1.5 text-muted-foreground" data-testid="grid-sum">
					Order: {state.order.join(', ')} · Sum of selection:
					{state.bounds ? total(state.order, state.bounds) : 0}
				</div>
			{/snippet}
		</CellGrid>
	</section>
</main>
