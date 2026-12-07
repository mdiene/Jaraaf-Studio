// Le bandeau de métriques est branché : rendre() le remplit, la page le porte.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rendre } from '../web/vue.mjs';

const lire = chemin => readFileSync(new URL(`../${chemin}`, import.meta.url), 'utf8');
const noeud = tag => ({
  tag, enfants: [], textContent: '', className: '', hidden: false,
  append(...n) { this.enfants.push(...n); },
  replaceChildren(...n) { this.enfants = n; },
});
const tous = n => [n, ...n.enfants.flatMap(tous)];

test('rendre() remplit le bandeau, puis le cache sans état', () => {
  const section = noeud('section');
  const doc = { createElement: noeud, getElementById: id => id === 'metriques' ? section : null };
  const etat = JSON.parse(lire('fixtures/depot-metriques.json'));
  rendre(doc, noeud('main'), { etat, erreur: null });
  assert.equal(section.hidden, false);
  assert.ok(tous(section).some(n => n.textContent === 'tickets ouverts'));
  rendre(doc, noeud('main'), { etat: null, erreur: 'HTTP 500' });
  assert.equal(section.hidden, true);
  assert.equal(section.enfants.length, 0);
});

test('la page porte la section cachée et sa feuille', () => {
  const page = lire('web/index.html');
  assert.match(page, /<section id="metriques"[^>]* hidden><\/section>/);
  assert.match(page, /href="metriques\.css"/);
});
