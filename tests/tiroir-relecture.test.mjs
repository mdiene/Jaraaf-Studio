import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installerLots } from '../web/lots.mjs';

const lire = f => readFileSync(new URL(f, import.meta.url), 'utf8');

test('le tiroir passe au-dessus de la console et des menus', () => {
  const z = (css, sel) => Number(css.match(new RegExp(`${sel} \\{[^}]*z-index: (\\d+)`))[1]);
  const tiroir = z(lire('../web/lots.css'), '#tiroir-lot');
  for (const sel of ['#console', '#menu', '#zoom']) assert.ok(tiroir > z(lire('../web/style.css'), sel), sel);
});

test('ouvrir un lot remonte le tiroir en haut', () => {
  const noeud = () => ({
    enfants: [], textContent: '', className: '',
    append(...n) { this.enfants.push(...n); },
    replaceChildren(...n) { this.enfants = n; },
    setAttribute() {},
    after(n) { this.suivant = n; },
  });
  const ancre = noeud();
  const rendre = installerLots({ createElement: noeud }, ancre);
  const vue = ancre.suivant, tiroir = vue.suivant;
  rendre({ portee: 'depot', tickets: [], branches: [{ lot: 'x', etapes: [] }] });
  const carte = n => n.onclick ? n : n.enfants.map(carte).find(Boolean);
  tiroir.scrollTop = 200;
  carte(vue).onclick();
  assert.equal(tiroir.scrollTop, 0);
});
