// Constats de la relecture de b12a-damier.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { grouper } from '../web/plan.mjs';

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('priorité numérique : gardée, affichée et prise au tri', () => {
  const { paquets } = grouper({ plan: { paquets: [{ id: 'b', priorite: 2 }, { id: 'a', priorite: 1 }] } });
  assert.deepEqual(paquets.map(p => [p.id, p.priorite]), [['a', '1'], ['b', '2']]);
});

test('mouvement : la pulsation est coupée par la règle globale, que rien ne contourne', () => {
  const global = lire('web/style.css');
  assert.match(global, /prefers-reduced-motion: reduce\) \{ \*, \*::before \{ animation: none !important/);
  assert.match(global, /body\.sans-mouvement \* \{ animation: none !important/);
  assert.doesNotMatch(lire('web/plan.css'), /animation:[^;}]*!important/);
});
