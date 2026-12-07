import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pastilles, installerProjets } from '../web/projets.mjs';

const amont = JSON.parse(readFileSync(new URL('../fixtures/amont.json', import.meta.url), 'utf8'));
const noms = amont.projets.map(p => p.nom);

function monter() {
  const doc = { activeElement: null };
  doc.createElement = tag => ({
    tag, enfants: [], textContent: '', className: '', hidden: false, attrs: {},
    append(...n) { this.enfants.push(...n); },
    replaceChildren(...n) { this.enfants = n; },
    setAttribute(k, v) { this.attrs[k] = v; },
    addEventListener(_, f) { this.clic = f; },
    focus() { doc.activeElement = this; },
    after(n) { this.suivant = n; },
  });
  const ancre = doc.createElement('main');
  const rafraichir = installerProjets(doc, ancre);
  return { doc, vue: ancre.suivant, rafraichir };
}
const tous = n => [n, ...n.enfants.flatMap(tous)];
const textes = n => tous(n).map(x => x.textContent).filter(Boolean);
const onglets = vue => tous(vue).filter(x => x.tag === 'button');
const cartes = vue => tous(vue).filter(x => x.tag === 'article');
const titres = vue => cartes(vue).map(c => tous(c).find(x => x.tag === 'h3').textContent);
const choisi = vue => onglets(vue).filter(b => b.attrs['aria-pressed'] === 'true').map(b => b.enfants[0].textContent);

test('fixture amont : un onglet et une carte par projet, « Tous les projets » choisi', () => {
  const { vue, rafraichir } = monter();
  rafraichir(amont);
  assert.ok(noms.length >= 6);
  assert.deepEqual(onglets(vue).map(b => b.enfants[0].textContent), ['Tous les projets', ...noms]);
  assert.deepEqual(titres(vue), noms);
  assert.deepEqual(choisi(vue), ['Tous les projets']);
});

test('onglet : une seule carte ; choix et focus gardés ; projet disparu : retour à tous', () => {
  const { doc, vue, rafraichir } = monter();
  rafraichir(amont);
  onglets(vue)[2].focus();
  onglets(vue)[2].clic();
  rafraichir(structuredClone(amont));
  assert.deepEqual(titres(vue), [noms[1]]);
  assert.deepEqual(choisi(vue), [noms[1]]);
  assert.equal(doc.activeElement, onglets(vue)[2]);
  rafraichir({ ...amont, projets: amont.projets.filter(p => p.nom !== noms[1]) });
  assert.deepEqual(choisi(vue), ['Tous les projets']);
  assert.equal(cartes(vue).length, noms.length - 1);
});

test('pastilles : C en attente, lot en cours, périmé', () => {
  const codes = p => pastilles(p).map(([c]) => c);
  assert.deepEqual(codes({ perime: false, kpi: { decisions_c: 0, branches_ouvertes: 0 } }), []);
  assert.deepEqual(codes({ perime: true, kpi: { decisions_c: 1, branches_ouvertes: 2 } }), ['c', 'lot', 'perime']);
  assert.deepEqual(codes({ perime: 'oui', kpi: null }), []);
  const { vue, rafraichir } = monter();
  rafraichir({ ...amont, projets: [{ nom: 'x', perime: true, kpi: { decisions_c: 1, branches_ouvertes: 1 } }] });
  for (const t of ['C en attente', 'lot en cours', 'périmé'])
    assert.equal(textes(vue).filter(x => x === t).length, 2, t); // onglet et carte
});

test('carte : champs, âge du registre, n/d, texte hostile gardé tel quel', () => {
  const { vue, rafraichir } = monter();
  rafraichir({ ...amont, projets: [amont.projets[4], { nom: '<img src=x onerror=alert(1)>', perime: false }] });
  const [a, b] = cartes(vue).map(textes);
  for (const t of ['tickets C', 'tickets J', 'tickets S', 'lots en cours', 'à faire', 'lots fusionnés', 'âge du registre'])
    assert.ok(a.includes(t), t);
  assert.ok(a.some(t => /^il y a \d+ (s|min|h|j)$/.test(t)));
  assert.ok(b.includes('<img src=x onerror=alert(1)>'));
  assert.equal(b.filter(t => t === 'n/d').length, 7);
});

test('portée dépôt, sans état ou sans projet', () => {
  const { vue, rafraichir } = monter();
  for (const e of [null, { portee: 'depot', projet: { nom: 'a' } }]) {
    rafraichir(e);
    assert.equal(vue.hidden, true);
    assert.equal(vue.enfants.length, 0);
  }
  rafraichir({ ...amont, projets: [] });
  assert.ok(textes(vue).includes('Aucun projet'));
});
