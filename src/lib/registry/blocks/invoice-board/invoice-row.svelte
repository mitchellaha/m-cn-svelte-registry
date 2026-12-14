<script lang="ts" module>
	// What each density means, in one place. Comfortable keeps the table's own padding, so the
	// default row is unchanged; compact keeps every line and shrinks what holds it. Both pad 8px
	// at the sides, so columns do not shift when the density changes.
	const SIZES = {
		comfortable: {
			pad: '',
			gap: 'gap-3',
			lines: 'gap-0.5',
			line: 'mt-1',
			tile: 'lg',
			contact: 'sm',
			owner: 'default',
			button: 'default'
		},
		compact: {
			pad: 'px-2 py-1',
			gap: 'gap-2',
			lines: '',
			line: 'mt-0.5',
			tile: 'default',
			contact: 'xs',
			owner: 'sm',
			button: 'sm'
		}
	} as const;
</script>

<script lang="ts">
	import type { Component } from 'svelte';
	import BuildingIcon from '@lucide/svelte/icons/building-2';
	import CalendarCheckIcon from '@lucide/svelte/icons/calendar-check';
	import CalendarClockIcon from '@lucide/svelte/icons/calendar-clock';
	import CheckIcon from '@lucide/svelte/icons/check';
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import CirclePauseIcon from '@lucide/svelte/icons/circle-pause';
	import ClockIcon from '@lucide/svelte/icons/clock';
	import FlameIcon from '@lucide/svelte/icons/flame';
	import ForwardIcon from '@lucide/svelte/icons/forward';
	import LandmarkIcon from '@lucide/svelte/icons/landmark';
	import MessageSquareIcon from '@lucide/svelte/icons/message-square';
	import PauseIcon from '@lucide/svelte/icons/pause';
	import SmartphoneIcon from '@lucide/svelte/icons/smartphone';
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import * as Table from '#lib/components/ui/table/index.js';
	import { cn } from '#lib/utils.js';
	import { AvatarLabel } from '$lib/registry/ui/avatar-label/index.js';
	import { IconTile } from '$lib/registry/ui/icon-tile/index.js';
	import { PeriodTrack, type PeriodTrackPeriod } from '$lib/registry/ui/period-track/index.js';
	import { StatusBadge, type StatusBadgeTone } from '$lib/registry/ui/status-badge/index.js';
	import {
		OUTLOOKS,
		CHECK_CELL,
		TONE_FILL,
		formatMoney,
		invoiceStatus,
		reportingBalance,
		shortDate,
		timelineSegments
	} from './invoice.js';
	import type { Density } from '$lib/registry/ui/data-grid/index.js';
	import type { Invoice, InvoiceColumn, InvoiceOutlook, InvoiceStepKind } from './types.js';

	let {
		invoice,
		today,
		periods,
		currency,
		shown,
		density,
		detail,
		selected,
		onSelectedChange,
		onStep
	}: {
		invoice: Invoice;
		/** Day number of today. */
		today: number;
		periods: PeriodTrackPeriod[];
		/** The reporting currency. */
		currency: string;
		shown: (column: InvoiceColumn) => boolean;
		density: Density;
		/** Off drops each cell's second line, for one-line rows. */
		detail: boolean;
		selected: boolean;
		onSelectedChange: (selected: boolean) => void;
		onStep?: (invoice: Invoice) => void;
	} = $props();

	const STATUS_ICONS: Record<StatusBadgeTone, Component> = {
		crit: FlameIcon,
		warn: TriangleAlertIcon,
		idle: ClockIcon,
		ok: CircleCheckIcon,
		hold: CirclePauseIcon
	};

	const MARKER_ICONS: Record<InvoiceOutlook, Component> = {
		'at-risk': TriangleAlertIcon,
		'likely-late': TriangleAlertIcon,
		'might-slip': ClockIcon,
		promised: CalendarCheckIcon,
		'on-track': CheckIcon,
		'on-hold': PauseIcon
	};

	const STEP_ICONS: Record<InvoiceStepKind, Component> = {
		collections: LandmarkIcon,
		call: SmartphoneIcon,
		dispute: MessageSquareIcon,
		resend: ForwardIcon,
		promise: CalendarClockIcon,
		reminder: ClockIcon
	};

	const size = $derived(SIZES[density]);
	const status = $derived(invoiceStatus(invoice, today));
	const outlook = $derived(OUTLOOKS[invoice.outlook]);
	const StatusIcon = $derived(STATUS_ICONS[status.tone]);
	const MarkerIcon = $derived(MARKER_ICONS[invoice.outlook]);
	const StepIcon = $derived(STEP_ICONS[invoice.next.kind]);
	const CustomerIcon = $derived(invoice.customer.icon ?? BuildingIcon);
	// Without onStep a button would do nothing, so the step shows as text.
	const waiting = $derived(
		!onStep || invoice.next.kind === 'promise' || invoice.next.kind === 'reminder'
	);

	// Under the balance: "of <total>" for a part payment, the converted amount for a foreign
	// currency, otherwise the currency code.
	const balanceNote = $derived.by(() => {
		if (invoice.total && invoice.total > invoice.balance)
			return `of ${formatMoney(invoice.total, invoice.currency)}`;
		if (invoice.currency !== currency && invoice.rate)
			return `≈ ${formatMoney(reportingBalance(invoice), currency)}`;
		return invoice.currency;
	});
