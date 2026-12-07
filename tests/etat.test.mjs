import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { controler, urlSource, lire, age, perimes, SANS_ETAT } from '../web/etat.mjs';
import { rendre } from '../web/vue.mjs';

const dir = new URL('../fixtures/', import.meta.url);
const fixture = n => JSON.parse(readFileSync(new URL(n, dir), 'utf8'));
const alpha = () => fixture('depot-alpha.json');
const repond = (corps, ok = true) => async () => ({ ok, status: ok ? 200 : 404, json: async () => corps });

test('toutes les fixtures passent le contrôle de forme', () => {
  for (const f of readdirSync(dir)) assert.equal(controler(fixture(f)), null, f);
});

test('schéma différent ou clé absente refusé', () => {
  assert.match(controler({ ...alpha(), schema: 'etat-circuit/2' }), /schema/);
  for (const k of ['genere', 'portee', 'trousse', 'projet', 'acteurs', 'branches', 'tickets', 'xamxam', 'flux', 'alertes']) {
    const e = alpha(); delete e[k];
    assert.ok(controler(e), k);
  }
  const amont = fixture('amont.json'); delete amont.projets;
  assert.ok(controler(amont));
  for (const faux of [null, 'x', [], { ...alpha(), alertes: [null] }, { ...fixture('amont.json'), projets: [{}] }]) {
    assert.ok(controler(faux));
  }
});

test('âge et périmé', () => {
  const t = Date.parse('2026-12-07T12:00:00Z');
  assert.equal(age('2026-12-07T11:59:30Z', t), '30 s');
  assert.equal(age('2026-12-07T11:15:00Z', t), '45 min');
  assert.equal(age('2026-12-07T09:00:00Z', t), '3 h');
  assert.equal(age('2026-12-04T12:00:00Z', t), '3 j');
  assert.equal(age('pas une date', t), 'n/d');
  assert.deepEqual(perimes(alpha()), []);
  assert.equal(perimes(fixture('depot-perime.json')).length, 1);
  const amont = fixture('amont.json'); amont.projets[1].perime = true;
  assert.deepEqual(perimes(amont), ['projet-beta']);
});

test('lecture en échec : dernier état gardé', async () => {
  const bon = await lire({ etat: null }, '/etat', repond(alpha()));
  assert.equal(bon.erreur, null);
  for (const f of [repond({}, false), repond({ schema: 'x' }), async () => { throw new Error('réseau'); }]) {
    const r = await lire(bon, '/etat', f);
    assert.equal(r.etat, bon.etat);
    assert.ok(r.erreur);
  }
});

test('sources : même origine seulement', async () => {
  assert.equal(urlSource(''), '/etat');
  assert.equal(urlSource('?src=samm'), '/etat');
  assert.equal(urlSource('?src=fixture&f=depot-alpha'), '../fixtures/depot-alpha.json');
  for (const q of ['?src=fixture', '?src=fixture&f=//evil.example/x', '?src=fixture&f=..%2F..%2Fx', '?src=https://evil.example']) {
    assert.ok(['/etat', '../fixtures/amont.json'].includes(urlSource(q)), q);
  }
  let options;
  await lire({ etat: null }, '/etat', async (u, o) => { options = o; return repond(alpha())(); });
  assert.equal(options.redirect, 'error');
  assert.match(readFileSync(new URL('../web/index.html', import.meta.url), 'utf8'), /default-src 'self'/);
});

// ponytail: faux DOM minimal ; rendu réel vérifié dans le navigateur.
const noeud = tag => ({ tag, textContent: '', className: '', enfants: [],
  append(...n) { this.enfants.push(...n); }, replaceChildren(...n) { this.enfants = n; } });
const doc = { createElement: noeud };
const textes = n => [n.textContent, ...n.enfants.flatMap(textes)];
const dessine = lecture => { const r = noeud('main'); rendre(doc, r, lecture, Date.parse('2026-12-07T13:00:00Z')); return r; };

test('sans état : message', () => {
  assert.ok(textes(dessine({ etat: null, erreur: 'HTTP 404' })).includes(SANS_ETAT));
});

test('rendu : âge visible, bandeau périmé, texte jamais interprété', () => {
  const e = alpha();
  e.genere = '2026-12-07T12:55:00Z';
  e.projet.nom = '<script>x</script>';
  e.projet.perime = true;
  const r = dessine({ etat: e, erreur: 'HTTP 500' });
  const tout = textes(r);
  assert.ok(tout.includes('<script>x</script>'));
  assert.ok(tout.some(t => t.startsWith('Données : il y a 5 min')));
  assert.ok(r.enfants.some(n => n.className === 'bandeau rouge'));
  assert.ok(tout.some(t => t.includes('HTTP 500')));
  for (const f of ['vue.mjs', 'app.mjs']) {
    assert.doesNotMatch(readFileSync(new URL(`../web/${f}`, import.meta.url), 'utf8'), /innerHTML|insertAdjacentHTML|outerHTML/);
  }
});
