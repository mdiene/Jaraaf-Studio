// Champ facultatif `fournisseurs` (b21b, mission M-20261209-studio-pre-vol-diagnostic) : table d'attendus écrite d'avance.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fournisseurs, installerFournisseurs, STATUTS, ND } from '../web/fournisseurs.mjs';
import { controler } from '../web/etat.mjs';

const fixture = f => JSON.parse(readFileSync(new URL(`../fixtures/${f}`, import.meta.url), 'utf8'));

const ATTENDU = [
  { nom: 'claude', statut: 'ok', diagnostic: ND, retry_apres: ND },
  { nom: 'gemini', statut: 'quota', diagnostic: 'quota journalier atteint', retry_apres: '2026-12-10T12:00:00Z' },
  { nom: 'deepseek', statut: 'limite', diagnostic: 'trop de requêtes', retry_apres: '2026-12-10T10:05:00Z' },
  { nom: 'openai', statut: 'auth', diagnostic: 'clé refusée', retry_apres: ND },
  { nom: 'ollama', statut: 'coupe', diagnostic: 'service local arrêté', retry_apres: ND },
  { nom: 'autre', statut: 'inconnu', diagnostic: ND, retry_apres: ND },
];

test('depot-fournisseurs.json : une ligne par entrée, les six statuts', () => {
  const e = fixture('depot-fournisseurs.json');
  assert.equal(controler(e), null);
  assert.deepEqual(fournisseurs(e), ATTENDU);
  assert.deepEqual(STATUTS, ['ok', 'quota', 'limite', 'auth', 'coupe', 'inconnu']);
  assert.deepEqual(fournisseurs(e).map(f => f.statut), STATUTS);
});

test('champ absent ou qui n\'est pas un tableau : n/d', () => {
  const alpha = fixture('depot-alpha.json');
  assert.equal(alpha.fournisseurs, undefined);
  for (const e of [alpha, null, undefined, { fournisseurs: {} }, { fournisseurs: 'ok' }, { fournisseurs: null }]) {
    assert.equal(fournisseurs(e), ND);
  }
});

test('entrées non objets ignorées ; statut hors liste : inconnu ; retry_apres illisible : n/d', () => {
  const r = fournisseurs({ fournisseurs: [
    'claude', 3, null, ['x'],
    { nom: 'claude', statut: 'OK' },
    { nom: 'gemini', statut: 'toString', retry_apres: 'demain' },
    { nom: 'openai', statut: ['ok'], retry_apres: 12 },
    { statut: 'ok' },
    { nom: 'ollama', statut: 'ok', retry_apres: '1' },
    { nom: 'ollama', statut: 'ok', retry_apres: '12/10/2026' },
    { nom: 'ollama', statut: 'ok', retry_apres: '2026-12-10T10:05+01:00' },
  ] });
  assert.deepEqual(r.map(f => [f.nom, f.statut, f.retry_apres]),
    [['claude', 'inconnu', ND], ['gemini', 'inconnu', ND], ['openai', 'inconnu', ND], [ND, 'ok', ND],
     ['ollama', 'ok', ND], ['ollama', 'ok', ND], ['ollama', 'ok', '2026-12-10T10:05+01:00']]);
});

test('chaînes lues traitées comme du texte : contrôle et direction neutralisés', () => {
  const [f] = fournisseurs({ fournisseurs: [{ nom: 'cla‮ude\u0000', statut: 'coupe', diagnostic: 'ligne\nsuivante⁦x' }] });
  for (const t of [f.nom, f.diagnostic]) assert.doesNotMatch(t, /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u);
});

// Faux DOM minimal, comme tests/prevol.test.mjs.
const noeud = tag => ({
  tag, enfants: [], textContent: '', className: '', attributs: {},
  append(...n) { this.enfants.push(...n); },
  replaceChildren(...n) { this.enfants = n; },
  setAttribute(k, v) { this.attributs[k] = v; },
});
const tous = n => [n, ...n.enfants.flatMap(tous)];

test('installerFournisseurs : rendu par textContent, n/d si absent', () => {
  const section = noeud('section');
  const rendre = installerFournisseurs({ createElement: noeud }, section);
  rendre(fixture('depot-fournisseurs.json'));
  const textes = tous(section).map(n => n.textContent).filter(Boolean);
  for (const t of ['Fournisseurs', 'claude', 'quota', 'quota journalier atteint', '2026-12-10T12:00:00Z', 'coupe', 'inconnu']) {
    assert.ok(textes.includes(t), t);
  }
  assert.deepEqual(tous(section).filter(n => n.tag === 'li').map(n => n.attributs['data-statut']), STATUTS);
  rendre(fixture('depot-alpha.json'));
  assert.ok(tous(section).some(n => n.textContent === ND));
  assert.equal(tous(section).filter(n => n.tag === 'li').length, 0);
  assert.ok(!tous(section).some(n => 'innerHTML' in n));
});
