import test from 'node:test';
import assert from 'node:assert/strict';
import { detail } from '../web/tiroir.mjs';

test('texte de ticket sans caractère de contrôle ni de direction', () => {
  const sale = 'a‮b\nc';
  const [t] = detail({ branches: [{ lot: 'x' }], tickets: [{ lot: 'x', id: sale, classe: sale, question: sale, defaut: sale, options: [{ code: sale, texte: sale }] }] }, 'x').tickets;
  assert.deepEqual(t, { id: 'a b c', classe: 'a b c', question: 'a b c', defaut: 'a b c', options: ['a b c : a b c'] });
});
