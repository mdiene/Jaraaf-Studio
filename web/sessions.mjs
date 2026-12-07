// Sessions et HANDOFF (B13-1) : du bloc `sessions` (trousse K30c) à ce que le plan affiche.
// Module pur : rend du texte brut, à poser par textContent ; aucune requête, rien d'écrit.
export const NON_RELEVE = 'état de session non relevé';
export const PEUT = 'Peut être fermée';
export const NON = 'Ne pas fermer';

const ETATS = {
  active: { etat: 'active', halo: 'cyan' },
  attente_decision: { etat: 'attend une décision', halo: 'rouge' },
  pause: { etat: 'en pause', halo: null },
  inconnue: { etat: 'état inconnu', halo: 'ambre' },
  fermee: { etat: 'fermée', halo: null },
};
const HANDOFFS = { a_jour: 'à jour', a_relire: 'à relire', perime: 'périmé', absent: 'absent' };

// Ni caractère de contrôle ni caractère de direction : le texte ne se lit pas réordonné.
export const net = v => typeof v === 'string' ? v.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ').trim() : '';

const lignes = v => (Array.isArray(v) ? v : [v])
  .flatMap(x => typeof x === 'string' ? x.split(/[\r\n\u2028\u2029]+/) : [])
  .map(net).filter(Boolean).slice(0, 3);

// La page ne rend jamais fermable ce que la trousse dit fermable si l'état ou le HANDOFF le contredit.
function verdict(s, cle, handoff) {
  if (cle === 'fermee') return { verdict: null, raison: 'session fermée' };
  const sur = (cle === 'active' || cle === 'pause') && handoff === 'a_jour';
  if (sur && s.fermable === true) return { verdict: PEUT, raison: net(s.raison) };
  const raison = (s.fermable !== true && net(s.raison))
    || (cle === 'attente_decision' && 'décision attendue')
    || (cle === 'inconnue' && 'état inconnu')
    || (handoff !== 'a_jour' && `HANDOFF ${HANDOFFS[handoff] ?? 'inconnu'}`)
    || 'raison non relevée';
  return { verdict: NON, raison };
}

const connu = (table, v) => typeof v === 'string' && Object.hasOwn(table, v);

function une(s) {
  const cle = connu(ETATS, s.etat) ? s.etat : 'inconnue';
  const handoff = connu(HANDOFFS, s.handoff) ? s.handoff : null;
  return {
    lot: net(s.lot) || 'n/d',
    paquet: net(s.paquet) || 'n/d',
    ...ETATS[cle],
    hachure: cle === 'pause',
    handoff: HANDOFFS[handoff] ?? 'inconnu',
    resume: lignes(s.resume),
    ...verdict(s, cle, handoff),
  };
}

export function sessions(etat) {
  if (!Array.isArray(etat?.sessions)) return { releve: false, message: NON_RELEVE, sessions: [] };
  return { releve: true, message: '', sessions: etat.sessions.filter(s => s !== null && typeof s === 'object' && !Array.isArray(s)).map(une) };
}
