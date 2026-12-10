<script lang="ts">
	import BellIcon from '@lucide/svelte/icons/bell';
	import MailIcon from '@lucide/svelte/icons/mail';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Indicator } from '$lib/registry/ui/indicator/index.js';
</script>

<div class="flex items-center gap-6 p-2">
	<Button variant="outline" size="icon-lg" aria-label="Notifications">
		<Indicator count={3} label="3 unread"><BellIcon class="size-4" /></Indicator>
	</Button>
	<Button variant="outline" size="icon-lg" aria-label="Messages">
		<Indicator count={128} max={20} label="More than 20 unread">
			<MailIcon class="size-4" />
		</Indicator>
	</Button>
	<Button variant="outline" size="icon-lg" aria-label="No alerts">
		<Indicator count={0}><BellIcon class="size-4" /></Indicator>
	</Button>
</div>
