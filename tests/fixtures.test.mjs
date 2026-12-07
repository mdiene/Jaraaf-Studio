// Les fixtures valident contre le schéma de la trousse (lu en lecture seule, ETAT_SCHEMA pour le déplacer).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const schema = JSON.parse(readFileSync(process.env.ETAT_SCHEMA
  ?? 'C:/IT-Mozaic/scratch-kit/templates/radar/etat-circuit.schema.json', 'utf8'));
const dir = new URL('../fixtures/', import.meta.url);
const noms = readdirSync(dir).filter(f => f.endsWith('.json'));
const lire = f => JSON.parse(readFileSync(new URL(f, dir), 'utf8'));

// ponytail: seuls les mots-clés du schéma actuel ; un mot-clé inconnu fait échouer au lieu d'être ignoré.
const CONNUS = new Set(['$schema', 'title', 'definitions', '$ref', 'type', 'const', 'enum', 'required',
  'properties', 'items', 'minItems', 'maxItems', 'if', 'then', 'else', 'oneOf']);
const genre = v => Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;
const est = (t, v) => t === 'integer' ? Number.isInteger(v) : genre(v) === t;

function erreurs(s, v, ou = '$') {
  for (const k of Object.keys(s)) assert.ok(CONNUS.has(k), `mot-clé de schéma non géré : ${k}`);
  if (s.$ref) return erreurs(schema.definitions[s.$ref.split('/').pop()], v, ou);
  const e = [];
  if (s.type && ![s.type].flat().some(t => est(t, v))) return [`${ou} : type ${s.type} attendu`];
  // pas de retour anticipé : les mots-clés voisins de oneOf restent contrôlés.
  if (s.oneOf && s.oneOf.filter(x => !erreurs(x, v, ou).length).length !== 1) e.push(`${ou} : oneOf non respecté`);
  if ('const' in s && v !== s.const) e.push(`${ou} : ${s.const} attendu`);
  if (s.enum && !s.enum.includes(v)) e.push(`${ou} : valeur hors liste ${v}`);
  if (genre(v) === 'object') {
    for (const k of s.required ?? []) if (!(k in v)) e.push(`${ou}.${k} : absent`);
    for (const [k, sous] of Object.entries(s.properties ?? {})) if (k in v) e.push(...erreurs(sous, v[k], `${ou}.${k}`));
  }
  if (genre(v) === 'array') {
    if (v.length < (s.minItems ?? 0) || v.length > (s.maxItems ?? Infinity)) e.push(`${ou} : taille ${v.length}`);
    if (s.items) v.forEach((x, i) => e.push(...erreurs(s.items, x, `${ou}[${i}]`)));
  }
  if (s.if) {
    const branche = erreurs(s.if, v, ou).length ? s.else : s.then;
    if (branche) e.push(...erreurs(branche, v, ou));
  }
  return e;
}

for (const f of noms) {
  test(`${f} : conforme au schéma`, () => assert.deepEqual(erreurs(schema, lire(f)), []));
  test(`${f} : anonymisée`, () => assert.doesNotMatch(readFileSync(new URL(f, dir), 'utf8'),
    /[A-Za-z]:[\\/]|\/Users\/|mdiene|@|soma|salya|samm|auto-biz|livraison|sheduler|eyJ|sk-|password|token/i));
}

test('le validateur refuse un état faux', () => {
  assert.notDeepEqual(erreurs(schema, { schema: 'etat-circuit/2', genere: '', portee: 'depot', trousse: {} }), []);
});

test('le validateur refuse une métrique mal typée', () => {
  const bon = { tickets_ouverts: 0, tickets_sans_reponse: 0, lots_orphelins: 0,
    constats_majeurs_ouverts: 0, delai_moyen_fusion_h: null, fusions_14j: 0 };
  const racine = { $ref: '#/definitions/metriques' };
  const deProjet = schema.definitions.projet.properties.metriques;
  for (const s of [racine, deProjet]) {
    assert.deepEqual(erreurs(s, bon), []);
    assert.deepEqual(erreurs(s, { ...bon, delai_moyen_fusion_h: 1.5 }), []);
    for (const faux of [{ tickets_ouverts: 1.5 }, { tickets_ouverts: '1' }, { fusions_14j: null },
      { delai_moyen_fusion_h: '2' }, { delai_moyen_fusion_h: false }]) {
      assert.notDeepEqual(erreurs(s, { ...bon, ...faux }), [], JSON.stringify(faux));
    }
  }
  assert.deepEqual(erreurs(deProjet, null), []);
  assert.notDeepEqual(erreurs(racine, null), []);
  assert.notDeepEqual(erreurs(deProjet, 'n/d'), []);
});

test('les cas attendus sont présents', () => {
  const etats = noms.map(lire);
  assert.equal(etats.filter(e => e.portee === 'amont').length, 1);
  assert.ok(new Set(etats.filter(e => e.portee === 'depot').map(e => e.projet.nom)).size >= 2);
  assert.ok(etats.some(e => e.projet?.perime), 'cas périmé');
  assert.ok(etats.some(e => e.tickets?.some(t => t.classe === 'C')), 'ticket C');
  assert.ok(etats.some(e => e.tickets?.some(t => /coupe-circuit/.test(t.question))), 'coupe-circuit');
});
