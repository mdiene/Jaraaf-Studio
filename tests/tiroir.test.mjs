import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { detail } from '../web/tiroir.mjs';
import { installerLots } from '../web/lots.mjs';

const lire = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const beta = JSON.parse(lire('../fixtures/depot-beta.json'));

function monter() {
  const doc = { activeElement: null };
  doc.createElement = tag => ({
    tag, enfants: [], attributs: {}, textContent: '', className: '', hidden: false,
    append(...n) { this.enfants.push(...n); },
    replaceChildren(...n) { this.enfants = n; },
    setAttribute(k, v) { this.attributs[k] = v; },
    after(n) { this.suivant = n; },
    focus() { doc.activeElement = this; },
  });
  const ancre = doc.createElement('main');
  const rendre = installerLots(doc, ancre);
  return { doc, rendre, vue: ancre.suivant, tiroir: ancre.suivant.suivant };
}
const tous = n => [n, ...n.enfants.flatMap(tous)];
const textes = n => tous(n).map(x => x.textContent).filter(Boolean);
const bouton = (vue, nom) => tous(vue).find(n => n.tag === 'button' && n.textContent === nom);
const cartes = vue => tous(vue).filter(n => n.tag === 'li');
const corps = tiroir => tous(tiroir).find(n => n.className.startsWith('contenu'));

test('lot -> cases, preuves, ticket', () => {
  const d = detail(beta, 'projet-beta-lot-1');
  const porte = d.etapes.find(e => e.titre.startsWith('Étape 3'));
  assert.equal(porte.titre, 'Étape 3 : question');
  assert.deepEqual(porte.cases[0], { fait: false, texte: 'porte PASS sur HEAD', preuve: '.scratch/preuves/projet-beta-lot-1/etape-3' });
  assert.deepEqual(d.tickets.map(t => t.id), beta.tickets.filter(t => t.lot === 'projet-beta-lot-1').map(t => t.id));
  assert.equal(d.tickets[0].options[0], 'A : option A d\'exemple');
  assert.equal(detail(beta, 'absent'), null);
});

test('ticket cité par une étape, preuve vide, état mal formé', () => {
  const e = { branches: [{ lot: 'x', etapes: [{ n: 4, etat: 'constructor', ticket: 'T-1', cases: [{ fait: 'true', preuve: '' }, null] }] }],
    tickets: [{ id: 'T-1', lot: 'autre', options: 'non' }, { id: 'T-2', lot: 'autre' }, null] };
  const d = detail(e, 'x');
  assert.deepEqual(d.etapes, [{ titre: 'Étape 4 : constructor', cases: [{ fait: false, texte: 'n/d', preuve: 'n/d' }] }]);
  assert.deepEqual(d.tickets, [{ id: 'T-1', classe: 'n/d', question: 'n/d', defaut: 'n/d', options: [] }]);
  assert.deepEqual(detail({ branches: [{}], tickets: [{ id: 'T-3' }] }, 'n/d').tickets, []);
});

test('ouverture au clic, texte hostile gardé tel quel, fermeture et focus rendu', () => {
  const { doc, rendre, vue, tiroir } = monter();
  const hostile = '<img src=x onerror=alert(1)>';
  rendre({ portee: 'depot', tickets: [], branches: [{ lot: 'x', etapes: [{ n: 0, cases: [{ texte: hostile, fait: true, preuve: 'https://example.invalid/a' }] }] }] });
  assert.equal(tiroir.hidden, true);
  cartes(vue)[0].onclick();
  assert.equal(tiroir.hidden, false);
  assert.ok(textes(tiroir).includes(hostile));
  assert.ok(textes(tiroir).includes('https://example.invalid/a'));
  assert.ok(textes(tiroir).includes('Aucun ticket'));
  assert.equal(tous(tiroir).filter(n => ['a', 'img', 'iframe'].includes(n.tag)).length, 0);
  let arrete = false;
  tiroir.onkeydown({ key: 'Escape', stopPropagation: () => { arrete = true; } });
  assert.ok(arrete); // Échap ne ferme que le tiroir
  assert.equal(tiroir.hidden, true);
  assert.equal(doc.activeElement, bouton(vue, 'x'));
});

test('relecture : reste ouvert sans rejouer, focus gardé, se ferme si le lot disparaît', () => {
  const { doc, rendre, vue, tiroir } = monter();
  rendre(beta);
  cartes(vue)[0].onclick();
  const avant = corps(tiroir);
  assert.equal(avant.className, 'contenu anime');
  bouton(vue, 'projet-beta-lot-1').focus();
  rendre(structuredClone(beta));
  assert.equal(corps(tiroir), avant);
  assert.equal(doc.activeElement, bouton(vue, 'projet-beta-lot-1'));
  const change = structuredClone(beta);
  change.tickets = [];
  rendre(change);
  assert.equal(corps(tiroir).className, 'contenu'); // contenu neuf, sans cascade
  rendre({ ...beta, branches: [] });
  assert.equal(tiroir.hidden, true);
  rendre(beta);
  cartes(vue)[0].onclick();
  rendre(null);
  assert.equal(tiroir.hidden, true);
});

test('mouvement : 240 ms, cascade de 30 ms, coupé en mouvement réduit', () => {
  const css = lire('../web/lots.css');
  assert.match(css, /\.contenu\.anime \{ animation: lot-tiroir var\(--d-tiroir\) var\(--courbe-tiroir\); \}/);
  assert.match(css, /animation-delay: calc\(var\(--i\) \* 30ms\)/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{ #tiroir-lot \.contenu\.anime, #tiroir-lot \.contenu\.anime \.cases li \{ animation: none; \} \}/);
  assert.match(lire('../web/theme/jetons.css'), /--d-tiroir: 240ms/);
  assert.doesNotMatch(css + lire('../web/tiroir.mjs'), /https?:|fetch\(|innerHTML/);
});
