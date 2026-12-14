<script lang="ts">
	import StarIcon from '@lucide/svelte/icons/star';
	import { IconTile } from '$lib/registry/ui/icon-tile/index.js';
</script>

<div class="flex items-center gap-2">
	<IconTile class="rounded-full"><StarIcon /></IconTile>
	<IconTile class="border-amber-500/25 bg-amber-500/10 text-amber-600 dark:text-amber-400"
		><StarIcon /></IconTile
	>
</div>
