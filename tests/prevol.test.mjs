// Pré-vol (b21a, mission M-20261209-studio-pre-vol-diagnostic) : table d'attendus écrite d'avance sur les trois fixtures.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { prevol, niveauNatt, niveauRam, niveauGit, installerPrevol, ND, NON_RELEVE } from '../web/prevol.mjs';
import { SEUILS } from '../web/seuils.mjs';
import { controler } from '../web/etat.mjs';

const lire = f => JSON.parse(readFileSync(new URL(`../fixtures/${f}`, import.meta.url), 'utf8'));

// fixture -> [natt, ram, git, global, valeurs affichées]
const ATTENDU = {
  'depot-prevol-vert.json': ['vert', 'vert', 'vert', 'vert', ['12 s', '9,5 Go', 'propre']],
  'depot-prevol-ambre.json': ['ambre', 'vert', 'ambre', 'ambre', ['30 s', '6 Go', 'modifié']],
  'depot-prevol-rouge.json': ['rouge', 'rouge', 'rouge', 'rouge', ['61 s', '5,9 Go', 'conflit']],
};

for (const [f, [natt, ram, git, global, valeurs]] of Object.entries(ATTENDU)) {
  test(`${f} : voyants et global de la table`, () => {
    const e = lire(f);
    assert.equal(controler(e), null);
    const p = prevol(e);
    assert.deepEqual(p.voyants.map(v => [v.id, v.niveau]), [['natt', natt], ['ram', ram], ['git', git]]);
    assert.deepEqual(p.voyants.map(v => v.valeur), valeurs);
    assert.equal(p.global, global);
    assert.notEqual(p.message, NON_RELEVE);
  });
}

test('seuils validés par Moussa, lus dans web/seuils.mjs', () => {
  assert.deepEqual(SEUILS, {
    natt: { ambre_des_s: 30, rouge_au_dela_s: 60 },
    ram: { vert_des_go: 6 },
    git: { propre: 'vert', modifie: 'ambre', conflit: 'rouge' },
  });
  assert.ok(Object.isFrozen(SEUILS) && Object.isFrozen(SEUILS.natt) && Object.isFrozen(SEUILS.git));
});

test('bornes : 30 et 60 s, 6 Go', () => {
  assert.deepEqual([0, 29.9, 30, 60, 60.1].map(v => niveauNatt(v)), ['vert', 'vert', 'ambre', 'ambre', 'rouge']);
  assert.deepEqual([5.99, 6, 64].map(v => niveauRam(v)), ['rouge', 'vert', 'vert']);
  assert.deepEqual(['propre', 'modifie', 'conflit'].map(v => niveauGit(v)), ['vert', 'ambre', 'rouge']);
});

test('valeur illisible : n/d', () => {
  for (const v of [undefined, null, '12', -1, NaN, Infinity, {}, []]) {
    assert.equal(niveauNatt(v), ND);
    assert.equal(niveauRam(v), ND);
  }
  for (const v of [undefined, 'sale', 'propre\u202e', 'toString', '__proto__', 3]) assert.equal(niveauGit(v), ND);
});

test('bloc absent : trois n/d, global ambre, état non relevé', () => {
  const { prevol: _, ...sans } = lire('depot-prevol-vert.json');
  for (const e of [sans, null, { ...sans, prevol: [] }, { ...sans, prevol: 'vert' }]) {
    const p = prevol(e);
    assert.deepEqual(p.voyants.map(v => [v.niveau, v.valeur]), [[ND, ND], [ND, ND], [ND, ND]]);
    assert.equal(p.global, 'ambre');
    assert.equal(p.message, NON_RELEVE);
  }
  assert.equal(NON_RELEVE, 'état de pré-vol non relevé');
});

test('un champ absent : son voyant n/d ; global ambre, sauf voyant rouge', () => {
  const e = lire('depot-prevol-vert.json');
  const p = prevol({ ...e, prevol: { ...e.prevol, git: undefined } });
  assert.deepEqual(p.voyants.map(v => v.niveau), ['vert', 'vert', ND]);
  assert.deepEqual([p.global, p.message], ['ambre', NON_RELEVE]);
  const r = prevol({ ...e, prevol: { natt_s: 90 } });
  assert.deepEqual([r.global, r.message], ['rouge', `Relevé Natt 90 s : au-delà de 60 s ; ${NON_RELEVE}`]);
});

