<script lang="ts">
	import ConstructionIcon from '@lucide/svelte/icons/construction';
	import BellIcon from '@lucide/svelte/icons/bell';
	import SettingsIcon from '@lucide/svelte/icons/settings';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
	import AppHeader from '$lib/registry/blocks/app-header/app-header.svelte';
	import {
		demoModules,
		demoProjects,
		demoUser
	} from '$lib/registry/blocks/app-header/demo-data.js';
</script>

<AppHeader
	class="rounded-lg border"
	scopeItems={demoProjects}
	modules={demoModules}
	current="fleet"
	user={demoUser}
	shortcut="y"
	onProfile={() => {}}
	onSignOut={() => {}}
>
	{#snippet brand()}
		<span class="flex items-center gap-2 px-1 text-sm font-semibold">
			<ConstructionIcon class="size-5" />
			Ridgeline
		</span>
	{/snippet}
	{#snippet end()}
		<Button variant="ghost" size="icon" aria-label="Notifications"><BellIcon /></Button>
	{/snippet}
	{#snippet userMenu()}
		<DropdownMenu.Item>
			<SettingsIcon />
			Settings
		</DropdownMenu.Item>
	{/snippet}
</AppHeader>
