// Lecture et contrôle de forme d'etat-circuit.json. Module pur : aucune règle recalculée, rien d'écrit.
export const SANS_ETAT = 'Aucun état : lance jaraaf.ps1 passe';
const LISTES = ['acteurs', 'branches', 'tickets', 'flux', 'alertes'];

const objet = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const liste = v => Array.isArray(v) && v.every(objet);
const projet = p => objet(p) && typeof p.nom === 'string' && typeof p.perime === 'boolean';

// null si la forme est bonne, sinon la raison.
export function controler(e) {
  if (!objet(e) || e.schema !== 'etat-circuit/1') return 'schema différent de etat-circuit/1';
  if (typeof e.genere !== 'string' || !objet(e.trousse)) return 'clé absente : genere ou trousse';
  if (Number.isNaN(Date.parse(e.genere))) return 'date illisible : genere';
  if (e.portee === 'amont') {
    if (e.alertes !== undefined && !liste(e.alertes)) return 'liste invalide : alertes';
    return Array.isArray(e.projets) && e.projets.every(projet) ? null : 'projets invalides';
  }
  if (e.portee !== 'depot') return 'portee inconnue';
  if (!projet(e.projet) || !objet(e.xamxam)) return 'clé absente : projet ou xamxam';
  const k = LISTES.find(k => !liste(e[k]));
  return k ? `liste absente ou invalide : ${k}` : null;
}

export const projets = e => e.portee === 'amont' ? e.projets : [e.projet];
export const perimes = e => projets(e).filter(p => p.perime).map(p => p.nom);

export function age(genere, maintenant = Date.now()) {
  const s = Math.max(0, Math.round((maintenant - Date.parse(genere)) / 1000));
  if (Number.isNaN(s)) return 'n/d';
  if (s < 60) return `${s} s`;
  if (s < 3600) return `${Math.floor(s / 60)} min`;
  if (s < 172800) return `${Math.floor(s / 3600)} h`;
  return `${Math.floor(s / 86400)} j`;
}

// Même forme que le contrôle du serveur (ADR-003) ; le serveur reste seul juge de la liste.
export const NOM_PROJET = /^[a-z0-9][a-z0-9-]{0,63}$/;

// Seules trois formes d'URL possibles, toutes de même origine.
export function urlSource(recherche) {
  const q = new URLSearchParams(recherche);
  if (q.get('src') !== 'fixture') {
    const p = q.get('projet') ?? '';
    return NOM_PROJET.test(p) ? `/etat?projet=${p}` : '/etat';
  }
  const f = q.get('f') ?? '';
  return `../fixtures/${/^[a-z0-9-]+$/.test(f) ? f : 'amont'}.json`;
}

// Rend toujours {etat, erreur, cause} : en échec, l'état précédent est gardé ;
// cause « reseau » si la requête n'aboutit pas (rejet, délai), « lecture » si la réponse est inutilisable.
const delai = e => e?.name === 'TimeoutError' || e?.name === 'AbortError';
export async function lire(avant, url, requete = fetch) {
  let r;
  try {
    r = await requete(url, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(4000) });
  } catch (e) {
    return { etat: avant.etat, erreur: e.message, cause: 'reseau' };
  }
  try {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const etat = await r.json();
    const raison = controler(etat);
    if (raison) throw new Error(raison);
    return { etat, erreur: null, cause: null };
  } catch (e) {
    return { etat: avant.etat, erreur: e.message, cause: delai(e) ? 'reseau' : 'lecture' };
  }
}
