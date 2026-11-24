const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const read = name => readFileSync(resolve(__dirname, '../src', name), 'utf8');

test('le lien d’évitement cible le contenu principal', () => {
  const layout = read('app/layout.tsx');
  const target = layout.match(/className="memories-skip" href="#([^"]+)"/)?.[1];
  assert.ok(target);
  assert.ok(layout.includes('<main id="' + target + '"'));
});

test('les cinq entrées du menu ouvrent des routes existantes et signalent la page active', () => {
  const sidebar = read('components/ui/Sidebar.tsx');
  const links = [...sidebar.matchAll(/href: '([^']+)'/g)].map(match => match[1]);
  assert.equal(links.length, 5);
  for (const path of links) assert.ok(read('app' + (path === '/' ? '' : path) + '/page.tsx').length);
  assert.match(sidebar, /aria-current=\{isActive \? 'page' : undefined\}/);
});
