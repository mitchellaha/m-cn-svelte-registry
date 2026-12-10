<script lang="ts">
	import { CompoundTag } from '$lib/registry/ui/compound-tag/index.js';
</script>

<div class="flex flex-wrap items-center gap-2">
	<CompoundTag left="Status">Default</CompoundTag>
	<CompoundTag left="Status" intent="primary">Active</CompoundTag>
	<CompoundTag left="Status" intent="success">Healthy</CompoundTag>
	<CompoundTag left="Status" intent="warning">Degraded</CompoundTag>
	<CompoundTag left="Status" intent="danger">Down</CompoundTag>
</div>
