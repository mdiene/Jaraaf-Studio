import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { commande, panier, choixDe } from '../web/actions/actions.mjs';
import { arbitrer } from '../web/arbitrages.mjs';

const J = { id: 'T-1', classe: 'J', question: 'q1 ?', options: [{ code: 'A', texte: 'a' }, { code: 'B', texte: 'b' }], defaut: 'A', valeur_a_donner: false };
const C = { ...J, id: 'T-2', classe: 'C', question: '<b>q2</b>' };
const V = { ...J, id: 'T-3', valeur_a_donner: true };
const S = { ...J, id: 'T-4', options: [] };
const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('panier de deux projets : deux lignes exactes', () => {
  assert.deepEqual(panier([
    { projet: 'alpha', ticket: J, choix: 'B' },
    { projet: 'beta', ticket: V, choix: 'A', valeur: 'D-12' },
    { projet: 'alpha', ticket: C, choix: 'DÉFAUT', oui: 'OUI' },
  ]), [
    { projet: 'alpha', ligne: 'jaraaf.ps1 repondre -Projet alpha -Source samm -Reponse "T-1 : B ; T-2 : DÉFAUT"' },
    { projet: 'beta', ligne: 'jaraaf.ps1 repondre -Projet beta -Source samm -Reponse "T-3 : A D-12"' },
  ]);
  assert.deepEqual(panier([]), []);
});

test('même ticket deux fois : la dernière réponse', () => {
  const [p] = panier([{ projet: 'alpha', ticket: J, choix: 'A' }, { projet: 'alpha', ticket: J, choix: 'B' }]);
  assert.match(p.ligne, /-Reponse "T-1 : B"$/);
});

test('option hors ticket, C sans OUI, valeur piégée : le panier entier est refusé', () => {
  const avec = e => () => panier([{ projet: 'alpha', ticket: J, choix: 'A' }, { projet: 'alpha', ...e }]);
  assert.throws(avec({ ticket: V, choix: 'Z', valeur: 'D-1' }), /option/);
  assert.throws(avec({ ticket: J, choix: 'OUI' }), /option/);
  for (const oui of [undefined, 'oui', 'OUI ']) assert.throws(avec({ ticket: C, choix: 'A', oui }), /OUI/);
  for (const valeur of ['a"b', 'a;b', 'a$b', 'a\nb', 'a`b', '', undefined]) assert.throws(avec({ ticket: V, choix: 'A', valeur }), /valeur/, String(valeur));
});

test('ticket sans options : OUI, NON, DÉFAUT ; options illisibles : DÉFAUT seul', () => {
  assert.deepEqual(choixDe(S).map(o => o.code), ['OUI', 'NON', 'DÉFAUT']);
  assert.deepEqual(choixDe(J).map(o => o.code), ['A', 'B', 'DÉFAUT']);
  assert.deepEqual(choixDe({ ...J, options: undefined }).map(o => o.code), ['DÉFAUT']);
  assert.equal(commande('repondre', { projet: 'alpha', ticket: S, choix: 'NON' }), 'jaraaf.ps1 repondre -Projet alpha -Source samm -Reponse "T-4 : NON"');
});

// ponytail: faux DOM minimal ; rendu réel vérifié dans le navigateur.
const noeud = tag => {
  const n = { tag, textContent: '', className: '', value: '', hidden: true, enfants: [], attributs: {}, ecoute: {},
    classList: { add() {}, remove() {} },
    append(...e) { n.enfants.push(...e); }, replaceChildren(...e) { n.enfants = e; },
    setAttribute(k, v) { n.attributs[k] = v; }, addEventListener(k, f) { n.ecoute[k] = f; } };
  return n;
};
const doc = { createElement: noeud };
const tous = n => [n, ...n.enfants.flatMap(tous)];
const textes = n => tous(n).map(x => x.textContent);
const bouton = (n, debut) => tous(n).find(x => x.tag === 'button' && x.textContent.startsWith(debut));
const article = (boite, id) => tous(boite).find(x => x.tag === 'article' && textes(x).some(t => t.startsWith(id)));
const champ = (n, libelle) => tous(n).find(x => x.tag === 'label' && x.textContent.startsWith(libelle))?.enfants[0];
const codes = boite => tous(boite).filter(x => x.tag === 'code').map(x => x.textContent);
const etat = tickets => ({ portee: 'depot', projet: { nom: 'alpha' }, tickets });

test('interface : options, valeur signalée, OUI exigé, panier, saisie gardée', () => {
  const boite = noeud('section');
  arbitrer(doc, boite, etat([J, C, V]));
  assert.equal(boite.hidden, false);
  assert.deepEqual(tous(article(boite, 'T-1')).filter(x => x.className === 'choix').map(x => x.textContent), ['A : a', 'B : b', 'DÉFAUT : A']);
  assert.ok(textes(article(boite, 'T-3')).includes('valeur à donner'));
  assert.ok(champ(article(boite, 'T-2'), 'Ticket C'));
  assert.equal(champ(article(boite, 'T-1'), 'Ticket C'), undefined);
  assert.ok(textes(boite).includes('<b>q2</b>'));

  const c = article(boite, 'T-2');
  bouton(c, 'B :').ecoute.click();
  bouton(c, 'Ajouter').ecoute.click();
  assert.ok(textes(c).includes('Refusé : ticket C : taper OUI'));
  assert.deepEqual(codes(boite), []);
  const oui = champ(c, 'Ticket C');
  oui.value = 'OUI';
  oui.ecoute.input();
  bouton(c, 'Ajouter').ecoute.click();
  assert.deepEqual(codes(boite), ['jaraaf.ps1 repondre -Projet alpha -Source samm -Reponse "T-2 : B"']);
  assert.ok(textes(boite).includes('Panier (1)'));

  arbitrer(doc, boite, etat([J, C, V])); // relecture sans changement
  assert.equal(article(boite, 'T-2'), c);

  bouton(c, 'A :').ecoute.click(); // saisie modifiée : sort du panier
  assert.deepEqual(codes(boite), []);
  bouton(c, 'Ajouter').ecoute.click();

  arbitrer(doc, boite, etat([J, V])); // ticket disparu
  assert.deepEqual(codes(boite), []);
  assert.ok(textes(boite).some(t => t.includes('T-2') && t.includes('retiré du panier')));
});

test('ticket modifié : retiré du panier ; plus de ticket : boîte masquée', () => {
  const boite = noeud('section');
  arbitrer(doc, boite, etat([J]));
  bouton(boite, 'A :').ecoute.click();
  bouton(boite, 'Ajouter').ecoute.click();
  assert.equal(codes(boite).length, 1);
  arbitrer(doc, boite, etat([{ ...J, question: 'autre ?' }]));
  assert.deepEqual(codes(boite), []);
  const vide = noeud('section');
  arbitrer(doc, vide, etat([]));
  assert.equal(vide.hidden, true);
});

test('module : textContent seulement, aucune requête ni stockage ; page branchée', () => {
  assert.doesNotMatch(lire('web/arbitrages.mjs'), /innerHTML|outerHTML|insertAdjacentHTML|\bfetch\b|XMLHttpRequest|sendBeacon|WebSocket|localStorage/);
  assert.match(lire('web/index.html'), /id="arbitrages"/);
  assert.match(lire('web/arbitrages.css'), /prefers-reduced-motion/);
});
