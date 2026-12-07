import { test } from 'node:test';
import assert from 'node:assert/strict';
import { choixDe } from '../web/actions/actions.mjs';
import { arbitrer } from '../web/arbitrages.mjs';

const J = { id: 'T-1', classe: 'J', question: 'q ?', options: [{ code: 'A', texte: 'a' }], defaut: 'A', valeur_a_donner: false };
const noeud = tag => {
  const n = { tag, textContent: '', className: '', value: '', hidden: true, enfants: [], classes: [], ecoute: {},
    classList: { add(c) { n.classes.push(c); }, remove() {} },
    append(...e) { n.enfants.push(...e); }, replaceChildren(...e) { n.enfants = e; },
    setAttribute() {}, addEventListener(k, f) { n.ecoute[k] = f; } };
  return n;
};
const doc = { createElement: noeud };
const tous = n => [n, ...n.enfants.flatMap(tous)];
const articles = b => tous(b).filter(x => x.tag === 'article');
const bouton = (n, debut) => tous(n).find(x => x.tag === 'button' && x.textContent.startsWith(debut));
const codes = b => tous(b).filter(x => x.tag === 'code');
const etat = tickets => ({ portee: 'depot', projet: { nom: 'alpha' }, tickets });

test('options illisibles : DÉFAUT seul', () => {
  assert.deepEqual(choixDe({ ...J, options: ['A', {}, null, { code: 3 }] }).map(o => o.code), ['DÉFAUT']);
});

test('un autre ticket change : la fiche inchangée est gardée ; flash et impulsion posés', () => {
  const boite = noeud('section');
  arbitrer(doc, boite, etat([J, { ...J, id: 'T-2' }]));
  const [a] = articles(boite);
  bouton(a, 'A :').ecoute.click();
  bouton(a, 'Ajouter').ecoute.click();
  assert.ok(bouton(a, 'A :').classes.includes('flash'));
  assert.ok(tous(boite).find(x => x.textContent === 'Panier (1)').classes.includes('impulsion'));
  arbitrer(doc, boite, etat([J, { ...J, id: 'T-2', question: 'autre ?' }]));
  assert.equal(articles(boite)[0], a);
  assert.equal(codes(boite).length, 1);
});

test('avis de retrait gardé aux changements suivants', () => {
  const boite = noeud('section');
  arbitrer(doc, boite, etat([J]));
  bouton(boite, 'A :').ecoute.click();
  bouton(boite, 'Ajouter').ecoute.click();
  arbitrer(doc, boite, etat([]));
  arbitrer(doc, boite, etat([{ ...J, id: 'T-9' }]));
  assert.ok(tous(boite).some(x => x.textContent.startsWith('T-1 : retiré du panier')));
});

test('deux tickets de même identifiant : une seule réponse, dite par un seul bouton', () => {
  const boite = noeud('section');
  arbitrer(doc, boite, etat([J, { ...J, question: 'bis ?' }]));
  const [a, b] = articles(boite);
  bouton(a, 'A :').ecoute.click();
  bouton(a, 'Ajouter').ecoute.click();
  bouton(b, 'A :').ecoute.click(); // toucher l'autre ne retire pas la réponse du premier
  assert.equal(codes(boite).length, 1);
  bouton(b, 'Ajouter').ecoute.click();
  assert.equal(codes(boite).length, 1);
  assert.ok(bouton(a, 'Ajouter au panier'));
  assert.ok(bouton(b, 'Dans le panier'));
});
