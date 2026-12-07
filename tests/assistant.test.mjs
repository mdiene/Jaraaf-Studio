import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installerAssistant } from '../web/assistant.mjs';
import { erreurs, etapes } from '../web/actions/nouveau-projet.mjs';

const lire = c => readFileSync(new URL(c, import.meta.url), 'utf8');
const table = JSON.parse(lire('../web/actions/autorisations.json'));
const VALIDE = { nom: 'demo-app', dossier: 'C:\\IT-Mozaic\\demo-app', criticite: '2', depot: 'compte/demo-app' };

function monter(options = {}) {
  const doc = { activeElement: null };
  doc.createElement = tag => ({
    tag, enfants: [], textContent: '', className: '', hidden: false, attrs: {}, ecoutes: {}, ouvert: false,
    append(...n) { this.enfants.push(...n); },
    replaceChildren(...n) { this.enfants = n; },
    setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(type, f) { this.ecoutes[type] = f; },
    focus() { doc.activeElement = this; },
    after(...n) { this.suivants = n; },
    showModal() { this.ouvert = true; },
    close() { this.ouvert = false; },
  });
  const copies = [];
  const ancre = doc.createElement('label');
  installerAssistant(doc, ancre, { charger: async () => table, copier: async t => { copies.push(t); }, ...options });
  const [ouvrir, dialogue] = ancre.suivants;
  const tous = (n = dialogue) => [n, ...n.enfants.flatMap(e => tous(e))];
  const trouver = f => tous().find(f);
  const formulaire = trouver(x => x.tag === 'form');
  return {
    doc, ouvrir, dialogue, copies, tous, trouver,
    champ: cle => trouver(x => x.id === `np-${cle}`),
    erreur: cle => trouver(x => x.id === `np-${cle}-erreur`).textContent,
    titre: () => trouver(x => x.tag === 'h2').textContent,
    alerte: () => trouver(x => x.attrs.role === 'alert').textContent,
    boutons: () => tous().filter(x => x.tag === 'button' && !x.hidden),
    suivant: () => formulaire.ecoutes.submit({ preventDefault() {} }),
    saisir(s) { for (const [cle, v] of Object.entries(s)) this.champ(cle).value = v; },
  };
}
const noms = a => a.boutons().map(b => b.textContent);

test('le bouton ouvre le dialogue sur le formulaire', () => {
  const a = monter();
  assert.equal(a.ouvrir.textContent, 'Nouveau projet');
  a.ouvrir.ecoutes.click();
  assert.ok(a.dialogue.ouvert);
  assert.match(a.titre(), /^Étape 1 sur 7/);
  assert.deepEqual(noms(a), ['Fermer', 'Suivant']);
});

test('formulaire invalide : message à côté du champ, pas d’étape suivante', async () => {
  const a = monter({ charger: async () => assert.fail('aucune lecture avant une saisie valide') });
  a.saisir({ ...VALIDE, nom: 'a;b', criticite: '' });
  await a.suivant();
  assert.match(a.titre(), /^Étape 1 /);
  const refus = erreurs({ ...VALIDE, nom: 'a;b', criticite: '' });
  assert.equal(a.erreur('nom'), refus.nom);
  assert.equal(a.erreur('criticite'), refus.criticite);
  assert.equal(a.erreur('dossier'), '');
  assert.equal(a.champ('nom').attrs['aria-invalid'], 'true');
  assert.equal(a.champ('dossier').attrs['aria-invalid'], 'false');
  assert.equal(a.doc.activeElement, a.champ('nom'));
});

test('table illisible : message, pas d’étape suivante', async () => {
  for (const charger of [async () => { throw new Error('HTTP 404'); }, async () => ({})]) {
    const a = monter({ charger });
    a.saisir(VALIDE);
    await a.suivant();
    assert.match(a.titre(), /^Étape 1 /);
    assert.match(a.alerte(), /^Autorisations illisibles/);
  }
});

test('7 étapes : libellé de la table, textes à copier, aucun bouton d’exécution', async () => {
  const a = monter();
  a.saisir(VALIDE);
  const attendues = etapes(VALIDE, table);
  for (const e of attendues.slice(1)) {
    await a.suivant();
    assert.equal(a.titre(), `Étape ${e.n} sur 7 : ${e.titre}`);
    assert.equal(a.trouver(x => x.className === 'niveau').textContent, e.libelle);
    assert.deepEqual(a.tous().filter(x => x.tag === 'pre').map(x => x.textContent), e.blocs.map(b => b.texte));
    assert.deepEqual(noms(a), [...e.blocs.map(() => 'Copier'), 'Fermer', 'Précédent', e.n === 7 ? 'Terminer' : 'Suivant']);
  }
  a.dialogue.ouvert = true;
  await a.suivant();
  assert.equal(a.dialogue.ouvert, false);
});

test('copier, retour au formulaire avec la saisie gardée, copie impossible', async () => {
  const a = monter();
  a.saisir(VALIDE);
  await a.suivant();
  await a.boutons().find(b => b.textContent === 'Copier').ecoutes.click();
  assert.deepEqual(a.copies, [etapes(VALIDE, table)[1].blocs[0].texte]);
  a.boutons().find(b => b.textContent === 'Précédent').ecoutes.click();
  assert.match(a.titre(), /^Étape 1 /);
  assert.equal(a.champ('nom').value, 'demo-app');

  const b = monter({ copier: async () => { throw new Error('refus'); } });
  b.saisir(VALIDE);
  await b.suivant();
  await b.boutons().find(x => x.textContent === 'Copier').ecoutes.click();
  assert.ok(b.tous().some(x => x.textContent.startsWith('Copie impossible')));
});

test('écran : pas de balisage injecté, pas de code de niveau, une seule requête locale', () => {
  const source = lire('../web/assistant.mjs');
  assert.ok(!/innerHTML|insertAdjacentHTML|POST|XMLHttpRequest|sendBeacon|https?:\/\//.test(source));
  assert.equal(source.match(/fetch\(/g).length, 1);
  assert.match(source, /fetch\('actions\/autorisations\.json'\)/);
  for (const code of Object.keys(table.niveaux)) assert.ok(!new RegExp(`['"\`]${code}['"\`]`).test(source), code);
  assert.ok(!/animation\s*:|transition\s*:/.test(lire('../web/assistant.css')));
});

test('restes de la relecture B11a : suffixe .git, tiret en tête', () => {
  const ligne = depot => etapes({ ...VALIDE, depot }, table)[2].blocs[0].texte;
  assert.equal(ligne('compte/demo-app.git'), ligne('compte/demo-app'));
  assert.deepEqual(Object.keys(erreurs({ ...VALIDE, depot: 'compte/-a' })), ['depot']);
  assert.deepEqual(Object.keys(erreurs({ ...VALIDE, cheminsC: 'db/**,-x' })), ['cheminsC']);
});
