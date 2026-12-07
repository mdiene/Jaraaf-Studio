import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FENETRES, origine, installer } from '../web/zoom.mjs';
import { AGENTS } from '../web/graphe.mjs';

// Faux DOM : juste ce que zoom.mjs touche.
function faux() {
  const ecouteurs = {};
  const element = tag => {
    const classes = new Set(), attributs = {};
    const e = {
      tag, enfants: [], textContent: '', attributs, classes, ecouteurs: {},
      style: { setProperty(k, v) { this[k] = v; } },
      classList: {
        add: (...c) => c.forEach(x => classes.add(x)),
        remove: (...c) => c.forEach(x => classes.delete(x)),
        toggle: (c, oui) => oui ? classes.add(c) : classes.delete(c),
      },
      setAttribute: (k, v) => { attributs[k] = v; },
      append: (...n) => e.enfants.push(...n),
      replaceChildren: (...n) => { e.enfants = n; },
      addEventListener: (t, f) => { e.ecouteurs[t] = f; },
      focus: () => { doc.activeElement = e; },
    };
    return e;
  };
  const doc = {
    createElement: element, body: element('body'), defaultView: { scrollX: 0, scrollY: 10 },
    addEventListener: (t, f) => { ecouteurs[t] = f; },
  };
  const graphe = () => {
    const g = element('svg'), carte = element('g');
    g.getBoundingClientRect = () => ({ left: 20, top: 100, width: 960, height: 530 });
    g.querySelector = () => carte;
    g.carte = carte;
    return g;
  };
  const zoom = installer(doc);
  const fenetre = doc.body.enfants[0];
  const [fil, liste] = fenetre.enfants;
  return { doc, zoom, fenetre, retour: fil.enfants[0], liste, graphe, ecouteurs };
}

test('origine : le centre de la carte Équipe, à l’échelle du graphe affiché', () => {
  assert.equal(origine('a', 960, 530), '870px 260px');
  assert.equal(origine('a', 480, 265), '435px 130px');
});

test('fenêtre fermée au départ : aria-hidden', () => {
  const { fenetre } = faux();
  assert.equal(fenetre.attributs['aria-hidden'], 'true');
  assert.ok(!fenetre.classes.has('ouvert'));
});

test('ouvrir puis Circuit : une seule vue exposée à la fois, focus rendu à la carte', () => {
  const { doc, zoom, fenetre, retour, liste, graphe } = faux();
  const g = graphe();
  zoom.rafraichir(g);
  zoom.ouvrir('a');
  assert.deepEqual(liste.enfants.map(li => li.textContent), AGENTS);
  assert.equal(liste.enfants[2].style['--i'], 2);
  assert.equal(fenetre.attributs['aria-hidden'], 'false');
  assert.equal(g.attributs['aria-hidden'], 'true');
  assert.ok(g.classes.has('zoome') && fenetre.classes.has('ouvert'));
  assert.equal(g.style.transformOrigin, fenetre.style.transformOrigin);
  assert.equal(fenetre.style.top, '110px');
  assert.equal(doc.activeElement, retour);
  retour.ecouteurs.click();
  assert.equal(fenetre.attributs['aria-hidden'], 'true');
  assert.equal(g.attributs['aria-hidden'], 'false');
  assert.ok(!g.classes.has('zoome') && !fenetre.classes.has('ouvert'));
  assert.equal(doc.activeElement, g.carte);
});

test('Échap ferme ; sans fenêtre ouverte, rien', () => {
  const { zoom, fenetre, graphe, ecouteurs } = faux();
  zoom.rafraichir(graphe());
  ecouteurs.keydown({ key: 'Escape' });
  zoom.ouvrir('a');
  ecouteurs.keydown({ key: 'Escape' });
  assert.ok(!fenetre.classes.has('ouvert'));
});

test('relecture : le graphe neuf est zoomé sans transition ; sans graphe, la fenêtre se ferme', () => {
  const { zoom, fenetre, graphe } = faux();
  zoom.rafraichir(graphe());
  zoom.ouvrir('a');
  const neuf = graphe();
  zoom.rafraichir(neuf);
  assert.ok(neuf.classes.has('zoome') && !neuf.classes.has('anime'));
  assert.equal(neuf.attributs['aria-hidden'], 'true');
  zoom.rafraichir(null);
  assert.equal(fenetre.attributs['aria-hidden'], 'true');
  zoom.rafraichir(graphe());
  assert.ok(!fenetre.classes.has('ouvert'));
});

test('nœud sans fenêtre : refusé', () => {
  const { zoom, fenetre, graphe } = faux();
  zoom.rafraichir(graphe());
  assert.equal(zoom.ouvrir('j'), false);
  assert.ok(!fenetre.classes.has('ouvert'));
  assert.deepEqual(Object.keys(FENETRES), ['a']);
});

test('styles : vues masquées invisibles, durées des jetons, mouvement coupé', () => {
  const css = readFileSync(new URL('../web/style.css', import.meta.url), 'utf8');
  assert.match(css, /#zoom \{[^}]*visibility: hidden;[^}]*scale\(\.32\)/);
  assert.match(css, /\.graphe\.zoome \{[^}]*scale\(2\.6\)[^}]*visibility: hidden/);
  assert.match(css, /var\(--d-zoom\) var\(--courbe-impulsion\)/);
  assert.match(css, /var\(--i\) \* var\(--d-cascade\)/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{ \*, \*::before \{ animation: none !important; transition: none !important/);
});

test('zoom : textContent seulement, aucune requête, rien sous web/actions', () => {
  const code = readFileSync(new URL('../web/zoom.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(code, /innerHTML|outerHTML|insertAdjacentHTML|\bfetch\b|XMLHttpRequest|sendBeacon|WebSocket|localStorage|actions/);
});