</script>

<Table.Row data-state={selected ? 'selected' : undefined}>
	<Table.Cell class={cn(size.pad, CHECK_CELL)}>
		<Checkbox
			checked={selected}
			onCheckedChange={(on) => onSelectedChange(on === true)}
			aria-label="Select {invoice.number}"
		/>
	</Table.Cell>
	<Table.Cell class={size.pad}>
		<div class={cn('flex min-w-0 items-center', size.gap)}>
			<IconTile size={detail ? size.tile : 'sm'}><CustomerIcon /></IconTile>
			<div class={cn('flex min-w-0 flex-col', size.lines)}>
				<span class="truncate text-sm font-medium">{invoice.customer.name}</span>
				{#if detail}
					<AvatarLabel
						size={size.contact}
						name={invoice.contact.name}
						src={invoice.contact.avatar}
						class="text-muted-foreground"
					>
						{#snippet aside()}
							{#if invoice.openCount}
								<span
									class="shrink-0 rounded-sm border px-1 text-[0.625rem] leading-4 tabular-nums"
								>
									{invoice.openCount} open
								</span>
							{/if}
						{/snippet}
					</AvatarLabel>
				{/if}
			</div>
		</div>
	</Table.Cell>
	{#if shown('balance')}
		<Table.Cell class={cn(size.pad, 'text-right')}>
			<div class="text-sm font-semibold tabular-nums">
				{formatMoney(invoice.balance, invoice.currency)}
			</div>
			{#if detail}
				<div class="text-xs text-muted-foreground tabular-nums">{balanceNote}</div>
			{/if}
		</Table.Cell>
	{/if}
	{#if shown('status')}
		<Table.Cell class={size.pad}>
			<StatusBadge tone={status.tone}>
				<StatusIcon data-icon="inline-start" />
				{status.label}
			</StatusBadge>
			{#if detail}
				<div class={cn(size.line, 'text-xs whitespace-nowrap text-muted-foreground')}>
					{status.kind === 'disputed' ? 'Paused' : `Due ${shortDate(invoice.due)}`}
					<span aria-hidden="true">·</span>
					{invoice.number}
				</div>
			{/if}
		</Table.Cell>
	{/if}
	{#if shown('timeline')}
		<Table.Cell class={size.pad}>
			<PeriodTrack
				{periods}
				hideLabels={!detail}
				dense={density === 'compact'}
				segments={timelineSegments(invoice, today)}
				aria-label="Timeline: {status.label}, {outlook.label.toLowerCase()}"
			>
				{#snippet marker()}
					<span
						class={cn(
							'flex size-5 items-center justify-center rounded-full text-background [&_svg]:size-3',
							TONE_FILL[outlook.marker]
						)}
						title={outlook.label}
					>
						<MarkerIcon />
					</span>
				{/snippet}
			</PeriodTrack>
		</Table.Cell>
	{/if}
	{#if shown('expected')}
		<Table.Cell class={size.pad}>
			<!-- One line without detail: the outlook badge sits beside the date. -->
			<div class={detail ? undefined : 'flex items-center gap-2 whitespace-nowrap'}>
				<div
					class={cn(
						'text-sm tabular-nums',
						!invoice.expected && invoice.outlook !== 'on-hold' && 'text-muted-foreground'
					)}
				>
					{invoice.expected
						? shortDate(invoice.expected)
						: invoice.outlook === 'on-hold'
							? 'On hold'
							: 'No date'}
				</div>
				<StatusBadge tone={outlook.tone} class={detail ? size.line : undefined}>
					{outlook.label}
				</StatusBadge>
			</div>
		</Table.Cell>
	{/if}
	{#if shown('next')}
		<Table.Cell class={size.pad}>
			{#if waiting}
				<span class="flex items-center gap-1.5 text-sm whitespace-nowrap text-muted-foreground">
					<StepIcon class="size-4 shrink-0" />
					{invoice.next.label}
				</span>
			{:else}
				<Button variant="outline" size={size.button} onclick={() => onStep?.(invoice)}>
					<StepIcon data-icon="inline-start" />
					{invoice.next.label}
				</Button>
			{/if}
		</Table.Cell>
	{/if}
	{#if shown('owner')}
		<Table.Cell class={size.pad}>
			<AvatarLabel
				size={detail ? size.owner : 'sm'}
				name={invoice.owner.name}
				description={detail ? invoice.owner.role : undefined}
				src={invoice.owner.avatar}
				presence={invoice.owner.presence}
			/>
		</Table.Cell>
	{/if}
</Table.Row>
