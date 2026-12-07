// Écarts de la relecture seetkat de b11a-commandes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { erreurs, etapes } from '../web/actions/nouveau-projet.mjs';

const table = JSON.parse(readFileSync(new URL('../web/actions/autorisations.json', import.meta.url), 'utf8'));
const saisie = { nom: 'demo-app', dossier: 'C:\\IT-Mozaic\\demo-app', criticite: '1', depot: 'compte/demo-app' };

test('retour à la ligne en bord de motif refusé', () => {
  for (const cheminsC of ['db/**\n', '\r\ndb/**', 'a,\u2028,b', 'a,\tb']) {
    assert.deepEqual(Object.keys(erreurs({ ...saisie, cheminsC })), ['cheminsC'], JSON.stringify(cheminsC));
  }
});

test('nom de dépôt « . » ou « .git » refusé', () => {
  for (const depot of ['compte/.', 'compte/.git', 'compte/.GIT']) assert.deepEqual(Object.keys(erreurs({ ...saisie, depot })), ['depot'], depot);
  assert.deepEqual(erreurs({ ...saisie, depot: 'compte/.github' }), {});
});

test('étape Sàmm : aucun autre texte que la liste admise', () => {
  const e = etapes(saisie, table).find(x => x.niveau === 'samm');
  for (const { texte } of e.blocs) assert.match(texte, /^(samm action demarrer |\/(jaraaf|bekneeg) start )demo-app$/);
});
