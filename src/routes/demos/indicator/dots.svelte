<script lang="ts">
	import * as Avatar from '#lib/components/ui/avatar/index.js';
	import { Indicator } from '$lib/registry/ui/indicator/index.js';
</script>

<div class="flex items-center gap-6 p-2">
	<Indicator dot label="New">
		<Avatar.Root class="size-8"><Avatar.Fallback>RP</Avatar.Fallback></Avatar.Root>
	</Indicator>
	<Indicator dot tone="primary">
		<Avatar.Root class="size-8"><Avatar.Fallback>JT</Avatar.Fallback></Avatar.Root>
	</Indicator>
	<Indicator dot tone="muted">
		<Avatar.Root class="size-8"><Avatar.Fallback>AK</Avatar.Fallback></Avatar.Root>
	</Indicator>
</div>
