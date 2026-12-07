import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bandeau, lignes } from '../web/metriques.mjs';
import { controler } from '../web/etat.mjs';

const fixture = nom => JSON.parse(readFileSync(new URL(`../fixtures/${nom}.json`, import.meta.url), 'utf8'));
const avec = fixture('depot-metriques');
const NOMS = ['tickets ouverts', 'tickets sans réponse', 'lots orphelins', 'constats majeurs ouverts', 'délai moyen de fusion'];
const valeurs = l => l.champs.map(([, v]) => v);
const ND = ['n/d', 'n/d', 'n/d', 'n/d', 'n/d'];

test('avec bloc : les valeurs lues, 0 compris', () => {
  assert.equal(controler(avec), null);
  const [l] = lignes(avec);
  assert.equal(l.nom, 'projet-epsilon');
  assert.deepEqual(l.champs.map(([k]) => k), NOMS);
  assert.deepEqual(valeurs(l), ['4', '1', '0', '2', '3,5 h (9 fusions sur 14 j)']);
});

test('sans bloc ou bloc null : n/d', () => {
  assert.deepEqual(valeurs(lignes(fixture('depot-lots'))[0]), ND);
  assert.deepEqual(valeurs(lignes({ ...avec, metriques: null })[0]), ND);
  assert.deepEqual(valeurs(lignes({ ...avec, metriques: 'x' })[0]), ND);
});

test('valeur absente ou mal typée, délai null : n/d', () => {
  const m = { tickets_ouverts: '4', tickets_sans_reponse: -1, lots_orphelins: 1.5, delai_moyen_fusion_h: null, fusions_14j: 0 };
  assert.deepEqual(valeurs(lignes({ ...avec, metriques: m })[0]), ND);
  const delai = d => valeurs(lignes({ ...avec, metriques: { delai_moyen_fusion_h: d } })[0])[4];
  assert.equal(delai(0), '0 h');
  assert.equal(delai('2'), 'n/d');
});

test('dépôt : le bloc du projet sert si la racine n\'en a pas', () => {
  const { metriques, ...sans } = avec;
  assert.equal(valeurs(lignes({ ...sans, projet: { ...avec.projet, metriques } })[0])[0], '4');
});

test('amont : une ligne par projet, plus « amont » si la racine a un bloc', () => {
  const e = { portee: 'amont', projets: [{ nom: 'a', metriques: avec.metriques }, { nom: 'b', metriques: null }] };
  assert.deepEqual(lignes(e).map(l => [l.nom, valeurs(l)[0]]), [['a', '4'], ['b', 'n/d']]);
  assert.deepEqual(lignes({ ...e, metriques: avec.metriques }).map(l => l.nom), ['amont', 'a', 'b']);
});

const noeud = tag => ({
  tag, enfants: [], textContent: '', className: '', hidden: false,
  append(...n) { this.enfants.push(...n); },
  replaceChildren(...n) { this.enfants = n; },
  set innerHTML(v) { throw new Error('balisage interdit'); },
});
const doc = { createElement: noeud };
const tous = n => [n, ...n.enfants.flatMap(tous)];

test('rendu : texte lu par textContent, aucun champ de saisie', () => {
  const section = noeud('section');
  bandeau(doc, section, { ...avec, projet: { ...avec.projet, nom: '<img src=x>' } });
  assert.equal(section.hidden, false);
  const n = tous(section);
  assert.ok(n.some(x => x.textContent === '<img src=x>'));
  assert.ok(n.some(x => x.textContent === '3,5 h (9 fusions sur 14 j)'));
  assert.ok(!n.some(x => ['input', 'textarea', 'select', 'form', 'button'].includes(x.tag)));
});

test('aucun état : bandeau caché et vidé', () => {
  const section = noeud('section');
  bandeau(doc, section, avec);
  bandeau(doc, section, null);
  assert.equal(section.hidden, true);
  assert.equal(section.enfants.length, 0);
});

test('le module ne demande et n\'écrit rien', () => {
  const source = readFileSync(new URL('../web/metriques.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /fetch|XMLHttpRequest|sendBeacon|localStorage|innerHTML/);
});
