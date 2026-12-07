import { test } from 'node:test';
import assert from 'node:assert/strict';
import { commande, panier } from '../web/actions/actions.mjs';
import { champs } from '../web/arbitrages.mjs';

// La forme que natt.ps1 produit : sans options, donc « valeur à donner ».
const libre = { id: 'T-4', classe: 'C', question: 'continuer ?', options: [], defaut: 'non', valeur_a_donner: true };
const ligne = plus => commande('repondre', { projet: 'alpha', ticket: libre, oui: 'OUI', ...plus });
const debut = 'jaraaf.ps1 repondre -Projet alpha -Source samm -Reponse "T-4 : ';

test('ticket sans options : OUI, NON et DÉFAUT sans valeur', () => {
  for (const choix of ['OUI', 'NON', 'DÉFAUT']) assert.equal(ligne({ choix }), `${debut}${choix}"`);
  assert.equal(ligne({ choix: 'NON', valeur: '' }), `${debut}NON"`);
  assert.equal(panier([{ projet: 'alpha', ticket: libre, choix: 'OUI', oui: 'OUI' }])[0].ligne, `${debut}OUI"`);
});

test('valeur donnée : jointe, et toujours contrôlée', () => {
  assert.equal(ligne({ choix: 'OUI', valeur: 'D-12' }), `${debut}OUI D-12"`);
  assert.throws(() => ligne({ choix: 'OUI', valeur: 'a"b' }), /valeur/);
});

test('avec options, la valeur reste exigée', () => {
  const ticket = { ...libre, options: [{ code: 'A', texte: 'a' }] };
  assert.throws(() => commande('repondre', { projet: 'alpha', ticket, choix: 'A', oui: 'OUI' }), /valeur/);
});

test('champ dit facultatif', () => {
  const noeud = () => ({ textContent: '', className: '', append() {}, setAttribute() {}, addEventListener() {} });
  const textes = champs({ createElement: noeud }, libre, {}).map(n => n.textContent);
  assert.ok(textes.some(t => t.startsWith('Valeur, facultative')));
  assert.ok(!textes.includes('valeur à donner'));
});
