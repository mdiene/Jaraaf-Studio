import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { filtrer, valeurs, depuisTrace } from '../web/journal.mjs';
import { installerVueLot } from '../web/vue-lot.mjs';
import { changements } from '../web/trace.mjs';

const { journal } = JSON.parse(readFileSync(new URL('./journal-evenements.json', import.meta.url), 'utf8'));
const ids = crit => filtrer(journal, crit).map(e => e.texte);

// Table d'attendus : critère -> textes, du plus récent au plus ancien.
const ATTENDUS = [
  [{}, ['ticket C ouvert', 'porte en échec', '<b>test</b> en échec', 'porte PASS', 'lot ouvert']],
  [{ projet: 'beta' }, ['<b>test</b> en échec']],
  [{ lot: 'delta-vue' }, ['ticket C ouvert', 'porte PASS', 'lot ouvert']],
  [{ agent: 'developpeur' }, ['<b>test</b> en échec', 'lot ouvert']],
  [{ agent: 'n/d' }, ['ticket C ouvert']],
  [{ nature: 'FAIL' }, ['porte en échec', '<b>test</b> en échec']],
  [{ projet: 'alpha', nature: 'FAIL' }, ['porte en échec']],
  [{ projet: 'beta', nature: 'PASS' }, []],
];
for (const [crit, attendu] of ATTENDUS) test(`filtrer ${JSON.stringify(crit)}`, () => assert.deepEqual(ids(crit), attendu));

test('filtrer : un événement sans date passe après les datés', () => {
  const e = [{ texte: 'sans date' }, { date: '2026-12-09T09:00:00Z', texte: 'ancien' }, { date: '2026-12-09T10:00:00Z', texte: 'récent' }];
  assert.deepEqual(filtrer(e).map(x => x.texte), ['récent', 'ancien', 'sans date']);
});

test('valeurs : triées, sans doublon, n/d pour un champ absent', () => {
  assert.deepEqual(valeurs(journal), {
    projet: ['alpha', 'beta'],
    lot: ['delta-echec', 'delta-vue', 'gamma'],
    agent: ['controleur', 'developpeur', 'n/d', 'testeur'],
    nature: ['C', 'FAIL', 'INFO', 'PASS'],
  });
});

test('depuisTrace : nature = étiquette, balisage gardé comme texte', () => {
  const sorties = changements(null, { portee: 'depot', projet: { nom: 'alpha', perime: true }, alertes: [] });
  const evts = depuisTrace(sorties, 'alpha', '2026-12-09T14:00:00Z');
  assert.deepEqual(evts.map(e => [e.projet, e.nature, e.date]), [['alpha', 'FAIL', '2026-12-09T14:00:00Z']]);
  assert.equal(depuisTrace([{ tag: 'INFO', texte: '<b>x</b>' }], 'p', 'd')[0].texte, '<b>x</b>');
});

const el = (tag, texte = '', classe = '', ...enfants) => ({
  tag, enfants, textContent: texte, className: classe, hidden: false, value: '',
  append(...x) { this.enfants.push(...x); }, replaceChildren(...x) { this.enfants = x; }, setAttribute() {}, focus() {},
});
const tous = n => [n, ...n.enfants.flatMap(tous)];
const vueSur = etat => { const v = installerVueLot(el, () => {}, {}); v.rafraichir(etat); v.ouvrir('delta-vue'); return v.noeud; };
const lignes = n => tous(n).filter(x => x.tag === 'li' && / : /.test(x.textContent) && x.textContent.includes('Z ·')).map(x => x.textContent);

test('vue du lot : journal préfiltré sur le lot ; sans bloc journal « non relevé »', () => {
  const base = JSON.parse(readFileSync(new URL('../fixtures/depot-vue-lot.json', import.meta.url), 'utf8'));
  const sans = vueSur(base);
  assert.equal(tous(sans).find(x => x.className === 'vide' && x.textContent === 'journal non relevé').hidden, false);
  const avec = vueSur({ ...base, journal });
  assert.equal(tous(avec).find(x => x.textContent === 'journal non relevé').hidden, true);
  assert.deepEqual(lignes(avec), ['2026-12-09T13:00:00Z · alpha · delta-vue · n/d · C : ticket C ouvert', '2026-12-09T10:00:00Z · alpha · delta-vue · controleur · PASS : porte PASS', '2026-12-09T09:00:00Z · alpha · delta-vue · developpeur · INFO : lot ouvert']);
});
