import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { commande, menu } from '../web/actions/actions.mjs';

const fixture = n => JSON.parse(readFileSync(new URL(`../fixtures/${n}.json`, import.meta.url), 'utf8'));
const J = { id: 'T-1', classe: 'J', options: [{ code: 'A' }, { code: 'B' }], valeur_a_donner: false };
const C = { ...J, id: 'T-2', classe: 'C' };
const V = { ...J, id: 'T-3', valeur_a_donner: true };
const rep = (ticket, plus) => commande('repondre', { projet: 'alpha', ticket, choix: 'A', ...plus });

test('table action -> ligne exacte', () => {
  const table = [
    ['passe', { projet: 'alpha' }, 'jaraaf.ps1 passe -Projet alpha'],
    ['gate', { lot: 'lot-1' }, 'scratch.ps1 gate -Name lot-1'],
    ['ranger', {}, 'tabax.ps1 xamxam ranger'],
    ['demarrer', { serveur: 'jaraaf' }, 'samm action demarrer jaraaf'],
    ['arreter', { serveur: 'alpha' }, 'samm action arreter alpha'],
    ['relancer', { serveur: 'alpha' }, 'samm action relancer alpha'],
    ['repondre', { projet: 'alpha', ticket: J, choix: 'B' }, 'jaraaf.ps1 repondre -Projet alpha -Source samm -Reponse "T-1 : B"'],
    ['repondre', { projet: 'alpha', ticket: C, choix: 'DÉFAUT', oui: 'OUI' }, 'jaraaf.ps1 repondre -Projet alpha -Source samm -Reponse "T-2 : DÉFAUT"'],
    ['repondre', { projet: 'alpha', ticket: V, choix: 'A', valeur: 'D-12' }, 'jaraaf.ps1 repondre -Projet alpha -Source samm -Reponse "T-3 : A D-12"'],
    ['preuve', { chemin: '.scratch/reports/gate-1.json' }, "Get-ChildItem -LiteralPath '.scratch/reports/gate-1.json' -File | Get-Content"],
    ['preuve', { chemin: '.xamxam/INDEX.md' }, "Get-ChildItem -LiteralPath '.xamxam/INDEX.md' -File | Get-Content"],
    ['preuve', { chemin: 'etat/lot-b2.md' }, "Get-ChildItem -LiteralPath 'etat/lot-b2.md' -File | Get-Content"],
    ['preuve', { chemin: 'lot/b2a-graphe' }, 'git log --oneline -n 5 lot/b2a-graphe'],
  ];
  for (const [action, args, attendu] of table) assert.equal(commande(action, args), attendu);
});

test('action hors liste refusée', () => {
  for (const a of ['push', 'merge', '', '__proto__', 'constructor', 'toString', undefined]) {
    assert.throws(() => commande(a, { projet: 'alpha' }), /hors liste/, String(a));
  }
});

const PIEGES = ['a"b', "a'b", 'a;rm', 'a$(x)', 'a`n', 'a\nb', 'a\n', 'a|b', 'a&b', '-Force', 'a’b', 'a“b', ''];

test('valeur piégée refusée pour chaque action', () => {
  const cas = v => [
    ['passe', { projet: v }], ['gate', { lot: v }], ['demarrer', { serveur: v }], ['arreter', { serveur: v }],
    ['relancer', { serveur: v }], ['preuve', { chemin: v }], ['repondre', { projet: v, ticket: J, choix: 'A' }],
    ['repondre', { projet: 'alpha', ticket: { ...J, id: v }, choix: 'A' }],
    ['repondre', { projet: 'alpha', ticket: { ...J, options: [{ code: v }] }, choix: v }],
    ['repondre', { projet: 'alpha', ticket: V, choix: 'A', valeur: v }],
  ];
  const refuse = (v, liste) => {
    for (const [action, args] of liste) assert.throws(() => commande(action, args), `${action} ${JSON.stringify(v)}`);
  };
  for (const v of PIEGES) refuse(v, v ? [...cas(v), ['preuve', { chemin: `.scratch/${v}x` }], ['preuve', { chemin: `lot/${v}` }]] : cas(v));
  // Une valeur qui n'est pas une chaîne ne doit pas passer par conversion (« undefined », « 7 »).
  for (const v of [undefined, null, 7, ['a']]) refuse(v, cas(v));
});

