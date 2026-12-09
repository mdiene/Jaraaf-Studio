// r2 (ADR-003) : ?projet= lu par la page, liens des cartes amont.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { urlSource } from '../web/etat.mjs';
import { installerProjets } from '../web/projets.mjs';

test('?projet= : /etat?projet=<nom> ; nom piégé : repli sur /etat ; même origine toujours', () => {
  assert.equal(urlSource('?projet=soma-rh-main'), '/etat?projet=soma-rh-main');
  assert.equal(urlSource('?src=samm&projet=jaraaf-studio'), '/etat?projet=jaraaf-studio');
  assert.equal(urlSource(''), '/etat');
  const pieges = ['../x', '..%2Fx', '%2e%2e', 'a%00', 'a%0a', 'a%0d%0a', 'A', '', '-a', 'a/b', 'a b', '//evil.example', 'https://evil.example',
    'a%26src%3Dx', 'a'.repeat(65), 'a%E2%80%8B'];
  for (const p of pieges) assert.equal(urlSource(`?projet=${p}`), '/etat', p);
  assert.equal(urlSource('?projet=' + 'a'.repeat(64)), '/etat?projet=' + 'a'.repeat(64));
  for (const q of ['?src=fixture&projet=soma-rh-main', '?src=fixture&f=..%2Fx&projet=../x'])
    assert.equal(urlSource(q), '../fixtures/amont.json', q);
  for (const q of [...pieges.map(p => `?projet=${p}`), '?projet=soma-rh-main', '?src=fixture&projet=x']) {
    const u = urlSource(q);
    assert.equal(new URL(u, 'http://127.0.0.1:7788/web/').origin, 'http://127.0.0.1:7788', q);
    assert.ok(!u.startsWith('/etat') || !u.includes('..'), q);
  }
});

const amont = JSON.parse(readFileSync(new URL('../fixtures/amont.json', import.meta.url), 'utf8'));
function monter() {
  const doc = { activeElement: null };
  doc.createElement = tag => ({
    tag, enfants: [], textContent: '', className: '', hidden: false, attrs: {},
    append(...n) { this.enfants.push(...n); }, replaceChildren(...n) { this.enfants = n; },
    setAttribute(k, v) { this.attrs[k] = v; }, addEventListener() {}, focus() {}, after(n) { this.suivant = n; },
  });
  const ancre = doc.createElement('main');
  const rafraichir = installerProjets(doc, ancre);
  return { vue: ancre.suivant, rafraichir };
}
const tous = n => [n, ...n.enfants.flatMap(tous)];
const liens = vue => tous(vue).filter(x => x.tag === 'a');

test('cartes amont : un lien ?projet=<nom> par projet, aucun pour un nom hors forme, texte en textContent', () => {
  const { vue, rafraichir } = monter();
  rafraichir(amont);
  assert.deepEqual(liens(vue).map(a => a.href), amont.projets.map(p => `?projet=${p.nom}`));
  assert.ok(liens(vue).every(a => a.textContent === 'Vue du projet' && !('innerHTML' in a)));
  const hostiles = ['<img src=x onerror=alert(1)>', '../soma-rh-main', 'javascript:alert(1)', 'a"b'];
  rafraichir({ ...amont, projets: [amont.projets[0], ...hostiles.map(nom => ({ nom, perime: false }))] });
  assert.deepEqual(liens(vue).map(a => a.href), [`?projet=${amont.projets[0].nom}`]);
  const titres = tous(vue).filter(x => x.tag === 'h3').map(h => h.textContent);
  assert.deepEqual(titres.slice(1), hostiles);
});

test('vue dépôt (après ?projet=) : pas de section projets, donc pas de lien', () => {
  const { vue, rafraichir } = monter();
  rafraichir({ portee: 'depot', projet: { nom: 'soma-rh-main', perime: false } });
  assert.equal(vue.hidden, true);
  assert.equal(liens(vue).length, 0);
});
