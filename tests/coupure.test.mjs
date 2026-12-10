// Coupures de flux (b21b, mission M-20261209-studio-pre-vol-diagnostic) : table d'attendus écrite d'avance.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { coupure, installerCoupure, ND } from '../web/coupure.mjs';
import { SEUILS, SEUILS_COUPURE } from '../web/seuils.mjs';
import { lire, controler } from '../web/etat.mjs';
import { prevol } from '../web/prevol.mjs';

const fixture = f => JSON.parse(readFileSync(new URL(`../fixtures/${f}`, import.meta.url), 'utf8'));
const source = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const MAINTENANT = Date.parse('2026-12-10T10:00:10Z');
const frais = () => fixture('coupure-frais.json'); // battement à 10 s
const perime = () => fixture('coupure-perime.json'); // battement à 16 s
const battu = s => ({ ...frais(), genere: new Date(MAINTENANT - s * 1000).toISOString() });
const repond = (corps, ok = true, status = ok ? 200 : 503) => async () => ({ ok, status, json: async () => corps });
const rejette = async () => { throw new TypeError('Failed to fetch'); };

test('fixtures coupure-* : états valides, seul `genere` diffère', () => {
  assert.equal(controler(frais()), null);
  assert.equal(controler(perime()), null);
  assert.deepEqual({ ...perime(), genere: frais().genere }, frais());
});

test('SEUILS_COUPURE : 15 s, gelé, SEUILS inchangé', () => {
  assert.deepEqual(SEUILS_COUPURE, { sans_battement_au_dela_s: 15 });
  assert.ok(Object.isFrozen(SEUILS_COUPURE));
  assert.deepEqual(Object.keys(SEUILS), ['natt', 'ram', 'git']);
  assert.doesNotMatch(source('web/coupure.mjs'), /\b15\b/);
});

test('lire() : cause reseau, lecture ou null ; dernier état gardé', async () => {
  const bon = await lire({ etat: null }, '/etat', repond(frais()));
  assert.deepEqual([bon.erreur, bon.cause], [null, null]);
  const cas = [
    [rejette, 'reseau'],
    [async () => { throw new DOMException('délai', 'TimeoutError'); }, 'reseau'],
    [repond(frais(), false, 503), 'lecture'],
    [async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('JSON illisible'); } }), 'lecture'],
    [repond({ schema: 'x' }), 'lecture'],
  ];
  for (const [requete, cause] of cas) {
    const r = await lire(bon, '/etat', requete);
    assert.equal(r.cause, cause);
    assert.equal(r.etat, bon.etat);
    assert.ok(r.erreur);
  }
});

// cas -> [lecture construite, cause attendue ou null, message attendu]
const ATTENDU = [
  ['battement à 10 s', async () => ({ etat: frais(), erreur: null, cause: null }), null],
  ['battement à 15 s', async () => ({ etat: battu(15), erreur: null, cause: null }), null],
  ['battement à 15,1 s', async () => ({ etat: battu(15.1), erreur: null, cause: null }), 'sans_battement', 'coupure : aucun battement depuis 16 s'],
  ['battement à 16 s', async () => ({ etat: perime(), erreur: null, cause: null }), 'sans_battement', 'coupure : aucun battement depuis 16 s'],
  ['fetch rejeté', () => lire({ etat: frais() }, '/etat', rejette), 'reseau', 'coupure : réseau injoignable'],
  ['HTTP 503', () => lire({ etat: frais() }, '/etat', repond(frais(), false, 503)), 'lecture', 'coupure : lecture en échec (HTTP 503)'],
  ['forme refusée', () => lire({ etat: frais() }, '/etat', repond({ schema: 'x' })), 'lecture', 'coupure : lecture en échec (schema différent de etat-circuit/1)'],
];

for (const [nom, lecture, cause, message] of ATTENDU) {
  test(`coupure : ${nom}`, async () => {
    const c = coupure(await lecture(), MAINTENANT);
    if (cause === null) return assert.equal(c, null);
    assert.deepEqual([c.cause, c.message], [cause, message]);
  });
}

