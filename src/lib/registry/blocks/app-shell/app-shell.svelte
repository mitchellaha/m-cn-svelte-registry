<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';
	import type {
		CommandPaletteAction,
		CommandPaletteLabels
	} from '$lib/registry/blocks/command-palette/types.js';
	import type {
		AppShellData,
		AppShellLabels,
		AppShellMenuItem,
		AppShellModule,
		AppShellNotification,
		AppShellNotificationLink,
		AppShellPanel,
		AppShellRegion,
		AppShellScreen
	} from './types.js';

	export type AppShellProps = WithElementRef<
		Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'style'>
	> & {
		data: AppShellData;
		/** Id of the screen the user is on. */
		current?: string;
		/** Right-hand panel that is open, if any: 'notifications', 'assistant' or a ShellPanel's id. */
		panel?: AppShellPanel | null;
		/** Panel open below the page, if any: the id of a ShellPanel with region="bottom". */
		bottomPanel?: AppShellPanel | null;
		/** Width of the bottom panel: the page's only ("page") or the page and the right panel ("full"). The bottom panel's header has a button that toggles it. */
		bottomSpan?: 'page' | 'full';
		/**
		 * Prefix of the localStorage key (`<layoutKey>:panel-sizes`) that remembers each panel's
		 * size. Null turns it off. Give each AppShell on one origin its own.
		 */
		layoutKey?: string | null;
		notifications?: AppShellNotification[];
		/** Desktop sidebar expanded (true) or icons only (false). Cmd/Ctrl+B toggles it. */
		sidebarOpen?: boolean;
		/** State of the dark mode switch in the account menu. The consumer applies it. */
		dark?: boolean;
		labels?: Partial<AppShellLabels>;
		/** Labels of the search palette (its group headings, placeholder). */
		paletteLabels?: Partial<CommandPaletteLabels>;
		/** Logo, shown at 16px. */
		logo?: Snippet;
		/** The page. */
		children?: Snippet;
		/** Conversation in the assistant panel. Without it the greeting and suggestions show. */
		conversation?: Snippet;
		onNavigate?: (screen: AppShellScreen, module: AppShellModule) => void;
		onAction?: (action: CommandPaletteAction) => void;
		onAsk?: (prompt: string) => void;
		onAccount?: (item: AppShellMenuItem) => void;
		onHelp?: (item: AppShellMenuItem) => void;
		onSettings?: () => void;
		onFeedback?: () => void;
		onSignOut?: () => void;
		onNotification?: (notification: AppShellNotification) => void;
		onNotificationLink?: (
			link: AppShellNotificationLink,
			notification: AppShellNotification
		) => void;
		class?: string;
	};
</script>

