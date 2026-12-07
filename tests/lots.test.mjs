import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COLONNES, colonne, carte, installerLots } from '../web/lots.mjs';

const etat = JSON.parse(readFileSync(new URL('../fixtures/depot-lots.json', import.meta.url), 'utf8'));
const lot = nom => etat.branches.find(b => b.lot === nom);

const noeud = () => ({
  enfants: [], textContent: '', className: '', hidden: false,
  append(...n) { this.enfants.push(...n); },
  replaceChildren(...n) { this.enfants = n; },
  setAttribute() {},
  after(n) { this.suivant = n; },
});
const doc = { createElement: noeud };
const textes = n => [n.textContent, ...n.enfants.flatMap(textes)].filter(Boolean);
const vue = e => { const ancre = noeud(); installerLots(doc, ancre)(e); return ancre.suivant; };

test('un lot à chaque étape tombe dans la bonne colonne', () => {
  const attendu = ['Cadrage', 'Cadrage', 'Code', 'Porte', 'Relecture', 'Fusionné', 'Fusionné'];
  attendu.forEach((nom, n) => assert.equal(COLONNES[colonne(lot(`delta-etape-${n}`))], nom, `étape ${n}`));
});

test('sans étape courante : après la plus haute faite ; merged : Fusionné ; rien de fait : Cadrage', () => {
  const etapes = (...faits) => Array.from({ length: 7 }, (_, n) => ({ n, etat: faits.includes(n) ? 'fait' : 'a_venir', cases: [] }));
  assert.equal(colonne({ etapes: etapes(0, 1, 2) }), 2); // étape 3
  assert.equal(colonne({ etapes: etapes(1, 3) }), 3);    // étape 4, l'étape 0 incomplète ne ramène pas
  assert.equal(colonne({ etapes: etapes(6) }), 4);
  assert.equal(colonne({ etapes: etapes() }), 0);
  assert.equal(colonne({ statut_lot: 'merged', etapes: etapes() }), 4);
  assert.equal(colonne({}), 0);
});

test('carte : cases faites sur total, agent, preuve de la porte', () => {
  const c = carte(lot('delta-etape-4'));
  assert.deepEqual(c.champs, [['classe', 'C'], ['statut', 'actif'], ['étape', '4 : en cours'],
    ['agent', 'controleur'], ['porte', '.scratch/reports/gate-delta-etape-4.json'], ['cases', '5 sur 7']]);
  const vide = carte({ lot: 'x', etapes: [] });
  assert.equal(vide.champs.find(([k]) => k === 'agent')[1], 'n/d');
  assert.equal(vide.champs.find(([k]) => k === 'porte')[1], 'n/d');
});

test('badge : seulement si relecture_perimee vaut true', () => {
  assert.equal(carte(lot('delta-etape-4')).perimee, true);
  assert.equal(carte(lot('delta-etape-3')).perimee, false); // false
  assert.equal(carte(lot('delta-etape-2')).perimee, false); // absent
  assert.equal(carte({ relecture_perimee: 'true' }).perimee, false);
  assert.equal(textes(vue(etat)).filter(t => t === 'relecture périmée').length, 1);
});

test('vue : cinq colonnes, texte hostile gardé tel quel, amont et sans lot', () => {
  const hostile = { ...etat, branches: [{ lot: '<img src=x onerror=alert(1)>', etapes: [] }] };
  const t = textes(vue(hostile));
  assert.ok(t.includes('<img src=x onerror=alert(1)>'));
  for (const nom of COLONNES) assert.ok(t.some(x => x.startsWith(nom)), nom);
  assert.ok(textes(vue({ ...etat, branches: [] })).includes('Aucun lot'));
  assert.equal(vue({ portee: 'amont', projets: [] }).hidden, true);
  assert.equal(vue(null).hidden, true);
});

test('état mal formé : n/d, jamais d’exception ni de valeur héritée', () => {
  const c = carte({ lot: { toString: 1 }, classe: 3, statut_lot: 'constructor', agent: [], etapes: [{ etat: 'constructor', cases: [{ preuve: {} }] }] });
  assert.equal(c.nom, 'n/d');
  assert.deepEqual(c.champs.map(([, v]) => v), ['n/d', 'constructor', 'n/d', 'n/d', 'n/d', '0 sur 1']);
  assert.equal(carte({ etapes: [{ n: 2, etat: 'toString' }] }).champs[2][1], '2 : toString');
});

test('sous 900 px, le kanban passe après l’inspecteur et la console', () =>
  assert.match(readFileSync(new URL('../web/lots.css', import.meta.url), 'utf8'), /max-width: 900px\) \{ #lots \{ order: 1; \} \}/));
