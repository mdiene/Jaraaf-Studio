// r3 : fait entrer serveur/tests/web.ps1 dans la porte (node --test tests/*.test.mjs) sans toucher scratch.config.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

test('serveur : web/ servi à la racine (pwsh serveur/tests/web.ps1, code 0)', () => {
  const racine = fileURLToPath(new URL('..', import.meta.url));
  // Sortie vers un tube : sans ceci pwsh écrit en code page OEM et « é » arrive illisible.
  const script = '[Console]::OutputEncoding = [Text.Encoding]::UTF8; & ./serveur/tests/web.ps1; exit $LASTEXITCODE';
  const r = spawnSync('pwsh', ['-NoProfile', '-Command', script], { cwd: racine, encoding: 'utf8', timeout: 240000 });
  assert.equal(r.error, undefined, String(r.error));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /^0 échec\(s\)$/m);
  assert.match(r.stdout, /ok {4}HTTP GET \/app\.mjs : text\/javascript; charset=utf-8/);
  assert.match(r.stdout, /ok {4}jonction 404 \(\/lien\/secret\.mjs\)/);
  assert.match(r.stdout, /ok {4}page complète \(\d+ fichiers dont \d+ modules, 0 faute\(s\), 0 hors origine\)/);
});
