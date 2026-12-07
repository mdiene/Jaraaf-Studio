import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installerPlan } from '../web/plan-vue.mjs';
import { marque, conseil } from '../web/plan-sessions.mjs';

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const etat = JSON.parse(lire('fixtures/depot-sessions.json'));
const { sessions: _s, conseil: _c, ...sans } = etat;

const noeud = tag => ({
  tag, enfants: [], textContent: '', className: '', hidden: false, attributs: {}, style: {},
  append(...n) { this.enfants.push(...n); },
  replaceChildren(...n) { this.enfants = n; },
  setAttribute(k, v) { this.attributs[k] = v; },
  getAttribute(k) { return this.attributs[k]; },
  after(n) { this.suivant = n; },
});
const doc = { createElement: noeud };
const tous = n => [n, ...n.enfants.flatMap(tous)];
const textes = n => tous(n).map(x => x.textContent).filter(Boolean);
const monter = e => {
  const ancre = noeud();
  const rendre = installerPlan(doc, ancre, () => Promise.resolve({}));
  rendre(e);
  const vue = ancre.suivant;
  const trouver = f => tous(vue).find(f);
  return {
    rendre, vue,
    paquet: titre => trouver(n => n.tag === 'li' && n.onclick && textes(n).includes(titre)),
    panneau: () => trouver(n => n.tag === 'aside' && n.attributs.role === 'dialog'),
    colonne: () => trouver(n => n.className === 'colonne-sessions'),
    mode: nom => trouver(n => n.tag === 'button' && n.textContent === nom).onclick(),
  };
};
const ATTENDU = [
  ['Paquet actif', 'cyan', 'session : active'],
  ['Paquet à trancher', 'rouge', 'session : attend une décision'],
  ['Paquet en pause', 'pause', 'session : en pause'],
  ['Paquet orphelin', 'ambre', 'session : état inconnu'],
  ['Paquet fermé', undefined, undefined],
];

test('trois vues : marque et pastille de chaque paquet', () => {
  const v = monter(etat);
  for (const mode of ['Damier', 'Paquets', 'Carte']) {
    v.mode(mode);
    for (const [titre, m, pastille] of ATTENDU) {
      const li = v.paquet(titre);
      assert.equal(li.attributs['data-session'], m, `${mode} ${titre}`);
      assert.equal(textes(li).find(t => t.startsWith('session : ')), pastille, `${mode} ${titre}`);
    }
  }
});

test('plusieurs sessions : la plus pressante l’emporte, une fermée ne marque rien', () => {
  const s = (halo, hachure = false) => ({ halo, hachure });
  assert.equal(marque([s('cyan'), s('ambre'), s('rouge')]).cle, 'rouge');
  assert.equal(marque([s('cyan'), s('ambre')]).cle, 'ambre');
  assert.equal(marque([s(null, true), s('cyan')]).cle, 'cyan');
  assert.equal(marque([s(null), s(null, true)]).cle, 'pause');
  assert.equal(marque([s(null)]), null);
  assert.equal(marque([]), null);
});

test('panneau Session : verdict, HANDOFF et résumé comme texte', () => {
  const v = monter(etat);
  v.paquet('Paquet actif').onclick();
  const t = textes(v.panneau());
  for (const attendu of ['Session', 'delta-active : active', 'Ne pas fermer : travail non fusionné',
    'HANDOFF à jour', 'Reste : <b>relecture</b>']) assert.ok(t.includes(attendu), attendu);
  v.paquet('Paquet fermé').onclick();
  assert.ok(textes(v.panneau()).includes('session fermée'));
});

test('panneau ouvert : il suit la relecture des sessions', () => {
  const v = monter(etat);
  v.paquet('Paquet actif').onclick();
  const e = structuredClone(etat);
  e.sessions[0].raison = 'autre raison';
  v.rendre(e);
  assert.ok(textes(v.panneau()).includes('Ne pas fermer : autre raison'));
});

test('colonne : sessions ouvertes, décisions de Moussa cliquables, conseil', () => {
  const v = monter(etat);
  const t = textes(v.colonne());
  assert.ok(t.includes('delta-active : active · HANDOFF à jour · à garder'));
  assert.ok(!t.some(x => x.startsWith('delta-fermee')));
  for (const attendu of ['Reste à faire', 'finir la relecture', 'Ordre conseillé', 'trancher puis fusionner', 'À vérifier', 'la session sans état']) {
    assert.ok(t.includes(attendu), attendu);
  }
  const decision = tous(v.colonne()).find(n => n.tag === 'button' && n.textContent.startsWith('T-20261207-0900'));
  decision.onclick();
  assert.equal(v.panneau().hidden, false);
  assert.ok(textes(v.panneau()).includes('Paquet à trancher'));
});

test('sans bloc sessions ni conseil : rien de surligné, le dire', () => {
  const v = monter(sans);
  assert.ok(!tous(v.vue).some(n => 'data-session' in n.attributs));
  assert.ok(textes(v.colonne()).includes('état de session non relevé'));
  assert.ok(textes(v.colonne()).includes('conseil non relevé'));
  v.paquet('Paquet actif').onclick();
  assert.ok(textes(v.panneau()).includes('état de session non relevé'));
});

test('conseil mal formé : jamais d’exception, texte net', () => {
  for (const c of [null, 3, [], {}, { ordre: [null, 4] }]) assert.equal(conseil({ conseil: c }), null);
  assert.deepEqual(conseil({ conseil: { ordre: 'a‮b' } }), [['Ordre conseillé', ['a b']]]);
});

test('halo : 2,2 s, coupé par mouvement réduit et la case Mouvement', () => {
  assert.match(lire('web/plan.css'), /\[data-session\][^{]*\{[^}]*animation:\s*plan-halo var\(--d-halo\)/);
  assert.match(lire('web/theme/jetons.css'), /--d-halo:\s*2200ms/);
  const style = lire('web/style.css');
  assert.match(style, /prefers-reduced-motion: reduce\)\s*\{[^}]*animation: none !important/);
  assert.match(style, /body\.sans-mouvement \*\s*\{\s*animation: none !important/);
});
