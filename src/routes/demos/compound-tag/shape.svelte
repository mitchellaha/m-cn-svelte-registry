<script lang="ts">
	import { CompoundTag } from '$lib/registry/ui/compound-tag/index.js';
</script>

<div class="flex flex-wrap items-center gap-2">
	<CompoundTag left="Env" intent="primary">Solid</CompoundTag>
	<CompoundTag left="Env" intent="primary" minimal>Minimal</CompoundTag>
	<CompoundTag left="Size" size="lg">Large</CompoundTag>
	<CompoundTag left="Shape" round>Round</CompoundTag>
</div>
