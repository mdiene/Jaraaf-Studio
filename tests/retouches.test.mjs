import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { brancher } from '../web/panneaux.mjs';
import { arbitrer } from '../web/arbitrages.mjs';

const lireEtat = () => JSON.parse(readFileSync(new URL('../fixtures/depot-ticket-c.json', import.meta.url), 'utf8'));
const REFUS = 'Copie refusée : sélectionner la ligne';

// Faux DOM : juste ce que panneaux.mjs et arbitrages.mjs touchent ; aucun navigator.clipboard.
function faux() {
  const element = tag => {
    const e = {
      tag, enfants: [], textContent: '', style: {}, ecouteurs: {}, offsetWidth: 0,
      classList: { add() {}, remove() {}, toggle() {} },
      setAttribute() {},
      getAttribute: () => null,
      append: (...n) => e.enfants.push(...n),
      replaceChildren: (...n) => { e.enfants = n; },
      addEventListener: (t, f) => { e.ecouteurs[t] = f; },
      querySelector: () => ({ getBoundingClientRect: () => ({ left: 0, bottom: 0 }), getAttribute: () => '' }),
      querySelectorAll: () => [],
      insertBefore() {},
    };
    return e;
  };
  const doc = {
    createElement: element, createElementNS: (_, tag) => element(tag), body: element('body'),
    defaultView: { scrollX: 0, scrollY: 0, navigator: {}, getComputedStyle: () => ({ paddingRight: '0' }) },
    addEventListener() {},
  };
  return { doc, element };
}

const tous = n => [n, ...n.enfants.flatMap(tous)];
const parTexte = (n, debut) => tous(n).find(x => x.textContent.startsWith(debut));
const ligne = n => tous(n).find(x => x.tag === 'code')?.textContent;
const cliquer = async b => { b.ecouteurs.click(); await new Promise(setImmediate); };

function menu() {
  const { doc, element } = faux();
  const zones = { menu: element('div'), inspecteur: element('div'), console: element('div') };
  const panneaux = brancher(doc, zones, () => {});
  let graphe;
  const relire = etat => panneaux.rafraichir(etat, graphe = element('svg'));
  const choisir = id => graphe.ecouteurs.click({ target: { closest: s => s === '.noeud' ? { getAttribute: () => id } : null } });
  relire(lireEtat());
  return { zones, relire, choisir };
}

// Ticket J : réponse A, ligne préparée.
async function repondu() {
  const m = menu();
  m.choisir('j');
  const tiroir = tous(m.zones.menu).find(x => x.tag === 'details' && parTexte(x, 'Répondre : T-20261207-1000'));
  await cliquer(parTexte(tiroir, 'A : '));
  await cliquer(parTexte(tiroir, 'Préparer la ligne'));
  assert.match(ligne(m.zones.console), /T-20261207-1000/);
  return { ...m, tiroir };
}

test('menu : Copier sans presse-papiers affiche le refus', async () => {
  const m = menu();
  m.choisir('j');
  await cliquer(parTexte(m.zones.menu, 'Passe de Jaraaf'));
  const copier = parTexte(m.zones.console, 'Copier');
  await cliquer(copier);
  assert.equal(copier.textContent, REFUS);
});

test('panier : Copier sans presse-papiers affiche le refus', async () => {
  const { doc, element } = faux();
  const boite = element('div');
  arbitrer(doc, boite, lireEtat());
  const fiche = tous(boite).find(x => x.tag === 'article' && parTexte(x, 'T-20261207-1000'));
  await cliquer(parTexte(fiche, 'A : '));
  await cliquer(parTexte(fiche, 'Ajouter au panier'));
  const copier = parTexte(boite, 'Copier');
  await cliquer(copier);
  assert.equal(copier.textContent, REFUS);
});

test('ligne préparée : effacée quand le choix change', async () => {
  const m = await repondu();
  await cliquer(parTexte(m.tiroir, 'B : '));
  assert.equal(ligne(m.zones.console), undefined);
});

test('ligne préparée : effacée quand un autre nœud est choisi', async () => {
  const m = await repondu();
  m.choisir('x');
  assert.equal(ligne(m.zones.console), undefined);
});

test('ligne préparée : effacée quand son ticket est clos', async () => {
  const m = await repondu();
  const etat = lireEtat();
  etat.tickets = etat.tickets.filter(t => t.id !== 'T-20261207-1000-projet-alpha');
  m.relire(etat);
  assert.equal(ligne(m.zones.console), undefined);
});

test('ligne préparée : gardée à la relecture, même si une autre entrée du menu change', async () => {
  const m = await repondu();
  const avant = ligne(m.zones.console);
  m.relire(lireEtat());
  const etat = lireEtat();
  etat.tickets = etat.tickets.filter(t => t.id !== 'T-20261207-1002-projet-alpha');
  m.relire(etat);
  assert.equal(ligne(m.zones.console), avant);
});