<script lang="ts">
	import CommandPalette from '$lib/registry/blocks/command-palette/command-palette.svelte';
	import * as SidePanel from '$lib/registry/ui/side-panel/index.js';
	import MoveHorizontalIcon from '@lucide/svelte/icons/move-horizontal';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Resizable from '#lib/components/ui/resizable/index.js';
	import * as Sidebar from '#lib/components/ui/sidebar/index.js';
	import { tick, untrack } from 'svelte';
	import { MediaQuery, SvelteMap, SvelteSet } from 'svelte/reactivity';
	import { cn } from '#lib/utils.js';
	import AppSidebar from './app-sidebar.svelte';
	import AssistantPanel from './assistant-panel.svelte';
	import { setAppShellContext } from './context.js';
	import NotificationList from './notification-list.svelte';
	import ShellHeader from './shell-header.svelte';
	import ShellPanel from './shell-panel.svelte';
	import { defaultAppShellLabels } from './types.js';

	let {
		ref = $bindable(null),
		data,
		current = $bindable(),
		panel = $bindable(null),
		bottomPanel = $bindable(null),
		bottomSpan = $bindable('page'),
		layoutKey = 'app-shell',
		notifications = $bindable([]),
		sidebarOpen = $bindable(true),
		dark = $bindable(false),
		labels: labelOverrides,
		paletteLabels,
		logo,
		children,
		conversation,
		onNavigate,
		onAction,
		onAsk,
		onAccount,
		onHelp,
		onSettings,
		onFeedback,
		onSignOut,
		onNotification,
		onNotificationLink,
		class: className,
		...restProps
	}: AppShellProps = $props();

	const labels = $derived({ ...defaultAppShellLabels, ...labelOverrides });
	const unread = $derived(notifications.filter((n) => n.unread).length);

	let searchOpen = $state(false);

	// Panels are ShellPanels anywhere inside the shell: each registers its region and title,
	// and while its id is open it portals its children into that region's panel body.
	const entries = new SvelteMap<string, { region: AppShellRegion; title: () => string }>();
	const bodies = $state<Record<AppShellRegion, HTMLElement | null>>({ right: null, bottom: null });

	const regionOf = (id: AppShellPanel) => entries.get(id)?.region ?? 'right';
	const openIn = (region: AppShellRegion) => (region === 'bottom' ? bottomPanel : panel);
	const setOpen = (region: AppShellRegion, id: AppShellPanel | null) =>
		region === 'bottom' ? (bottomPanel = id) : (panel = id);
	const isOpen = (id: AppShellPanel) => openIn(regionOf(id)) === id;

	// The open panel of a region, if a ShellPanel in that region has its id. Otherwise the
	// region stays closed: a mistyped id or an unmounted ShellPanel shows nothing.
	const shown = (region: AppShellRegion) => {
		const id = openIn(region);
		const entry = id === null ? undefined : entries.get(id);
		return entry?.region === region ? entry : undefined;
	};
	const visible = $derived({ right: shown('right'), bottom: shown('bottom') });

	// At 1024px and up open panels are resizable panes beside and below the page; below it they
	// are a sheet and a drawer outside the pane layout. Passed to SidePanel so one value decides.
	const docked = new MediaQuery('min-width: 1024px', false);

	// Per region: the pane group's direction, the page pane's minimum, and the panel's default,
	// minimum and maximum size, all percentages of the group.
	const panes = {
		right: { direction: 'horizontal', pageMin: 30, size: 28, min: 18, max: 50 },
		bottom: { direction: 'vertical', pageMin: 25, size: 40, min: 5, max: 75 }
	} as const;

	// Bottom inside right ("page") or right inside bottom ("full"). Swapping it remounts the
	// page and both panels.
	const nesting = $derived(
		bottomSpan === 'full'
			? { outer: 'bottom' as const, inner: 'right' as const }
			: { outer: 'right' as const, inner: 'bottom' as const }
	);

	// Each panel's open size, saved in localStorage under layoutKey. Plain, not reactive: a pane
	// reads it once as its defaultSize when it mounts. Only sizes at or above the minimum are
	// kept, so a collapse never is, and dragging a panel closed resets it to the default. A drag
	// is written once, when it ends; a keyboard resize at once.
	const defaultSizes = () => ({ right: panes.right.size, bottom: panes.bottom.size });
	let sizes: Record<AppShellRegion, number> = defaultSizes();
	let sizesKey: string | null | undefined;

	function sizeOf(region: AppShellRegion) {
		if (sizesKey !== layoutKey) {
			sizesKey = layoutKey;
			sizes = defaultSizes();
			try {
				const saved =
					layoutKey && JSON.parse(localStorage.getItem(`${layoutKey}:panel-sizes`) ?? '{}');
				for (const r of ['right', 'bottom'] as const) {
					const size = saved?.[r];
					if (typeof size === 'number' && size >= panes[r].min && size <= panes[r].max)
						sizes[r] = size;
				}
			} catch {
				// Unreadable or unavailable storage: defaults.
			}
		}
		return sizes[region];
	}

	function writeSizes() {
		if (!layoutKey) return;
		try {
			localStorage.setItem(`${layoutKey}:panel-sizes`, JSON.stringify(sizes));
		} catch {
			// Storage unavailable: sizes are kept for this visit only.
		}
	}

	function onPaneResize(region: AppShellRegion, size: number) {
		if (size < panes[region].min) return;
		sizes[region] = size;
		if (!dragging) writeSizes();
	}

	// A panel dragged past its minimum collapses and closes. Paneforge clears its drag cursor
	// (a global `* { cursor }` style) on mouseup in the handle, so closing the panel mid-drag
	// unmounts the handle before that runs and the resize cursor sticks. Close on release
	// instead; dragging back out before releasing keeps the panel open.
	let dragging: AppShellRegion | null = null;
	const closeOnRelease = new SvelteSet<AppShellRegion>();

	let pageEl = $state<HTMLElement | null>(null);
	let spanButton = $state<HTMLElement | null>(null);

	async function closeCollapsed(region: AppShellRegion) {
		sizes[region] = panes[region].size;
		writeSizes();
		setOpen(region, null);
		// Collapsed from the keyboard, the focused handle is gone with the panel: keep focus in
		// the shell rather than dropping it to the document.
		await tick();
		if (document.activeElement === document.body) pageEl?.focus({ preventScroll: true });
	}

	function onPaneCollapse(region: AppShellRegion) {
		if (dragging) closeOnRelease.add(region);
		else closeCollapsed(region);
	}

	function onDraggingChange(region: AppShellRegion, active: boolean) {
		if (active) {
			dragging = region;
			return;
		}
		if (dragging !== region) return;
		dragging = null;
		writeSizes();
		for (const r of closeOnRelease) closeCollapsed(r);
		closeOnRelease.clear();
	}

	// Paneforge reports the end of a drag from the handle's own listeners. A handle unmounted
	// mid-drag (the window narrowed below 1024px) never reports it, so end the drag here.
	const endDragOnUnmount = (region: AppShellRegion) => () => () => onDraggingChange(region, false);

	// Changing the span swaps the pane nesting, which remounts the bottom panel and its button,
	// so put focus back on the new button.
	async function toggleSpan() {
		bottomSpan = bottomSpan === 'full' ? 'page' : 'full';
		await tick();
		spanButton?.focus();
	}

	setAppShellContext({
		get panel() {
			return panel;
		},
		get bottomPanel() {
			return bottomPanel;
		},
		// An id with no mounted ShellPanel has no region: opening it would only close the right panel.
		open: (id) => entries.has(id) && setOpen(regionOf(id), id),
		close: (id) => isOpen(id) && setOpen(regionOf(id), null),
		toggle: (id) =>
			(isOpen(id) || entries.has(id)) && setOpen(regionOf(id), isOpen(id) ? null : id),
		isOpen,
		body: (region) => bodies[region],
		// Untracked: ShellPanel calls this from an effect, which would otherwise depend on the
		// map it writes to and re-run forever.
		register: (id, region, title) => {
			if (untrack(() => entries.has(id))) {
				// Tracked, for the loser only: its effect runs again once the id is free.
				void entries.has(id);
				console.warn(
					`AppShell: more than one ShellPanel has the id "${id}"; only the first is used.`
				);
				return null;
			}
			return untrack(() => {
				entries.set(id, { region, title });
				return () => entries.delete(id);
			});
		}
	});

	// Search lists each module's own page first, then its screens.
	const paletteModules = $derived(
		data.modules.map((m) => ({
			...m,
			screens: [{ id: m.id, label: m.label, icon: m.icon, href: m.href }, ...m.screens]
		}))
	);

	// A bookmark reports the module that owns its screen, not the bookmarks heading.
	function navigate(screen: AppShellScreen, module: AppShellModule) {
		current = screen.id;
		const owner = module.heading
			? (data.modules.find((m) => m.screens.some((s) => s.id === screen.id)) ?? module)
			: module;
		onNavigate?.(screen, owner);
	}
