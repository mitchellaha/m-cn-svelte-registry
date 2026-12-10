<script lang="ts">
	import ArrowRightIcon from '@lucide/svelte/icons/arrow-right';
	import GlobeIcon from '@lucide/svelte/icons/globe';
	import { CompoundTag } from '$lib/registry/ui/compound-tag/index.js';
</script>

<div class="flex flex-wrap items-center gap-2">
	<CompoundTag left="Region" icon={GlobeIcon}>Europe</CompoundTag>
	<CompoundTag left="Deploy" intent="success" endIcon={ArrowRightIcon}>Live</CompoundTag>
	<CompoundTag left={keySnippet} minimal>Custom key</CompoundTag>
</div>

{#snippet keySnippet()}<em>Key</em>{/snippet}
