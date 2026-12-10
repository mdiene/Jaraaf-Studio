// Coupure de flux (b21b) : dit « coupure » et sa cause, garde le dernier état visible avec son âge.
// Module pur et rendu par textContent : aucune requête, rien d'écrit. Seuil lu dans web/seuils.mjs seulement.
import { SEUILS_COUPURE } from './seuils.mjs';
import { age } from './etat.mjs';

export const ND = 'n/d';
// Une chaîne lue reste du texte : sans caractère de contrôle ni de direction.
export const texte = v => String(v ?? ND).replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, ' ').trim();

// `lecture` : ce que rend lire() de web/etat.mjs ({etat, erreur, cause}). null sans coupure.
export function coupure(lecture, maintenant = Date.now(), seuils = SEUILS_COUPURE) {
  const etat = lecture?.etat ?? null;
  const dernier = typeof etat?.genere === 'string' ? age(etat.genere, maintenant) : ND;
  const dit = (cause, message) => ({ cause, message: `coupure : ${message}`, dernier });
  if (lecture?.cause === 'reseau') return dit('reseau', 'réseau injoignable');
  if (lecture?.cause === 'lecture') return dit('lecture', `lecture en échec (${texte(lecture.erreur)})`);
  if (!etat) return null;
  const s = Math.max(0, (maintenant - Date.parse(etat.genere)) / 1000);
  if (!(s > seuils.sans_battement_au_dela_s)) return null;
  // Vers le haut sous la minute : juste au-dessus du seuil ne s'écrit pas « depuis <seuil> s ».
  return dit('sans_battement', `aucun battement depuis ${Math.ceil(s) < 60 ? `${Math.ceil(s)} s` : age(etat.genere, maintenant)}`);
}

// Rend dans `section` ; vide et masquée sans coupure. La fonction rendue prend une lecture et l'heure.
export function installerCoupure(doc, section) {
  const el = (tag, txt = '', classe = '') => {
    const n = doc.createElement(tag);
    n.textContent = txt;
    n.className = classe;
    return n;
  };
  section.id = 'coupure';
  section.setAttribute('aria-label', 'Coupure de flux');
  section.setAttribute('role', 'status');
  return (lecture, maintenant = Date.now()) => {
    const c = coupure(lecture, maintenant);
    section.hidden = !c;
    if (!c) {
      section.removeAttribute('data-cause');
      return section.replaceChildren();
    }
    section.setAttribute('data-cause', c.cause);
    const age = el('p', '', 'dernier');
    age.append(el('span', 'dernier état lu', 'nom'), el('span', c.dernier, 'age'));
    section.replaceChildren(el('p', c.message, 'message'), age);
  };
}
