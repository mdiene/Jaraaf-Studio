import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { changements } from '../web/trace.mjs';

const alpha = () => JSON.parse(readFileSync(new URL('../fixtures/depot-ticket-c.json', import.meta.url), 'utf8'));

test('alerte aggravée : de nouveau signalée', () => {
  const avant = alpha(), apres = alpha();
  apres.alertes[0].niveau = 'rouge';
  assert.deepEqual(changements(avant, apres).map(c => c.tag), ['FAIL']);
});
