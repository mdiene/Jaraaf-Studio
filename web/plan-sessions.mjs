// Sessions sur le plan (B13-2) : marque des paquets, section « Session » et colonne de droite.
// Texte lu par textContent ; aucune requête, rien d'écrit.
import { PEUT, net } from './sessions.mjs';
import { liste } from './lots.mjs';

const ORDRE = ['rouge', 'ambre', 'cyan', 'pause'];
const cle = s => s.halo ?? (s.hachure ? 'pause' : null);

// Par l'identifiant de file (`paquet`) ; s'il ne désigne aucun paquet affiché, par le nom d'un lot.
export const duPaquet = (toutes, p, paquets) => toutes.filter(s =>
  s.paquet !== 'n/d' && paquets.some(q => q.id === s.paquet) ? s.paquet === p.id
    : s.lot !== 'n/d' && p.lots.some(l => l.nom === s.lot));

// La session la plus pressante marque le paquet ; fermée ou aucune : rien.
export function marque(siennes) {
  const [s] = siennes.filter(cle).sort((a, b) => ORDRE.indexOf(cle(a)) - ORDRE.indexOf(cle(b)));
  return s ? { cle: cle(s), etat: s.etat } : null;
}

export function section(el, lues, siennes) {
  const vide = lues.releve ? 'aucune session sur ce paquet' : lues.message;
  return [el('h3', 'Session'), ...siennes.length ? siennes.map(s => el('div', '', 'session',
    el('p', `${s.lot} : ${s.etat}`),
    el('p', s.verdict ? `${s.verdict}${s.raison && ` : ${s.raison}`}` : s.raison, 'verdict'),
    el('p', `HANDOFF ${s.handoff}`),
    el('ul', '', 'resume', ...s.resume.map(t => el('li', t))))) : [el('p', vide)]];
}

// ponytail: la fiche K30c ne fixe pas les clés du bloc `conseil` (ticket S) : reste, ordre, a_verifier.
const CONSEIL = { reste: 'Reste à faire', ordre: 'Ordre conseillé', a_verifier: 'À vérifier' };
export function conseil(etat) {
  const parts = Object.entries(CONSEIL).map(([k, titre]) =>
    [titre, [etat?.conseil?.[k]].flat().map(net).filter(Boolean)]).filter(([, lignes]) => lignes.length);
  return parts.length ? parts : null;
}

// Décisions de Moussa : tickets de classe C ouverts, avec le paquet qui porte leur lot.
const decisions = (etat, paquets) => liste(etat.tickets).filter(t => t.classe === 'C').map(t => ({
  texte: `${net(t.id) || 'n/d'} : ${net(t.question) || 'n/d'}`,
  paquet: paquets.find(p => p.lots.some(l => l.nom === (t.lot || t.id))),
}));

// Tout ce que la colonne montre : sert aussi à ne la redessiner que si cela change.
export const donnees = (etat, lues, paquets) => ({
  vide: lues.releve ? 'aucune session ouverte' : lues.message,
  ouvertes: lues.sessions.filter(s => s.verdict !== null).map(s =>
    `${s.lot} : ${s.etat} · HANDOFF ${s.handoff} · ${s.verdict === PEUT ? 'fermable' : 'à garder'}`),
  decisions: decisions(etat, paquets),
  conseil: conseil(etat),
});

export function colonne(el, d, ouvrir) {
  const bloc = (titre, lignes, vide) => [el('h3', titre), lignes.length ? el('ul', '', '', ...lignes) : el('p', vide, 'vide')];
  const decision = x => {
    if (!x.paquet) return el('li', x.texte);
    const b = el('button', x.texte);
    b.type = 'button';
    b.onclick = () => ouvrir(x.paquet);
    return el('li', '', '', b);
  };
  return [
    ...bloc('Sessions ouvertes', d.ouvertes.map(t => el('li', t)), d.vide),
    ...bloc('Décisions en attente', d.decisions.map(decision), 'aucune'),
    ...d.conseil ? d.conseil.flatMap(([titre, lignes]) => bloc(titre, lignes.map(t => el('li', t)))) : [el('p', 'conseil non relevé', 'vide')],
  ];
}
