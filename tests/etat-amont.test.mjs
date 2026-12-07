import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { controler } from '../web/etat.mjs';

const amont = JSON.parse(readFileSync(new URL('../fixtures/amont.json', import.meta.url), 'utf8'));

test('amont : alertes mal formées refusées (le dernier bon état reste affiché)', () => {
  for (const alertes of [{}, [null], 'x']) assert.ok(controler({ ...amont, alertes }));
  assert.equal(controler({ ...amont, alertes: [] }), null);
});
