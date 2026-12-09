import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { modele, installerVueLot } from '../web/vue-lot.mjs';

const etat = JSON.parse(readFileSync(new URL('../fixtures/depot-vue-lot.json', import.meta.url), 'utf8'));
const NOMS = ['Fiche et ticket', 'Spécification', 'Code et tests', 'Porte', 'Décisions de Moussa', 'Double relecture', 'Fusion', 'Clôture'];

// Table d'attendus : lot -> étapes, halo, bandeau, tickets, commandes.
const ATTENDUS = {
  'delta-vue': {
    etats: ['fait', 'fait', 'fait', 'fait', 'question', 'question', 'a_venir', 'a_venir'],
    halo: 4,
    bandeau: [['classe', 'C'], ['étape', '5 sur 8'], ['porte', 'PASS'], ['relecture', 'périmée'], ['décisions en attente', '2']],
    tickets: { 'T-20261209-1000-delta-bareme': 4, 'T-20261209-1005-delta-ecran': 1 },
    commandes: ['scratch.ps1 gate -Name delta-vue'],
  },
  'delta-echec': {
    etats: ['fait', 'fait', 'fait', 'echec', 'a_venir', 'a_venir', 'a_venir', 'a_venir'],
    halo: 3,
    bandeau: [['classe', 'courant'], ['étape', '4 sur 8'], ['porte', 'échec'], ['relecture', 'non relevé'], ['décisions en attente', '0']],
    tickets: {},
    commandes: ['scratch.ps1 gate -Name delta-echec'],
  },
};

for (const [lot, a] of Object.entries(ATTENDUS)) {
  test(`${lot} : étapes, halo, bandeau, tickets, commandes`, () => {
    const m = modele(etat, lot);
    assert.deepEqual(m.etapes.map(e => e.nom), NOMS);
    assert.deepEqual(m.etapes.map(e => e.etat), a.etats);
    assert.deepEqual(m.etapes.flatMap((e, i) => e.halo ? [i] : []), [a.halo]);
    assert.deepEqual(m.bandeau, a.bandeau);
    assert.deepEqual(Object.fromEntries(m.tickets.map(t => [t.id, t.etape])), a.tickets);
    assert.deepEqual(m.commandes, a.commandes);
  });
}

test('lot absent, sans étapes : repli « non relevé »', () => {
  assert.equal(modele(etat, 'absent'), null);
  const m = modele({ branches: [{ lot: 'x' }], tickets: [] }, 'x');
  assert.ok(m.etapes.every(e => e.etat === 'non relevé' && !e.halo));
  assert.deepEqual(m.bandeau.find(([k]) => k === 'étape'), ['étape', 'non relevé']);
});

test('échec de porte et ticket C ensemble : le halo reste sur la porte, antérieure', () => {
  const e = structuredClone(etat);
  e.tickets.push({ ...e.tickets[0], id: 'T-x', lot: 'delta-echec' });
  const m = modele(e, 'delta-echec');
  assert.deepEqual(m.etapes.flatMap((p, i) => p.halo ? [i] : []), [3]);
  assert.equal(m.courant, 3);
});

test('lot entièrement fait : étape courante = clôture', () => {
  const e = structuredClone(etat);
  e.branches[1].etapes.forEach(p => { p.etat = 'fait'; });
  const m = modele(e, 'delta-echec');
  assert.equal(m.courant, 7);
  assert.deepEqual(m.bandeau[1], ['étape', '8 sur 8']);
});

test('lot du plan sans branche : l’écran le dit au lieu de rester muet', () => {
  const vue = installerVueLot(el, () => {}, doc);
  vue.rafraichir(etat);
  vue.ouvrir('absent');
  assert.ok(textes(vue.noeud).includes('lot non relevé dans l’état lu'));
});

test('HANDOFF : texte, jamais du balisage ; sans session « non relevé »', () => {
  assert.deepEqual(modele(etat, 'delta-vue').handoff.lignes, ['Fait : écran', 'Reste : <b>relecture</b>', 'Prochaine action : attendre la réponse']);
  const sans = modele(etat, 'delta-echec').handoff;
  assert.deepEqual([sans.lignes, sans.message], [[], 'état de session non relevé']);
});

test('porte : cases de l’étape 3 et rappel pour un lot C', () => {
  const p = modele(etat, 'delta-vue').porte;
  assert.deepEqual(p.cases, [{ fait: true, texte: 'porte PASS sur HEAD', preuve: '.scratch/reports/gate-delta-vue.json' }]);
  assert.match(p.rappel, /PASS ne suffit pas/);
  assert.equal(modele(etat, 'delta-echec').porte.rappel, '');
});

let focalise = null;
const doc = { get activeElement() { return focalise; } };
const el = (tag, texte = '', classe = '', ...enfants) => ({
  tag, enfants, attributs: {}, textContent: texte, className: classe, hidden: false,
  contains(n) { return tous(this).includes(n); }, append(...x) { this.enfants.push(...x); }, replaceChildren(...x) { this.enfants = x; },
  setAttribute(k, v) { this.attributs[k] = v; }, focus() { focalise = this; },
});
const tous = n => [n, ...n.enfants.flatMap(tous)];
const textes = n => tous(n).map(x => x.textContent).filter(Boolean);

