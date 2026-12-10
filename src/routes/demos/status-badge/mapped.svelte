<script lang="ts">
	import { StatusBadge, type StatusBadgeTone } from '$lib/registry/ui/status-badge/index.js';

	const orders: { id: string; status: string }[] = [
		{ id: 'A-101', status: 'shipped' },
		{ id: 'A-102', status: 'late' },
		{ id: 'A-103', status: 'cancelled' }
	];
	const tones: Record<string, StatusBadgeTone> = { shipped: 'ok', late: 'crit', cancelled: 'idle' };
</script>

<ul class="flex w-56 flex-col gap-2 text-sm">
	{#each orders as order (order.id)}
		<li class="flex items-center justify-between">
			{order.id}
			<StatusBadge tone={tones[order.status]}>{order.status}</StatusBadge>
		</li>
	{/each}
</ul>
