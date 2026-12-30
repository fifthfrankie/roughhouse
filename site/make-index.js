// Writes c/index.md, the one file an AI reads to choose and add a component.
import { writeFileSync, existsSync } from 'node:fs';
import { all, recipe, rules } from './catalog.js';

const missing = all.filter(c => !existsSync(new URL(`../c/${c.id}.js`, import.meta.url)));
if (missing.length) throw new Error('No file in c/ for: ' + missing.map(c => c.id));

const kinds = [...new Set(all.map(c => c.kind))];
writeFileSync(new URL('../c/index.md', import.meta.url), `# Roughhouse: ${all.length} animated components

Choose with the table, then use only that component's recipe. Do not open the .js files.
Paths start at the folder that holds c/. While the gallery runs locally, that is http://localhost:4321/ (or whatever address \`npm start\` prints).
Skip a component if its "not when" applies. No more than two on a page.

Categories (like a component library): ${kinds.join(', ')}.

| id | category | good for | not when |
|---|---|---|---|
${all.map(c => `| ${c.id} | ${c.kind} | ${c.use} | ${c.skip} |`).join('\n')}

## Rules

${rules}

## Recipes

${all.map(c => `### ${c.id}\n${recipe(c, '')}`).join('\n\n')}
`);
