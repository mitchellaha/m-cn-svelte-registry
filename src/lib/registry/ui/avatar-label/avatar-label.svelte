<script lang="ts" module>
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { WithElementRef } from '#lib/utils.js';

	export type AvatarLabelPresence = 'online' | 'away' | 'busy' | 'offline';

	export type AvatarLabelProps = WithElementRef<HTMLAttributes<HTMLDivElement>> & {
		name: string;
		/** A second line, such as a role. */
		description?: string;
		/** Image URL. Without it, or while it loads, the initials show. */
		src?: string;
		/** Overrides the initials taken from `name`. */
		initials?: string;
		/** `xs` is a 20px avatar, for a second line in a dense row. */
		size?: 'xs' | 'sm' | 'default' | 'lg';
		/** A status dot on the avatar. */
		presence?: AvatarLabelPresence;
		/** Shown after the name on the same line, such as a count badge. */
		aside?: Snippet;
	};

	/** First letters of the first and last words: "Ada King" is "AK". */
	export function initialsOf(name: string) {
		const words = name.trim().split(/\s+/).filter(Boolean);
		if (!words.length) return '?';
		// Spread, so an emoji or other astral character is not split in half.
		const first = [...words[0]][0];
		const last = words.length > 1 ? [...words[words.length - 1]][0] : '';
		return (first + last).toUpperCase();
	}

	// Listed in full so Tailwind finds every class.
	const FALLBACK_TONES = [
		'bg-pink-500/10 text-pink-700 dark:text-pink-300',
		'bg-amber-500/10 text-amber-700 dark:text-amber-300',
		'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
		'bg-sky-500/10 text-sky-700 dark:text-sky-300',
		'bg-violet-500/10 text-violet-700 dark:text-violet-300',
		'bg-lime-500/10 text-lime-700 dark:text-lime-300'
	];

	/** The same name always gets the same fallback colour. */
	export function fallbackTone(name: string) {
		let hash = 0;
		for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0;
		return FALLBACK_TONES[Math.abs(hash) % FALLBACK_TONES.length];
	}

	const PRESENCE: Record<AvatarLabelPresence, { class: string; label: string }> = {
		online: { class: 'bg-emerald-600 dark:bg-emerald-400', label: 'Online' },
		away: { class: 'bg-amber-600 dark:bg-amber-400', label: 'Away' },
		busy: { class: 'bg-red-600 dark:bg-red-400', label: 'Busy' },
		offline: { class: 'bg-muted-foreground', label: 'Offline' }
	};
</script>

<script lang="ts">
	import * as Avatar from '#lib/components/ui/avatar/index.js';
	import { cn } from '#lib/utils.js';

	let {
		ref = $bindable(null),
		class: className,
		name,
		description,
		src,
		initials,
		size = 'default',
		presence,
		aside,
		...restProps
	}: AvatarLabelProps = $props();
</script>

<div
	bind:this={ref}
	data-slot="avatar-label"
	class={cn(
		'flex min-w-0 items-center gap-2',
		size === 'lg' && 'gap-3',
		size === 'xs' && 'gap-1.5',
		className
	)}
	{...restProps}
>
	<!-- The avatar has no xs: it is the sm one, forced to 20px with 10px initials. Forced (!), so
	     it holds whatever the installed avatar calls its own size classes. -->
	<Avatar.Root size={size === 'xs' ? 'sm' : size} class={size === 'xs' ? 'size-5!' : undefined}>
		{#if src}<Avatar.Image {src} alt="" />{/if}
		<Avatar.Fallback
			class={cn('font-medium', size === 'xs' && 'text-[0.625rem]!', fallbackTone(name))}
		>
			{initials ?? initialsOf(name)}
		</Avatar.Fallback>
		{#if presence}
			<Avatar.Badge class={cn(PRESENCE[presence].class, size === 'xs' && 'size-1.5!')}>
				<span class="sr-only">{PRESENCE[presence].label}</span>
			</Avatar.Badge>
		{/if}
	</Avatar.Root>
	<div class="flex min-w-0 flex-col">
		<div class="flex min-w-0 items-center gap-1.5">
			<span data-slot="avatar-label-name" class="truncate text-sm">{name}</span>
			{@render aside?.()}
		</div>
		{#if description}
			<span data-slot="avatar-label-description" class="truncate text-xs text-muted-foreground">
				{description}
			</span>
		{/if}
	</div>
</div>
