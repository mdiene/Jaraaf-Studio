import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const code = readFileSync(new URL('../web/panneaux.mjs', import.meta.url), 'utf8');

test('panneaux : textContent seulement, aucune requête ni stockage', () => {
  assert.doesNotMatch(code, /innerHTML|outerHTML|insertAdjacentHTML|\bfetch\b|XMLHttpRequest|sendBeacon|WebSocket|localStorage/);
});

test('panneaux : clic, survol, Entrée, Espace et Échap branchés', () => {
  for (const motif of [/addEventListener\('click'/, /addEventListener\('pointerover'/, /e\.key !== 'Enter' && e\.key !== ' '/, /e\.key === 'Escape'/]) {
    assert.match(code, motif);
  }
});
