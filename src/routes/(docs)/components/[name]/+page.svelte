<script lang="ts">
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import type { Viewport } from '../../../demos/index.js';
	import { docs } from '../../../docs/index.js';
	import type { TocItem } from '../../../docs/types.js';
	import PreviewFrame from '../../../preview-frame.svelte';
	import CodeBlock from './code-block.svelte';
	import ExampleFrame from './example-frame.svelte';
	import InlineText from './inline-text.svelte';
	import InstallTabs from './install-tabs.svelte';
	import PageToc from './page-toc.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let viewport = $state<Viewport>('desktop');
	const entry = $derived(docs[data.name]);
	const code = $derived('code' in data ? data.code : undefined);

	const toc = $derived<TocItem[]>(
		entry
			? [
					{ id: 'installation', label: 'Installation', depth: 1 },
					{ id: 'usage', label: 'Usage', depth: 1 },
					{ id: 'features', label: 'Features', depth: 1 },
					{ id: 'examples', label: 'Examples', depth: 1 },
					...entry.examples.map((e) => ({ id: e.id, label: e.title, depth: 2 as const })),
					{ id: 'api', label: 'API Reference', depth: 1 },
					...entry.api.map((a) => ({ id: `api-${a.title}`, label: a.title, depth: 2 as const }))
				]
			: []
	);
</script>

<svelte:head>
	<title>{data.title} · m-cn-svelte registry</title>
</svelte:head>

{#snippet heading(id: string, label: string)}
	<h2 {id} class="scroll-mt-16 border-b pb-2 text-base font-semibold tracking-tight">
		<a href="#{id}" class="hover:underline">{label}</a>
	</h2>
{/snippet}

<div class="flex gap-10">
	<div class="flex min-w-0 flex-1 flex-col gap-10">
		<div class="flex flex-col gap-1">
			<h1 class="text-2xl font-semibold tracking-tight">{data.title}</h1>
			<p class="max-w-prose text-sm text-muted-foreground">{entry?.lead ?? data.description}</p>
		</div>

		<!-- Keyed so moving to another item remounts its demos; the chosen width carries over. -->
		{#key data.name}
			{#if code}
				<Tabs.Root value="preview" class="gap-2">
					<Tabs.List>
						<Tabs.Trigger value="preview">Preview</Tabs.Trigger>
						<Tabs.Trigger value="code">Code</Tabs.Trigger>
					</Tabs.List>
					<Tabs.Content value="preview">
						<PreviewFrame name={data.name} title={data.title} bind:viewport />
					</Tabs.Content>
					<Tabs.Content value="code">
						<CodeBlock code={code.demo} class="max-h-[32rem]" />
					</Tabs.Content>
				</Tabs.Root>
			{:else}
				<PreviewFrame name={data.name} title={data.title} bind:viewport />
			{/if}

			<section class="flex flex-col gap-3">
				{@render heading('installation', 'Installation')}
				<InstallTabs name={data.name} />
				{#if entry?.setup && code}
					<ol class="flex list-decimal flex-col gap-3 pl-5 text-sm marker:text-muted-foreground">
						{#each entry.setup as step, i (i)}
							<li class="flex flex-col gap-2 pl-1">
								<p><InlineText text={step.text} /></p>
								{#if code.setup[i]}
									<CodeBlock code={code.setup[i]} />
								{/if}
							</li>
						{/each}
					</ol>
				{/if}
			</section>

			{#if entry && code}
				<section class="flex flex-col gap-3">
					{@render heading('usage', 'Usage')}
					{#each code.usage as snippet, i (i)}
						<CodeBlock code={snippet} />
					{/each}
				</section>

				<section class="flex flex-col gap-3">
					{@render heading('features', 'Features')}
					<div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
						{#each entry.features as group (group.title)}
							<div class="flex flex-col gap-2 rounded-lg border p-4">
								<h3 class="text-sm font-medium">{group.title}</h3>
								<ul class="flex flex-col gap-1.5 text-xs text-muted-foreground">
									{#each group.items as feature (feature)}
										<li class="flex gap-2">
											<span class="mt-1.5 size-1 shrink-0 rounded-full bg-muted-foreground/60"
											></span>
											<span><InlineText text={feature} /></span>
										</li>
									{/each}
								</ul>
							</div>
						{/each}
					</div>
				</section>

				<section class="flex flex-col gap-8">
					{@render heading('examples', 'Examples')}
					{#each entry.examples as example (example.id)}
						<div class="flex flex-col gap-3">
							<div class="flex flex-col gap-1">
								<h3 id={example.id} class="scroll-mt-16 text-sm font-semibold">
									<a href="#{example.id}" class="hover:underline">{example.title}</a>
								</h3>
								<p class="max-w-prose text-sm text-muted-foreground">
									<InlineText text={example.description} />
								</p>
							</div>
							<ExampleFrame component={example.component} code={code.examples[example.id]} />
						</div>
					{/each}
				</section>

				<section class="flex flex-col gap-8">
					{@render heading('api', 'API Reference')}
					{#each entry.api as part (part.title)}
						<div class="flex flex-col gap-2">
							<h3 id="api-{part.title}" class="scroll-mt-16 text-sm font-semibold">
								{part.title}
							</h3>
							{#if part.description}
								<p class="text-sm text-muted-foreground"><InlineText text={part.description} /></p>
							{/if}
							<div class="overflow-x-auto rounded-lg border">
								<table class="w-full text-left text-xs">
									<thead class="bg-muted/40 text-muted-foreground">
										<tr class="border-b">
											<th class="px-3 py-2 font-medium">Prop</th>
											<th class="px-3 py-2 font-medium">Type</th>
											<th class="px-3 py-2 font-medium">Default</th>
											<th class="px-3 py-2 font-medium">Description</th>
										</tr>
									</thead>
									<tbody>
										{#each part.rows as row (row.name)}
											<tr class="border-b align-top last:border-b-0">
												<td class="px-3 py-2 font-mono whitespace-nowrap">{row.name}</td>
												<td class="px-3 py-2 font-mono text-muted-foreground">{row.type}</td>
												<td class="px-3 py-2 font-mono text-muted-foreground">
													{row.default ?? '-'}
												</td>
												<td class="min-w-56 px-3 py-2 text-muted-foreground">
													<InlineText text={row.description} />
												</td>
											</tr>
										{/each}
									</tbody>
								</table>
							</div>
						</div>
					{/each}
				</section>
			{/if}
		{/key}
	</div>

	{#if toc.length}
		<aside class="sticky top-18 hidden h-fit w-44 shrink-0 xl:block">
			<PageToc items={toc} />
		</aside>
	{/if}
</div>
