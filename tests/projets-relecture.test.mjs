import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installerProjets } from '../web/projets.mjs';

const amont = JSON.parse(readFileSync(new URL('../fixtures/amont.json', import.meta.url), 'utf8'));

test('relecture : rien de recréé sans changement ; focus sans défilement, replié si le projet disparaît', t => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse(amont.genere) });
  const doc = { activeElement: null };
  let options;
  doc.createElement = () => ({
    enfants: [], append(...n) { this.enfants.push(...n); }, replaceChildren(...n) { this.enfants = n; },
    setAttribute() {}, addEventListener() {}, after(n) { this.suivant = n; },
    focus(o) { doc.activeElement = this; options = o; },
  });
  const ancre = doc.createElement();
  const rafraichir = installerProjets(doc, ancre);
  const onglets = () => ancre.suivant.enfants[0].enfants;
  rafraichir(amont);
  const avant = onglets()[2];
  avant.focus();
  rafraichir(structuredClone(amont));
  assert.equal(onglets()[2], avant);
  rafraichir({ ...amont, projets: amont.projets.filter((_, i) => i !== 1) });
  assert.equal(doc.activeElement, onglets()[0]);
  assert.deepEqual(options, { preventScroll: true });
});
