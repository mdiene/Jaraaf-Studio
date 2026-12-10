// Champ facultatif `fournisseurs` d'etat-circuit/1 (b21b) : affiché tel que lu, « n/d » s'il est absent.
// Module pur et rendu par textContent : aucune requête, aucun ping, rien d'écrit.
import { ND, texte } from './coupure.mjs';

export { ND };
export const STATUTS = Object.freeze(['ok', 'quota', 'limite', 'auth', 'coupe', 'inconnu']);

const objet = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const chaine = v => typeof v === 'string' && texte(v) !== '' ? texte(v) : ND;
// ISO 8601 seulement : Date.parse accepte aussi « 1 » ou « 12/10/2026 ».
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?$/;
const date = v => typeof v === 'string' && ISO.test(v) && !Number.isNaN(Date.parse(v)) ? v : ND;

// ND si le champ est absent ou n'est pas un tableau ; sinon une ligne par entrée objet.
export function fournisseurs(etat) {
  const liste = etat?.fournisseurs;
  if (!Array.isArray(liste)) return ND;
  return liste.filter(objet).map(f => ({
    nom: chaine(f.nom),
    statut: STATUTS.includes(f.statut) ? f.statut : 'inconnu',
    diagnostic: chaine(f.diagnostic),
    retry_apres: date(f.retry_apres),
  }));
}

export function installerFournisseurs(doc, section) {
  const el = (tag, txt = '', classe = '', ...enfants) => {
    const n = doc.createElement(tag);
    n.textContent = txt;
    n.className = classe;
    if (enfants.length) n.append(...enfants);
    return n;
  };
  const ligne = ({ nom, statut, diagnostic, retry_apres }) => {
    const li = el('li', '', 'fournisseur', el('span', nom, 'nom'), el('span', statut, 'statut'),
      el('span', diagnostic, 'diagnostic'), el('span', retry_apres, 'retry'));
    li.setAttribute('data-statut', statut);
    return li;
  };
  section.id = 'fournisseurs';
  section.setAttribute('aria-label', 'Fournisseurs');
  return etat => {
    const f = fournisseurs(etat);
    section.replaceChildren(el('h2', 'Fournisseurs'), f === ND ? el('p', ND, 'nd') : el('ul', '', 'fournisseurs', ...f.map(ligne)));
  };
}
