import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { erreurs, etapes } from '../web/actions/nouveau-projet.mjs';

const lire = c => JSON.parse(readFileSync(c, 'utf8').replace(/^\uFEFF/, ''));
const table = lire(new URL('../web/actions/autorisations.json', import.meta.url));
const saisie = {
  nom: 'demo-app', dossier: 'C:\\IT-Mozaic\\demo-app', alias: 'demo', criticite: '2',
  cheminsC: 'web/actions/**, db/**', depot: 'compte-essai/demo-app', finalite: 'Suivi des livraisons (essai)',
};

const ATTENDUS = [
  [],
  ["pwsh -File C:\\IT-Mozaic\\scratch-kit\\outils\\nouveau-projet.ps1 -Nom demo-app -Chemin 'C:\\IT-Mozaic\\demo-app' -Criticality 2 -Alias 'demo' -CheminsC 'web/actions/**,db/**' -Finalite 'Suivi des livraisons (essai)'"],
  ["git -C 'C:\\IT-Mozaic\\demo-app' remote add origin https://github.com/compte-essai/demo-app.git"],
  ['samm action demarrer demo-app', '/jaraaf start demo-app', '/bekneeg start demo-app'],
  ['Projet demo-app (C:\\IT-Mozaic\\demo-app). Lis le brief du projet, puis ouvre une fiche par bloc : but, découpage en lots, critères vérifiables, tests à préparer. Envoie chaque fiche à Jaraaf.'],
  ["Set-Location -LiteralPath 'C:\\IT-Mozaic\\demo-app'", 'claude --permission-mode auto',
    'Tu travailles sur demo-app de Moussa Diene. Lot S0, documentation seulement : charge mozaic-dev-method puis scratch-methode ; brief, ADR, données d’essai, REVIEW.md. Aucun code, aucune action en ligne.'],
  ["git -C 'C:\\IT-Mozaic\\demo-app' push -u origin main"],
];
const textes = e => e.blocs.map(b => b.texte);

test('table d’attendus des 7 étapes', () => {
  const e = etapes(saisie, table);
  assert.deepEqual(e.map(x => x.n), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(e.map(textes), ATTENDUS);
  assert.ok(e.every(x => x.titre && x.libelle && x.blocs.every(b => b.ou)));
});

test('champs facultatifs vides : absents de la ligne', () => {
  const [, creer] = etapes({ ...saisie, alias: '', cheminsC: '', finalite: undefined, criticite: 3 }, table);
  assert.equal(creer.blocs[0].texte,
    "pwsh -File C:\\IT-Mozaic\\scratch-kit\\outils\\nouveau-projet.ps1 -Nom demo-app -Chemin 'C:\\IT-Mozaic\\demo-app' -Criticality 3");
});

test('saisie valide : aucune erreur', () => {
  assert.deepEqual(erreurs(saisie), {});
  assert.deepEqual(erreurs({ ...saisie, dossier: 'C:\\IT-Mozaic\\Management et Livraison', finalite: 'Paie : écarts, états' }), {});
});

const PIEGES = ['a"b', "a'b", 'a’b', 'a“b', 'a;b', 'a|b', 'a&b', 'a$b', 'a`b', 'a<b', 'a>b', 'a\nb', '-a', 'a..b', 'a\u0000b', 'a\u2028b'];
test('valeur piégée : erreur sur le champ, aucune étape', () => {
  const cas = {
    nom: [...PIEGES, '', 'Demo', 'a b', 'a'.repeat(41), null, 5],
    dossier: [...PIEGES.map(p => `C:\\IT-Mozaic\\${p}`), '', 'C:\\IT-Mozaic', 'C:\\IT-Mozaic\\', 'C:\\Users\\x', 'D:\\IT-Mozaic\\x',
      'C:\\IT-Mozaic\\..\\Windows', 'C:\\IT-Mozaic\\x\\', 'C:\\IT-Mozaic\\x.', 'C:\\IT-Mozaic\\x ', 'C:/IT-Mozaic/x', 'C:\\IT-Mozaic\\.env'],
    alias: [...PIEGES, 'Demo'],
    criticite: [...PIEGES, '', '0', '4', '2.5', ' 2', null],
    cheminsC: [...PIEGES, '.env', 'a/../b', '/racine', 'a b'],
    depot: [...PIEGES.filter(p => p !== '-a').map(p => `compte/${p}`), '', 'compte', 'a/b/c', 'https://github.com/a/b', '-a/b'],
    finalite: [...PIEGES, 'a{b', 'a@b', 'voir .env', 'x'.repeat(161)],
  };
  for (const [champ, valeurs] of Object.entries(cas)) {
    for (const v of valeurs) {
      const s = { ...saisie, [champ]: v };
      assert.deepEqual(Object.keys(erreurs(s)), [champ], `${champ} = ${JSON.stringify(v)}`);
      assert.throws(() => etapes(s, table), /saisie refusée/);
    }
  }
});

test('étapes 2, 3 et 7 réservées à Moussa ; le niveau vient de la table', () => {
  assert.deepEqual(etapes(saisie, table).map(e => e.niveau), ['aucun', 'moussa', 'moussa', 'samm', 'coller', 'coller', 'moussa']);
  const autre = structuredClone(table);
  autre.niveaux.moussa.libelle = 'libellé témoin';
  autre.etapes.superviser.niveau = 'coller';
  const e = etapes(saisie, autre);
  assert.equal(e[1].libelle, 'libellé témoin');
  assert.equal(e[3].niveau, 'coller');
  const source = readFileSync(new URL('../web/actions/nouveau-projet.mjs', import.meta.url), 'utf8');
  assert.ok(!/['"](moussa|samm|coller)['"]/.test(source) && !/\bfetch\b|\bdocument\b/.test(source));
});

test('table incomplète : erreur', () => {
  for (const casse of [t => delete t.etapes.creer, t => { t.etapes.creer.niveau = 'tout-le-monde'; }, t => { t.etapes.creer.niveau = '__proto__'; }]) {
    const t = structuredClone(table);
    casse(t);
    assert.throws(() => etapes(saisie, t), /table des autorisations/);
  }
  assert.throws(() => etapes(saisie, null), /table des autorisations/);
});

test('alignement sur le noyau de la trousse et la liste fermée de Sàmm', () => {
  const { commandes } = lire('C:\\IT-Mozaic\\scratch-kit\\jaraaf\\noyau.json');
  const regles = commandes.map(({ id, re }) => {
    const [, drapeaux = '', corps] = /^(?:\(\?([is]+)\))?(.*)$/s.exec(re);
    return { id, re: new RegExp(corps, drapeaux) };
  });
  const e = etapes(saisie, table);
  const reservees = e.filter(x => x.blocs.some(b => regles.some(r => r.re.test(b.texte))));
  assert.deepEqual(reservees.map(x => x.n), [2, 3, 7]);
  assert.ok(reservees.every(x => x.niveau === 'moussa'));
  for (const x of e.filter(x => x.niveau === 'samm')) {
    for (const { texte } of x.blocs.filter(b => b.texte.startsWith('samm '))) assert.match(texte, /^samm action (demarrer|arreter|relancer) /);
  }
});
