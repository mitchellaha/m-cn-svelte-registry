<script lang="ts">
	import FileIcon from '@lucide/svelte/icons/file';
	import { cn } from '#lib/utils.js';
	import { CopyButton } from '$lib/registry/ui/copy-button/index.js';
	import type { Code } from '../../../docs/types.js';

	let { code, class: className }: { code: Code; class?: string } = $props();
</script>

<div class={cn('relative flex flex-col overflow-hidden rounded-lg border bg-muted/40', className)}>
	{#if code.file}
		<div class="flex h-9 shrink-0 items-center gap-2 border-b px-3 text-xs">
			<FileIcon class="size-3.5 text-muted-foreground" />
			<span class="min-w-0 flex-1 truncate font-mono">{code.file}</span>
			<CopyButton value={code.source} />
		</div>
	{:else}
		<CopyButton value={code.source} class="absolute top-1.5 right-1.5 z-10" />
	{/if}
	<div class="code min-h-0 flex-1 overflow-auto text-xs">
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- Shiki output of our own source, built at prerender. -->
		{@html code.html}
	</div>
</div>

<style>
	.code :global(.shiki) {
		padding: 0.875rem 1rem;
		background-color: transparent !important;
	}
	:global(.dark) .code :global(.shiki span) {
		color: var(--shiki-dark) !important;
	}
</style>
