<script lang="ts">
	import { CompoundTag } from '$lib/registry/ui/compound-tag/index.js';

	let active = $state(false);
</script>

<div class="flex w-64 flex-col gap-2 text-sm">
	<CompoundTag
		left="Filter"
		intent="primary"
		minimal
		interactive
		{active}
		onclick={() => (active = !active)}
	>
		Open issues
	</CompoundTag>
	<CompoundTag left="Fill" fill minimal>Takes the full width</CompoundTag>
	<span>Active: {active}</span>
</div>
