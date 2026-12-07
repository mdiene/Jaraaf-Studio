// Constats de la relecture seetkat de b12c-actions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installerPlan } from '../web/plan-vue.mjs';
import { ligne } from '../web/actions/plan.mjs';

const lire = f => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const etat = lire('fixtures/depot-plan.json');
const table = lire('web/actions/autorisations.json');

const noeud = () => ({
  enfants: [], textContent: '', className: '', hidden: false, style: {}, poses: 0,
  focus() { this.doc.activeElement = this; },
  contains(n) { return n === this || this.enfants.some(c => c.contains(n)); },
  append(...n) { this.enfants.push(...n); },
  replaceChildren(...n) { for (const c of n) c.poses++; this.enfants = n; },
  setAttribute() {},
  after(n) { this.suivant = n; },
});
const tous = n => [n, ...n.enfants.flatMap(tous)];

async function monter(charger) {
  const doc = { activeElement: null };
  doc.createElement = tag => Object.assign(noeud(), { doc, tagName: tag.toUpperCase() });
  const ancre = doc.createElement('main');
  const rendre = installerPlan(doc, ancre, charger);
  rendre(etat);
  const vue = ancre.suivant;
  const panneau = () => vue.enfants.find(n => n.id === 'plan-panneau');
  const li = titre => tous(vue).find(n => n.onclick && tous(n).some(c => c.className === 'titre' && c.textContent === titre));
  const bouton = nom => tous(vue).find(n => n.onclick && n.textContent === nom);
  li('Badge QR').onclick();
  await new Promise(r => setImmediate(r));
  return { doc, rendre, vue, panneau, bouton };
}

const modifie = () => {
  const e = structuredClone(etat);
  e.plan.paquets[0].lots.push({ nom: 'zeta-badge-4', etat: 'a_venir' });
  return e;
};

test('relecture : le panneau n’est jamais détaché et le focus lui reste', async () => {
  const { doc, rendre, panneau } = await monter(async () => table);
  const poses = panneau().poses;
  tous(panneau()).find(n => n.tagName === 'INPUT').focus();
  rendre(modifie());
  assert.equal(panneau().poses, poses);
  assert.equal(doc.activeElement.tagName, 'INPUT');
  assert.ok(panneau().contains(doc.activeElement));
});

test('Échap rend le focus au titre du paquet', async () => {
  const { doc, panneau } = await monter(async () => table);
  panneau().onkeydown({ key: 'Escape', stopPropagation() {} });
  assert.equal(doc.activeElement.textContent, 'Badge QR');
});

test('action avant la fin de la lecture : dit qu’elle lit encore', async () => {
  const { vue, bouton } = await monter(() => new Promise(() => {}));
  bouton('Voir les tickets').onclick();
  assert.ok(tous(vue).some(n => n.textContent === 'Refusé : table des autorisations en cours de lecture, recommencer'));
});

test('plan non relevé : la remarque cite le domaine ; relevé : identifiant strict', () => {
  const a = { projet: 'projet-zeta', texte: 'à revoir' };
  for (const id of ['Général', 'déclarations', 'paie et conformité']) {
    assert.equal(ligne('remarque', { ...a, id, releve: false }, table).ligne,
      `jaraaf.ps1 idee -Projet projet-zeta -Nature remarque -Texte "Remarque sur ${id} : à revoir"`);
    assert.throws(() => ligne('remarque', { ...a, id, releve: true }, table), /identifiant refusé/);
  }
  assert.equal(ligne('remarque', { ...a, id: 'a"; $x', releve: false }, table).ligne,
    'jaraaf.ps1 idee -Projet projet-zeta -Nature remarque -Texte "Remarque sur a x : à revoir"');
});
