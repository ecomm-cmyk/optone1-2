// Writes the page's HTML into dist/index.html, so the text can be read
// by search engines and by visitors without JavaScript.
import { readFile, rm, writeFile } from 'node:fs/promises';
import { render } from '../.ssr/entry-server.js';

const page = new URL('../dist/index.html', import.meta.url);
const slot = '<div id="root"></div>';
const html = await readFile(page, 'utf8');

if (!html.includes(slot)) throw new Error(`Could not find ${slot} in dist/index.html`);

await writeFile(page, html.replace(slot, () => `<div id="root">${render()}</div>`));
await rm(new URL('../.ssr', import.meta.url), { recursive: true, force: true });
console.log('Page text written into dist/index.html');
