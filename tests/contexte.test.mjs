// « Envoyer au contexte » : lignes exactes, texte piégé neutralisé, aucun prompt libre.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { commande } from '../web/actions/actions.mjs';
import { contexte, envois } from '../web/contexte.mjs';
import { rendre } from '../web/vue.mjs';

const lire = chemin => readFileSync(new URL(`../${chemin}`, import.meta.url), 'utf8');
const alpha = JSON.parse(lire('fixtures/depot-alpha.json'));
const ligne = args => commande('idee', { projet: 'alpha', ...args });
const car = String.fromCharCode; // caractères pièges écrits par leur code, jamais en clair
const SURE = /^jaraaf\.ps1 idee -Projet alpha -Texte "[\p{L}\p{M}\p{N} .,:()'?_\/-]*"$/u;

test('lignes exactes pour un ticket et un constat', () => {
  assert.equal(ligne({ ticket: { id: 'T-1', lot: 'b8', question: 'Que faire ?' } }),
    'jaraaf.ps1 idee -Projet alpha -Texte "ticket T-1, lot b8 : Que faire ?"');
  assert.equal(ligne({ constat: { niveau: 'rouge', texte: `porte en échec : l${car(0x2019)}étape 3` } }),
    'jaraaf.ps1 idee -Projet alpha -Texte "constat rouge : porte en échec : l\'étape 3"');
});

test('texte piégé neutralisé et borné ; valeurs piégées refusées', () => {
  const piege = `a" ; Remove-Item x ; "$(calc) ${car(96)}n ${car(0x201C)}b${car(0x201D)} ${car(0x201E)}c${car(0x202E, 13, 10)}d${car(0x2028)}e`;
  for (const args of [{ ticket: { id: 'T-1', lot: 'x"; y', question: piege } }, { constat: { niveau: piege, texte: piege } }]) {
    assert.match(ligne(args), SURE);
    assert.doesNotMatch(ligne(args), /lot x/);
  }
  assert.ok(ligne({ constat: { niveau: 'ambre', texte: 'x'.repeat(900) } }).length < 300);
  assert.throws(() => ligne({ ticket: { id: 'T";x', question: 'q' } }));
  assert.throws(() => commande('idee', { projet: 'a"b', constat: { texte: 'q' } }));
  assert.throws(() => ligne({ constat: { niveau: 'rouge', texte: `"$${car(96)}` } }));
  assert.throws(() => ligne({}));
});

test('une ligne par ticket et par alerte du dépôt ; amont et sans état : rien', () => {
  assert.ok(alpha.tickets.length + alpha.alertes.length > 0);
  assert.equal(envois(alpha).length, alpha.tickets.length + alpha.alertes.length);
  assert.deepEqual(envois(JSON.parse(lire('fixtures/amont.json'))), []);
  assert.deepEqual(envois(null), []);
});

const noeud = tag => ({
  tag, enfants: [], textContent: '', className: '', hidden: false,
  append(...n) { this.enfants.push(...n); },
  replaceChildren(...n) { this.enfants = n; },
  set innerHTML(v) { throw new Error('balisage interdit'); },
});
const tous = n => [n, ...n.enfants.flatMap(tous)];

test('page : lignes en texte, aucun champ, pas de redessin à état égal', () => {
  const section = noeud('section');
  const doc = { createElement: noeud, getElementById: id => id === 'contexte' ? section : null };
  rendre(doc, noeud('main'), { etat: alpha, erreur: null });
  assert.equal(section.hidden, false);
  const n = tous(section);
  assert.deepEqual(n.filter(x => x.tag === 'code').map(x => x.textContent), envois(alpha).map(e => e.ligne));
  assert.ok(!n.some(x => ['input', 'textarea', 'select', 'form'].includes(x.tag)));
  const avant = section.enfants;
  contexte(doc, section, structuredClone(alpha));
  assert.equal(section.enfants, avant);
  rendre(doc, noeud('main'), { etat: null, erreur: 'HTTP 500' });
  assert.equal(section.hidden, true);
  assert.equal(section.enfants.length, 0);
});

test('la page porte la section et sa feuille ; rien n\'est demandé ni écrit', () => {
  const page = lire('web/index.html');
  assert.match(page, /<section id="contexte"[^>]* hidden><\/section>/);
  assert.match(page, /href="contexte\.css"/);
  assert.doesNotMatch(lire('web/contexte.mjs'), /fetch|XMLHttpRequest|sendBeacon|localStorage|innerHTML/);
});
