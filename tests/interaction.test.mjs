import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { basculer, lies, fiche, preparer } from '../web/interaction.mjs';
import { commande, menu } from '../web/actions/actions.mjs';

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const etat = JSON.parse(lire('fixtures/depot-ticket-c.json'));

test('basculer : un second clic annule', () => {
  assert.equal(basculer({ noeud: 'j' }, { noeud: 'j' }), null);
  assert.deepEqual(basculer({ noeud: 'j' }, { noeud: 'm' }), { noeud: 'm' });
  assert.deepEqual(basculer(null, { flux: 'j|x' }), { flux: 'j|x' });
});

test('focus : le nœud, ses liaisons et ses voisins', () => {
  const x = lies({ noeud: 'x' });
  assert.deepEqual([...x.aretes].sort(), ['gw|x', 'j|x', 's|x']);
  assert.deepEqual([...x.noeuds].sort(), ['gw', 'j', 's', 'x']);
  const f = lies({ flux: 'm|j' });
  assert.deepEqual([[...f.aretes], [...f.noeuds].sort()], [['m|j'], ['j', 'm']]);
  assert.deepEqual([...lies({ noeud: 'a' }).noeuds].sort(), ['a', 's']);
});

test('inspecteur : nom, type, rôle, paramètres, flux et JSON du nœud', () => {
  const m = fiche(etat, { noeud: 'm' });
  assert.equal(m.titre, 'Moussa');
  assert.deepEqual(m.parametres, [['nom', 'Moussa'], ['type', 'acteur'], ['rôle', 'décide les C, pousse'], ['etat', 'blocage'], ['compte', '1 C']]);
  assert.deepEqual(m.flux, ['Jaraaf → Moussa : ticket C (blocage)']);
  assert.deepEqual(JSON.parse(m.json), etat.acteurs[0]);
  assert.deepEqual(m.entrees, menu(etat, 'm'));
  assert.deepEqual(fiche(etat, { noeud: 'gw' }).parametres.slice(1), [['type', 'prévu'], ['rôle', 'marketing (prévu)'], ['etat', 'inconnu']]);
});

test('flux : émetteur, récepteur, contenu, statut, actions du destinataire', () => {
  const f = fiche(etat, { flux: 'm|j' });
  assert.equal(f.titre, 'Jaraaf → Moussa');
  assert.deepEqual(f.parametres, [['émetteur', 'Jaraaf'], ['récepteur', 'Moussa'], ['contenu', 'ticket C'], ['statut', 'blocage']]);
  assert.deepEqual(f.entrees, menu(etat, 'm'));
});

test('sélection disparue, portée amont : rien', () => {
  assert.equal(fiche(etat, { flux: 'm|bk' }), null);
  assert.equal(fiche(etat, { noeud: 'zz' }), null);
  assert.equal(fiche(etat, null), null);
  assert.equal(fiche(JSON.parse(lire('fixtures/amont.json')), { noeud: 'j' }), null);
});

test('menu -> console : la ligne de commande() à l’identique, ou le motif du refus', () => {
  for (const id of ['m', 'j', 'x', 'g', 's', 'sk', 'acc', 'o']) for (const e of menu(etat, id)) {
    const saisie = e.action === 'repondre' ? { choix: e.args.ticket.options[0].code, oui: 'OUI', valeur: 'D-1' } : {};
    assert.deepEqual(preparer(e, saisie), { ligne: commande(e.action, { ...e.args, ...saisie }), ou: e.ou });
  }
  const [repondre] = menu(etat, 'm');
  assert.deepEqual(preparer(repondre, { choix: 'A' }), { erreur: 'ticket C : taper OUI' });
});

test('valeurs lues non textuelles : affichées, jamais d’exception', () => {
  const abime = { ...etat, acteurs: [{ id: 'm', etat: { toString: 1 }, compte: null }], flux: [{ de: 'j', vers: 'm', type: 1, etiquette: { toString: 1 } }] };
  assert.doesNotThrow(() => fiche(abime, { noeud: 'm' }));
  assert.doesNotThrow(() => fiche(abime, { flux: 'm|j' }));
});

test('page : panneaux, textContent seulement, aucune requête, mouvement coupé', () => {
  const code = lire('web/interaction.mjs');
  assert.doesNotMatch(code, /innerHTML|outerHTML|insertAdjacentHTML|\bfetch\b|XMLHttpRequest|sendBeacon|WebSocket|localStorage/);
  for (const id of ['menu', 'inspecteur', 'console']) assert.match(lire('web/index.html'), new RegExp(`id="${id}"`));
  const css = lire('web/style.css');
  assert.match(css, /\.touche \{[^}]*stroke-width: 18/);
  assert.match(css, /\.arete\.survol \{ stroke-width: 4/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{[^}]*animation: none/);
  assert.match(css, /body\.sans-mouvement \* \{ animation: none/);
});
