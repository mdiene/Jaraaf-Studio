import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ETATS, grouper, filtrer, aTraiter } from '../web/plan.mjs';
import { installerPlan } from '../web/plan-vue.mjs';

const lire = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const etat = JSON.parse(lire('fixtures/depot-plan.json'));
const { plan, ...sansPlan } = etat;
const ids = l => l.map(p => p.id);

test('14 paquets : lots, pourcentages et paquets par état écrits d’avance', () => {
  const m = grouper(etat);
  assert.equal(m.releve, true);
  assert.equal(m.paquets.length, 14);
  assert.equal(m.total, 37); // lots à venir compris
  assert.deepEqual(m.lots, { fait: [14, 37], en_cours: [3, 8], relecture_perimee: [2, 5], bloque: [2, 5], a_venir: [16, 43] });
  assert.deepEqual(m.parEtat, { bloque: 2, en_cours: 6, a_venir: 3, fait: 3 });
  assert.equal(m.urgences, 3);
  const pct = Object.fromEntries(m.paquets.map(p => [p.id, p.pct]));
  assert.deepEqual([pct.P01, pct.P02, pct.P03, pct.P04, pct.P06, pct.P09, pct.P13], [66, 25, 0, 100, 33, 75, 66]);
});

test('package : celui du paquet, sinon « Général »', () => {
  const p = Object.fromEntries(grouper(etat).paquets.map(x => [x.id, x.package]));
  assert.equal(p.P01, 'interface');
  assert.equal(p.P08, 'Général');
});

test('tri : mis en avant, urgents (bloqués d’abord), en cours, puis priorité', () => {
  assert.deepEqual(ids(grouper(etat).paquets),
    ['P09', 'P02', 'P03', 'P10', 'P01', 'P06', 'P13', 'P14', 'P04', 'P05', 'P07', 'P08', 'P11', 'P12']);
});

test('urgence : drapeau ou classe C, jamais sur un travail fini', () => {
  const p = Object.fromEntries(grouper(etat).paquets.map(x => [x.id, x]));
  assert.equal(p.P02.urgent, true); // lot de classe C
  assert.equal(p.P04.urgent, false); // fini, malgré urgent: true
  assert.equal(p.P02.lots[1].urgent, true);
  assert.equal(p.P02.lots[1].agent, 'developpeur');
});

test('sans bloc plan : branches et tickets groupés par package, « Général » sinon', () => {
  const m = grouper(sansPlan);
  assert.equal(m.releve, false);
  assert.deepEqual(m.paquets.map(p => [p.titre, p.etat, p.urgent, p.lots.map(l => `${l.nom}:${l.etat}`)]), [
    ['déclarations', 'bloque', true, ['zeta-declarations-2:bloque']],
    ['paie et conformité', 'bloque', true, ['zeta-calcul-1:bloque']],
    ['interface', 'en_cours', false, ['zeta-badge-3:en_cours']],
    ['sécurité et base', 'en_cours', false, ['zeta-securite-2:relecture_perimee']],
    ['Général', 'fait', false, ['zeta-aide-1:fait']],
  ]);
  assert.equal(m.lots.fait[1], 20);
  const sansPackage = { ...sansPlan, branches: sansPlan.branches.map(({ package: _, ...b }) => b), tickets: [] };
  assert.deepEqual(grouper(sansPackage).paquets.map(p => [p.titre, p.lots.length]), [['Général', 4]]);
});

test('sans plan : coupe-circuit bloque ; un ticket J sans lot ouvert reste à venir', () => {
  const t = (lot, question, classe = 'J') => ({ id: question, classe, lot, question });
  const m = grouper({ branches: [{ lot: 'a', statut_lot: 'active', etapes: [] }], tickets: [t('a', 'coupe-circuit ?'), t('b', 'autre ?')] });
  assert.deepEqual(m.paquets[0].lots.map(l => l.etat), ['bloque', 'a_venir']);
});

