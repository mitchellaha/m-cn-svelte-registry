<script lang="ts">
	// Docs copy marks code with backticks, like Markdown.
	let { text }: { text: string } = $props();

	const parts = $derived(text.split('`'));
</script>

{#each parts as part, i (i)}{#if i % 2}<code
			class="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground"
		>
			{part}
		</code>{:else}{part}{/if}{/each}