test('preuve : seulement les quatre racines, sans .. ni .env', () => {
  for (const chemin of ['.env', 'web/app.mjs', 'C:/x', '/etc/passwd', '.scratch/../.env', '.scratch/.env', '.scratch/x/.env.local',
    'etat/.ENV', '.scratch\\x', '.scratch/', 'lot/a/b', 'lot/a..b']) {
    assert.throws(() => commande('preuve', { chemin }), chemin);
  }
});

test('repondre : options du ticket, OUI pour un C, valeur demandée', () => {
  assert.throws(() => rep(J, { choix: 'Z' }), /option/);
  assert.throws(() => rep({ ...J, options: undefined }, {}), /option/);
  for (const oui of [undefined, '', 'oui', 'OUI ', true]) assert.throws(() => rep(C, { oui }), /OUI/, String(oui));
  assert.throws(() => rep({ ...J, classe: undefined }, {}), /OUI/);
  assert.throws(() => rep(V, {}), /valeur/);
  assert.match(rep(V, { choix: 'DÉFAUT' }), /"T-3 : DÉFAUT"$/);
});

const NOEUDS = ['m', 'bk', 'gw', 'sk', 'acc', 'j', 's', 'a', 'o', 'g', 'x'];

test('menu des fixtures : chaque entrée donne une ligne', () => {
  for (const nom of ['depot-alpha', 'depot-beta', 'depot-perime', 'depot-ticket-c']) {
    const etat = fixture(nom);
    for (const n of NOEUDS) for (const e of menu(etat, n)) {
      const plus = e.action === 'repondre' ? { choix: e.args.ticket.options[0].code, oui: 'OUI', valeur: 'D-1' } : {};
      assert.ok(commande(e.action, { ...e.args, ...plus }).length > 5, `${nom} ${n} ${e.libelle}`);
      assert.ok(e.libelle && e.ou);
    }
  }
});

test('menu : actions par nœud', () => {
  const etat = fixture('depot-ticket-c');
  const actions = n => [...new Set(menu(etat, n).map(e => e.action))].sort();
  assert.deepEqual(actions('m'), ['repondre']);
  assert.deepEqual(actions('j'), ['arreter', 'demarrer', 'passe', 'relancer', 'repondre']);
  assert.deepEqual(actions('o'), ['passe']);
  assert.deepEqual(actions('x'), ['ranger']);
  assert.deepEqual(actions('g'), ['gate', 'preuve']);
  assert.deepEqual(actions('s'), ['gate', 'preuve']);
  assert.deepEqual(actions('sk'), ['preuve']);
  assert.deepEqual(actions('bk'), []);
  assert.equal(menu(etat, 'm').length, 1);
  assert.equal(menu(etat, 'acc').length, 6);
  assert.deepEqual(menu(etat, 'g').filter(e => e.action === 'gate').map(e => e.args.lot), ['projet-alpha-lot-1']);
});

test('menu : portée amont et listes abîmées donnent un menu sans erreur', () => {
  assert.deepEqual(menu(fixture('amont'), 'j'), []);
  assert.deepEqual(menu(null, 'j'), []);
  const etat = { portee: 'depot', projet: { nom: 'alpha' }, tickets: [], branches: [{ lot: 'x', etapes: 5 }, { lot: 'y', etapes: [null, { n: 3, cases: [null] }] }] };
  assert.deepEqual(menu(etat, 'g'), []);
});

test('module pur : ni import, ni requête, ni DOM', () => {
  assert.doesNotMatch(readFileSync(new URL('../web/actions/actions.mjs', import.meta.url), 'utf8'),
    /\bimport\b|\bfetch\b|XMLHttpRequest|sendBeacon|WebSocket|document\.|window\.|innerHTML|\beval\b/);
});
