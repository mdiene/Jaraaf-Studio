// Seconde relecture de b12c-actions : ticket J sans « Arbitrer », texte lu sans caractère de direction.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { grouper } from '../web/plan.mjs';
import { detail } from '../web/plan-panneau.mjs';

const etat = JSON.parse(readFileSync(new URL('../fixtures/depot-plan.json', import.meta.url), 'utf8'));

test('un ticket J est cité mais ne propose pas d’arbitrage', () => {
  const aide = grouper(etat).paquets.find(p => p.titre === 'Aide en ligne');
  const d = detail(etat, aide);
  assert.equal(d.tickets.length, 1);
  assert.deepEqual(d.critiques, []);
});

test('titre, lot, agent et preuve lus sans caractère de direction', () => {
  const d = detail({ branches: [{ lot: 'a‮b', etapes: [{ n: 2, etat: 'echec', cases: [{ preuve: 'p‮q' }] }] }], tickets: [] },
    { titre: 't‮u', etat: 'bloque', pct: 0, lots: [{ nom: 'a‮b', etat: 'bloque', agent: 'g‮h' }] });
  assert.doesNotMatch(JSON.stringify(d), /‮/);
  assert.deepEqual(d.preuves, ['p q']);
});
