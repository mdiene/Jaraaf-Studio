// Constat de la relecture de b12b-vues : une zone bloquée reste, même vidée par le filtre.
import test from 'node:test';
import assert from 'node:assert/strict';
import { installerPlan } from '../web/plan-vue.mjs';

const noeud = () => ({
  enfants: [], textContent: '', className: '', hidden: false, style: {},
  append(...n) { this.enfants.push(...n); },
  replaceChildren(...n) { this.enfants = n; },
  setAttribute() {},
  after(n) { this.suivant = n; },
});
const tous = n => [n, ...n.enfants.flatMap(tous)];

test('carte : la zone bloquée reste dite quand le filtre la vide, même seule', () => {
  const ancre = noeud();
  installerPlan({ createElement: noeud }, ancre)({ portee: 'depot', plan: { paquets: [
    { id: 'a', titre: 'A', package: 'base', lots: [{ nom: 'a-1', etat: 'bloque' }] },
  ] } });
  const choisir = nom => tous(ancre.suivant).find(n => n.onclick && n.textContent.split(' (')[0] === nom).onclick();
  const titres = () => tous(ancre.suivant).filter(n => n.className === 'zone blocage').map(z => z.enfants[0].textContent);
  choisir('Carte');
  choisir('fait');
  assert.deepEqual(titres(), ['base (0) · blocage']);
  choisir('Damier'); // les autres modes disent que le filtre est vide
  assert.ok(tous(ancre.suivant).some(n => n.textContent === 'Aucun paquet pour ce filtre'));
});
