<script lang="ts">
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import { installCommand, packageManagers } from '#lib/site.js';
	import { CopyButton } from '$lib/registry/ui/copy-button/index.js';

	let { name }: { name: string } = $props();
</script>

<Tabs.Root value="pnpm" class="gap-0 overflow-hidden rounded-lg border bg-muted/40">
	<div class="flex items-center border-b px-2 py-1">
		<Tabs.List class="h-7 bg-transparent p-0">
			{#each packageManagers as pm (pm)}
				<Tabs.Trigger value={pm} class="h-6 px-2 text-xs">{pm}</Tabs.Trigger>
			{/each}
		</Tabs.List>
	</div>
	{#each packageManagers as pm (pm)}
		{@const command = installCommand(name, pm)}
		<Tabs.Content value={pm} class="flex items-center gap-2 px-3 py-2">
			<code class="min-w-0 flex-1 overflow-x-auto font-mono text-xs whitespace-nowrap"
				>{command}</code
			>
			<CopyButton value={command} />
		</Tabs.Content>
	{/each}
</Tabs.Root>
