<script lang="ts">
	import RouteIcon from '@lucide/svelte/icons/route';
	import TruckIcon from '@lucide/svelte/icons/truck';
	import { Button } from '#lib/components/ui/button/index.js';
	import { mode, setMode } from 'mode-watcher';
	import AppShell from './app-shell.svelte';
	import ShellPanel from './shell-panel.svelte';
	import { appShellData, appShellNotifications } from './demo-data.js';
	import type { AppShellPanel } from './types.js';

	let current = $state('fleet');
	let panel = $state<AppShellPanel | null>(null);
	let bottomPanel = $state<AppShellPanel | null>(null);
	let notifications = $state(appShellNotifications);
	let asked = $state<string[]>([]);

	const screen = $derived(
		[
			...appShellData.modules,
			...appShellData.modules.flatMap((m) => m.screens),
			...appShellData.bookmarks
		].find((s) => s.id === current)
	);

	const units = ['T-104', 'T-118', 'V-201', 'V-233', 'R-310', 'R-342'];

	const trips = [
		{ unit: 'T-104', route: 'Reno → Sacramento', departed: '08:12', status: 'On route' },
		{ unit: 'V-201', route: 'Oakland → Fresno', departed: '07:40', status: 'On route' },
		{ unit: 'R-310', route: 'Stockton → Modesto', departed: '06:55', status: 'Arrived' },
		{ unit: 'T-118', route: 'San Jose → Salinas', departed: '06:30', status: 'Arrived' },
		{ unit: 'V-233', route: 'Fresno → Bakersfield', departed: '05:45', status: 'Arrived' }
	];
</script>

{#snippet conversation()}
	<div class="flex flex-col gap-2">
		{#each asked as prompt, i (i)}
			<p class="ms-8 self-end rounded-lg bg-muted px-3 py-2 text-xs">{prompt}</p>
		{/each}
	</div>
{/snippet}

<AppShell
	data={appShellData}
	bind:current
	bind:panel
	bind:bottomPanel
	bind:notifications
	// The block only reports the switch; mode-watcher applies and remembers it, as in the shadcn-svelte dark mode guide.
	bind:dark={() => mode.current === 'dark', (on) => setMode(on ? 'dark' : 'light')}
	onAsk={(prompt) => (asked = [...asked, prompt])}
	onSettings={() => {}}
	onFeedback={() => {}}
	onSignOut={() => {}}
	conversation={asked.length ? conversation : undefined}
>
	{#snippet logo()}
		<TruckIcon />
	{/snippet}

	<div class="flex flex-col gap-4 p-4 md:p-6">
		<div class="flex items-center gap-2">
			<h1 class="cn-font-heading me-auto text-xl font-semibold">{screen?.label ?? 'Overview'}</h1>
			<Button
				variant="outline"
				size="sm"
				aria-pressed={bottomPanel === 'trip-log'}
				onclick={() => (bottomPanel = bottomPanel === 'trip-log' ? null : 'trip-log')}
			>
				<RouteIcon data-icon="inline-start" />
				Trip log
			</Button>
		</div>
		<!-- region="bottom" opens below the page; it can be open alongside a right-hand panel. -->
		<ShellPanel id="trip-log" region="bottom" title="Trip log">
			<table class="w-full text-xs">
				<thead class="text-muted-foreground">
					<tr class="border-b text-start">
						<th class="px-4 py-2 text-start font-medium">Unit</th>
						<th class="px-4 py-2 text-start font-medium">Route</th>
						<th class="px-4 py-2 text-start font-medium">Departed</th>
						<th class="px-4 py-2 text-start font-medium">Status</th>
					</tr>
				</thead>
				<tbody>
					{#each trips as trip (trip.unit)}
						<tr class="border-b last:border-0">
							<td class="px-4 py-2 font-medium whitespace-nowrap">{trip.unit}</td>
							<td class="px-4 py-2">{trip.route}</td>
							<td class="px-4 py-2 tabular-nums">{trip.departed}</td>
							<td class="px-4 py-2 text-muted-foreground">{trip.status}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</ShellPanel>
		<div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
			{#each units as unit (unit)}
				<button
					type="button"
					class="flex gap-3 rounded-lg border p-3 text-start outline-hidden hover:bg-muted/50 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-pressed:bg-muted"
					aria-pressed={panel === `unit-${unit}`}
					onclick={() => (panel = panel === `unit-${unit}` ? null : `unit-${unit}`)}
				>
					<div class="size-14 shrink-0 rounded-md bg-muted"></div>
					<div class="flex min-w-0 flex-col gap-1">
						<p class="text-sm font-semibold">{unit}</p>
						<p class="truncate text-xs text-muted-foreground">On route · last seen 2 min ago</p>
					</div>
				</button>
				<!-- Your own panel: any ShellPanel inside AppShell opens by its id. -->
				<ShellPanel id="unit-{unit}" title={unit}>
					<div class="flex flex-col gap-3 p-4 text-xs">
						<div class="aspect-video rounded-lg bg-muted"></div>
						<p><span class="font-semibold">{unit}</span> is on route, last seen 2 min ago.</p>
					</div>
				</ShellPanel>
			{/each}
		</div>
	</div>
</AppShell>
