<script lang="ts">
	import { CopyButton } from '$lib/registry/ui/copy-button/index.js';
</script>

<div class="flex items-center gap-2">
	<CopyButton value="ghost" />
	<CopyButton value="outline" variant="outline" />
	<CopyButton value="secondary" variant="secondary" />
	<CopyButton value="default size" variant="outline" size="icon" />
	<CopyButton value="large" variant="outline" size="icon-lg" />
</div>
