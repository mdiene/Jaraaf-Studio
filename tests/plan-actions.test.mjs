import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ligne, neutre } from '../web/actions/plan.mjs';

const lire = c => JSON.parse(readFileSync(c, 'utf8').replace(/^\uFEFF/, ''));
const table = lire(new URL('../web/actions/autorisations.json', import.meta.url));
const base = { projet: 'projet-zeta', id: 'P03', titre: 'Trois écarts de calcul', kit: '0.23' };

// [action, arguments, ligne attendue]
const ATTENDUS = [
  ['priorite', base, 'jaraaf.ps1 idee -Projet projet-zeta -Texte "Prioriser P03 : Trois écarts de calcul"'],
  ['priorite', { ...base, enAvant: true }, 'jaraaf.ps1 idee -Projet projet-zeta -Texte "Retirer la priorité de P03 : Trois écarts de calcul"'],
  ['priorite', { ...base, kit: '0.24' }, 'jaraaf.ps1 prioriser -Projet projet-zeta -Item P03 -EnAvant'],
  ['priorite', { ...base, kit: '0.30', enAvant: true }, 'jaraaf.ps1 prioriser -Projet projet-zeta -Item P03 -Retirer'],
  ['priorite', { ...base, kit: '1.0' }, 'jaraaf.ps1 prioriser -Projet projet-zeta -Item P03 -EnAvant'],
  ['priorite', { ...base, titre: 'L’export "annuel" ; $(rm x) `n' }, 'jaraaf.ps1 idee -Projet projet-zeta -Texte "Prioriser P03 : L export annuel (rm x) n"'],
  ['remarque', { ...base, texte: 'Le total « diffère » : à revoir ?' }, 'jaraaf.ps1 idee -Projet projet-zeta -Nature remarque -Texte "Remarque sur P03 : Le total diffère : à revoir ?"'],
  ['chercher', base, 'jaraaf.ps1 chercher -Projet projet-zeta -Mots "Trois écarts de calcul"'],
];

test('table d’attendus : priorité et repli, remarque, recherche', () => {
  for (const [action, args, attendu] of ATTENDUS) assert.equal(ligne(action, args, table).ligne, attendu);
});

test('texte libre : rien qui ferme les guillemets, développe ou lit un .env', () => {
  const sale = 'a"b”c“d„e\'f’g$h`i;j|k&l<m>n\no\u2028p\u202Eq{r}s@t#u\\v .env .ENV';
  assert.match(neutre(sale), /^[\p{Script=Latin}\p{M}\p{N} .,:?!()/+_-]*$/u);
  assert.doesNotMatch(neutre(sale), /\.env/i);
  assert.equal(neutre(null), '');
  assert.equal(neutre('x'.repeat(500)).length, 160);
});

test('refus : projet ou identifiant piégé, remarque ou titre vide, action inconnue, version illisible', () => {
  for (const faux of ['a b', 'a"b', 'a;b', '-a', 'a..b', '', null, 'x.env']) {
    assert.throws(() => ligne('priorite', { ...base, id: faux }, table), /refusé/, String(faux));
    assert.throws(() => ligne('priorite', { ...base, projet: faux }, table), /refusé/, String(faux));
  }
  assert.throws(() => ligne('remarque', { ...base, texte: '"$' }, table), /texte/);
  assert.throws(() => ligne('chercher', { ...base, titre: '' }, table), /texte/);
  for (const a of ['__proto__', 'toString', 'effacer']) assert.throws(() => ligne(a, base, table), /action/);
  for (const kit of ['abc', '', undefined]) assert.match(ligne('priorite', { ...base, kit }, table).ligne, /^jaraaf\.ps1 idee /);
});

test('niveau et libellé viennent de la table ; table incomplète : refus', () => {
  assert.equal(ligne('priorite', { ...base, kit: '0.24' }, table).niveau, 'samm');
  assert.equal(ligne('priorite', base, table).niveau, 'terminal');
  const autre = structuredClone(table);
  autre.niveaux.terminal.libelle = 'libellé témoin';
  assert.equal(ligne('chercher', base, autre).libelle, 'libellé témoin');
  delete autre.plan.chercher;
  assert.throws(() => ligne('chercher', base, autre), /table des autorisations/);
  assert.throws(() => ligne('chercher', base, null), /table des autorisations/);
  const source = readFileSync(new URL('../web/actions/plan.mjs', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /['"](moussa|samm|terminal)['"]|\bfetch\b|\bdocument\b|0\.24/);
});

test('les lignes « terminal » ne tombent sous aucune règle du noyau', () => {
  const regles = lire('C:\\IT-Mozaic\\scratch-kit\\jaraaf\\noyau.json').commandes.map(({ id, re }) => {
    const [, drapeaux = '', corps] = /^(?:\(\?([is]+)\))?(.*)$/s.exec(re);
    return { id, re: new RegExp(corps, drapeaux) };
  });
  for (const [action, args] of ATTENDUS) {
    const r = ligne(action, args, table);
    if (r.niveau !== 'terminal') continue;
    assert.deepEqual(regles.filter(x => x.re.test(r.ligne)).map(x => x.id), [], r.ligne);
  }
});
