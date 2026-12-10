<script lang="ts">
	import type { Component } from 'svelte';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import type { Code } from '../../../docs/types.js';
	import CodeBlock from './code-block.svelte';

	let { component: Demo, code }: { component: Component; code: Code } = $props();
</script>

<Tabs.Root value="preview" class="gap-2">
	<Tabs.List>
		<Tabs.Trigger value="preview">Preview</Tabs.Trigger>
		<Tabs.Trigger value="code">Code</Tabs.Trigger>
	</Tabs.List>
	<Tabs.Content value="preview" class="overflow-x-auto rounded-lg border bg-background p-4">
		<Demo />
	</Tabs.Content>
	<Tabs.Content value="code">
		<CodeBlock {code} class="max-h-[32rem]" />
	</Tabs.Content>
</Tabs.Root>
