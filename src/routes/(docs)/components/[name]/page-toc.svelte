<script lang="ts">
	import { cn } from '#lib/utils.js';
	import type { TocItem } from '../../../docs/types.js';

	let { items }: { items: TocItem[] } = $props();

	let active = $state('');

	// Lights the last heading that has scrolled past the sticky header.
	$effect(() => {
		const headings = items.flatMap((i) => document.getElementById(i.id) ?? []);
		const onScroll = () => {
			const passed = headings.filter((h) => h.getBoundingClientRect().top < 96);
			active = passed.at(-1)?.id ?? items[0]?.id ?? '';
		};
		onScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});
</script>

<nav aria-label="On this page" class="flex flex-col gap-2 text-xs">
	<p class="font-medium">On this page</p>
	<ul class="flex flex-col gap-1.5">
		{#each items as item (item.id)}
			<li>
				<a
					href="#{item.id}"
					aria-current={active === item.id ? 'location' : undefined}
					class={cn(
						'block text-muted-foreground transition-colors hover:text-foreground',
						item.depth === 2 && 'pl-3',
						active === item.id && 'font-medium text-foreground'
					)}
				>
					{item.label}
				</a>
			</li>
		{/each}
	</ul>
</nav>
