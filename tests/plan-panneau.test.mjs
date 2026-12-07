import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { installerPlan } from '../web/plan-vue.mjs';

const lire = f => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const etat = lire('fixtures/depot-plan.json');
const table = lire('web/actions/autorisations.json');

const noeud = tag => ({
  tag, enfants: [], textContent: '', className: '', hidden: false, attributs: {}, style: {}, focus() { this.focalise = true; },
  append(...n) { this.enfants.push(...n); },
  replaceChildren(...n) { this.enfants = n; },
  setAttribute(k, v) { this.attributs[k] = v; },
  after(n) { this.suivant = n; },
});
const tous = n => [n, ...n.enfants.flatMap(tous)];
const textes = n => tous(n).map(x => x.textContent).filter(Boolean);
const attendre = () => new Promise(r => setImmediate(r));

async function monter(e = etat, charger = async () => table, doc = {}) {
  const ancre = noeud();
  const rendre = installerPlan({ createElement: noeud, ...doc }, ancre, charger);
  rendre(e);
  const vue = ancre.suivant;
  const panneau = () => tous(vue).find(n => n.id === 'plan-panneau');
  const bouton = nom => tous(vue).find(n => n.onclick && n.textContent === nom);
  const ouvrir = async titre => {
    const li = tous(vue).find(n => n.onclick && n.enfants.some(c => tous(c).some(x => x.className === 'titre' && x.textContent === titre)));
    li.onclick();
    await attendre();
  };
  return { rendre, vue, panneau, bouton, ouvrir };
}

test('panneau : état, %, lots et agents, blocage, tickets ; depuis les trois modes', async () => {
  for (const mode of ['Damier', 'Paquets', 'Carte']) {
    const { panneau, bouton, ouvrir } = await monter();
    assert.equal(panneau().hidden, true);
    bouton(mode).onclick();
    await ouvrir('Trois écarts de calcul');
    assert.equal(panneau().hidden, false, mode);
    const t = textes(panneau());
    for (const attendu of ['Trois écarts de calcul', 'bloqué · 0 %', 'zeta-calcul-1 : bloqué', 'zeta-calcul-2 : à venir',
      'zeta-calcul-1 : ticket C T-20261207-1100-projet-zeta', 'T-20261207-1100-projet-zeta (classe C) : Quel arrondi retenir ?']) {
      assert.ok(t.includes(attendu), `${mode} : ${attendu}`);
    }
  }
});

test('agent, échec de la porte et preuves lues dans la branche', async () => {
  const e = structuredClone(etat);
  e.branches[0].etapes[3].cases = [{ texte: 'porte', fait: false, preuve: '.scratch/reports/gate-x.json' }];
  const { panneau, ouvrir } = await monter(e);
  await ouvrir('Déclarations');
  const t = textes(panneau());
  assert.ok(t.includes('zeta-declarations-2 : bloqué · agent developpeur'));
  assert.ok(t.includes('zeta-declarations-2 : étape 3 en échec'));
  assert.ok(t.includes('.scratch/reports/gate-x.json'));
});

test('actions : lignes à copier avec leur niveau ; remarque saisie ; refus dit', async () => {
  const { panneau, bouton, ouvrir } = await monter({ ...etat, trousse: { kit: '0.23' } });
  await ouvrir('Trois écarts de calcul');
  bouton('Mettre en avant').onclick();
  assert.ok(textes(panneau()).includes('jaraaf.ps1 idee -Projet projet-zeta -Texte "Prioriser P03 : Trois écarts de calcul"'));
  assert.ok(textes(panneau()).includes(table.niveaux.terminal.libelle));
  bouton('Remarque à Bëkk-néeg').onclick();
  assert.ok(textes(panneau()).some(t => t.startsWith('Refusé :')));
  const champ = tous(panneau()).find(n => n.tag === 'input');
  champ.value = 'à revoir';
  champ.oninput();
  bouton('Remarque à Bëkk-néeg').onclick();
  assert.ok(textes(panneau()).some(t => t.endsWith('-Texte "Remarque sur P03 : à revoir"')));
  bouton('Voir les tickets').onclick();
  assert.ok(textes(panneau()).includes('jaraaf.ps1 chercher -Projet projet-zeta -Mots "Trois écarts de calcul"'));
});

test('déjà en avant : retirer ; plan non relevé : pas de mise en avant ; table illisible : dite', async () => {
  const a = await monter();
  await a.ouvrir('File des travaux');
  assert.ok(a.bouton('Retirer de l’avant'));
  assert.ok(!textes(a.panneau()).some(t => t.startsWith('Arbitrer')));
  const { plan, ...sansPlan } = etat;
  const b = await monter(sansPlan);
  await b.ouvrir('interface');
  assert.equal(b.bouton('Mettre en avant'), undefined);
  assert.ok(textes(b.panneau()).includes('Plan non relevé : pas d’entrée de file à mettre en avant.'));
  const c = await monter(etat, async () => { throw new Error('HTTP 404'); });
  await c.ouvrir('Déclarations');
  c.bouton('Voir les tickets').onclick();
  assert.ok(textes(c.panneau()).includes('Refusé : table des autorisations illisible'));
});

test('Arbitrer mène à la fiche du ticket ; Localiser choisit le nœud', async () => {
  const vus = [];
  const fiche = { querySelector: s => s === 'h3' ? { textContent: 'T-20261207-1100-projet-zeta (C)' } : { focus: () => vus.push('focus') }, scrollIntoView: () => vus.push('fiche') };
  const graphe = id => ({ getAttribute: () => 'false', scrollIntoView: () => {}, dispatchEvent: () => vus.push(`noeud ${id}`) });
  const { panneau, bouton, ouvrir } = await monter(etat, async () => table, {
    querySelectorAll: () => [fiche],
    querySelector: s => graphe(/data-id="(\w+)"/.exec(s)[1]),
    defaultView: { MouseEvent: class {} },
  });
  await ouvrir('Trois écarts de calcul');
  bouton('Arbitrer T-20261207-1100-projet-zeta').onclick();
  assert.deepEqual(vus.splice(0), ['fiche', 'focus']);
  assert.equal(panneau().hidden, true);
  for (const [titre, id] of [['Trois écarts de calcul', 'm'], ['Déclarations', 'g'], ['Badge QR', 's']]) {
    await ouvrir(titre);
    bouton('Localiser dans le graphe').onclick();
    assert.deepEqual(vus.splice(0), [`noeud ${id}`], titre);
  }
});

test('Échap ferme ; la relecture met à jour ou ferme ; texte hostile tel quel', async () => {
  const { rendre, panneau, ouvrir } = await monter();
  await ouvrir('Badge QR');
  panneau().onkeydown({ key: 'Escape', stopPropagation() {} });
  assert.equal(panneau().hidden, true);
  await ouvrir('Badge QR');
  const hostile = '<img src=x onerror=alert(1)>';
  const e = structuredClone(etat);
  e.plan.paquets[0].lots.push({ nom: hostile, etat: 'a_venir' });
  rendre(e);
  assert.ok(textes(panneau()).includes(`${hostile} : à venir`));
  e.plan.paquets.shift();
  rendre(structuredClone(e));
  assert.equal(panneau().hidden, true);
});
