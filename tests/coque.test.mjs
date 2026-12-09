// Coque (B15a) : routeur #/vue, une vue à la fois, bandeau « Non relevé », sélecteur de projet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VUES, vueDe, montrer, nonReleves, choixProjets, metriquesRelevees } from '../web/coque.mjs';
import { rendre } from '../web/vue.mjs';

const lire = chemin => readFileSync(new URL(`../${chemin}`, import.meta.url), 'utf8');
const fixture = nom => JSON.parse(lire(`fixtures/${nom}.json`));

test('vueDe : chaque adresse sa vue, sinon l\'accueil', () => {
  assert.deepEqual(VUES, ['accueil', 'circuit', 'plan', 'lots', 'equipe', 'journal']);
  for (const v of VUES) assert.equal(vueDe(`#/${v}`), v);
  for (const h of ['', '#', '#/', '#/inconnue', '#/Plan', '#/plan/x', '#plan', '#/constructor', '#/__proto__', undefined]) assert.equal(vueDe(h), 'accueil', String(h));
});

test('montrer : une seule vue visible, une seule entrée du rail marquée', () => {
  const lien = () => ({ attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; } });
  const vues = new Map(VUES.map(v => [v, { hidden: false }]));
  const liens = new Map(VUES.map(v => [v, lien()]));
  for (const choisie of VUES) {
    montrer(vues, liens, choisie);
    assert.deepEqual([...vues].filter(([, s]) => !s.hidden).map(([n]) => n), [choisie]);
    assert.deepEqual([...liens].filter(([, a]) => a.attrs['aria-current'] === 'page').map(([n]) => n), [choisie]);
    assert.equal([...liens].filter(([, a]) => 'aria-current' in a.attrs).length, 1);
  }
});

test('page : six vues cachées au départ, rail complet, vue cachée forcée à display none', () => {
  const page = lire('web/index.html');
  for (const v of VUES) {
    assert.match(page, new RegExp(`<section id="vue-${v}" class="vue"[^>]* hidden>`), v);
    assert.match(page, new RegExp(`<a href="#/${v}">`), v);
  }
  assert.match(page, /id="ancre-nouveau"/);
  // Échec de lecture et état périmé : au-dessus de toutes les vues, pas seulement dans Accueil.
  assert.ok(page.indexOf('id="etat-lecture"') > 0 && page.indexOf('id="etat-lecture"') < page.indexOf('id="vue-accueil"'));
  assert.match(lire('web/coque.mjs'), /lecture\.replaceChildren\(\.\.\.\(etat \? racine\.querySelectorAll\(':scope > \.bandeau'\) : racine\.children\)\)/);
  assert.match(page, /href="coque\.css"/);
  assert.match(lire('web/coque.css'), /\.vue\[hidden\][^{]*\{\s*display:\s*none\s*!important;?\s*\}/);
  assert.doesNotMatch(lire('web/coque.mjs'), /innerHTML|insertAdjacentHTML|outerHTML|fetch|localStorage|sendBeacon/);
});

test('nonReleves : les blocs absents, et rien quand tout est là', () => {
  const alpha = fixture('depot-alpha'), sessions = fixture('depot-sessions'), metriques = fixture('depot-metriques'), amont = fixture('amont');
  assert.deepEqual(nonReleves(alpha), ['métriques (K30a)', 'sessions (K30c)']);
  assert.deepEqual(nonReleves(sessions), ['métriques (K30a)']);
  assert.deepEqual(nonReleves(metriques), ['sessions (K30c)']);
  assert.deepEqual(nonReleves({ ...metriques, sessions: [] }), []);
  assert.deepEqual(nonReleves(amont), ['métriques (K30a)']); // l'amont n'a pas de sessions
  assert.deepEqual(nonReleves({ ...amont, metriques: {} }), []);
  assert.deepEqual(nonReleves(null), []);
  assert.equal(metriquesRelevees({ ...alpha, metriques: [] }), false);
});

test('métriques absentes : plus de rangée « n/d », bandeau caché', () => {
  const noeud = tag => ({ tag, enfants: [], textContent: '', className: '', hidden: false,
    append(...n) { this.enfants.push(...n); }, replaceChildren(...n) { this.enfants = n; } });
  const section = noeud('section');
  const doc = { createElement: noeud, getElementById: id => id === 'metriques' ? section : null };
  rendre(doc, noeud('div'), { etat: fixture('depot-alpha'), erreur: null });
  assert.equal(section.hidden, true);
  assert.equal(section.enfants.length, 0);
  rendre(doc, noeud('div'), { etat: fixture('depot-metriques'), erreur: null });
  assert.equal(section.hidden, false);
});

test('choixProjets : tous, puis les projets lus ; un nom hors forme est écarté', () => {
  const amont = fixture('amont');
  assert.deepEqual(choixProjets(amont), [['', 'Tous les projets'], ...amont.projets.map(p => [p.nom, p.nom])]);
  const alpha = fixture('depot-alpha');
  assert.deepEqual(choixProjets(alpha), [['', 'Tous les projets'], [alpha.projet.nom, alpha.projet.nom]]);
  const hostile = { ...amont, projets: [{ nom: '<img src=x>', perime: false }, { nom: 'Majuscule', perime: false }, { nom: 'ok-1', perime: false }] };
  assert.deepEqual(choixProjets(hostile), [['', 'Tous les projets'], ['ok-1', 'ok-1']]);
  assert.deepEqual(choixProjets(null), [['', 'Tous les projets']]);
});