test('écran : halo sur la bonne étape, ticket vers son étape, balisage en texte, aucun bouton de fusion', () => {
  const vue = installerVueLot(el, () => {}, doc);
  vue.rafraichir(etat);
  vue.ouvrir('delta-vue');
  assert.equal(vue.noeud.hidden, false);
  const halos = tous(vue.noeud).filter(n => n.tag === 'li' && n.className.split(' ').includes('halo'));
  assert.deepEqual(halos.map(h => textes(h)[0]), ['Décisions de Moussa']);
  tous(vue.noeud).find(n => n.tag === 'button' && n.textContent === 'T-20261209-1005-delta-ecran').onclick();
  assert.ok(textes(vue.noeud).includes('Étape : Spécification'));
  assert.ok(textes(vue.noeud).includes('Reste : <b>relecture</b>'));
  assert.ok(textes(vue.noeud).includes('pas de fusion forcée'));
  assert.ok(!tous(vue.noeud).some(n => n.tag === 'button' && /fusionner|merge/i.test(n.textContent))); // « Fusion » est une étape, pas une action
  assert.ok(textes(vue.noeud).includes('scratch.ps1 gate -Name delta-vue'));
});

test('clic sur une étape ou un ticket : le focus revient au bouton redessiné', () => {
  const vue = installerVueLot(el, () => {}, doc);
  vue.rafraichir(etat);
  vue.ouvrir('delta-vue');
  const b = tous(vue.noeud).find(n => n.tag === 'button' && n.textContent === 'Fusion');
  b.focus(); b.onclick();
  assert.equal(focalise.textContent, 'Fusion');
  assert.notEqual(focalise, b, 'bouton redessiné');
  const avant = focalise;
  const e = structuredClone(etat);
  e.branches[0].agent = 'autre';
  e.tickets[0].question = 'Autre question ?';
  vue.rafraichir(e);
  assert.equal(focalise.textContent, 'Fusion');
  assert.notEqual(focalise, avant, 'refocalisé après une relecture qui change les données');
  assert.ok(tous(vue.noeud).includes(focalise), 'le bouton focalisé est dans le dessin courant');
});

test('ticket J non cité : visible dans l’étape où il renvoie ; étape 4 absente : décisions non relevées', () => {
  const e = structuredClone(etat);
  e.tickets = e.tickets.filter(t => t.classe === 'J').map(t => ({ ...t, id: 'T-j' }));
  e.branches[0].etapes[1].ticket = '';
  const vue = installerVueLot(el, () => {}, doc);
  vue.rafraichir(e);
  vue.ouvrir('delta-vue');
  tous(vue.noeud).find(n => n.tag === 'button' && n.textContent === 'T-j').onclick();
  assert.ok(textes(vue.noeud).includes('T-j : Quel gabarit d\'écran ?'));
  e.branches[0].etapes = e.branches[0].etapes.filter(p => p.n !== 4);
  assert.equal(modele(e, 'delta-vue').etapes[4].etat, 'non relevé');
});
test('session sans résumé : message distinct de l’absence de session ; nom de lot nettoyé dans le titre', () => {
  const e = structuredClone(etat);
  e.sessions[0].resume = [];
  assert.equal(modele(e, 'delta-vue').handoff.message, 'session relevée, sans résumé');
  assert.equal(modele(e, 'delta-echec').handoff.message, 'état de session non relevé');
  e.branches[0].lot = 'delta\u202Evue';
  const vue = installerVueLot(el, () => {}, doc);
  vue.rafraichir(e);
  vue.ouvrir('delta\u202Evue');
  assert.ok(!tous(vue.noeud).some(n => n.textContent.includes('\u202E')));
});
test('ticket C cité par une autre étape : listé dans les décisions qu’il fait attendre', () => {
  const e = structuredClone(etat);
  e.branches[0].etapes[2].ticket = 'T-20261209-1000-delta-bareme';
  const vue = installerVueLot(el, () => {}, doc);
  vue.rafraichir(e);
  vue.ouvrir('delta-vue'); // courant = décisions (halo)
  assert.ok(textes(vue.noeud).includes('T-20261209-1000-delta-bareme : Quelle option retenir ?'));
});
test('cacher referme la vue ; une relecture ne la rouvre pas', () => {
  const vue = installerVueLot(el, () => {}, doc);
  vue.rafraichir(etat);
  vue.ouvrir('delta-vue');
  vue.cacher();
  assert.equal(vue.noeud.hidden, true);
  vue.rafraichir(etat);
  assert.equal(vue.noeud.hidden, true);
});

test('ticket sans identifiant : renvoyé aux décisions, pas à la première étape sans ticket', () => {
  const e = structuredClone(etat);
  e.tickets[1].id = null;
  assert.equal(modele(e, 'delta-vue').tickets.find(t => t.id === 'n/d').etape, 4);
});