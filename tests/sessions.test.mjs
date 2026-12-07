import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sessions, NON_RELEVE, PEUT, NON } from '../web/sessions.mjs';

const etat = JSON.parse(readFileSync(new URL('../fixtures/depot-sessions.json', import.meta.url), 'utf8'));
const une = s => sessions({ sessions: [s] }).sessions[0];
const bonne = { lot: 'l', paquet: 'p', etat: 'pause', handoff: 'a_jour', fermable: true };

test('les cinq cas : halo, hachures, verdict et raison', () => {
  const r = sessions(etat);
  assert.equal(r.releve, true);
  assert.deepEqual(r.sessions.map(s => [s.paquet, s.halo, s.hachure, s.verdict, s.raison, s.handoff]), [
    ['I-0001', 'cyan', false, NON, 'travail non fusionné', 'à jour'],
    ['I-0002', 'rouge', false, NON, 'décision attendue', 'à jour'],
    ['I-0003', null, true, NON, 'HANDOFF périmé', 'périmé'],
    ['I-0004', 'ambre', false, NON, 'HANDOFF absent', 'absent'],
    ['I-0005', null, false, null, 'session fermée', 'à jour'],
  ]);
});

test('fermable seulement avec HANDOFF à jour et état sûr', () => {
  assert.equal(une(bonne).verdict, PEUT);
  assert.equal(une({ ...bonne, etat: 'active' }).verdict, PEUT);
  for (const [faux, raison] of [
    [{ etat: 'attente_decision' }, 'décision attendue'],
    [{ etat: 'inconnue' }, 'état inconnu'],
    [{ etat: 'autre' }, 'état inconnu'],
    [{ handoff: 'absent' }, 'HANDOFF absent'],
    [{ handoff: 'perime' }, 'HANDOFF périmé'],
    [{ handoff: 'a_relire' }, 'HANDOFF à relire'],
    [{ handoff: undefined }, 'HANDOFF inconnu'],
    [{ fermable: 'true' }, 'raison non relevée'],
  ]) {
    const s = une({ ...bonne, raison: '', ...faux });
    assert.deepEqual([s.verdict, s.raison], [NON, raison], JSON.stringify(faux));
  }
});

test('état hors liste : à vérifier, en ambre', () => {
  for (const e of ['autre', undefined, 'toString']) {
    assert.deepEqual([une({ etat: e }).halo, une({ etat: e }).etat], ['ambre', 'état inconnu']);
  }
});

test('résumé : trois lignes, texte brut, sans caractère de direction', () => {
  assert.deepEqual(sessions(etat).sessions[0].resume[1], 'Reste : <b>relecture</b>');
  assert.deepEqual(une({ resume: 'a\r\n\n<img src=x onerror=y>\nc\u202Ed\ne' }).resume,
    ['a', '<img src=x onerror=y>', 'c d']);
  assert.deepEqual(une({ resume: 'x\u2028y' }).resume, ['x', 'y']);
  for (const resume of [undefined, 3, {}, [null, 2]]) assert.deepEqual(une({ resume }).resume, []);
  assert.equal(une({ lot: 'a\u202Eb', raison: 'r\u0007' }).lot, 'a b');
});

test('sans bloc sessions : non relevé, rien de surligné', () => {
  for (const e of [null, {}, { sessions: null }, { sessions: {} }]) {
    assert.deepEqual(sessions(e), { releve: false, message: NON_RELEVE, sessions: [] });
  }
  assert.equal(NON_RELEVE, 'état de session non relevé');
  assert.deepEqual(sessions({ sessions: [null, 'x', 3] }).sessions, []);
});

test('module pur : ni HTML, ni requête, ni écriture', () => {
  assert.doesNotMatch(readFileSync(new URL('../web/sessions.mjs', import.meta.url), 'utf8'),
    /innerHTML|insertAdjacentHTML|document\.|fetch\(|localStorage|XMLHttpRequest/);
});

test('types faux : ni état à moitié reconnu, ni session fantôme', () => {
  const s = une({ etat: ['fermee'], handoff: ['a_jour'] });
  assert.deepEqual([s.halo, s.etat, s.handoff, s.verdict], ['ambre', 'état inconnu', 'inconnu', NON]);
  assert.deepEqual(sessions({ sessions: [[]] }).sessions, []);
});
