import test from 'node:test';
import assert from 'node:assert/strict';
import { duPaquet } from '../web/plan-sessions.mjs';
import { installerPlan } from '../web/plan-vue.mjs';
import { readFileSync } from 'node:fs';

const etat = JSON.parse(readFileSync(new URL('../fixtures/depot-sessions.json', import.meta.url), 'utf8'));

test('une session rattachée à un paquet ne marque que lui', () => {
  const paquets = [{ id: 'A', lots: [{ nom: 'l' }] }, { id: 'B', lots: [] }];
  const deux = s => paquets.map(p => duPaquet([s], p, paquets).length);
  assert.deepEqual(deux({ paquet: 'B', lot: 'l' }), [0, 1]);
  assert.deepEqual(deux({ paquet: 'inconnu', lot: 'l' }), [1, 0]);
  assert.deepEqual(deux({ paquet: 'n/d', lot: 'n/d' }), [0, 0]);
});

test('colonne redessinée : le bouton focalisé reprend le focus', () => {
  let doc, focalise = null;
  const noeud = tag => ({
    tag, enfants: [], textContent: '', className: '', hidden: false, attributs: {}, style: {},
    append(...n) { this.enfants.push(...n); },
    replaceChildren(...n) { this.enfants = n; },
    setAttribute(k, v) { this.attributs[k] = v; },
    after(n) { this.suivant = n; },
    contains(x) { return tous(this).includes(x); },
    querySelectorAll(s) { return s === 'button' ? tous(this).filter(n => n.tag === 'button') : []; },
    focus() { focalise = this; doc.activeElement = this; },
  });
  const tous = n => [n, ...n.enfants.flatMap(tous)];
  doc = { createElement: noeud, activeElement: null };
  const ancre = noeud();
  const rendre = installerPlan(doc, ancre, () => Promise.resolve({}));
  rendre(etat);
  const bouton = () => tous(ancre.suivant).find(n => n.tag === 'button' && n.textContent.startsWith('T-20261207-0900'));
  const avant = bouton();
  avant.focus();
  rendre({ ...etat, conseil: { ordre: ['autre'] } });
  assert.notEqual(bouton(), avant);
  assert.equal(focalise, bouton());
});
