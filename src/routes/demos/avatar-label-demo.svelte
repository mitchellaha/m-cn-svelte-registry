<script lang="ts">
	import { AvatarLabel } from '$lib/registry/ui/avatar-label/index.js';
</script>

<div class="flex flex-col items-start gap-4 p-6">
	<AvatarLabel name="Nadia Okafor" description="Finance lead" presence="online" size="lg" />
	<AvatarLabel name="Ravi Kapoor" description="AR specialist" presence="away" />
	<AvatarLabel name="Theo Marsh" description="Account manager" presence="offline" />
	<AvatarLabel name="Morgan Ellis" size="sm" class="text-muted-foreground">
		{#snippet aside()}
			<span class="rounded-sm border px-1 text-[0.625rem] leading-4">2 open</span>
		{/snippet}
	</AvatarLabel>
</div>
