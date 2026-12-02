<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { cn } from '#lib/utils.js';

	type Item = { name: string; title: string };
	type Group = { label: string; sections: { label?: string; items: Item[] }[] };

	let { groups, onnavigate }: { groups: Group[]; onnavigate?: () => void } = $props();
</script>

{#snippet link(item: Item)}
	{@const active = page.params.name === item.name}
	<!-- Item pages set trailingSlash: 'always', so link straight to the folder index. -->
	<a
		href="{resolve('/(docs)/components/[name]', { name: item.name })}/"
		aria-current={active ? 'page' : undefined}
		onclick={onnavigate}
		class={cn(
			'rounded-md px-2 py-1 text-foreground/70 transition-colors hover:bg-muted hover:text-foreground',
			active && 'bg-muted font-medium text-foreground'
		)}
	>
		{item.title}
	</a>
{/snippet}

<nav aria-label="Registry items" class="flex flex-col gap-7 text-xs">
	{#each groups as group (group.label)}
		<div class="flex flex-col gap-1">
			<!-- The top level: a ruled, spaced-out caps line, so it outranks the sub-group headings. -->
			<p
				class="mb-1 border-b px-2 pb-2 text-[0.7rem] font-semibold tracking-[0.14em] text-foreground uppercase"
			>
				{group.label}
			</p>
			{#each group.sections as section (section.label ?? '')}
				{#if section.label}
					<!-- A sub-group: its own heading, and its links hang off a rule so they read as one set. -->
					<p class="px-2 pt-2 font-medium text-foreground/80">{section.label}</p>
					<div class="ml-2.5 flex flex-col gap-1 border-l pl-1.5">
						{#each section.items as item (item.name)}{@render link(item)}{/each}
					</div>
				{:else}
					{#each section.items as item (item.name)}{@render link(item)}{/each}
				{/if}
			{/each}
		</div>
	{/each}
</nav>
