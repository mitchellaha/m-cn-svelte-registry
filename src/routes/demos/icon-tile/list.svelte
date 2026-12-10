<script lang="ts">
	import FileTextIcon from '@lucide/svelte/icons/file-text';
	import ImageIcon from '@lucide/svelte/icons/image';
	import TableIcon from '@lucide/svelte/icons/table';
	import { IconTile } from '$lib/registry/ui/icon-tile/index.js';

	const files = [
		{ name: 'Brief.pdf', icon: FileTextIcon },
		{ name: 'Logo.png', icon: ImageIcon },
		{ name: 'Budget.csv', icon: TableIcon }
	];
</script>

<ul class="flex w-56 flex-col gap-2 text-sm">
	{#each files as file (file.name)}
		<li class="flex items-center gap-2">
			<IconTile><file.icon /></IconTile>
			{file.name}
		</li>
	{/each}
</ul>
