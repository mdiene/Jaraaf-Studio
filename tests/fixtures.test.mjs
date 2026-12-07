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
  'properties', 'items', 'minItems', 'maxItems', 'if', 'then', 'else']);
const genre = v => Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v;

function erreurs(s, v, ou = '$') {
  for (const k of Object.keys(s)) assert.ok(CONNUS.has(k), `mot-clé de schéma non géré : ${k}`);
  if (s.$ref) return erreurs(schema.definitions[s.$ref.split('/').pop()], v, ou);
  const e = [];
  if (s.type && genre(v) !== s.type) return [`${ou} : type ${s.type} attendu`];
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

test('les cas attendus sont présents', () => {
  const etats = noms.map(lire);
  assert.equal(etats.filter(e => e.portee === 'amont').length, 1);
  assert.ok(new Set(etats.filter(e => e.portee === 'depot').map(e => e.projet.nom)).size >= 2);
  assert.ok(etats.some(e => e.projet?.perime), 'cas périmé');
  assert.ok(etats.some(e => e.tickets?.some(t => t.classe === 'C')), 'ticket C');
  assert.ok(etats.some(e => e.tickets?.some(t => /coupe-circuit/.test(t.question))), 'coupe-circuit');
});
