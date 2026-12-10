<script lang="ts">
	import { CopyButton } from '$lib/registry/ui/copy-button/index.js';
</script>

<div class="flex items-center gap-2 text-sm">
	<span>Check mark stays 4 seconds</span>
	<CopyButton value="slow" variant="outline" timeout={4000} />
</div>
