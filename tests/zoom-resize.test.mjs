// Redimensionnement fenêtre ouverte : la fenêtre du zoom est recalée sur le graphe.
import test from 'node:test';
import assert from 'node:assert/strict';
import { installer } from '../web/zoom.mjs';

const element = () => {
  const classes = new Set();
  const e = {
    classes, enfants: [], style: { setProperty() {} },
    classList: {
      add: (...c) => c.forEach(x => classes.add(x)),
      remove: (...c) => c.forEach(x => classes.delete(x)),
      toggle: (c, oui) => oui ? classes.add(c) : classes.delete(c),
    },
    setAttribute() {}, addEventListener() {}, focus() {},
    append: (...n) => e.enfants.push(...n),
    replaceChildren: (...n) => { e.enfants = n; },
  };
  return e;
};

test('redimensionnement : recalée si ouverte, ignoré sinon', () => {
  const ecouteurs = {};
  const doc = {
    createElement: element, body: element(), addEventListener() {},
    defaultView: { scrollX: 0, scrollY: 0, addEventListener: (t, f) => { ecouteurs[t] = f; } },
  };
  const zoom = installer(doc);
  const fenetre = doc.body.enfants[0];
  const graphe = element();
  let boite = { left: 20, top: 100, width: 960, height: 530 };
  graphe.getBoundingClientRect = () => boite;
  zoom.rafraichir(graphe);
  ecouteurs.resize();
  assert.equal(fenetre.style.width, undefined);
  zoom.ouvrir('a');
  boite = { left: 5, top: 50, width: 480, height: 265 };
  ecouteurs.resize();
  assert.equal(fenetre.style.width, '480px');
  assert.equal(graphe.style.transformOrigin, '435px 130px');
  assert.ok(graphe.classes.has('zoome') && fenetre.classes.has('ouvert'));
});
