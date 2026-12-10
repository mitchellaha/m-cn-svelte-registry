import { codeToHtml } from 'shiki';

// Prerender only, so Shiki never ships to the browser. Style the output with the `shiki-code`
// class in layout.css.
export const highlight = (source: string, lang: string) =>
	codeToHtml(source, { lang, themes: { light: 'github-light', dark: 'github-dark' } });
