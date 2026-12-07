// Écarts de la relecture Seetkat (tour 1) sur web/actions/actions.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { commande, menu } from '../web/actions/actions.mjs';

test('preuve : aucun dossier lisible hors .scratch/preuves/', () => {
  for (const chemin of ['.scratch/.', 'etat/.', '.xamxam/./.', '.scratch/worktrees/b3a', '.scratch/worktrees/x.md',
    '.scratch/reports', 'etat/NUL', 'docs/specs', 'lot/', 'etat/./a.md', 'etat//a.md', '.scratch/preuves/.', '.scratch/preuves/x.']) {
    assert.throws(() => commande('preuve', { chemin }), chemin);
  }
});

test('preuve : les formes réelles de Natt passent', () => {
  for (const chemin of ['docs/specs/b3a.md', '.scratch/lots/b3a.json', '.scratch/merge-queue.jsonl',
    '.scratch/worktrees/b3a/docs/specs/b3a.md', '.scratch/preuves/lot-1/etape-0']) {
    assert.ok(commande('preuve', { chemin }).includes(`'${chemin}'`), chemin);
  }
});

test('.. et .env refusés dans toute valeur', () => {
  const ticket = { id: 'T-1', classe: 'J', options: [{ code: 'A' }], valeur_a_donner: true };
  for (const v of ['a..b', 'prod.env', 'x.ENV.local']) {
    for (const [action, args] of [['passe', { projet: v }], ['gate', { lot: v }], ['demarrer', { serveur: v }],
      ['preuve', { chemin: `.scratch/${v}.md` }], ['repondre', { projet: 'alpha', ticket, choix: 'A', valeur: v }],
      ['repondre', { projet: 'alpha', ticket: { ...ticket, id: v }, choix: 'A', valeur: 'D-1' }]]) {
      assert.throws(() => commande(action, args), `${action} ${v}`);
    }
  }
});

const etat = (cases, lot = 'lot-1') => ({ portee: 'depot', projet: { nom: 'alpha' }, tickets: [],
  branches: [{ lot, statut_lot: 'active', etapes: [{ n: 0, cases }, { n: 3, cases }] }] });

test('menu : une ligne refusée n’est pas proposée', () => {
  const s = menu(etat([{ texte: 'worktree présent', preuve: '.scratch/worktrees/lot-1' }, { texte: 'spécification', preuve: 'docs/specs/lot-1.md' }]), 's');
  assert.deepEqual(s.filter(e => e.action === 'preuve').map(e => e.args.chemin), ['docs/specs/lot-1.md']);
  assert.deepEqual(menu(etat([], 'a"b'), 'g'), []);
});

test('menu : valeurs abîmées sans erreur, libellés nettoyés et bornés', () => {
  const abime = { toString: 1 };
  assert.doesNotThrow(() => menu(etat([{ texte: abime, preuve: abime }], abime), 's'));
  assert.doesNotThrow(() => menu({ ...etat([]), tickets: [{ id: abime, classe: abime }] }, 'j'));
  assert.doesNotThrow(() => menu(etat([{ preuve: 'etat/a.md' }]), 'constructor'));
  const [e] = menu(etat([{ texte: `a‮b\nc${'x'.repeat(500)}`, preuve: 'etat/a.md' }]), 's').filter(x => x.action === 'preuve');
  assert.doesNotMatch(e.libelle, /[‮\n]/);
  assert.ok(e.libelle.length < 300);
});