test('coupure : `dernier` donne l\'âge du dernier état, n/d sans état', async () => {
  assert.equal(coupure(await lire({ etat: perime() }, '/etat', rejette), MAINTENANT).dernier, '16 s');
  assert.equal(coupure(await lire({ etat: null }, '/etat', rejette), MAINTENANT).dernier, ND);
  assert.equal(coupure({ etat: null, erreur: null, cause: null }, MAINTENANT), null);
  // Lecture en échec et état trop vieux : la cause reste celle de la lecture.
  assert.equal(coupure(await lire({ etat: battu(600) }, '/etat', rejette), MAINTENANT).cause, 'reseau');
  assert.equal(coupure({ etat: battu(600), erreur: null, cause: null }, MAINTENANT).message, 'coupure : aucun battement depuis 10 min');
  // Horloge en avance : âge ramené à 0.
  assert.equal(coupure({ etat: battu(-30), erreur: null, cause: null }, MAINTENANT), null);
});

test('coupure : seuil passé en paramètre réellement utilisé', () => {
  assert.equal(coupure({ etat: frais(), cause: null }, MAINTENANT, { sans_battement_au_dela_s: 5 }).cause, 'sans_battement');
});

test('coupure : message d\'erreur lu traité comme texte', () => {
  const c = coupure({ etat: null, erreur: 'HTTP‮ 503\u0007\n', cause: 'lecture' }, MAINTENANT);
  assert.doesNotMatch(c.message, /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u);
  assert.match(c.message, /^coupure : lecture en échec \(HTTP/);
});

// Faux DOM minimal, comme tests/prevol.test.mjs.
const noeud = tag => ({
  tag, enfants: [], textContent: '', className: '', attributs: {}, hidden: false,
  append(...n) { this.enfants.push(...n); },
  replaceChildren(...n) { this.enfants = n; },
  setAttribute(k, v) { this.attributs[k] = v; },
  removeAttribute(k) { delete this.attributs[k]; },
});
const tous = n => [n, ...n.enfants.flatMap(tous)];
const textes = n => tous(n).map(x => x.textContent).filter(Boolean);

test('installerCoupure : message et âge par textContent ; vide et masquée sans coupure ; dernier état jamais effacé', async () => {
  const section = noeud('section');
  const rendre = installerCoupure({ createElement: noeud }, section);
  const bon = await lire({ etat: null }, '/etat', repond(perime()));
  rendre(bon, MAINTENANT - 6000); // battement à 10 s
  assert.deepEqual([section.hidden, section.enfants.length], [true, 0]);
  const echec = await lire(bon, '/etat', repond(frais(), false, 503));
  assert.equal(echec.etat, bon.etat);
  rendre(echec, MAINTENANT);
  assert.equal(section.hidden, false);
  assert.ok(textes(section).includes('coupure : lecture en échec (HTTP 503)'));
  assert.ok(textes(section).includes('16 s'));
  assert.equal(section.attributs['data-cause'], 'lecture');
  rendre(await lire({ etat: null }, '/etat', rejette), MAINTENANT);
  assert.ok(textes(section).includes(ND));
  rendre(bon, MAINTENANT - 6000);
  assert.deepEqual([section.hidden, section.enfants.length], [true, 0]);
  assert.equal(section.attributs['data-cause'], undefined);
  assert.ok(!tous(section).some(n => 'innerHTML' in n));
});

test('reprise du lot 1 : relevé Natt rouge arrondi vers le haut au dixième, comparaison inchangée', () => {
  const natt = s => prevol({ prevol: { natt_s: s } }).voyants[0];
  assert.deepEqual(['niveau', 'valeur', 'raison'].map(k => natt(60.05)[k]), ['rouge', '60,1 s', 'Relevé Natt 60,1 s : au-delà de 60 s']);
  assert.equal(natt(60.3).valeur, '60,3 s');
  assert.equal(natt(61).valeur, '61 s');
  assert.deepEqual([natt(60).niveau, natt(60).valeur], ['ambre', '60 s']);
  assert.equal(natt(29.96).valeur, '29,9 s');
  assert.equal(natt(59.99).valeur, '59,9 s');
});

test('sources : aucun HTML injecté, aucune requête ni stockage', () => {
  for (const f of ['web/coupure.mjs', 'web/fournisseurs.mjs']) {
    assert.doesNotMatch(source(f), /innerHTML|outerHTML|insertAdjacentHTML|\bfetch\b|XMLHttpRequest|sendBeacon|WebSocket|localStorage/, f);
  }
});
