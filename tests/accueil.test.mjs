// Accueil « À toi » (B15 lot 2) : table d'attendus écrite d'avance sur fixtures/depot-accueil.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { aToi, titre, installerAccueil, RIEN, PUSH, REFUS } from '../web/accueil.mjs';
import { controler } from '../web/etat.mjs';

const etat = JSON.parse(readFileSync(new URL('../fixtures/depot-accueil.json', import.meta.url), 'utf8'));

const ATTENDU = [
  ['ticket', 'T-20261207-0800-acc : Appliquer la migration ?', 'Arbitrer'],
  ['ticket', 'T-20261208-0900-acc : Supprimer la table des essais ?', 'Arbitrer'],
  ['session', 'acc-question : attend une décision', 'Localiser'],
  ['alerte', 'projet-accueil : porte en échec', 'Copier'],
  ['alerte', 'projet-accueil : HANDOFF périmé', 'Copier'],
];

test('fixture valide', () => assert.equal(controler(etat), null));

test('lignes exactement celles de la table, C puis ancienneté', () => {
  assert.deepEqual(aToi(etat).lignes.map(l => [l.type, l.texte, l.action]), ATTENDU);
});

test('push et commandes refusées non relevés ; sessions absentes signalées', () => {
  assert.deepEqual(aToi(etat).nonReleves, [PUSH, REFUS]);
  const { sessions: _, ...sans } = etat;
  assert.deepEqual(aToi(sans).nonReleves, [PUSH, REFUS, 'état de session non relevé']);
  assert.ok(!aToi(sans).lignes.some(l => l.type === 'session'));
});

test('liste vide : Rien ne t\'attend', () => {
  const vide = { ...etat, tickets: [], alertes: [], sessions: [] };
  assert.deepEqual(aToi(vide).lignes, []);
  assert.equal(RIEN, 'Rien ne t\'attend');
});

test('groupes de lots', () => {
  assert.deepEqual(aToi(etat).groupes, [
    ['À trancher', ['acc-question']],
    ['En cours', ['acc-encours']],
    ['Prêt à fusionner', ['acc-pret']],
    ['Fini', ['acc-fini']],
  ]);
});

test('titre de l\'onglet', () => {
  assert.equal(titre(3), '(3) Jaraaf Studio');
  assert.equal(titre(0), 'Jaraaf Studio');
});

test('caractères de contrôle et de direction neutralisés', () => {
  const e = { ...etat, alertes: [{ niveau: 'rouge', texte: 'a‮b\nc' }] };
  assert.equal(aToi(e).lignes.at(-1).texte, 'a b c');
});

test('état illisible ou amont : aucune ligne, pas d\'exception', () => {
  assert.deepEqual(aToi(null).lignes, []);
  assert.deepEqual(aToi({ portee: 'amont', projets: [] }).groupes.flatMap(([, l]) => l), []);
});

// Faux DOM minimal, comme tests/sessions-vue.test.mjs.
const noeud = tag => ({
  tag, enfants: [], textContent: '', className: '', hidden: false, attributs: {},
  append(...n) { this.enfants.push(...n); },
  replaceChildren(...n) { this.enfants = n; },
  setAttribute(k, v) { this.attributs[k] = v; },
  addEventListener(k, f) { this['on' + k] = f; },
});
const tous = n => [n, ...n.enfants.flatMap(tous)];

test('rendu : titre suivi, une action par ligne, texte posé tel quel', () => {
  const doc = { createElement: noeud, title: '' };
  const section = noeud('section');
  const appels = [];
  const rendre = installerAccueil(doc, section, {
    arbitrer: id => appels.push(['arbitrer', id]),
    localiser: lot => appels.push(['localiser', lot]),
    copier: t => appels.push(['copier', t]),
  });
  rendre(etat);
  assert.equal(doc.title, '(5) Jaraaf Studio');
  const boutons = tous(section).filter(n => n.tag === 'button');
  assert.deepEqual(boutons.map(b => b.textContent), ATTENDU.map(l => l[2]));
  boutons.forEach(b => b.onclick());
  assert.deepEqual(appels, [
    ['arbitrer', 'T-20261207-0800-acc'], ['arbitrer', 'T-20261208-0900-acc'],
    ['localiser', 'acc-question'],
    ['copier', 'projet-accueil : porte en échec'], ['copier', 'projet-accueil : HANDOFF périmé'],
  ]);
  const textes = tous(section).map(n => n.textContent);
  for (const t of [PUSH, REFUS, 'À trancher (1)', 'acc-question']) assert.ok(textes.includes(t), t);
  rendre({ ...etat, tickets: [], alertes: [], sessions: [] });
  assert.equal(doc.title, 'Jaraaf Studio');
  assert.ok(tous(section).some(n => n.textContent === RIEN));
  rendre(null); // lecture en échec : rien ne casse
  assert.equal(doc.title, 'Jaraaf Studio');
});

test('relecture sans changement : la section n\'est pas refaite', () => {
  const doc = { createElement: noeud, title: '' };
  const section = noeud('section');
  const rendre = installerAccueil(doc, section, { arbitrer() {}, localiser() {}, copier() {} });
  rendre(etat);
  const avant = section.enfants;
  rendre(structuredClone(etat));
  assert.equal(section.enfants, avant);
  rendre({ ...etat, alertes: [] });
  assert.notEqual(section.enfants, avant);
  assert.equal(doc.title, '(3) Jaraaf Studio');
});

test('aucun état lu : pas de « Rien ne t\'attend »', async () => {
  const { SANS_ETAT } = await import('../web/accueil.mjs');
  const doc = { createElement: noeud, title: '' };
  const section = noeud('section');
  installerAccueil(doc, section, { arbitrer() {}, localiser() {}, copier() {} })(null);
  const textes = tous(section).map(n => n.textContent);
  assert.ok(textes.includes(SANS_ETAT));
  assert.ok(!textes.includes(RIEN));
});
