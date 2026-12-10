import { readFile } from 'node:fs/promises';
import { error } from '@sveltejs/kit';
import { codeToHtml } from 'shiki';
import registry from '../../../../../registry.json';
import { docs, displaySource } from '../../../docs/index.js';
import type { Code, CodeLang } from '../../../docs/types.js';
import { groups } from '../../../groups.js';
import type { EntryGenerator, PageServerLoad } from './$types';

// Emits build/components/<name>/index.html, so Pages serves it without a redirect.
export const trailingSlash = 'always';

// Components and composites only; page blocks live on /blocks.
const items = groups.flatMap((g) => g.items);

export const entries: EntryGenerator = () => items.map((item) => ({ name: item.name }));

// Runs at prerender only, so Shiki never ships to the browser.
const highlight = async (source: string, lang: CodeLang, file?: string): Promise<Code> => ({
	source,
	lang,
	file,
	html: await codeToHtml(source, { lang, themes: { light: 'github-light', dark: 'github-dark' } })
});

const read = async (path: string) => displaySource(await readFile(path, 'utf8'));

export const load: PageServerLoad = async ({ params }) => {
	const item = items.find((i) => i.name === params.name);
	if (!item) error(404, `No component named ${params.name}`);

	const entry = docs[item.name];
	if (!entry) return { name: item.name, title: item.title, description: item.description };

	// The main demo: a block's published `*-demo.svelte`, else the site's own ui-item demo.
	const files = registry.items.find((i) => i.name === item.name)?.files ?? [];
	const demoPath =
		files.find((f) => f.path.endsWith('-demo.svelte'))?.path ??
		`src/routes/demos/${item.name}-demo.svelte`;

	const [demo, usage, examples, setup] = await Promise.all([
		highlight(await read(demoPath), 'svelte'),
		Promise.all(entry.usage.map((s) => highlight(s.code, s.lang, s.file))),
		Promise.all(
			entry.examples.map(
				async (e) => [e.id, await highlight(await read(e.file), 'svelte')] as const
			)
		),
		Promise.all(
			(entry.setup ?? []).map((s) =>
				s.snippet ? highlight(s.snippet.code, s.snippet.lang, s.snippet.file) : null
			)
		)
	]);

	return {
		name: item.name,
		title: item.title,
		description: item.description,
		code: { demo, usage, examples: Object.fromEntries(examples), setup }
	};
};