</script>

<Sidebar.Provider
	bind:ref
	bind:open={sidebarOpen}
	data-slot="app-shell"
	class={cn('bg-sidebar', className)}
	style="--sidebar-width: 15rem;"
	{...restProps}
>
	<AppSidebar
		{data}
		{labels}
		{current}
		{logo}
		onNavigate={navigate}
		{onHelp}
		{onSettings}
		{onFeedback}
	/>
	<!-- One screen tall: the page scrolls inside its card, so nothing slides under the header. -->
	<Sidebar.Inset class="h-svh min-w-0 bg-sidebar">
		<ShellHeader
			{data}
			{labels}
			{unread}
			bind:dark
			onSearch={() => (searchOpen = true)}
			{onAccount}
			{onSignOut}
		/>
		<!-- The page is the first pane at every width, so crossing 1024px does not remount it.
		     Panes clip (overflow: hidden), so each card sits 4px inside its pane, leaving room for
		     its ring and shadow: 4px here plus 4px in the pane keeps the 8px edges and gaps, and
		     -mt-1 keeps the page card level with the header. -->
		<div class="-mt-1 min-h-0 flex-1 px-1 pb-1">
			{#key bottomSpan}
				{@render group(nesting.outer, innerGroup)}
			{/key}
		</div>
		{#if !docked.current}
			{@render frame('right')}
			{@render frame('bottom')}
		{/if}
	</Sidebar.Inset>
	<ShellPanel id="notifications" title={labels.notifications}>
		<NotificationList
			bind:notifications
			{labels}
			onOpen={onNotification}
			onLink={onNotificationLink}
		/>
	</ShellPanel>
	<ShellPanel id="assistant" title={labels.assistant}>
		<AssistantPanel suggestions={data.suggestions} {labels} {onAsk} children={conversation} />
	</ShellPanel>
</Sidebar.Provider>

{#snippet page()}
	<div class="h-full p-1">
		<div
			bind:this={pageEl}
			tabindex="-1"
			class="h-full overflow-y-auto rounded-xl bg-background shadow-sm ring-1 ring-foreground/5 outline-none"
		>
			{@render children?.()}
		</div>
	</div>
{/snippet}

{#snippet frame(region: AppShellRegion)}
	{@const entry = visible[region]}
	<SidePanel.Root
		side={region}
		docked={docked.current}
		bind:open={() => entry !== undefined, (open) => !open && setOpen(region, null)}
		width={docked.current ? '100%' : undefined}
		height={docked.current ? '100%' : undefined}
		class="h-full rounded-xl shadow-sm ring-1 ring-foreground/10"
	>
		<SidePanel.Header>
			<SidePanel.Title>{entry?.title()}</SidePanel.Title>
			{#if region === 'bottom'}{@render spanToggle()}{/if}
			<SidePanel.Close aria-label={labels.close} />
		</SidePanel.Header>
		<!-- ShellPanel portals its children in here. -->
		<SidePanel.Content bind:ref={bodies[region]} />
	</SidePanel.Root>
{/snippet}

{#snippet spanToggle()}
	<!-- Desktop only: below 1024px the bottom panel is a drawer, which has one width. -->
	{#if docked.current}
		<Button
			variant={bottomSpan === 'full' ? 'secondary' : 'ghost'}
			size="icon-sm"
			aria-label={labels.fullWidth}
			title={labels.fullWidth}
			aria-pressed={bottomSpan === 'full'}
			bind:ref={spanButton}
			onclick={toggleSpan}
		>
			<MoveHorizontalIcon />
		</Button>
	{/if}
{/snippet}

<!-- The 8px gap between cards (each card's 4px inset) is the handle's hit area (after:). On
     hover, focus or drag a 2px line shows (before:), stopping short of the cards' rounded ends. -->
{#snippet handle(region: AppShellRegion)}
	<Resizable.Handle
		onDraggingChange={(active) => onDraggingChange(region, active)}
		{@attach endDragOnUnmount(region)}
		class="z-10 w-0 bg-transparent ring-0! outline-none! before:absolute before:inset-y-3 before:left-1/2
			before:w-0.5 before:-translate-x-1/2 before:rounded-full before:transition-colors after:w-2 hover:before:bg-foreground/20 focus-visible:before:bg-ring
			data-[direction=vertical]:h-0 data-[direction=vertical]:before:inset-x-3 data-[direction=vertical]:before:inset-y-auto data-[direction=vertical]:before:top-1/2 data-[direction=vertical]:before:left-3 data-[direction=vertical]:before:h-0.5 data-[direction=vertical]:before:w-auto data-[direction=vertical]:before:translate-x-0
			data-[direction=vertical]:before:-translate-y-1/2 data-[direction=vertical]:after:h-2 data-active:before:bg-foreground/30"
	/>
{/snippet}

<!-- A panel dragged past its minimum collapses (and closes on release). Arrow keys on a handle
     move 5%; Paneforge's default is 10%. -->
{#snippet group(region: AppShellRegion, main: Snippet)}
	{@const pane = panes[region]}
	<Resizable.PaneGroup direction={pane.direction} keyboardResizeBy={5}>
		<Resizable.Pane order={1} minSize={pane.pageMin}>{@render main()}</Resizable.Pane>
		{#if docked.current && visible[region]}
			<!-- Read once per mount: saveSize changes `sizes` while the pane is being dragged. -->
			{@const initialSize = sizeOf(region)}
			{@render handle(region)}
			<Resizable.Pane
				order={2}
				defaultSize={initialSize}
				minSize={pane.min}
				maxSize={pane.max}
				collapsible
				collapsedSize={0}
				onCollapse={() => onPaneCollapse(region)}
				onExpand={() => closeOnRelease.delete(region)}
				onResize={(size) => onPaneResize(region, size)}
			>
				<div class="h-full p-1">{@render frame(region)}</div>
			</Resizable.Pane>
		{/if}
	</Resizable.PaneGroup>
{/snippet}

{#snippet innerGroup()}{@render group(nesting.inner, page)}{/snippet}

<CommandPalette
	bind:open={searchOpen}
	labels={paletteLabels}
	data={{ modules: paletteModules, actions: data.actions }}
	onSelect={(selection) => {
		if (selection.type === 'action') return onAction?.(selection.action);
		const module = data.modules.find((m) => m.id === selection.module.id);
		if (module) navigate(selection.screen, module);
	}}
/>
