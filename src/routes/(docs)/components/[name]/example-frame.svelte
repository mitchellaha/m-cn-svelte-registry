<script lang="ts">
	import type { Snippet } from 'svelte';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import type { Code } from '../../../docs/types.js';
	import CodeBlock from './code-block.svelte';

	/** Preview and Code tabs over one demo. */
	let { preview, code }: { preview: Snippet; code: Code } = $props();

	let tab = $state('preview');
</script>

<Tabs.Root bind:value={tab} class="gap-2">
	<Tabs.List>
		<Tabs.Trigger value="preview">Preview</Tabs.Trigger>
		<Tabs.Trigger value="code">Code</Tabs.Trigger>
	</Tabs.List>
	<!-- Not a Tabs.Content, which unmounts when hidden: the demo keeps its state across Code. -->
	<div hidden={tab !== 'preview'}>{@render preview()}</div>
	<Tabs.Content value="code">
		<CodeBlock {code} class="max-h-[32rem]" />
	</Tabs.Content>
</Tabs.Root>
