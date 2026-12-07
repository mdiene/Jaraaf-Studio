import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { changements, tracer, PLAFOND } from '../web/trace.mjs';

const alpha = () => JSON.parse(readFileSync(new URL('../fixtures/depot-ticket-c.json', import.meta.url), 'utf8'));
const lignes = (a, b) => changements(a, b).map(c => `${c.tag} ${c.texte}`);

test('états égaux : rien', () => assert.deepEqual(changements(alpha(), alpha()), []));

test('diff de deux états : un événement étiqueté par changement', () => {
  const avant = alpha(), apres = alpha();
  const [t] = avant.tickets;
  apres.tickets = apres.tickets.slice(1);
  apres.tickets.push({ ...t, id: 'T-neuf-J', classe: 'J' }, { ...t, id: 'T-neuf-C', classe: 'C' });
  const [l1, l2] = apres.branches;
  l1.statut_lot = 'merged';
  l1.etapes[3].etat = 'fait';
  l2.etapes[2].etat = 'echec';
  apres.branches.push({ ...l1, lot: 'lot-neuf' });
  apres.flux.push({ de: 's', vers: 'g', type: 'pwsh', etiquette: 'gate' }, { de: 'g', vers: 's', type: 'pass', etiquette: 'PASS' },
    { de: 'j', vers: 'm', type: 'blocage', etiquette: 'ticket C bis' });
  apres.alertes.push({ niveau: 'rouge', texte: 'coupe-circuit' });
  apres.projet.perime = true;
  const nom = apres.projet.nom;
  assert.deepEqual(lignes(avant, apres).sort(), [
    `C ${nom} : ticket ${t.id} clos`,
    `C ${nom} : ticket T-neuf-C ouvert (C)`,
    `C ${nom} : j → m, ticket C bis`,
    `FAIL ${nom} : coupe-circuit`,
    `FAIL ${nom} : état périmé`,
    `FAIL ${l2.lot} : étape 2 echec`,
    `INFO ${nom} : lot lot-neuf apparu`,
    `INFO ${nom} : ticket T-neuf-J ouvert (J)`,
    `PASS ${l1.lot} : merged`,
    `PASS ${l1.lot} : étape 3 fait`,
    `PASS ${nom} : g → s, PASS`,
    `PWSH ${nom} : s → g, gate`,
  ].sort());
});

test('première lecture : alertes et périmés seulement ; amont accepté', () => {
  const e = alpha();
  assert.equal(changements(null, e).length, e.alertes.length);
  const amont = { portee: 'amont', projets: [{ nom: 'p', perime: true }] };
  assert.deepEqual(lignes(null, amont), ['FAIL p : état périmé']);
  assert.deepEqual(changements(amont, amont), []);
});

const noeud = tag => ({ tag, textContent: '', className: '', hidden: true, enfants: [], attributs: {},
  append(...n) { this.enfants.push(...n); }, prepend(...n) { this.enfants.unshift(...n); },
  setAttribute(k, v) { this.attributs[k] = v; },
  get childElementCount() { return this.enfants.length; },
  get lastElementChild() { return { remove: () => this.enfants.pop() }; } });
const doc = { createElement: noeud };
const textes = n => [n.textContent, ...n.enfants.flatMap(textes)];

test('rendu : plus récent en tête, échec une seule fois, plafond, texte brut', () => {
  const boite = noeud('section');
  const e = alpha();
  tracer(doc, boite, { etat: e, erreur: null });
  const liste = () => boite.enfants[1];
  const depart = liste().childElementCount;
  tracer(doc, boite, { etat: e, erreur: 'HTTP 500' });
  tracer(doc, boite, { etat: e, erreur: 'HTTP 500' });
  assert.equal(liste().childElementCount, depart + 1);
  assert.ok(textes(liste().enfants[0]).includes('lecture en échec : HTTP 500'));
  const f = alpha();
  f.alertes = Array.from({ length: PLAFOND + 5 }, (_, i) => ({ niveau: 'ambre', texte: `<b>${i}</b>` }));
  tracer(doc, boite, { etat: f, erreur: null });
  assert.equal(liste().childElementCount, PLAFOND);
  assert.ok(textes(liste().enfants[0]).some(t => t.includes('<b>')));
  assert.equal(boite.hidden, false);
  assert.doesNotMatch(readFileSync(new URL('../web/trace.mjs', import.meta.url), 'utf8'), /innerHTML|insertAdjacentHTML|outerHTML|fetch\(/);
});
