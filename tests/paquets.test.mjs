import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { paquets, impulsion, animateur, poser, CADENCE } from '../web/paquets.mjs';

const fixture = n => JSON.parse(readFileSync(new URL(`../fixtures/${n}.json`, import.meta.url), 'utf8'));
const f = (de, vers, type, etiquette = '') => ({ de, vers, type, etiquette });

const noeud = tag => ({ tag, textContent: '', attrs: {}, style: {}, enfants: [],
  setAttribute(k, v) { this.attrs[k] = String(v); }, append(...n) { this.enfants.push(...n); } });
const doc = { createElementNS: (_, tag) => noeud(tag) };
const tous = n => [n, ...n.enfants.flatMap(tous)];
// Faux graphe : chaque arête mesure 100, le point à la longueur l est (l, 0).
function graphe() {
  const aretes = {};
  const svg = noeud('svg');
  svg.querySelector = s => (aretes[s] ??= { style: {}, getTotalLength: () => 100, getPointAtLength: l => ({ x: l, y: 0 }) });
  return { svg, arete: cle => svg.querySelector(`[data-arete="${cle}"]`) };
}

test('flux -> arête, sens et couleur pour les cinq types', () => {
  const p = paquets([f('g', 'j', 'pass'), f('s', 'j', 'blocage'), f('s', 'o', 'pwsh'), f('x', 's', 'xamxam'), f('j', 's', 'info'), f('m', 'x', 'info')]);
  assert.deepEqual(p.map(q => [q.cle, q.inverse, q.couleur]), [
    ['g|j', false, '#0f9f6e'], ['j|s', true, '#e4002b'], ['s|o', false, '#e08a00'], ['s|x', true, '#0f9f6e'], ['j|s', false, '#8a8d93']]);
  assert.equal(paquets([f('s', 'j', 'toString')])[0].type, 'info');
});

test('un blocage donne des paquets rouges sur la bonne arête, de de vers vers', () => {
  const g = graphe();
  const tick = poser(doc, g.svg, fixture('depot-alpha').flux.slice(0, 1));
  const points = tous(g.svg).filter(n => n.tag === 'circle');
  assert.equal(points.length, 3);
  assert.ok(points.every(n => n.attrs.fill === '#e4002b' && n.attrs['data-arete'] === 'j|s'));
  assert.deepEqual(points.map(n => n.attrs.opacity), ['1', '0.4', '0.1']);
  assert.equal(g.arete('j|s').style.stroke, '#e4002b');
  // s -> j remonte l'arête j|s : le départ est au bout (100), l'arrivée à 0.
  tick(60);
  const debut = Number(points[0].attrs.cx);
  tick(600);
  assert.ok(debut > Number(points[0].attrs.cx), 'avance vers 0');
  assert.ok(Number(points[0].attrs.cx) < Number(points[1].attrs.cx), 'la traînée suit');
});

test('onde de 400 ms à l’arrivée seulement', () => {
  const g = graphe();
  const tick = poser(doc, g.svg, [f('s', 'j', 'blocage')]);
  const onde = tous(g.svg).find(n => n.attrs.class === 'onde');
  assert.equal(onde.attrs.opacity, '0');
  tick(CADENCE.blocage.periode + 100);
  assert.ok(Number(onde.attrs.opacity) > 0);
  tick(CADENCE.blocage.periode + 500);
  assert.equal(onde.attrs.opacity, '0');
});

test('cadences et courbe d’impulsion', () => {
  assert.deepEqual([CADENCE.blocage.periode, CADENCE.pass.periode, CADENCE.xamxam.periode, CADENCE.pwsh.periode], [1200, 1800, 1800, 900]);
  assert.equal(CADENCE.blocage.rayon, 6);
  assert.ok(CADENCE.pwsh.rafale > 1);
  assert.equal(impulsion(0), 0);
  assert.equal(impulsion(1), 1);
  assert.ok(impulsion(.25) > .6, 'départ vif');
});

test('sans mouvement : paquets fixes à t = 0,5', () => {
  const g = graphe();
  const tick = poser(doc, g.svg, [f('s', 'j', 'blocage', '<b>ticket</b>')]);
  tick(null);
  assert.equal(tous(g.svg).find(n => n.tag === 'circle').attrs.cx, '50');
  assert.ok(tous(g.svg).some(n => n.tag === 'text' && n.textContent === '<b>ticket</b>'));
});

test('mouvement coupé -> aucune boucle requestAnimationFrame', () => {
  const file = new Map();
  let id = 0, vues = 0;
  const boucle = animateur(cb => (file.set(++id, cb), id), n => file.delete(n), () => vues++);
  boucle.regler(false);
  assert.equal(file.size, 0);
  boucle.regler(true);
  boucle.regler(true);
  assert.equal(file.size, 1);
  const [[n, cb]] = file;
  file.delete(n);
  cb(16);
  assert.equal(vues, 1);
  assert.equal(file.size, 1);
  boucle.regler(false);
  assert.equal(file.size, 0);
});

test('page : case Mouvement, préférence système, aucun balisage injecté', () => {
  const lis = n => readFileSync(new URL(`../web/${n}`, import.meta.url), 'utf8');
  assert.match(lis('index.html'), /id="mouvement"/);
  assert.match(lis('app.mjs'), /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(lis('paquets.mjs'), /innerHTML|insertAdjacentHTML|outerHTML/);
});
