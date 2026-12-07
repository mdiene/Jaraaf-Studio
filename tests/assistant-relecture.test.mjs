// Écarts de la relecture de b11b-assistant.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installerAssistant } from '../web/assistant.mjs';

const table = JSON.parse(readFileSync(new URL('../web/actions/autorisations.json', import.meta.url), 'utf8'));
const VALIDE = { nom: 'demo-app', dossier: 'C:\\IT-Mozaic\\demo-app', criticite: '2', depot: 'compte/demo-app' };

async function aLEtape2() {
  const doc = { activeElement: null };
  doc.createElement = tag => ({
    tag, enfants: [], textContent: '', attrs: {}, ecoutes: {},
    append(...n) { this.enfants.push(...n); },
    replaceChildren(...n) { this.enfants = n; },
    setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(type, f) { this.ecoutes[type] = f; },
    focus() { doc.activeElement = this; },
    after(...n) { this.suivants = n; },
    showModal() {},
    close() {},
  });
  const ancre = doc.createElement('label');
  installerAssistant(doc, ancre, { charger: async () => table });
  const [ouvrir, dialogue] = ancre.suivants;
  const tous = (n = dialogue) => [n, ...n.enfants.flatMap(e => tous(e))];
  const champ = cle => tous().find(x => x.id === `np-${cle}`);
  for (const [cle, v] of Object.entries(VALIDE)) champ(cle).value = v;
  await tous().find(x => x.tag === 'form').ecoutes.submit({ preventDefault() {} });
  const titre = tous().find(x => x.tag === 'h2');
  assert.match(titre.textContent, /^Étape 2 /);
  return { doc, ouvrir, tous, titre, champ };
}

test('rouvrir : le formulaire, saisie gardée', async () => {
  const a = await aLEtape2();
  a.ouvrir.ecoutes.click();
  assert.match(a.titre.textContent, /^Étape 1 /);
  assert.equal(a.champ('nom').value, 'demo-app');
});

test('Précédent : le focus reste dans le dialogue', async () => {
  const a = await aLEtape2();
  a.doc.activeElement = null;
  a.tous().find(x => x.textContent === 'Précédent').ecoutes.click();
  assert.equal(a.doc.activeElement, a.titre);
});
