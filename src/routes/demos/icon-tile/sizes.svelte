<script lang="ts">
	import BoxIcon from '@lucide/svelte/icons/box';
	import { IconTile } from '$lib/registry/ui/icon-tile/index.js';
</script>

<div class="flex items-center gap-2">
	<IconTile size="sm"><BoxIcon /></IconTile>
	<IconTile><BoxIcon /></IconTile>
	<IconTile size="lg"><BoxIcon /></IconTile>
</div>
