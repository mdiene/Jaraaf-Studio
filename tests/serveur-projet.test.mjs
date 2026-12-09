// r2 : fait entrer serveur/tests/projet.ps1 dans la porte (node --test tests/*.test.mjs) sans toucher scratch.config.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

test('serveur : GET /etat?projet= (pwsh serveur/tests/projet.ps1, code 0)', () => {
  const racine = fileURLToPath(new URL('..', import.meta.url));
  const r = spawnSync('pwsh', ['-NoProfile', '-File', 'serveur/tests/projet.ps1'], { cwd: racine, encoding: 'utf8', timeout: 180000 });
  assert.equal(r.error, undefined, String(r.error));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /^0 échec\(s\)$/m);
  assert.match(r.stdout, /ok {4}HTTP jaraaf-studio 200, projet\.nom/);
});
