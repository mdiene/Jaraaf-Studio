import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { controler } from '../web/etat.mjs';

const amont = JSON.parse(readFileSync(new URL('../fixtures/amont.json', import.meta.url), 'utf8'));

test('date « genere » illisible refusée : l\'âge reste toujours calculable', () => {
  for (const genere of ['', 'hier']) assert.ok(controler({ ...amont, genere }), genere);
});