test('une raison en clair par voyant ; le global dit celle du pire', () => {
  assert.deepEqual(prevol(lire('depot-prevol-rouge.json')).voyants.map(v => v.raison),
    ['Relevé Natt 61 s : au-delà de 60 s', 'RAM libre 5,9 Go : sous 6 Go', 'Git : conflit']);
  const a = prevol(lire('depot-prevol-ambre.json'));
  assert.deepEqual(a.voyants.map(v => v.raison), ['Relevé Natt 30 s : entre 30 s et 60 s', 'RAM libre 6 Go : au moins 6 Go', 'Git : modifié']);
  assert.equal(a.message, 'Relevé Natt 30 s : entre 30 s et 60 s ; Git : modifié');
  assert.equal(prevol(lire('depot-prevol-vert.json')).message, 'pré-vol au vert');
  assert.equal(prevol({ prevol: { natt_s: 1, ram_libre_go: 2, git: 'modifie' } }).message, 'RAM libre 2 Go : sous 6 Go');
});

test('seuils passés en paramètre : réellement utilisés', () => {
  const autres = { natt: { ambre_des_s: 5, rouge_au_dela_s: 10 }, ram: { vert_des_go: 16 }, git: { propre: 'ambre' } };
  const p = prevol(lire('depot-prevol-vert.json'), autres);
  assert.deepEqual(p.voyants.map(v => v.niveau), ['rouge', 'rouge', 'ambre']);
  assert.equal(p.message, 'Relevé Natt 12 s : au-delà de 10 s ; RAM libre 9,5 Go : sous 16 Go');
});

test('décimales : tronquées à l\'affichage, pas dans la comparaison', () => {
  const p = prevol({ prevol: { natt_s: 29.96, ram_libre_go: 5.99, git: 'propre' } });
  assert.deepEqual(p.voyants.map(v => [v.niveau, v.valeur]), [['vert', '29,9 s'], ['rouge', '5,9 Go'], ['vert', 'propre']]);
  assert.equal(prevol({ prevol: { ram_libre_go: 9.536743164 } }).voyants[1].valeur, '9,5 Go');
});

// Faux DOM minimal, comme tests/accueil.test.mjs.
const noeud = tag => ({
  tag, enfants: [], textContent: '', className: '', attributs: {},
  append(...n) { this.enfants.push(...n); },
  replaceChildren(...n) { this.enfants = n; },
  setAttribute(k, v) { this.attributs[k] = v; },
});
const tous = n => [n, ...n.enfants.flatMap(tous)];

test('rendu : niveaux en toutes lettres, texte posé tel quel, redessin seulement au changement', () => {
  const doc = { createElement: noeud };
  const section = noeud('section');
  const rendre = installerPrevol(doc, section);
  rendre(lire('depot-prevol-rouge.json'));
  const textes = tous(section).map(n => n.textContent).filter(Boolean);
  for (const t of ['Pré-vol', 'Relevé Natt', '61 s', 'RAM libre', '5,9 Go', 'Git', 'conflit', 'rouge']) assert.ok(textes.includes(t), t);
  assert.deepEqual(tous(section).filter(n => n.tag === 'li').map(n => n.attributs['data-niveau']), ['rouge', 'rouge', 'rouge']);
  assert.equal(section.attributs['data-niveau'], 'rouge');
  const avant = section.enfants;
  rendre(lire('depot-prevol-rouge.json'));
  assert.equal(section.enfants, avant);
  assert.ok(textes.includes('Git : conflit'));
  for (const f of Object.keys(ATTENDU)) installerPrevol(doc, noeud('section'))(lire(f));
  rendre(null);
  assert.ok(tous(section).some(n => n.textContent === NON_RELEVE));
  assert.ok(!tous(section).some(n => 'innerHTML' in n));
});

test('aucun nom de modèle versionné, clé ni masque de clé dans web/, tests/ et fixtures/', () => {
  const motifs = [/claude-[a-z]+-\d/i, /\b(gpt|gemini|llama|mistral)-?\d/i, /\b(opus|sonnet|haiku|fable)[ -]?\d/i,
    /sk-[a-z0-9]{8}/i, /eyJ[a-z0-9_-]{8}/i, /\b(api[_-]?key|secret|bearer)\b\s*[:=]/i,
    /\b(sk|pk|ghp|AIza|eyJ)[\w-]*(\*{3}|•{3}|\.{3}|…)/];
  for (const d of ['web', 'tests', 'fixtures']) {
    const racine = new URL(`../${d}/`, import.meta.url);
    for (const e of readdirSync(racine, { recursive: true, withFileTypes: true })) {
      if (!e.isFile()) continue;
      const f = `${e.parentPath}/${e.name}`;
      const t = readFileSync(f, 'utf8');
      for (const m of motifs) assert.doesNotMatch(t, m, `${f} : ${m}`);
    }
  }
});