test('filtres et « À traiter en premier »', () => {
  const { paquets } = grouper(etat);
  assert.equal(filtrer(paquets, 'tout').length, 14);
  assert.deepEqual(ids(filtrer(paquets, 'urgences')), ['P02', 'P03', 'P10']);
  assert.deepEqual(ids(filtrer(paquets, 'bloque')), ['P02', 'P03']);
  assert.deepEqual(ids(filtrer(paquets, 'fait')), ['P04', 'P07', 'P11']);
  assert.deepEqual(ids(aTraiter(paquets)), ['P02', 'P03', 'P10']);
});

test('données mal formées : jamais d’exception, état inconnu = à venir', () => {
  const m = grouper({ plan: { paquets: [null, { id: {}, titre: 7, priorite: [], lots: [null, { etat: 'constructor' }] }, { lots: 'x' }] } });
  assert.deepEqual(m.paquets.map(p => [p.titre, p.etat, p.pct]), [['n/d', 'a_venir', 0], ['n/d', 'a_venir', 0]]);
  assert.equal(grouper({}).total, 0);
});

const noeud = () => ({
  enfants: [], textContent: '', className: '', hidden: false, attributs: {}, style: {},
  append(...n) { this.enfants.push(...n); },
  replaceChildren(...n) { this.enfants = n; },
  setAttribute(k, v) { this.attributs[k] = v; },
  after(n) { this.suivant = n; },
});
const doc = { createElement: noeud };
const tous = n => [n, ...n.enfants.flatMap(tous)];
const textes = n => tous(n).map(x => x.textContent).filter(Boolean);
const monter = () => { const ancre = noeud(); const rendre = installerPlan(doc, ancre); return { rendre, vue: ancre.suivant }; };
const cases = vue => tous(vue).filter(n => /^case( |$)/.test(n.className));

test('damier : chaque case dit et porte l’état de son lot', () => {
  const { rendre, vue } = monter();
  rendre(etat);
  const lots = grouper(etat).paquets.flatMap(p => p.lots);
  assert.equal(cases(vue).length, 37);
  cases(vue).forEach((c, i) => {
    assert.equal(c.attributs['data-etat'], lots[i].etat);
    assert.equal(c.attributs['aria-label'], `${lots[i].nom} : ${ETATS[lots[i].etat]}${lots[i].urgent ? ', urgent' : ''}`);
    assert.equal(c.className, lots[i].urgent ? 'case urgent' : 'case');
  });
  assert.ok(!textes(vue).includes('plan non relevé'));
});

test('chaque état de lot a sa couleur', () => {
  const css = lire('web/plan.css');
  for (const [e, jeton] of [['fait', '--pass'], ['en_cours', '--actif'], ['relecture_perimee', '--attente'], ['bloque', '--blocage'], ['a_venir', '--a-venir']]) {
    assert.match(css, new RegExp(`\\[data-etat="${e}"\\][^{]*\\{[^}]*var\\(${jeton}\\)`), e);
  }
});

test('filtre : gardé d’une lecture à l’autre ; rien de redessiné si rien ne change', () => {
  const { rendre, vue } = monter();
  rendre(etat);
  const bouton = nom => tous(vue).find(n => n.textContent.startsWith(`${nom} (`) && n.onclick);
  bouton('bloqué').onclick();
  assert.equal(cases(vue).length, 7);
  const avant = vue.enfants;
  rendre(structuredClone(etat));
  assert.equal(vue.enfants, avant);
  rendre({ ...etat, plan: { paquets: etat.plan.paquets.slice(0, 2) } });
  assert.equal(cases(vue).length, 4); // P02 seul reste filtré
  assert.equal(bouton('bloqué').attributs['aria-pressed'], 'true');
});

test('vue : mention sans plan, texte hostile tel quel, amont et sans lot', () => {
  const { rendre, vue } = monter();
  rendre(sansPlan);
  assert.ok(textes(vue).includes('plan non relevé'));
  rendre({ ...etat, plan: { paquets: [{ id: 'x', titre: '<img src=x onerror=alert(1)>', lots: [] }] } });
  assert.ok(textes(vue).includes('<img src=x onerror=alert(1)>'));
  rendre({ ...sansPlan, branches: [], tickets: [] });
  assert.ok(textes(vue).includes('Aucun paquet'));
  rendre({ portee: 'amont', projets: [] });
  assert.equal(vue.hidden, true);
  rendre(null);
  assert.equal(vue.hidden, true);
});
