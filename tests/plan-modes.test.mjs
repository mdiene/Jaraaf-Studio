import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installerPlan } from '../web/plan-vue.mjs';

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const etat = JSON.parse(lire('fixtures/depot-plan.json'));

const noeud = tag => ({
  tag, enfants: [], textContent: '', className: '', hidden: false, attributs: {}, style: {},
  append(...n) { this.enfants.push(...n); },
  replaceChildren(...n) { this.enfants = n; },
  setAttribute(k, v) { this.attributs[k] = v; },
  after(n) { this.suivant = n; },
});
const doc = { createElement: noeud };
const tous = n => [n, ...n.enfants.flatMap(tous)];
const textes = n => tous(n).map(x => x.textContent).filter(Boolean);
const avecClasse = (n, c) => tous(n).filter(x => x.className.split(' ').includes(c));
const monter = e => {
  const ancre = noeud();
  const rendre = installerPlan(doc, ancre);
  rendre(e);
  const vue = ancre.suivant;
  const choisir = nom => tous(vue).find(n => n.onclick && n.textContent.split(' (')[0] === nom).onclick();
  return { rendre, vue, choisir };
};
const presse = vue => tous(vue).filter(n => n.attributs['aria-pressed'] === 'true').map(n => n.textContent);

test('trois modes, damier par défaut ; mode et filtre gardés', () => {
  const { rendre, vue, choisir } = monter(etat);
  assert.deepEqual(presse(vue), ['Damier', 'tout (14)']);
  assert.equal(avecClasse(vue, 'damier').length, 1);
  assert.equal(avecClasse(vue, 'entre').length, 0); // pas de transition à la lecture
  choisir('Carte');
  assert.equal(avecClasse(vue, 'entre').length, 1);
  choisir('bloqué');
  assert.equal(avecClasse(vue, 'entre').length, 0); // un filtre ne rejoue pas la transition
  rendre({ ...etat, plan: { paquets: etat.plan.paquets.slice(0, 3) } });
  assert.deepEqual(presse(vue), ['Carte', 'bloqué (2)']);
  assert.equal(avecClasse(vue, 'damier').length, 0);
  assert.equal(avecClasse(vue, 'entre').length, 0);
});

test('paquets : quatre colonnes, une carte par paquet, barre des lots fusionnés', () => {
  const { vue, choisir } = monter(etat);
  choisir('Paquets');
  const colonnes = avecClasse(vue, 'colonne');
  assert.deepEqual(colonnes.map(c => c.enfants[0].textContent), ['Bloqué (2)', 'En cours (6)', 'À venir (3)', 'Fait (3)']);
  assert.deepEqual(colonnes.map(c => avecClasse(c, 'fiche').length), [2, 6, 3, 3]);
  const declarations = avecClasse(colonnes[0], 'fiche')[0];
  assert.ok(textes(declarations).includes('Déclarations'));
  assert.ok(textes(declarations).includes('1 sur 4 lots fusionnés'));
  const barre = tous(declarations).find(n => n.tag === 'progress');
  assert.deepEqual([barre.max, barre.value], [4, 1]);
});

test('carte : une zone par package, mini-cases, zone bloquée dite et teintée', () => {
  const { vue, choisir } = monter(etat);
  choisir('Carte');
  const zones = () => avecClasse(vue, 'zone');
  const titres = () => zones().map(z => z.enfants[0].textContent);
  assert.deepEqual(titres(), ['plateforme (2)', 'déclarations (2) · blocage', 'paie et conformité (2) · blocage',
    'interface (3)', 'sécurité et base (2)', 'salarié et dossier (1)', 'Général (2)']);
  assert.deepEqual(zones().map(z => z.className.includes('blocage')), [false, true, true, false, false, false, false]);
  assert.equal(avecClasse(vue, 'tuile').length, 14);
  assert.equal(avecClasse(vue, 'case').length, 37);
  choisir('en cours'); // le paquet bloqué est filtré, la zone reste teintée
  assert.ok(titres().includes('déclarations (1) · blocage'));
  assert.ok(titres().includes('paie et conformité (1) · blocage'));
});

test('modes : texte hostile gardé tel quel, filtre vide', () => {
  const hostile = '<img src=x onerror=alert(1)>';
  const { vue, choisir } = monter({ ...etat, plan: { paquets: [{ id: 'x', titre: hostile, package: hostile, lots: [] }] } });
  for (const mode of ['Paquets', 'Carte']) {
    choisir(mode);
    assert.ok(textes(vue).some(t => t.startsWith(hostile)), mode);
  }
  choisir('bloqué');
  assert.ok(textes(vue).includes('Aucun paquet pour ce filtre'));
});

test('transition : jetons de durée, jamais en !important', () => {
  const css = lire('web/plan.css');
  assert.match(css, /\.entre \{ animation: plan-entre var\(--d-fondu\) var\(--courbe-impulsion\)/);
  assert.doesNotMatch(css, /animation:[^;}]*!important/);
});
