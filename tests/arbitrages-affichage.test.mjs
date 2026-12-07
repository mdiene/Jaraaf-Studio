import { test } from 'node:test';
import assert from 'node:assert/strict';
import { champs } from '../web/arbitrages.mjs';

const noeud = tag => {
  const n = { tag, textContent: '', className: '', ecoute: {}, classList: { add() {}, remove() {} },
    append() {}, setAttribute() {}, addEventListener(k, f) { n.ecoute[k] = f; } };
  return n;
};
const ticket = { id: 'T-1', classe: 'J', question: 'garder ‮non ?', options: [{ code: 'A', texte: 'oui\nnon' }], defaut: 'A' };

test('texte lu sans caractère de direction ni retour à la ligne ; reclic sans effet', () => {
  let changements = 0;
  const [question, a] = champs({ createElement: noeud }, ticket, {}, () => { changements++; });
  assert.equal(question.textContent, 'garder  non ?');
  assert.equal(a.textContent, 'A : oui non');
  a.ecoute.click();
  a.ecoute.click();
  assert.equal(changements, 1);
});
