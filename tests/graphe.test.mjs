import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NOEUDS, ARETES, AGENTS, etatNoeud, arete, chemin, dessiner } from '../web/graphe.mjs';

const fixture = n => JSON.parse(readFileSync(new URL(`../fixtures/${n}.json`, import.meta.url), 'utf8'));
const DEPOTS = ['depot-alpha', 'depot-beta', 'depot-perime', 'depot-ticket-c'];

const noeud = tag => ({ tag, textContent: '', attrs: {}, enfants: [],
  setAttribute(k, v) { this.attrs[k] = String(v); }, append(...n) { this.enfants.push(...n); } });
const doc = { createElementNS: (_, tag) => noeud(tag) };
const tous = n => [n, ...n.enfants.flatMap(tous)];

test('onze nœuds sans chevauchement, sept agents', () => {
  assert.equal(NOEUDS.length, 11);
  assert.equal(AGENTS.length, 7);
  for (const [i, a] of NOEUDS.entries()) for (const b of NOEUDS.slice(i + 1)) {
    assert.ok(Math.abs(a.x - b.x) >= (a.l + b.l) / 2 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2, `${a.id}/${b.id}`);
  }
  assert.ok(NOEUDS.filter(n => n.id !== 'a').every(n => n.l === 172 && n.h === 56));
});

test('acteurs -> état du nœud', () => {
  const c = fixture('depot-ticket-c').acteurs;
  assert.equal(etatNoeud(c, 'm'), 'blocage');
  assert.equal(etatNoeud(c, 'j'), 'actif');
  assert.equal(etatNoeud(c, 's'), 'repos');
  assert.equal(etatNoeud(c, 'bk'), 'inconnu');
  assert.equal(etatNoeud([{ id: 'm', etat: 'x" onload="1' }], 'm'), 'inconnu');
});

test('chaque flux (fixtures et étapes de Natt) a son arête', () => {
  const natt = ['j s', 's o', 'x s', 's a', 's g', 'g j', 's sk', 'sk s', 'j g', 'g o', 's x', 'j x', 's j', 'j m']
    .map(p => { const [de, vers] = p.split(' '); return { de, vers }; });
  for (const f of [...natt, ...DEPOTS.flatMap(n => fixture(n).flux)]) assert.ok(arete(f.de, f.vers), `${f.de}>${f.vers}`);
  assert.equal(arete('m', 'x'), null);
});

test('arêtes courbes entre les bords des nœuds', () => {
  for (const [a, b] of ARETES) assert.match(chemin(a, b), /^M[-\d.]+ [-\d.]+ Q[-\d.]+ [-\d.]+ [-\d.]+ [-\d.]+$/);
});

test('dessin : états, Gewel prévu, texte lu jamais interprété', () => {
  const e = fixture('depot-ticket-c');
  e.acteurs[0].compte = '<script>x</script>';
  const tout = tous(dessiner(doc, e.acteurs));
  const g = id => tout.find(n => n.attrs['data-id'] === id);
  assert.match(g('m').attrs.class, /\bblocage\b/);
  assert.match(g('j').attrs.class, /\bactif\b/);
  assert.match(g('gw').attrs.class, /\bprevu\b/);
  assert.equal(tout.filter(n => n.attrs['data-arete']).length, ARETES.length);
  assert.ok(tout.some(n => n.tag === 'title' && n.textContent.includes('<script>x</script>')));
  assert.doesNotMatch(readFileSync(new URL('../web/graphe.mjs', import.meta.url), 'utf8'), /innerHTML|insertAdjacentHTML|outerHTML/);
});

test('mention visible : état, compte (même 0), état inconnu', () => {
  const tout = tous(dessiner(doc, [{ id: 'j', etat: 'actif', compte: 0 }]));
  const mentions = tout.filter(n => n.attrs.class === 'mention').map(n => n.textContent);
  assert.equal(mentions.length, NOEUDS.length);
  assert.ok(mentions.includes('actif · 0'));
  assert.equal(mentions.filter(m => m === 'état inconnu').length, NOEUDS.length - 1);
});

test('les quatre fixtures de dépôt se dessinent', () => {
  for (const n of DEPOTS) {
    assert.equal(tous(dessiner(doc, fixture(n).acteurs)).filter(x => x.attrs['data-id']).length, NOEUDS.length, n);
  }
});
