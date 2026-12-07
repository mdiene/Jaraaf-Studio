import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { equipe } from '../web/equipe.mjs';
import { installer } from '../web/zoom.mjs';
import { AGENTS } from '../web/graphe.mjs';

const lire = f => JSON.parse(readFileSync(new URL(`../fixtures/${f}.json`, import.meta.url), 'utf8'));
const etat = lire('depot-equipe');
const champ = (a, nom) => a.champs.find(([k]) => k === nom)[1];

test('état de chaque agent conforme à la fixture', () => {
  assert.deepEqual(equipe(etat).map(a => [a.nom, a.etat]), [
    ['Defarkat', 'actif'], ['Jéemkat', 'en attente'], ['Saytukat', 'repos'], ['Denckat', 'repos'],
    ['Bindkat', 'repos'], ['Aar', 'absent'], ['designer (à nommer)', 'repos']]);
});

test('champs lus, ou n/d', () => {
  const [dev, testeur] = equipe(etat);
  assert.equal(champ(dev, 'fonction'), "code l'interface");
  assert.equal(champ(dev, 'skills'), 'tdd-workflow, frontend-patterns');
  assert.equal(champ(dev, 'périmètre'), 'web/**');
  assert.equal(champ(dev, 'travail en cours'), 'gamma-lot-1 (active)');
  assert.equal(champ(testeur, 'fonction'), 'n/d');
});

test('sans champ agent ni equipe : agents déclarés, état inconnu', () => {
  for (const e of [lire('depot-alpha'), null, { branches: 'x', equipe: [null] }]) {
    const agents = equipe(e);
    assert.deepEqual(agents.map(a => a.nom), AGENTS);
    assert.ok(agents.every(a => a.etat === 'état inconnu' && champ(a, 'travail en cours') === 'n/d'));
  }
});

test('gestes : HANDOFF par la liste fermée ; pause et contexte sans exécution', () => {
  const [dev, , libre] = equipe(etat);
  const geste = (a, debut) => a.gestes.find(g => g.libelle.startsWith(debut));
  assert.equal(geste(dev, 'Voir son HANDOFF').resultat.ligne,
    "Get-ChildItem -LiteralPath '.scratch/worktrees/gamma-lot-1/.claude/HANDOFF-gamma-lot-1.md' -File | Get-Content");
  const fusionne = equipe({ projet: { nom: 'p' }, branches: [{ lot: 'l-1', statut_lot: 'merged', agent: 'developpeur' }] });
  assert.match(geste(fusionne[0], 'Voir son HANDOFF').resultat.ligne, /'\.xamxam\/passations\/HANDOFF-l-1\.md'/);
  assert.equal(champ(equipe({ equipe: [{ id: 'developpeur', skills: [] }] })[0], 'skills'), 'n/d');
  assert.equal(geste(libre, 'Voir son HANDOFF').motif, 'aucun lot relevé');
  for (const nom of ['Pause', 'Envoyer au contexte']) assert.ok(geste(dev, nom).motif && !geste(dev, nom).resultat);
  const piege = equipe({ projet: { nom: 'p' }, branches: [{ lot: "x'; rm", agent: 'developpeur' }] });
  assert.ok(geste(piege[0], 'Voir son HANDOFF').resultat.erreur);
});

// Faux DOM : juste ce que zoom.mjs touche.
function faux() {
  const ecouteurs = {};
  const element = tag => {
    const e = {
      tag, enfants: [], textContent: '', style: { setProperty() {} }, ecouteurs: {},
      classList: { add() {}, remove() {}, toggle() {} },
      setAttribute: (k, v) => { e[k] = v; },
      append: (...n) => e.enfants.push(...n),
      replaceChildren: (...n) => { e.enfants = n; },
      addEventListener: (t, f) => { e.ecouteurs[t] = f; },
      focus: () => doc.surFocus?.(e),
    };
    return e;
  };
  const doc = {
    createElement: element, body: element('body'),
    defaultView: { scrollX: 0, scrollY: 0, addEventListener() {} },
    addEventListener: (t, f) => { ecouteurs[t] = f; },
  };
  const graphe = element('svg');
  graphe.getBoundingClientRect = () => ({ left: 0, top: 0, width: 960, height: 530 });
  graphe.querySelector = () => null;
  const zoom = installer(doc);
  const [, liste, inspecteur] = doc.body.enfants[0].enfants;
  zoom.rafraichir(graphe, etat);
  zoom.ouvrir('a');
  const texte = n => [n.textContent, ...n.enfants.map(texte)].join(' ');
  return { zoom, liste, inspecteur, graphe, ecouteurs, texte, doc, fenetre: doc.body.enfants[0] };
}

test('carte -> inspecteur ; second clic et Échap le ferment avant la fenêtre', () => {
  const { liste, inspecteur, ecouteurs, texte, fenetre } = faux();
  assert.equal(inspecteur.hidden, true);
  assert.match(texte(liste.enfants[0]), /Defarkat.*actif.*gamma-lot-1/);
  liste.enfants[0].ecouteurs.click();
  assert.equal(inspecteur.hidden, false);
  assert.match(texte(inspecteur), /Defarkat.*Pause.*Voir son HANDOFF : gamma-lot-1/);
  liste.enfants[0].ecouteurs.click();
  assert.equal(inspecteur.hidden, true);
  liste.enfants[0].ecouteurs.click();
  ecouteurs.keydown({ key: 'Escape' });
  assert.equal(inspecteur.hidden, true);
  assert.equal(fenetre['aria-hidden'], 'false');
  ecouteurs.keydown({ key: 'Escape' });
  assert.equal(fenetre['aria-hidden'], 'true');
});

test('relecture : sélection gardée, cartes refaites seulement si elles changent', () => {
  const { zoom, liste, inspecteur, graphe } = faux();
  liste.enfants[0].ecouteurs.click();
  const carte = liste.enfants[0];
  zoom.rafraichir(graphe, structuredClone(etat));
  assert.equal(liste.enfants[0], carte);
  assert.equal(inspecteur.hidden, false);
  const autre = structuredClone(etat);
  autre.branches[0].statut_lot = 'paused';
  zoom.rafraichir(graphe, autre);
  assert.notEqual(liste.enfants[0], carte);
  assert.equal(inspecteur.hidden, false);
});

test('branche sans nom de lot : aucune ligne HANDOFF', () => {
  const [dev] = equipe({ branches: [{ agent: 'developpeur', statut_lot: 'active' }] });
  assert.equal(dev.gestes.find(g => g.libelle.startsWith('Voir son HANDOFF')).motif, 'aucun lot relevé');
});

test('carte changée à la relecture : le focus reste sur le bouton équivalent', () => {
  const { zoom, liste, inspecteur, graphe, doc } = faux();
  liste.enfants[0].ecouteurs.click();
  const fermer = () => inspecteur.enfants[0];
  doc.activeElement = fermer();
  const avant = fermer();
  let focalise = null;
  const autre = structuredClone(etat);
  autre.branches[0].statut_lot = 'paused';
  doc.surFocus = e => { focalise = e; };
  zoom.rafraichir(graphe, autre);
  assert.notEqual(fermer(), avant);
  assert.equal(focalise, fermer());
});

test('equipe : aucune requête, aucun balisage', () => {
  const code = readFileSync(new URL('../web/equipe.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(code, /innerHTML|insertAdjacentHTML|\bfetch\b|XMLHttpRequest|sendBeacon|WebSocket|localStorage/);
});
