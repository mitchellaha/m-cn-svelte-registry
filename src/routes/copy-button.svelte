<!-- The site's own copy button, for code blocks and the install command. Not a registry item. -->
<script lang="ts">
	import CheckIcon from '@lucide/svelte/icons/check';
	import CopyIcon from '@lucide/svelte/icons/copy';
	import { Button } from '#lib/components/ui/button/index.js';

	let { value, class: className }: { value: string; class?: string } = $props();

	let copied = $state(false);

	$effect(() => {
		if (!copied) return;
		const id = window.setTimeout(() => (copied = false), 1500);
		return () => window.clearTimeout(id);
	});
</script>

<Button
	variant="ghost"
	size="icon-sm"
	class={className}
	aria-label={copied ? 'Copied' : 'Copy'}
	onclick={() =>
		navigator.clipboard
			?.writeText(value)
			.then(() => (copied = true))
			.catch(() => {})}
>
	{#if copied}<CheckIcon />{:else}<CopyIcon />{/if}
</Button>
