// Partie pure de l'interaction (focus, fiche, ligne préparée) ; le DOM est dans panneaux.mjs. Rien n'est envoyé ni écrit.
import { NOEUDS, ARETES, arete } from './graphe.mjs';
import { commande, menu } from './actions/actions.mjs';

export const lu = v => v !== null && typeof v === 'object' ? JSON.stringify(v) : String(v ?? 'n/d');
const nom = id => NOEUDS.find(n => n.id === id)?.nom ?? lu(id);
export const phrase = f => `${nom(f.de)} → ${nom(f.vers)} : ${lu(f.etiquette)} (${lu(f.type)})`;
export const surArete = (etat, cle) => etat.flux.filter(f => arete(f.de, f.vers)?.cle === cle);

export const basculer = (avant, apres) => JSON.stringify(avant) === JSON.stringify(apres) ? null : apres;

// Ce qui reste plein pendant le focus.
export function lies(sel) {
  const aretes = sel.flux ? [sel.flux.split('|')] : ARETES.filter(a => a.includes(sel.noeud));
  return { noeuds: new Set([...(sel.noeud ? [sel.noeud] : []), ...aretes.flat()]), aretes: new Set(aretes.map(a => a.join('|'))) };
}

// Contenu de l'inspecteur, de la console et du menu ; null si la sélection n'existe plus.
export function fiche(etat, sel) {
  if (etat?.portee !== 'depot' || !sel) return null;
  if (sel.flux) {
    const flux = surArete(etat, sel.flux);
    if (!flux.length) return null;
    return {
      titre: `${nom(flux[0].de)} → ${nom(flux[0].vers)}`,
      parametres: flux.flatMap(f => [['émetteur', nom(f.de)], ['récepteur', nom(f.vers)], ['contenu', lu(f.etiquette)], ['statut', lu(f.type)]]),
      flux: [],
      json: JSON.stringify(flux, null, 2),
      entrees: [...new Set(flux.map(f => f.vers))].flatMap(id => menu(etat, id)),
    };
  }
  const n = NOEUDS.find(n => n.id === sel.noeud);
  if (!n) return null;
  const acteur = etat.acteurs.find(a => a.id === n.id);
  const lus = Object.entries(acteur ?? { etat: 'inconnu' }).filter(([k]) => k !== 'id' && k !== 'nom');
  return {
    titre: n.nom,
    parametres: [['nom', n.nom], ['type', n.prevu ? 'prévu' : 'acteur'], ['rôle', n.role], ...lus.map(([k, v]) => [k, lu(v)])],
    flux: etat.flux.filter(f => f.de === n.id || f.vers === n.id).map(phrase),
    json: JSON.stringify(acteur ?? { id: n.id }, null, 2),
    entrees: menu(etat, n.id),
  };
}

export function preparer(entree, saisie = {}) {
  try {
    return { ligne: commande(entree.action, { ...entree.args, ...saisie }), ou: entree.ou };
  } catch (e) {
    return { erreur: e.message };
  }
}
